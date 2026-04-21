---
name: joint-module-calculator
description: 关节模组单页 index.html 架构契约；修改支路绑定、localStorage、防抖、ECharts、模组性能/强度输出时必读；data-joint-dof gearMotor_
---

# 关节模组计算器（单文件应用）

## 0. 触发条件

- 编辑 **`index.html`** 任意部分
- 用户提到：关节自由度、电机支路、齿轮支路、localStorage、`gearMotor_`、ECharts、模组性能、强度演示

动手前读完 **`REQUIREMENTS.md`** 与 **`wiki/joint-module-calculator.md`**。

## 1. Scope

- **管**：支路与自由度绑定、存储键与迁移、重算入口与防抖、ECharts 缺失降级、右侧输出与需求 R1–R5 对齐
- **不管**：`raw/` 剪藏（只读，见 `AGENTS.md`）；全局 Cursor 用户级 skill

## 2. 契约 / 不变量

| # | 不变量 | 违反后果 |
|---|--------|----------|
| D1 | 第 k 路电机、齿轮、输出轴同序号配对传动链 | 输出与输入不一致 |
| D2 | `localStorage` 键以 `REQUIREMENTS.md` 为准 | 用户存档丢失或互覆盖 |
| D3 | `scheduleJointModuleRecalc` / 防抖常量语义保持 | 卡顿或结果抖动 |
| D4 | 无 ECharts 时不抛错，主输出仍可更新 | 断网页白屏或控制台错 |
| D5 | 强度/齿轮非完整标准为「演示级」须有 hint 或文档可查 | 误用为签核依据 |

## 3. 禁止清单

- 禁止在未更新 `REQUIREMENTS.md` 的情况下新增/改名存储键
- 禁止在 `typeof echarts === 'undefined'` 路径上抛未捕获异常打断主流程
- 禁止把外壳/输出轴未参与计算的字段悄悄接入性能链（见需求表格），除非需求变更并双改

## 4. Runbook（改功能极简流程）

1. 在 `REQUIREMENTS.md` 找到对应 R 编号或架构表
2. 定位脚本中与支路相关的委托节点（如 `#motorBranches`、`#gearBranches`）
3. 改后跑 `npm run test:e2e`（见 `testing-workflow` rule）
4. 更新 `wiki/joint-module-calculator.md` 或 REQUIREMENTS「实现记录」，并在 `wiki/log.md` 追加（若属 ingest/交付）

## 5. 修改前 N 问

1. 是否影响某自由度 **k** 的独立传动链？
2. 是否要动 **localStorage** 键或快照版本？
3. ECharts 不可用时的分支是否仍安全？
4. `JOINT_RECALC_DEBOUNCE_MS` 是否需要同步文案「约 0.3s」？

## 6. 证据锚点

- `REQUIREMENTS.md` · `wiki/joint-module-calculator.md` · `index.html` 头部与脚本注释
- E2E：`e2e/index.spec.js`（若存在）

## 7. 方法论来源

基于 *260424_工程方法论* 中 **架构契约类 skill** 结构，映射到本仓单文件形态。
