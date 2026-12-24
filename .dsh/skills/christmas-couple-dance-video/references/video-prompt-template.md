# {{TITLE}} · 视频生成参考包（prompt）

> 本文件由 `scripts/prepare_brief.py` 渲染自 `references/video-prompt-template.md` · 生成时间 {{GENERATED_AT}}
> 规格：{{ASPECT}} 竖屏（{{RESOLUTION}}）· {{FPS}}fps 时间线（定格 12fps 抽帧感）· 总长 {{DURATION_SEC}}s · 7 镜 · 赠礼方向 {{DIR_ZH}} · 成片 mp4 见 §10
> 参考图能力与平台口径见 `references/video-model-notes.md`（2026-12 调研）

## 1. 一句话需求

圣诞树下，{{G}}与{{R}}翩翩起舞 → 携手走到{{LOC}} → {{HANDOVER_ZH}} → {{R}}接过、惊喜、收尾。纸艺定格（pop-up book）风。

## 2. 参考图角色表

{{ROLE_TABLE}}
**读法（上传顺序 = 编号，先传对再谈一致）**
- 参考图只承担「像什么」，不承担「贴在哪」：照片只作角色参考（提取发型 / 发色 / 眼镜 / 服装主色），**不做换脸、不贴原图像素**。
- 编号固定：**参考图 1 = G 赠礼方**、**参考图 2 = R 收礼方**、**参考图 3 = 礼物存放处**、**参考图 4 = 礼物**。本次 {{DIR_ZH}}（G = {{G_ZH}}，R = {{R_ZH}}）。
- **按 1→4 顺序上传**，平台按上传序自动编号：可灵 `@Image1…@Image4`、即梦 / 万相 `图片1…图片4`；哪项没有照片（文字描述 / 默认描述）就不传该张，由提示词里的描述承担。
- 来源为「默认通用头像」或「文字描述」时：提示词写 `generic paper puppet, no real-person likeness`，**不做脸部大特写**，靠发型、服装色块与 1 个识别锚点认人。
- 礼物 / 存放处：有照片按照片，没有照片按文字；两者都有 → 以照片为准，描述只作补充。
**逐图用途句（可灵 4.0 必写：不写用途模型自己猜；无图的那项删掉该句）**
```text
可灵：@Image1 定义 G 的外观（发型 / 服装 / 配色），全程严格一致；@Image2 定义 R 的外观，全程严格一致；@Image3 定义礼物存放处的位置、容器与配色；@Image4 定义礼物的轮廓、配色与细节。即梦：<主体1>@图片1 是 G，<主体2>@图片2 是 R，场景与礼物参考 图片3、图片4。
```

## 3. 身份锚点与固定前缀（7 镜原样复制，一字不改）

| 角色 | 中文锚点 | English anchor |
| --- | --- | --- |
| G 赠礼方 | {{G_ANCHOR_ZH}} | {{G_ANCHOR_EN}} |
| R 收礼方 | {{R_ANCHOR_ZH}} | {{R_ANCHOR_EN}} |
**用法**：整段生成贴 §4 / §5 主提示词（已含锚点）；单镜头生成 = 下面固定前缀 + §7 该镜提示词（两段一起贴）。
```text
固定前缀 · 中文：纸艺定格动画，立体书舞台。G = {{G_ANCHOR_ZH}}。R = {{R_ANCHOR_ZH}}。
固定前缀 · English: Stop-motion papercraft, pop-up book stage. G = {{G_ANCHOR_EN}}. R = {{R_ANCHOR_EN}}.
```
- 前缀一字不改、7 镜复用同一串（换一种说法 = 换一个人）。
- 每个镜头只有这两名纸偶、各一人：不出现同款分身、双胞胎或第三人；同框时 {{G}}在画面左、{{R}}在右。
- 参考图模式（可灵 `@Image` / 即梦 `图片N`）：只写动作 + 运镜 + 风格句，**别把参考图里已有的发型、服装再描述一遍**（复述会引发漂移、动作幅度变小）。
- 首帧图生视频（Veo / Runway / Sora）：先用参考图合成该镜首帧（= 该镜提示词的静态版 + 「单帧静帧」，参考图 1–4 一起传给图片模型），视频提示词只贴「动作 + 运镜」。

