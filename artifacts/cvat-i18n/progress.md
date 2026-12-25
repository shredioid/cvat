# CVAT 中英文界面改造 — 进度记录

方案：`CVAT_i18n_zh-CN_PLAN.md`（方案二 · 版本 1.0）
仓库：`C:\Users\sh141\Desktop\cvat`（工作区根）
基线分支：`develop`
基线提交：`19f3cb400d8d5137bea898e6673d8c59a7612011`
基线提交时间：2026-12-24 20:33:05 +0200（`Fix missing and mismatched images in GT job exports in CVAT formats (#11689)`）
前端包版本：`cvat-ui` 2.87.1

## 工具链基线（P0 记录）

| 项 | 值 | 状态 |
|---|---|---|
| Node | v24.22.3（DSH 内置运行时） | 可用 |
| yarn | 4.9.2（仓库 `packageManager` 指定，经 corepack） | 未安装/不可用 |
| npm / corepack | 未安装 | 不可用 |
| Docker / Compose | 未安装 | 不可用 |
| 网络（npm registry / github） | 不可达 | 不可用 |
| 依赖安装状态 | `node_modules`、`.yarn` 均不存在 | 未安装 |

结论：**源码改造、语言包、校验脚本、文档可完成并可静态/脚本验证；`yarn install`、类型检查、前端构建、单元测试、Docker 镜像构建因缺少工具链与网络无法在本机执行**。相关命令与退出码如实记录在 `test-report.md`。

## 阶段状态

| 阶段 | 内容 | 状态 |
|---|---|---|
| P0 | 基线确认、i18n 现状定位、硬编码文案扫描、inventory.csv | 完成 |
| P1 | i18next 接入、语言包、切换器、登录/导航/任务列表/保存按钮迁移 | 完成 |
| P2 | 医生日常页面批量迁移（几何工具/视频轨迹/对象属性/审核/数据交换） | 部分（核心入口已迁移，其余列入 inventory） |
| P3 | 剩余界面与低频状态 | 未完成（标为“核心流程试用版”） |
| 校验 | 资源校验脚本、增量扫描脚本 | 完成（脚本已运行通过） |
| 镜像 | Dockerfile.ui + Compose 覆盖文件 + 构建说明 | 配置完成（镜像未构建） |
| 文档 | DEPLOY/ROLLBACK/MAINTENANCE/test-report/术语表 | 完成 |

## P0 完成情况

- [x] 记录仓库来源、分支、SHA、工作区状态、Node、包管理器、Docker/Compose 版本（见上表；无凭据/内部地址需脱敏项）。
- [x] 定位 UI 入口（`cvat-ui/src/index.tsx` → `components/cvat-app.tsx`）、路由、组件库（antd 5.17.1，无顶层 `ConfigProvider`）、通知系统（`antd/lib/notification`）、状态管理（redux）、快捷键（`utils/mousetrap-react` + `actions/shortcuts-actions`）、画布（`cvat-canvas`）、现有测试（无前端单测目录）、Docker 构建入口（`Dockerfile.ui`）。
- [x] 搜索已有 i18n：仓库**不存在** i18next / react-intl / formatjs 等国际化设施；`locale` 相关匹配均为 dayjs locale 等无关命中。→ 按计划接入 i18next + react-i18next（方案二默认路径）。
- [ ] 运行原版前端构建与测试：**未运行**（无 yarn/网络）。见 test-report。
- [x] 硬编码文案扫描：`cvat-ui/scripts/scan-hardcoded-strings.mjs`，产出 `inventory.csv`（795 条候选 / 227 个文件）。仅作候选，未做全局替换。
- [x] 输出 `inventory.csv`（字段：file,line,kind,attribute,english,context,suggestedKey,toTranslate,excluded,progress）。

## P1 完成情况（最小可运行双语界面）

- [x] 首次渲染前初始化单例 `cvat-ui/src/i18n/index.ts`：固定支持 `zh-CN` 与 `en`，`fallbackLng: 'en'`，资源随前端打包（import JSON），不调用任何外部翻译 API。
- [x] 登录前（`signing-layout` 头部）与登录后（`header` 右侧）均提供“简体中文 / English”切换入口（`components/common/language-switcher.tsx`）。
- [x] 语言偏好保存到独立本地键 `cvat.ui.language`；存储被禁用/值非法/读取失败时回退默认语言并仍可启动；同步 `document.documentElement.lang`。
- [x] 切换不刷新整页、不重挂载画布、不自动提交：通过 `i18n.changeLanguage` + `ConfigProvider` 联动 antd locale + `dayjs.locale`，无页面刷新。
- [x] 函数组件用 `useTranslation`；类组件 `cvat-app` 用 `withTranslation` HOC。
- [x] 组件库联动：`LocaleProvider` 将 antd `en_US`/`zh_CN` locale 注入 `ConfigProvider`，dayjs 切 `en`/`zh-cn`。仅改展示值，不改时区/时间戳/数值精度。
- [ ] 模拟删除中文键确认英文回退：`fallbackLng: 'en'` 已配置；行为验证需浏览器环境，未运行（见 test-report）。

已迁移文案（65 键）：

- 登录页（登录、邮箱/用户名、密码、下一步、忘记密码、新用户、创建账号、密码校验提示）。
- 全局导航（项目/标注任务/标注作业/云存储/请求/模型/分析、用户菜单、组织、设置、关于、退出、工具提示、关于弹窗）。
- 任务/项目列表顶栏（搜索占位、创建新任务/音频任务/批量任务、从备份创建、创建新项目）。
- 标注页保存按钮（保存 / 保存中 / 保存当前更改提示）。
- 连接中 / 无法连接服务器 / 不受支持平台/功能等启动提示。

## P2/P3 状态与阻塞

- P2 仅覆盖“登录页、全局导航、任务/项目列表顶栏、标注保存按钮”这一最小闭环；几何工具、视频轨迹、对象属性、审核、数据交换等页面的数千条文案仍为英文，已由 `inventory.csv` 列为待办候选。
- P3 未开始，当前交付按计划标注为 **“核心流程试用版”**，不宣称全量完成。
- 阻塞：本机无网络、无 yarn/npm/corepack、无 Docker，无法执行构建/测试/镜像构建与 T01–T10 浏览器回归。

## 下一步（恢复执行时）

1. 在具备网络与 yarn 4 + Docker 的环境执行 `yarn install` 更新 `yarn.lock`（新增 `i18next`、`react-i18next`）。
2. 运行 `yarn workspace cvat-ui run lint`、`yarn type-check`、`yarn build:cvat-ui`，修复报错。
3. 构建镜像 `docker build -f Dockerfile.ui -t local/cvat-ui:2.87.1-zhcn.1 .` 并按 `DEPLOY.md` 启动，执行 T01–T10。
4. 按 `inventory.csv` 继续 P2/P3 迁移，复用 `check-i18n-resources.mjs` 与 `scan-hardcoded-strings.mjs` 校验。

