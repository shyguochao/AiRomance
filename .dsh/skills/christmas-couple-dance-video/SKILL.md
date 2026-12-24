---
name: christmas-couple-dance-video
description: >-
  圣诞情侣纸艺定格短片（pop-up book / papercraft 风格）：在圣诞树下，情侣翩翩起舞，携手走到礼物存放处，
  男生取出礼物递给女生（或女生递给男生）。输入：男女照片（可不给，缺省用默认通用头像）、礼物存放处照片或一句描述、
  礼物照片或一句描述、赠礼方向（默认男→女）、接收礼物者名字（--receiver-name，1–12 字，默认「亲爱的」，显示在 S7「圣诞快乐」上方）。输出：视频生成参考包 brief.json + prompt.md（7 镜分镜、身份锚点、中/英主提示词、
  逐镜头提示词、参考图角色表、负向提示词、平台速配、成片执行卡）+ **mp4 成片（必交：1080×1920 · 24fps · 24.5s）**——
  路线 A 视频模型整段 / B 逐镜+剪辑 / C 本地 papercraft 渲染。
  触发词：圣诞情侣视频、圣诞树下跳舞、圣诞礼物视频、情侣圣诞短片、纸艺圣诞视频、pop-up book 圣诞、christmas couple dance video、papercraft christmas、圣诞情侣 mp4。
license: MIT
metadata:
  author: AiRomance
  version: "0.2.0"
---

# 圣诞情侣纸艺短片 · christmas-couple-dance-video

一个收敛到单一场景的「视频生成 SKILL」：**圣诞树下，情侣翩翩起舞 → 携手走到礼物存放处 → 一方取出礼物递给另一方 → 惊喜收尾**（默认男生送女生，可选女生送男生），风格是 papercraft 的**纸艺立体书定格风**。

场景与风格基准：`references/storyboard.md`（7 镜 / 24.5s / 9:16）；输入与缺省：`references/inputs.md`；平台与选型：`references/video-model-notes.md`；验收：`references/qa-checklist.md`。
**Q2=B（`docs/19-用户拍板记录-PRD-v0.1.md`）：mp4 成片是必交项** —— 交付 = `brief.json` + `prompt.md` + `christmas-couple.mp4`。

**24.5s 版场景（`docs/34-christmas-scene-优化需求-第4轮.md`，新增 S7 庆祝收尾 21.0–24.5（3.5s），总 24.5s / 588 帧 / 7 镜）**：S7 礼物从 R 手里飞到屏幕正中心（21.0–22.2 放大 2.4×、悬停），22.0–24.5 画面上方出现纸艺大字「圣诞快乐」（红字金边 + 积雪 + 灯串 / 星 / 雪花 / 冬青），纸屑与纸雪飘落，24.1–24.5 定格；沿袭前几轮（`docs/27` / `docs/30` / `docs/32`）：月亮更大更居中、天空小雪、地面积雪、树下礼物堆 ≥16 件、树下敞口木收纳箱；共舞 10.0s 一镜到底（8 段大动作 + 3 次 360° 旋转，无特写）；S7「圣诞快乐」正上方显示接收礼物者名字（--receiver-name，默认「亲爱的」）。

## 1. 何时用 / 何时不用

**用**：
- 用户想要「圣诞礼物 / 圣诞情侣短片 / 圣诞树下跳舞」的 24.5 秒竖屏视频，并愿意提供（或拒绝提供）照片与文字描述。
- 用户想把现有照片（你俩 / 礼物 / 礼物放的地方）做成一条**能拿走的 mp4 成片**（Q2=B：默认必交 mp4，不再只是 prompt 包）。

**不用**：
- 不是圣诞 / 不是情侣 / 不要纸艺定格风 → 不套本 SKILL。
- 用户要真实换脸、要保证对方「感动落泪」这类绝对化效果、要上传 / 公开他人照片 → 拒绝并说明边界。
- 要做 App 功能或网页界面 → 回 AiRomance Demo 的实现，不在本 SKILL 范围。

## 2. 输入清单与缺省

