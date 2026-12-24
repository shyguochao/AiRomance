# AiRomance · 圣诞情侣 SKILL 成片验收（mp4 · F1–F12）

日期：2026-12-24　执行：QA（测试工程师）　依据：`.dsh/skills/christmas-couple-dance-video/references/qa-checklist.md` §6 F1–F12（含 §7 抽检步骤、§8 分级）、`references/storyboard.md`（7 镜 / 15.0s / 角色锚点）
被测：`.dsh/skills/christmas-couple-dance-video/templates/christmas-scene/` 下的 `christmas-couple-reel.mp4`（默认 男→女）与 `christmas-couple-reel-giver-woman.mp4`（女→男）；研发自带校验帧 `*_verify/`

## 0. 结论

**成片验收结论：不通过（1 个 P0 阻断）。**

- **P0 · MP4-01：缺音轨。** 两支 mp4 均只有 1 条 video 流（h264），**没有 audio 流、没有 AAC** → **F5 不通过**；F1 要求「同时含 video 与 audio 流」，**F1 一并不通过**（可解码性本身正常，仅缺音轨）。按 qa-checklist §8，F2–F5 任一不符即 P0 阻断。
- **其余项**：F2（15.0s±0.5s）、F3（1080×1920）、F4（24fps / 360 帧）、F6（无字幕/水印/平台 logo）、F7（7 节点齐全）、F8（锚点与礼物 7 镜一致）**均通过**；F9–F12（prompt.md 静态口径）**通过**。
- **修复与复验**：给两支 mp4 各加一条 AAC 音轨（静音轨或 90bpm 八音盒 BGM），重跑 ffprobe 确认出现 `audio aac` 流即可；复验只需重查 F1 / F5 + 抽听音轨（若铺 BGM，再确认无旁白/对白）。
- 说明：若把 F1 口径放宽为「文件可解码即可」，则仅 F5 不通过 → P0 结论不变（见 §2 F1 备注）。

## 1. ffprobe 实测

| 字段 | christmas-couple-reel.mp4（男→女） | christmas-couple-reel-giver-woman.mp4（女→男） |
| --- | --- | --- |
| 文件大小 | 34,555,155 B（约 33.0 MiB） | 34,196,926 B（约 32.6 MiB） |
| format | mp4（mov,mp4,m4a,3gp,3g2,mj2） | 同左 |
| duration | **15.000000 s** | **15.000000 s** |
| 流数量 | 1（仅 index 0 video） | 1（仅 index 0 video） |
| 视频 codec / profile / pix_fmt | h264 / High / yuv420p | h264 / High / yuv420p |
| 分辨率 | **1080×1920** | **1080×1920** |
| r_frame_rate / avg_frame_rate | **24/1 / 24/1** | **24/1 / 24/1** |
| nb_frames | **360**（= 15.0 × 24） | **360** |
| 音频流（-select_streams a） | **无（空输出）** | **无（空输出）** |
| `-show_entries stream=codec_type` | `video` | `video` |

## 2. F1–F12 逐项判定

