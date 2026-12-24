# AiRomance · DEMO v0 视觉走查报告

> 日期：2026-12-24　走查人：美术指导（art-director）
> 对象：`index.html` · `assets/styles.css` · `src/**`（研发工程师实现）
> 依据：`docs/03-demo-visual-spec.md` §6 视觉验收清单 + §2–§5 tokens / 布局 / 交互态
> 方法：Chromium 159 headless（CDP）实测，视口 375×812 @2x（mobile）与 1280×800 @1x；截图存 `/tmp/ar-review/`（m01–m16、d01–d03、x01–x02）；度量由 `getBoundingClientRect` / `getComputedStyle` / `Network` 采集。
> 边界：本轮只读走查，**未修改** src / assets / index.html。

## 1. 结论

- **整体通过（可交付）**：视觉基调、tokens、5 屏结构、层级、动效、触控与响应式均与 docs/03 一致；**无 P0 / P1 阻断项**。
- **§6 清单**：5 项中 **4 项通过、1 项部分通过**（交互态齐备性）。
- **建议**：合并前修 D1、D2（均为 P2，改动很小）；D3–D6（P3 打磨）进 backlog；错误屏（D6）请 QA 用故障注入补一次实测。

## 2. 逐项 checklist（通过 / 不通过 / 证据）

| # | 清单项 | 结论 | 证据 |
| --- | --- | --- | --- |
| 1 | 全站无粉红渐变、无堆叠爱心、无外部图片 / 字体 / 图标库请求 | **通过** | Network 共 10 个请求，全部同源 `127.0.0.1:8080`（index.html、styles.css、9 个 ES module）；favicon 为 data: URI；`src/` 中 emoji 命中 0，`assets/` 中粉红 / 爱心色值命中 0；CSS 仅金色 radial 微光（.ambient / .halo / .breath）。 |
| 2 | 正文（ink / ink-2 / ink-3 对 bg）与主按钮（on-accent 对 accent-strong）对比度 ≥4.5:1 | **通过**（附 D1） | 计算值：ink/bg **14.04**、ink-2/bg **5.74**、ink-3/bg **4.65**、ink-2/surface 6.18、on-accent/accent-strong **5.62**、accent-strong/accent-soft 4.74、error/bg 5.25。清单外发现：`--c-warn` 4.37（D1）。 |
| 3 | 375px 宽无横向滚动；主按钮 48px 高；命中区 ≥44px | **通过** | 首页 / 填表 / 生成中 / 结果：`innerWidth = scrollWidth = 375`，越界元素 0；`.sticky .btn--primary` 实测 223×48、背景 rgb(168,69,44)；可交互元素 7 / 46 / 9 个，**小于 44×44 的为 0**；1280 桌面 `.app` 宽 430、left 425 / right 855（单列居中）。 |
| 4 | 5 屏的 hover、loading、空态、错误态均有实现且带文案（空态仅 3.4） | **部分通过** | 明细见 §4。缺口：结果页空态未实现（D2）、微调 chip 无 loading 环（D5）、错误屏不可达未实测（D6）；分享卡按 docs/03 §7 为 P1 可选、本轮未做，降级「复制方案文本」已实现。 |
| 5 | `prefers-reduced-motion` 下无呼吸 / shimmer 动画 | **通过** | 模拟 reduce 后实测：`.breath` animationName=`none`、duration `1e-06s`；`.step` animationName=`none`。 |

## 3. 偏差清单（级别 + 修复建议）

