# 圣诞视频场景 · 优化需求（第 7 轮，用户反馈）

日期：2026-12-24　对象：`.dsh/skills/christmas-couple-dance-video/`

用户原话：「需要继续调整，视频增加圣诞节的BGM」

## 落地要求
- 给成片加**圣诞主题 BGM**（可用公版传统圣诞曲，如 Jingle Bells / We Wish You a Merry Christmas，八音盒 / 铃铛 / 钢琴音色；由 papercraft `lib/paper-music.js` 或自合成）
- 时长 24.5s，与画面匹配，带淡入/淡出，不削波；可叠 papercraft 纸声（plap/steps）作为点缀（paper 比 music 低 16–20 dB）
- 音频流：AAC 48kHz stereo；替换目前静音轨；`volumedetect` mean 不再是 −91 dB
- 视频流尽量不变（`-c:v copy` 重新封装或 capture.py --audio 重渲均可），保持 24.5s / 588 帧 / 7 镜 / 0 穿模
- 两支 mp4（默认 / ?giver=woman）都要有 BGM；更新 README、scene.json
