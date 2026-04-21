---
name: <subsystem-name>-manual
description: <SUBSYSTEM_NAME> 子系统修改手册与公共 API 契约。修改 <PATH_GLOB> 任意文件时自动激活。包含契约铁律 / 禁止清单 / 修改前审计清单 / 反模式图鉴。
---

# <SUBSYSTEM_NAME> 子系统手册

## 0 · 触发条件

本 skill 在以下情况自动激活（或用户主动引用）：

- 修改路径匹配：`<PATH_GLOB>`（例：`src/<subsystem>/**`）
- 新增或改动符号：`<PUBLIC_API_SYMBOLS>`
- 用户说："修 <subsystem> / 改 <subsystem> / 加 <subsystem-related-feature>"

## 1 · 本 skill 管什么

**管**：
- `<PATH_GLOB>` 范围内所有文件的公共 API 契约；
- 与上下游模块的握手协议；
- FSM / Ticket / 回调生命周期规范；
- 本子系统特有的禁止模式。

**不管**（跳转到对应 skill）：
- 整体架构分层 → `<architecture-contract skill>`
- 日志规范 → `<logging skill>`
- 编码/格式 → rules 层

## 2 · 契约 / 不变量（Contract）

| # | 不变量 | 违反后果 | 证据锚点 |
|---|---|---|---|
| D1 | `<invariant-1>` | `<consequence-1>` | `<path/to/source>` L## |
| D2 | `<invariant-2>` | `<consequence-2>` | `<path/to/source>` L## |
| D3 | `<invariant-3>` | `<consequence-3>` | `<path/to/spec.md>` §# |

示例（供替换参考）：

| # | 不变量 | 违反后果 |
|---|---|---|
| D1 | `<Module>.<api>()` 返回的 Ticket 是冻结对象，禁止读 `_*` 内部字段 | 违反者会在 R14 FSM 重构时崩溃 |
| D2 | 本子系统的状态写入必须经 `commit(channel, data)`，不得直接赋值 | 并发写会导致抖动 |
| D3 | 跨层握手只允许 3 个事件：`<evt-1>` / `<evt-2>` / `<evt-3>` | 第 4 个事件 = 设计失败信号 |

## 3 · 禁止清单（Red Lines）

### 3.1 禁导入

- 禁止 `import '<forbidden-upstream-path>'`
- 禁止 `import '<forbidden-sibling-path>'`

### 3.2 禁直接写

- 禁止直接赋值 `<shared-state-name>.<field>`；走 `<commit-function>` 代笔
- 禁止读 Ticket 的 `_*` 内部字段

### 3.3 禁绕行意图

- 禁止业务代码直接调 `<internal-impl>`；必须走 `<single-entry-api>`

## 4 · 标准操作流程（Runbook）

### 4.1 加一个新 `<Feature>`

1. 在 `MODULE.md` 的 `public-api` 字段加 `<new-symbol>`；
2. 写 `Spec.md` 或在现有 spec 里追加契约段；
3. 实现代码并加 `@ai-arch` 注解声明 deps / consumers；
4. 写契约测试 `<name>.contract.test.js`；
5. 走 `post-feature-audit` skill；
6. 更新 skill 的"证据锚点"段（如果加了新 SSOT）。

### 4.2 改一个已有 `<API>`

1. 检查 `public-api` 是否改变 → 是则走"契约改动"流程；
2. 检查 `dependents`（谁在调用） → 同步评估影响；
3. 改代码 + 改测试；
4. 跑 `npm run ci`；
5. 走 `post-feature-audit`。

### 4.3 删一个 `<API>`

1. 先标 `@deprecated-at: YYYY-MM-DD`；
2. 加入 `<residue-blacklist>.json`；
3. 清除所有调用方；
4. 删实现；
5. 走 `post-refactor-audit` skill。

## 5 · 修改前审计清单（5 问）

1. 本次改动会触碰 `public-api` 吗？是 → 停下，走契约改动流程
2. 本次改动会改 FSM 合法边吗？是 → 停下，同步改 meta + contract test
3. 本次改动是否引入对上层 / 宿主的依赖？是 → 走 DI
4. 本次改动是否应该有 `@ai-arch` / `@design-invariant` 注解？
5. 本次改动有无对应测试？无测试不合入

## 6 · 反模式图鉴

### 反例 1 · `<anti-pattern-1>`

**错**：<描述>
**代价**：<描述>
**正确**：<描述>

### 反例 2 · `<anti-pattern-2>`

... （按实际子系统填）

## 7 · 证据锚点

- 源文件：`<path/to/main>.js` · `<path/to/spec>.md`
- MODULE.md：`<path>/MODULE.md`
- 契约测试：`<path>/__tests__/<name>.contract.test.js`
- 相关 rules：`<path>/<related>.mdc`
- 相关 CI：`scripts/<related>-check.mjs`
- 架构文档：`docs/YYMMDD_NN_<name>白皮书.md`

---

## 本仓库对应实现（参考，非脱敏）
- **hengine-motion-playback/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* · 动画子系统手册
- **hengine-ability-system/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* · 技能子系统手册
- **hengine-character-controller/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* · 控制器子系统手册
- **hengine-al3-debugger/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* · UI 面板子系统手册
