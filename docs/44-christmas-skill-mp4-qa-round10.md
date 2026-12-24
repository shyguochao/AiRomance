# AiRomance · 圣诞情侣 SKILL 成片复验（第 10 轮 · 欢快版 BGM · F1–F14 聚焦）

日期：2026-12-24　执行：QA（测试工程师）　依据：`.dsh/skills/christmas-couple-dance-video/references/qa-checklist.md` §6 F1–F14（本轮同步 F5 欢快版 BGM 口径）、docs/42（上一轮通过记录）
被测：`templates/christmas-scene/` 的 `christmas-couple-reel.mp4`（男→女）、`christmas-couple-reel-giver-woman.mp4`（女→男），第 9 轮欢快版 BGM（mtime 20:06）；`README.md`（第 9 轮 BGM 段）

## 0. 结论

**成片复验结论：通过。**

- **F5 通过（欢快版口径）**：两支音轨均为 **AAC LC / 48000 Hz / stereo / 202,830 bps（≈203 kbps）/ 24.500s / 1150 帧**；`volumedetect` **mean −18.0 dB、max −1.0 dB**（非静音，落在阈值 mean ≥ −40 / max ≥ −12 内）；`astats` **Peak −1.09 dB（L）/ −1.04 dB（R）、RMS −18.38 / −17.73 dB、Flat factor 0.000000**（无削波，max ≤ −0.5 dB）；音轨为首尾带淡入淡出的 **Jingle Bells ♩=192 欢快版 BGM**（八音盒/钟琴 + 钢片琴 + 拨弦贝斯 + 雪橇铃/铃鼓；README 第 9 轮段）。
- **视频流未变**：11 个采样点（1.25 / 16.25 / 18.65 / 20.4 / 21.8 / 22.3 / 22.6 / 23.0 / 23.6 / 24.0 / 24.45s）复抽帧 md5 与 docs/42 时 **全部相同（两版 22/22 SAME）**；video stream bit_rate 与上一轮一致（20,549,196 / 20,481,414 bps）、588 帧 / 24fps / 1080×1920 / h264 High yuv420p、format 24.500000 → 仅音轨变更，画面零回退。
- **已更新 qa-checklist.md**（139 行）：F5 改为「≈200 kbps（欢快版实测 202,830 bps）」「参考实测 **mean −18.0 dB / max −1.0 dB**（上一版 −16.4 / −3.0）」「Peak −1.09 / −1.04 dB、RMS −18.38 / −17.73 dB、Flat factor 0」「当前 = **Jingle Bells ♩=192 欢快版**：八音盒/钟琴 + 钢片琴 + 拨弦贝斯 + 雪橇铃/铃鼓」；预检基准改为第 9 轮欢快版口径（aac ~203 kbps、24.5s / 1150 帧、mean −18.0 / max −1.0 dB）并指向本报告。清单原无其他 BGM 速度描述，无需再改。
- **残留：P0 = 0、P1 = 0、P2 = 0；P3 沿用 2 条（R10-01、R10-02）+ 观察 2 条，均不阻断。**

## 1. ffprobe 实测

| 字段 | christmas-couple-reel.mp4（男→女） | christmas-couple-reel-giver-woman.mp4（女→男） |
| --- | --- | --- |
| 大小 / format bit_rate | 63,571,029 B / 20,757,887 bps | 63,363,455 B / 20,690,107 bps |
| format.duration | 24.500000 s | 24.500000 s |
| stream 0（video） | h264 / High / yuv420p / 1080×1920 / 24/1 / avg 24/1 / **588 帧** / 24.500000s / **20,549,196 bps**（与上轮同值） | h264 / High / yuv420p / 1080×1920 / 24/1 / **588 帧** / 24.500000s / **20,481,414 bps**（与上轮同值） |
| stream 1（audio） | aac / LC / 48000 Hz / stereo / **202,830 bps** / **1150 帧** / 24.500000s / start 0.000 | 同左 |

## 2. 音频实测（F5 · 欢快版）

| 检查点 | 实测（两版一致） | 阈值 / 判据 | 判定 |
| --- | --- | --- | --- |
| 编码与采样 | `aac (LC)`、48000 Hz、stereo、202,830 bps（≈203 kbps，上一版 192,462） | AAC、48k、stereo | ✓ |
| 音轨时长 = 画面时长 | audio 24.500000s = video 24.500000s；1150 帧；start 0.000 | 24.5s ±0.05s，等长 | ✓ |
| 非静音 | volumedetect **mean_volume −18.0 dB**、**max_volume −1.0 dB** | mean ≥ −40 dB 且 max ≥ −12 dB | ✓ |
| 不削波 | astats：Peak level **−1.09 dB（L）/ −1.04 dB（R）**、RMS −18.38 / −17.73 dB、**Flat factor 0.000000**、Peak count 2 / Abs Peak count 1、DC offset −0.00004 / −0.00012 | max ≤ −0.5 dB、Flat factor ≈ 0、无 0 dBFS 平顶 | ✓ |
| 首尾非静音 / 淡入淡出 | 首 0.45s mean −23.5 dB；末 1.5s mean −30.2 dB（低于全片 −18.0 dB → 淡入/淡出存在） | 全程有内容、首尾不爆切 | ✓ |
| 曲目与编曲（欢快版） | README 第 9 轮段：**Jingle Bells ♩=156→192**（公版传统曲），八音盒/钟琴主旋律（+12 高八度）+ 钢片琴加倍 + 拨弦贝斯 + **雪橇铃（8 分网格）+ 铃鼓** + 断奏短和弦；母版 `christmas-bgm.wav`（48 kHz stereo 16-bit PCM 24.5s） | 圣诞 BGM、公版曲、无旁白 | ✓（曲目/速度依据 README；见 OBS-1） |

