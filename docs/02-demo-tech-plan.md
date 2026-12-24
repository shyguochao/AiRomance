# AiRomance · Demo v0 技术方案

> 日期：2026-12-24 ｜ 作者：rd-engineer ｜ 状态：待评审
> 约束来源：`docs/02-产品定义结论.md`（先不做 APP、先验证场景；浏览器可跑的 Web 演示；无账号 / 无数据库 / 无模型 Key）。

## 1. Demo 形态与技术栈

| 项 | 选择 | 理由 |
| --- | --- | --- |
| 形态 | 单页 Web 演示，移动端视口优先（390px 设计基准），桌面居中卡片布局 | 满足「浏览器里能跑」，也贴合未来 APP 的竖屏体验 |
| 技术栈 | **纯静态 HTML + CSS + 原生 ES Modules JS，零依赖、零构建** | 无需 Node/安装依赖，任何队员可改；比 Vite+React 少一层脚手架，评审当天即可跑 |
| 启动 | `python3 -m http.server 8080` 后打开 `http://localhost:8080` | 必须走 http：ES Modules 在 `file://` 下被浏览器拦截 |
| 持久化 | 仅 `localStorage`（本机、可清除），无后端、无数据库 | 隐私优先：输入与方案不出本机 |
| 升降级 | 如后续交互复杂度上升，可按模块平迁 Vite + React（逻辑层已是纯函数，无痛） | 不在 v0 支付这项成本 |

### 文件结构

```
index.html                 # 单页骨架：输入区 / 生成按钮 / 方案区
assets/styles.css          # 设计 token + 响应式布局（token 由美术指导给）
src/main.js                # 入口：状态机 输入 -> 生成中 -> 方案 -> 重生成
src/form.js                # 表单渲染、字段联动、校验提示
src/render.js              # 方案渲染：概览 / 时间线 / 预算 / 清单 / Plan B
src/store.js               # localStorage 读写 + 一键清除
src/generator/index.js     # 唯一入口 generatePlan(input) -> Promise<Plan>（引擎切换）
src/generator/rules.js     # 预算分配、时长裁剪、忌口过滤、自检
src/generator/templates.js # 场景模板 + 文案片段库
src/generator/seed-data.js # 地点类型 / 礼物 / 台词 / 偏好标签 种子数据
src/generator/local.js     # v0 本地规则引擎实现
src/generator/llm.js       # v1 占位：POST /api/generate，schema 校验失败回落 local
src/schema.js              # 数据模型常量 + validateInput / validatePlan
qa/                        # 测试用例集（qa-engineer 维护，本方案只留位）
```

## 2. 数据模型

### 2.1 输入 `PlanInput`（4 类场景通用）

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `scene` | enum | 是 | `couple_daily` 日常惊喜 / `anniversary` 纪念日 / `confession` 表白追求 / `festival` 节日营销 / `gift` 送礼 |
| `relation` | enum | 是 | `partner` 恋人 / `spouse` 配偶 / `crush` 心仪对象 / `family` 家人 / `friend` 朋友 / `client` 客户 |
| `date` `startTime` `durationMin` | string / int | 是 | 可用日期、起始时段、可用时长（60/180/360/全天） |
| `budget` | int | 是 | 预算上限（CNY），硬约束 |
| `city` `area` | string | 否 | 城市 / 可活动范围（v0 不接真实 POI，仅作文案占位） |
| `indoorOnly` | bool | 否 | 受天气/限制只室内 |
| `likes` | string[] | 否 | 偏好标签：`flowers` `foodie` `movie` `outdoor` `art` `game` `music` `photo` `handmade` `surprise` |
| `dislikes` | string[] | 否 | 不喜欢 / 忌口 / 过敏（**硬过滤**，方案中绝不出现） |
| `vibe` | enum | 否 | `warm` 温柔 / `playful` 俏皮 / `quiet` 安静 / `grand` 隆重 |
| `mustInclude` `mustExclude` | string | 否 | 自由文本补充项 |
| `seed` | string | 否 | 可复现随机种子（QA 用；不传则由输入 hash 派生） |

### 2.2 输出 `Plan`（方案 JSON）

```jsonc
{
  "meta": { "id": "p_xxx", "scene": "anniversary", "title": "…", "summary": "一句话钩子",
            "vibe": ["温柔","仪式感"], "engine": "local-rules@0.1", "seed": "…" },
  "budget": { "total": 500, "currency": "CNY",
              "breakdown": [ { "item": "晚餐", "amount": 260 }, { "item": "礼物", "amount": 180 }, { "item": "杂项", "amount": 40 } ] },
  "timeline": [{
    "id": "s1", "time": "18:30", "durationMin": 90, "title": "…",
    "place": { "name": "…（建议类型）", "type": "indoor|outdoor|home", "bookable": false },
    "action": "具体做什么（可照做）",
    "lines": ["可说的一句话（可选）"],
    "items": ["需要准备/购买的东西"],
    "budget": 260, "why": "命中你的偏好: foodie",
    "fallback": "该步失败时的替代动作"
  }],
  "planB": { "trigger": ["下雨","排队久","临时加班"], "changes": ["…"] },
  "checklist": ["提前 1 天预订…"],
  "warnings": [],                       // 预算不足 / 时长不够 / 偏好无匹配 时给出
  "disclaimer": "地点与价格为示意，请以实际为准"
}
```

