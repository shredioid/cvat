// Copyright (C) CVAT.ai Corporation
//
// SPDX-License-Identifier: MIT
//
// Best-effort scanner for hardcoded UI strings in the CVAT frontend. It is a
// candidate generator for the translation inventory, NOT an automatic
// string-replacer. Review every row before migrating.
//
//   node cvat-ui/scripts/scan-hardcoded-strings.mjs [output.csv]
//
// Default output is artifacts/cvat-i18n/inventory.csv.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '..', 'src');
const DEFAULT_OUTPUT = path.resolve(__dirname, '..', '..', 'artifacts', 'cvat-i18n', 'inventory.csv');

// Attributes whose string literals are user-visible text (kept narrow on
// purpose to reduce noise; other attributes are reviewed manually).
const TRANSLATABLE_ATTRIBUTES = new Set([
    'placeholder', 'title', 'label', 'aria-label', 'message', 'overlay',
    'tip', 'description', 'okText', 'cancelText', 'tooltip', 'text',
]);

// Identifiers that never hold translatable text.
const EXCLUDED_ATTRIBUTES = new Set([
    'className', 'class', 'key', 'id', 'value', 'type', 'href', 'src',
    'name', 'size', 'style', 'target', 'rel', 'role', 'data-', 'aria-',
    'prefix', 'suffix', 'mode', 'placement', 'trigger', 'scope', 'color',
    'shape', 'form', 'method', 'action', 'scope', 'slot', 'ref',
]);

function collectFiles(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            if (entry.name === 'node_modules' || entry.name === 'dist') continue;
            collectFiles(full, out);
        } else if (/\.(tsx|ts)$/.test(entry.name)) {
            out.push(full);
        }
    }
    return out;
}

function looksTranslatable(text) {
    const trimmed = text.trim();
    if (!trimmed) return false;
    if (!/[A-Za-z]/.test(trimmed)) return false;
    if (trimmed.length < 2) return false;
    // Skip pure code fragments and interpolation-only nodes.
    if (/^[{}()[\].+\-*/=<>!,;:?&|]+$/.test(trimmed)) return false;
    return true;
}

function isExcludedAttribute(attr) {
    for (const excluded of EXCLUDED_ATTRIBUTES) {
        if (attr.startsWith(excluded)) return true;
    }
    return false;
}

function escapeCsv(value) {
    return `"${String(value).replace(/"/g, '""')}"`;
}

function suggestedKey(text) {
    const words = text.toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
        .split(/\s+/)
        .slice(0, 4);
    return words.join('.');
}

const files = collectFiles(SRC_DIR);
const rows = [];
const summary = {};

for (const file of files) {
    const rel = path.relative(SRC_DIR, file).replace(/\\/g, '/');
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    let fileCount = 0;

    for (let idx = 0; idx < lines.length; idx += 1) {
        const line = lines[idx];
        const lineNumber = idx + 1;
        if (/^\s*(\/\/|\/\*|\*)/.test(line)) continue;
        if (line.includes('t(') || line.includes('useTranslation') || line.includes('i18n.')) continue;

        // JSX text nodes only exist in .tsx files. In .ts files a '>...<'
        // sequence is TypeScript generic syntax, not user-visible text.
        let match;
        if (file.endsWith('.tsx')) {
            const jsxTextRe = />([^<>{}]{2,140})</g;
            while ((match = jsxTextRe.exec(line)) !== null) {
                const text = match[1].trim();
                if (!looksTranslatable(text)) continue;
                rows.push({
                    file: rel, line: lineNumber, kind: 'jsx-text', attribute: '',
                    english: text, context: '', suggestedKey: suggestedKey(text),
                    toTranslate: 'yes', excluded: '', progress: '',
                });
                fileCount += 1;
            }
        }

        // String literals on translatable attributes.
        for (const attr of TRANSLATABLE_ATTRIBUTES) {
            if (isExcludedAttribute(attr)) continue;
            const attrRe = new RegExp(`${attr}\\s*=\\s*(["'])([^"']{2,160})\\1`, 'g');
            while ((match = attrRe.exec(line)) !== null) {
                const text = match[2].trim();
                if (!looksTranslatable(text)) continue;
                if (text.includes('{{') || text.includes('${')) {
                    // Interpolated template: still a candidate, but keep raw text.
                }
                rows.push({
                    file: rel, line: lineNumber, kind: 'attribute', attribute: attr,
                    english: text, context: '', suggestedKey: `${attr}.${suggestedKey(text)}`,
                    toTranslate: 'yes', excluded: '', progress: '',
                });
                fileCount += 1;
            }
        }
    }

    if (fileCount > 0) summary[rel] = fileCount;
}

// Deduplicate identical (file, line, english) entries while preserving order.
const seen = new Set();
const deduped = rows.filter((row) => {
    const key = `${row.file}:${row.line}:${row.english}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
});

const header = ['file', 'line', 'kind', 'attribute', 'english', 'context',
    'suggestedKey', 'toTranslate', 'excluded', 'progress'];
const csv = [
    header.join(','),
    ...deduped.map((row) => header.map((col) => escapeCsv(row[col] ?? '')).join(',')),
].join('\n');

fs.mkdirSync(path.dirname(DEFAULT_OUTPUT), { recursive: true });
const output = process.argv[2] || DEFAULT_OUTPUT;
fs.writeFileSync(output, csv, 'utf8');

console.log(`Scanned ${files.length} files under ${SRC_DIR}`);
console.log(`Candidates (deduplicated): ${deduped.length}`);
console.log(`Files with candidates: ${Object.keys(summary).length}`);
console.log(`Wrote ${output}`);
