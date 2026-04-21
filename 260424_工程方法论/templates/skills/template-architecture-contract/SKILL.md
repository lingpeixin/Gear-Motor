---
name: <project>-architecture
description: <PROJECT_NAME> 架构总规约。修改任何 src/ 下的文件前必须读取。包含坐标系定义 / 分层规则 / 依赖注入模式 / ESM 导出规则 / 数据流约定。
---

# <PROJECT_NAME> 架构总契约

## 0 · 触发条件

本 skill 在以下情况**强制激活**：

- 修改 `src/**` 任意文件
- 新增 `src/<module>/` 目录
- 修改 `src/INDEX.md` 或任一 `MODULE.md`
- 用户说："我要改 src / 加模块 / 改架构"

读完本 skill 之前**不得动代码**。

## 1 · 分层架构（L0–L11）

（按本手册卷三 §1 复刻；下面是脱敏骨架）

| L | 层名 | 典型目录 | 可依赖 | 宿主 API |
|---|---|---|---|---|
| L0 | Math / Pure | `math/` | 无 | 禁 |
| L1 | Core Infra | `core/` | L0 | 走 host facade |
| L2 | Domain Model | `<domain-model>/` | L0-L1 | 禁 |
| L3 | Perception | `perception/` / `estimator/` | L0-L2 | 禁 |
| L4 | Control | `control/` | L0-L3 | 禁 |
| L4.5 | Motion / Timeline | `motion/` | L0-L3 | 禁 |
| L5 | Simulation | `sim/` | L0-L4 | 允许仿真库 |
| L6 | Comm / Input | `comm/` `input/` | L0-L4 | 允许网络 |
| L7 | Behavior / Decision | `behavior/` | L0-L6 | 禁 |
| L8 | Export | `export/` | L0-L7 | 允许文件 IO |
| L9 | Render | `render/` | L0-L8 | 允许渲染引擎 |
| L10 | UI Bridge | `ui/` | L0-L9 | 允许 DOM |
| L11 | View | `components/` / `views/` | L0-L10 | 允许一切 |

### 1.1 依赖硬规则

- **低层禁 import 高层**
- **跨层协作走 DI**（setXxxDeps）
- **宿主能力走 core/host.js facade**

## 2 · 坐标系约定（如适用）

（按项目填；对机器人 / 游戏项目尤其重要）

- 世界坐标系：`<axis-convention>`（例：Y-up 右手系）
- 本地坐标系：`<axis-convention>`
- 单位：`<units>`（例：m / rad / s）
- 禁止隐式坐标系转换；所有跨系传值必须显示调用 transform

## 3 · ESM / 导出规则

- **默认使用 named export**：`export function foo()`，不要 default export
- **禁止 barrel file 跨模块**：每个顶层模块有一个 `index.js` 聚合本模块公共 API，不聚合别的模块
- **禁止循环依赖**：CI 应有 circular-check

## 4 · 依赖注入模式

### 4.1 组合根

所有跨层 DI 在 `main.js` 或 `app-bootstrap.js` 里集中装配。

### 4.2 setXxxDeps 约定

```js
// core-module.js
let _deps = {};
export function setCoreDeps(deps) { _deps = { ..._deps, ...deps }; }

// main.js
setCoreDeps({
  onXxx: (data) => hud.update(data),
  getYyy: () => physics.state(),
});
```

**铁律**：
- `setXxxDeps` 可重复调用；合并覆盖
- deps 里禁止传 class 实例；只传函数
- 核心层对 deps 字段都做 `?.()` 可选链，防未注入崩溃

## 5 · 数据流约定

### 5.1 单向数据流

- Source of Truth → 计算 → 产出 → UI 订阅 → 渲染
- **禁止**UI 反向写 Source of Truth（走 request → commit 模式）

### 5.2 事件总线

使用 `core/event-bus.js`（或等价物）：
- `bus.emit('<namespace>:<event>', payload)`
- `bus.on('<namespace>:<event>', handler)`
- 命名规范：`<namespace>:<verb>`，如 `gait:started` / `motion:ended`

### 5.3 Ticket / Task 模式

异步操作返回 Ticket（见本手册卷四）：
- 不返回 Promise
- 5 态：starting / playing / canceling / finished / rejected
- 禁止读 `_*` 内部字段

## 6 · 模块登记流程（新模块必走）

1. 建目录 `src/<new-module>/`；
2. **先写 MODULE.md 的 frontmatter**（见 附录 C MODULE.md.template）；
3. 更新 `src/INDEX.md` 的分层总表；
4. 加 CI 层级守卫（如纯度 ≤ P1）；
5. 写第一批 `__tests__/`；
6. 加 `@ai-arch` 注解到主出口文件。

## 7 · 禁止清单（全局）

- 禁止新加 barrel file 把多个模块打成一个大包
- 禁止循环依赖
- 禁止在核心层 `console.*`（走 logger）
- 禁止写 `// TODO` 没有日期或 owner
- 禁止 `@deprecated` 没有 `-at: YYYY-MM-DD` 后缀

## 8 · 修改前审计（7 问）

（见本手册卷三 §8）

1. 改动会触碰 `public-api` 吗？
2. `depends` / `dependents` 字段要改吗？
3. 新 import 违反层级吗？
4. 有共享可变状态被改吗？
5. 新引入宿主 API 吗？
6. FSM 合法边被改吗？
7. `@design-invariant` 被动过吗？

7 问中任一"是"→ 停下，与架构组 / mentor 确认。

## 9 · 证据锚点

- `src/INDEX.md` · 分层 SSOT
- 各模块的 `MODULE.md` · 契约
- `scripts/ci-layer-check.mjs` · 分层守卫
- `scripts/ci-portable-core-check.mjs` · 纯度守卫
- 各子系统 skill（按模块配）

---

## 本仓库对应实现
- **.cursor/skills/hengine-architecture/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)*
- **.cursor/skills/hengine-motion-contract/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)*
- **.cursor/skills/robotics-core-purity/SKILL.md** *(Hengine 仓内文件，搬迁后链接已失效)*
