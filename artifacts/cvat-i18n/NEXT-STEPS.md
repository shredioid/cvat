# 下一阶段任务清单（NEXT-STEPS.md）

> 本机（`C:\Users\sh141\Desktop\cvat`）当前**无 yarn/npm/corepack、无 Docker、无 HTTPS 网络**，无法执行依赖安装、前端构建、测试与镜像构建。本文件是下一阶段（在具备条件的环境，例如可达的 SSH 服务器或带工具链的机器）可执行的完整任务清单。
>
> 当前代码基线已提交到 GitHub（分支 `sh/i18n-zh-cn`），可在任意有网环境 `git clone` 后继续。

## 0. 获取代码

```bash
git clone git@github.com:shredioid/cvat.git
cd cvat
git checkout sh/i18n-zh-cn          # 含全部 i18n 改造
git log --oneline -3                # 确认基线提交与后续提交
```

## 1. 安装依赖并锁定版本（必须先做）

```bash
corepack enable                      # 启用 yarn 4
yarn install --immutable             # 安装全部依赖并生成/校验 yarn.lock
```

> `cvat-ui/package.json` 已新增 `i18next@^24.2.3` 与 `react-i18next@^15.5.1`；`yarn install` 会把这些写入 `yarn.lock`。若 `--immutable` 因锁文件变更失败，改用 `yarn install` 重新生成锁文件，确认后提交 `yarn.lock`。

## 2. 静态检查与构建（按顺序，逐个通过再继续）

```bash
yarn type-check                                      # tsc -p cvat-ui/tsconfig.json
yarn workspace cvat-ui run lint                      # eslint src
yarn build:cvat-ui                                   # webpack 生产构建 → cvat-ui/dist
```

预期：零类型错误、零 lint 错误、构建成功。若出现与 i18n 相关的报错，优先检查：
- `antd/es/locale/en_US`、`antd/es/locale/zh_CN` 是否存在（antd 5 已内置）。
- `withTranslation`/`WithTranslation` 是否自 `react-i18next` 正确导入（类组件 `cvat-app` 使用）。

## 3. 资源校验（纯 Node，无依赖，任何环境可跑）

```bash
node cvat-ui/scripts/check-i18n-resources.mjs          # 期望 exit 0，0 错误
node cvat-ui/scripts/scan-hardcoded-strings.mjs artifacts/cvat-i18n/inventory-new.csv
```

## 4. 构建本地化前端镜像

```bash
docker build -f Dockerfile.ui -t local/cvat-ui:2.87.1-zhcn.1 .
docker images local/cvat-ui                              # 记录镜像 ID
docker save local/cvat-ui:2.87.1-zhcn.1 -o cvat-ui-zhcn.tar
sha256sum cvat-ui-zhcn.tar                               # 记录校验值（交付物）
```

## 5. 隔离环境启动与回滚验证

```bash
# 启动（只替换前端镜像，保留数据卷）
docker compose -f docker-compose.yml -f artifacts/cvat-i18n/docker-compose.i18n.yml up -d cvat_ui

# 回滚（撤销前端覆盖，恢复原 cvat/ui 镜像）
docker compose -f docker-compose.yml up -d cvat_ui
```

> 详见 `DEPLOY.md` 与 `ROLLBACK.md`。**禁止删除数据卷。**

## 6. 执行 T01–T10 双语回归

按 `test-report.md` 第 4 节逐条执行，记录通过/失败/受阻与证据（截图、命令、退出码）。数据一致性判定遵循计划 4.2 节：对比原版与中文版 API 的 tags/shapes/tracks 与导出结果，只排除已记录的非业务差异。

## 7. 继续 P2/P3 文案迁移

以 `artifacts/cvat-i18n/inventory.csv`（795 条候选 / 227 文件）为工作清单，优先级：

1. 标注主界面（播放、步进、帧跳转、缩放、撤销/重做、快捷键帮助）——部分已迁移。
2. 几何工具（点/折线/多边形/矩形/画笔/骨架/帧标签）。
3. 视频轨迹（关键帧/插值/遮挡/Outside/隐藏/合并/拆分/传播）。
4. 对象及属性、质量审核、数据交换（导入/导出/备份）。

每批：迁移 → `check-i18n-resources.mjs` 校验 → 类型检查 → 双语浏览器检查 → 更新 inventory.csv 的 progress 列。

## 8. 更新交付物

- 更新 `test-report.md`（补实际命令、退出码、T01–T10 结果、双语截图）。
- 更新 `progress.md` 的阶段状态与“下一步”。
- 若人工复核过遮挡/轨迹中断/审核术语，更新 `TERMINOLOGY.md` 复核状态。
- 提交新 `yarn.lock` 与后续改动到同一分支，需要时另开 PR。

## 9. 明确不做

- 不修改后端、数据库、模型服务、导出协议或标注数据逻辑。
- 不替换生产服务、不迁移生产数据库、不读取真实病例（仅用合成图像/视频）。
- 不覆盖官方镜像标签、不删除数据卷。
