# AiRomance · 圣诞情侣视频 SKILL · 用户输入版交付（21.0s / 6 镜）

日期：2026-12-24　依据：`.dsh/skills/christmas-couple-dance-video/SKILL.md`（最新版：21.0s / 6 镜 / 504 帧）Step 1–5、`references/qa-checklist.md`
输入：用户第 3 轮消息的 4 张照片 + 赠礼方向「男生送给女生」（`out/christmas-video/inputs/`，仅本机）
说明：本文原为 15.0s / 7 镜版交付记录；按用户「按这版 21.0s / 6 镜 重新出片」的要求，已整版更新为 21.0s 版。

## 1. 用户输入 → 落点

| 用户原话 | 文件 | 角色 | 成片里的锚点（只取特征，不贴照片像素、不换脸） |
| --- | --- | --- | --- |
| 图一（男生正面照） | `inputs/man.jpg` | G 赠礼方 · 男生 | 短黑发 + **黑框眼镜**（独立纸片，三表情片共用）+ 卡其色拉链外套 + 紫色内搭 |
| 图二（女生正面照） | `inputs/woman.jpg` | R 收礼方 · 女生 | 深棕色长直发 + 米白色毛衣 + **米白毛领**（扇贝形纸片） |
| 图三（礼物储藏） | `inputs/place.jpg` | LOC 礼物存放处 | **蓝色橙边双肩包**（模板 LOC 敞口箱改为蓝包：蓝色箱壁 + 橙色弯月饰带 + 前袋 / 拉链 + 圆顶包背 / 提手）+ 包后**米白色抽屉柜**（弯弧拉手；不带品牌字样） |
| 图四（礼物） | `inputs/gift.jpg` | GIFT 礼物 | **橙色小狐狸造型连帽毛毯**（兜帽狐狸脸 + 半眯眼 + 米白脸颊/口鼻 + 尾巴深色尾尖；不带品牌 logo / 水印） |
| 男生送给女生 | — | 方向 | 男→女（G=男生、R=女生；时间码 / 机位与模板默认版一致） |

说明：图三的办公背景（地毯 / 办公柜全景）、图四照片里的平台水印与品牌标识不进入成片；无真人五官特写、无换脸；树下礼物堆仍按 21.0s 版要求保留 16 件（含包里主角礼物）。

## 2. 产物（`out/christmas-video/`）

| 文件 | 说明 |
| --- | --- |
| `brief.json` | 归一化输入（4 项均为 `source: photo`，方向 男→女；无默认项）；`spec.duration_sec=21.0`、`spec.shots=6` |
| `prompt.md` | 视频参考包（21.0s / 6 镜 / 504 帧口径：角色表 / 身份锚点 / 中英主提示词 / 6 镜逐镜提示词 / 负向三档 / 平台速配 / 执行卡）；`{{}}` 残留 0；参考图 1–4 = man / woman / place / gift |
| `christmas-couple.mp4` | **成片**（路线 C 本机 papercraft 渲染，未上传任何平台） |
| `papercraft/` | 路线 C 场景工程（基于最新 21.0s `templates/christmas-scene/scene.js` 的用户版：纸偶配色 + 眼镜纸片 + 蓝包 / 米白柜 / 狐狸毛毯道具；默认模板未改） |
| `christmas-couple_qa/` | 成片抽帧 11 张（新时间码 7 节点 + 首末帧 + 17.0s 礼物微距 + 19.0s 惊喜反应） |
| `christmas-couple_verify/` | `capture.py --verify-frames 4` 自带校验帧（1.68 / 7.56 / 13.44 / 19.32s） |
| `inputs/` | 用户 4 张原图副本（`man.jpg` / `woman.jpg` / `place.jpg` / `gift.jpg`；只在本机） |

## 3. 成片规格实测（ffprobe）

| 字段 | 实测 |
| --- | --- |
| 文件大小 / md5 | 49,544,365 B（47.25 MiB）/ `434e5c2491d1f385cd31c0602ba27300` |
| 时长 | **21.000000 s** |
| video | h264 / High / yuv420p / **1080×1920** / `r_frame_rate=24/1` / `avg_frame_rate=24/1` / **nb_frames=504** / 21.000000 s / 18,866,009 bps |
| audio | **aac / LC / 48000 Hz / stereo / 21.000000 s / 986 帧 / 2,277 bps**（静音轨：volumedetect mean −91.0 dB、max −91.0 dB） |
| 顶层 atoms | `ftyp, moov, free, mdat`（faststart） |
| 解码 | `ffmpeg -v error -i christmas-couple.mp4 -f null -` 无报错 |

## 4. 6 节点抽帧核对（`christmas-couple_qa/`，新时间码）