## 4. 主提示词（中文 · 整段 / 多镜头时间线）

```text
纸艺定格动画，立体书（pop-up book）舞台：所有人物、圣诞树、礼物与场景都是印刷卡纸剪裁、折叠、层叠搭成的纸模型——{{STYLE_ZH}}。
场景：圣诞夜的纸艺立体书舞台——夜空正中偏上挂着一轮又大又圆的纸月亮，天空飘着小雪，地面积雪成堆；一棵挂满暖黄灯串的纸艺圣诞树（层叠松绿纸片 + 树顶星）；树下堆着 16 件大小不一的纸礼盒（礼物堆）；{{LOC}}；主色为纸白 / 松绿 / 夜色纸蓝，点缀圣诞红与暖金；暖主光自左前 45° 打来，右侧夜色纸蓝冷补光，阴影柔和带环境色。
人物：{{G}}与{{R}}，两名 3.5–4 头身纸偶（肩 / 肘 / 髋 / 膝是纸铆钉与折线关节；眉眼与嘴角是小纸片，表情从平静换到笑、再换到惊喜）。G 的锚点：{{G_ANCHOR_ZH}}；R 的锚点：{{R_ANCHOR_ZH}}。全片同一纸偶、同一套服装；每个镜头只有这两名纸偶各一人，不出现同款分身或第三人；同框时 G 在左、R 在右。
时间线（7 段首尾相接；S2 共舞为一镜到底）：
0.0–2.5s 圣诞树全景：灯串自下而上逐段亮起、纸雪缓落，{{G}}侧头看{{R}}并伸手邀请；
2.5–12.5s 树下共舞（10.0s 一镜到底，8 段大动作）：{{G}}牵起{{R}}的手，大摆臂大摇摆 → 双人转圈 360° → {{G}} 单人旋身 360° → {{R}} 单人旋身 360° → 大跳大跨步 → 大侧倾 → 大摆臂换手 → 收势；始终在同一支双人中景里，不切镜、不推特写；
12.5–15.0s 两人牵手走向{{LOC}}，到跟前停下；
15.0–17.5s {{G}}在{{LOC}}前蹲下，打开它并双手捧出{{GIFT}}；
17.5–19.8s {{G}}递出{{GIFT}}，{{R}}接过、低头看、抬头惊喜地笑；
19.8–21.0s 两人并肩看树顶星，{{R}}抱着{{GIFT}}，镜头拉回全景；
21.0–24.5s 庆祝收尾：{{GIFT}}从{{R}}手里飞起、落到画面正中心（放大 2.4× 悬停），上方居中浮现纸艺大字「圣诞快乐」，其正上方是字号小一号的同款纸艺字「{{RECEIVER_NAME}}」（同款、无白底）——字体与布景同风格：楷体笔锋 + 红纸字面 #B23A32 + 纸白厚边 #F6F0E6 + 深棕切边 #5A3E2B + 圣诞红剪纸投影，实心字面、轮廓清晰；无光晕、无羽化、无多层描边叠加；字周围点缀灯串 / 星星 / 雪花 / 冬青；纸屑与纸雪飘落，末尾定格。
镜头：{{ASPECT}} 竖屏，{{DURATION_SEC}} 秒 7 个镜头，每段只 1 个主运镜（缓慢推近 / 拉远 / 横移 / 跟拍）；共舞段一镜到底（中景，不切镜、不推近特写）；镜头平稳，纸片沿折线轻摆，灯串微闪，纸雪慢落。
声音：八音盒 + 铃铛 + 原声吉他（约 90 bpm，舞步落在拍点上）；无对白、无旁白、无字幕（S7 例外：画面内仅保留接收者名字「{{RECEIVER_NAME}}」与纸艺大字「圣诞快乐」）。
一致性：每段都带同一句风格定型句「{{STYLE_ZH}}」；角色锚点、{{GIFT}}、{{LOC}} 在 7 个镜头里前后一模一样。
```

## 5. Master prompt (English · full piece / multi-shot timeline)

