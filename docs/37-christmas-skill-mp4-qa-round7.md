# AiRomance · 圣诞情侣 SKILL 成片复验（第 7 轮 · 纸艺同风格字体 + S7 接收者名字 · F1–F14）

日期：2026-12-24　执行：QA（测试工程师）　依据：`.dsh/skills/christmas-couple-dance-video/references/qa-checklist.md` §6 F1–F14（本轮新增 F13 名字 / F14 字体同风格）、docs/35（上一轮通过记录）
被测：`templates/christmas-scene/` 的 `christmas-couple-reel.mp4`（男→女）、`christmas-couple-reel-giver-woman.mp4`（女→男），第 6 轮重渲版（mtime 17:42）；示例帧 `christmas-couple-reel_s7-name-example.png`（?name=小雅）；`scene.json` v8；SKILL 层（SKILL.md / inputs.md / storyboard.md / video-prompt-template.md / prepare_brief.py，17:33–17:34 同步 `--receiver-name`）

## 0. 结论

**成片复验结论：通过。**

- **F1–F12 全部通过（回归零回退）**：24.500s / 588 帧 / 24fps / 1080×1920 / h264 High yuv420p / aac LC 48kHz stereo 1150 帧（静音轨 −91.0 dB）；**0–21.0s 段抽帧与上一轮逐字节相同（1.25 / 16.25 / 18.65 / 20.4s md5 全 SAME）**，7 节点、锚点、礼物、方向均未回退。
- **F13（新）S7 接收者名字：通过** —— 两支默认成片 S7 在「圣诞快乐」正上方居中显示同款纸艺字「亲爱的」；示例帧（?name=小雅）显示「小雅」；`--receiver-name` 1–12 字（12 字接受、13 字中文报错退出码 2、无半成品）、不传 = 默认「亲爱的」（brief.json `source: default|user`）；模板 `?name=` 按字素截 12 字、空回退「亲爱的」；字号 170px < 主标题 310px。
- **F14（新）字体纸艺同风格：通过** —— S7「圣诞快乐」与名字均为楷体/宋体笔锋衬线字（`Kaiti SC / STKaiti / Songti SC / …`），纸色 `#B23A32 / #7E2622 / #E3B25C / #F6F0E6`，剪纸层叠 + 细暗切边 + 浅高光 + 纸纹 + 顶部雪帽；哑光纸面、无亮面渐变 / 强光晕（上一轮的亮面渐变与强光晕已弱化）。
- **上轮残留 R6-03 已关闭**：主提示词声音行已补 S7 例外（「无对白、无旁白、无字幕（S7 例外：画面内仅保留接收者名字「亲爱的」与纸艺大字「圣诞快乐」）」/ 英文对应句）；§7 S7 逐镜提示词与用法同步写入名字与字体口径。
- **残留：P0 = 0、P1 = 0、P2 = 0；P3 残留 3 条（R7-01、R7-02、R7-03），均不阻断。**

## 1. ffprobe 实测

| 字段 | christmas-couple-reel.mp4（男→女） | christmas-couple-reel-giver-woman.mp4（女→男） |
| --- | --- | --- |
| 大小 / bit_rate | 62,950,255 B / 20,555,185 bps | 62,747,803 B / 20,489,078 bps |
| format.duration | **24.500000 s** | **24.500000 s** |
| stream 0（video） | h264 / High / yuv420p / 1080×1920 / 24/1 / avg 24/1 / **588 帧** / 24.500000s | 同左 |
| stream 1（audio） | aac / LC / 48000 Hz / stereo / 24.500000 s / 1150 帧 | 同左 |
| volumedetect | mean −91.0 dB / max −91.0 dB（静音轨） | 同左 |

## 2. F1–F12 回归（逐项）

