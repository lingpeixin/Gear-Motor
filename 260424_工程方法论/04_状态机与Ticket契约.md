# 卷四 · 状态机与 Ticket 契约

- **文档编号**：260424_67_04
- **版本**：v1.0 · 2026-04-24
- **前置**：[260424_67_02_七条工程哲学.md](02_七条工程哲学.md) · [260424_67_03_分层架构与目录骨架.md](03_分层架构与目录骨架.md)
- **读者**：写运动 / 行为 / 动画 / 技能 / 机器人控制的人；设计需要跨模块协作的异步状态流的人

---

## 0. TL;DR

复杂系统的状态管理不是"**把变量放对**"，而是"**让多个并行的状态机能互相握手而不互相越权**"。Hengine 把这件事落成两个核心模式：

- **多层 FSM + 窄握手事件**：主 FSM 仲裁全局，子 FSM 细化局部；两者只通过事先约定的"**窄门事件**"通信，禁止互读内部字段；
- **Ticket 模式**：异步操作的**生命周期代币**，用于跨层传递"正在进行的请求"的身份与状态，避免用 Promise 造成多终态混乱。

这一卷给出：

1. 多层 FSM 的 5 条设计原则；
2. Ticket 模式的 6 个字段契约 + 终态规则；
3. 生命周期对称与幂等的实现技巧；
4. 互断策略（cancel / superseded / preemption）；
5. 可直接抄的骨架代码。

---

## 1. 为什么状态机是系统组织的核心工具

### 1.1 状态机 vs 普通对象

普通对象用字段表示状态：

```js
const cc = {
  isWalking: false,
  isJumping: false,
  isInAir: false,
  isLanding: false,
  // ...
};
```

问题：任意两字段的并发组合合不合法，没有约束。`isWalking=true` 且 `isJumping=true` 合法吗？程序从字段读不出来，只能看"写的人"知道。

FSM 用"**显式状态变量 + 合法边**"表示状态：

```js
const LOCO_STATES = ['IDLE', 'WALKING', 'AIRBORNE', 'LANDING', 'STOPPING', 'ESTOP'];
const LOCO_EDGES = {
  IDLE: ['WALKING', 'AIRBORNE', 'ESTOP'],
  WALKING: ['STOPPING', 'AIRBORNE', 'ESTOP'],
  AIRBORNE: ['LANDING', 'ESTOP'],
  LANDING: ['IDLE', 'WALKING', 'ESTOP'],
  STOPPING: ['IDLE', 'ESTOP'],
  ESTOP: ['IDLE'],
};
```

优势：**非法组合根本表达不出来**。WALKING 不能直接跳到 LANDING，只能经 AIRBORNE。

### 1.2 FSM 在 Hengine 的应用

Hengine 至少有 5 个并行 FSM 协同工作：

- **AppMode FSM**（L0）：EDIT / PLAY
- **Locomotion FSM**（L1）：IDLE / WALKING / AIRBORNE / LANDING / STOPPING / ESTOP（6 态）
- **Motion FSM**（L2）：starting / playing / canceling / finished / rejected（5 态）
- **Jump Phase FSM**（L2b）：Dip / Launch / Airborne / Apex / Land / Recover / Done（7 态）
- **Stop Phase FSM**（L2a）：decelerating / settling / idle-hold / done（4 态）

### 1.3 多 FSM 协同的痛点

当多个 FSM 同时存在，**最容易出的错是"互相越权"**：

- Jump FSM 直接把 Locomotion FSM 推到 LANDING；
- Motion FSM 调用方直接读 ticket 的内部字段 `_state`；
- Stop FSM 结束时顺手把 Locomotion 的 goal 清掉。

一旦出现互相越权，debug 成本指数增长——因为同一时刻多个 FSM 都可能是"元凶"。

---

## 2. 多层 FSM 的 5 条设计原则

（抽自 [docs/260423_66_三层FSM分层契约白皮书.md](./260423_66_三层FSM分层契约白皮书.md)）

### 原则 1 · 主从分工明确

主 FSM 仲裁"大类"，子 FSM 负责"细节阶段"。**大类是 enum，细节是隐藏的内部状态**。

Hengine 例：L1 LocoFSM 只有 6 态，暴露给全部上下游；L2b Jump 的 7 态**对 L1 不可见**，只在 Jump Ability 内部和 Debugger 里露出来。

### 原则 2 · 子 FSM 不写主 FSM

子 FSM 只能通过"**窄门事件**"间接影响主 FSM。主 FSM 决定"收到事件后去哪个态"，子 FSM 不能直接赋值主 FSM 的当前态。

Hengine 例：
- Jump Ability 完成时发 `jump:landed`，L1 收到后自己决定走 LANDING → IDLE 还是 LANDING → WALKING（取决于用户是否还按 W）；
- Jump Ability **不得**直接写 `CC._locoFSM.state = 'IDLE'`。