```text
Stop-motion papercraft film, pop-up book diorama stage: every figure, tree, gift and prop is printed matte cardstock, cut, folded and layered — {{STYLE_EN}}.
Scene: a papercraft pop-up stage on a Christmas night — a big round paper moon high in the centre of the night sky, light snow falling, thick paper snow drifts on the ground; one paper Christmas tree (layered pine-green leaves, glowing string lights, star topper); a pile of 16 paper gift boxes of mixed sizes under the tree; {{LOC_EN}}; palette of paper white, pine green and night-paper blue with Christmas red and warm gold accents; warm key light from front-left 45°, cool night-blue fill from the right, soft coloured shadows.
Characters: {{G_EN}} and {{R_EN}} — two 3.5–4 head-tall paper puppets with brad-and-crease joints and cut-paper brows and mouths (calm, then a smile, then surprise). Anchor for G: {{G_ANCHOR_EN}}. Anchor for R: {{R_ANCHOR_EN}}. Same two puppets and outfits throughout; every shot shows only these two puppets, one each, with no duplicate or twin figure and no third character; when framed together G stays on the left, R on the right.
Timeline (7 segments, butt together; the dance is one continuous take):
0.0–2.5s wide shot of the tree: string lights glow upward in sections, paper snow drifts, {{G_EN}} turns to {{R_EN}} and offers an inviting hand;
2.5–12.5s dance under the tree (10.0s, one continuous medium two-shot, 8 big moves): {{G_EN}} takes {{R_EN}}'s hand — big arm swings and sways, a full 360° pair spin, a 360° solo turn by {{G_EN}}, a 360° solo turn by {{R_EN}}, a big hop with a long stride, a deep side lean, another big arm swing with a hand change, then a closing pose; stay on the same medium two-shot, no cuts, no push-in close-up;
12.5–15.0s hand in hand they walk to {{LOC_EN}} and stop in front of it;
15.0–17.5s {{G_EN}} crouches in front of {{LOC_EN}}, opens it and lifts out {{GIFT_EN}} with both hands;
17.5–19.8s {{G_EN}} offers {{GIFT_EN}}; {{R_EN}} takes it, looks down at it, then looks up with a delighted smile;
19.8–21.0s the two stand side by side gazing at the star topper, {{R_EN}} holding {{GIFT_EN}}, as the camera pulls back to the wide shot;
21.0–24.5s celebration ending: {{GIFT_EN}} lifts out of {{R_EN}}'s hands and flies to the centre of the screen, enlarged about 2.4× and hovering; above it, centred, the four Chinese characters 「圣诞快乐」 appear as big papercraft lettering, and directly above the title sits the smaller same-style papercut name 「{{RECEIVER_NAME}}」 (identical style, no white backing plate); the lettering matches the papercraft set — brush-style Kaiti strokes, red paper face #B23A32 with a thick paper-white edge #F6F0E6, a deep-brown cut edge #5A3E2B and a Christmas-red papercut drop shadow, solid fill with crisp outlines; no glow, no feathering, no stacked multi-layer outlines; decorated with string lights, small stars, snowflakes and holly; paper confetti and paper snow drift down; the final moment holds still.
Camera: {{ASPECT}} vertical, {{DURATION_SEC}} seconds, 7 shots, one camera move per shot (slow push-in, pull-out, sideways track or follow); the dance is one continuous medium two-shot — no cuts, no close-up; steady camera, paper pieces sway on their hinges, string lights twinkle softly, paper snow drifts down.
Audio: music box, sleigh bells and acoustic guitar, about 90 bpm, dance steps on the beat; no dialogue, no voice-over, no subtitles — except the paper-cut name 「{{RECEIVER_NAME}}」 and title 「圣诞快乐」 inside the S7 shot.
Consistency: append the style sentence ({{STYLE_EN}}) to every shot prompt; keep the character anchors, {{GIFT_EN}} and {{LOC_EN}} identical across all 7 shots; hold each paper pose for 2 frames (12 fps stop-motion feel) inside a {{FPS}} fps timeline.
```

## 6. 分镜表（7 镜 / {{DURATION_SEC}}s）