| 编号 | 级别 | 偏差与证据 | 修复建议（交研发） |
| --- | --- | --- | --- |
| D1 | **P2** | `.warnings p`（「已避开你提到的 3 项忌口 / 禁忌。」）12px、`--c-warn:#9A6A22` 对 `--c-bg:#FAF6F0` 对比度 **4.37:1** < 4.5；实测 computed color rgb(154,106,34)，见截图 m12。 | `assets/styles.css:6` 把 `--c-warn` 改为 `#8A5C1B`（对 bg 5.39:1），或 `.warnings p` 字号提到 14px。 |
| D2 | **P2** | docs/03 §3.4 / §6 的「结果页空态」——某步字段缺失时显示「这一步暂时没有合适的建议」+ 小号「重试」——`src/render.js` 无对应分支；当前生成器总能填满，用户看不到。 | 二选一：① `render.js stepHTML` 增补兜底（`s.title` / `s.desc` 缺失时渲染占位卡 + 重试按钮）；② 确认 v0 不适用，回写 docs/03 §3.4 标注 N/A 并在验收记录说明。 |
| D3 | P3 | `.sticky` 的 `linear-gradient(transparent, var(--c-bg) 24%)` 顶部 24% 透明，滚动时内容从 ghost 按钮下方透出：m02 / m04 中预算 chips 被渐变半切、紧贴「用示例试试」。 | `assets/styles.css:132-134` 把不透明起点前移（如 `linear-gradient(transparent, var(--c-bg) 14%)`），或加 `backdrop-filter: blur(6px)` 并给 `@supports` 兜底。 |
| D4 | P3 | `.script-card` 与内部 `.script-say` 同时有 `border-left: 2px solid var(--c-accent)`（实测两者均 2px rgb(192,87,58)），m11 截图台词卡出现两条并排橙线。 | `assets/styles.css:201-203` 去掉 `.script-card` 的 `border-left`，保留 `.script-say` 引用线；卡片改用普通 `.card` 描边。 |
| D5 | P3 | 与 tokens / 文案的轻微越界（实测 computed）：① 非阶梯字号 13px（.info-meta / .bdg-row / .metric-list / .checklist li / .chip--sm）与 15px（.text-input / .info-name）；② `.section-title`（「时间线」等 18px）用了 serif，超出 §4「serif 仅限品牌语 / 屏标题 / 方案标题 / 台词」；③ 生成中仅 2 句标题、缺「正在核对预算与备选」，总时长 1.35s 短于 spec 1.6–2.4s；④ 微调 chip busy 仅 `opacity:.5`（实测 4/4 为 true:0.5），无圆环 / 文案。 | 13px→14px、15px→16px（或补 token 并回写 docs/03）；`.section-title` 改用 `--f-body`（或在 docs/03 补一条）；`main.js:131-137` 在 1200ms 处补第 3 句文案；`.adjust-chip[aria-busy]` 内加 12px 旋转圆环。 |
| D6 | P3 | 首页无骨架 / 错误态（静态渲染无数据源，属合理简化）；生成错误屏代码存在但 **v0 无输入可触发**（预算 1 元 / 5 元均正常出方案），本轮仅静态核查，未实测。 | 文档标注「首页无 loading / 空态 / 错误态（静态）」；QA 用故障注入（临时让 `generatePlan` 抛错）走一遍错误屏并留截图。 |

## 4. 交互态实测明细

| 态 | 实测结果 |
| --- | --- |
| hover（仅 hover 设备） | `@media (hover:hover)` 内：场景卡 `matrix(1,0,0,1,0,-2)`（translateY -2px）；主按钮背景 rgb(143,56,34)=#8F3822；chip / quickbar / scene-echo 均有规则。 |
| loading | 提交 → 生成中屏：`.breath` animationName=`breathe` + 3 条进度（400 / 800 / 1200ms 打勾；实测 300ms 完成 1 项、820ms 完成 2 项）+ 标题 650ms 换为「正在挑选合适的时机」；1350ms 出结果。微调：4 chip 置 `aria-busy=true` + opacity .5，380ms 后出新版并弹 toast「风格：俏皮」。 |
| 空态 | **未实现**（见 D2）。 |
| 表单校验错误 | 空表提交：5 条红字（关系 / 时间 / 时长 / 预算 / 心意）、4 个 fieldset 红环（时间与时长同组 dateMode）、自动滚动并聚焦首个错误组（scrollY 11，activeElement=text-input）✓（m03）。 |
| 复制结果 | headless 剪贴板不可用 → toast「复制失败，请手动选择文本」✓；成功路径未在真实浏览器复测。 |
| 生成错误屏 | 代码：`errorHTML` + `main.js` catch，标题「这次没排好」、说明「别担心，你填的内容都还在。」、「再试一次」、「返回修改」、`.breath--err`；**未实测**（D6）。 |
| Plan B 折叠 | 默认 `open=false`；展开 2 条（触发条件 chip + 一句话替代）✓（m14）。 |
| Toast | 底部居中、`--c-ink` 底、`--c-on-accent` 字、pill、2.4s 消失，不遮主按钮 ✓（m16）。 |

