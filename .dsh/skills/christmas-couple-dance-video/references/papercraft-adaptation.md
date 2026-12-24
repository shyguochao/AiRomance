# christmas-couple-dance-video · 用 papercraft 落地（papercraft-adaptation.md）

> 上游方法参考：[xikhar/papercraft](https://github.com/xikhar/papercraft)（MIT）。它教的是「怎么把任何主题做成纸艺立体书（pop-up book）定格风」；本文件只回答：**本场景（圣诞树下 · 情侣共舞 · 取礼 · 赠礼）怎么用它落地**。
> 两条路径：**路径 A（默认，零依赖）** = 只用 `prepare_brief.py` 产出的 `prompt.md`，交给外部视频生成工具；**路径 B（可选）** = 在浏览器里用 papercraft 的 3D 模板真搭一个纸艺场景，用 `capture.py` 渲染 mp4。没装依赖就停在路径 A。

## 1. 上游仓库里该复用的文件

| papercraft 仓库路径 | 作用 | 本 SKILL 里怎么用 |
| --- | --- | --- |
| `skills/papercraft/SKILL.md` | 方法总纲：material model 12 条 laws（厚纸片 / 哑光 / 侧光 / 分层印刷 / 切边 / 微距长焦 / 配色 / 密度 / 折线运动 / 声音 / 生气 / 定格）、workflow、QA | 先读 §1 与 §4–§5；做路径 B 时当验收标准 |
| `skills/papercraft/references/look.md` | 材质与光的数值（色卡阈值、阴影、切边、虚化半径） | 纸偶 / 树 / 雪的「像纸」判据 |
| `.../references/structures.md` | 结构类型：card / cross / V-fold / boxFold / layeredCard / extrudedLayerStack / imageCard… | 圣诞树=crossCard×2；礼物与存放处=boxFold / layeredCard |
| `.../references/mechanisms.md` | hinge / crossCard / boxFold / platform / WalkField；§12 纸偶、§14 可走地面 | 纸偶关节与舞步；雪地小径 |
| `.../references/procedural-art.md` | 每件东西怎么「印刷」：`P.layer` / `P.parts` / `drawnPiece` / `P.marks` / `P.rim` | 分层印刷纸片（松绿层、缎带、围巾纹） |
| `.../references/palettes.md` §3 | 按主题派生调色板（不照搬示例 hex） | 用 storyboard §2 的圣诞色卡 |
| `.../references/motion.md` §11（films）、§12（living world） | 影片接线：`autoOpen:false`、`H.cue(t, fn)`、`H.fold`、摄像机控制、`checkContinuity`、`H.mixMood`；天气/飘落物 | 7 镜时间线 + 纸雪/纸屑 |
| `.../references/formats.md` | 画幅（9:16 / square / 4K…）、`?size=` `?aspect=` `?safe=`、`capture.py --size` | 本场景固定 `--size reel`（1080×1920） |
| `.../references/sound.md` | 纸片声与配乐（`lib/paper-sound.js` / `lib/paper-music.js`，纸声比音乐低 16–20 dB） | 可选 `--audio` |
| `.../references/three-js.md` §1,3,8,9 | three.js 引入、场景接线、测量、构建耗时 | 路径 B 必读 |
| `.../references/gallery.md` §1,9,10 & `assets/gallery/` | 质感标杆与「纸在动」示例 | 只学工艺，不搬内容 |
| `.../references/media-generation.md` / `references/image-gen.md` | 可选生成参考图 / 抠图（`scripts/extract_cutouts.py`） | 没照片时生成「纸偶参考图」再喂视频模型 |
| `assets/templates/popup-3d/index.html` | 模板页面：importmap（`three@0.187.0` CDN + `papercraft/` → assets 目录）、`?capture ?test ?mood ?diag ?ss` | 复制它，改 `scene.js` 为本场景 |
| `assets/templates/popup-3d/harness.js` | 固定 harness：renderer / 光 / 镜头 / 时钟 / 行走 / 捕获钩子 | **原样保留，不改** |
| `assets/templates/popup-3d/scene.js` | countryside 示例场景（只作写法参考） | 换成 `templates/christmas-scene/` 的 blocking 后自写 |
| `assets/lib/{paperkit-3d.js, paperkit-2d.js, paper-life.js, paper-motion.js, paper-sound.js, paper-music.js}` | kit：结构构造、层级、生命/飘落、运动、声音、音乐 | 拷进你的项目 `assets/lib/` |
| `assets/lights.json` | 灯光预设 | 暖主光 + 冷补光参考 |
| `scripts/capture.py` | 固定时钟逐帧截图 / WebCodecs → ffmpeg 封装 mp4；打印构建耗时、卡片数、页面报错 | 路径 B 的出片工具（见 §5） |
| `scripts/measure.py` / `ab_sheet.py` / `review_video.py` | 画质测量（`--palette` / `--target`）、A/B 对比、成片复查 | 视觉 QA 可选 |
| `scripts/extract_cutouts.py` / `paper_textures.py` | 把参考图抠成纸片 / 生成纸纹理 | 有照片想转纸片时的辅助 |

许可证：MIT —— 复用代码时保留上游版权与许可声明；不要把上游 gallery 的图片/示例场景当自己的成品交付。

## 2. 场景 → papercraft 结构映射

| 本场景元素 | papercraft 做法（结构 / kit） | 依据 |
| --- | --- | --- |
| 纸艺圣诞树 | 两片印刷松绿纸片按 90° 插接（crossCard；`structures.md` cross family），松绿三层明度递进；树顶星=小纸片 + 暖金 emissive | SKILL.md law 1（树是交叉平面） |
| 灯串 / 树顶星 | 小纸灯 + 暖金发光层（`H.lamp` / 发光纸片），全片只保留一处高亮源 | storyboard §2 |
| 纸雪地面 / 小径 | `H.printGround(...)` 印在地面（纸白 + 夜色纸蓝阴影）；高度靠 3–5 层嵌套平行卡纸（雪堆/雪坡），**地面保持平** | SKILL.md law 8–9 |
| 礼物存放处 LOC | 按 `brief.json` 的容器类型选结构：木柜/木桌→`boxFold`（箱体折叠 + 台面）；礼袋→`fanCard`/折页；藤篮/纸箱→`layeredCard` + 叠层纸片；打开方式（掀盖 / 抽拉 / 解缎带）做铰链或抽拉动画 | `structures.md` / `mechanisms.md` |
| 礼物 GIFT | `boxFold` 礼盒 + 1 个识别细节层（缎带/蝴蝶结/吊牌，纸片叠出）；默认礼盒只做外盒与蝴蝶结，不展示盒内 | storyboard §4 |
| 纸偶 G / R | 3.5–4 头身，每人约 10–20 张卡纸（后发 / 头 / 前发 / 躯干 / 上臂 / 前臂 / 手 / 大腿 / 小腿 / 鞋），肩肘髋膝用纸铆钉或折线（hinge）；3 个可换表情片（平静/笑/惊喜）；全片同一纸偶 | SKILL.md law 8、mechanisms §12、motion §8 |
| 起舞（waltz turn） | G/R 绕共同中心各转一圈：纸偶位移 + 关节铰链摆动；裙摆/围巾用扇折（`fanCard`）或分层纸片 + `FlapSpring` / `windSway` 轻摆 | `motion.md`（springs / puppets） |
| 纸雪 / 纸屑 / 折纸星片 | `lib/paper-life.js`（`createLife` / `H.onRestart` 让飘落物在 restart 后从 t=0 重放）；片状小纸片慢速下落 | `motion.md` §12 |
| 暖主光 + 夜色冷补 | harness `light` / `H.mixMood`；主光左前 45° 暖金，右侧夜色纸蓝补光；阴影带环境色 | storyboard §2、`look.md` |
| 7 镜镜头与转场 | `H.cue(t, fn)` 挂时间线（`createHarness({...})` 里 `autoOpen:false` + 摄像机控制），`H.restart` 回到 t=0；`capture.py` 的 `timeline=15,24` 按固定时钟逐帧 | `motion.md` §11、capture.py 文件头 |
| 定格 12fps 手感 | 时间线 24fps，每 2 帧保持同一纸偶姿态（或用 harness 时钟按 1/12 s 推进） | storyboard 规格 |

## 3. 照片 / 描述 → 纸艺元素（可执行）

1. **人物照片**（`inputs.man/woman.source == "photo"`）
   - 只提取 4 件事：① 发型 + 发色 → 纸色卡（黑棕 / 栗 / 亚麻 / 银灰）；② 眼镜 / 胡须 / 刘海；③ 服装主色与款式（毛衣 / 大衣 / 裙 / 围巾）；④ 相对身高（约 1.05:1–1.12:1）。
   - 写进 `scene.js`：调色板常量 `C` 加 `gHair/gCoat/...`，纸偶构造加 `ANCHOR` 注释（每人 1 个「一眼认出」的点：眼镜 / 卷发 / 红围巾 / 短发 + 胡须）。
   - **禁止**：把照片当 texture 贴到纸片（`imageCard` 只用于用户自己的 logo / 品牌标志这类「必须原样保留」的东西）；不做换脸；不提取皮肤质感 / 名牌 logo。
2. **默认头像**（`source == "default_avatar"`）：直接照 `assets/avatars/default-man.svg` / `default-woman.svg` 的造型——男：短发 + 深绿毛衣（#2F6B4F）+ 圣诞红围巾（#B23A32）+ 卡其裤；女：长发（#4A3526）+ 米白外套（#F6F0E6）+ 干玫瑰色围巾（#D9A3A0）。配套提示词写 `generic paper puppet, no real-person likeness`，**不做脸部大特写**。有 `--man-desc` / `--woman-desc` 时按描述改锚点（如「戴眼镜」= 加两片圆框纸片）。
3. **礼物存放处照片**（`inputs.place.source == "photo"`）：读 4 件事——容器类型（纸箱 / 礼袋 / 木柜 / 藤篮 / 树下礼盒堆）、位置（树左后 / 树右前 / 沙发旁）、主色、打开方式（掀盖 / 抽拉 / 解缎带）→ 转译为同位置的纸艺道具（可折叠盖板 / 可掀纸布）。照片拍到的门牌、全景、他人杂物**不进入画面**。
4. **礼物照片**（`inputs.gift.source == "photo"`）：读「轮廓 + 主色 + 1 个识别细节」（蝴蝶结 / 丝带 / 图案 / 吊牌）→ `boxFold` 盒体 + 1 层细节纸片；不复制 logo 与文字。S5 取出、S6 交接、S7 抱在怀里必须是**同一件**。
5. **只有文字描述**（`source == "desc"`）：按描述搭最小纸艺道具——「围巾」→ 折叠纸围巾层（干玫瑰纸 + 松绿丝带）；「水晶球」→ 纸球 + 底座纸片；「藤编篮子」→ 分层纸条编纹 + 折页提手。
6. **都没给**（`source == "default"`）：存放处 = 圣诞树下的礼物堆旁，一只敞口木箱里放着一个系红色丝带的礼盒；礼物 = 红色蝴蝶结礼盒（只拍外盒与蝴蝶结）。

## 4. 路径 B：目录与起步

```bash
# 1) 准备一个 papercraft 工程目录（<pc> = 你克隆的 xikhar/papercraft/skills/papercraft）
mkdir -p ./christmas-papercraft/assets
cp -R <pc>/assets/lib          ./christmas-papercraft/assets/lib
cp -R <pc>/assets/templates    ./christmas-papercraft/assets/templates
cp -R <pc>/assets/examples     ./christmas-papercraft/assets/examples
cp    <pc>/assets/lights.json  ./christmas-papercraft/assets/lights.json
# 2) 把本 SKILL 的 blocking 草图当构图/时间线说明，改 scene.js 为圣诞场景
cp -R .dsh/skills/christmas-couple-dance-video/templates/christmas-scene ./christmas-papercraft/christmas-scene
cp    ./christmas-papercraft/assets/templates/popup-3d/harness.js       ./christmas-papercraft/christmas-scene/harness.js
# 3) 确认 scene.js 里 import 的 'papercraft/' 指到 assets（index.html 的 importmap）
```

- `templates/christmas-scene/` 里是 **blocking 草图**（`index.html` 纯 SVG/CSS 7 镜预览 + `scene.json` 时间线/元素/调色），用来对齐构图与时码；**不是** 可直接出片的 papercraft 3D 工程。
- 真正出片：以 `assets/templates/popup-3d/` 为骨架（`harness.js` 不动），把 `scene.js` 换成自己的圣诞世界：`createHarness({ ground, view, play:false })` → `H.printGround(...)` 印雪地 → `H.popup/crossCard` 立树 → 纸偶（G/R）与雪坡 → `H.cue(t, ...)` 编排 S1–S7 → `H.setCameraController` 做 7 镜机位 → 纸雪 `createLife`。
- 依赖：Python 3 + Playwright + Chrome（`pip install playwright && playwright install chromium`）、ffmpeg / ffprobe。**本机现状**：ffmpeg/ffprobe 有，`python3 -c "import playwright"` 失败 → 渲染前先补 Playwright；没装就只交 `prompt.md`。
- 模板 index.html 从 CDN 加载 `three@0.187.0`：离线/内网环境要先本地化 three（`three-js.md` §1）。

## 5. 渲染命令示例（capture.py）

```bash
# 单帧检查（在 S1 0.0–2.5s 内取一帧，9:16 竖屏 1080×1920）
python3 <pc>/scripts/capture.py ./christmas-papercraft/christmas-scene \
  shot:time=1.2 --size reel --out frames

# 整段 15s / 24fps 竖屏成片（timeline=SEC[,FPS[,FROM]]：不靠真实时钟的编排影片）
python3 <pc>/scripts/capture.py ./christmas-papercraft/christmas-scene \
  clip:timeline=15,24 --size reel --out frames --verify-frames 4

# 带纸片声 + 八音盒/吉他配乐（纸声比音乐低 16–20 dB，--paper-ratio / --lufs 可调）
python3 <pc>/scripts/capture.py ./christmas-papercraft/christmas-scene \
  clip:timeline=15,24 --size reel --out frames --audio --verify-frames 4
```

- `--size reel` = 1080×1920；其他：`square`（1080×1080）、`1080p`（1920×1080）、`feed`（4:5）。
- `--page index.html`（默认）、`--out frames`、`--hook __papercraft`（默认）、`--png-frames`（逐帧 PNG，慢但无损）、`--safe tiktok|shorts|meta`（竖屏安全区参考线）。
- 单帧/整段命令跑完会打印构建耗时、卡片数、页面报错；报错非零退出，先修 scene.js 再重跑。
- 也可以不进 3D：`templates/christmas-scene/index.html` 是纯 SVG/CSS 的 7 镜 blocking，`python3 -m http.server` 打开即可当沟通稿（非成片）。

## 6. 硬性要求与常见坑

- **每帧都要读作「被拍下来的纸模」**：哑光无镜面、切边（细暗线 + 受光侧浅高光）、层叠印刷、tilt-shift 微距、纸片靠折线（hinge）起落，不缩放不拉伸。
- 礼物与存放处在 S1 / S4 / S5 / S6 / S7 **同款**；G / R 的纸偶锚点 7 镜不变（女→男时只是 G/R 互换，不改镜头）。
- 照片只作「角色参考」：**不做换脸、不贴照片像素**；默认头像不做脸部大特写。
- 不要照搬 papercraft 示例的 countryside 场景（它的河、桥、房子、配色都不属于本场景）；只借写法与 harness。
- 纸雪 / 纸屑要可重放（`H.onRestart`），否则 `capture.py restart` 后第二遍会丢粒子。
- 不用外部字体 / 图片素材；上游 MIT 许可与版权声明要保留。
