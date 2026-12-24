# AiRomance

通过 AI 让生活更浪漫。

## 简介

AiRomance 是一个以 AI 为核心、面向日常生活浪漫体验的项目，探索用 AI 为生活增添仪式感、惊喜与温度。

## 当前实现：圣诞情侣纸艺定格短片 SKILL

目前仓库的落地成果是一个 DSH Agent Skill：**`christmas-couple-dance-video`** —— 生成「圣诞树下，情侣翩翩起舞 → 携手走到礼物存放处 → 一方取出礼物送给另一方 → 庆祝收尾」的纸艺（pop-up book / papercraft）定格短片。

- SKILL 入口：`.dsh/skills/christmas-couple-dance-video/SKILL.md`
- 成片规格：1080×1920 · 24fps · 24.5s（588 帧）· 7 镜 · H.264 + AAC
- 成片样片：`.dsh/skills/christmas-couple-dance-video/templates/christmas-scene/christmas-couple-reel.mp4`（及 `...-giver-woman.mp4`、封面 `christmas-couple-reel_cover.png`）

### 输入（全部可选）

| 输入 | 说明 | 缺省 |
| --- | --- | --- |
| 男生 / 女生照片 | `--man-photo` / `--woman-photo` | 默认通用头像（`assets/avatars/default-*.svg`） |
| 礼物存放处 | `--place-photo` 或 `--place-desc` | 圣诞树下的礼物堆旁，一只敞口木箱 |
| 礼物 | `--gift-photo` 或 `--gift-desc` | 红色蝴蝶结礼盒 |
| 赠礼方向 | `--giver man\|woman` | 男→女 |
| 接收礼物者名字 | `--receiver-name NAME`（1–12 字） | 亲爱的（显示在片尾「圣诞快乐」正上方） |

### 输出

- `brief.json`：归一化输入 + 参考图角色表 + 镜头数据
- `prompt.md`：视频生成参考包（中/英主提示词、7 镜逐镜提示词、负向提示词、平台速配、成片执行卡）
- `christmas-couple.mp4`：成片（路线 A 视频模型整段 / B 逐镜+剪辑 / C 本地 papercraft 渲染）

### 快速开始

```bash
# 1) 生成参考包
python3 .dsh/skills/christmas-couple-dance-video/scripts/prepare_brief.py \\
  --man-photo me.jpg --woman-photo her.jpg \\
  --place-desc "圣诞树下的礼物堆旁，一只敞口木箱" --gift-desc "一条灰色围巾" \\
  --giver man --receiver-name 小雅 --out ./out/christmas-video

# 2) 本地 papercraft 渲染 / 预览（templates/christmas-scene）
python3 -m http.server 8090   # 打开 index.html；可用 ?giver=woman、?name=小雅、?t=9.5
```

### 7 镜结构（24.5s）

| 镜 | 时间 | 内容 |
| --- | --- | --- |
| S1 | 0.0–2.5s | 圣诞树全景（月亮、小雪、礼物堆） |
| S2 | 2.5–12.5s | 共舞 10.0s 一镜到底（8 段大动作 + 3 次 360° 旋转） |
| S3 | 12.5–15.0s | 携手走到礼物存放处 |
| S4 | 15.0–17.5s | 取出礼物 |
| S5 | 17.5–19.8s | 赠礼与惊喜反应 |
| S6 | 19.8–21.0s | 并肩看树顶星 |
| S7 | 21.0–24.5s | 庆祝收尾：礼盒飞到画面正中心 → 上方「圣诞快乐」纸艺大字 → 其正上方接收礼物者名字 |

### SKILL 目录

```
.dsh/skills/christmas-couple-dance-video/
├─ SKILL.md                     # 入口：何时用、输入、步骤、输出、QA
├─ scripts/prepare_brief.py     # 输入 → brief.json + prompt.md
├─ references/                  # inputs / storyboard / video-prompt-template / video-model-notes / papercraft-adaptation / qa-checklist
├─ assets/avatars/              # 默认通用头像
└─ templates/christmas-scene/   # papercraft 3D 场景（three.js，可本地渲染 mp4）+ 成片 + 抽帧 + 封面
```

## WorkBuddy 使用 prompt

见 [`docs/39-workbuddy-使用prompt.md`](docs/39-workbuddy-使用prompt.md)：整段复制即可在 WorkBuddy 里自动安装本 SKILL 并直接执行视频生成。

## 项目目标

- **宗旨**：通过 AI 让生活更浪漫。
- **路径**：打造一款 APP，能够自动根据用户的需要生成定制化的浪漫方案。

## 文档

需求、调研、方案、评审与 QA 记录见 `docs/`。