### 原则 3 · 窄门事件数量 ≤ 3

每对 FSM 之间的握手事件控制在 3 个以内。超过 3 个说明设计失败。

Hengine 例：L1 ↔ L2b Jump 只有 3 个事件：
- `jumpRequestStart`（L1 → L2b：启动）
- `jump:launched`（L2b → L1：已发射离地）
- `jump:landed`（L2b → L1：已着陆）

### 原则 4 · 运行时 meta 注册表做契约双源校验

每个 FSM 除了转移代码，还要有一个**运行时 meta 对象**列出所有合法转移：

```js
const LOCO_META = {
  states: ['IDLE', 'WALKING', 'AIRBORNE', 'LANDING', 'STOPPING', 'ESTOP'],
  transitions: [
    { from: 'IDLE', to: 'WALKING', trigger: 'startGait' },
    { from: 'WALKING', to: 'STOPPING', trigger: 'stopGait' },
    { from: 'WALKING', to: 'AIRBORNE', trigger: 'jump:launched' },
    // ...
  ],
};
```

好处：
- **FSM 契约测试可以机读 meta 生成全路径遍历**；
- **Debugger 面板可以把 meta 画成图**；
- **meta 和代码分歧时 CI 拒合**（如 `motion-fsm-contract.test.js` 的做法）。

### 原则 5 · 非法边即时可见

给每个主 FSM 配一个 **Debugger Panel**，实时高亮当前态 + 触发过的转移；非法边跃迁时立刻显目视。

Hengine 例：**src/components/panels/locomotion-debugger-panel** *(Hengine 仓内文件，搬迁后链接已失效)*（若存在）按 LocoFSM.meta 绘制。

---

## 3. Ticket 模式：异步生命周期代币

### 3.1 为什么不用 Promise

见 **src/motion/TicketSpec.md** *(Hengine 仓内文件，搬迁后链接已失效)* §1.2 的原文：

1. **多终态**：一次播放可能以"成功 / 被打断 / 被拒绝"三种方式结束。Promise 只有 resolve/reject；
2. **ROS2/MCU 可移植**：rclcpp `Future` 和 Promise 语义不匹配，MCU 没有 event loop；
3. **可查询状态**：调用方可以 `ticket.state` 读当前阶段，Promise 不能；
4. **幂等 cancel**：`ticket.cancel()` 任意次调用都安全，Promise 没有对称撤销语义。

### 3.2 Ticket 的 6 字段契约（从 MotionPlayback 抽象出的通用形)

| 字段 | 类型 | 含义 | 可变？ |
|---|---|---|---|
| `id` | string | 唯一 ID | 创建后不变 |
| `source` | string | 发起方标签（便于审计） | 不变 |
| `target` | string | 本 ticket 的对象（如 clipId / skillId） | 不变 |
| `state` | string | 内部状态枚举（见 §3.3） | 随 FSM 变 |
| `meta` | readonly object | 额外业务信息（如 priority / tags） | 不变 |
| `onEnded(cb)` | function | 注册终态回调 | — |

**禁止字段**：任何以 `_` 开头的，一律内部实现；读了违规。

### 3.3 5 态生命周期

```
 starting → playing → finished
                   ↘
                     canceling → finished
starting → rejected
```

| state | 意义 | 终态 |
|---|---|---|
| `starting` | 请求已受理，正在准备 | 否 |
| `playing` | 正在执行 | 否 |
| `canceling` | 收到 cancel，等待清理 | 否 |
| `finished` | 正常 / 被打断结束 | **是** |
| `rejected` | 请求被拒（如参数不合法） | **是** |

**铁律**：

- `state` 进入终态后**永不回退**；
- `cancel()` 在终态上是 no-op，不会再次触发 `onEnded`；
- 所有终态都会触发 `onEnded`（一次）。

### 3.4 Cancel-before-go 铁律

当一个 ticket 正在 playing，另一个相同 slot 的 ticket 要 play 时：

**旧实现（错）**：同时 play 两个 → 出现两个竞写 → PoseLayer 混合失真。

**Ticket 铁律（对）**：

1. MotionPlayback 先 cancel 旧 ticket（同步进入 canceling）；
2. cancel 完成后（next tick）启动新 ticket；
3. 新 ticket 的 `starting` 保证不会和旧 ticket 的 `playing` 并存。

对应 skill：**.cursor/skills/hengine-motion-playback/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* 的 "Cancel-before-go" 章节。

### 3.5 通用 Ticket 骨架（可直接抄）

