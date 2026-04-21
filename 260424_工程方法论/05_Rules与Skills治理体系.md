# 卷五 · Rules 与 Skills 治理体系（方法论核心章）

- **文档编号**：260424_67_05
- **版本**：v1.0 · 2026-04-24
- **前置**：[260424_67_02_七条工程哲学.md](02_七条工程哲学.md) · [260424_67_03_分层架构与目录骨架.md](03_分层架构与目录骨架.md)
- **读者**：任何用 Cursor / Claude Code / GitHub Copilot 等 AI 协作工具的团队；想把"隐性知识"显性化的架构师

---

## 0. TL;DR

在 AI 辅助编码时代，工程质量的瓶颈**不是写代码快不快，而是 AI 的输出是否与团队约定一致**。

Hengine 的答案是**两层显性知识工程**：

- **Rules**（`.cursor/rules/*.mdc`，13 条）：**短、强制、自动触发**，管"不能做什么"（禁令）和"必须做什么"（编码基建）。
- **Skills**（`.cursor/skills/*/SKILL.md`，18 个）：**长、半自动触发、runbook 式**，管"怎么做"（契约/审计/子系统手册）。

这两者不是两套东西，而是**一个连续光谱**——短红线用 rule，长操作文档用 skill。**复刻的最大门槛不是写一两条规则，而是把它们建成"治理体系"**：有分类、有决策判据、有结构模板、有触发机制、有失败时的自愈。

本卷提供：

1. Rules vs Skills 的 **决策边界**（glob/alwaysApply vs 语义触发/长 runbook）；
2. 13 条 rules 按**编码基建 / 架构分层 / UI-VI / 流程元 / 产物规范**五维分类；
3. 18 个 skills 按**架构契约 / 子系统手册 / 流程元 / 基建守卫 / 外联**五维分类；
4. **何时为一个模块配 skill 的 3 个判据**；
5. **Skill 标准结构模板**（触发 / 契约 / 禁止 / 审计清单 / 修改前 N 问）。

---

## 1. 为什么需要这一套治理

### 1.1 问题：AI 协作的"输入侧熵增"

没有 rules / skills，AI 每次会话都面对一片空白：

- **坐标系不会对齐**：它会随机选择左手/右手系，Y/Z 谁朝上；
- **命名不会统一**：同一语义的变量有 5 种写法；
- **分层会穿透**：核心层里冒出 `document.getElementById`；
- **注释和文档会失真**：每次"修小 bug"留下一段过时注释；
- **架构契约会被悄悄破坏**：比如 `bodyPose` 突然被 UI 组件直接写入。

单人 code review 能挡住，团队规模扩大就挡不住。**必须让约束变成 AI 的"输入前置"**。

### 1.2 方案：把显性知识前置到 agent 的上下文

Cursor 的 **rules + skills** 机制本质上是"让 agent 在动手前**先被前置上下文**约束"。Hengine 把它用到极致：

- 对**常态编码**（每次都该遵守）→ 用 rule + `alwaysApply:true`；
- 对**按文件触发**（只有改特定目录才相关）→ 用 rule + `globs:`；
- 对**按自然语言场景触发**（"我要改步态"）→ 用 skill；
- 对**长 runbook**（需要 500+ 行说明的操作规程）→ 用 skill（rule 不适合太长）。

---

## 2. Rules vs Skills 决策边界

### 2.1 核心决策矩阵

| 维度 | Rules | Skills |
|---|---|---|
| **长度** | 短（<150 行） | 长（200–1500 行） |
| **触发方式** | `alwaysApply` / `globs:` 按文件路径自动注入 | `description` 自然语言匹配 + 用户提示 |
| **目的** | 禁令 / 硬约束 / 编码基建 | 操作规程 / 子系统契约 / 审计清单 |
| **执行刚度** | 强（违反 = 明显错） | 中（违反 = 行为失真，但不一定直接报错） |
| **维护成本** | 低 | 中高 |
| **典型开头** | "禁止..." / "必须使用..." | "触发条件..." / "修改前读此..." |
| **典型体积** | 10–80 行 | 100–1200 行 |

### 2.2 三个选择判据（按优先级）

1. **这条知识是不是"每次碰这类文件都该提醒"？** 是 → rule；否 → skill。
2. **这条知识超过 200 行吗？** 超过 → skill（rule 塞进去会被截断）。
3. **这条知识是不是"runbook 式"（有步骤、有清单、有判定流程）？** 是 → skill；否 → rule。

