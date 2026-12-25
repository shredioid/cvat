# 测试报告（test-report.md）

方案：`CVAT_i18n_zh-CN_PLAN.md` 第 4 节
基线提交：`19f3cb400d8d5137bea898e6673d8c59a7612011`（分支 `develop`）
报告时间：2026-12-25（Asia/Shanghai）

## 1. 结论摘要

- 源码改造、语言包、校验脚本、扫描脚本、Compose 覆盖与文档已完成。
- **可执行校验已运行并通过**：语言资源校验（0 错误）、硬编码文案扫描（产出 795 条候选）。
- **未运行**（原因见第 3 节）：`yarn install`、类型检查、lint、前端生产构建、单元测试、Docker 镜像构建、T01–T10 浏览器回归。
- 因此当前交付标注为 **“核心流程试用版”**，未完成数据一致性与回滚的实机验证，**不得标记为可上线**。

## 2. 已运行的检查（实际命令与退出码）

| 命令 | 结果 | 退出码 |
|---|---|---|
| `node cvat-ui/scripts/check-i18n-resources.mjs` | 校验 en=65 键 / zh-CN=65 键，JSON 解析、重复键、缺失键、空译文、占位符、富文本标签全部通过 | 0 |
| `node cvat-ui/scripts/scan-hardcoded-strings.mjs` | 扫描 593 文件，候选 795 条 / 227 文件，写出 `artifacts/cvat-i18n/inventory.csv` | 0 |
| `JSON.parse` 校验两份 locale JSON（Node 直读） | 通过 | 0 |

运行环境：DSH 内置 Node `v24.22.3`（纯 Node 脚本，无第三方依赖）。

## 3. 未能运行的检查及原因

| 检查 | 命令 | 未运行原因 |
|---|---|---|
| 依赖安装 | `yarn install --immutable` | 本机无 yarn/npm/corepack，且 npm registry 网络不可达 |
| 类型检查 | `yarn type-check` | 依赖未安装，`tsc` 与类型包缺失 |
| lint | `yarn workspace cvat-ui run lint` | 同上 |
| 前端生产构建 | `yarn build:cvat-ui` | 同上 |
| 单元测试 | （本仓库 cvat-ui 无单测脚本） | 无前端单测目录，且依赖未安装 |
| Docker 镜像构建 | `docker build -f Dockerfile.ui ...` | 本机无 Docker，且需网络拉取基础镜像 |
| T01–T10 浏览器回归 | 见第 4 节 | 无后端实例、无 Docker、无浏览器自动化环境 |

**这些项未通过/未运行，按计划如实标注，未虚构通过。**

## 4. T01–T10 双语回归结果

| ID | 操作 | 状态 | 证据/原因 |
|---|---|---|---|
| T01 | 语言偏好、登录、切换、刷新 | 未运行 | 无后端/浏览器环境 |
| T02 | 创建项目/任务/作业，中英文名与属性 | 未运行 | 同上 |
| T03 | 绘制几何后切换语言，数据不丢 | 未运行 | 同上 |
| T04 | 轨迹关键帧/遮挡/Outside | 未运行 | 同上 |
| T05 | 帧标签/属性/重新打开 | 未运行 | 同上 |
| T06 | 审核问题/评论/提交/验收 | 未运行 | 同上 |
| T07 | 导出/导入，API 原始数据一致 | 未运行 | 同上 |
| T08 | 网络失败/无权限/删除确认提示 | 未运行 | 同上 |
| T09 | 1366×768 / 1920×1080 / 125% 布局 | 未运行 | 同上 |
| T10 | 本地镜像启动并回滚 | 未运行 | 无 Docker，镜像未构建 |

## 5. 静态验证与自审

- 语言包两份 JSON 结构完全对称，占位符 `{{shortcut}}`/`{{name}}` 等逐项一致。
- `LocaleProvider` 包裹整棵树，antd locale 与 dayjs locale 随 `i18n.language` 联动；`fallbackLng: 'en'` 保证缺译回退。
- 语言切换用 `changeLanguage` 即时生效（`useTranslation` 订阅），无 `window.location.reload`。
- 未改动任何后端、数据库、模型服务、导出协议或标注数据逻辑。

## 6. 已知问题与风险

1. `yarn.lock` 未更新：新增 `i18next@^24.2.3`、`react-i18next@^15.5.1` 后需在联网环境 `yarn install` 重新生成锁文件与 `node_modules`。
2. `cvat-app.tsx` 使用 `withTranslation` HOC（类组件）；该 HOC 在 react-i18next v14/v15 仍可用，但未通过类型检查验证。
3. antd 静态方法（`notification` / `Modal.warning`）的“确定/取消”按钮文案需 `ConfigProvider.config({ holderRender })` 才能完全本地化；本次未接入，作为后续项。
4. 快捷键帮助弹窗中的快捷键名称/描述仍为英文（`registerComponentShortcuts` 在模块加载期注册，需在渲染期翻译），列入 P2。
5. 任务/项目列表的列头、筛选器、空状态等大量文案尚未迁移，见 `inventory.csv`。

## 7. 产物清单

| 产物 | 位置 |
|---|---|
| 前端源码（含 i18n 改造） | `cvat-ui/src/` |
| 独立语言包 | `cvat-ui/src/i18n/locales/{en,zh-CN}/translation.json` |
| 资源校验脚本 | `cvat-ui/scripts/check-i18n-resources.mjs` |
| 硬编码文案扫描脚本 | `cvat-ui/scripts/scan-hardcoded-strings.mjs` |
| 原文清单 | `artifacts/cvat-i18n/inventory.csv` |
| 进度 | `artifacts/cvat-i18n/progress.md` |
| 术语表 | `artifacts/cvat-i18n/TERMINOLOGY.md` |
| 部署/回滚/维护 | `artifacts/cvat-i18n/{DEPLOY,ROLLBACK,MAINTENANCE}.md` |
| Compose 覆盖 | `artifacts/cvat-i18n/docker-compose.i18n.yml` |
