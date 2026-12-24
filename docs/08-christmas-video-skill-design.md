# AiRomance · 圣诞情侣视频 SKILL 设计（v0）

日期：2026-12-24

## 1. 目标

参考 https://github.com/xikhar/papercraft（纸艺/立体书定格风 agent skill），做一个收敛到单一场景的视频 SKILL：

> 在圣诞树下，情侣翩翩起舞，携手走到礼物存放处，男生取出礼物给到女生（或女生给到男生）。

用户使用时提供：男女照片（无 → 默认通用头像）、礼物存放处照片或简要描述、礼物照片或简要描述；SKILL 用这些输入作为生成视频的参考。

## 2. 对 papercraft 的调研结论

- 仓库结构：`skills/papercraft/{SKILL.md, references/*.md, scripts/*.py, assets/{lib,templates,gallery}}`；MIT。
- 3D 路径：`assets/templates/popup-3d/{index.html, harness.js, scene.js}` + `assets/lib/paperkit-3d.js` 等；
- 视频渲染：`scripts/capture.py`（Chrome headless 逐帧 + ffmpeg 封装），支持 `timeline=SEC[,FPS]`、`--size reel|square|1080p` 等；
- 本机：ffmpeg/ffprobe 可用，Chrome 可用，python playwright 未安装（渲染前需确认可跑）。

## 3. SKILL 设计（落地位置）

`.dsh/skills/christmas-couple-dance-video/`（DSH 项目级 skill 发现路径：`<projectRoot>/.dsh/skills/<name>/SKILL.md`，name 需 kebab-case）

```
.dsh/skills/christmas-couple-dance-video/
  SKILL.md                       # 入口：何时用、输入、步骤、参考文件
  references/
    inputs.md                    # 输入清单与缺省规则（产品体验员）
    storyboard.md                # 分镜与视觉（美术指导）
    video-prompt-template.md     # 视频生成提示词模板（中/英）
    papercraft-adaptation.md     # 如何用 papercraft 方法实现（纸艺场景/渲染）
    qa-checklist.md              # 验收标准与用例（测试工程师）
  scripts/
    prepare_brief.py             # 归一化输入 → brief.json + prompt.md（视频参考包）
  assets/
    avatars/default-man.svg, default-woman.svg   # 默认通用头像
  templates/christmas-scene/     # （可选）papercraft 3D 场景模板
```

## 4. 输入（待 inputs.md 细化）

| 输入 | 必填 | 缺省 |
| --- | --- | --- |
| 男生照片 | 否 | 默认通用头像 default-man.svg |
| 女生照片 | 否 | 默认通用头像 default-woman.svg |
| 礼物存放处照片 / 描述 | 否 | 无照片用描述；无描述用默认描述 |
| 礼物照片 / 描述 | 否 | 无照片用描述；无描述用默认描述 |
| 赠礼方向 | 否 | 男→女（可选 女→男） |

## 5. 输出（视频参考包）

1. `brief.json`：归一化后的输入（照片路径或默认头像、描述文本、赠礼方向）。
2. `prompt.md`：分镜表 + 主提示词（中/英）+ 每个镜头的提示词 + 参考图角色表（谁是谁）+ 负向提示词。
3. （可选）papercraft 场景 → `capture.py` 渲染 mp4。

## 6. 分镜骨架（美术指导细化）

- 0.0–2.5s　圣诞树全景（暖灯、雪、礼物存放处）
- 2.5–6.0s　情侣在树下翩翩起舞
- 6.0–9.0s　携手走到礼物存放处
- 9.0–12.0s　其中一人取出礼物
- 12.0–15.0s　递出礼物，对方接过、惊喜反应，收尾

## 7. 分工

- 美术指导 → `references/storyboard.md`（分镜、视觉、配色）
- 产品体验员 → `references/inputs.md`（输入与默认值、示例、话术）
- 测试工程师 → `references/qa-checklist.md`（验收与用例）
- 研发工程师 → SKILL.md、scripts、assets、papercraft 场景模板（待 DEMO v0 完成后）
- 队长 → 汇总、审核、交付