### 2.3 反例（别做的事）

- **写成巨型 rule**：把 500 行的"子系统手册"塞进 rule，会挤占 agent 上下文，且每次都注入 → 性价比极低。
- **把短禁令写成 skill**：比如"commit 必须 UTF-8"只有 3 行判定，却写成 skill，agent 可能不触发。
- **rule 里掺 runbook**：开头两句是禁令，后面是步骤，agent 很可能只读开头就截断。

---

## 3. Hengine 13 条 Rules 详表（五维分类）

按治理维度分类：

### 3.1 · 编码基建（4 条）

| Rule | 触发 | 约束核心 |
|---|---|---|
| **encoding-utf8.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | globs: `*.js`/`*.ts`/`*.vue`/`*.md` | 所有文件保存为 UTF-8 无 BOM；禁止 GBK |
| **commit-encoding.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | alwaysApply | commit 消息 UTF-8；禁止在 git 里写乱码 |
| **project-paths.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | alwaysApply | 路径分隔符、操作系统差异约定 |
| **tokens.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | alwaysApply | CSS 颜色/字号/间距一律走设计 token，禁硬编码 |

### 3.2 · 架构分层（3 条）

| Rule | 触发 | 约束核心 |
|---|---|---|
| **portable-engine-core.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | globs: `src/control/**` `src/robot/**` `src/math/**` `src/estimator/**` `src/perception/**` | 核心层禁 import Three/DOM/网络；时钟/日志走 host facade |
| **pose-pipeline.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | globs: `src/control/**` `src/render/**` `src/behavior/**` | bodyPose/footTargets 只能走 pose-commit |
| **engine-conventions.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | alwaysApply | 坐标系 / 单位 / 层级 / 接口命名惯例 |

### 3.3 · UI/VI（1 条）

| Rule | 触发 | 约束核心 |
|---|---|---|
| **dropdown-select-convention.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | globs: `src/components/**` `src/ui/**` | 下拉统一用 ProwSelect/RekaSelect；禁裸 `<select>` |

### 3.4 · 流程元（3 条）

| Rule | 触发 | 约束核心 |
|---|---|---|
| **architect-role.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | alwaysApply | AI 以架构师身份对话；不做无审计的 patch |
| **plan-integrity.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | alwaysApply | 方案/文档**只追加不覆写**；改前问过用户 |
| **testing-workflow.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | alwaysApply | 改代码必配单测 / 回归 |

### 3.5 · 产物规范（2 条）

| Rule | 触发 | 约束核心 |
|---|---|---|
| **logo-generation.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | globs: `public/assets/logos/**` | Logo 生成规范与品牌一致性 |
| **network-git.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* | alwaysApply | Git 推送、远程操作的审慎规范 |

### 3.6 复刻建议：最小 rules 集（5 条起步）

新项目建议第一版至少有这 5 条：

1. **encoding** — 编码统一（UTF-8 + 换行符）
2. **layer-purity** — 核心层禁穿透（glob 匹配核心目录）
3. **plan-integrity** — 文档只追加
4. **architect-role** — AI 对话风格
5. **testing-workflow** — 改码必测

其他按需增长，**别一次性写 13 条，前期过多会被 agent 忽略**。

---

## 4. Hengine 18 个 Skills 详表（五维分类）

### 4.1 · 架构契约（6 个，方法论地基）

| Skill | 触发场景 | 作用 |
|---|---|---|
| **hengine-architecture/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 改任何 `src/` | 坐标系 / 分层 / DI / ESM 导出规则 |
| **hengine-motion-contract/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 改 render/motion/behavior/robot | 坐标系六问 / 三大公共 API / 禁跨层 reach-in |
| **hengine-motion-playback/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 改 motion/ 或 anim-clip-player 公共面 | Ticket 公共契约 / FSM 全路径 / Cancel-before-go |
| **hengine-character-controller/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 改步态启停 / HUD 状态 | CC 生命周期禁令 / API 复用矩阵 / 3A 接口 |
| **hengine-ability-system/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 改 behavior/ability | SkillDef schema / PhaseMachine / cancelableByMove |
| **robotics-core-purity/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 改控制核心 | 核心/宿主硬边界 / `@ci-allow` 白名单约定 |

### 4.2 · 子系统手册（4 个）

