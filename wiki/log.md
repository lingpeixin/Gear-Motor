# Wiki 变更日志（仅追加）

> 新条目写在最上方（或统一写在最下方二选一；本仓库约定：**追加在文件末尾**，便于 `tail`）。  
> 建议格式：`## [YYYY-MM-DD] ingest \| 标题` / `query \| …` / `lint \| …`

---

## [2026-04-16] init | 初始化 LLM Wiki 仓库结构

创建 `raw/`、`wiki/`、`AGENTS.md`，并添加本索引与总览页。

---

## [2026-04-21] query | 按 index.html 同步文档

根据根目录 `index.html` 更新 `REQUIREMENTS.md`；新增 `wiki/joint-module-calculator.md`；更新 `wiki/index.md`、`wiki/overview.md`；`AGENTS.md` 与 `raw/README.md` 补充与本仓库单页应用的关系说明。

---

## [2026-04-21] query | 新增开发历程页 development-history.md

新增 `wiki/development-history.md`：基于 `index.html` 的 Git 里程碑、架构决策、能力版图，以及网页工程/系统工程/第一性原理实践建议；`wiki/index.md` 已含该页索引条目。

---

## [2026-04-21] query | 新增系统工程模板 system-engineering-template.md

新增 `wiki/system-engineering-template.md`：五阶段与两门闩、可复制文档骨架、周节奏、第一性原理五问及 mermaid；更新 `wiki/index.md` 索引。

---

## [2026-04-21] query | overview 增加单页应用文档入口

在 `wiki/overview.md` 增加「单页应用文档入口」小节，链接 [[joint-module-calculator]]、[[development-history]]、[[system-engineering-template]]。

---

## [2026-04-21] query | REQUIREMENTS 按系统工程五段重组

根目录 `REQUIREMENTS.md` 重组为 0 边界、1 架构、2 需求基线（含 R1–R5 验收标准与门闩 A）、3 实现记录、4 验证（门闩 B、Playwright、e2e 路径、手算样例表）；更新 `wiki/system-engineering-template.md`、[[joint-module-calculator]]、`wiki/overview.md` 相关说明。

---

## [2026-04-21] query | 对照 index.html 审查需求与小幅优化

`REQUIREMENTS.md`：补充计算链参与范围表、防抖 320ms、ECharts 降级、持续优化 backlog、发版审查清单。`index.html`：修正右栏/CSS 过时注释；外壳/输出轴 hint 标明不参与当前性能/强度；`JOINT_RECALC_DEBOUNCE_MS` 常量。

---

## [2026-04-21] query | 输入端电机性能曲线防叠字

仅调整 `buildMotorCurveOption`：图例底部 scroll、关闭 axisPointer 标签、轴刻度 hideOverlap 与 splitNumber；`REQUIREMENTS.md` §4 补充目视要点。

---

## [2026-04-21] query | 输出端曲线轴名与 dataZoom、工作台加宽

`buildJointOutputCurveOption`：纵轴标题区与 `containLabel`/`grid` 对齐电机侧；`dataZoom` slider+inside、`tooltip.confine`；电机侧曲线同步 `dataZoom` 与 `grid.bottom`。CSS：`.dashboard` 与 `.page-name` `max-width: 100%`，`body` 边距略减；`REQUIREMENTS.md` 变更日志与 §4 交互说明更新。

---

## [2026-04-21] query | 去掉曲线底部滑块，改右下角拖动缩放

移除 `dataZoom` slider；`buildMotorCurveOption` / `buildJointOutputCurveOption` 仅保留 `inside`；`.motor-curve-chart-outer` 与 `wireEchartsCornerResize`；`REQUIREMENTS.md` §4 更新。


