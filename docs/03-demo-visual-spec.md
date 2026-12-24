# AiRomance · Demo 视觉方案（v0）

> 日期：2026-12-24　负责人：美术指导（art-director）
> 范围：浏览器可跑的 Web Demo（移动端视口优先，桌面居中兼容）；不做 App / 账号 / 数据库；AI 生成为本地规则模拟。
> 依据：`docs/02-产品定义结论.md`（四类场景全选）、`docs/04-demo-ux-flow.md`（字段与结果页内容口径）。
> 不含：App 端视觉、营销落地页、插画 / 品牌 VI 全套（v0 一律不做）。

## 1. 视觉定位

- **三个关键词**：`微光`（傍晚台灯/烛光的暖，低饱和，不刺眼）· `纸感`（哑光米白、细描边、微微颗粒，像手写卡片）· `克制`（大留白、少装饰、单一强调色）。
- **目标气质**：像一本精致的手账 / 一封手写信，而不是电商促销页或恋爱 App 模板；浪漫靠「留白 + 分寸」，不靠粉色堆砌。
- **禁止**：高饱和粉红渐变、堆叠爱心、金色描边、闪粉、弹跳动画、土味情话体、机器人头像。
- **情绪曲线**：首页（松弛、好奇）→ 填写（专注、不被打扰）→ 生成（期待、有呼吸）→ 结果（笃定、可照做）→ 分享（体面、有落款）。

## 2. Design Tokens（可直接拷进 CSS）

```css
:root{
  /* 底与墨 */
  --c-bg:#FAF6F0; --c-surface:#FFFFFF; --c-surface-alt:#F3EDE4; --c-line:#E7DED2;
  --c-ink:#2B2521; --c-ink-2:#6B5F56; --c-ink-3:#7A6D63;      /* 对 --c-bg 均 ≥4.5:1 */
  /* 强调与语义 */
  --c-accent:#C0573A;        /* 装饰/描边，仅大字号或非文字 */
  --c-accent-strong:#A8452C; /* 按钮底、强调文字；配 --c-on-accent 5.9:1 */
  --c-accent-hover:#8F3822; --c-accent-soft:#F4E3DA; --c-on-accent:#FFF8F1;
  --c-gold:#C79A4B;          /* 微光，仅装饰 */
  --c-success:#4F7A5B; --c-warn:#9A6A22; --c-error:#B4402F; --c-info:#3F5F7A;
  /* 四类场景色：仅用于小面积色点/线描图标 */
  --c-scene-daily:#C0573A; --c-scene-crush:#A8616E; --c-scene-festival:#C79A4B; --c-scene-gift:#6E8A72;
  /* 字体：全部系统字体，不引外部资源 */
  --f-display:"Songti SC","Noto Serif CJK SC","Source Han Serif SC",Georgia,serif;
  --f-body:-apple-system,BlinkMacSystemFont,"PingFang SC","HarmonyOS Sans SC","Noto Sans SC","Segoe UI",Roboto,sans-serif;
  /* 字号 / 行高 */
  --fs-xs:12px; --fs-sm:14px; --fs-base:16px; --fs-lg:18px; --fs-xl:22px; --fs-2xl:28px; --fs-display:34px;
  --lh-tight:1.2; --lh-snug:1.35; --lh-normal:1.5; --lh-body:1.65;
  /* 间距（4 基准） */
  --s-1:4px; --s-2:8px; --s-3:12px; --s-4:16px; --s-5:20px; --s-6:24px; --s-7:32px; --s-8:40px;
  /* 圆角 */
  --r-sm:8px; --r-md:12px; --r-lg:16px; --r-xl:24px; --r-pill:999px;
  /* 阴影（暖色低透明） */
  --sh-1:0 1px 2px rgba(43,37,33,.06),0 8px 24px rgba(43,37,33,.07);
  --sh-2:0 16px 40px rgba(43,37,33,.14);
  /* 动效 */
  --d-fast:160ms; --d-base:240ms; --d-slow:360ms; --ease:cubic-bezier(.2,.8,.2,1);
}
```

**字号用法**：display 34/1.2（分享卡标题，serif）· 2xl 28/1.25（屏标题，serif）· xl 22/1.35（生成中文案）· lg 18/1.5 · base 16/1.65 · sm 14/1.55 · xs 12/1.5。字重只用 400 / 600。

**按钮**（高 48，pill，命中区 ≥44×44）：