```js
// ticket-factory.js（脱敏版）
let _nextId = 1;

export function createTicket({ source, target, meta = {} }) {
  const ticket = {
    id: String(_nextId++),
    source,
    target,
    state: 'starting',
    meta: Object.freeze({ ...meta }),
    onEnded(cb) {
      if (ticket.state === 'finished' || ticket.state === 'rejected') {
        setTimeout(() => cb(ticket), 0);
      } else {
        _endedCbs.push(cb);
      }
    },
    cancel(reason) {
      if (ticket.state === 'finished' || ticket.state === 'rejected') return;
      if (ticket.state !== 'canceling') {
        _transitionTo('canceling');
        _onCancel?.(reason);
      }
    },
    get durationMs() { return _durationMs; },
  };

  const _endedCbs = [];
  let _durationMs = 0;
  let _onCancel = null;

  const _transitionTo = (to) => {
    // 合法边校验（略）
    ticket.state = to;
  };

  const _end = (finalState) => {
    if (ticket.state === 'finished' || ticket.state === 'rejected') return;
    ticket.state = finalState;
    for (const cb of _endedCbs) cb(ticket);
    _endedCbs.length = 0;
  };

  return { ticket, _end, _setOnCancel: (fn) => { _onCancel = fn; }, _setDuration: (ms) => { _durationMs = ms; } };
}
```

---

## 4. 生命周期对称与幂等

### 4.1 对称铁律

每一个 **start** 都必须有对应的 **stop / dispose**。

Hengine 例：
- `startLocomotion` ↔ `stopLocomotion`
- `MotionPlayback.play` ↔ `ticket.cancel`
- `ModeCoordinator` 的 `enter PLAY` ↔ `exit PLAY`
- AbilitySystem 的 `request` ↔ `cancel`

**反例**：某些旧模块有 `registerXxx` 但没有 `unregisterXxx`；结果热重载后旧 handler 还在，产生重复触发。

### 4.2 幂等铁律

所有 **cancel / dispose / stop** 必须幂等：

- 多次调用 = 第一次调用 + 后续 no-op；
- 在终态上调用 = no-op，不报错；
- 返回值/行为保持一致。

**为什么必须幂等**：跨层协作中，同一个事件可能被多个监听器处理并都调 cancel，如果 cancel 不幂等，第二个 cancel 会炸。

### 4.3 实现技巧

```js
cancel(reason) {
  if (this._canceled) return;  // 幂等守卫
  this._canceled = true;
  // 真正的清理逻辑
}
```

或用 Ticket 状态做自然幂等：

```js
cancel(reason) {
  if (ticket.state === 'finished' || ticket.state === 'rejected' || ticket.state === 'canceling') return;
  ticket.state = 'canceling';
  // ...
}
```

### 4.4 本仓库的 disposeXxx 模式

所有挂监听的模块都应导出一个 `disposeXxx`：

```js
export function startXxx(deps) {
  const unsub1 = bus.on('a', handler1);
  const unsub2 = bus.on('b', handler2);
  return function disposeXxx() {
    unsub1?.();
    unsub2?.();
  };
}
```

配合 `ModeCoordinator` 在 mode 切换时调 dispose。见 **.cursor/skills/hengine-al3-debugger/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* 的 "订阅 / 定时器零泄漏铁律"。

---

## 5. 互断策略（cancel / superseded / preemption）

### 5.1 三种互断类型

| 类型 | 含义 | 触发者 | 例 |
|---|---|---|---|
| **cancel** | 发起方主动撤销 | Ticket 的原主 | UI 点"取消" |
| **superseded** | 同槽位来了更高优先级 | MotionPlayback 内部 | 跳跃抢占走路 |
| **preemption** | 全局紧急停止 | 系统层（ESTOP） | E-stop 按钮 |

### 5.2 Hengine 的互断矩阵

基于 **.cursor/skills/hengine-motion-playback/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* 和 **.cursor/skills/hengine-ability-system/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)*：

| 被互断 Ticket | cancel | superseded | preemption (ESTOP) |
|---|---|---|---|
| MotionPlayback clip | onEnded(reason=canceled) | onEnded(reason=superseded) | 立即 finished |
| AbilitySystem skill | PhaseMachine 进入 CANCELED | PhaseMachine 进入 SUPERSEDED | 立即 ENDED |
| Locomotion 步态 | stopPhase 走完 | 不允许被 supersede，只能 stop | 直接 ESTOP |

### 5.3 cancelableByMove 策略（SSOT 在 AbilitySystem）

技能是否允许被移动输入打断，唯一定义点在 SkillDef：

```json
{ "id": "sit", "cancelableByMove": true },
{ "id": "emergency-stabilize", "cancelableByMove": false }
```

**禁止**：在 CC / input-bindings / HengBotAPI 里再实现"第二套判断"。否则会出现口径不一致的 bug。见 **.cursor/skills/hengine-ability-system/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* 的"cancelableByMove 闸门位置"章节。