## 3. 画面未变确认（视频流 -c:v copy）

| 采样点（s） | 1.25 | 16.25 | 18.65 | 20.4 | 21.8 | 22.3 | 22.6 | 23.0 | 23.6 | 24.0 | 24.45 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 男→女 vs docs/42 | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME |
| 女→男 vs docs/42 | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME | SAME |

- 两版 22/22 与上一轮 **md5 完全相同**；`24.45s` 抽帧 = 精确末帧（`select=eq(n\,587)`，两版 md5 一致）→ 视频流逐帧未变。
- video stream bit_rate（20,549,196 / 20,481,414）与 docs/42 时完全一致，旁证 `-c:v copy` 未重编码。

## 4. F1–F14 状态一览

| 编号 | 判定 | 说明 |
| --- | --- | --- |
| F1–F4 | 通过（未变） | 可解码（video+audio）；24.500000s ∈ [24.0,25.0]；1080×1920；24fps / 588 帧 |
| F5 | **通过（欢快版口径）** | 见 §2 |
| F6 | 通过（未变） | 画面与 docs/42 逐帧相同（无新增文字/水印/logo）；音轨为纯音乐 BGM、无旁白/对白 |
| F7–F8 | 通过（未变） | 画面逐帧相同 → 7 节点、锚点、礼物、方向均零回退 |
| F9–F12 | 通过（静态，未变） | prompt.md 未改动（7 镜、固定前缀 5、`G（` 18、`reference 1` 12、S1–S6 无字幕约束 6+6、S7 等价约束、女→男 §7 性别词 0、无切镜词） |
| F13–F14 | 通过（未变） | S7 名字「亲爱的」/ 示例帧（小雅、12 字长名）与字效 v2 画面逐帧相同（22.3–24.45s SAME） |

## 5. 残留缺陷

| ID | 级别 | 现象 | 证据 | 建议 |
| --- | --- | --- | --- | --- |
| R10-01 | P3（沿用） | 3D 模板造型与 prompt.md 默认锚点口径略有差异（男生也系红围巾；女生为红裙）——7 镜内自洽 | 抽帧 vs prompt.md §3 | 在 storyboard/README 注明即可 |
| R10-02 | P3（沿用） | 已知小瑕疵（scene.json 自述，非穿模）：转体瞬间纸偶正对边缘 1–2 帧变细边；S4 取礼时礼盒绕 G 左侧约 0.25s 被 G 部分挡住；G 蹲下仍为双腿前摆近似姿势 | scene.json「已知小瑕疵」 | 记录待后续美学优化 |
| OBS-1 | 观察 | QA 以电平/削波指标（volumedetect / astats）验证，**未做主观试听**：♩=192 欢快版的听感、与画面舞步（共舞 10.0s 一镜到底）及 24.1–24.5 定格的节拍贴合度未由 QA 听感判定（曲目/速度/配器依据 README 第 9 轮段与 storyboard 配乐行） | README 第 9 轮段（♩=156→192、雪橇铃/铃鼓、母版 christmas-bgm.wav） | 交付前建议人工听一遍成片确认「欢快感」与节拍 |
| OBS-2 | 观察 | 欢快版峰值提升到 −1.0 dB（上一版 −3.0 dB）、平均 −18.0 dB（上一版 −16.4 dB），仍满足「max ≤ −0.5 dB、无削波」（astats Flat factor 0）；若后续再提响度需重查削波 | 本报告 §2 表 | — |

## 6. 证据文件

- 抽帧：/tmp/qa-mp4-r10/{man,woman}/f_{1.25,16.25,18.65,20.4,21.8,22.3,22.6,23.0,23.6,24.0,24.45}.png（与 /tmp/qa-mp4-r9 同点帧 md5 全 SAME）、last_n587.png。
- 音频：ffprobe（audio 202,830 bps / 1150 帧 / 24.500000s）、`ffmpeg -af volumedetect`（mean −18.0 / max −1.0 dB，两版一致）、`ffmpeg -af astats`（Peak −1.09 / −1.04 dB、RMS −18.38 / −17.73 dB、Flat factor 0.000000）、首 0.45s −23.5 dB / 末 1.5s −30.2 dB。
- 参考：`templates/christmas-scene/README.md` 第 9 轮 BGM 段（Jingle Bells ♩=192 欢快版、`bgm-synth.js`、`christmas-bgm.wav`）；`references/qa-checklist.md` F5 与预检基准行已同步。
