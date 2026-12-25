// Copyright (C) CVAT.ai Corporation
//
// SPDX-License-Identifier: MIT

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import dayjs from 'dayjs';

import 'dayjs/locale/zh-cn';

import en from './locales/en/translation.json';
import zhCN from './locales/zh-CN/translation.json';

export type AppLanguage = 'en' | 'zh-CN';

export const SUPPORTED_LANGUAGES: readonly AppLanguage[] = ['zh-CN', 'en'];
export const DEFAULT_LANGUAGE: AppLanguage = 'zh-CN';
export const LANGUAGE_STORAGE_KEY = 'cvat.ui.language';

const DAYJS_LOCALES: Record<AppLanguage, string> = {
    en: 'en',
    'zh-CN': 'zh-cn',
};

export function isSupportedLanguage(value: unknown): value is AppLanguage {
    return typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

function readInitialLanguage(): AppLanguage {
    try {
        const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (isSupportedLanguage(saved)) {
            return saved;
        }
    } catch {
        // storage disabled or unavailable: fall back to the default language
    }
    return DEFAULT_LANGUAGE;
}

export function applyLanguageSideEffects(language: AppLanguage): void {
    document.documentElement.setAttribute('lang', language);
    dayjs.locale(DAYJS_LOCALES[language]);
}

export function getLanguage(): AppLanguage {
    return (i18n.language as AppLanguage) || DEFAULT_LANGUAGE;
}

export async function changeLanguage(language: AppLanguage): Promise<void> {
    await i18n.changeLanguage(language);
    applyLanguageSideEffects(language);
    try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
        // storage disabled or unavailable: language still switches for the current session
    }
}

i18n.on('languageChanged', (language: string): void => {
    if (isSupportedLanguage(language)) {
        applyLanguageSideEffects(language);
    }
});

void i18n.use(initReactI18next).init({
    resources: {
        en: { translation: en },
        'zh-CN': { translation: zhCN },
    },
    lng: readInitialLanguage(),
    fallbackLng: 'en',
    supportedLngs: [...SUPPORTED_LANGUAGES],
    interpolation: {
        // React already escapes rendered values
        escapeValue: false,
    },
    react: {
        useSuspense: false,
    },
});

applyLanguageSideEffects(getLanguage());

export default i18n;
