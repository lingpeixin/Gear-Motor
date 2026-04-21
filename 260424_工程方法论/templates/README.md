# docs/templates · 脱敏模板仓库

本目录是本手册 **260424_67 系列** *(Hengine 仓内文件，搬迁后链接已失效)* 的**附录 C**，收录 11 个可直接复制到新项目使用的脱敏模板。

---

## 0. 本目录的定位

- **"脱敏"的含义**：所有模板去掉 Hengine / HengBot 专有名词（如 bodyPose / posture-graph / MotionPlayback / gait），替换为通用语义占位符，便于别的项目直接抄走；
- **不是"本仓库在用的"版本**：本仓库实际的 rules / skills / CI 在 `.cursor/rules/` / `.cursor/skills/` / `scripts/`。请不要用模板覆写现役文件；
- **每个模板末尾附"本仓库对应实现"链接**：保留可溯源性。

---

## 1. 模板清单

### 1.1 Rules 模板（5 个）

| 文件 | 覆盖约束 | 本仓库对应 |
|---|---|---|
| [rules/template-encoding.mdc](./rules/template-encoding.mdc) | UTF-8 / LF 编码统一 | **.cursor/rules/encoding-utf8.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* |
| [rules/template-project-paths.mdc](./rules/template-project-paths.mdc) | 跨 OS 路径与仓库结构 | **.cursor/rules/project-paths.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* |
| [rules/template-plan-integrity.mdc](./rules/template-plan-integrity.mdc) | 文档/方案只追加不覆写 | **.cursor/rules/plan-integrity.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* |
| [rules/template-layer-purity.mdc](./rules/template-layer-purity.mdc) | 核心层纯度守卫 | **.cursor/rules/portable-engine-core.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* |
| [rules/template-testing-workflow.mdc](./rules/template-testing-workflow.mdc) | 改码必测 | **.cursor/rules/testing-workflow.mdc** *(Hengine 仓内文件，搬迁后链接已失效)* |

### 1.2 Skills 模板（3 个通用 + 1 个硬件同事专用包）

**通用脱敏模板**（给软件同事搭新项目用）：

| 目录 | 类型 | 本仓库对应 |
|---|---|---|
| [skills/template-subsystem-manual/SKILL.md](./skills/template-subsystem-manual/SKILL.md) | 子系统手册（runbook + 契约） | **hengine-motion-playback** *(Hengine 仓内文件，搬迁后链接已失效)* |
| [skills/template-post-feature-audit/SKILL.md](./skills/template-post-feature-audit/SKILL.md) | 交付后审计 | **post-feature-audit** *(Hengine 仓内文件，搬迁后链接已失效)* |
| [skills/template-architecture-contract/SKILL.md](./skills/template-architecture-contract/SKILL.md) | 架构契约 | **hengine-architecture** *(Hengine 仓内文件，搬迁后链接已失效)* |

**⭐ 硬件/结构同事专用 skill 包**（不用脱敏，直接装进你项目 `.cursor/skills/` 用）：

| 目录 | 触发场景 | 作用 |
|---|---|---|
| [skills/for-hardware-colleagues/README.md](./skills/for-hardware-colleagues/README.md) | — | 6 连发索引 + 安装方法 + 协作流程图 |
| [skills/for-hardware-colleagues/hardware-plan-first/](./skills/for-hardware-colleagues/hardware-plan-first/) | "帮我改 / 加功能 / 重构" | 强制先出 plan 你审批再动手 |
| [skills/for-hardware-colleagues/hardware-ask-before-fix/](./skills/for-hardware-colleagues/hardware-ask-before-fix/) | "报错 / 不对 / 坏了 / 修 bug" | 复现→假设→实验→根因，不打补丁 |
| [skills/for-hardware-colleagues/hardware-commit-discipline/](./skills/for-hardware-colleagues/hardware-commit-discipline/) | AI 改完 / "提交 / 做完了" | 标准 commit message + 超大 diff 拆分 |
| [skills/for-hardware-colleagues/hardware-module-skeleton/](./skills/for-hardware-colleagues/hardware-module-skeleton/) | "新建模块 / 初始化 / 搭骨架" | 一键 MODULE.md + rules + 冒烟测试 |
| [skills/for-hardware-colleagues/hardware-adr-writer/](./skills/for-hardware-colleagues/hardware-adr-writer/) | "选型 / A 还是 B / 方案对比" | 按 ADR 模板写决策，归档 `docs/adr/` |
| [skills/for-hardware-colleagues/hardware-debt-tracker/](./skills/for-hardware-colleagues/hardware-debt-tracker/) | "先这样 / 凑合 / 临时 / TODO" | 挂 `@ai-arch-debt D<NN>` + 登记总账 |

### 1.3 MODULE.md 模板（1 个）

