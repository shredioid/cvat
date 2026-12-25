// Copyright (C) CVAT.ai Corporation
//
// SPDX-License-Identifier: MIT

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from 'antd/lib/modal';
import Text from 'antd/lib/typography/Text';
import InputNumber from 'antd/lib/input-number';
import Checkbox from 'antd/lib/checkbox';
import Collapse from 'antd/lib/collapse';

import CVATTooltip from 'components/common/cvat-tooltip';

export interface RemoveAnnotationsConfirmProps {
    open: boolean;
    stopFrame: number;
    onClose(): void;
    onRemove(from: number | undefined, to: number | undefined, removeOnlyKeyframes: boolean): void;
}

function RemoveAnnotationsConfirm(props: RemoveAnnotationsConfirmProps): JSX.Element {
    const {
        open,
        stopFrame,
        onClose,
        onRemove,
    } = props;
    const { t } = useTranslation();
    const [removeFrom, setRemoveFrom] = useState<number | undefined>();
    const [removeUpTo, setRemoveUpTo] = useState<number | undefined>();
    const [removeOnlyKeyframes, setRemoveOnlyKeyframes] = useState(false);

    useEffect(() => {
        if (open) {
            setRemoveFrom(undefined);
            setRemoveUpTo(undefined);
            setRemoveOnlyKeyframes(false);
        }
    }, [open]);

    return (
        <Modal
            destroyOnClose
            open={open}
            title={t('annotation.removeAnnotations.title')}
            className='cvat-modal-confirm-remove-annotation'
            okButtonProps={{
                type: 'primary',
                danger: true,
            }}
            okText={t('annotation.removeAnnotations.remove')}
            onCancel={onClose}
            onOk={() => {
                onRemove(removeFrom, removeUpTo, removeOnlyKeyframes);
                onClose();
            }}
        >
            <div>
                <Text>{t('annotation.removeAnnotations.aboutToRemove')} </Text>
                <Text>{t('annotation.removeAnnotations.selectRangeBelow')} </Text>
                <Text>{t('annotation.removeAnnotations.changesTakeEffect')}</Text>
                <br />
                <br />
                <br />
                <Collapse
                    bordered={false}
                    items={[{
                        key: 1,
                        label: <Text>{t('annotation.removeAnnotations.selectRange')}</Text>,
                        children: (
                            <>
                                <Text>{t('annotation.removeAnnotations.from')} </Text>
                                <InputNumber
                                    min={0}
                                    max={stopFrame}
                                    onChange={(value) => {
                                        setRemoveFrom(value ?? undefined);
                                    }}
                                />
                                <Text> {t('annotation.removeAnnotations.to')} </Text>
                                <InputNumber
                                    min={0}
                                    max={stopFrame}
                                    onChange={(value) => {
                                        setRemoveUpTo(value ?? undefined);
                                    }}
                                />
                                <CVATTooltip title={t('annotation.removeAnnotations.applicableOnlyForRange')}>
                                    <br />
                                    <br />
                                    <Checkbox
                                        checked={removeOnlyKeyframes}
                                        onChange={(check) => {
                                            setRemoveOnlyKeyframes(check.target.checked);
                                        }}
                                    >
                                        {t('annotation.removeAnnotations.deleteOnlyKeyframes')}
                                    </Checkbox>
                                </CVATTooltip>
                            </>
                        ),
                    }]}
                />
            </div>
        </Modal>
    );
}

export default React.memo(RemoveAnnotationsConfirm);
