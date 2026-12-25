// Copyright (C) 2020-2022 Intel Corporation
// Copyright (C) CVAT.ai Corporation
//
// SPDX-License-Identifier: MIT

import React from 'react';
import { useTranslation } from 'react-i18next';
import i18n from 'i18n';
import { Col } from 'antd/lib/grid';
import Icon, { CheckCircleOutlined, LoadingOutlined } from '@ant-design/icons';
import Modal from 'antd/lib/modal';
import Button from 'antd/lib/button';
import Text from 'antd/lib/typography/Text';

import { UndoIcon, RedoIcon } from 'icons';
import { ActiveControl } from 'reducers';
import { RectDrawingMethod } from 'cvat-canvas-wrapper';
import { registerComponentShortcuts } from 'actions/shortcuts-actions';
import AnnotationMenuComponent from 'components/annotation-page/top-bar/annotation-menu';
import CVATTooltip from 'components/common/cvat-tooltip';
import { ShortcutScope } from 'utils/enums';
import { subKeyMap } from 'utils/component-subkeymap';
import GlobalHotKeys, { KeyMap } from 'utils/mousetrap-react';
import { finishDrawAvailable } from 'utils/drawing';
import SaveAnnotationsButton from './save-annotations-button';

interface Props {
    saving: boolean;
    undoAction?: string;
    redoAction?: string;
    undoShortcut: string;
    redoShortcut: string;
    drawShortcut: string;
    activeControl: ActiveControl;
    rectDrawingMethod?: RectDrawingMethod;
    keyMap: KeyMap;
    onUndoClick(): void;
    onRedoClick(): void;
    onFinishDraw(): void;
}

const componentShortcuts = {
    UNDO: {
        name: i18n.t('annotation.shortcuts.undoAction'),
        description: i18n.t('annotation.shortcuts.undoActionDesc'),
        sequences: ['ctrl+z', 'command+z'],
        scope: ShortcutScope.ANNOTATION_PAGE,
    },
    REDO: {
        name: i18n.t('annotation.shortcuts.redoAction'),
        description: i18n.t('annotation.shortcuts.redoActionDesc'),
        sequences: ['ctrl+shift+z', 'command+shift+z', 'ctrl+y'],
        scope: ShortcutScope.ANNOTATION_PAGE,
    },
};

registerComponentShortcuts(componentShortcuts);

function LeftGroup(props: Props): JSX.Element {
    const { t } = useTranslation();
    const {
        saving,
        keyMap,
        undoAction,
        redoAction,
        undoShortcut,
        redoShortcut,
        drawShortcut,
        activeControl,
        rectDrawingMethod,
        onUndoClick,
        onRedoClick,
        onFinishDraw,
    } = props;

    const includesDoneButton = finishDrawAvailable(activeControl, rectDrawingMethod);

    const handlers: Record<keyof typeof componentShortcuts, (event?: KeyboardEvent) => void> = {
        UNDO: (event: KeyboardEvent | undefined) => {
            event?.preventDefault();
            onUndoClick();
        },
        REDO: (event: KeyboardEvent | undefined) => {
            event?.preventDefault();
            onRedoClick();
        },
    };

    return (
        <>
            <GlobalHotKeys keyMap={subKeyMap(componentShortcuts, keyMap)} handlers={handlers} />
            { saving && (
                <Modal
                    open
                    destroyOnClose
                    className='cvat-saving-job-modal'
                    closable={false}
                    footer={[]}
                >
                    <Text>{t('annotation.savingYourAnnotations')}</Text>
                    <LoadingOutlined />
                </Modal>
            )}
            <Col className='cvat-annotation-header-left-group'>
                <AnnotationMenuComponent />
                <SaveAnnotationsButton />
                <CVATTooltip overlay={t('annotation.undoAction', { action: undoAction, shortcut: undoShortcut })}>
                    <Button
                        style={{ pointerEvents: undoAction ? 'initial' : 'none', opacity: undoAction ? 1 : 0.5 }}
                        type='link'
                        className='cvat-annotation-header-undo-button cvat-annotation-header-button'
                        onClick={onUndoClick}
                    >
                        <Icon component={UndoIcon} />
                        <span>{t('annotation.undo')}</span>
                    </Button>
                </CVATTooltip>
                <CVATTooltip overlay={t('annotation.redoAction', { action: redoAction, shortcut: redoShortcut })}>
                    <Button
                        style={{ pointerEvents: redoAction ? 'initial' : 'none', opacity: redoAction ? 1 : 0.5 }}
                        type='link'
                        className='cvat-annotation-header-redo-button cvat-annotation-header-button'
                        onClick={onRedoClick}
                    >
                        <Icon component={RedoIcon} />
                        {t('annotation.redo')}
                    </Button>
                </CVATTooltip>
                {includesDoneButton ? (
                    <CVATTooltip overlay={t('annotation.pressToFinish', { shortcut: drawShortcut })}>
                        <Button type='link' className='cvat-annotation-header-done-button cvat-annotation-header-button' onClick={onFinishDraw}>
                            <CheckCircleOutlined />
                            {t('annotation.done')}
                        </Button>
                    </CVATTooltip>
                ) : null}
            </Col>
        </>
    );
}

export default React.memo(LeftGroup);