```css
.btn{height:48px;padding:0 var(--s-6);border-radius:var(--r-pill);font:600 16px/1 var(--f-body);
  display:inline-flex;align-items:center;justify-content:center;gap:var(--s-2);border:0;cursor:pointer;
  transition:background var(--d-fast) var(--ease),transform var(--d-fast) var(--ease),box-shadow var(--d-fast) var(--ease)}
.btn--primary{background:var(--c-accent-strong);color:var(--c-on-accent)}
.btn--primary:hover{background:var(--c-accent-hover)}            /* 仅 @media (hover:hover) */
.btn--primary:active{transform:translateY(1px);background:var(--c-accent-hover)}
.btn--secondary{background:var(--c-surface);color:var(--c-ink);border:1px solid var(--c-line)}
.btn--secondary:hover{background:var(--c-surface-alt)}
.btn--ghost{background:none;color:var(--c-accent-strong);height:44px;padding:0 var(--s-3)}
.btn--ghost:hover{text-decoration:underline;text-underline-offset:3px}
.btn[disabled],.btn[aria-disabled=true]{opacity:.4;cursor:not-allowed;pointer-events:none}
.btn[aria-busy=true]{pointer-events:none}                        /* 内嵌 16px 旋转圆环 + 原文案 */
:where(a,button,[tabindex]):focus-visible{outline:2px solid var(--c-accent-strong);outline-offset:2px;border-radius:var(--r-sm)}
```

## 3. 屏与布局（5 屏，单页内切换，设计基准 390px）

### 3.0 全局壳（所有屏共用）
- 内容列 `max-width:430px;margin:0 auto;padding:0 20px`；桌面 ≥900px 时页面底色铺 `--c-bg` + 两侧微光，内容仍为单列卡片，不做双栏。
- 顶栏 56px：左字标 `AiRomance`（serif，字距 .08em，14px）；右侧步骤点 `1 需求 · 2 生成 · 3 方案`：当前实心 accent，已完成 ink-2，未到 line 色。仅生成中 / 结果 / 分享卡显示「← 返回」。
- 微光底纹（全站复用，置于内容下）：`background:radial-gradient(60% 40% at 50% 0%, rgba(199,154,75,.18), transparent 70%)`。
- 底部操作条 sticky：`padding-bottom:max(16px, env(safe-area-inset-bottom))`，底色 `linear-gradient(transparent, var(--c-bg) 24%)`。

### 3.1 首页 · 场景入口
- 结构自上而下：品牌区 → 2×2 场景卡 → 快捷条 → 隐私小字。
- 品牌区：标题「让今天，浪漫一点。」serif 28px；副标题 sm 灰「说出你想要的，AI 帮你排成一份能照做的方案」；上方 48px 光晕装饰（无插画）。
- 场景卡（2 列，gap 12，高 ≥132，白底、`--r-lg`、1px line、内边距 16）：线描图标 24px（场景色描边）→ 标题 16/600 → 示例 12px 灰 → 右上「↗」。四张：
  - 情侣日常 · 纪念日（日历，`--c-scene-daily`）｜「今晚，给 TA 一个小惊喜」
  - 追求 · 表白（信封，`--c-scene-crush`）｜「想说的话，怎么开口」
  - 节日营销（星芒，`--c-scene-festival`）｜「七夕 / 圣诞 / 520 不撞款」
  - 送礼（礼盒，`--c-scene-gift`）｜「不知道送什么，先定预算」
- 快捷条：整宽浅底卡「今天下午就想要个惊喜 →」→ 预选「情侣日常 + 今天 + 预算 200–500」直达 3.2。
- 隐私小字 xs `--c-ink-3` 居中：「信息只用于本次生成，不上传、不留存」。
- 状态：hover（仅 hover 设备）卡片 `translateY(-2px)+--sh-1`；active 下压 1px；**loading** 2×2 灰块骨架（1.2s shimmer）；**错误** 整块换「场景没加载出来」+「重试」次按钮；无空态。