| 输入 | CLI 参数 | 可选值 | 缺省（用户没给 / 用不了） |
| --- | --- | --- | --- |
| 男生照片 | `--man-photo PATH` | jpg / jpeg / png / webp，1 张 | `assets/avatars/default-man.svg` 默认通用头像 |
| 女生照片 | `--woman-photo PATH` | 同上 | `assets/avatars/default-woman.svg` 默认通用头像 |
| 人物补充描述 | `--man-desc` / `--woman-desc` | 一句话（发型 / 眼镜 / 外套颜色） | 无 → 用默认造型 |
| 礼物存放处 | `--place-photo PATH` / `--place-desc TEXT` | 照片 **或** 一句话（≤50 字） | 默认：「圣诞树下的礼物堆旁，一只敞口木箱里放着一个系红色丝带的礼盒」 |
| 礼物 | `--gift-photo PATH` / `--gift-desc TEXT` | 照片 **或** 一句话（≤30 字） | 默认：「一个系红色蝴蝶结的精致礼盒（不特写盒内物品）」 |
| 赠礼方向 | `--giver man\|woman` | man = 男→女，woman = 女→男 | 默认 `man`（男→女） |
| 接收礼物者名字 | `--receiver-name NAME` | 1–12 字（去首尾空白；不接受换行 / 控制字符） | 默认：「亲爱的」（显示在 S7「圣诞快乐」正上方；接收者 = 收礼方 R） |
| 输出目录 | `--out DIR` | 目录（不存在会创建） | `./christmas-video-brief` |

**硬规则**（`references/inputs.md` 的脚本版）：
1. **照片优先于描述**：同一项既有照片又有描述 → 以照片为准，描述只作补充，并在 `brief.json` 与 `prompt.md` 的「本次补全」里写明。
2. **无照片 → 用描述**；**都没有 → 用默认描述**；绝不会因为缺输入而报错或卡住。
3. 照片路径必须真实存在且是 jpg/jpeg/png/webp（非空文件）；不存在 / 格式不支持 → 脚本以中文报错退出（退出码 2），**不产出半成品**；`--receiver-name` 超过 12 字或含换行 / 控制字符 → 同样中文报错、退出码 2。
4. 不索要真实姓名、电话、住址（「接收礼物者名字」是可选的称呼 / 昵称，可留空用默认「亲爱的」）；照片只当「角色长相参考」，**不换脸、不贴原图像素**。
5. 人物用默认头像或只给文字描述时，提示词写 `generic paper puppet, no real-person likeness`，**不做脸部大特写**。

## 3. 步骤

### Step 1 · 收集输入（一轮问完，每句都带默认）

用 `references/inputs.md` §4 的开场话术，一句话说清：这是 24.5 秒圣诞情侣视频，需要 5 样东西，**都能不填**：① 你俩各一张正面照（不给用默认头像）② 礼物放哪（照片或一句话）③ 礼物是什么（照片或一句话）④ 谁送给谁（不说默认男→女）⑤ 接收礼物者的名字（1–12 字，不说默认「亲爱的」，会显示在 S7「圣诞快乐」正上方）。同时先说隐私一句：照片只在本机当角色参考，不换脸、不公开、不发给别人；**如果走视频模型路线（A / B），上传前还会再告诉你发了哪几个文件**。
用户说「随便 / 你看着办」→ 全用默认，不再追问。

### Step 2 · 运行 `scripts/prepare_brief.py`（必需）

```bash
python3 .dsh/skills/christmas-couple-dance-video/scripts/prepare_brief.py \
  --man-photo ~/pics/me.jpg --woman-photo ~/pics/her.jpg \
  --place-desc "圣诞树右边靠窗的白色矮柜，上面有个红盒子" \
  --gift-photo ~/pics/gift.jpg \
  --receiver-name 小雅 \
  --giver man --out ./out/christmas-video
```

- 没有照片就省略对应参数（或传空串），脚本自动回落默认头像 / 描述 / 默认描述。
- 只给文字描述：`--place-desc "..." --gift-desc "..."`；可加 `--man-desc "短发戴眼镜，深蓝毛衣"`。
- 女→男：`--giver woman`（参考图 1/2 的 G/R 与所有镜头措辞自动对调，时间码不变）。
- 接收礼物者名字：`--receiver-name 小雅`（1–12 字；不传默认「亲爱的」；超长 / 含换行或控制字符 → 中文报错、退出码 2）。写进 `brief.json` 的 `inputs.receiver_name`（含 `source: user|default`）与占位符 `RECEIVER_NAME`，显示在 S7「圣诞快乐」正上方；接收者 = 收礼方 R（男→女时是女生，女→男时是男生）。
- 校验失败（文件不存在、格式不对、空文件、`--out` 撞到同名文件）→ 看 stderr 的中文错误；**修好参数重跑**，不要手改 brief.json。
- 成功会在 stdout 打印两个输出路径 + 一行「这次用了：…」清单（可直接转给用户）。

### Step 3 · 读 `prompt.md`，按需微调（不要改脚本生成物，改模板）

