---
name: hardware-module-skeleton
description: 新建项目或新增模块时，自动生成标准目录骨架 + MODULE.md 契约文件 + 3 条最小 rule + .gitignore + 冒烟测试模板。当用户说"新建一个模块 / 初始化项目 / 新建项目 / 搭个骨架 / bootstrap / init / new module / scaffold / 起一个"时激活。让 30 秒就能把一个新项目或新模块搭成"产品级起点"。关键词：新建、初始化、搭骨架、bootstrap、scaffold、init、new project、new module、起项目。
---

# Hardware · Module Skeleton 铁律

## 何时触发

**必须触发**：
- 用户说"新建一个项目 / 新建模块 / 初始化 / 搭骨架 / 起个项目"
- 用户说 "bootstrap / scaffold / init / new module"
- 用户贴了需求说"帮我开始做 XX"且项目目录是空的
- 用户说"把 XXX 拆成独立模块"（从现有代码拆出来）

**不触发**：
- 已有完整骨架的项目（别重复造）
- 只是改现有模块，不新增目录

## 核心原则

硬件 / 结构同事的"新建项目"通常只有一个 `src/` 空目录 + `main.c`。
**缺的是**：`docs/`、`archive/`、`scripts/`、`MODULE.md`、`.gitignore`、测试骨架、CI 脚本 —— 全是"未来会后悔没做的事"。

**本 skill 的价值**：**一次配齐**，让新项目第一天就是产品级起点，不用 3 个月后再回来补。

## 必须执行的步骤

### Step 0 · 确认信息

先问用户（没回答不往下走）：

1. 项目 / 模块**名字**（英文小写短横线，如 `motor-driver` / `gait-core`）
2. 项目**类型**：软件 / 固件 / 机械 CAD / PCB / 文档
3. 所在**层级**（参考方法论 11 层）：L0 Math / L1 驱动 / L2 Domain / L3 Estimator / L4 Control / ... / L11 UI
4. **Owner**：@你的 GitLab 账号

### Step 1 · 生成目录骨架

**软件/固件项目根目录**（项目级）：

```
<project-name>/
├── .cursor/
│   ├── rules/           # Cursor 强约束（AI 不能违反）
│   └── skills/          # Cursor 行为 skill（AI 会自动参考）
├── src/                 # 活代码
├── docs/                # 技术文档
│   ├── adr/             # 架构决策记录
│   └── INDEX.md         # 文档总索引
├── archive/             # 试错 / 废弃代码（git tracked 但不 build）
├── scripts/             # CI / 自动化脚本
├── tests/               # 测试（可和 src 同级平铺也可嵌入 src）
├── .gitignore
├── README.md
├── CHANGELOG.md
└── MODULE.md            # 项目根契约
```

**子模块**（`src/<module>/`）：

```
src/<module-name>/
├── MODULE.md            # 本模块契约（必写）
├── index.<ext>          # 模块公共 API 入口
├── <module>-core.<ext>  # 核心实现
└── __tests__/           # 模块自己的测试（如果是 JS/TS）
    └── smoke.test.<ext> # 最小冒烟测试
```

**硬件项目**（PCB / CAD / BOM）：

```
<project>-hw/
├── pcb/
│   ├── rev-a/           # 每一版独立目录
│   │   ├── schematic.sch
│   │   ├── board.brd
│   │   └── README.md    # 这一版的设计说明
│   └── current -> rev-b # 符号链接指向当前用的版本（或文档注明）
├── mechanical/
│   ├── step/
│   ├── dwg/
│   └── assembly/
├── bom/
│   └── master-bom.xlsx  # SSOT · 全局唯一
├── docs/
│   ├── adr/
│   └── INDEX.md
├── archive/             # 废弃 rev / 淘汰零件的档案
└── MODULE.md
```

### Step 2 · 写 MODULE.md（必做）

用户给的信息填进下面模板，生成到 `<module>/MODULE.md`：

```markdown
---
module: <name>
layer: L<N>
owner: '@<your-gitlab-id>'
status: active
depends: []
dependents: []
public-api:
  - <暂无，待填>
host-api-usage:
  - none
design-invariants:
  - <暂无，待填>
---

# Module · <name>

## 1. 职责（一句话）
<这个模块负责什么，不负责什么>

## 2. 公共 API（对外暴露的入口）
| API | 签名 | 语义 |
|-----|------|------|
| （待填） | | |

## 3. 依赖关系
- **我依赖**：<列本模块 import 的其他模块，不应跨层>
- **谁依赖我**：<列被谁 import，方便未来改 API 时通知>

## 4. 关键决策
- 决策 1：<为什么这样设计，而不是那样>

## 5. 已知缺陷 / 技术债
| ID | 描述 | 严重度 | 登记日 | 负责人 | 预计修复 |
|----|------|--------|--------|--------|----------|
| （暂无） | | | | | |

## 6. 变更日志（追加模式，不覆写）
- <YYYY-MM-DD> · 初始化
```