| 镜号 | 时间码 | 景别 / 机位 | 画面内容 | 镜头运动 |
| --- | --- | --- | --- | --- |
| S1 | 0.0–2.5s | 全景 / 低机位（仰 5°）| 夜空大月亮居中、小雪飘落、地面积雪、树下 16 件礼物堆入镜；灯串自下而上逐段亮起，纸雪缓落；{{G}}与{{R}}并肩站定，{{G}}侧头看{{R}}，伸手做「请」的邀请手势 | 缓慢推近（+3% → +8%），前后景纸雪层轻微视差 |
| S2 | 2.5–12.5s | 双人中景 / 平视（一镜到底，不切）| {{G}}牵起{{R}}的手：大摆臂+大摇摆 → 双人转圈 360° → {{G}} 单人旋身 360° → {{R}} 单人旋身 360° → 大跳+大跨步 → 大侧倾 → 大摆臂换手 → 收势（8 段大动作） | 弧线环绕向右约 20°，随舞步轻移（不推特写） |
| S3 | 12.5–15.0s | 中景 · 侧向跟拍 / 与腰同高 | {{G}}与{{R}}牵手走向{{LOC}}（{{G}}在前半步轻拉），经过树下 16 件礼物堆与纸雪小径；到存放处前停下 | 同向平移跟拍，到点减速停稳 |
| S4 | 15.0–17.5s | 中近景 → 礼物特写 | {{G}}松开手，在{{LOC}}前蹲下，打开它，双手捧出{{GIFT}}；{{R}}在旁微微前倾、双手合拢期待 | 跟手向下摇，落到{{GIFT}}微距特写 |
| S5 | 17.5–19.8s | 双人中近景 → 半身推近 | {{G}}双手递出{{GIFT}}（细纸屑、折纸星片飘落）；{{R}}双手接过、低头看一眼再抬头惊喜；两人相视 | 缓慢推近到{{R}}胸口以上，再微回拉到双人 |
| S6 | 19.8–21.0s | 全景 / 正面低机位 | 两人并肩，{{R}}抱着{{GIFT}}抬头看树顶星；身后是树下礼物堆与存放处，夜空大月亮居中；灯串微亮、纸雪慢落 | 缓慢拉远，露出立体书舞台边框 |
| S7 | 21.0–24.5s | 中景推近 · 庆祝收尾 | {{GIFT}}从{{R}}手里飞起 → 画面正中心（放大 2.4×、悬停）；上方居中浮现纸艺大字「圣诞快乐」，其正上方是字号小一号的同款纸艺字「{{RECEIVER_NAME}}」（同款、无白底；楷体笔锋 + 红纸字面 #B23A32 + 纸白厚边 #F6F0E6 + 深棕切边 #5A3E2B + 圣诞红剪纸投影，轮廓清晰；无光晕 / 羽化 / 多层描边叠加）；纸屑与纸雪飘落；末尾定格 | 缓慢推近到中景（22.2 后轻推），末尾定格 |

> 时间码以 `references/storyboard.md` 为准：改分镜先改那份，再同步本模板与 `scripts/prepare_brief.py` 的 SHOTS；上表保留 storyboard 的调度细节，§4–§7 提示词已把数字化运镜（仰 5°、+3%→+8%、约 20°）换成模型可执行写法，并收敛为每镜 1 个主运镜；时间码按 24.5s 时间线（docs/34 第 4 轮：7 镜；S2 共舞 10.0s 一镜到底；S7 21.0–24.5 庆祝收尾——礼盒飞至画面正中 + 上方「圣诞快乐」纸艺大字）。

## 7. 逐镜头提示词（中 / 英）

