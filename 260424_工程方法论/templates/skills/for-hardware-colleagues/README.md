# Skills for Hardware Colleagues

> 写给**结构 / 硬件 / 电子 / 固件**同事的 Cursor Skill 包
>
> 把《00_AI协作指南_面向结构硬件同事.md》里的工作流**变成 AI 可自动参考的文件**，让 AI 在你每次对话里自动按规范工作。

## 这是什么

**Skill（技能）** = 放在 `.cursor/skills/<name>/SKILL.md` 里的一份指令文档。Cursor 会在用户提问命中 `description` 里的触发词时，**自动阅读**这份 skill 并按里面的规则执行。

**为什么给硬件同事专门做一套**：你们不是每天写软件的人，很多软件工程师觉得"天经地义"的工作流（先 plan 再写、每步 commit、bug 先找根因、决策写 ADR、债要登记）你们不熟悉。本 skill 包把这些工作流变成**AI 自动执行的规范**——你只管提需求，规范由 AI 替你守。

## 6 个 Skill 速览

| Skill | 触发时机 | 它会强制 AI 做什么 |
|-------|----------|--------------------|
| **hardware-plan-first** | 你说"帮我改 / 加功能 / 重构"且动 ≥3 文件 | 先出结构化 plan 让你审批，不直接写代码 |
| **hardware-ask-before-fix** | 你说"报错 / 不对 / 坏了 / 修 bug" | 先复现 → 假设 → 实验，再动手修，不打补丁 |
| **hardware-commit-discipline** | AI 改完一轮、或你说"提交 / 做完了" | 提醒 commit + 给出标准 message + 超大 diff 自动拆分 |
| **hardware-module-skeleton** | 你说"新建项目 / 初始化 / 搭骨架" | 一键生成目录 + MODULE.md + rules + 冒烟测试 |
| **hardware-adr-writer** | 你说"选型 / A 还是 B / 方案对比" | 按 ADR 模板写决策文档，归档 `docs/adr/` |
| **hardware-debt-tracker** | 你说"先这样 / 凑合 / 临时 / TODO" | 挂 `@ai-arch-debt D<NN>` 标签 + 登记到总账 |

## 快速上手（5 分钟）

### Step 1 · 安装到你的项目

把整个 `for-hardware-colleagues/` 目录**拷贝到你的项目** `.cursor/skills/` 下：

```bash
# Windows PowerShell
xcopy /E /I "<此目录>\for-hardware-colleagues" "<你的项目>\.cursor\skills\for-hardware-colleagues"
```

或者更简单：

```bash
# Linux / Mac / WSL
cp -r <此目录>/for-hardware-colleagues <你的项目>/.cursor/skills/
```

### Step 2 · 重启 Cursor

让 Cursor 重新扫描 `.cursor/skills/` 目录。

### Step 3 · 测试触发

打开一个新对话，说：

> 帮我新建一个 motor-driver 模块

AI 应该自动触发 `hardware-module-skeleton`，开始问你模块归属、Owner、类型等问题，而不是直接建文件。

如果**没自动触发**：
- 检查 skill 的 `description` 里是否有你说的关键词
- 直接告诉 AI "请参考 `.cursor/skills/for-hardware-colleagues/hardware-module-skeleton/SKILL.md`"

## 推荐使用顺序

**项目 Day 1**：

1. 先执行 `hardware-module-skeleton` → 建好骨架
2. 配置这 6 个 skill → 进项目的 `.cursor/skills/`
3. commit 第一版，写 `chore(init): bootstrap project skeleton`

**日常开发**：

- 每次想改东西 → `hardware-plan-first` 自动拦截，逼你出 plan
- 每次 bug → `hardware-ask-before-fix` 自动拦截，逼你先找根因
- 每次妥协 → `hardware-debt-tracker` 自动挂标签
- 每次改完 → `hardware-commit-discipline` 自动提醒 commit
- 每次选型 → `hardware-adr-writer` 自动按 ADR 写决策

## Skills 之间的协作

