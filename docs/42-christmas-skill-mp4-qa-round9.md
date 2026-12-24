# AiRomance · 圣诞情侣 SKILL 成片复验（第 9 轮 · 圣诞 BGM 接入 · F1–F14 聚焦）

日期：2026-12-24　执行：QA（测试工程师）　依据：`.dsh/skills/christmas-couple-dance-video/references/qa-checklist.md` §6 F1–F14（本轮更新 F5：圣诞 BGM 非静音、24.5s、不削波）、docs/40（上一轮通过记录）
被测：`templates/christmas-scene/` 的 `christmas-couple-reel.mp4`（男→女）、`christmas-couple-reel-giver-woman.mp4`（女→男），第 8 轮加 BGM 版（mtime 19:59）；`README.md`（第 8 轮 BGM 说明）、`references/storyboard.md`（配乐行）

## 0. 结论

**成片复验结论：通过。**

- **F5（新口径）通过**：两支音轨均为 **AAC LC / 48000 Hz / stereo / 192 kbps / 24.500s / 1150 帧**；`volumedetect` **mean −16.4 dB、max −3.0 dB**（非静音）；`astats` **Peak level −3.03 dB（L）/ −5.31 dB（R）、RMS −15.44 / −17.72 dB、Flat factor 0.000000**（无削波）；音轨为首尾有淡入淡出的圣诞 BGM（Jingle Bells 公版曲，八音盒/钢片琴感编曲）。
- **视频流未变**：11 个采样点（1.25 / 16.25 / 18.65 / 20.4 / 21.8 / 22.3 / 22.6 / 23.0 / 23.6 / 24.0 / 24.45s）复抽帧 md5 与 docs/40 时 **全部相同（两版 22/22 SAME）**；`format.duration` 24.500000、video 588 帧 / 24fps / 1080×1920 / h264 High yuv420p 不变 → 本轮仅音轨变更，S1–S7 画面、S7 字效 v2 与名字层零回退。
- **已更新 qa-checklist.md**（139 行）：F5 改为「H.264 + AAC（圣诞 BGM，非静音、不削波）」并给出可判定阈值（mean ≥ −40 dB 且 max ≥ −12 dB；max ≤ −0.5 dB 且 Flat factor ≈ 0；音频时长 = 画面 24.5s ±0.05s）；时间线基准行「BGM 或静音轨均可」改为「圣诞 BGM（非静音、不削波、24.5s）」；F6 音轨说明改「BGM 为纯音乐、无旁白/对白」；§7 步骤 2 补 volumedetect / astats 命令；预检基准改为第 8 轮 BGM 口径并指向本报告。
- **残留：P0 = 0、P1 = 0、P2 = 0；P3 沿用 2 条（R9-01、R9-02）+ 观察 2 条，均不阻断。**

## 1. ffprobe 实测

| 字段 | christmas-couple-reel.mp4（男→女） | christmas-couple-reel-giver-woman.mp4（女→男） |
| --- | --- | --- |
| 大小 / format bit_rate | 63,539,251 B / 20,747,510 bps | 63,331,677 B / 20,679,731 bps |
| format.duration | 24.500000 s | 24.500000 s |
| stream 0（video） | h264 / High / yuv420p / 1080×1920 / 24/1 / avg 24/1 / **588 帧** / 24.500000s / 20,549,196 bps | h264 / High / yuv420p / 1080×1920 / 24/1 / **588 帧** / 24.500000s / 20,481,414 bps |
| stream 1（audio） | aac / LC / 48000 Hz / stereo / **192,462 bps** / **1150 帧** / 24.500000s / start 0.000 | 同左 |

## 2. 音频实测（F5 新口径）

| 检查点 | 实测（两版一致） | 阈值 / 判据 | 判定 |
| --- | --- | --- | --- |
| 编码与采样 | `aac (LC)`、48000 Hz、stereo、≈192 kbps | AAC、48k、stereo | ✓ |
| 音轨时长 = 画面时长 | audio 24.500000s = video 24.500000s；1150 帧 | 24.5s ±0.05s，等长 | ✓ |
| 非静音 | volumedetect mean_volume **−16.4 dB**、max_volume **−3.0 dB** | mean ≥ −40 dB 且 max ≥ −12 dB | ✓ |
| 不削波 | astats：Peak level −3.03 dB（L）/ −5.31 dB（R）、RMS −15.44 / −17.72 dB、**Flat factor 0.000000**、Peak count 2 / Abs Peak count 1、DC offset 0.0001 | max ≤ −0.5 dB、Flat factor ≈ 0、无 0 dBFS 平顶 | ✓ |
| 首尾非静音 / 有淡入淡出 | 首 0.45s mean −23.4 dB；末 1.5s mean −20.4 dB（低于全片 −16.4 dB → 淡入/淡出存在，非截断静音） | 音轨全程有内容、首尾不爆切 | ✓ |
| 曲目与内容 | README：**Jingle Bells**（公版传统曲，F 大调 4/4，♪=156；felt piano + 铃铛 + 竖琴，fadeIn 0.45s / fadeOut 1.5s）；母版 `christmas-bgm.wav`（48k stereo 16-bit PCM 24.5s） | 圣诞 BGM、公版曲、无旁白 | ✓（曲目/编曲依据 README 与 storyboard 配乐行；见 OBS-2） |