> 用法：先上传该镜用得上的参考图（1–4 中实际有图的）→ 贴 §3 固定前缀 → 贴该镜提示词。每条已内置：风格句、1 个主运镜、末尾「无对白 / 无字幕 / 无背景音乐」。逐镜片段按平台时长档出（S2 共舞 10.0s 一镜到底：10s+ 档一镜出，8s 档拆两段拼，4–5s 档需多段拼；S7 3.5s 用 4–5s 档），其余剪辑时裁到分镜时长；**S7 例外：画面文字只有接收者名字「{{RECEIVER_NAME}}」（`--receiver-name`，默认「亲爱的」）与「圣诞快乐」纸艺大字，不加「无字幕」；平台文字渲染不稳时先出画面、剪辑里叠同款纸艺字**；平台偏好短词（可灵 50–100 词）时，可删去 `(the man, giver, reference 1)` 这类括注与风格句里的修饰词，只留主体 + 动作 + 运镜。
### S1 · 0.0–2.5s · 圣诞树全景
**中文**
```text
[S1 · 全景 / 低机位仰拍] 纸艺立体书圣诞夜：一轮又大又圆的纸月亮挂在夜空正中偏上，小雪从天空飘落，地面积雪成堆；层叠松绿纸片搭成的圣诞树占画面右 1/3，折线灯串自下而上逐段亮起，树顶星发出暖金光；树下堆着 16 件大小不一的纸礼盒；{{G}}与{{R}}并肩站在树前（约树高 1/4），{{G}}侧头看{{R}}，伸手做出「请」的邀请手势；左后景放着{{LOC}}。镜头缓慢推近，前后景纸雪层轻微视差。风格：{{STYLE_ZH}}。无对白、无字幕、无背景音乐。
```
**English**
```text
[S1 · wide shot, low angle] Papercraft pop-up stage on a Christmas night: a big round paper moon high in the centre of the night sky, light snow falling, thick paper snow drifts on the ground; one layered pine-green paper Christmas tree fills the right third, folded string lights glow upward in sections, the star topper shines warm gold; 16 paper gift boxes of mixed sizes are piled under the tree; {{G_EN}} and {{R_EN}} stand side by side in front of the tree (about a quarter of its height), {{G_EN}} turns to {{R_EN}} and offers an inviting hand; {{LOC_EN}} sits in the left background. Slow push-in, gentle parallax between the snow layers and the tree. Style — {{STYLE_EN}}. No dialogue, no subtitles, no background music.
```
### S2 · 2.5–12.5s · 树下共舞 · 一镜到底
**中文**
```text
[S2 · 双人中景 / 平视 · 一镜到底] {{G}}牵起{{R}}的手，两人在同一支双人中景里连续跳完 8 段大动作：大摆臂大摇摆 → 双人转圈 360° → {{G}} 单人旋身 360° → {{R}} 单人旋身 360° → 大跳大跨步 → 大侧倾 → 大摆臂换手 → 收势；衣角与发丝纸片随舞步大幅扬起，暖黄灯光在纸面上微微晃动。镜头从中景缓慢弧线环绕向右，始终停在双人中景——不切镜、不推近、不出特写。风格：{{STYLE_ZH}}。无对白、无字幕、无背景音乐。
```
**English**
```text
[S2 · medium two-shot, eye level, one continuous take] {{G_EN}} takes {{R_EN}}'s hand and they dance eight big moves in one unbroken medium shot: big arm swings and sways, a full 360° pair spin, a 360° solo turn by {{G_EN}}, a 360° solo turn by {{R_EN}}, a big hop with a long stride, a deep side lean, another big arm swing with a hand change, then a closing pose; coat hems and hair tips lift with each move, warm string-light glow sways across the paper. The camera arcs slowly to the right while staying on the medium two-shot — no cuts, no push-in, no close-up. Style — {{STYLE_EN}}. No dialogue, no subtitles, no background music.
```
### S3 · 12.5–15.0s · 携手走向礼物存放处
**中文**
```text
[S3 · 中景 · 侧向跟拍] {{G}}与{{R}}手牵手走向{{LOC}}（{{G}}在前半步轻轻带路），经过树下 16 件礼物堆与纸雪小径，在{{LOC}}前停下；镜头侧向平移跟拍，到点减速停稳。风格：{{STYLE_ZH}}。无对白、无字幕、无背景音乐。
```
**English**
```text
[S3 · medium tracking shot, side view] {{G_EN}} and {{R_EN}} walk hand in hand toward {{LOC_EN}} ({{G_EN}} half a step ahead, gently leading), past the pile of 16 gifts under the tree and along the paper-snow path, stopping in front of it. Sideways tracking shot that eases to a stop. Style — {{STYLE_EN}}. No dialogue, no subtitles, no background music.
```
### S4 · 15.0–17.5s · 取出礼物
**中文**
```text
[S4 · 中近景 → 礼物微距] {{G}}松开手，在{{LOC}}前蹲下，打开它，双手捧出{{GIFT}}（整件取出，不展示内部）；{{R}}在旁微微前倾、双手合拢期待。镜头跟着{{G}}的手向下摇，最后落在{{GIFT}}的微距特写，暖光落在礼物上。风格：{{STYLE_ZH}}。无对白、无字幕、无背景音乐。
```
**English**
```text
[S4 · medium close shot → macro on the gift] {{G_EN}} lets go, crouches in front of {{LOC_EN}}, opens it and lifts out {{GIFT_EN}} with both hands (the whole item, nothing inside shown); {{R_EN}} leans in a little, hands clasped in anticipation. The camera tilts down with {{G_EN}}'s hands and settles on a macro close-up of {{GIFT_EN}} with warm light on it. Style — {{STYLE_EN}}. No dialogue, no subtitles, no background music.
```
### S5 · 17.5–19.8s · 递出礼物 · 惊喜反应
**中文**
```text
[S5 · 双人中近景 → 半身推近] {{G}}双手把{{GIFT}}递给{{R}}，身体略前倾，细纸屑与折纸星片从上方飘落；{{R}}双手接过，低头看一眼礼物，再抬头露出惊喜的笑（眉眼与嘴角的纸片弯起来，身体轻轻一跳），两人相视。镜头缓慢推近到{{R}}胸口以上，再微回拉到双人。风格：{{STYLE_ZH}}。无对白、无字幕、无背景音乐。
```
**English**
```text
[S5 · two-shot medium close → chest-up push-in] {{G_EN}} offers {{GIFT_EN}} to {{R_EN}} with both hands (leaning slightly forward, tiny paper confetti and folded paper stars drifting down); {{R_EN}} takes it with both hands, glances down at it, then looks up with a surprised, delighted smile (paper brow and mouth pieces curved up, a small light bounce); their eyes meet. Slow push-in to {{R_EN}} chest-up, then a slight pull-back to the two of them. Style — {{STYLE_EN}}. No dialogue, no subtitles, no background music.
```
### S6 · 19.8–21.0s · 并肩看树顶星
**中文**
```text
[S6 · 全景 / 正面低机位] 正面低机位全景：{{G}}与{{R}}并肩站立（{{G}}的手轻轻搭在{{R}}肩后），{{R}}抱着{{GIFT}}抬头看树顶星；身后是树下 16 件礼物堆与礼物存放处，夜空正中挂着一轮大纸月亮；灯串依次微微亮起，纸雪慢落；立体书舞台的纸边框轻轻亮起，画面随即转入庆祝收尾。镜头缓慢拉远。风格：{{STYLE_ZH}}。无对白、无字幕、无背景音乐。
```
**English**
```text
[S6 · wide shot, front low angle] Front low-angle wide shot: {{G_EN}} and {{R_EN}} stand side by side ({{G_EN}}'s hand resting lightly behind {{R_EN}}'s shoulder), {{R_EN}} holding {{GIFT_EN}} and looking up at the star topper; behind them the pile of 16 gifts and the gift spot, with the big paper moon centred in the night sky; string lights glow softly in sequence, paper snow falls slowly; the pop-up book stage border softens into the following celebration. Slow pull-out. Style — {{STYLE_EN}}. No dialogue, no subtitles, no background music.
```
### S7 · 21.0–24.5s · 庆祝收尾 · 礼盒飞中心 + 名字「{{RECEIVER_NAME}}」+ 「圣诞快乐」
**中文**
```text
[S7 · 中景推近 · 庆祝收尾] 纸艺立体书圣诞夜：{{GIFT}}从{{R}}手里飞起，飞到画面正中心、放大悬停（约占画面中部 1/3）；画面上方居中浮现四个纸艺大字「圣诞快乐」，其正上方是字号小一号的同款纸艺字「{{RECEIVER_NAME}}」（同款纸艺字、无白底）；字是清晰版纸艺字——楷体笔锋、红纸字面 #B23A32 + 纸白厚边 #F6F0E6 + 深棕切边 #5A3E2B + 圣诞红剪纸投影，实心字面、轮廓清晰；无光晕、无羽化、无多层描边叠加；字周围点缀灯串、小星星、雪花与冬青。纸屑与纸雪从上方飘落，灯串微亮；末尾画面定格。镜头缓慢推近到中景（不切镜、不出人脸特写）。风格：{{STYLE_ZH}}。无对白、无背景音乐；画面文字只有「{{RECEIVER_NAME}}」与「圣诞快乐」，不要其他字幕或水印。
```
**English**
```text
[S7 · medium push-in · celebration ending] Papercraft pop-up stage on a Christmas night: {{GIFT_EN}} lifts out of {{R_EN}}'s hands and flies to the centre of the screen, enlarged about 2.4× and hovering (about a third of the frame); above it, centred, the four Chinese characters 「圣诞快乐」 appear as big papercraft lettering, and directly above the title sits the smaller same-style papercut name 「{{RECEIVER_NAME}}」 (same papercut style, no white backing plate); the lettering is a crisp papercraft cut-out with brush-style Kaiti strokes — red paper face #B23A32 with a thick paper-white edge #F6F0E6, a deep-brown cut edge #5A3E2B and a Christmas-red papercut drop shadow, solid fill with crisp outlines; no glow, no feathering, no stacked multi-layer outlines; decorated with string lights, small stars, snowflakes and holly. Paper confetti and paper snow drift down, string lights glow softly; the final moment holds still. The camera pushes in slowly to a medium shot (no cuts, no face close-up). Style — {{STYLE_EN}}. No dialogue, no background music; the only on-screen text is 「{{RECEIVER_NAME}}」 and 「圣诞快乐」 — no other subtitles or watermarks.
```