```
[用户说: 加个按键坐下功能]
         │
         ▼
  hardware-plan-first  (出 plan，第 5 节 P1 承认"低电量不检查")
         │
         │ 用户批准
         ▼
  hardware-debt-tracker  (低电量不检查 = D015 中度债，登记)
         │
         ▼
  [AI 改代码，改完 Step 1]
         │
         ▼
  hardware-commit-discipline  (拆成 3 个 commit，第 2 个 message 里写 debt: D015)
         │
         ▼
  [用户发现按键响应延迟]
         │
         ▼
  hardware-ask-before-fix  (不直接改，先列 3 个假设，设计区分实验)
         │
         ▼
  [根因是 HAL_Delay 阻塞]
         │
         ▼
  [AI 问: 修法要不要换成 DMA？这是大动作]
         │
         ▼
  hardware-adr-writer  (大动作 = 写 ADR-018 DMA vs 中断 vs 阻塞三选一)
         │
         ▼
  hardware-plan-first  (ADR 拍板后回到 plan 实施)
```

6 个 skill 像**接力棒**一样传递，不重不漏。

## 常见问题

### Q1 · 我不懂代码，AI 问我技术问题怎么办？

Skill 里的问题**可以反问 AI**："你给我三个选项，每个解释清楚优缺点，我选 B"。
比如 `hardware-module-skeleton` 问"模块属于哪一层"，你可以说"不知道，你根据我做的事情判断"，AI 会自己分析。

### Q2 · 这些 skill 能配合其他 AI 工具吗（比如 Copilot / Claude Desktop）？

**Cursor 专属**。其他工具（Copilot / Cline / Continue）有各自的 skill / rule 格式，原理类似但文件位置和语法不同。

但 **SKILL.md 正文的内容**（"核心原则 / 必须执行的步骤 / 反例"）是**纯思路**，你可以手动贴给任何 AI 当系统 prompt。

### Q3 · Skill 被触发后，AI 行为还能自己改吗？

可以。你直接告诉 AI "这次跳过 plan，我知道自己在做什么"，它会让步。但**默认保护**还在——明天你忘了，AI 会继续拦。

### Q4 · 6 个 skill 会不会冲突？

设计上是**串行接力**不是并行冲突（参上面流程图）。实际运行中如果同时触发，AI 会按优先级：安全类（ask-before-fix）> 规范类（plan-first）> 登记类（debt-tracker / adr-writer / commit-discipline）。

### Q5 · 我修改了某个 SKILL.md，AI 下次会用新版吗？

会。Cursor 每次对话都会重新读 `.cursor/skills/*/SKILL.md`。
但**建议不要随手改**——这些 skill 是全团队共享的约定，改之前先和团队讨论（走 ADR 流程最好）。

### Q6 · 这些 skill 和 `.cursor/rules/*.mdc` 什么区别？

| 维度 | Rules（规则） | Skills（技能） |
|------|---------------|----------------|
| 强度 | 硬约束，AI **不能违反** | 软指引，AI **会参考** |
| 粒度 | 细条款（编码 / 路径 / 命名） | 工作流（一整套步骤） |
| 触发 | 始终生效或按 `globs` 文件匹配 | 按 `description` 关键词匹配激活 |
| 典型用途 | "禁止硬编码颜色" | "新建模块时怎么建" |

本 skill 包是**工作流规范**，配合项目里的 rules 一起用效果最佳。

## 二次定制

每家公司 / 每个项目的口味略有不同，**欢迎 fork 并改**：

- 改 `description` 里的触发词（增删关键词）
- 改"必须执行的步骤"里的模板（换成你们团队的 commit 格式 / ADR 编号规则）
- 加公司特有的 skill（比如 `hardware-eol-checker` 检查 BOM 里的元件是否停产）

每次改完请：
- 在 commit 里说明改了什么（见 `hardware-commit-discipline`）
- 在团队群里通知（skill 是大家一起遵守的）

## 相关文档

- 方法论总纲：`../../../00_AI协作指南_面向结构硬件同事.md`（写给你的 10 篇长文）
- Hengine 落地参考：`../../../00_Hengine工程方法论_复刻手册总览.md`（我们自己项目的完整实现）
- Rules 模板：`../../rules/`（硬约束条款）
- 模块骨架模板：`../../module/MODULE.md.template`
- CI 脚本模板：`../../scripts/`