| 编号 | 验收项 | 判定 | 证据 |
| --- | --- | --- | --- |
| F1 | 成片存在、可解码（含 video + audio 流） | **不通过**（仅缺 audio 流） | 两文件均存在；`ffprobe -v error -show_streams` 退出码 0；仅 1 条 video 流，无 audio 流（与 F5 同因）。备注：video 流可正常解码抽帧（18 帧/支），如按「可解码即可」从宽解读 F1 通过，P0 仍由 F5 成立 |
| F2 | 时长 15.0s ±0.5s | 通过 | 两版 `format.duration = 15.000000` ∈ [14.5, 15.5] |
| F3 | 1080×1920（9:16 竖屏） | 通过 | 两版 `width=1080, height=1920`；抽帧画面满幅 9:16，无拉伸、无黑边填边 |
| F4 | 24fps | 通过 | 两版 `r_frame_rate=24/1`、`avg_frame_rate=24/1`、`nb_frames=360`（= 15 × 24） |
| F5 | H.264 + AAC | **不通过（P0）** | 视频：`codec_name=h264`、`profile=High`、`pix_fmt=yuv420p` ✓；音频：**无音频流**（`ffprobe -select_streams a` 空输出；`stream=codec_type` 仅 `video`）✗ —— 缺 AAC 音轨 |
| F6 | 无字幕 / 水印 / 平台 logo | 通过 | 每版抽 18 帧：标准 9 帧（0.0/1.25/3.5/5.5/7.75/10.25/12.65/14.4/14.9s）+ 加密 9 帧（2.6/4.6/6.6/9.2/11.0/11.8/12.2/13.2/13.6s），逐帧看：无可读文字、无字幕条、无水印、无平台角标（可灵/即梦/Runway/Veo 等）、无第三方品牌 logo。音轨无旁白/对白——**因无音轨无从验证**，随 MP4-01 一并复验 |
| F7 | 7 个节点齐全（按时间码） | 通过 | 见 §3 时间码逐段核对表（两版均 7/7） |
| F8 | 角色锚点与礼物 7 镜一致 | 通过 | 见 §4；两版均满足：G/R 锚点 7 镜不漂移、同框 G 左 R 右、全片仅两名纸偶、礼物与存放处跨镜一致 |
| F9 | 逐镜 prompt 含身份前缀 | 通过（prompt.md 静态） | 重新生成两份 prompt.md：§3 有「固定前缀 · 中文」+「固定前缀 · English」两行（含 G/R 锚点）；§7 每镜中/英均带身份标注（`G（男生）/R（女生）` 或女→男方向对调；英 `G (the man, giver, reference 1)` / `R (the woman, receiver, reference 2)`）；全文 `G（` 18 处、`reference 1` 12 处、`reference 2` 11 处；§7 用法写明「单镜生成 = §3 固定前缀 + 该镜提示词」 |
| F10 | 逐镜 prompt 单一主运镜 | 通过 | §7 七镜各 1 个主运镜：S1 缓慢推近 / S2 弧线环绕向右 / S3 缓慢推近并从纸手上移到侧脸（一次连续运镜）/ S4 侧向平移跟拍 / S5 跟手向下摇 / S6 缓慢推近再微回拉（一次连续）/ S7 缓慢拉远；§7 检索「切到 / 转场 / cut to」0 命中 |
| F11 | 逐镜 prompt 含无字幕约束 | 通过 | 中文「无对白、无字幕、无背景音乐」7 处；英文 `No dialogue, no subtitles, no background music`（大小写不敏感）7 处；主提示词中/英同含 |
| F12 | 女→男 变体无性别专属词 | 通过 | 女→男 prompt.md 检索 `裙摆|裙子|围巾|长发|skirt|scarf`：命中仅在 G（女生）锚点行 / 固定前缀 / 默认项说明（34/38/39/51/70/202 行），§7 逐镜提示词 0 命中；S2/S3 已用「衣角与发丝纸片」中性表述 |

## 3. 7 节点时间码核对（F7）

| 节点（storyboard） | 时间码 | 男→女 证据帧（实测画面） | 女→男 证据帧（实测画面） | 判定 |
| --- | --- | --- | --- | --- |
| S1 圣诞树全景（树/灯串/纸雪/礼物存放处入镜） | 0.0–2.5s | 0.0s、1.25s：圣诞树立于右中、树顶星亮、纸雪飘落，左后景木桌上放着红色礼盒（存放处），两名纸偶站在树前 | 同左（构图一致） | ✓ |
| S2 树下共舞 · 起势 | 2.5–4.5s | 3.5s：双人中景，两人牵手相对；4.6s 仍牵手旋转 | 3.5s：双人中景牵手；女左男右 | ✓ |
| S3 共舞特写 | 4.5–6.5s | 5.5s：微距近景双人笑脸/牵手特写 | 5.5s：同机位近景 | ✓ |
| S4 携手走到礼物存放处 | 6.5–9.0s | 7.75s：两人朝左侧木桌走去；9.2s：已到桌前 | 7.75s：两人朝木桌走去；9.2s 到桌边 | ✓ |
| S5 取出礼物 | 9.0–11.5s | 10.25s：**男生**在桌前俯身取盒、女生在旁；11.0s：男生双手捧出红礼盒（微距） | 10.25s：**女生**在桌前俯身；11.0s：女生双手捧出红礼盒 | ✓（方向正确对调） |
| S6 赠礼：递出→接过→惊喜反应 | 11.5–13.8s | 11.8s / 12.2s 男生递出；12.65s 礼盒已在**女生**手中；13.2s 女生惊喜表情（嘴成 O） | 11.8s / 12.2s 女生递出；12.65s 礼盒在**男生**手中；13.2s 男生惊喜表情（嘴成 O） | ✓（方向正确对调） |
| S7 收尾定格（并肩看树顶星，R 抱礼物） | 13.8–15.0s | 14.4s、14.9s：全景，两人并肩站在树前，**女生**抱着礼盒；末帧画面静止 | 14.4s、14.9s：全景并肩，**男生**抱着礼盒；末帧静止 | ✓ |

结论：两版 7 个节点按时间码逐段齐全、顺序正确；唯一差异是 G/R 角色对调（女→男版取礼/递出=女生，接过/惊喜/抱礼=男生）。

## 4. 角色锚点与道具一致性（F8）