## 8. 负向提示词（按平台取用，别整段照搬到不支持负向的模型）
**极简版 · 中文（可灵 4.0 / 即梦 / Sora：写进主提示词末尾，或独立负向字段）**
```text
保持无字幕、无背景音乐、无水印；画面里只有两名纸偶，不出现同款分身。
```
**Minimal · English**
```text
No subtitles, no background music, no watermark, no on-screen text; only the two paper puppets, no duplicate figures.
```
**完整版（只在有独立负向字段时用：Veo negativePrompt / Pika / 万相；只填名词，不写句子。中文同义可写：字幕、水印、文字、logo、背景音乐、多余人物、同款分身、多余手指、手部变形、纸片穿模、塑料反光、金属高光、写实真人脸、荧光色、画面闪烁、快速甩镜）**
```text
subtitles, watermark, text, logo, background music, extra people, duplicate character, twin figure, extra fingers, deformed hands, clipping paper layers, plastic gloss, metallic sheen, photorealistic human face, neon colors, flicker, fast whip pan
```
- 可灵 4.0 官方口径：否定句会增加错误率，真正必要的只有「无字幕」「无背景音乐」；Runway Gen-4 不支持负向 → 改用正面约束 `matte cardstock paper puppets, exactly two puppets in frame, smooth locked camera, cut-paper hands with five paper fingers`；Veo 3.1 有 `negativePrompt` 字段，但参考图（referenceImages）模式会 400 拒绝 → 该模式删掉负向、只留正面约束。

