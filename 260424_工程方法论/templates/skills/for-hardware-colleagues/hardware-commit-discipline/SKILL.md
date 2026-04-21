---
name: hardware-commit-discipline
description: 每次完成一个小改动或 plan 的一个 Step 后，自动提醒用户 commit，给出标准 commit message 模板。当 AI 刚完成一轮代码修改、或用户说"保存 / 做完了 / 这一步好了 / 提交 / commit / done / save progress"时激活。防止 AI 乱改覆盖历史、让硬件同事养成每小时 3 次 commit 的肌肉记忆。关键词：commit、提交、保存进度、做完了、完成、done、save、snapshot。
---

# Hardware · Commit Discipline 铁律

## 何时触发

**必须触发**：
- AI 刚完成一轮代码修改（edit 结束，没有更多 Edit 要做）
- plan 的一个 Step 刚完成
- 用户说"commit / 提交 / 保存进度 / 这一步好了 / 做完了 / 完成"
- 一个功能闭环完成（能跑、能编译、能通过最小测试）

**不触发**：
- 还在调试中途（`git status` 很乱）
- 测试没过 / 编译没过（别 commit 坏代码）
- 已经刚 commit 过，没新增修改

## 核心原则

硬件 / 结构同事最不习惯的事：**频繁 commit**。他们的思维是"做完一大块再保存"。
后果：AI 中途改乱了，你只能回到昨天的状态，今天一天白干。

**铁律**：
- **每天 ≥ 3 次 commit**（软件同事日常 5-10 次）
- **每次 commit 只做一件事**（改一个 bug / 加一个小功能 / 重构一个函数）
- **commit 之前必须能跑**（编译过 / 测试过 / 至少不是坏的）

**心法**：**有后悔药不会乱吃药**。commit 是你的免费保险。

## 必须执行的步骤

### Step 1 · 先看状态

运行：

```bash
git status
```

判断：
- 改了哪些文件？和用户预期一致吗？
- 有没有混入**无关文件**（比如误改的 README、配置文件、node_modules）？

### Step 2 · 如果 diff 过大要拆分

**单次 commit > 200 行 或 > 5 文件 → 必须拆分**。

问用户：

> 这次改动有 N 行 / M 个文件，建议拆成 K 个 commit：
> - commit 1：<主题 A>（改 XX / YY）
> - commit 2：<主题 B>（改 ZZ）
> 
> 你同意拆分还是一次性提交？

拆分做法：

```bash
git add <相关文件组 1>
git commit -m "<主题 A>"

git add <相关文件组 2>
git commit -m "<主题 B>"
```

### Step 3 · 按模板写 commit message

**标准模板**（Conventional Commits + 硬件友好扩展）：

```
<type>(<scope>): <简短描述 · ≤ 50 字>

<为什么改这个 / 改了什么 / 留了什么债 · ≤ 5 行>

<链接到 plan / issue / ADR（可选）>
```

**type 白名单**：

| type | 用途 | 例子 |
|------|------|------|
| `feat` | 新功能 | `feat(gait): 加入原地踏步步态` |
| `fix` | 修 bug | `fix(motor): 修复急停时舵机回零误差` |
| `refactor` | 重构（不改行为） | `refactor(imu): 把卡尔曼滤波拆成独立模块` |
| `perf` | 性能优化 | `perf(can): 把轮询改成中断，省 15% CPU` |
| `docs` | 文档 | `docs(module): 给 motor-driver 写 MODULE.md` |
| `test` | 测试 | `test(gait): 补原地踏步的 3 个用例` |
| `chore` | 杂项（deps / CI / 脚本） | `chore(ci): 加 layer-check 脚本` |
| `hw` | 硬件改动（PCB / BOM / 机械） | `hw(pcb): rev-c · 加 TVS 防静电 + 改 3V3 LDO 为 LM1117` |
| `fw` | 固件版本发布 | `fw(v1.2.0): 支持 OTA + 电量校准表` |

**scope** 用模块名（`gait` / `motor` / `imu` / `ui`）或硬件层（`pcb` / `mech` / `bom`）。

### Step 4 · 执行 commit

```bash
git add -A
git commit -m "$(cat <<'EOF'
<type>(<scope>): <简短描述>

<正文说明>
EOF
)"
```

**Windows PowerShell 要点**：
- 先设编码 `$OutputEncoding = [System.Text.UTF8Encoding]::new()`，否则中文 commit message 乱码
- 或用 Cursor 内置终端（已预设 UTF-8）

### Step 5 · 确认 commit 成功

```bash
git log -1 --oneline
git status
```

- 前者：看到刚 commit 的消息
- 后者：应该是 clean，没有残留

如果还有文件漏 commit，问用户：

> 还有这些文件没 commit，是故意的（在改）还是应该一并提交？

## 特殊场景

### 场景 A · AI 改乱了想回退

```bash
# 看当前还没 commit 的改动
git diff

# 全部丢弃，回到上一次 commit 的干净状态
git reset --hard HEAD

# 只丢弃单个文件
git checkout -- <文件>
```

### 场景 B · 刚 commit 完发现一个小漏（文字 typo / 少加一行）

**条件**：上一次 commit 是你自己这一轮刚做的 + **还没 push**

```bash
git add <修正文件>
git commit --amend --no-edit    # 悄悄追加到上一次 commit
```

**禁止**：已经 push 到远程的 commit 做 amend（会把协作同事的历史冲掉）。

### 场景 C · 试错代码想存档但不想进 main

新开一个分支保存：

```bash
git checkout -b try-raibert-gait
# 在这个分支上随便改
# 改对了就 merge 回 main；改错了就 git checkout main 丢了分支，原 main 不受影响
```

## 反例（禁止的行为）

```
[AI ❌] （改了 15 个文件 600 行）
        好了，我改完了。要不我帮你 commit？
        git add -A && git commit -m "update"
```

**问题**：
- 15 个文件 / 600 行 → 必须拆分
- "update" 什么都没说 → 3 个月后没人知道这次 commit 干了啥

正确：

```
[AI ✅] 我改完了 15 个文件 / 600 行。建议拆 3 个 commit：
        1. feat(pose-safety): 加入低电量坐下保护（3 文件 / 80 行）
        2. refactor(motor-driver): 抽出 bus facade（10 文件 / 480 行）
        3. test(pose-safety): 补 3 个测试用例（2 文件 / 40 行）
        
        你同意这个拆分吗？
```

## 与其他 skill 的配合

- **plan 的每个 Step 结束** → 本 skill 激活（按 plan Step 名写 commit message）
- **修完 bug** → 配合 `hardware-ask-before-fix` 的 Step 5 归档要求，commit message 里写根因
- **新建模块** → 配合 `hardware-module-skeleton`，first commit 统一叫 `chore(init): bootstrap <module> skeleton`
- **挂了 `@ai-arch-debt` 标签** → commit message 里加一行 `debt: D<NN>`

## 延伸阅读

- 《AI 协作指南》第五篇 5.2「回退比前进重要：养成 commit 肌肉」、第十篇 Q1/Q2
- Conventional Commits 规范：<https://www.conventionalcommits.org/>