- 角色锚点（抽帧对比 18 帧）：赠礼方 G（默认男生）= 深色短发纸偶 + 绿色毛衣 + 红色围巾 + 卡其色长裤；收礼方 R（默认女生）= 棕色长发 + 米白色上衣 + 红色半裙 + 浅粉丝巾。7 镜内发型 / 服装 / 配色未变；女→男版两角色造型不变、仅角色身份对调。
- 站位：同框时始终 **G 在左、R 在右**（男→女版男左女右；女→男版女左男右）。
- 角色数量：全片仅两名纸偶；抽查帧未见同款分身、第三人、多余手指（手部为纸片铆钉结构）。
- 礼物：红色 + 金色缎带礼盒——S5 桌面取出（10.25/11.0）→ S6 递出/接过（11.8/12.2/12.65/13.2）→ S7 抱住（14.4/14.9）外观一致。
- 存放处：木质小桌 + 桌上红礼盒（另有树下小礼盒点缀）——S1 左后景（0.0/1.25）→ S4 终点（7.75/9.2）→ S5 打开处（10.25）位置与形态一致。

## 5. 缺陷清单

| ID | 级别 | 项 | 证据 | 修复建议 |
| --- | --- | --- | --- | --- |
| MP4-01 | **P0** | F5 不通过：两支 mp4 均无音轨（缺 AAC）；连带 F1 的「含 audio 流」不满足 | `ffprobe -v error -show_entries stream=codec_type -of csv=p=0 christmas-couple-reel.mp4` → `video`（仅一行）；`ffprobe -select_streams a -show_entries stream=index,codec_name -of csv=p=0` → 空；女→男版同；`format` 无 audio 元数据 | 给两支成片各接一条 AAC 音轨（`ffmpeg -i in.mp4 -f lavfi -i anullsrc=r=48000:cl=stereo -c:v copy -c:a aac -shortest -t 15 out.mp4` 静音轨，或按执行卡铺 90bpm 八音盒 BGM）；重跑 ffprobe 确认出现 `codec_type=audio / codec_name=aac`，再复验 F1、F5 与音轨无旁白 |
| MP4-02 | P3 | 3D 模板造型与 prompt.md 默认锚点口径略有差异（prompt.md 默认：男＝深色毛衣·卡其裤·无围巾、女＝米白外套·干玫瑰色围巾；3D 场景：男生也系红围巾、女生为红色半裙） | 抽帧 vs prompt.md §3 锚点表 | 7 镜内自洽、不阻断；建议在 storyboard/README 注明「3D 模板为本地渲染造型，与视频模型 prompt 锚点可不同」 |
| MP4-03 | P3 | 研发自带的校验帧覆盖不一致：`christmas-couple-reel_verify/` 4 张（1.20 / 5.40 / 9.60 / 13.80s），`christmas-couple-reel-giver-woman_verify/` 3 张（1.20 / 7.50 / 13.80s），未覆盖 checkbox §7 的 7 个节点时间码 + 首末帧 | `ls` 两个 verify 目录 | 统一用 §7 的抽帧脚本（1.25/3.5/5.5/7.75/10.25/12.65/14.4s + 0.0/14.9s）落盘 9 帧/支 |

## 6. 复核命令与证据文件

- 规格：`ffprobe -v error -show_entries format=duration,size,bit_rate -show_entries stream=index,codec_type,codec_name,profile,pix_fmt,width,height,r_frame_rate,avg_frame_rate,nb_frames -of default=nw=1 <mp4>`（两版各跑一次）。
- 音轨：`ffprobe -v error -select_streams a -show_entries stream=index,codec_name -of csv=p=0 <mp4>`；`ffprobe -v error -show_entries stream=codec_type -of csv=p=0 <mp4>`。
- 抽帧：`ffmpeg -ss <t> -i <mp4> -frames:v 1 -y f_<t>.png`（t = 0.0/1.25/3.5/5.5/7.75/10.25/12.65/14.4/14.9，另加密 2.6/4.6/6.6/9.2/11.0/11.8/12.2/13.2/13.6）。
- 证据文件（本次生成）：/tmp/qa-mp4-frames/man/f_*.png、/tmp/qa-mp4-frames/woman/f_*.png、/tmp/qa-mp4-frames/b_man/f_*.png、/tmp/qa-mp4-frames/b_woman/f_*.png；拼图 /tmp/qa-mp4-frames/sheet_man.png、sheet_woman.png、sheetB_man.png、sheetB_woman.png。
- prompt.md 静态复核（F9–F12）：`python3 scripts/prepare_brief.py --out /tmp/qa3-skill-man`、`--giver woman --out /tmp/qa3-skill-woman` 后对两份 prompt.md 做 grep 计数（见 §2 F9–F12 证据列）。