## 9. 平台速配（口径 2026-12；来源与细节见 `references/video-model-notes.md`）

| 平台（版本） | 单次时长 / 画幅 | 参考图能力 | 本包建议用法 |
| --- | --- | --- | --- |
| 可灵 Kling 4.0 | 3–30s（默认 10s），**可整段 24.5s**，支持 9:16 | Omni Reference 最多 10 图 / 15 素材，按上传序 `@Image1…`，需逐条写用途 | 主提示词整段生成（保留时间码，选 25s 档，生成后裁到 24.5s）；微调走 §7 |
| 即梦 Seedance 2.0 | 4–15s（**24.5s 超上限**），最多 9 图 | `图片1…N`；主体标签唯一（`<主体1>@图片1`）；精确时间码不稳 | 拆两段（S1–S2 12.5s、S3–S7 12.0s）或逐镜；时间码改「镜头 1…镜头 7」不写秒 |
| Veo 3.1 | 8s（带参考图必须 8s） | referenceImages 最多 3 张、建议同一主体；此模式不支持负向 | 先用参考图合成 7 张首帧，再逐镜 8s 图生视频（S2 的 10.0s 用 8s + 续 2s 或拆两段；S7 用 4s 档裁到 3.5s；其余裁到 1.2–2.5s） |
| Runway Gen-4 | 5s / 10s | References 最多 3 张；无负向字段 | 逐镜（S2 用 10s 档，其余 5s 档）+ 正面约束 |
| Sora 2 | 4 / 8 / 12 / 16 / 20s | Characters 需参考视频，每次 ≤2 角色；可传首帧图 | 24.5s 超 20s 档 → 拆两段（同 Seedance）或逐镜；G / R 两角色卡上限 |
| Vidu | 参考生视频约 4s | 多图参考最多 7 张 | 逐镜 4s 片段（S2 的 10.0s 需三段拼；S7 3.5s 一镜内） |

