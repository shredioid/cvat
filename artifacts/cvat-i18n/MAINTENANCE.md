# 维护说明（升级时对照新增文案）

当 CVAT 升级到新提交后，按以下步骤维护中英文资源：

1. 对照新旧提交，运行增量扫描：

```bash
node cvat-ui/scripts/scan-hardcoded-strings.mjs artifacts/cvat-i18n/inventory-new.csv
```

2. 对比 `inventory.csv` 与 `inventory-new.csv`，找出新增硬编码文案。
3. 复用 `cvat-ui/src/i18n/locales/*/translation.json` 中已核准的翻译；新键同时写入 `en` 与 `zh-CN` 两份文件。
4. 运行校验并确认 0 错误：

```bash
node cvat-ui/scripts/check-i18n-resources.mjs
```

5. 重跑回归（`test-report.md` T01–T10）并重建镜像：

```bash
docker build -f Dockerfile.ui -t local/cvat-ui:2.87.1-zhcn.<rev> .
```

6. 更新 `progress.md` 与 `TERMINOLOGY.md` 的人工复核状态。

## 翻译规则

- 复用同一含义的同一资源键（`t('common.save')` 等）。
- 保留占位符 `{{var}}`、换行、快捷键、富文本标签与品牌名。
- 危险操作写清对象与结果；歧义项标记 `needs_review`。
- 不向翻译服务发送真实截图、病例、令牌、内部地址或生产日志。

