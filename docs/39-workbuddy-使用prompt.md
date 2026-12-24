# WorkBuddy 使用 prompt · 圣诞情侣视频 SKILL

用法：把下面「Prompt 正文」整段复制到 WorkBuddy 对话框，替换【】里的内容即可。

## Prompt 正文（复制以下整段）

```text
请安装并执行一个 Agent Skill：christmas-couple-dance-video（圣诞情侣纸艺定格短片）。

【SKILL 位置】
/Users/guochao05/gc-code/Project/hermes-workspace/projects/AiRomance/.dsh/skills/christmas-couple-dance-video/
（目录含 SKILL.md、scripts/prepare_brief.py、references/、assets/、templates/christmas-scene/）

【第 1 步 · 安装】
把上述目录复制到你的 skills 目录（如 ~/.workbuddy/skills/christmas-couple-dance-video/，或你平台规定的技能目录；若不确定位置，就保留原路径并在本会话直接读取该目录的 SKILL.md）。
安装后先完整读取 SKILL.md，严格按它的步骤执行。如路径不存在，请告诉我并向我确认 SKILL 目录位置。

【第 2 步 · 执行（我的输入）】
- 男生照片：【填照片路径；没有就写「无，用默认头像」】
- 女生照片：【填照片路径；没有就写「无，用默认头像」】
- 礼物存放处：【照片路径，或一句话描述；没有就写「无」】
- 礼物：【照片路径，或一句话描述；没有就写「无」】
- 赠礼方向：【男→女 / 女→男】（不写默认男→女）
- 接收礼物者名字：【1–12 字；不写默认「亲爱的」，会显示在片尾「圣诞快乐」正上方】

【第 3 步 · 按 SKILL 生成视频】
1. 运行 `python3 scripts/prepare_brief.py ...` 生成 brief.json + prompt.md（用法见 SKILL.md 的 Step 2；-<out> 输出目录）。
2. 按 prompt.md 生成 24.5 秒视频：路线 A 视频生成模型整段（可灵 4.0 等，见 references/video-model-notes.md）；路线 B 逐镜生成 + 按 §10 裁切表拼接；路线 C 本地 papercraft 渲染（templates/christmas-scene/ + capture.py，见 references/papercraft-adaptation.md）。
3. 按 references/qa-checklist.md 自检。
4. 交付：brief.json、prompt.md、最终 mp4 的路径，和一句「这次用了什么」的清单。
5. 如果缺视频模型 API Key 或本地渲染依赖，就把 prompt.md 交给我，并列出缺什么。

【成片要求】
1080×1920、24fps、24.5 秒；7 镜：圣诞树全景 → 共舞 10s 一镜到底（8 段大动作 + 3 次 360° 旋转）→ 走到礼物存放处 → 取出礼物 → 赠礼与惊喜 → 并肩看树顶星 → 庆祝收尾（礼盒飞到画面正中心，「圣诞快乐」纸艺大字，其正上方显示接收礼物者的名字）。
```

## 备注
- 若你只想用默认输入（不给任何照片/描述）：把上面【】里都改成「无」，名字留「【】」不动即可（默认「亲爱的」）。
- 若 WorkBuddy 只能读仓库内文件，把【SKILL 位置】换成你能访问到的同一路径或你的工作副本。
