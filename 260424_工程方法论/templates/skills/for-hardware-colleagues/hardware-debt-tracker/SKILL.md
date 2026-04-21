---
name: hardware-debt-tracker
description: 遇到"这次先这样凑合 / 后面再改 / 临时 hack / TODO / 先这样以后再说"类妥协时，强制用 `@ai-arch-debt D<NN>` 标签显式登记，并在 MODULE.md 的"已知缺陷"表里留记录。防止技术债悄悄累积看不到、三个月后爆炸。当用户说"先这样 / 凑合 / 临时 / TODO / hack / 以后再说 / 暂时 / 跳过 / 妥协 / workaround / quick fix"时激活。关键词：先这样、凑合、临时、TODO、hack、以后再说、workaround、debt、技术债、妥协。
---

# Hardware · Debt Tracker 铁律

## 何时触发

**必须触发**：
- 用户 / AI 自己说"先这样 / 凑合 / 临时这样写 / 以后再改 / 暂时 hack 一下"
- 出现 `TODO` / `FIXME` / `XXX` 类注释
- plan 里第 5 节（风险）明确承认"P1 妥协"
- ADR 里选了非最优方案（有明确损失的 trade-off）
- 代码里有"不应该这样但为了赶工先这样"的逻辑

**不触发**：
- 完整实现了最优方案（没妥协）
- 只是注释里写"// note: 这里要 N 毫秒"（是说明，不是债）

## 核心原则

**技术债不可怕，隐形技术债可怕**。

硬件 / 结构同事最容易踩的坑：口头说"先这样"，代码里不留任何标记，commit message 也不提。三个月后这段代码出问题，没人记得这是"当时妥协的"，于是按照"正常代码"去 debug，浪费一天才想起"哦这是当时赶工凑合的"。

**本 skill 的价值**：把债**可见化、可搜索、可跟踪**。

**铁律**：
1. 任何妥协代码必须带 `@ai-arch-debt D<NN>` 注释
2. `MODULE.md` 的"已知缺陷"表必须同步一行
3. `docs/debt-log.md` 作为全项目债总账
4. 每个债有 owner / 预计修复时间 / 严重度

## 必须执行的步骤

### Step 1 · 识别债的类型和严重度

按 SQLI 四维打分：

| 维度 | 说明 | 权重 |
|------|------|------|
| **S**cope · 影响范围 | 只在本模块 / 跨模块 / 全局 | 1-3 |
| **Q**uality · 质量损失 | 性能 / 可读性 / 可测性 / 可维护性 | 1-3 |
| **L**ife · 生命周期 | 临时（几天）/ 短期（几周）/ 长期（>3 个月） | 1-3 |
| **I**mpact · 爆炸后果 | 轻微 / 局部问题 / 严重（死机 / 安全） | 1-3 |

SQLI 总分 = S + Q + L + I：
- **4-6**：轻度（绿）· 可容忍，记一笔即可
- **7-9**：中度（黄）· 下个迭代要还
- **10-12**：重度（红）· 必须做一个修复 plan，不能放任

### Step 2 · 找下一个债编号

读 `docs/debt-log.md`（没有就新建），找最大的 `D<NN>` 编号 + 1：

```bash
grep -oE "D[0-9]{2,}" docs/debt-log.md | sort -u | tail -3
# 看到 D007 D008 D009
# 下一个就是 D010
```

### Step 3 · 在代码里加标记

**JS/TS**：

```js
// @ai-arch-debt D010 · 中度 · @zhangsan · due 2025-07-15
// 这里应该通过事件总线通知 UI，但 UI 层还没接总线，暂时直接调 DOM。
// 修复计划：UI 层接入事件总线后删除本函数，改成 bus.emit('pose-changed')。
function notifyUIDirect(pose) {
  document.getElementById('pose-display').textContent = `${pose.x},${pose.y}`;
}
```

**C/C++**：

```c
/* @ai-arch-debt D011 · 重度 · @lisi · due 2025-06-30
 * HAL_Delay 是阻塞式，在 1kHz 控制回路里会拖 jitter。
 * 正解：改成 DMA + 定时器中断。本版本赶工先用阻塞，延迟约 150us。
 */
HAL_Delay(1);
```

**Python**：

```python
# @ai-arch-debt D012 · 轻度 · @wangwu · due 2025-08-01
# 假设只有 4 条腿。理论上要支持 6 足 / 8 足，但当前产品只 4 足。
LEG_COUNT = 4
```

**硬件 / PCB 注释**（在 `pcb/rev-a/README.md` 里）：

```markdown
## 已知问题
- [D013 · 重度 · @zhangsan · due 2025-09-01] TVS 保护管位置不对，当前 rev-a 靠软件躲避。
  正解：rev-b 把 TVS 挪到接插件后第一级。
```

### Step 4 · 在 MODULE.md 登记

在该模块 `MODULE.md` 的"5. 已知缺陷 / 技术债"表追加一行：