| 编号 | 判定 | 证据 |
| --- | --- | --- |
| F1 可解码（video+audio） | 通过 | 两文件存在、ffprobe 退出码 0、video+audio 两流；抽帧正常 |
| F2 24.5s ±0.5s | 通过 | `format.duration = 24.500000` ∈ [24.0, 25.0] |
| F3 1080×1920 | 通过 | 两版 1080×1920、yuv420p |
| F4 24fps | 通过 | 24/1、avg 24/1、nb_frames=588（24.5×24） |
| F5 H.264 + AAC | 通过 | h264 High yuv420p + aac LC 48kHz stereo 1150 帧（静音轨） |
| F6 无字幕 / 水印 / 平台 logo | 通过（按 S7 豁免） | S1–S6 无任何文字；S7 仅设计内「亲爱的」（名字）+「圣诞快乐」纸艺字，无字幕条 / 水印 / 平台角标 / 第三方 logo；无旁白 |
| F7 7 节点齐全 | 通过（未回退） | 0–21.0s 帧与上轮 md5 相同 → S1–S6 画面不变；S7 21.0–24.5 礼盒飞中心 → 「圣诞快乐」+ 名字 → 定格 |
| F8 锚点与礼物 7 镜一致 | 通过（未回退） | 0–21s 逐字节相同；S7 礼盒为同一红盒金缎带（居中放大 2.4×）；女→男方向对调不变 |
| F9 逐镜含身份前缀 | 通过（静态） | 重生成两份 prompt.md：`固定前缀` 5 处、`G（` 18 处、`reference 1` 12 处、§7 共 7 镜 |
| F10 单一主运镜 | 通过（静态） | §7 逐镜 1 个主运镜（S7 中景推近至礼盒居中）；§7 无「切到 / 转场 / cut to」 |
| F11 逐镜含无字幕约束 | 通过（按 S7 例外） | S1–S6 中文 6 处 + 英文 6 处逐字约束；S7 等价约束已含名字：「无对白、无背景音乐；画面文字只有「亲爱的」与「圣诞快乐」…」/ `…the only on-screen text is 「亲爱的」 and 「圣诞快乐」 — no other subtitles or watermarks.`；主提示词同步（含 S7 例外） |
| F12 女→男无性别专属词 | 通过（静态） | 女→男 prompt.md §7 逐镜 `裙摆|裙子|围巾|长发|skirt|scarf` 0 命中 |

## 3. F13 S7 接收礼物者名字（新）— 通过

| 判据 | 实测 | 判定 |
| --- | --- | --- |
| 默认「亲爱的」 | 两支默认成片 S7 帧（22.3 / 22.6 / 23.0 / 23.6 / 24.0 / 24.45s）：「圣诞快乐」正上方居中显示「亲爱的」；`prepare_brief.py` 不传名字 → brief.json `inputs.receiver_name = {name:'亲爱的', source:'default'}`，prompt.md S7 段写「亲爱的」 | ✓ |
| `?name=` / `--receiver-name` 可配 | 示例帧 `christmas-couple-reel_s7-name-example.png`（1080×1920，?name=小雅）显示「小雅」；`--receiver-name 小雅` → prompt.md S7 中文/英文/主提示词与 brief.json `{name:'小雅', source:'user'}` 同步替换 | ✓ |
| 1–12 字 / 截断 | 12 字（小雅×6）→ exit 0，brief 原样写入；13 字 → `prepare_brief.py` 中文报错、exit 2、无输出目录（不产半成品）；模板 `?name=` 按字素截 12 字、空/全空白回退「亲爱的」（scene.js `[...NAME_RAW].slice(0,12).join('') || '亲爱的'`） | ✓ |
| 居中于「圣诞快乐」正上方 | 模板 `placement.offset_frameH = 0.385`、`width = 0.6·frameW`，帧上名字位于主标题正上方居中、不压主标题、未出画（22.3 / 23.6 / 24.45s 两版） | ✓ |
| 字号小于主标题 | 模板：主标题 `font_size = 310`，名字 `font_size = 170`（长名自动缩小，下限 56px）；帧上名字明显小于主标题 | ✓ |
| 同款纸艺字 / 归属正确 | 名字与主标题同一 `paperText()`（纸影/剪影/暖金边/红字/高光/纸纹/雪帽/暗切边），两侧小金星 + 小雪花；名字是收礼方 R 的称呼（男→女=女生视角收礼，女→男=男生），两版默认均显示「亲爱的」 | ✓ |

## 4. F14 字体纸艺同风格（新）— 通过