| 节点 | 时间码 | 抽帧实测 | 判定 |
| --- | --- | --- | --- |
| S1 圣诞树全景 | 0.0–2.5s | 0.00 / 1.25s：大月亮居中 + 天空小雪 + 树下礼物堆 16 件；右侧蓝色双肩包（橙边）+ 包后米白抽屉柜 + 橙色狐狸毛毯露头；纸偶 G（左，卡其外套 + 黑框眼镜）/ R（右，米白毛领） | ✓ |
| S2 树下共舞 · 一镜到底 | 2.5–12.5s（10.0s） | 4.70s：双人转圈（R 背身转体，背面双面印刷为长发 / 米白上衣）；7.50s：R 单人旋身、两人面向镜头；同一中景不切镜；8 段大动作 + 3 次 360° 旋转按模板时间线完整 | ✓ |
| S3 走向礼物存放处 | 12.5–15.0s | 13.75s：两人牵手走到蓝色双肩包 / 米白抽屉柜前停稳；包内狐狸毛毯可见 | ✓ |
| S4 取出礼物 | 15.0–17.5s | 16.25s：G 在蓝包前蹲下取礼物；**17.00s 微距：双手捧起狐狸毛毯**（兜帽狐狸脸完整可辨；后面是蓝包橙边 + 白柜） | ✓ |
| S5 递出 → 接过 → 惊喜 | 17.5–19.8s | 18.65s：礼物已在 R 手中；**19.00s：R「惊喜」表情（嘴成 O）**，两人相视 | ✓ |
| S6 并肩看树顶星 · 定格 | 19.8–21.0s | 20.40s / 末帧（n=503，20.96s）：全景回到大月亮 + 树 + 礼物堆，R 抱狐狸毛毯，画面停稳定格 | ✓ |

## 5. 锚点 / 道具一致性

- 纸偶 G / R：6 镜内发型、眼镜、配色未变；同框始终 G 左 R 右；全片仅两名纸偶，无分身 / 第三人；纸偶双面印刷（360° 旋转背面也有图案）。
- 礼物：橙色狐狸毛毯同一件贯穿 S1（包里露头）→ S4（捧起）→ S5（交接 / 抱）→ S6（抱在 R 怀里）。
- 存放处：蓝色橙边双肩包 + 包后米白抽屉柜在 S1 / S3 / S4 / S6 位置与形态一致。
- 无字幕 / 水印 / 平台 logo / 品牌字样；全片无文字。

## 6. SKILL 最小自查（6 条，21.0s 口径）

- [x] `brief.json` 与 `prompt.md` 均存在，`prompt.md` 无 `{{…}}` 残留；6 镜 / 21.0s 口径（`21.0` / `21.0s` 已写入，无 15.0 / 7 镜残留）。
- [x] 参考图角色表 4 行齐全；G/R 与 `--giver man` 一致（参考图 1 = 男生、参考图 2 = 女生）。
- [x] 4 项均为用户照片（无默认头像 / 默认描述）；`本次补全` 写明「照片优先，描述只作补充」。
- [x] 6 镜时间码连续（0.0 → 21.0）；中英负向提示词在；无绝对化承诺。
- [x] 逐镜提示词含身份前缀 + 单一主运镜 + 无对白/无字幕/无背景音乐（复用已签收模板，未改模板）。
- [x] mp4 成片已产出并抽帧复核：21.0s ±0.5s（21.000s / 504 帧）、1080×1920、24fps、H.264 + AAC、6 节点 / 锚点 / 礼物一致、无水印。

## 7. 说明 / 残留

- **音轨为 AAC 静音轨**（同 docs/24 OBS-01 口径）：视频流由 `capture.py` 产出后 `-c:v copy` 补入（画面未重编码）；要带 BGM/纸声需另接 `H.setMusicRenderer` 重渲。
- **路线**：本次走 **路线 C（本机 papercraft 渲染）**，4 张照片未上传任何第三方平台；`prompt.md` 可原样用于路线 A/B（若你同意上传照片，走前会再告知发哪几个文件）。
- **本地 3D 造型 vs prompt.md 锚点**（同类 docs/23 MP4-02 的已记录差异）：`prompt.md` 由 `prepare_brief.py` 按模板生成，身份锚点为通用句「从参考图 1/2 提取：发型 / 发色 / 眼镜 / 服装主色」；本地 3D 场景已按四张照片落地为具体的眼镜 / 配色 / 蓝包白柜 / 狐狸毛毯。
- **默认模板未改动**：用户版场景在 `out/christmas-video/papercraft/scene.js`（基于最新 21.0s 模板：只改纸偶配色 + 眼镜纸片 + 蓝包白柜 / 狐狸毛毯道具），`.dsh/skills/.../templates/christmas-scene/` 保持 QA 签收版本。
- 重渲命令：
  ```bash
  cd out/christmas-video
  /tmp/cc-venv/bin/python /tmp/papercraft_probe/skills/papercraft/scripts/capture.py papercraft \
    "christmas-couple:timeline=21,24" --size reel --out "$PWD" --verify-frames 4
  ffmpeg -y -i christmas-couple.mp4 -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=48000 \
    -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 128k -ar 48000 -ac 2 -t 21 -shortest \
    -movflags +faststart christmas-couple.mux.mp4 && mv christmas-couple.mux.mp4 christmas-couple.mp4
  ```
