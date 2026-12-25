// Copyright (C) CVAT.ai Corporation
//
// SPDX-License-Identifier: MIT

import React from 'react';
import { useTranslation } from 'react-i18next';
import Button from 'antd/lib/button';
import Dropdown from 'antd/lib/dropdown';
import { CheckOutlined, GlobalOutlined } from '@ant-design/icons';

import { AppLanguage, SUPPORTED_LANGUAGES, changeLanguage } from 'i18n';

const LANGUAGE_LABELS: Record<AppLanguage, string> = {
    'zh-CN': '简体中文',
    en: 'English',
};

function LanguageSwitcher(): JSX.Element {
    const { i18n, t } = useTranslation();
    const current = (i18n.language as AppLanguage) || 'zh-CN';

    const items = SUPPORTED_LANGUAGES.map((language) => ({
        key: language,
        label: (
            <span>
                {LANGUAGE_LABELS[language]}
                {language === current && <CheckOutlined style={{ marginLeft: 8 }} />}
            </span>
        ),
        onClick: (): void => {
            void changeLanguage(language);
        },
    }));

    return (
        <Dropdown menu={{ items }} trigger={['click']} placement='bottomRight'>
            <Button
                type='text'
                aria-label={t('language.label')}
                title={t('language.label')}
                className='cvat-language-switcher'
            >
                <GlobalOutlined />
                <span style={{ marginLeft: 8 }}>{LANGUAGE_LABELS[current]}</span>
            </Button>
        </Dropdown>
    );
}

export default React.memo(LanguageSwitcher);