| Skill | 覆盖模块 |
|---|---|
| **hengine-al3-debugger/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | `components/panels/asset-library-3a/**` |
| **hengine-comms/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | WebSocket / DataPump / 实机控制帧 |
| **hengine-ui/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | UI 面板结构 |
| **hengine-ui-vi/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | VI / token 应用 |

### 4.3 · 流程元（3 个）

| Skill | 触发场景 |
|---|---|
| **hengine-writing/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 写研发文档 |
| **post-feature-audit/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 功能交付后 |
| **post-refactor-audit/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 模块替换/重构完成后 |

### 4.4 · 基建守卫（2 个）

| Skill | 作用 |
|---|---|
| **hengine-logging/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 禁裸 console.*，走 logger |
| **encoding-guard/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 文件编码自愈 |

### 4.5 · 外联 / 元工具（3 个）

| Skill | 用途 |
|---|---|
| **feishu-bot/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 飞书通知推送 |
| **openclaw-onboard/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | 新同事工作站一键配置 |
| **workspace-health/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* | Grep/Glob 报错自愈 |

> 另有用户 `C:\Users\*\.cursor\skills` 下的全局 skill（`bugfix-audit-first` / `embedded-firmware-audit` / `ros-robotics` 等），不在本仓库范围，但同属治理体系的**外层**。

---

## 5. 何时为一个模块配 skill（3 个判据）

新项目不必一开始有 18 个 skill，按以下判据**按需新增**：

### 判据 1 · 这个模块有"修改前必须先懂的契约"吗？

如果模块对外暴露**多个相互关联的 API**，且 API 有**时序/状态机**约束（例如 Motion 的 Ticket 模型 / AbilitySystem 的 PhaseMachine），则必须配 skill。

### 判据 2 · 这个模块有"常见误用"积累吗？

如果历史 bug 里**同一个模块被绕过/穿透超过 3 次**（例如 Ability 被直接改 pose 而不经 AS），则必须配 skill，把 "不要绕过"明示化。

### 判据 3 · 这个模块和上下游有"难以单测验证的约束"吗？

例如 UI-VI 规范（视觉对齐）、坐标系一致性——无法靠单测发现的约束，必须配 skill 让 AI 协作时就执行检查。

**三条中命中任意一条就该配 skill。** 一个都没命中的模块（纯内部实现、外部 API 简单），MODULE.md 就足够。

---

## 6. Skill 标准结构模板

基于 Hengine 18 个 skills 的共性提炼，推荐所有 skill 用如下 8 段结构：

```markdown
---
name: <kebab-case-name>
description: <一句话说明触发场景与作用>
---

# <Skill 标题>

## 0. 触发条件（Trigger）
- 用户说 "XX/YY/ZZ" 时
- 修改路径匹配 glob `...`
- 新增符号 `...` 时

## 1. 本 skill 管什么不管什么（Scope）
- 管：XXX
- 不管：YYY（→ 跳到 skill-Z）

## 2. 契约 / 不变量（Contract）
| # | 不变量 | 违反后果 |
|---|---|---|
| D1 | ... | ... |

## 3. 禁止清单（Red Lines）
- 禁止 A
- 禁止 B

## 4. 标准操作流程（Runbook）
### 4.1 改 XX 的 7 步法
1. ...
2. ...

## 5. 修改前审计清单（N 问）
1. ...
2. ...

## 6. 反模式图鉴
- 反例 1：...（错在哪 / 为什么错 / 正确做法）
- 反例 2：...

## 7. 证据锚点
- 相关 docs/*.md
- 相关 scripts/ci-*.mjs
- 相关 MODULE.md
```

### 6.1 各段的重要性排序

**必须有**（排第 1 档）：触发条件 + 禁止清单 + 证据锚点
**强烈建议**（排第 2 档）：契约表格 + 修改前审计清单
**按需**（排第 3 档）：反模式图鉴 + 标准操作流程（复杂模块才写）

### 6.2 反例：Hengine 历史踩过的 skill 坑

**坑 1**：把"反模式图鉴"写得特别长（50 个反例），结果 agent 读到一半就截断，重要禁令反而没读到 → **把禁止清单永远放在前面**。

**坑 2**：skill 里的代码片段过长（贴了一整个文件），结果 agent 把它当成"这个 skill 的全部内容"→ **代码片段永远用 10–30 行骨架，细节链接到源文件**。