> 万相 3.0 / 海螺 H3 / PixVerse 等差异见 notes。通用铁律：一镜一个主动作 + 一个主运镜；身份前缀逐字复用；能图生视频就不纯文生。

## 10. 成片（mp4）执行卡（Q2=B：SKILL 必交 mp4）
- 交付规格与验收：1080×1920 · 24fps · 24.5s（24.0–25.0s 可接受）· H.264 + AAC；7 节点齐全（树 → 共舞 → 走到存放处 → 取出礼物 → 赠予与反应 → 并肩看树顶星 → 庆祝收尾），角色锚点与礼物 7 镜一致，S7「{{RECEIVER_NAME}}」位于「圣诞快乐」正上方（字号更小、同款纸艺字、无白底），字效为清晰版（楷体笔锋 + 红纸字面 #B23A32 + 纸白厚边 #F6F0E6 + 深棕切边 #5A3E2B + 圣诞红剪纸投影，无光晕 / 羽化 / 多层描边叠加），无字幕（S7 仅该名字与「圣诞快乐」纸艺大字）/ 水印 / 平台 logo / 分身 / 多指。
- 剪辑裁切表：逐镜片段按平台时长档出（S2 共舞 10.0s 一镜到底；只有 4–5s 档的平台需多段拼），按此裁切并顺序 S1→S7：S1 2.5s｜S2 10.0s｜S3 2.5s｜S4 2.5s｜S5 2.3s｜S6 1.2s｜S7 3.5s（合计 24.5s）。
- 拼接命令（片段先统一转 1080×1920 / 24fps；list.txt 每行 `file 's1.mp4'`…）：`ffmpeg -f concat -safe 0 -i list.txt -i bgm.wav -c:v libx264 -pix_fmt yuv420p -r 24 -c:a aac -shortest -t 24.5 -movflags +faststart out/christmas-couple.mp4`
- 音频与重抽（分路线 BGM 可选）：**路线 C 本地渲染**成片的 BGM = **Jingle Bells（欢快版）**（公版传统圣诞曲，F 大调 4/4 · ♩=192；八音盒 / 钟琴主旋律 + 钢片琴加倍 + 拨弦贝斯 + 雪橇铃 / 铃鼓；引子 2 小节 0–2.5s + 副歌 16 小节 2.5–22.5s + 22.5s 终止和弦；fadeIn 0.45s / fadeOut 1.5s；mean −18.0 dB / max −1.0 dB；AAC 48k stereo 192k，见 docs/43 第 8 轮）；**路线 A / B（视频模型）**沿用主提示词的声音描述——八音盒 + 铃铛 + 原声吉他（约 90bpm；逐镜已要求「无背景音乐」，成片可统一铺 BGM 或用模型原生音频）——两条路线的 BGM 可各选各的；某镜不合格只重抽该镜（固定同一参考图与同一 seed）。

## 11. 本次补全与默认项（交付时同步给用户）

{{ASSUMPTIONS}}

## 12. 交付清单（可直接引用）

{{USED_LINE}}
