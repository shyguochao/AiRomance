# AiRomance · 圣诞情侣 SKILL 成片复验（MP4-01 修复后）

日期：2026-12-24　执行：QA（测试工程师）　依据：docs/23-christmas-skill-mp4-qa.md（复验条件）、`.dsh/skills/christmas-couple-dance-video/references/qa-checklist.md` §6 F1–F12
被测：`.dsh/skills/christmas-couple-dance-video/templates/christmas-scene/christmas-couple-reel.mp4`（男→女）与 `christmas-couple-reel-giver-woman.mp4`（女→男），修复后版本（mtime 11:59）；研发新抽校验帧 `christmas-couple-reel_qa/`、`christmas-couple-reel-giver-woman_qa/`

## 0. 结论

**复验结论：通过。**

- **MP4-01（P0）已修复并关闭**：两支成片均新增 AAC 音轨（aac LC / 48000 Hz / stereo / 15.000s / 705 帧），内容为数字静音（volumedetect mean −91.0 dB、max −91.0 dB）。**F1 通过、F5 通过**。
- **回归零回退**：F2 / F3 / F4 数值与修复前一致；F6 / F7 / F8 依据「视频流逐帧未变」确认（9 个时间点复抽帧 md5 与 docs/23 时全部一致，18/18 SAME）；F9–F12（prompt.md 静态）复跑通过。
- **残留缺陷：P0 = 0、P1 = 0、P2 = 0；P3 = 0 新增**（沿用 1 条 MP4-02；MP4-03 随新 `_qa` 帧目录关闭；另记 2 条观察 OBS-01/02，不判缺陷）。

## 1. 复验命令

- 视频 + 音频：`ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=index,codec_type,codec_name,profile,pix_fmt,width,height,r_frame_rate,avg_frame_rate,nb_frames,duration,sample_rate,channels,bit_rate -of default=nw=1 <mp4>`
- 音轨内容：`ffmpeg -i <mp4> -af volumedetect -vn -f null -`（看 mean_volume / max_volume）
- 画面回归：对 0.0 / 1.25 / 3.5 / 5.5 / 7.75 / 10.25 / 12.65 / 14.4 / 14.9s 复抽 9 帧，与 docs/23 时抽出的帧做 md5 比对；末帧用 `select=eq(n\,359)` 取第 360 帧核对研发的 `q08_last_14.96s.png`。
- prompt.md 静态复跑：`python3 scripts/prepare_brief.py --out /tmp/qa4-skill-man` 与 `--giver woman --out /tmp/qa4-skill-woman` 后 grep 计数（F9–F12）。

## 2. MP4-01 / F1 / F5 复验（ffprobe 实测）

| 字段 | christmas-couple-reel.mp4（男→女） | christmas-couple-reel-giver-woman.mp4（女→男） |
| --- | --- | --- |
| 文件大小 | 34,565,657 B（修复前 34,555,155） | 34,207,428 B（修复前 34,196,926） |
| format.duration | **15.000000 s** | **15.000000 s** |
| stream 0（video） | h264 / High / yuv420p / **1080×1920** / `r_frame_rate=24/1` / `avg_frame_rate=24/1` / `nb_frames=360` / 15.000000s / 18,426,782 bps | h264 / High / yuv420p / 1080×1920 / 24/1 / 24/1 / 360 / 15.000000s / 18,235,726 bps |
| stream 1（audio） | **aac / LC / 48000 Hz / stereo / 15.000000 s / nb_frames=705 / 2,279 bps** | **aac / LC / 48000 Hz / stereo / 15.000000 s / nb_frames=705 / 2,279 bps** |
| `stream=codec_type` | video, audio | video, audio |
| 音轨内容（volumedetect） | mean_volume **−91.0 dB**、max_volume **−91.0 dB**（数字静音） | 同左（−91.0 / −91.0 dB） |

| 编号 | 判定 | 证据 |
| --- | --- | --- |
| F1 成片存在、可解码（含 video + audio 流） | **通过**（修复） | 两文件存在；`ffprobe -show_streams` 退出码 0；video（index 0）+ audio（index 1）两条流齐全；复抽 9 帧均正常出图（md5 有效） |
| F5 H.264 + AAC | **通过**（修复） | 视频 `codec_name=h264`（High、yuv420p）✓；音频 `codec_name=aac`（LC、48 kHz、stereo、15.000s、705 帧）✓，音轨存在——静音轨符合 qa-checklist F5「BGM 或静音轨」口径 |

## 3. 其余项回归（F2 / F3 / F4 / F6 / F7 / F8 / F9–F12）

