# 总览

本目录是由 **LLM Agent** 根据 `AGENTS.md` 约定维护的 Wiki；**原始材料**一律放在仓库根目录的 `raw/`，且不被修改。

## 三层结构（简述）

1. **raw**：信源，只读。  
2. **wiki**：结构化、交叉引用的 Markdown，持续更新。  
3. **AGENTS.md**：ingest / query / lint 流程与命名约定。

## 快速开始

1. 将文章、笔记、导出文件放入 `raw/`（图片可放 `raw/assets/`）。  
2. 在对话中说明「请按 AGENTS.md 对该资料做 **ingest**」。  
3. 用 Obsidian 或其他编辑器打开 `wiki/` 查看图谱与链接（可选）。

## 本仓库中的单页应用

- 根目录 **`index.html`** 为「关节模组计算相关」单文件网页（输入：电机/齿轮/外壳/输出轴等；输出：性能、强度及部分占位模块）。功能与存储键说明见 [[joint-module-calculator]]；**边界、架构、需求基线、实现记录、验证**见仓库根目录 `REQUIREMENTS.md`（系统工程主记录）。

### 单页应用文档入口

- [[joint-module-calculator]]：功能、数据模型与存储键  
- [[development-history]]：开发历程与工程/第一性原理建议  
- [[system-engineering-template]]：可套用的系统工程开发框架  

## 相关文件

- 全库目录：[[index]]  
- 时间线：见 `log.md`（根目录在 `wiki/log.md`）
