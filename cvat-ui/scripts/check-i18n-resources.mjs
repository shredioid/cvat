// Copyright (C) CVAT.ai Corporation
//
// SPDX-License-Identifier: MIT
//
// Repeatable i18n resource checker. Runs with the bundled Node runtime and no
// third-party dependencies:
//
//   node cvat-ui/scripts/check-i18n-resources.mjs
//
// It validates the bundled translation resources for:
//   1. valid JSON
//   2. duplicate keys (JSON.parse silently keeps the last value)
//   3. missing keys between the two locales
//   4. empty translations
//   5. interpolation placeholder ({{...}}) mismatches
//   6. rich-text tag mismatches
//
// Exit code 0 means every check passed; 1 means at least one check failed.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCALES = ['en', 'zh-CN'];
const LOCALE_DIR = path.resolve(__dirname, '..', 'src', 'i18n', 'locales');

// ---------------------------------------------------------------------------
// Minimal strict JSON parser that also reports duplicate keys within objects.
// ---------------------------------------------------------------------------
function parseJsonStrict(text) {
    let i = 0;
    const duplicates = [];

    function error(message) {
        throw new Error(`${message} at position ${i}`);
    }

    function skipWhitespace() {
        while (i < text.length && /\s/.test(text[i])) i += 1;
    }

    function parseValue() {
        skipWhitespace();
        const ch = text[i];
        if (ch === '{') return parseObject();
        if (ch === '[') return parseArray();
        if (ch === '"') return parseString();
        if (ch === 't') { expectLiteral('true'); return true; }
        if (ch === 'f') { expectLiteral('false'); return false; }
        if (ch === 'n') { expectLiteral('null'); return null; }
        return parseNumber();
    }

    function expectLiteral(word) {
        if (text.slice(i, i + word.length) !== word) error(`Expected ${word}`);
        i += word.length;
    }

    function parseObject() {
        const result = {};
        const seen = new Set();
        i += 1; // consume '{'
        skipWhitespace();
        if (text[i] === '}') { i += 1; return result; }
        while (true) {
            skipWhitespace();
            if (text[i] !== '"') error('Expected string key');
            const key = parseString();
            if (seen.has(key)) {
                duplicates.push(key);
            } else {
                seen.add(key);
            }
            skipWhitespace();
            if (text[i] !== ':') error('Expected ":"');
            i += 1;
            result[key] = parseValue();
            skipWhitespace();
            if (text[i] === ',') { i += 1; continue; }
            if (text[i] === '}') { i += 1; return result; }
            error('Expected "," or "}"');
        }
    }

    function parseArray() {
        const result = [];
        i += 1; // consume '['
        skipWhitespace();
        if (text[i] === ']') { i += 1; return result; }
        while (true) {
            result.push(parseValue());
            skipWhitespace();
            if (text[i] === ',') { i += 1; continue; }
            if (text[i] === ']') { i += 1; return result; }
            error('Expected "," or "]"');
        }
    }

    function parseString() {
        let out = '';
        i += 1; // consume opening quote
        while (i < text.length) {
            const ch = text[i];
            if (ch === '"') { i += 1; return out; }
            if (ch === '\\') {
                const next = text[i + 1];
                const escapes = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };
                if (next === 'u') {
                    const hex = text.slice(i + 2, i + 6);
                    if (!/^[0-9a-fA-F]{4}$/.test(hex)) error('Invalid unicode escape');
                    out += String.fromCharCode(parseInt(hex, 16));
                    i += 6;
                } else if (escapes[next] !== undefined) {
                    out += escapes[next];
                    i += 2;
                } else {
                    error(`Invalid escape sequence \\${next}`);
                }
            } else {
                out += ch;
                i += 1;
            }
        }
        error('Unterminated string');
    }

    function parseNumber() {
        const match = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(i));
        if (!match) error('Invalid number');
        i += match[0].length;
        return Number(match[0]);
    }

    const value = parseValue();
    skipWhitespace();
    if (i !== text.length) error('Unexpected trailing content');
    return { value, duplicates };
}

function flatten(object, prefix = '', out = {}) {
    for (const [key, value] of Object.entries(object)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (value && typeof value === 'object' && !Array.isArray(value)) {
            flatten(value, fullKey, out);
        } else {
            out[fullKey] = value;
        }
    }
    return out;
}

function extractPlaceholders(value) {
    const found = new Set();
    const regex = /\{\{\s*([^}\s]+)\s*\}\}/g;
    let match;
    while ((match = regex.exec(value)) !== null) {
        found.add(match[1]);
    }
    return found;
}

function extractTags(value) {
    const found = new Set();
    const regex = /<\/?([a-zA-Z][a-zA-Z0-9]*)/g;
    let match;
    while ((match = regex.exec(value)) !== null) {
        found.add(match[1]);
    }
    return found;
}

function setsEqual(a, b) {
    if (a.size !== b.size) return false;
    for (const item of a) if (!b.has(item)) return false;
    return true;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
const failures = [];
const results = [];

for (const locale of LOCALES) {
    const file = path.join(LOCALE_DIR, locale, 'translation.json');
    const text = fs.readFileSync(file, 'utf8');
    let parsed;
    try {
        parsed = parseJsonStrict(text);
    } catch (error) {
        failures.push(`${file}: invalid JSON: ${error.message}`);
        continue;
    }
    if (parsed.duplicates.length) {
        failures.push(`${file}: duplicate keys: ${parsed.duplicates.join(', ')}`);
    }
    results.push({ locale, file, flat: flatten(parsed.value) });
}

if (results.length === LOCALES.length) {
    const [en, zh] = results;
    const enKeys = Object.keys(en.flat);
    const zhKeys = Object.keys(zh.flat);

    const missingInZh = enKeys.filter((key) => !(key in zh.flat));
    const missingInEn = zhKeys.filter((key) => !(key in en.flat));
    if (missingInZh.length) failures.push(`Missing zh-CN keys: ${missingInZh.join(', ')}`);
    if (missingInEn.length) failures.push(`Missing en keys: ${missingInEn.join(', ')}`);

    for (const key of enKeys) {
        if (!(key in zh.flat)) continue;
        const enValue = String(en.flat[key]);
        const zhValue = String(zh.flat[key]);

        if (!zhValue.trim()) {
            failures.push(`Empty translation: ${key}`);
            continue;
        }

        const enPlaceholders = extractPlaceholders(enValue);
        const zhPlaceholders = extractPlaceholders(zhValue);
        if (!setsEqual(enPlaceholders, zhPlaceholders)) {
            failures.push(
                `Placeholder mismatch for "${key}": en={{${[...enPlaceholders].join(',')}}} ` +
                `zh={{${[...zhPlaceholders].join(',')}}}`,
            );
        }

        const enTags = extractTags(enValue);
        const zhTags = extractTags(zhValue);
        if (!setsEqual(enTags, zhTags)) {
            failures.push(
                `Rich-text tag mismatch for "${key}": en=<${[...enTags].join(',')}> zh=<${[...zhTags].join(',')}>`,
            );
        }
    }
}

const totalEn = results[0]?.flat ? Object.keys(results[0].flat).length : 0;
const totalZh = results[1]?.flat ? Object.keys(results[1].flat).length : 0;
console.log(`Checked locale files under ${LOCALE_DIR}`);
console.log(`  en:     ${totalEn} keys`);
console.log(`  zh-CN:  ${totalZh} keys`);

if (failures.length) {
    console.log(`\n${failures.length} issue(s) found:\n`);
    for (const failure of failures) console.log(`  - ${failure}`);
    process.exit(1);
}

console.log('\nAll i18n resource checks passed.');