### 3.2 需求填写（6 组字段，点选为主，60 秒内可填完）
- 单页不拆步：标题「说说你的想法」+ 场景回显 chip（「情侣日常 · 纪念日　更换」）→ 6 组字段 → 底部 sticky 主按钮「帮我生成方案」。
- 字段组：组标题 14/600（必填加 accent 小点 `*`）；选项一律 chip（pill、白底、1px line、高 40、左右 14）；选中 = `--c-accent-soft` 底 + `--c-accent-strong` 字 + 1px 同色内描边；单选组可横滑，多选组自动换行。
  1. 场景类型（带入首页选择，可改；细分 5 选 1）：情侣日常 / 纪念日 / 追求 · 表白 / 节日营销 / 送礼
  2. 给谁 + 关系：称呼 input（选填，placeholder「例：交往 3 年的女友」）+ 关系 chips：伴侣 / 心动的人 / 家人朋友 / 客户同事
  3. 时间与可投入时长：日期 chips（今天 / 本周内 / 指定日期 → 出 `input[type=date]`）+ 时长 chips（1 小时 / 3 小时 / 6 小时 / 全天）
  4. 预算（4 选 1）：≤200 / 200–500 / 500–1500 / 1500+　（硬约束，结果不得越界）
  5. 对方的喜好与禁忌：预设标签多选（花 / 美食 / 电影 / 户外 / 手作 / 安静 / 社恐 / 不拍照）+ 一句话 textarea 2 行（选填，maxlength 100，右下计数）
  6. 想传达的核心心意（5 选 1）：被记得 / 被惊喜 / 被宠爱 / 被理解 / 想和好
- 底部辅助：ghost 链接「用示例试试」→ 一键填满当前场景的示例值并高亮已选项。
- **状态**：focus 字段底边 2px accent + 柔光；**错误**（提交时必填缺失）该组外框 `--c-error` + 组下 12px 红字 + 滚动并聚焦第一个错项，用户改动即消；**disabled** 必填未齐时主按钮 `opacity:.4`（不隐藏、不藏理由）；**loading** 提交后按钮内旋转圆环 +「正在生成…」并跳 3.3；返回上一步不丢已填内容；界面不得出现「已保存」。

### 3.3 生成中
- 居中列：呼吸光晕 120px（radial-gradient 金→赭，2.4s ease-in-out，缩放 1↔1.08、透明度 .7↔1）→ 主文案 serif 22「正在把心意排成步骤」→ 3 条进度清单。
- 进度清单逐条 600ms 打勾（内联 check SVG 16px，`--c-success`）：「读懂你们的关系」「排好时间线」「算清预算与备选」。
- 主文案每 800ms 轮换：正在把心意排成步骤 → 正在挑选合适的时机 → 正在核对预算与备选。规则模拟约 1.6–2.4s（≤3s）自动进 3.4。
- **超时**：>5s 副文案换「再多等一会儿，马上就好」+ ghost「取消」回 3.2（保留已填）。
- **错误态**：光晕转 `--c-accent-soft`；标题「这次没排好」；说明「别担心，你填的内容都还在」；主按钮「再试一次」+ ghost「返回修改」。
- **reduced-motion**：关闭呼吸与轮换，静态光晕保留，打勾与文案照常。

### 3.4 方案结果（首屏内必须看到：标题 + 一句话心意 + 第一个时间点）
- 顶部：场景色点 + 场景标签 12px + 返回；标题 serif 28（例「她说过的那家日料，今晚 7 点」）；一句话心意 16px `--c-ink-2`（≤40 字，≤2 行）。
- 预算对比条：`总花费 ¥x / 预算 ¥y`（12px）+ 6px 圆角细条（底 `--c-surface-alt`，填充 `--c-accent`）；超支（不应出现）填充转 `--c-error` 并加 12px 红字「已超出预算 · 重新生成」。
- 时间线 3–5 步：左 16px 竖线 1px line + 节点圆点 8px accent；每步白卡（`--r-lg`、`--sh-1`、内边距 16、间距 12）：时间 12px 灰 → 标题 16/600 → 说明 14px `--c-ink-2` ≤2 行 → 元信息 12px 灰（花多久 · 约 ¥xx）→ 动作小标签（订 / 买 / 说 / 走，`--c-accent-soft` 底 pill）。入场 240ms stagger 60ms，`translateY(8px)+fade`。
- 地点 / 礼物卡（方案含时）：类型 + 区域 + 人均 + 「建议提前预约」；不出现具体店名或库存。
- 台词卡：左 2px accent 竖线 + 18px `--c-ink`「可以直接说」；下方 12px 灰「TA 这样回 → 你可以这样接」。
- 「如果和计划不一样」Plan B 折叠区：默认收起；展开 1–2 条，每条 = 触发条件 chip（下雨 / 没位 / 加班 / 不想出门）+ 一句话替代做法。
- 顶部轻量微调 chip 行（横向可滑）：`换个风格 / 调预算 / 换时间 / 重新生成` → 点一次原地出新版本（按钮转 loading，不弹确认框）。
- 底部 sticky：主「复制方案文本」+ 次「做成分享卡」（可选 P1，未做则不显示）；其下 12px `--c-ink-3` 免责声明「地点与价格为建议，下单前请确认」。
- **状态**：空（某步字段缺失）该卡显示「这一步暂时没有合适的建议」+ 小号「重试」；错误同 3.3；刷新后无数据回 3.1。

