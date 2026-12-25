// Copyright (C) CVAT.ai Corporation
//
// SPDX-License-Identifier: MIT

import React from 'react';
import { useTranslation } from 'react-i18next';
import ConfigProvider from 'antd/lib/config-provider';
import enUS from 'antd/es/locale/en_US';
import zhCN from 'antd/es/locale/zh_CN';

import { AppLanguage } from 'i18n';

const ANT_DESIGN_LOCALES: Record<AppLanguage, typeof enUS> = {
    en: enUS,
    'zh-CN': zhCN,
};

interface Props {
    children: React.ReactNode;
}

function LocaleProvider(props: Props): JSX.Element {
    const { children } = props;
    const { i18n } = useTranslation();
    const language = (i18n.language as AppLanguage) || 'zh-CN';
    const locale = ANT_DESIGN_LOCALES[language] ?? enUS;

    return (
        <ConfigProvider locale={locale}>
            {children}
        </ConfigProvider>
    );
}

export default LocaleProvider;