`prompt.md` 由 `references/video-prompt-template.md` 渲染，依次含：一句话需求 → 参考图角色表（含逐图用途句）→ §3 身份锚点与固定前缀 → §4/§5 主提示词（中 / 英，7 段时间线）→ §6 7 镜分镜表 → §7 逐镜头提示词（中 / 英，7 镜 × 2）→ §8 负向提示词（极简 / 完整 / 正面约束三档）→ §9 平台速配 → §10 成片（mp4）执行卡 → §11 本次补全 → §12 交付清单。
- 参考图编号固定：**参考图 1 = G 赠礼方、参考图 2 = R 收礼方、参考图 3 = 礼物存放处、参考图 4 = 礼物**（本次 G/R 是谁写在角色表里）；按 1→4 顺序上传，无图项不传、由描述承担。
- **逐镜提示词用法**：§3 身份前缀 7 镜**逐字复用**；每镜只留 1 个主运镜、统一写「无对白 / 无字幕 / 无背景音乐」；参考图模式只写动作 + 运镜 + 风格句，别复述参考图已有的发型服装；负向字段的平台差异见模板 §8 / §9 与 `references/video-model-notes.md` §2。
- 要改措辞 / 镜头 → 改 `references/video-prompt-template.md`（占位符与脚本一一对应）后重跑；要改镜头时间码 → 先改 `references/storyboard.md`，再同步模板与脚本的 `SHOTS`。
- **短占位符（可选压缩，docs/15 §5-1）**：脚本另外给 `G_SHORT`（= `G`）、`R_SHORT`（= `R`）、`LOC_SHORT`（= `the gift spot`）、`GIFT_SHORT`（= `the gift`）与 `SHORT_LEGEND`（图例），写在 `brief.json.short_placeholders`。模板改用后英文逐镜词数约从 98–144 降到 87–122（7 镜中多数落入 70–100，再降需模板缩短风格句）；**当前模板尚未引用它们；模板未改用前 prompt.md 输出不变，改用后直接生效**。

### Step 4 · 产出 mp4 成片（**必做**，Q2=B）

用户已拍板 Q2=B（`docs/19-用户拍板记录-PRD-v0.1.md`）：本 SKILL **必交 mp4**。目标规格：**1080×1920 · 24fps · 24.5s（24.0–25.0s 可接受，588 帧）· H.264 + AAC，无字幕 / 无水印 / 平台 logo**。三条路线任选其一走通即可；平台细节 / 选型 / 评测见 `references/video-model-notes.md` §3–§4，剪辑裁切与 `ffmpeg concat` 命令见 `references/video-prompt-template.md` §10。

| 路线 | 怎么走 | 何时选 |
| --- | --- | --- |
| **A · 视频模型整段**（默认先跑） | 可灵 Kling 4.0 网页版：9:16 / 1080p / 24.5s（3–30s 可整段 24.5s），Omni Reference 按 1→4 上传 → 贴模板 §2 逐图用途句 + §5 主提示词 → 抽 2–4 次选一条；即梦 Seedance 2.0 上限 15s 超限 → 按 §3–§7 拆段（S1–S2 12.5s + S3–S7 12.0s）或直接走路线 B 逐镜；Sora 2 单次 20s 装不下 24.5s → 拆段或逐镜 | 最快拿到有视频模型质感的 mp4；角色最像照片 |
| **B · 视频模型逐镜 + 剪辑** | 每镜贴「§3 固定前缀 + §7 该镜提示词」：Seedance 2.0（4–5s，`镜头 1…7` 不写秒）/ Kling 5s（S2 用 10s 档）/ Veo 8s 首帧 → 按模板 §10 裁切 S1 2.5｜S2 10.0｜S3 2.5｜S4 2.5｜S5 2.3｜S6 1.2｜S7 3.5s（合计 24.5s；S2 共舞 10.0s 一镜到底可用 Kling 10s 档一次出，或拆 2 段 4–5s 片段接起来；S7 3.5s 用 4–5s 档出再裁到 3.5s）→ `ffmpeg -f concat` 拼接，统一铺 90bpm 八音盒 BGM | 路线 A 某几镜不合格，或平台不支持整段 / 超时长 |
| **C · 本地 papercraft 渲染** | papercraft 3D 场景 + `capture.py`（**研发工程师B 在打通**）→ 本地出 mp4；方法与依赖见 `references/papercraft-adaptation.md`，7 镜 blocking 草图在 `templates/christmas-scene/`（`index.html` + `scene.json`） | 用户不愿把照片上传第三方，或不依赖视频模型额度 |

- **顺序**：先 A 整段看 7 个节点与角色一致性 → 哪镜不合格只重抽那一镜（固定同一参考图与同一 seed）→ C 兜底；路线 C 同时是本 prompt 包的美术基准与逐镜对照。
- **隐私**：路线 A / B 会把用户照片上传第三方平台 —— 上传前必须告诉用户「发了哪几个文件」；用户不同意 → **只走路线 C**。
- **没走通怎么办**：三条路线任一走通即交付 mp4。若当前环境三条都暂时走不通（无平台额度 / 路线 C 渲染链未打通 / 无网络），**如实列出阻塞项**（缺什么、谁在打通），先交 `prompt.md`（拿去别处也能生成）+ 复现步骤，并把「mp4 未产出」写进缺口 —— **不能按「可选 / 不做」交付**。
- 成片统一验收：24.5s ±0.5s（588 帧）、1080×1920、24fps、H.264 + AAC；7 节点齐全（树 → 共舞 → 走到存放处 → 取出 → 递出 · 惊喜 → 并肩看树顶星 → 庆祝收尾）；角色锚点与礼物 7 镜一致；无字幕 / 水印 / 平台 logo / 分身 / 多指。