## 5. 已核对通过的视觉要点（无偏差）

- **tokens**：颜色 / 字体 / 字号 7 级 / 行高 4 档 / 间距 8 档 / 圆角 5 档 / 阴影 2 档 / 动效 4 变量与 docs/03 §2 逐项一致（styles.css:2-17）。
- **首页**：48px 光晕 + serif 28 标题 + sm 副标题；2×2 场景卡（min-height 132、白底、line 描边、r-lg、四场景色线描图标：日历 / 信封 / 星芒 / 礼盒）+ 右上箭头；快捷条按「情侣日常 + 今天 + 200–500」预选直达表单；隐私小字 ✓（m01、d01）。
- **需求填写**：6 组字段齐全——场景 5 选 1（带场景回显 + 更换）、称呼 input + 关系 4 选 1、时间 3 选 1 + 时长 4 选 1、预算 4 档 + 自定义、喜好标签多选 + 100 字计数、心意 5 选 1；另有折叠「更多（城市 / 区域 / 补充说明）」；未填齐时主按钮 opacity .4 且可点触发校验（比 disabled 更友好，接受）；「用示例试试」一键填满 ✓（m02、m04–m06）。
- **结果页**：场景色点 + 标签 → serif 28 标题 → 16px 一句话心意 → 预算对比条（6px 细条 + 总花费 / 预算）→ 4 个微调 chip（换个风格 / 调预算 / 换时间 / 重新生成）→ 时间线 3–5 步（8px accent 节点、竖线、白卡 sh-1、时间 / 阶段 / 动作标签、标题、说明、时长 · 约 ¥xx、提醒）→ 预算拆分 → 地点 / 礼物 / 渠道 → 台词卡（serif 18 引用 + 「TA 这样回 / 你可以这样接」）→ Plan B（默认收起）→ 依据摘要（ref-chip）→ warnings → 出门前对照清单；底部「复制方案文本」+ 免责声明 ✓（m09–m13、d03）。
- **生成中**：120px 呼吸光晕（2.4s）+ serif 22 标题 + 3 条进度清单 ✓（m07、m08）。
- **图标**：`src/icons.js` 共 11 个内联线描 path（calendar / envelope / sparkle / gift / check / clock / pin / wallet / arrow-right / arrow-left / close），stroke-width 1.5、round 端点、currentColor、无 fill；品牌星芒 path 与 docs/03 §5 一致。
- **桌面 1280×800**：单列 430 居中、无横向滚动、无溢出元素；结果页 2716px 高正常滚动 ✓（d03）。

## 6. 证据文件索引（本轮实测截图，均在 `/tmp/ar-review/`）

- 375×812：`m01-home-375` · `m02-form-empty-375` · `m03-form-error-375` · `m04-form-filled-375` · `m05-form-filled-mid-375` · `m06-form-filled-bottom-375` · `m07-generating-375` · `m08-generating-2-375` · `m09-result-top-375` · `m10-result-700-375` · `m11-result-1500-375` · `m12-result-2300-375` · `m13-result-bottom-375` · `m14-planb-open-375` · `m15-adjust-busy-375` · `m16-toast-375` · `x01-budget1-generating` · `x02-budget1-result`。
- 1280×800：`d01-home-1280` · `d02-hover-card-1280` · `d03-result-1280`。

## 7. 走查局限

- 复制成功路径（navigator.clipboard）在 headless 下不可用，只验证了失败 toast。
- 错误屏不可达，未截图；hover 仅在 1280 桌面（hover:hover）验证。
- 真实设备字体回退（Android / Windows 无 Songti SC → Noto Serif / Georgia）未跨机验证。