### Step 3 · 写最小 3 条 rule

只有**项目第一次** bootstrap 才做这步（子模块不重复）。

复制 `templates/rules/` 下的三条到 `.cursor/rules/`：

1. `encoding.mdc` · UTF-8 without BOM + LF
2. `project-paths.mdc` · 跨 OS 路径约定
3. `plan-integrity.mdc` · plan 文件只追加

**不要一次抄 10 条 rule**。3 条起步，运行一个月后根据实际痛点再加。

### Step 4 · 写 `.gitignore`

用标准模板（项目类型决定）：

**软件 / 固件**：

```
node_modules/
dist/
build/
*.o
*.bin
*.elf
*.map
.vscode/
!.vscode/settings.json.example
.DS_Store
```

**硬件**：

```
*~.backup
*.autosave.*
*-local.*
/pcb/**/output/       # 生产文件不入 git（按 tag 发布）
/mechanical/**/temp/
```

### Step 5 · 冒烟测试（软件/固件必做）

**软件**（JS/TS 例子）：

```js
// tests/smoke.test.js
import { describe, it, expect } from 'vitest';
import * as mod from '../src/<module>/index.js';

describe('<module> · smoke', () => {
  it('模块能正常 import', () => {
    expect(mod).toBeDefined();
  });
  it('公共 API 至少有一个', () => {
    expect(Object.keys(mod).length).toBeGreaterThan(0);
  });
});
```

**固件**（C 例子 · host 单元测试）：

```c
// tests/smoke/test_motor_driver_smoke.c
#include "unity.h"
#include "motor_driver.h"

void setUp(void) {}
void tearDown(void) {}

void test_motor_driver_init_returns_ok(void) {
    TEST_ASSERT_EQUAL(MOTOR_OK, motor_driver_init());
}

int main(void) {
    UNITY_BEGIN();
    RUN_TEST(test_motor_driver_init_returns_ok);
    return UNITY_END();
}
```

**5 分钟的事**，能让未来三个月任何改动都有"起跳平台"。

### Step 6 · 写 README（用户视角的一页纸）

```markdown
# <name>

> 一句话说清这个项目/模块是做什么的

## 快速上手（< 5 分钟）

```bash
# 安装依赖
<install-cmd>

# 跑冒烟测试
<test-cmd>

# 启动
<run-cmd>
```

## 目录导读
- `src/` · 活代码
- `docs/` · 技术文档，入口看 `docs/INDEX.md`
- `archive/` · 历史归档（废弃代码 / 旧 PCB 版本）

## 贡献规范
- 改代码前先读 `MODULE.md` 的"公共 API"和"已知缺陷"
- 大改动先出 plan（参见 `.cursor/skills/hardware-plan-first/`）
- 每步 commit，commit message 格式见 `.cursor/skills/hardware-commit-discipline/`

## 所属层级
L<N>（见方法论手册《03_分层架构与目录骨架》）
```

### Step 7 · first commit

```bash
git init   # 如果是第一次
git add -A
git commit -m "chore(init): bootstrap <project-or-module> skeleton

- 目录骨架（src/docs/archive/scripts/tests）
- MODULE.md 契约
- 3 条最小 rule（encoding/paths/plan-integrity）
- 冒烟测试 + README
"
```

## 反例（禁止的行为）

```
[用户] 新建一个 motor-driver 模块
[AI ❌] 好的，我创建 src/motor-driver/motor.c
        （只建一个文件就停了）
```

**缺**：MODULE.md、冒烟测试、README、不知道归在哪一层、没 commit。

正确：

```
[AI ✅] 新建 motor-driver 模块前请确认：
        1. 它属于哪一层？（看你 import 的东西判断，通常 L1 驱动层）
        2. Owner 谁？
        3. 需要依赖哪些现有模块？
        
        确认后我会一次性建：
        - src/motor-driver/ 的目录 + MODULE.md + index.c + core.c
        - tests/motor-driver/smoke.test.c
        - 更新根目录 docs/INDEX.md 加一条
        - commit message: "chore(init): bootstrap motor-driver skeleton"
```

## 与其他 skill 的配合

- **搭完后的第一个功能**：转给 `hardware-plan-first`（别直接 Agent 写代码）
- **搭完后的 commit**：配合 `hardware-commit-discipline`
- **模块间的选型决策**：配合 `hardware-adr-writer` 写 ADR

## 延伸阅读

- 《AI 协作指南》第八篇 30 天 SOP · Day 2-3、第六篇「6.8 写在代码旁边的 README 永远比 OA 文档长寿」
- 模板本体：`templates/module/MODULE.md.template`、`templates/rules/`
