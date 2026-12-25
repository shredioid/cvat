# 术语表（中英文对照）

以下为界面翻译统一术语，源自计划第 3 节，已落地到语言包。

| 英文 | 简体中文 | 说明 |
|---|---|---|
| Project / Task / Job | 项目 / 标注任务 / 标注作业 | 三级概念保持一致 |
| Shape / Track | 单帧标注 / 轨迹标注 | 作为模式名称；对象列表中可用“图形 / 轨迹” |
| Points / Polyline / Polygon | 点标注 / 折线标注 / 多边形标注 | 保留通用几何含义 |
| Tag / Label / Attribute | 帧标签 / 类别标签 / 属性 | 区分整帧信息与对象类别 |
| Keyframe / Interpolation | 关键帧 / 插值 | 关键帧不等同于已审核 |
| Occluded | 被遮挡 | 记录遮挡状态 |
| Outside | 轨迹在此帧不显示 | 提示会影响轨迹有效区间 |
| Hide / Show | 隐藏 / 显示 | 仅视图控制 |
| Propagate / Merge / Split | 传播标注 / 合并 / 拆分 | 按对象与轨迹上下文 |
| Mutable | 可随帧变化 | 用于轨迹属性配置 |
| Review / Issue / Assignee | 审核 / 审核问题 / 负责人 | 区分审核问题与系统故障 |
| Annotation / Validation / Acceptance | 标注 / 验证 / 验收 | 工作阶段名称 |
| Ground truth | 参考标注 | 格式/接口标识保留原值 |

**严禁翻译**：API 字段、路由、枚举值、状态常量、CSS 选择器、测试 ID、快捷键组合、文件格式标识、模型标识、用户自定义类别及属性值、项目名称、病例编号、用户评论和标注数据。

人工复核状态：AI 初译，尚未经标注人员复核遮挡/轨迹中断/审核术语（见 test-report）。

