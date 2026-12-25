# 部署说明（全新测试环境 + 升级切换）

> 本文针对**测试环境**。生产部署由使用方另行安排。

## 0. 前置条件

- 与后端配套的 CVAT 源码基线（本仓库 `develop` @ `19f3cb400d8d5137bea898e6673d8c59a7612011`）。
- 网络可达 npm registry 与 Docker Hub（用于安装依赖、拉取基础镜像）。
- Node 20+、yarn 4（corepack）、Docker + Compose v2。

## 1. 构建前端源码

```bash
corepack enable
yarn install --immutable            # 会更新 yarn.lock（新增 i18next / react-i18next）
yarn type-check                     # tsc -p cvat-ui/tsconfig.json
yarn workspace cvat-ui run lint
yarn build:cvat-ui                  # 产物在 cvat-ui/dist
```

## 2. 构建本地化前端镜像

```bash
docker build -f Dockerfile.ui -t local/cvat-ui:2.87.1-zhcn.1 .
```

> `Dockerfile.ui` 已包含 `cvat-ui` 全部源码（含 `src/i18n` 语言包），无需额外步骤。

## 3. 启动（仅替换前端镜像）

```bash
docker compose -f docker-compose.yml -f artifacts/cvat-i18n/docker-compose.i18n.yml up -d cvat_ui
```

如需自定义镜像标签：

```bash
CVAT_UI_I18N_IMAGE=local/cvat-ui:2.87.1-zhcn.1 \
  docker compose -f docker-compose.yml -f artifacts/cvat-i18n/docker-compose.i18n.yml up -d cvat_ui
```

## 4. 切换语言

- 界面右上角（登录后）或登录页右上角（登录前）点击“简体中文 / English”。
- 首次使用默认简体中文；偏好保存于浏览器本地键 `cvat.ui.language`。
- 切换不刷新页面，不影响标注数据。

## 5. 验证

1. 登录并确认界面为简体中文；切英文再切回中文，确认标注任务、帧号、缩放、选中对象、未保存修改均不丢失。
2. 执行 `test-report.md` 中的 T01–T10。
3. 运行资源校验：

```bash
node cvat-ui/scripts/check-i18n-resources.mjs
```