## 3. 画面未变确认（视频流 -c:v copy）

| 采样点（s） | 1.25 | 16.25 | 18.65 | 20.4 | 21.8 | 22.3 | 22.6 | 23.0 | 23.6 | 24.0 | 24.45 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 男→女 vs docs/40 | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME |
| 女→男 vs docs/40 | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME |

- 11 个采样点覆盖 S1 / S2 / S4 / S5 / S6 / S7 与末帧：两版 22/22 与上一轮 **md5 完全相同** → 视频流逐帧未变；`video` 588 帧 / 24fps / 1080×1920 / h264 High yuv420p 与 format 24.500000 一致。
- 首帧 0.0s 本轮未与上一轮对拍（docs/40 时未存 0.0 帧；本轮已验证 1.25 起 11 点全 SAME，画面未变结论不受影响）。

## 4. F1–F14 状态一览

| 编号 | 判定 | 说明 |
| --- | --- | --- |
| F1–F4 | 通过（未变） | 可解码（video+audio）；24.500000s ∈ [24.0,25.0]；1080×1920；24fps / 588 帧 |
| F5 | **通过（新口径）** | 见 §2 |
| F6 | 通过（未变） | 画面与 docs/40 逐帧相同（无新增文字/水印/logo）；音轨为纯音乐 BGM、无旁白/对白 |
| F7–F8 | 通过（未变） | 画面逐帧相同 → 7 节点、锚点、礼物、方向均零回退 |
| F9–F12 | 通过（静态，未变） | prompt.md 未改动：7 镜、固定前缀 5、`G（` 18、`reference 1` 12、S1–S6 无字幕约束 6+6、S7 等价约束、女→男 §7 性别词 0、无切镜词 |
| F13–F14 | 通过（未变） | S7 名字「亲爱的」/ 示例帧（小雅、12 字长名）与字效 v2 画面逐帧相同（22.3–24.45s SAME） |

## 5. 残留缺陷

| ID | 级别 | 现象 | 证据 | 建议 |
| --- | --- | --- | --- | --- |
| R9-01 | P3（沿用 R8-01） | 3D 模板造型与 prompt.md 默认锚点口径略有差异（男生也系红围巾；女生为红裙）——7 镜内自洽 | 抽帧 vs prompt.md §3 | 在 storyboard/README 注明即可 |
| R9-02 | P3（沿用 R8-02） | 已知小瑕疵（scene.json 自述，非穿模）：转体瞬间纸偶正对边缘 1–2 帧变细边；S4 取礼时礼盒绕 G 左侧约 0.25s 被 G 部分挡住；G 蹲下仍为双腿前摆近似姿势 | scene.json「已知小瑕疵」 | 记录待后续美学优化 |
| OBS-1 | 观察 | QA 以电平/削波指标（volumedetect / astats）验证 BGM 合格，**未做主观试听**：曲目、节拍与画面舞步/定格是否贴合未由 QA 听感判定（README 称 Jingle Bells、♪=156、八音盒/钢片琴感；storyboard 配乐行一致） | README 第 8 轮段；storyboard 第 115 行 | 交付前建议人工听一遍成片（确认曲目、无爆音、与 21.0–22.2 起飞 / 24.1–24.5 定格不违和） |
| OBS-2 | 观察 | prompt.md 的「无背景音乐」是给视频模型（路线 A/B）的逐镜约束；成片 BGM 是路线 C 后期所加（storyboard 已注明配乐为剪辑侧），两者不冲突；此前文档「BGM 或静音轨均可」口径已按本轮更新为「必须 BGM、非静音、不削波」 | checklist F5/F11；storyboard 第 116 行 | — |

## 6. 证据文件

- 抽帧：/tmp/qa-mp4-r9/{man,woman}/f_{1.25,16.25,18.65,20.4,21.8,22.3,22.6,23.0,23.6,24.0,24.45}.png（与 /tmp/qa-mp4-r8 同点帧 md5 全 SAME）。
- 音频：ffprobe（stream bit_rate 192,462 / 1150 帧 / 24.500000s）、`ffmpeg -af volumedetect`（mean −16.4 / max −3.0 dB）、`ffmpeg -af astats`（Peak −3.03 / −5.31 dB、RMS −15.44 / −17.72 dB、Flat factor 0.000000）、首 0.45s −23.4 dB / 末 1.5s −20.4 dB。
- 参考：`templates/christmas-scene/README.md` 第 8 轮段（Jingle Bells 公版曲、`christmas-bgm.wav`、音轨 1150 帧 / 192 kbps）；`references/storyboard.md` 第 115 行配乐行。
