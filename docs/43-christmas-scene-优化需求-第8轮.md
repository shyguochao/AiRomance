# 圣诞视频场景 · 优化需求（第 8 轮，用户反馈）

日期：2026-12-24　对象：`.dsh/skills/christmas-couple-dance-video/`

用户原话：「音频需要更欢快一点的版本」

## 落地要求
- 在现有 Jingle Bells BGM 基础上做**更欢快**版本：
  - 速度加快（如 ♩=156 → 176–196）；
  - 音色更明亮轻快：八音盒 / 钢片琴 / 钟琴（music box / glockenspiel）主旋律（可高八度或加倍），减少厚重 felt piano；
  - 加律动：雪橇铃 / 铃鼓（sleigh bells / tambourine）打点，断奏 / 跳跃感（bouncy），可加轻快低音；
  - 保留 24.5s、淡入淡出（0.45s / 1.5s）、不削波、AAC 48k stereo 192k；封装修订不重编码视频流（-c:v copy）。
- 两支 mp4（默认 / giver=woman）都换新 BGM；更新 README、scene.json、christmas-bgm.wav 母版；
- 保持 24.5s / 588 帧 / 7 镜 / 0 穿模；ffprobe + volumedetect 复核。