### Step 5 · QA（交付前逐项过）

按 `references/qa-checklist.md` 全量执行；最小自查（6 条）：
- [ ] `brief.json` 与 `prompt.md` 都存在，`prompt.md` 里没有残留的 `{{…}}` 占位符。
- [ ] 参考图角色表 4 行齐全；G/R 与 `--giver` 一致（女→男时参考图 1 = 女生、参考图 2 = 男生）。
- [ ] 无照片项写明「默认通用头像 / 默认描述」，且 `--place-photo` + `--place-desc` 同时给时以照片为准。
- [ ] 7 镜时间码连续（0.0 → 24.5）；负向提示词中/英都在；无绝对化承诺。
- [ ] 逐镜提示词含「§3 身份前缀 + 一个主运镜 + 无对白 / 无字幕 / 无背景音乐」；女→男渲染中无「裙摆 / 围巾」等性别专属词（模板已保证，抽检 1–2 镜）。
- [ ] **mp4 成片**已产出并抽帧复核：24.5s ±0.5s、1080×1920 · 24fps、无字幕 / 水印 / 平台 logo、7 节点与角色锚点 / 礼物 7 镜一致、无分身 / 多指。

## 4. 输出说明

| 文件 | 内容 |
| --- | --- |
| `<out>/brief.json` | 归一化输入：`inputs.{man,woman,place,gift,direction,receiver_name}`、`reference_roles`（参考图 1–4 的角色 / 来源 / 路径或描述）、`anchors`（G/R 识别锚点 中/英）、`shots`（7 镜）、`assumptions`、`delivery_line`、`short_placeholders`（短占位符字典 + 图例）、`warnings`、`spec`（9:16 / 1080×1920 / 24fps / 24.5s / 7 镜） |
| `<out>/prompt.md` | 可直接使用的视频参考包：角色表 + 身份锚点 + 中/英主提示词（7 段时间线）+ 7 镜分镜与逐镜头中/英提示词 + 负向提示词三档 + 平台速配 + 成片执行卡（§10）+ 默认项说明 + 给用户的一句话清单 |
| `<out>/christmas-couple.mp4`（**必交**，Q2=B） | 1080×1920 · 24fps · 24.5s · H.264 + AAC，无字幕 / 水印；由路线 A / B / C 任一产出；验收见模板 §10 |
| papercraft 工程（路线 C） | 按 `references/papercraft-adaptation.md` 搭的 3D 场景 + `capture.py` 渲染链路（研发工程师B 在打通，未打通前如实记缺口） |

## 5. 参考文件索引

| 文件 | 用途 |
| --- | --- |
| `references/inputs.md` | 输入清单、缺省规则、4 组示例输入、问话话术、失败兜底 |
| `references/storyboard.md` | 7 镜分镜、时间码、视觉基调与配色、纸偶与道具转译、逐镜要点 |
| `references/video-prompt-template.md` | `prompt.md` 的模板（含 §3 身份锚点、§6 分镜表、§7 逐镜中/英、§8 负向三档、§9 平台速配、§10 成片执行卡）；所有 `{{PLACEHOLDER}}` 由脚本赋值 |
| `references/video-model-notes.md` | 视频模型平台速配与硬约束（可灵 Kling 4.0 / 即梦 Seedance 2.0 / Veo 3.1 / Runway Gen-4 / Sora 2 / Vidu…）、到 mp4 成片的三条路线（A 整段 / B 逐镜+剪辑 / C 本地 papercraft）、多角色一致性 8 步、评测打分与失败处置、风险与来源 |
| `references/papercraft-adaptation.md` | 路线 C 落地：papercraft 可复用文件、场景 → 结构映射、照片 → 纸艺元素、`capture.py` 渲染命令 |
| `references/qa-checklist.md` | 验收标准与用例、禁止项（含成片验收） |
| `scripts/prepare_brief.py` | 唯一脚本入口：输入 → brief.json + prompt.md（含全部校验）；另暴露 `short_placeholders`（docs/15 §5-1） |
| `assets/avatars/default-man.svg`、`default-woman.svg` | 默认通用头像（纸艺 · 暖色） |
| `templates/christmas-scene/` | 路线 C 起步：7 镜 blocking 草图（`index.html` + `scene.json`）与落地说明 |
