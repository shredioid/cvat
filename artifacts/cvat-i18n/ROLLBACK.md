# 回滚说明

本地化改动**仅替换前端镜像**，后端、数据库、数据卷均未改动。回滚方式：

## 方式 A：撤销 Compose 覆盖

```bash
docker compose -f docker-compose.yml up -d cvat_ui
```

即恢复到原始 `cvat/ui:${CVAT_VERSION:-dev}` 前端镜像。

## 方式 B：恢复原镜像标签

记录改造前的镜像引用（见 test-report 基线），将 `cvat_ui` 服务指回原镜像后重建：

```bash
docker compose -f docker-compose.yml up -d cvat_ui
```

## 注意

- 只重建前端，**禁止删除数据卷**。
- 前端回滚不影响已标注数据；后端版本保持匹配即可。
- 源码层回滚：`git checkout <base-branch>` 前先确认工作区无未提交改动。

