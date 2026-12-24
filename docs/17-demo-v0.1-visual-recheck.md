# AiRomance · DEMO v0.1 视觉复验

> 日期：2026-12-24　复验人：美术指导（art-director）
> 对象：研发按 `docs/10-demo-v0-visual-review.md` 修复后的 v0.1（`index.html` · `assets/styles.css` · `src/**`）
> 依据：docs/10 的 D1–D6 偏差 + docs/03 §6 视觉验收清单
> 方法：Chromium 159 headless（CDP）实测；375×812 @2x（mobile）与 1280×800 @1x；截图存 `/tmp/ar-review2/`（r01–r13、d01–d02），度量存 `out.json` / `out2.json`。
> 边界：本轮只读复验，未修改代码；仅新建本文件。

## 1. 结论

- **D1 / D2 / D3 / D4 / D5 全部通过复验**；**无新增 P0 / P1 / P2 阻断项**；v0.1 视觉可判定为 **通过验收**。
- §6 基本项（无外部素材、375 & 1280 无横向滚动、主按钮 48px、命中区 ≥44、对比度、reduced-motion）**全部通过**。
- 残留 3 条 P3 级观察（可选打磨，不阻塞）+ 1 条 QA 侧待办（D6 错误屏故障注入实测）。

## 2. D1–D6 逐项复验

| 项 | 状态 | 证据 |
| --- | --- | --- |
| **D1** 警告文字对比度 | **通过** | `--c-warn` 已为 `#8A5C1B`（styles.css:6）。用示例 + 自定义预算 ¥1 触发 warning，实测 `.warnings p` computed color `rgb(138,92,27)`、12px、文案「预算太低，本次只保留零成本做法。」；对 `#FAF6F0` 对比度 **5.38:1**（≥4.5）。其余配色未变：ink/bg 14.04、ink-2/bg 5.74、ink-3/bg 4.65、on-accent/accent-strong 5.62。截图 r13。 |
| **D2** 结果页空态 | **通过**（注入渲染验证） | `render.js:76-85` 步级兜底 + `resultHTML` 空 plan 兜底（`resultEmptyHTML`）。动态 import `render.js` 注入「缺 title/desc 的 step + 一个正常 step」→ 渲染虚线框 `.step-card.is-empty`「这一步暂时没有合适的建议」+ ghost「重试」，与正常卡并存、节点与竖线正常（r11）；注入 `{}` → 整页空态卡同文案 + 重试（r12）。两态 `scrollWidth=375`、可交互元素 10 / 4 个且全部 ≥44。备注：正常生成器不会产出空 plan，只能注入渲染验证；「重试」按钮接线（`data-action=adjust/regen` 与 `retry`）静态核查存在，点击后的状态机流转归 QA 用例。 |
| **D3** sticky 渐透 | **通过** | `.sticky` 背景改为 `linear-gradient(rgba(250,246,240,0), var(--c-bg) 14%)`；按 sticky 高约 76px 计，约 11px 即不透明（小于 12px 上内边距），按钮与 ghost 文案下方不再透出内容。截图 r02 / r03：预算 chips 只在渐变区自然淡出。 |
| **D4** 台词卡双强调线 | **通过** | styles.css 已无 `.script-card` 规则，仅 `.script-say` 保留 `border-left:2px solid var(--c-accent)`；实测 `.script-card` computed border-left = **1px rgb(231,222,210)**（普通卡片描边），`.script-say` = 2px rgb(192,87,58)。截图 r07 只剩一条橙线。注：`render.js:156` 仍带 `script-card` 类名，但已无样式，无影响。 |
| **D5** 字号 / serif / 生成中 / busy | **通过** | ① 字号：`.info-meta` / `.bdg-row` / `.checklist li` / `.basis-list` / `.metric-list` / `.chip--sm`（含 adjust chip）实测 **14px**；`.text-input` / `.info-name` **16px**；唯一余留 13px 是 toast（非正文）。② `.section-title` computed font-family 为 body 无衬线（18px/600）。③ 生成中三句齐全：320ms「正在把心意排成步骤」→ 740ms「正在挑选合适的时机」→ 1240ms「正在核对预算与备选」，`GEN_MS=1500` 后出结果。④ busy：`aria-busy=true`、opacity .6、`::before` 12px / 2px 圆环 `animationName=spin`（r10）；380ms 后出新版并弹 toast「风格：俏皮」。 |
| **D6** 错误屏未实测 | **未测（记录项）** | 本轮未做故障注入，生成错误屏仍只做了静态核查；首页无 loading / 空态 / 错误态属静态页合理简化。建议 QA 验收补一条故障注入用例。 |

