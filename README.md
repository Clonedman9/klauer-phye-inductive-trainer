# Klauer & Phye 规范性归纳推理训练与交互教程平台

严格依据教育心理学家 **Karl Josef Klauer** 与 **Gary D. Phye** 的规范性归纳推理理论（*Cognitive Training for Children*, 1994；*Inducing Inductive Reasoning*, 2002；*Inductive Reasoning: A Training Approach*, 2008）构建的**完整方法论训练教程 + 交互式前端 Web 系统**。

## 核心架构特性

1. **双交付物一体融合**：
   - 独立教材级指导手册 [`TUTORIAL.md`](TUTORIAL.md)（涵盖规范性理论、Guttman $3\times 2\times 5$ 映射句、六大范式操作与验算规程、10 课时教案与苏格拉底对话脚本、课堂学科迁移指南）。
   - 内置交互式教程工作台（支持实时切换 $3\times 2\times 5 = 30$ 种任务变体的 Guttman 映射句推演器）。
2. **严格对齐官方 Table 2 的 10 课时 × 12 题 = 120 题课程**：
   - 六大范式（`GE 概括`、`DI 辨别`、`CC 交叉分类`、`RR 关系识别`、`DR 关系辨别`、`SC 系统建构`）在 120 题中严格各占 **20 题**。
   - 完整还原原著每课专属元认知阶梯：第 1 课朴素探索 $\rightarrow$ 第 2–4 课属性/关系分化与**课末回溯卡片分拣（Recapitulative Sorting）** $\rightarrow$ 第 5–7 课求同/求异/同异整合求解与**强制反向验算（Checking）** $\rightarrow$ 第 8–10 课纯抽象符号盲测与自适应脚手架渐隐（Fading）。
   - 材料表征严格遵循 **具象图画（L1–3）$\rightarrow$ 日常生活与数值（L4–7）$\rightarrow$ 抽象几何符号（L8–10）** 三级演进。
3. **苏格拉底引导式发现（Guided Discovery）**：
   - 训练中答错绝不直接公布答案，而是自动排除错项并分级解锁三级引导提示（定向比较对象 $\rightarrow$ 逐维局部扫描 $\rightarrow$ 反向代入核验）。
4. **四阶段完整实证评估闭环**：
   - 12 题无提示基线前测（Pre-Test）+ 120 题核心训练 + 12 题平行后测（Post-Test）+ **12 题课堂学科新知远迁移实测（生物/化学/物理/代数/语言学/地理）**，自动绘制前后测六维双雷达图。

## 本地验证与启动

```bash
node tests/verify_all.js
python3 -m http.server 8090
```