| 判据 | 实测 | 判定 |
| --- | --- | --- |
| 字体形态 | 模板 `700 310px "Kaiti SC", "STKaiti", "Songti SC", "STSong", "Hiragino Mincho ProN", serif`；示例帧可见楷体笔锋的书写感衬线字（「圣诞快乐」「小雅」）；不再是上一轮的方头粗体 | ✓ |
| 场景纸色 | `#B23A32` 圣诞红字身、`#7E2622` 暗红剪影层、`#E3B25C` 暖金剪纸边、`#F6F0E6` 纸白雪帽（scene.json title palette）；帧上为哑光纸色，无高饱和亮面渐变 | ✓ |
| 纸艺层叠质感 | 深棕纸影 + 暗红剪影 + 暖金剪纸边 + 细暗切边 `#5A3E2B` + 受光侧浅高光 + 纸纹颗粒（700 根/字）+ 顶部雪帽（波浪雪线 + 下沿细影）；22.6 / 23.6 / 24.45s 放大帧可见层叠与切边 | ✓ |
| 弱化亮面渐变 / 强光晕 | 仅哑光暖金柔光（椭圆 0.15）；字面清晰可读、不糊、不镀铬、不荧光 | ✓ |
| 名字与主标题一致 | 名字 `same_style: paperText()` 同款纸艺；帧上名字笔锋、纸色、描边、雪帽与主标题一致 | ✓ |

## 5. 与上一轮的差异 & 回归证据

- **0–21.0s 无改动**：1.25 / 16.25 / 18.65 / 20.4s 复抽帧 md5 与 docs/35 时（24.5s 第 5 轮）**完全相同**（两版）→ S1–S6 画面、共舞 10s 一镜到底、取礼/赠礼/方向均零回退。
- **S7 改动点**：字体（纸艺同风格）+ 新增名字层（22.15–22.55 淡入）；礼盒飞中心（21.0–22.2）、纸屑纸雪、24.1–24.5 定格未变（21.8 帧与上轮 S7 起飞帧构图一致）。
- `_qa/` 10 帧对拍：q07_21.80、q08_23.60、q09_last_24.45 与我的复抽帧 md5 相同（两版）；q09 = 精确末帧（`select=eq(n\,587)`）。

## 6. 残留缺陷（均 P3，不阻断）

| ID | 级别 | 现象 | 证据 | 建议 |
| --- | --- | --- | --- | --- |
| R7-01 | P3（沿用） | 3D 模板造型与 prompt.md 默认锚点口径略有差异（男生也系红围巾；女生为红裙）——7 镜内自洽 | 抽帧 vs prompt.md §3 | 在 storyboard/README 注明即可 |
| R7-02 | P3（沿用） | 已知小瑕疵（scene.json 自述，非穿模）：转体瞬间纸偶正对边缘 1–2 帧变细边；S4 取礼时礼盒绕 G 左侧约 0.25s 被 G 部分挡住；G 蹲下仍为双腿前摆近似姿势 | scene.json「已知小瑕疵」 | 记录待后续美学优化 |
| R7-03 | P3 | 名字「亲爱的」在 S7 深色树影 + 灯串背景上对比度偏低（红字 + 金边在暗底可读但不如主标题醒目）；12 字长名按规则自动缩小到下限 56px 时会更细 | 22.3 / 23.6s 帧「亲爱的」；scene.json name.auto_shrink 下限 56px | 可给名字加一小块哑光纸白底衬或略提亮描边；长名场景抽检一次 |
| OBS | 观察 | 音轨仍为静音轨（−91.0 dB），符合 F5；穿模检查以研发全片 588 帧逐帧审计 0 issue 交叉佐证；`--receiver-name` 与模板 `?name=` 对超长处理口径不同（脚本报错 / 模板截断 12 字）——已在 F13 中分别记录，属两入口预期差异 | 13 字测试 exit 2；scene.js slice(0,12) | — |

## 7. 证据文件

- 抽帧：/tmp/qa-mp4-r7/{man,woman}/f_{21.0,21.8,22.3,22.6,23.0,23.6,24.0,24.45}.png 与 f_{1.25,16.25,18.65,20.4}.png、last_n587.png；拼图 /tmp/qa-mp4-r7/s7_man.png、s7_woman.png。
- 示例帧：`.dsh/skills/christmas-couple-dance-video/templates/christmas-scene/christmas-couple-reel_s7-name-example.png`（1080×1920，小雅）。
- prompt 静态：/tmp/qa13-man/prompt.md、/tmp/qa13-woman/prompt.md、/tmp/qa13-name/prompt.md（--receiver-name 小雅）、/tmp/qa13-12/（12 字）；scene.json v8（title palette / font / name 规则 / qa_audit 588 帧 0 issue）。
