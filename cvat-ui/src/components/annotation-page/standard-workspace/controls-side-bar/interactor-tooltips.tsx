// Copyright (C) 2021-2022 Intel Corporation
//
// SPDX-License-Identifier: MIT

import React from 'react';
import { useTranslation } from 'react-i18next';
import Image from 'antd/lib/image';
import Paragraph from 'antd/lib/typography/Paragraph';
import Text from 'antd/lib/typography/Text';

interface Props {
    name?: string;
    gif?: string;
    message?: string;
    withNegativePoints?: boolean;
}

function InteractorTooltips(props: Props): JSX.Element {
    const {
        name, gif, message, withNegativePoints,
    } = props;
    const { t } = useTranslation();
    const UNKNOWN_MESSAGE = t('annotation.controls.noInteractorHelp');
    const desc = message || UNKNOWN_MESSAGE;
    return (
        <div className='cvat-interactor-tip-container'>
            {name ? (
                <>
                    <Paragraph>{desc}</Paragraph>
                    <Paragraph>
                        <Text>{t('annotation.controls.preventServerRequests')}</Text>
                        <Text strong>{' Ctrl '}</Text>
                        <Text>{t('annotation.controls.key')}</Text>
                    </Paragraph>
                    <Paragraph>
                        <Text>{t('annotation.controls.positivePoints')} </Text>
                        {withNegativePoints ? (
                            <Text>{t('annotation.controls.negativePoints')} </Text>
                        ) : null}
                    </Paragraph>
                    {gif ? <Image className='cvat-interactor-tip-image' alt='Example gif' src={gif} /> : null}
                </>
            ) : (
                <Text>{t('annotation.controls.selectInteractorForHelp')}</Text>
            )}
        </div>
    );
}

export default React.memo(InteractorTooltips);