| 编号 | 判定 | 回归证据 |
| --- | --- | --- |
| F2 时长 15.0s ±0.5s | 通过（未回退） | 两版 `format.duration = 15.000000`；音轨时长同为 15.000000（音画等长） |
| F3 1080×1920 | 通过（未回退） | 两版 `width=1080, height=1920`、yuv420p；抽帧画面满幅 9:16 |
| F4 24fps | 通过（未回退） | 两版 `r_frame_rate=24/1`、`avg_frame_rate=24/1`、`nb_frames=360`（15×24） |
| F6 无字幕/水印/平台 logo | 通过（未回退） | 视频画面与 docs/23 逐帧一致（9/9 md5 相同 → 无新增图形元素）；音轨为静音（−91 dB），无旁白/对白/背景音乐 |
| F7 7 节点齐全 | 通过（未回退） | 9 个时间点复抽帧 md5 与 docs/23 全一致（man 9/9 SAME、woman 9/9 SAME）→ 节点画面与时间码不变：S1 圣诞树全景（0.0/1.25）→ S2 共舞（3.5）→ S3 共舞特写（5.5）→ S4 走到存放处（7.75）→ S5 取出礼物（10.25）→ S6 递出/接过/惊喜（12.65）→ S7 收尾（14.4/14.9）；女→男版取礼/递出=女生、接过/惊喜/抱礼=男生 |
| F8 锚点与礼物 7 镜一致 | 通过（未回退） | 画面逐帧 md5 一致 → 锚点/礼物/存放处未变；G 左 R 右、仅两名纸偶、红盒金缎带一致 |
| F9 逐镜含身份前缀 | 通过（静态复跑） | 两份新生成 prompt.md：`固定前缀` 5 处、`G（` 18 处、`reference 1` 12 处 |
| F10 单一主运镜 | 通过（静态复跑） | 模板与脚本 mtime 未变（11:47 / 11:49），输出与 docs/23 一致：七镜各 1 主运镜，§7 无「切到/转场/cut to」 |
| F11 逐镜含无字幕约束 | 通过（静态复跑） | 中文 7 处、英文（大小写不敏感）7 处 |
| F12 女→男无性别专属词 | 通过（静态复跑） | 女→男 prompt.md §7 逐镜提示词检索 `裙摆|裙子|围巾|长发|skirt|scarf` → 0 命中（仅 G 女生锚点行含） |

## 4. 研发新抽校验帧核对（MP4-03）

- `christmas-couple-reel_qa/` 9 张：q00_first_0.00s、q01_1.25s、q02_3.50s、q03_5.50s、q04_7.75s、q05_10.25s、q06_12.65s、q07_14.40s、q08_last_14.96s；`christmas-couple-reel-giver-woman_qa/` 同结构 9 张 —— 覆盖 §7 的 7 节点 + 首末帧。
- md5 对拍：与我的复抽帧一致（两版：0.00、1.25、3.50、5.50、7.75、10.25、12.65、14.40 均 SAME）；`q08_last_14.96s.png` 与「精确末帧（第 360 帧，n=359）」md5 相同（男 bce365…、女 523320…）→ 确为最后一帧。
- 备注：`ffmpeg -ss 14.96 -frames:v 1` 会因超过末帧时间（14.958s）抽不到图（ffmpeg 报「Output file is empty」），研发用 14.96→实际取到第 360 帧的做法无误；建议脚本直接用 `select=eq(n\,359)`。

## 5. 缺陷清单

| ID | 级别 | 状态 | 说明 |
| --- | --- | --- | --- |
| MP4-01 | P0 | **已关闭** | 两支成片补齐 AAC 静音轨（aac LC / 48000 Hz / stereo / 15.000s / 705 帧；mean/max −91.0 dB）→ F1、F5 通过 |
| MP4-02 | P3 | 仍开放（沿用，不阻断） | 3D 模板造型与 prompt.md 默认锚点口径略有差异（男生也系红围巾、女生为红色半裙）；7 镜内自洽，docs/23 已记录 |
| MP4-03 | P3 | **已关闭** | 新 `_qa` 帧目录各 9 张，覆盖 7 节点 + 首末帧，md5 与复抽一致 |
| OBS-01 | 观察 | — | 音轨为静音轨（未接 papercraft 音频 / BGM），符合 F5「BGM 或静音轨」口径；若产品后续要带音乐成片，另立需求并复验音轨（无旁白、≤90bpm） |
| OBS-02 | 观察 | — | 末段 14.4s / 14.9s / 末帧（n=359）三帧 md5 不同（收尾有缓慢拉远/光效微动，非逐像素冻结）；收尾节点 13.8–15.0 画面内容一致，不判缺陷 |

## 6. 证据文件

- 复抽帧：/tmp/qa-mp4-frames2/{man,woman}/f_0.0.png … f_14.9.png（与 docs/23 的 /tmp/qa-mp4-frames/ 对应帧 md5 全一致）、lastframe_n359.png。
- 研发 `_qa` 帧：`.dsh/skills/christmas-couple-dance-video/templates/christmas-scene/christmas-couple-reel_qa/`、`…-giver-woman_qa/`。
- prompt.md 静态：/tmp/qa4-skill-man/prompt.md、/tmp/qa4-skill-woman/prompt.md。
- 结论变化：docs/23「不通过（P0 · MP4-01）」→ 本复验「**通过**」，MP4-01 关闭；无残留 P0/P1/P2。