**坑 3**：skill 描述（frontmatter 的 `description`）写得太笼统（"UI 相关"），agent 不知道何时触发 → **description 必须包含 2-3 个具体关键词**。

---

## 7. 治理体系的"元约束"

Hengine 的 rules + skills 自身也被治理：

### 7.1 Rules 的元治理

- 任何新加 rule 必须通过 plan review（走 **plan-integrity.mdc** *(Hengine 仓内文件，搬迁后链接已失效)*）。
- `alwaysApply` 类 rule 超过 5 条时必须砍一半（上下文预算限制）。
- Rule 内容改动要同步更新本手册第 3 节。

### 7.2 Skills 的元治理

- Skill 的 frontmatter `description` 必须可被 agent 的语义匹配触发（避免"死 skill"）。
- 每个 skill 有 `last-audited` 建议字段（当前未强制，但本手册建议复刻者加）。
- 新加 skill 必须附"证据锚点"段，否则 review 不过。

### 7.3 机器可读性

目前所有 rules 都有 frontmatter，可被静态扫描：

```bash
# 用这行可以列出所有 rules 的 globs 触发
grep -l "globs:" .cursor/rules/*.mdc
```

建议复刻者加一个 `scripts/ci-rules-audit.mjs`：检查每条 rule 是否有 `description` / `globs 或 alwaysApply` / "触发条件"段。

---

## 8. 把 Rules + Skills 接到代码之外（协同治理）

### 8.1 Rules ↔ CI

每条 rule 理论上对应一个 CI 脚本（反之亦然）：

| Rule | 对应 CI |
|---|---|
| `portable-engine-core` | `scripts/ci-portable-core-check.mjs` |
| `pose-pipeline` | `scripts/ci-pose-write-check.mjs` |
| `encoding-utf8` | （无对应 CI，只有编辑器警告）→ **缺口** |
| `tokens` | `scripts/ci-css-token-check.mjs`（若存在） |

**复刻建议**：每条 rule 成型后 2 周内必须配 CI，否则靠 agent 自觉 → 迟早失效。

### 8.2 Skills ↔ 测试

每个 **架构契约类 skill** 理论上有对应的 **契约测试** / **FSM 转移测试**：

| Skill | 对应测试 |
|---|---|
| `hengine-motion-playback` | `src/motion/__tests__/motion-playback.test.js` + `motion-fsm-contract.test.js` |
| `hengine-ability-system` | `src/behavior/ability/__tests__/*.test.js` |
| `hengine-character-controller` | `src/control/__tests__/character-controller.test.js` |

### 8.3 Rules/Skills ↔ 文档

每个 skill/rule 应在 **总文档目录**（docs/XXXXX_00_...md）中有入口，方便新同事从文档出发找到对应 skill。

---

## 9. 新团队的 30 天 Rules/Skills 建设路径

结合 [260424_67_08_落地Playbook_30_90_180天路线.md](08_落地Playbook_30_90_180天路线.md)：

**第 1 周**：写 3 条根 rule（encoding / layer-purity / plan-integrity）+ 1 个 architecture skill。
**第 2 周**：每个新加的核心模块配 MODULE.md + （按判据）加 skill。
**第 3 周**：加 testing-workflow rule + post-feature-audit skill。
**第 4 周**：复盘——哪些 rule 没被触发？哪些 skill 没被读？裁剪冗余，补缺口。

**30 天后应达到**：3–5 条 rules + 2–4 个 skills + 所有核心模块有 MODULE.md。这是治理体系的最小可用版本。

---

## 10. 证据锚点

- **.cursor/rules/** *(Hengine 仓内文件，搬迁后链接已失效)* · 13 个 `.mdc` 文件
- **.cursor/skills/** *(Hengine 仓内文件，搬迁后链接已失效)* · 18 个 `SKILL.md`
- [docs/260411_50_OpenClaw开发助手_工作流自动化与效率提升.md](./260411_50_OpenClaw开发助手_工作流自动化与效率提升.md) · AI 协作方法论源头
- [docs/260331_25_InApp自动化测试体系_测试驱动UI迁移_RekaSelect架构.md](./260331_25_InApp自动化测试体系_测试驱动UI迁移_RekaSelect架构.md) · 第一次 rule 被用来锁编码约定
- 附录 C · **docs/templates/** *(Hengine 仓内文件，搬迁后链接已失效)*（待生成） · 5 个 rule 模板 + 3 个 skill 模板