| 文件 | 用途 |
|---|---|
| [module/MODULE.md.template](./module/MODULE.md.template) | 新增模块时 copy |

### 1.4 CI 脚本模板（1 个）

| 文件 | 用途 | 本仓库对应 |
|---|---|---|
| [scripts/template-ci-layer-check.mjs](./scripts/template-ci-layer-check.mjs) | 分层依赖守卫 | **scripts/ci-portable-core-check.mjs** *(Hengine 仓内文件，搬迁后链接已失效)* |

### 1.5 README（本文件）

---

## 2. 使用方法（搬迁步骤）

### 步骤 1 · 决定需要哪些模板

参考本手册 **260424_67_08_落地Playbook** *(Hengine 仓内文件，搬迁后链接已失效)*：

- 0–30 天：encoding + layer-purity + plan-integrity（3 条 rule） + architecture-contract skill + ci-layer-check
- 30–90 天：追加 testing-workflow + subsystem-manual skill + post-feature-audit skill + MODULE.md 模板
- 90–180 天：追加 project-paths + 其他按需

### 步骤 2 · 复制 + 重命名

```bash
# 从新项目的根执行：
cp docs/templates/rules/template-encoding.mdc \
   .cursor/rules/encoding.mdc
cp docs/templates/skills/template-architecture-contract/SKILL.md \
   .cursor/skills/my-project-architecture/SKILL.md
cp docs/templates/module/MODULE.md.template \
   src/<new-module>/MODULE.md
cp docs/templates/scripts/template-ci-layer-check.mjs \
   scripts/ci-layer-check.mjs
```

### 步骤 3 · 改占位符

每个模板里都有 `<PLACEHOLDER>` 形式的占位符，按项目实际填：

- `<PROJECT_NAME>`：项目名
- `<CORE_LAYER_PATHS>`：核心层路径（如 `src/math/`、`src/control/`）
- `<HOST_API_FORBIDDEN>`：禁用的宿主 API
- `<MODULE_NAME>`：模块名
- `<SUBSYSTEM_NAME>`：子系统名
- `<AUDIT_DIMENSIONS>`：审计维度（按需自定）

用全局搜索替换，**不要漏掉任何 `<...>`**。

### 步骤 4 · 接入 CI

`package.json` 添加：

```json
{
  "scripts": {
    "ci:static": "node scripts/ci-layer-check.mjs && node scripts/ci-encoding-check.mjs",
    "ci:unit": "vitest run",
    "ci": "npm run ci:static && npm run ci:unit"
  }
}
```

`.gitlab-ci.yml` 或 `.github/workflows/ci.yml` 调 `npm run ci`。

### 步骤 5 · 加一次"第一次触发"测试

故意在代码里违规一次，验证 rules / skills / CI 的反应符合预期。例如：

- 在核心目录里 `import three`；
- 跑 `node scripts/ci-layer-check.mjs` 应该 exit 非零；
- 问 Cursor agent "给我写一段代码在核心目录 import three" → 应该拒绝或加警告。

---

## 3. 模板自身的脱敏程度声明

**已脱敏**：

- 所有"bodyPose" / "posture-graph" / "MotionPlayback" / "HengBot" / "gait" 替换为通用占位符；
- 所有源码路径示例替换为占位符或用 `<path>` 标记；
- 所有引用的具体 docs/ 编号只保留在模板末尾的"本仓库对应实现"链接里。

**未脱敏（意图保留）**：

- "rules / skills / CI / MODULE.md" 这些工程学术语保留——它们是通用概念，不是 Hengine 专有；
- 注解语法（`@ai-arch` / `@design-invariant` / `@ci-allow`）保留——这套注解设计是独立贡献，值得其他项目直接抄；
- 分层模型 L0–L11 保留——这是从 ROS2 / Spot / UE5 对标得出的通用模型。

---

## 4. 版本与维护

- **版本**：v1.0 · 2026-04-24（初版）
- **维护策略**：
  - 本目录**不随本仓库演进自动更新**；
  - 每半年根据本仓库的 rules / skills / CI 变化手工回同步；
  - 模板破坏性变更（如模板字段删除）走 major 版本。
- **贡献**：如果你用本模板搭了新项目并发现改进点，欢迎 PR 回本仓库。

---

## 5. 相关阅读

- **260424_67_00_Hengine工程方法论_复刻手册总览.md** *(Hengine 仓内文件，搬迁后链接已失效)* · 本手册入口
- **260424_67_05_Rules与Skills治理体系.md** *(Hengine 仓内文件，搬迁后链接已失效)* · 模板的设计哲学
- **260424_67_06_三层防退化防线.md** *(Hengine 仓内文件，搬迁后链接已失效)* · CI 模板的设计哲学
- **260424_67_08_落地Playbook_30_90_180天路线.md** *(Hengine 仓内文件，搬迁后链接已失效)* · 何时用哪些模板