```markdown
## 5. 已知缺陷 / 技术债
| ID | 描述 | 严重度 | 登记日 | 负责人 | 预计修复 |
|----|------|--------|--------|--------|----------|
| D010 | 直接调 DOM 替代事件总线 | 中 | 2025-04-21 | @zhangsan | 2025-07-15 |
```

### Step 5 · 在全局 debt-log.md 登记

**`docs/debt-log.md` 是全项目债总账**（SSOT），结构：

```markdown
# 技术债总账

## 当前 Open（按严重度排序）

### 🔴 重度（红）· SQLI ≥ 10

| ID | 模块 | 描述 | 登记日 | 负责人 | 预计修复 | 进展 |
|----|------|------|--------|--------|----------|------|
| D011 | motor-driver | HAL_Delay 阻塞主回路 | 2025-04-21 | @lisi | 2025-06-30 | 未开始 |
| D013 | pcb-rev-a | TVS 位置错 | 2025-04-21 | @zhangsan | 2025-09-01 | 设计中 |

### 🟡 中度（黄）· SQLI 7-9

| ID | 模块 | 描述 | 登记日 | 负责人 | 预计修复 | 进展 |
|----|------|------|--------|--------|----------|------|
| D010 | ui | 直接调 DOM 替代事件总线 | 2025-04-21 | @zhangsan | 2025-07-15 | 未开始 |

### 🟢 轻度（绿）· SQLI 4-6

| ID | 模块 | 描述 | 登记日 | 负责人 | 预计修复 | 进展 |
|----|------|------|--------|--------|----------|------|
| D012 | robot-config | 假设只有 4 条腿 | 2025-04-21 | @wangwu | 2025-08-01 | - |

---

## 已 Closed（保留历史，不删）

| ID | 关闭日 | 如何修的 | commit |
|----|--------|----------|--------|
| D001 | 2025-03-10 | 重写为事件驱动 | abc1234 |
```

### Step 6 · commit message 提到

按 `hardware-commit-discipline` 的模板，commit message 里加一行：

```
feat(ui): 加入姿态实时显示

为赶今周 demo，先直接调 DOM 更新。
debt: D010（中度 · 2025-07-15 前还）
```

### Step 7 · （可选）CI 提醒

如果项目有 CI，可以加一个脚本定期检查：

```bash
# scripts/ci-debt-check.mjs · 检查过期未还的债
# 1. 扫 debt-log.md 读所有 Open 的条目
# 2. 如果 due 日期已过 & 状态仍是 Open → CI 报警
# 3. 如果代码里有 @ai-arch-debt 编号但 debt-log.md 里没登记 → CI 报错
```

（这一步可选，有 CI 的项目强烈建议做。）

## 何时还债（Close 一条）

### 触发还债的信号

- 某个 debt 的 due 日期快到了（主动还）
- 一个新 bug 的根因正好撞上某条 debt（被动还）
- 重构时顺手清理（机会性还）
- **重度债（红）→ 必须单独排一个迭代还**，不能再拖

### 还债流程

1. 从代码里**删除** `@ai-arch-debt D<NN>` 注释（妥协代码改正了）
2. MODULE.md 里从"已知缺陷"表**移到**文档尾部的"历史记录"或直接删
3. `docs/debt-log.md` 把该条从"Open"**移到**"Closed"表
4. commit message：`refactor(<scope>): 偿还 D<NN> · <描述>`

**禁止**：
- 改完代码不更新 debt-log.md（"悄悄还"）
- 把 Open 条目直接删掉而不放进 Closed（丢失历史）

## 反例（禁止的行为）

```
[AI ❌] 我先用 HAL_Delay 凑合一下。
        （只在代码里留了 // TODO: 以后用 DMA）
```

**问题**：
- 没编号 → 不可检索
- 没 owner → 没人认领
- 没 due → 永远"以后"
- MODULE.md 和 debt-log.md 都没更新 → 其他人看不到

正确：

```
[AI ✅] 这里要用 HAL_Delay 凑合，我登记一条债 D011（重度）：
        - 代码里加注释 @ai-arch-debt D011 · @lisi · due 2025-06-30
        - MODULE.md 已知缺陷表加一行
        - docs/debt-log.md 红色表加一行
        - commit message 里写 debt: D011
        
        你确认这个妥协方案和 due 日期？
```

## 与其他 skill 的配合

- **ADR 里的 trade-off** → 配合 `hardware-adr-writer`，ADR 选择非最优方案时挂债
- **plan 里妥协** → 配合 `hardware-plan-first`，plan 第 5 节 P1 妥协挂债
- **fix 时发现的结构性问题但这次不想全改** → 配合 `hardware-ask-before-fix`，根因修一半先留债
- **commit 时** → 配合 `hardware-commit-discipline`，message 里写 `debt: D<NN>`

## 延伸阅读

- 《AI 协作指南》第五篇 5.4「技术债可视化：别让它悄悄长大」、第七篇 7.5「AI 不会主动留 TODO」
- 模板：本目录姐妹文件 `templates/debt-log.md.template`（如存在）
