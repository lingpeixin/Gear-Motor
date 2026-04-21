---
name: post-feature-audit
description: 关节模组页大改动或 PR 前做交付审计；说 audit、验收、review、合并前检查 时触发；输出 P0/P1/P2 清单
---

# 功能交付后审计（本仓库）

## 0. 触发条件

- 用户说：审计、验收、review、合并前检查、post feature、交付检查
- **`index.html`** 单次改动较大（例如 >80 行）或动到计算/存储键
- PR / MR 提交前

## 1. Scope

- 产出：**P0 / P1 / P2** 问题表、是否可合入结论
- 不替代：人类安全审查或正式工程签核

## 2. 审计维度（适配单文件 + Wiki）

### 2.1 需求与 SSOT

- 行为是否与 **`REQUIREMENTS.md`** 及 **R1–R5** 一致？界面是否仍为唯一产品事实源？

### 2.2 支路与存储

- `data-joint-dof` / 支路序号是否仍一致？`gearMotor_*` 键是否未擅自改名？

### 2.3 健壮性

- ECharts 缺失路径是否仍不抛错？localStorage 不可用是否有合理降级（若已实现）？

### 2.4 测试

- `npm run test:e2e` 是否通过？关键路径是否需新断言？

### 2.5 文档与 Wiki

- 架构或功能变了是否更新 **`wiki/joint-module-calculator.md`** 或 REQUIREMENTS？是否需 **`wiki/log.md`** 追加？

### 2.6 债与 TODO

- 新 TODO 是否有语境（非无头 `// TODO`）？

## 3. 分级

- **P0**：错传动链、存储键静默破坏、未捕获异常打断主流程、E2E 全红 —— 不得合入
- **P1**：文档未同步、缺关键 E2E —— 建议本 PR 或紧随修复
- **P2**：命名、注释、性能微优化

## 4. 依据

方法论模板 *template-post-feature-audit*，裁剪为与本仓 AGENTS + 单页 SPA 一致。