### 3.5 分享卡（可选 P1：若本轮不做，降级为「复制方案文本」+ toast）
- 竖版卡 `width:100%;aspect-ratio:3/4`（设计基准 375×500）：`--c-bg` 纸底 + 顶部微光 + 1px line 内框（内缩 12px）。内容自上而下：小字「AiRomance · 为你写的一份心意」→ 标题 serif 34 → 3 条精简步骤（时间 + 标题）→ 一句台词 → 落款「—— 写给小满 · 2026.12.24」+ 右下星芒线描水印。
- 隐私默认：只露步骤与时间；底部开关「显示预算与细节」默认关，开启才出现预算 / 金额。
- 操作：主「保存为图片」；次「复制文字版」；ghost「返回方案」。
- **状态**：生成图期间卡区骨架（灰块 + 1.2s shimmer）；保存失败 → toast「保存失败，已复制文字版」；复制成功 → toast「已复制」；hover 不倾斜不放大。

## 4. 层级与交互通则
- 层级靠「字号 + 字色 + 留白」，不靠边框堆叠；一屏至多 1 个实心主按钮。serif 仅用于品牌语、屏标题、方案标题、分享卡标题、台词。
- Toast：底部居中、`--c-ink` 底、`--c-on-accent` 字、`--r-pill`、2.4s 自动消失；不打断操作。
- 触控：所有可点元素命中区 ≥44×44；hover 只在 `@media (hover:hover)` 内生效。
- 动效：只用 `--d-fast / --d-base / --d-slow` 与 `--ease`；`prefers-reduced-motion: reduce` 下过渡 ≤1ms，呼吸 / shimmer 停用。

## 5. 图形元素（零外部素材）
- **线描图标**（内联 SVG，24×24、`fill:none`、`stroke:currentColor`、`stroke-width:1.5`、`stroke-linecap:round`）：日历、信封、四角星芒、礼盒、烛光、时钟、定位针、钱包、对勾、右箭头、关闭 ✕ —— 共 11 个，手写 path，不引图标库。
- **品牌记号 · 四角星芒**：`M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z`（小尺寸实心当 logo，大尺寸线描当水印）。
- **CSS 渐变 / 纹理**（无需图片）：顶部微光 radial-gradient（见 3.0）；纸感点阵 `radial-gradient(rgba(43,37,33,.05) 1px, transparent 1px)` + `background-size:6px 6px`，仅铺在分享卡与大块留白。
- **Emoji**：仅允许 🎂 / 💌 / 🎁 / 🌙 作辅助，每屏 ≤2 处、字号不大于正文；禁止用 emoji 当图标按钮或 hero。
- **插画 / 肖像**：v0 不做；需要装饰时用「光晕 + 星芒 + 一条细线弧」。

## 6. 视觉验收清单
- [ ] 全站无粉红渐变、无堆叠爱心、无外部图片 / 字体 / 图标库请求。
- [ ] 正文（ink / ink-2 / ink-3 对 bg）与主按钮（on-accent 对 accent-strong）对比度 ≥4.5:1。
- [ ] 375px 宽无横向滚动；主按钮 48px 高、命中区 ≥44px。
- [ ] 5 屏的 hover、loading、空态、错误态均有实现且带文案（空态仅 3.4 存在，其余屏标注「无空态」）。
- [ ] `prefers-reduced-motion` 下无呼吸 / shimmer 动画。

## 7. 与相邻文档的衔接与待队长确认（不阻塞）
- **分享卡**：按上列 §3.5 作为 P1 可选项；若砍掉，结果页只留「复制方案文本」。
- **存储口径**：以技术方案为准（localStorage / sessionStorage）；视觉侧只要求不出现「已保存」文案，若有本地存储需提供「清除」入口。
- **结果页微调**：本方案按 UX 的「点一次即出新版」设计为 4 个 chip 按钮，不做抽屉。