---

## 6. 三层 FSM 的应用范式（从 Hengine 抽象的通用模式）

### 6.1 决策树：什么时候拆子 FSM？

```
新增一个功能 A：
 ├─ A 是一个"运行中会经历多阶段"的东西吗？
 │   ├─ 是 → 它需要侵入主 FSM 的态吗？
 │   │   ├─ 是（阶段和主 FSM 同层语义） → 把阶段加到主 FSM（扩态）
 │   │   └─ 否（阶段是 A 的内部实现） → 建 A 的子 FSM（L2）
 │   └─ 否 → 直接一个函数，不要 FSM
```

### 6.2 子 FSM 归属哪个包

**归属 A 自己的包**。例：
- JumpAbility 的 7 阶段 → `control/abilities/jump-ability.js`（不放 control/gait，不放 motion/）
- StopPhase 的 4 阶段 → `control/gait/gait-stop-landing.js`（不放 loco-fsm.js）

这样做的好处：A 的实现全部在 A 的包里，删 A 时不会漏。

### 6.3 主从通信通过 bus

主 FSM 和子 FSM 之间不 import 对方，全走 event bus：

```js
// L2b Jump 内部
function onApex() {
  bus.emit('jump:launched', { ts: Date.now() });
}

// L1 Loco 内部
bus.on('jump:launched', () => {
  _transitionTo('AIRBORNE');
});
```

这样 L2b 可以独立替换（换一种 Jump 实现），L1 不用改。

---

## 7. 复刻者的 FSM 最小实现清单

搭一个新项目时，FSM 相关的**第一周产出**应包含：

1. **每个主系统一个 FSM 文件**（locomotion / motion / app-mode / ...），每个文件包含：
   - 态 enum；
   - 合法边 meta；
   - current state 变量（单一写入点）；
   - `transitionTo(next, reason)` 函数（校验合法边 + 发 bus 事件）；
   - `onStateChange(cb)` 订阅接口；
2. **一份 `<Name>FSM.contract.test.js`**，遍历 meta 所有合法边并断言；
3. **如果跨层协作**：定义不超过 3 个握手事件名字；把事件语义写进 `docs/<日期>_FSM契约白皮书.md`；
4. **Ticket 模式**（有异步生命周期的系统）：抄本卷 §3.5 骨架；
5. **Debugger 面板**（可选但强推）：按 meta 画 FSM 图，实时高亮当前态。

**30 天后应满足**：

- 非法边在 CI 或 runtime 被捕获（至少有一个机制）；
- 多 FSM 协作时无"互读内部字段"（grep 就能验证）；
- 异步操作用 Ticket 返回，不用裸 Promise。

---

## 8. 反模式快查（FSM 相关）

| 反模式 | 为什么错 | 修法 |
|---|---|---|
| 用 bool 字段组合表示状态 | 非法组合可表达 | 改 enum FSM |
| 子 FSM 写主 FSM 态 | 越权 | 走窄门事件 |
| 握手事件 > 3 个 | 设计失败 | 合并或拆分模块 |
| 无 meta 注册表 | 契约测试无法机读 | 加 meta + contract test |
| Ticket 终态回退 | 状态机破损 | 增加终态守卫 |
| cancel 不幂等 | 多监听器炸错 | 加 `_canceled` 守卫 |
| start/stop 不对称 | 资源泄漏 | 强制成对 |
| Promise 当多终态用 | 语义混乱 | 改 Ticket |

---

## 9. 证据锚点

- [docs/260423_66_三层FSM分层契约白皮书.md](./260423_66_三层FSM分层契约白皮书.md) · 三层 FSM 完整白皮书
- **src/motion/TicketSpec.md** *(Hengine 仓内文件，搬迁后链接已失效)* · Ticket 完整字段契约
- **src/control/loco-fsm.js** *(Hengine 仓内文件，搬迁后链接已失效)* · L1 LocoFSM 实现
- **src/motion/motion-fsm.js** *(Hengine 仓内文件，搬迁后链接已失效)* · L2 Motion FSM
- **src/behavior/ability/phase-machine.js** *(Hengine 仓内文件，搬迁后链接已失效)* · L3 PhaseMachine
- **src/control/abilities/jump-ability.js** *(Hengine 仓内文件，搬迁后链接已失效)* · L2b Jump 子 FSM
- **src/control/gait/gait-stop-landing.js** *(Hengine 仓内文件，搬迁后链接已失效)* · L2a Stop 子 FSM
- **.cursor/skills/hengine-motion-playback/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* · Ticket Cancel-before-go
- **.cursor/skills/hengine-ability-system/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)* · cancelableByMove SSOT