## 3. §6 基本项复测（375 & 1280）

| 项 | 结果 | 证据 |
| --- | --- | --- |
| 无外部图片 / 字体 / 图标库、无粉红爱心 | **通过** | Network 10 个请求全部同源 `127.0.0.1:8080`（html + css + 9 个 ES module），无外部资源；无 emoji。 |
| 375 / 1280 无横向滚动 | **通过** | 375：首页 / 填表 / 结果 / 预算选择器 / 两态空屏，`innerWidth = scrollWidth = 375`；1280：首页与结果 `1280 = 1280`，`.app` 宽 430、left 425 / right 855 居中。（`.chips--row` 容器内横滑会让个别 chip 右缘超出视口，属容器内滚动，文档 scrollWidth 不受影响。） |
| 主按钮 48px / 命中区 ≥44px | **通过** | `.sticky .btn--primary` 实测 **223×48**、bg rgb(168,69,44) / color rgb(255,248,241)。稳态实测可交互元素：首页 7、表单 47、结果 9、预算选择器 14、空态 10 / 4，**小于 44×44 的为 0**（表单入场动画 240ms 内曾采到 3 个 43.99 的瞬态值，动画结束后复测均 44.000、offsetHeight 44）。 |
| 对比度 | **通过** | 同 §2 D1；另：on-accent/accent-strong 5.62、accent-strong/accent-soft 4.74、error/bg 5.25、ink-2/surface 6.18。 |
| reduced-motion | **通过** | 模拟 `prefers-reduced-motion: reduce`：`.breath` animationName `none` / duration `1e-06s`；`.step` animationName `none`。 |

## 4. v0.1 新增 / 改动元素抽查（不在 D 列表，顺手过一遍）

- 结果页右上「风格：温柔」、预算条下「预算是上限，不用花完」、依据摘要「你写的… → 用到了：地点：日料」：字号 / 颜色 / 间距均走 token，无越界（r06、r13）。
- 「调预算」点开内联 `budget-picker`：chip 44px、14px 字号、选中态 `--c-accent-soft` + accent-strong 合规（r09）。**P3 观察**：375 下 4 个档位 + 「收起」折成 4 行、左对齐参差，可考虑两列 grid 或单行横滑。
- busy 态 chip 前加 12px 圆环后 4 个 chip 总宽超出 375，末个「重新生成」被横滑裁切（r10，持续 380ms）。**P3 观察**：可缩短 busy 文案或接受横滑（现状已是横滑，可接受）。
- 时长 chips 现为 1 / 2 / 3 / 6 小时 + 全天，375 下「全天」被裁半（`.chips--row` 可横滑）。**P3 观察**，属设计内行为。
- 依据摘要与 ref-chip 中用户填写的忌口词被替换为 `▢`（DOM 实测为 U+25A2，不是缺字 / 字体缺失）——若非产品侧有意的脱敏，可告知产品确认；视觉无异常。

## 5. 残留偏差

- **无 P0 / P1 / P2。**
- P3（可选打磨，不阻塞）：① 预算选择器在 375 下换行参差；② busy 态第 4 个 chip 被横滑裁切；③ 时长 chips 行末位被裁切（横滑条设计使然）。
- 待办（非视觉）：D6 错误屏的故障注入实测由 QA 补；实现侧已存在 `errorHTML` 与 `main.js` catch 分支。
- **建议：v0.1 视觉验收通过。**

## 6. 证据文件（`/tmp/ar-review2/`）

`r01-home-375` · `r02-form-error-375` · `r03-form-filled-375` · `r04-gen-320` · `r05-gen-1240` · `r06-result-top-375` · `r07-result-1500-375` · `r08-result-bottom-375` · `r09-budget-picker-375` · `r10-busy-375` · `r11-empty-step-375` · `r12-empty-result-375` · `r13-warnings-375` · `d01-home-1280` · `d02-result-1280`；度量：`out.json`（主流程）、`out2.json`（warnings / chip 高度复测）。

## 7. 局限

- D2 空态为注入渲染验证（正常生成器不出空 plan），未验证「重试」点击后的状态机流转。
- D6 错误屏未实测；复制成功路径（navigator.clipboard）在 headless 下不可用，同 v0 未复测。
- 跨机字体回退（Android / Windows 无 Songti SC）未验证。