约束：`sum(breakdown) == budget.total <= input.budget`；`timeline` 步数按 `durationMin` 取 2–6 步；每步必带 `fallback`。

## 3. 「AI 生成」实现策略

### 3.1 v0 本地规则引擎（5 步流水线，纯函数，可复现）

1. **归一化校验**：`validateInput` 补齐默认值；预算分档 `<100 / 100–300 / 300–800 / 800+`；时长映射步数（60min→2 步，180→3，360→4，全天→5–6）。
2. **定骨架**：`templates.js` 中每个 `scene` 有 2–3 条时间轴骨架（如 `anniversary`：铺垫 → 主餐 → 礼物仪式 → 收尾）；按可用时长与 `indoorOnly` 裁剪/替换步骤。
3. **填内容（个性化）**：
   - `likes` → 选地点类型 / 活动 / 礼物（`foodie`→探店，`outdoor`→公园野餐，`handmade`→手作）；未命中则用场景默认值并记一条 `warnings`。
   - `dislikes` + 忌口 → **硬过滤**黑名单（餐厅类型、食材、礼物），过滤后为空则回退安全选项。
   - 预算分配：档位比例模板（如 300–800：主餐 50% / 礼物 30% / 杂项 20%），取整到 10 元；若 `sum > budget` 则自动降档重算，仍超则写 `warnings`。
   - 文案：`templates.js` 按 `scene × vibe × relation` 分片，短句拼接 + 用户输入词（称呼、纪念日、共同回忆）替换；同方案内台词去重，禁土味长句与营销腔。
4. **稳定随机**：`seed = input.seed || hash(input)`，候选集合用种子选一 → **同输入同方案**，便于 QA 断言；无 `seed` 时点「换一个方案」递增 `seed` 即可重排。
5. **自检**：`validatePlan` 检查预算、忌口、时长、必含/必排；`planB` 至少给 2 条触发条件。

### 3.2 未来接真实 LLM 的接口（v0 就留好）

- 唯一入口：`generatePlan(input, { engine }): Promise<Plan>`；`engine = 'local' | 'llm'`，默认读 URL 参数 `?engine=llm`，默认 `local`。
- Provider 契约：`{ name, generate(input): Promise<Plan> }`。`local.js` 与 `llm.js` 同签名，上层 `main.js / render.js` 不感知引擎。
- `llm.js` 流程：拼 prompt（系统提示 + `PlanInput` 字段说明 + 输出 JSON Schema 示例）→ `POST /api/generate` → `validatePlan` 校验 → 失败**自动回落 local**，并在 `meta.engine` 标注 `llm` 或 `local(fallback)`。
- 安全：API Key 只能放服务端 `/api/generate`（v1 新增一个薄代理即可），前端不存 Key；无 Key 时 `llm` 引擎直接回落 `local`。

## 4. v0 范围与工作量

### 做（v0）
- 5 类场景的表单输入 + 校验 + 默认值；移动端优先的响应式单页。
- 本地规则引擎生成完整 `Plan`：标题/摘要、时间线（含地点类型、动作、台词、物品、分步预算、Plan B）、预算汇总、清单、warnings。
- 方案展示页面 + 「换一个方案」（换 seed）+ 每一步「换一步」（局部重排，可选）。
- 一键复制方案为纯文本；`localStorage` 保存最近 1 份 + 清除数据。
- 暴露 `window.__airomance = { generatePlan, validatePlan }` 供 QA 写断言用例（不依赖 DOM）。

### 不做（v0）
- 不做账号、登录、后端服务、数据库、多端同步；不做 App 打包 / 小程序。
- 不接真实 LLM、不接真实 POI / 电商 / 日历 / 支付；地点与价格为示意文案。
- 不做分享海报、收藏夹、多方案对比、多语言、深色模式（留给 v1，等视觉方案定了再说）。
- 不做伴侣共享 / 双人协作 / 提醒推送。

### 工作量估计（1 名研发，合计约 2.5–3 人日）

| 任务 | 估时 | 依赖 |
| --- | --- | --- |
| 页面骨架 + 表单 + 校验 + 状态机 | 0.5 d | 视觉 token（可先用占位样式） |
| 生成引擎：schema + 规则 + 模板库 + 种子数据 | 1.0 d | 本方案评审通过 |
| 方案渲染 + 响应式 + 复制/本地保存 | 0.5 d | 视觉定稿（方向稿即可） |
| LLM 接口占位 + `validatePlan` + 自检 | 0.25 d | — |
| 与 QA 用例联调 + 验收修复 | 0.5 d | qa/ 用例集 |

### 验收口径（与 QA 对齐）
- 给定 `seed` 同输入输出一致；`budget` 不超限；`dislikes`/忌口词在方案中零出现；时长与步数匹配。
- 5 类场景各 1 条端到端用例通过；移动端 390px 无横向滚动。

## 5. 待评审确认
1. 技术栈选「纯静态零构建」是否接受（vs Vite+React）？
2. 5 类场景是否一致重要，还是 v0 收敛到 3 类（`couple_daily` / `anniversary` / `confession`）？
3. `city / area` 在 v0 只做文案占位是否可接受？
