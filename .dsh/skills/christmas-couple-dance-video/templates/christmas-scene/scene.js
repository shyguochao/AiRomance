// christmas-scene / scene.js
// 圣诞情侣纸艺短片 · papercraft 3D 立体书场景（21.0s / 9:16 / 6 镜 / 24fps）。
// 上游：xikhar/papercraft（MIT，Copyright (c) 2026 Shikhar；见 LICENSE.papercraft）。harness.js 原样保留，
// kit 在 ./lib/（paperkit-3d / paperkit-2d / paper-life / paper-motion / paper-sound）。three.js r187 本地化在 ./lib。
// 角色记法：G = 赠礼方，R = 收礼方。默认 G=男生、R=女生；?giver=woman 时 G/R 对换（分镜 / 时间码 / 机位不变）。
// URL：?giver=woman  ?t=9.5 定格某一秒  ?play=0 停在 0s  ?capture（capture.py 用）。
// 第 1 轮用户反馈：天空小雪（life box 抬到天上 + motes 近景雪）、地面更多积雪（16 个三层雪堆 + 印刷雪斑）、
// 月亮更大更靠中间、共舞 4.0s→8.0s（总 19.0s，新时间码见 §8）、树下礼物堆 15 个（堆叠 + 散落 + 箱内）、
// 礼物存放处改成树下的木收纳箱（prismFold 敞口箱），取礼 / 递礼动线与 7 镜机位随新位置调整。
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';

const Q = new URLSearchParams(location.search);
const GIVER_WOMAN = String(Q.get('giver') || 'man').toLowerCase() === 'woman';
const DUR = 24.5;        // 总时长（第 4 轮反馈：加 S7 庆祝收尾 21.0–24.5；7 镜）
const HOLD = 24.1;       // S7 末 0.4s 定格
const DEG = Math.PI / 180;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const sm = (a, b, t) => { const k = clamp01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
const seq = (t, keys) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; return mix(va, vb, sm(a, b, t)); }
  return keys[keys.length - 1][1];
};
const D2 = P2.draw2;

// ---- 圣诞色卡（storyboard §2，低饱和纸色） ----------------------------------------------------------------------
const C = {
  snow: '#F6F0E6', cream: '#EFE6D6',
  pineDeep: '#1F4A3A', pine: '#2F6B4F', sage: '#8FB39A',
  red: '#B23A32', darkRed: '#7E2622', brick: '#C9614B',
  gold: '#E3B25C', candle: '#F2D08A',
  kraft: '#A87C55', brown: '#5A3E2B',
  night: '#22344A', teal: '#2E4756',
  rose: '#D9A3A0',
};

// ---- 舞台几何（世界单位；1 单位 ≈ 1cm 卡纸；纸偶高 ~4.4，树高 ~16） -------------------------------------------
const TREE = { x: 5.9, z: -5.5, yaw: 0.5, top: 15.8 };
// 礼物存放处 LOC：圣诞树下的木收纳箱（prismFold 敞口箱，和礼物堆一起）
const LOC = { x: 6.15, z: -2.60, yaw: -0.16, w: 2.9, d: 1.8, h: 0.95 };
const DANCE = { x: -1.4, z: 2.35 };
const ORBIT = 0.88;
const START = { G: [DANCE.x - ORBIT, DANCE.z], R: [DANCE.x + ORBIT, DANCE.z] };
const END = { G: [4.95, -1.15], R: [6.65, -1.15] };       // 树下收纳箱前，两人并排同一 z（间距 1.70；交接在正前方同一平面）
const PAIR_SPIN = { start: 4.05, end: 5.35 };              // ② 双人转圈 360°（1.3s，整对绕 DANCE 中点转一圈）
const WALK_T = { G: [12.55, 14.9], R: [12.55, 14.9] };    // S3 两人并排同进度走向树下的收纳箱
// S7 庆祝（21.0–24.5）：礼盒飞到画面正中（= 相机 target C7）、放大 2.4×、悬停；上方「圣诞快乐」
const C7 = { x: 5.8, y: 6.14, z: -1.6 };                  // S7 相机 target 视角中心 → 礼盒中心落点
const S7_SCALE = 2.4;
const STAGE = { x0: -9.2, x1: 11.4, z0: -11.0, z1: 4.6 };  // 舞台页放宽到 x=11.4，把树下的礼物堆也包进来
const GIFT_S = 0.66;                        // 礼盒纸片缩放（宽 1.42 / 高 1.29，抱在胸前不挡脸）
const GIFT0 = { x: 5.72, y: 0.32, z: -1.98 };   // GIFT 起始：收纳箱里（箱沿 0.95 高，礼盒顶 1.6 → 露出箱口）

// =====================================================================================================================
// harness（固定件，原样使用）：9:16 画幅锁定 1080x1920，autoOpen:false（我们自己排 15s 时间线）
// =====================================================================================================================
const H = createHarness({
  size: [1080, 1920],
  ground: '#12202c', stock: '#f8f2e8',
  bounds: { x0: -26, x1: 26, z0: -18, z1: 22 },
  view: { pitch: 14, dist: 56, target: [0.4, 7.9, -1.8], fov: 26 },
  autoOpen: false, roam: true, crossTurn: 40,
  // 暖主光（左前上方 ~45°）+ 右侧夜色纸蓝冷补；阴影带夜蓝紫环境色（storyboard §2）
  light: {
    target: new THREE.Vector3(0, 2, -3), key: '#ffd9a8', keyIntensity: 3.05,
    keyDir: [-0.86, 0.62, 0.45], fill: '#7a90c2', fillIntensity: 1.15, fillDir: [0.74, 0.32, 0.5],
    sky: '#455a80', ground: '#131d2a', skyIntensity: 0.7,
    shadowExtent: 44, distance: 105, mapSize: 4096, leak: '#2a2338', softness: 0.28, maxPenumbra: 1.6,
  },
  lens: {
    exposure: 0.96, contrast: 1.12, saturation: 1.0, tint: [1.02, 0.99, 0.97],
    shadowTint: '#2a2438', shadowLift: 0.05,
    haze: '#243348', hazeStart: 42, hazeEnd: 130, hazeAmount: 0.28,
    vignette: 0.11, vignetteColor: '#0c1420', grain: 0.013,
    focusBand: 0.2, ramp: 0.26, maxBlur: 10, ao: 1.0, aoRadius: 1.8, aoTint: '#1e2a44',
  },
});

// =====================================================================================================================
// 1 · 印刷地面：纸雪 + 撕边小径 + 夜色书页框（立体书舞台）
// =====================================================================================================================
const PATH = P2.pathLine([[-1.5, 5.6], [-2.5, 3.5], [-4.1, 1.5], [-5.9, -0.3], [-7.2, -2.4]], { step: 0.5 });

H.printGround(({ g, W, H: GH, ppu, X, Z, rnd, washes, torn, bandOf, drifts }) => {
  washes([C.snow, C.snow, C.cream, '#E8EFF3', '#DAE5EE']);
  // 树后与桌后的夜色纸蓝冷影（撕边纸块）
  torn([[-3.0, -9.2], [12.6, -9.2], [12.6, -2.4], [-3.0, -3.2]], 'rgba(46,71,86,0.20)');
  torn([[-12.5, -8.6], [-4.5, -8.2], [-4.5, -3.4], [-12.5, -3.8]], 'rgba(46,71,86,0.16)');
  // 积雪斑块：撕边的厚白纸片铺在雪地上（第 1 轮反馈：地上要有明显积雪）
  const blob = (cx, cz, rx, rz, n = 22) => {
    const q = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, w = 1 + 0.12 * Math.sin(a * 3 + cx) + 0.07 * Math.sin(a * 5 + cz); q.push([cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w]); }
    return q;
  };
  for (const [cx, cz, rx, rz] of [[-6.2, -1.4, 4.0, 2.1], [3.2, 1.4, 3.2, 1.6], [8.4, -3.0, 3.6, 1.9], [-8.4, -3.6, 3.2, 1.8], [0.6, -6.8, 4.2, 2.0], [-2.6, 1.2, 4.4, 2.0], [9.6, 1.4, 3.6, 1.8], [4.4, 3.3, 4.0, 1.6], [1.6, -4.6, 4.6, 2.0]])
    torn(blob(cx, cz, rx, rz), '#FBF7F0', 'rgba(255,253,248,0.9)');
  // 纸雪小径：撕边的淡蓝白纸带
  torn(bandOf(PATH.pts, 1.05), '#EDF3F6', 'rgba(255,252,246,0.85)');
  // 立体书舞台边框：内页 = 纸雪舞台，页外 = 夜色书封（S7 拉远时露出来）
  const sx0 = X(STAGE.x0), sz0 = Z(STAGE.z0), sx1 = X(STAGE.x1), sz1 = Z(STAGE.z1);
  g.save();
  g.fillStyle = P2.rgba(C.night, 0.97);
  g.beginPath(); g.rect(-2, -2, W + 4, GH + 4); g.rect(sx0, sz0, sx1 - sx0, sz1 - sz0); g.fill('evenodd');
  g.restore();
  g.strokeStyle = P2.rgba(C.gold, 0.72); g.lineWidth = 0.1 * ppu;
  g.strokeRect(sx0 + 0.32 * ppu, sz0 + 0.32 * ppu, sx1 - sx0 - 0.64 * ppu, sz1 - sz0 - 0.64 * ppu);
  g.strokeStyle = P2.rgba(C.candle, 0.42); g.lineWidth = 0.04 * ppu;
  g.strokeRect(sx0 + 0.58 * ppu, sz0 + 0.58 * ppu, sx1 - sx0 - 1.16 * ppu, sz1 - sz0 - 1.16 * ppu);
  // 雪粒 / 星点（成簇）
  drifts((x, y) => {
    const r = (0.03 + rnd() * 0.035) * ppu;
    g.fillStyle = rnd() < 0.55 ? 'rgba(255,255,255,0.8)' : 'rgba(46,71,86,0.32)';
    g.beginPath(); g.ellipse(x, y, r * 1.5, r, rnd() * 3, 0, 7); g.fill();
  }, { n: 2400, inside: 0.6, outside: 0.0 });
}, { ppu: 18, seed: 31 });

// =====================================================================================================================
// 2 · 后景：夜色天幕 + 雪丘 + 松林（三层纸片，一块铰链）
// =====================================================================================================================
const skyPts = [[-17, 0], [17, 0], [17, 24.6], [12, 25.4], [6, 24.8], [0, 25.8], [-6, 25.0], [-12, 25.6], [-17, 24.6]];
const hillPts = [[-17, 0], [17, 0], [17, 3.0], [13, 4.2], [9, 3.4], [4, 5.0], [0, 4.0], [-4, 5.2], [-9, 3.6], [-13, 4.6], [-17, 3.4]];
const pinePts = P2.fromDrawing((g) => {
  D2.rect(g, -17, 0, 34, 0.7);
  const tri = (x, w, h) => D2.poly(g, [[x, h], [x + w / 2, 0.3], [x - w / 2, 0.3]]);
  tri(-13.4, 3.6, 5.6); tri(-9.6, 2.9, 4.2); tri(-5.9, 3.4, 6.2); tri(-1.9, 2.7, 3.8); tri(2.1, 3.3, 5.4); tri(6.0, 2.8, 4.4); tri(9.9, 3.5, 6.0); tri(13.8, 2.9, 4.0);
}, { w: 34.4, h: 7.2, res: 15, simplify: 1.0, name: 'pines' });
const skyPaint = (P) => {
  const { g, box } = P;
  P.gradient(P2.shade(C.night, 0.14), P2.shade(C.night, -0.3), 0.05);
  P.marks('dot', { color: C.candle, alpha: 0.8, size: 0.0075, density: 0.9, region: { ...box, y0: box.y0 + box.h * 0.26 } });
  P.marks('dot', { color: C.snow, alpha: 0.5, size: 0.0055, density: 0.6, region: { ...box, y0: box.y0 + box.h * 0.32 } });
  P.draw((gg) => {
    // 月亮：半径 1.15 → 2.05，位置从左 (-9.2) 移到画面中间偏左 (-1.6, 13.6)；
    // 树顶星在 x 5.9 / y 15–17.3，两者不重叠
    gg.fillStyle = P2.rgba(C.candle, 0.12);
    gg.beginPath(); gg.arc(-1.6, 13.6, 2.8, 0, 7); gg.fill();
    gg.fillStyle = P2.rgba(C.candle, 0.96);
    gg.beginPath(); gg.arc(-1.6, 13.6, 2.05, 0, 7); gg.fill();
    gg.fillStyle = P2.rgba(P2.shade(C.candle, -0.14), 0.42);
    gg.beginPath(); gg.arc(-2.35, 13.2, 0.62, 0, 7); gg.fill();
    gg.fillStyle = P2.rgba(P2.shade(C.candle, -0.14), 0.36);
    gg.beginPath(); gg.arc(-0.95, 14.15, 0.4, 0, 7); gg.fill();
    gg.fillStyle = P2.rgba(P2.shade(C.candle, -0.2), 0.3);
    gg.beginPath(); gg.arc(-0.8, 12.75, 0.3, 0, 7); gg.fill();
  });
  P.innerShade(P2.shade(C.night, -0.55), { alpha: 0.4, blurPx: 12 });
};
const hillPaint = (P) => {
  P.gradient('#DCE7EE', '#B7C9D7', 0.1);
  P.marks('dot', { color: '#FFFFFF', alpha: 0.7, size: 0.02, density: 0.6 });
  P.innerShade('#7f9bb0', { alpha: 0.4, blurPx: 10 });
};
const pinePaint = (P) => {
  P.gradient(P2.shade(C.pineDeep, 0.1), P2.shade(C.pineDeep, -0.35), 0.1);
  P.marks('dot', { color: P2.shade(C.pine, 0.3), alpha: 0.35, size: 0.03, density: 0.5 });
  P.innerShade(P2.shade(C.pineDeep, -0.6), { alpha: 0.4, blurPx: 8 });
};
const skyNode = layeredCard([
  { pts: skyPts, paint: skyPaint },
  { pts: hillPts, paint: hillPaint, z: 0.5 },
  { pts: pinePts, paint: pinePaint, z: 1.0 },
], H.cardOpts(-1, -12.4, 1, null, 0.42));
H.popup(null, null, { node: skyNode, height: 26, x: -1.0, z: -12.4, yaw: 0, res: 0.42 });

// =====================================================================================================================
// 3 · 纸艺圣诞树（两片松绿纸片按 90° 插接 crossCard）+ 树顶星 + 三串灯
// =====================================================================================================================
const treePts = P2.fromDrawing((g) => {
  D2.rect(g, -0.62, 0, 1.24, 1.8, 0.06);
  D2.poly(g, [[0, 6.6], [5.3, 0.9], [-5.3, 0.9]]);
  D2.poly(g, [[0, 11.4], [4.15, 5.2], [-4.15, 5.2]]);
  D2.poly(g, [[0, 15.8], [2.85, 10.2], [-2.85, 10.2]]);
}, { w: 11.2, h: 16.4, res: 30, simplify: 0.9, name: 'tree' });
const treePaint = (P) => {
  P.gradient(P2.mix(C.pine, C.sage, 0.22), C.pineDeep, 0.08);
  P.felt(0.5);
  // 三层纸枝（松绿明度递进）
  P.layer((gg) => {
    gg.lineCap = 'round'; gg.lineJoin = 'round'; gg.lineWidth = 0.34;
    const tiers = [[2.0, 7.2, 4.5], [6.4, 12.2, 3.4], [11.0, 15.6, 2.2]];
    for (const [yBot, yTop, hw] of tiers) {
      for (let j = 0; j < 5; j++) {
        const y = mix(yBot, yTop, j / 4.6), w = hw * (1 - ((y - yBot) / (yTop - yBot)) * 0.86);
        gg.beginPath(); gg.moveTo(-w, y + 0.55); gg.quadraticCurveTo(-w * 0.42, y - 0.15, 0, y + 0.1);
        gg.quadraticCurveTo(w * 0.42, y - 0.15, w, y + 0.55); gg.stroke();
      }
    }
  }, P2.rgba(C.sage, 0.44), { shadow: 0.5, lip: 0.5, shade: 0.3 });
  P.marks('dot', { color: P2.shade(C.pineDeep, -0.3), alpha: 0.3, size: 0.015, density: 0.8 });
  P.innerShade(P2.shade(C.pineDeep, -0.55), { alpha: 0.42, blurPx: 12 });
};
// 树在各高度的半宽（与 treePts 三层三角一致）—— 灯串与挂饰都贴着树形排布
const treeHW = (y) => {
  const t1 = (y >= 0.9 && y < 6.6) ? 5.3 * (1 - (y - 0.9) / 5.7) : 0;
  const t2 = (y >= 5.2 && y < 11.4) ? 4.15 * (1 - (y - 5.2) / 6.2) : 0;
  const t3 = (y >= 10.2 && y < 15.8) ? 2.85 * (1 - (y - 10.2) / 5.6) : 0;
  return Math.max(t1, t2, t3);
};
const treeH = H.popup(treePts, treePaint, { x: TREE.x, z: TREE.z, yaw: TREE.yaw, cross: true, sway: 0.3, edge: 0.09, res: 0.7 });

// 树顶星（暖金发光纸片）
const starPts = (() => {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.52 : 1.18; p.push([Math.cos(a) * r, 1.25 + Math.sin(a) * r]); }
  return P2.fromDrawing((g) => { D2.poly(g, p); }, { w: 2.5, h: 2.6, res: 44, name: 'star' });
})();
const starPaint = (P) => {
  P.gradient(P2.shade(C.candle, 0.1), C.gold, 0.2);
  P.innerShade('#8a5a1e', { alpha: 0.4, blurPx: 6 });
  P.glow((gc) => { gc.beginPath(); P.pts.forEach(([x, y], i) => (i ? gc.lineTo(x, y) : gc.moveTo(x, y))); gc.closePath(); gc.fill(); });
};
const starMesh = makeCard(starPts, { paint: starPaint, paper: H.paper, thickness: 0.09, edgeWidth: 0.07, pxPerUnit: 48, seed: 811, back: 'kraft', glow: 2.6 });
starMesh.position.set(TREE.x + 0.05, 15.05, TREE.z + 0.3);
starMesh.rotation.y = 0.14;
H.scene.add(starMesh);

// 灯串：三串小纸灯，沿树螺旋排布；emissive 逐串点亮（S1 自下而上，S7 再微亮）
const bulbPts = P2.fromDrawing((g) => { D2.ell(g, 0, 0.22, 0.2, 0.2); }, { w: 0.46, h: 0.48, res: 60, name: 'bulb' });
const bulbPaint = (P) => {
  P.fill(C.candle);
  P.innerShade(P2.shade(C.gold, -0.3), { alpha: 0.45, blurPx: 5 });
  P.glow((gc) => { gc.beginPath(); gc.arc(0, 0.22, 0.2, 0, Math.PI * 2); gc.fill(); });
};
function bulbString(y0, y1, n, phase, seed) {
  const base = makeCard(bulbPts, { paint: bulbPaint, paper: H.paper, thickness: 0.05, edgeWidth: 0.035, pxPerUnit: 44, seed, back: false, glow: 2.4 });
  const gm = new THREE.Group(); gm.name = 'bulbs';
  const local = [];
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n, y = mix(y0, y1, k), ang = phase + k * Math.PI * 3.2;
    const r = 1.5 + 2.5 * (y / 16);
    const hw = treeHW(y) * 0.84;
    const u = Math.cos(ang) * Math.min(hw, r * 0.92);
    const m = i === 0 ? base : base.clone();
    m.position.set(u, y, 0.36 + 0.05 * Math.sin(ang * 1.7));
    gm.add(m); local.push([u, y]);
  }
  treeH.pivot.add(gm);              // 挂到树牌下：随树轻摆，且始终在树牌前面（不再有灯飘到树外 / 树后）
  return { group: gm, mat: base.material[0], local };
}
const bulbStrings = [bulbString(2.4, 7.0, 7, 0.4, 701), bulbString(6.6, 11.2, 7, 2.1, 702), bulbString(10.8, 15.0, 5, 4.0, 703)];

// =====================================================================================================================
// 3b · 圣诞树装饰（第 2 轮用户反馈）：彩球（6 色）/ 铃铛 / 蝴蝶结 / 拐杖糖 / 小星星 / 花环 / 珠串彩带
//   全部挂在 treeH.pivot 下（随树一起轻摆）：珠串 z=0.50、挂饰 z=0.60，在树牌（z 0）与灯串（z 0.36）前面；
//   自上而下分布；按 (u, y) 避开灯串与彼此，星顶（y ≥ 15.05）留空
// =====================================================================================================================
const ORN = {};
let ornSeed = 1300;
const ornTmpl = (key, pts, paint) => (ORN[key] = makeCard(pts, { paint, paper: H.paper, thickness: 0.05, edgeWidth: 0.03, pxPerUnit: 56, seed: ornSeed++, back: false }));
const ornShade = (col, hi) => (P) => {
  P.gradient(P2.shade(col, 0.2), P2.shade(col, -0.18), 0.25);
  P.innerShade(P2.shade(col, -0.55), { alpha: 0.42, blurPx: 5 });
  P.draw((gg) => { gg.fillStyle = P2.rgba('#fff6e2', 0.5); gg.beginPath(); gg.ellipse(hi[0], hi[1], hi[2], hi[3], 0.5, 0, 7); gg.fill(); });
};
// 彩球：圆球 + 金帽 + 印刷高光
const baublePts = P2.fromDrawing((g) => { D2.ell(g, 0, 0.32, 0.27, 0.29); D2.rect(g, -0.075, 0.58, 0.15, 0.13, 0.03); }, { w: 0.66, h: 0.78, res: 50, simplify: 0.5, name: 'bauble' });
const baublePaint = (col) => (P) => { ornShade(col, [-0.09, 0.42, 0.07, 0.09])(P); P.draw((gg) => { gg.fillStyle = P2.rgba(C.gold, 0.95); gg.fillRect(-0.075, 0.58, 0.15, 0.13); }); };
const BAUBLE_COLS = { red: C.red, gold: C.gold, rose: C.rose, cream: '#F2E6D2', teal: C.teal, sage: C.sage };
for (const [name, col] of Object.entries(BAUBLE_COLS)) ornTmpl('bauble_' + name, baublePts, baublePaint(col));
// 铃铛
const bellPts = P2.fromDrawing((g) => { D2.poly(g, [[-0.07, 0.54], [0.07, 0.54], [0.24, 0.12], [-0.24, 0.12]]); D2.rect(g, -0.29, 0.07, 0.58, 0.08, 0.04); D2.ell(g, 0, 0.05, 0.075, 0.06); }, { w: 0.66, h: 0.62, res: 50, simplify: 0.4, name: 'bell' });
const bellPaint = (col) => (P) => { ornShade(col, [-0.1, 0.4, 0.05, 0.07])(P); P.draw((gg) => { gg.strokeStyle = P2.rgba(P2.shade(col, -0.5), 0.5); gg.lineWidth = 0.05; gg.beginPath(); gg.moveTo(-0.2, 0.16); gg.lineTo(0.2, 0.16); gg.stroke(); gg.beginPath(); gg.moveTo(-0.1, 0.46); gg.lineTo(-0.14, 0.2); gg.stroke(); gg.beginPath(); gg.moveTo(0.1, 0.46); gg.lineTo(0.14, 0.2); gg.stroke(); }); };
ornTmpl('bell_gold', bellPts, bellPaint(C.gold));
ornTmpl('bell_red', bellPts, bellPaint(C.red));
// 蝴蝶结
const bowPts = P2.fromDrawing((g) => { D2.ell(g, -0.22, 0.32, 0.22, 0.17, 0.45); D2.ell(g, 0.22, 0.32, 0.22, 0.17, -0.45); D2.rect(g, -0.07, 0.14, 0.14, 0.26, 0.04); D2.poly(g, [[-0.04, 0.16], [-0.2, 0.02], [-0.06, 0.04]]); D2.poly(g, [[0.04, 0.16], [0.2, 0.02], [0.06, 0.04]]); }, { w: 0.98, h: 0.58, res: 50, simplify: 0.4, name: 'bow' });
const bowPaint = (col) => (P) => { ornShade(col, [-0.12, 0.36, 0.05, 0.04])(P); P.draw((gg) => { gg.strokeStyle = P2.rgba(P2.shade(col, -0.45), 0.55); gg.lineWidth = 0.045; gg.beginPath(); gg.moveTo(-0.08, 0.3); gg.lineTo(-0.34, 0.26); gg.moveTo(0.08, 0.3); gg.lineTo(0.34, 0.26); gg.stroke(); }); };
ornTmpl('bow_red', bowPts, bowPaint(C.red));
ornTmpl('bow_rose', bowPts, bowPaint(C.rose));
ornTmpl('bow_gold', bowPts, bowPaint(C.gold));
// 拐杖糖（白底红斜纹）
const canePts = P2.fromDrawing((g) => {
  D2.rect(g, 0.06, 0, 0.15, 0.72, 0.04);
  const band = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; band.push([Math.cos(a) * 0.22, 0.72 + Math.sin(a) * 0.22]); }
  for (let i = 12; i >= 0; i--) { const a = Math.PI * i / 12; band.push([Math.cos(a) * 0.09, 0.72 + Math.sin(a) * 0.09]); }
  D2.poly(g, band);
}, { w: 0.52, h: 1.0, res: 46, simplify: 0.5, name: 'cane' });
const canePaint = (P) => {
  P.gradient('#FBF2E2', '#E8D8BE', 0.2);
  P.draw((gg) => { gg.strokeStyle = P2.rgba(C.red, 0.92); gg.lineWidth = 0.085; for (let k = -1.6; k < 1.6; k += 0.26) { gg.beginPath(); gg.moveTo(k - 0.3, -0.05); gg.lineTo(k + 0.45, 1.0); gg.stroke(); } });
  P.innerShade('#8a5a2a', { alpha: 0.35, blurPx: 5 });
};
ornTmpl('cane', canePts, canePaint);
// 小星星挂饰
const ornStarPts = (() => { const p = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.15 : 0.34; p.push([Math.cos(a) * r, 0.36 + Math.sin(a) * r]); } return P2.fromDrawing((g) => { D2.poly(g, p); }, { w: 0.78, h: 0.8, res: 46, name: 'orn-star' }); })();
ornTmpl('star', ornStarPts, ornShade(C.candle, [-0.09, 0.44, 0.06, 0.06]));
// 花环（环形纸片）
const ringPts = (() => { const p = [], n = 22; for (let i = 0; i <= n; i++) { const a = 2 * Math.PI * i / n; p.push([Math.cos(a) * 0.3, 0.3 + Math.sin(a) * 0.3]); } for (let i = n; i >= 0; i--) { const a = 2 * Math.PI * i / n; p.push([Math.cos(a) * 0.17, 0.3 + Math.sin(a) * 0.17]); } return p; })();
ornTmpl('wreath', ringPts, (P) => { ornShade(C.sage, [-0.1, 0.4, 0.05, 0.03])(P); P.marks('dot', { color: C.red, alpha: 0.8, size: 0.12, density: 0.5 }); P.draw((gg) => { gg.fillStyle = C.red; gg.beginPath(); gg.ellipse(0, 0.08, 0.1, 0.06, 0, 0, 7); gg.fill(); }); });
// 珠串彩带（小圆珠，克隆成一串垂弧）
const beadPts = P2.fromDrawing((g) => { D2.ell(g, 0, 0.09, 0.09, 0.09); }, { w: 0.22, h: 0.2, res: 44, name: 'bead' });
ornTmpl('bead_gold', beadPts, ornShade(C.gold, [-0.025, 0.115, 0.02, 0.02]));
ornTmpl('bead_red', beadPts, ornShade(C.red, [-0.025, 0.115, 0.02, 0.02]));

const bulbLocal = bulbStrings.reduce((a, b) => a.concat(b.local), []);
const nearBulb = (u, y, r) => bulbLocal.some(([bu, by]) => Math.hypot(u - bu, y - by) < r);
const rndO = P2.rng(909);
const ornPlaced = [];
const ornPut = (key, u, y, s, z = 0.6, ry = 0) => { const m = ORN[key].clone(); m.position.set(u, y, z); m.scale.setScalar(s); m.rotation.y = ry; treeH.pivot.add(m); };
const ornFree = (u, y, r, rb = 0.5) => !nearBulb(u, y, rb) && ornPlaced.every(([pu, py]) => Math.hypot(u - pu, y - py) > r);
const ornTry = (key, yLo, yHi, sLo, sHi, r = 0.66, z = 0.6) => {
  for (let k = 0; k < 60; k++) {
    const y = mix(yLo, yHi, rndO()), hw = treeHW(y) * 0.8;
    if (hw < 0.5) continue;
    const u = (rndO() * 2 - 1) * hw;
    if (y < 5.5 && Math.abs(u) < 0.45) continue;          // 树干上方留空
    if (!ornFree(u, y, r)) continue;
    ornPut(key, u, y, mix(sLo, sHi, rndO()), z, (rndO() - 0.5) * 0.5);
    ornPlaced.push([u, y]);
    return true;
  }
  return false;
};
// 挂饰数量：彩球 16（6 色交替）· 铃铛 5 · 蝴蝶结 4 · 拐杖糖 2 · 小星星 3 · 花环 2 —— 自上而下铺满 y 2.6–14.2
const BAUBLE_KEYS = ['bauble_red', 'bauble_gold', 'bauble_rose', 'bauble_cream', 'bauble_teal', 'bauble_sage'];
for (let n = 0; n < 16; n++) {
  const key = BAUBLE_KEYS[n % BAUBLE_KEYS.length];
  const band = 2.6 + (n / 16) * 11.4;                     // 自下而上轮流撒，保证整棵树都有
  if (!ornTry(key, band, Math.min(14.2, band + 3.4), 0.85, 1.3)) ornTry(key, 2.6, 14.2, 0.85, 1.3);
}
for (const key of ['bell_gold', 'bell_red', 'bell_gold', 'bell_red', 'bell_gold']) ornTry(key, 3.2, 13.6, 0.95, 1.25);
for (const key of ['bow_red', 'bow_rose', 'bow_gold', 'bow_red']) ornTry(key, 3.8, 13.4, 0.95, 1.25);
for (let n = 0; n < 2; n++) ornTry('cane', 4.6, 12.6, 0.95, 1.15, 0.8);
for (let n = 0; n < 3; n++) ornTry('star', 6.0, 14.0, 0.9, 1.15, 0.7);
for (let n = 0; n < 2; n++) ornTry('wreath', 5.2, 11.0, 1.0, 1.2, 0.9);
// 珠串彩带：3 道垂弧（珠子沿弧线密排，小 → 不挡灯串/挂饰）
for (const [yb, f, key] of [[3.4, 0.8, 'bead_gold'], [6.9, 0.74, 'bead_red'], [10.4, 0.62, 'bead_gold']]) {
  const hw = treeHW(yb) * f;
  for (let u = -hw; u <= hw; u += 0.27) {
    const y = yb - 0.5 * (1 - (u / hw) ** 2);
    if (nearBulb(u, y, 0.3)) continue;
    const m = ORN[key].clone(); m.position.set(u, y, 0.5); m.scale.setScalar(0.9 + 0.18 * Math.sin(u * 7 + yb)); treeH.pivot.add(m);
  }
}


// =====================================================================================================================
// 4 · 礼物存放处 LOC = 圣诞树下的木收纳箱（prismFold 敞口箱）+ 礼盒 GIFT + 树下礼物堆
// =====================================================================================================================
const woodPaint = (c) => (P) => {
  P.gradient(P2.shade(c, 0.1), P2.shade(c, -0.14), 0.1);
  P.marks('hatch', { color: P2.shade(c, -0.35), alpha: 0.32, size: 0.05, angle: 0.02 });
  P.marks('dot', { color: P2.shade(c, 0.2), alpha: 0.25, size: 0.02, density: 0.5 });
  P.innerShade(P2.shade(c, -0.5), { alpha: 0.4, blurPx: 8 });
};
// 木收纳箱（prismFold：四面箱壁、roof:'none' 无盖 → 敞口箱）；箱内塞着小礼盒
const crateNode = prismFold([[-LOC.w / 2, 0], [LOC.w / 2, 0], [LOC.w / 2, -LOC.d], [-LOC.w / 2, -LOC.d]], {
  h: LOC.h, roof: 'none', paper: H.paper, seed: 931, edgeWidth: 0.07, thickness: 0.08, center: true,
  print: H.cardOpts(LOC.x, LOC.z, 1, null, 0.8),
  paints: { wall: [woodPaint(C.kraft), woodPaint(P2.shade(C.kraft, -0.12)), woodPaint(P2.shade(C.kraft, -0.24)), woodPaint(P2.shade(C.kraft, 0.08))] },
});
H.popup(null, null, { node: crateNode, height: LOC.h, x: LOC.x, z: LOC.z, yaw: LOC.yaw });

const giftPts = P2.fromDrawing((g) => {
  D2.rect(g, -0.85, 0, 1.7, 1.05, 0.08);
  D2.rect(g, -0.99, 0.98, 1.98, 0.28, 0.06);
  D2.rect(g, -0.1, 1.22, 0.2, 0.42, 0.05);
  D2.ell(g, -0.31, 1.55, 0.29, 0.26, 0.5);
  D2.ell(g, 0.31, 1.55, 0.29, 0.26, -0.5);
}, { w: 2.15, h: 1.95, res: 44, simplify: 0.5, name: 'gift' });
const giftPaintFor = (box, ribbon, lid) => (P) => {
  P.gradient(P2.shade(box, 0.08), P2.shade(box, -0.16), 0.15);
  P.felt(0.4);
  P.layer((gg) => { gg.fillRect(-0.95, 0.42, 1.9, 0.26); gg.fillRect(-0.14, 0, 0.28, 1.28); }, ribbon, { shadow: 0.8, lip: 0.8, shade: 0.5 });
  P.layer((gg) => { gg.fillRect(-0.99, 0.98, 1.98, 0.28); }, lid, { shadow: 0.7, lip: 0.7, shade: 0.5 });
  P.layer((gg) => { gg.fillRect(-0.1, 1.22, 0.2, 0.42); D2.ell(gg, -0.31, 1.55, 0.29, 0.26, 0.5); D2.ell(gg, 0.31, 1.55, 0.29, 0.26, -0.5); }, ribbon, { shadow: 0.9, lip: 0.9, shade: 0.5 });
  P.innerShade(P2.shade(box, -0.5), { alpha: 0.4, blurPx: 8 });
};
const GIFT_PAINTS = {
  red: giftPaintFor(C.red, C.gold, P2.shade(C.red, -0.1)),
  pine: giftPaintFor(C.pine, C.candle, C.pineDeep),
  kraft: giftPaintFor(C.kraft, C.red, P2.shade(C.kraft, -0.12)),
  brick: giftPaintFor(C.brick, C.cream, P2.shade(C.brick, -0.14)),
  cream: giftPaintFor(C.cream, C.red, P2.shade(C.cream, -0.12)),
  darkRed: giftPaintFor(C.darkRed, C.gold, P2.shade(C.darkRed, -0.2)),
  rose: giftPaintFor(C.rose, C.gold, P2.shade(C.rose, -0.14)),
  sage: giftPaintFor(C.sage, C.red, P2.shade(C.sage, -0.2)),
};
// GIFT（主角礼盒）：红盒 + 暖金十字丝带 + 蝴蝶结；起始在收纳箱里（箱口露出半个蝴蝶结）
const giftH = H.popup(giftPts, GIFT_PAINTS.red, { x: GIFT0.x, z: GIFT0.z, yaw: 0.22, scale: GIFT_S, cross: true, edge: 0.06, res: 1 });
// 树下礼物堆（第 1 轮反馈：≥8 个、大小/配色/朝向不同、堆叠 + 散落）：
// 13 件散落在树下 + 2 处叠放（下层大盒 + 上层小盒）+ 2 件塞在收纳箱里 = 15 件；加箱里主角礼盒共 16 件
const PILE = [
  { x: 3.35, z: -3.55, s: 0.74, yaw: 0.20, c: 'kraft' },              // 左侧大盒（叠放下层）
  { x: 3.62, z: -3.40, s: 0.40, yaw: -0.45, c: 'cream', y: 0.93 },    // 叠在它上面
  { x: 2.35, z: -3.05, s: 0.56, yaw: -0.30, c: 'pine' },
  { x: 1.45, z: -3.95, s: 0.42, yaw: 0.35, c: 'rose' },
  { x: 2.75, z: -2.20, s: 0.46, yaw: 0.55, c: 'brick' },
  { x: 4.05, z: -2.45, s: 0.50, yaw: -0.25, c: 'darkRed' },
  { x: 1.70, z: -5.20, s: 0.50, yaw: 0.10, c: 'sage' },
  { x: 8.35, z: -4.20, s: 0.62, yaw: -0.28, c: 'pine' },              // 右侧大盒（叠放下层）
  { x: 8.45, z: -4.05, s: 0.34, yaw: 0.50, c: 'brick', y: 0.78 },     // 叠在它上面
  { x: 9.45, z: -3.35, s: 0.42, yaw: 0.60, c: 'darkRed' },
  { x: 8.15, z: -2.75, s: 0.36, yaw: -0.55, c: 'cream' },
  { x: 9.90, z: -4.70, s: 0.52, yaw: 0.30, c: 'kraft' },
  { x: 7.90, z: -5.30, s: 0.46, yaw: 0.15, c: 'rose' },
  { x: 6.55, z: -2.50, s: 0.34, yaw: 0.40, c: 'pine', y: 0.66 },      // 箱里（只露上半截）
  { x: 6.95, z: -2.95, s: 0.30, yaw: -0.30, c: 'cream', y: 0.60 },    // 箱里
];
for (const b of PILE) {
  const h = H.popup(giftPts, GIFT_PAINTS[b.c], { x: b.x, z: b.z, yaw: b.yaw, scale: b.s, cross: true, edge: 0.06, res: 0.8 });
  if (b.y) h.group.position.y = b.y;      // 叠放 / 箱内：整件抬起（铰链只动 pivot，group 位置保留）
}

// =====================================================================================================================
// 5 · 纸雪坡（2 层叠卡）+ 前景纸雪
// =====================================================================================================================
const moundPts = (w, h, n = 20) => { const p = [[-w / 2, 0], [w / 2, 0]]; for (let i = 1; i < n; i++) { const a = i / n * Math.PI; p.push([Math.cos(a) * w / 2, Math.sin(a) * h]); } return p; };
const snowPaint = (P) => {
  P.gradient(C.snow, '#DCE7EF', 0.1);
  P.marks('dot', { color: '#FFFFFF', alpha: 0.8, size: 0.02, density: 0.6 });
  P.marks('dot', { color: '#8FAEC4', alpha: 0.28, size: 0.012, density: 0.4 });
  P.innerShade('#7d9cb4', { alpha: 0.35, blurPx: 10 });
};
function drift(x, z, w, h, yaw = 0) {
  const node = layeredCard([
    { pts: moundPts(w, h), paint: snowPaint },
    { pts: moundPts(w * 0.74, h * 0.64), paint: snowPaint, z: 0.35 },
    { pts: moundPts(w * 0.46, h * 0.36), paint: snowPaint, z: 0.7 },
  ], H.cardOpts(x, z, 1, null, 0.75));
  return H.popup(null, null, { node, height: h, x, z, yaw, sway: 0.22, res: 0.75 });
}
// 第 1 轮反馈：雪堆更多、更大（16 处，三层叠卡）；避开共舞区、动线、礼物堆与近景机位（S3 / S5b / S6）
drift(-11.0, 0.8, 7.6, 1.6, 0.10);
drift(-7.2, -5.4, 7.6, 1.9, 0.12);
drift(-3.4, -8.4, 9.0, 2.1, 0.05);
drift(1.4, -9.6, 9.6, 2.2, 0.00);
drift(-1.2, -5.6, 6.6, 1.8, 0.20);
drift(2.2, -6.2, 5.6, 1.7, 0.30);
drift(8.9, -6.2, 6.0, 1.9, -0.30);
drift(9.9, -7.4, 6.4, 2.0, -0.25);
drift(11.9, -3.6, 5.6, 1.8, -0.20);
drift(11.9, -0.4, 5.4, 1.5, -0.20);
drift(10.8, 2.8, 7.4, 1.7, -0.10);
drift(-8.6, 4.4, 8.2, 1.7, 0.08);
drift(-11.9, -2.6, 5.4, 1.5, 0.15);
drift(-4.6, 5.6, 8.0, 1.7, 0.05);
drift(-9.4, 7.8, 8.4, 1.8, 0.05);
drift(12.6, 6.4, 7.0, 1.6, -0.05);

// =====================================================================================================================
// 6 · 纸偶（3.5–4 头身，关节用折线；G / R 是同一个纸偶的不同配色）
// =====================================================================================================================
function makePuppet(kind) {
  const man = kind === 'man';
  const K = man
    ? { skin: '#F0D8BC', hair: '#2B2018', coat: C.pine, coatShade: C.pineDeep, scarf: C.red, leg: '#C9B48E', shoe: C.brown, collar: C.cream }
    : { skin: '#F4E2CE', hair: '#4A3526', coat: C.snow, coatShade: '#DCCDB6', scarf: C.rose, leg: C.darkRed, shoe: C.brown, collar: C.rose };
  const root = new THREE.Group(), body = new THREE.Group();
  root.name = 'puppet-' + kind; root.add(body);
  let seed = man ? 4100 : 4200;
  const mk = ([pts, paint], { x = 0, y = 0, z = 0, parent = body } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: 0.07, edgeWidth: 0.055, pxPerUnit: 56, seed: seed++, back: 'mirror', folds: [] });   // 双面印刷：360° 旋转时背面也是图案（不再是一块牛皮纸色）
    m.position.set(x, y, z); parent.add(m); return m;
  };
  const piece = (draw, w, h, name) => P2.drawnPiece(draw, { w, h, res: 64, simplify: 0.6, name });

  // ---- 头（3 张可换表情片：平静 / 笑 / 惊喜）
  const head = new THREE.Group(); head.position.set(0, 2.94, 0); body.add(head);
  const faceDraw = (expr) => (g, ink) => {
    g.fillStyle = ink(K.skin); D2.ell(g, 0, 0.66, 0.6, 0.64);
    g.fillStyle = ink(C.rose, 'print'); D2.ell(g, -0.33, 0.5, 0.1, 0.06); D2.ell(g, 0.33, 0.5, 0.1, 0.06);
    g.fillStyle = ink('#2a1d14', 'print');
    if (expr === 'smile') {
      g.strokeStyle = ink('#2a1d14', 'print'); g.lineWidth = 0.055; g.lineCap = 'round';
      g.beginPath(); g.arc(-0.2, 0.72, 0.09, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
      g.beginPath(); g.arc(0.2, 0.72, 0.09, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
      g.beginPath(); g.arc(0, 0.56, 0.15, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    } else if (expr === 'surprised') {
      D2.ell(g, -0.2, 0.72, 0.062, 0.082); D2.ell(g, 0.2, 0.72, 0.062, 0.082);
      D2.ell(g, 0, 0.46, 0.078, 0.1);
    } else {
      D2.ell(g, -0.2, 0.69, 0.048, 0.058); D2.ell(g, 0.2, 0.69, 0.048, 0.058);
      D2.ell(g, 0, 0.5, 0.09, 0.022);
    }
  };
  const faces = {};
  for (const expr of ['calm', 'smile', 'surprised']) faces[expr] = mk(piece(faceDraw(expr), 1.4, 1.4, 'face-' + expr), { y: 0.02, z: 0.05, parent: head });
  // 前发 / 刘海
  const hairFront = man
    ? piece((g, ink) => { g.fillStyle = ink(K.hair); D2.ell(g, 0, 0.3, 0.63, 0.3); g.fillStyle = ink(P2.shade(K.hair, 0.14), 'print'); D2.rect(g, -0.44, 0.2, 0.5, 0.05, 0.02); }, 1.34, 0.66, 'hair-front')
    : piece((g, ink) => { g.fillStyle = ink(K.hair); D2.ell(g, 0, 0.32, 0.64, 0.32); g.fillStyle = ink(P2.shade(K.hair, 0.14), 'print'); D2.rect(g, -0.5, 0.24, 0.34, 0.05, 0.02); D2.rect(g, 0.16, 0.24, 0.34, 0.05, 0.02); }, 1.36, 0.7, 'hair-front');
  mk(hairFront, { y: 0.68, z: 0.095, parent: head });
  // 后发（女生长发垂到背部）
  if (man) {
    mk(piece((g, ink) => { g.fillStyle = ink(K.hair); D2.ell(g, 0, 0.46, 0.62, 0.42); }, 1.3, 0.94, 'hair-back'), { y: 0.46, z: -0.07, parent: head });
  } else {
    mk(piece((g, ink) => {
      g.fillStyle = ink(K.hair);
      D2.poly(g, [[-0.56, 1.86], [0.56, 1.86], [0.7, 0.7], [0.62, 0.06], [-0.62, 0.06], [-0.7, 0.7]]);
      D2.ell(g, 0, 1.6, 0.64, 0.42);
    }, 1.46, 2.1, 'hair-back'), { y: -0.86, z: -0.07, parent: head });
  }

  // ---- 躯干（毛衣 / 米白外套）
  const torsoDraw = man
    ? (g, ink) => {
        g.fillStyle = ink(K.coat); D2.rect(g, -0.5, 0.02, 1.0, 1.16, 0.2);
        g.fillStyle = ink(K.coatShade, 'print'); D2.rect(g, -0.5, 0.72, 1.0, 0.05); D2.rect(g, -0.5, 0.24, 1.0, 0.05);
        g.fillStyle = ink(K.collar, 'print'); D2.poly(g, [[-0.26, 1.18], [0.26, 1.18], [0.1, 1.0], [-0.1, 1.0]]);
      }
    : (g, ink) => {
        g.fillStyle = ink(K.coat); D2.rect(g, -0.54, 0.02, 1.08, 1.2, 0.22);
        g.fillStyle = ink(K.coatShade, 'print'); D2.rect(g, -0.02, 0.08, 0.04, 1.1);
        g.fillStyle = ink(C.gold, 'print'); D2.ell(g, 0, 0.92, 0.045, 0.045); D2.ell(g, 0, 0.66, 0.045, 0.045);
      };
  mk(piece(torsoDraw, 1.12, 1.24, 'torso'), { y: 1.78, z: 0 });

  // ---- 裙摆（纸片扇折，跳舞时轻扬）
  let skirt = null;
  if (!man) {
    skirt = mk(piece((g, ink) => {
      g.fillStyle = ink(K.leg);
      D2.poly(g, [[-0.46, 0.96], [0.46, 0.96], [0.86, 0.1], [0.74, 0], [-0.74, 0], [-0.86, 0.1]]);
      g.fillStyle = ink(P2.shade(K.leg, -0.28), 'print'); D2.rect(g, -0.8, 0.17, 1.6, 0.06);
    }, 1.74, 0.98, 'skirt'), { y: 1.06, z: 0.045 });
  }

  // ---- 腿（髋关节折线）
  const legPiece = piece((g, ink) => { g.fillStyle = ink(K.leg); D2.rect(g, -0.16, 0.2, 0.32, 1.6, 0.07); g.fillStyle = ink(K.shoe); D2.rect(g, -0.2, 0, 0.4, 0.22, 0.07); }, 0.46, 1.84, 'leg');
  const hips = {};
  for (const side of ['L', 'R']) {
    const dir = side === 'L' ? -1 : 1;
    const hip = new THREE.Group(); hip.position.set(dir * 0.245, 1.9, -0.03); body.add(hip);
    mk(legPiece, { y: -1.9, z: 0, parent: hip });
    hips[side] = hip;
  }

  // ---- 手臂（肩关节折线）
  const armPiece = piece((g, ink) => { g.fillStyle = ink(K.coat); D2.rect(g, -0.13, 0.2, 0.26, 0.95, 0.1); g.fillStyle = ink(K.skin); D2.ell(g, 0, 0.1, 0.1, 0.1); }, 0.4, 1.16, 'arm');
  const arms = {};
  for (const side of ['L', 'R']) {
    const dir = side === 'L' ? -1 : 1;
    const sh = new THREE.Group(); sh.position.set(dir * 0.56, 2.86, 0.02); body.add(sh);
    mk(armPiece, { y: -1.16, z: 0.02, parent: sh });
    arms[side] = sh;
  }

  // ---- 围巾 + 垂下的围巾角
  mk(piece((g, ink) => { g.fillStyle = ink(K.scarf); D2.rect(g, -0.52, 0, 1.04, 0.3, 0.12); }, 1.1, 0.34, 'scarf'), { y: 2.82, z: 0.105 });
  const tail = new THREE.Group(); tail.position.set(0.36, 2.86, 0.1); body.add(tail);
  mk(piece((g, ink) => { g.fillStyle = ink(K.scarf); D2.poly(g, [[-0.14, 0.86], [0.14, 0.86], [0.16, 0.06], [-0.12, 0.06]]); }, 0.34, 0.9, 'scarf tail'), { y: -0.86, z: 0, parent: tail });

  root.scale.setScalar(man ? 1.035 : 0.975);   // 相对身高 ≈ 1.06 : 1（storyboard §3）
  return { root, body, head, arms, hips, skirt, tail, faces, kind };
}

// G = 赠礼方，R = 收礼方；默认 G=男生、R=女生；?giver=woman 时对换
const puppetG = makePuppet(GIVER_WOMAN ? 'woman' : 'man');
const puppetR = makePuppet(GIVER_WOMAN ? 'man' : 'woman');
H.scene.add(puppetG.root, puppetR.root);

// =====================================================================================================================
// 7 · 纸雪 / 纸屑（可重放：H.onRestart 重置）
// =====================================================================================================================
// 第 1 轮反馈：小雪要在天空可见 —— box 覆盖到天上（w 4.6 / d 4.0 / h 5.2 × heroHeight 4.4 = 20×17.6×22.9 单位），
// 数量 44 → 130，尺寸略放大；再加一层 motes 近景细雪，保证特写镜头里也有雪（三层：远景雪花 + 纸屑 + 近景细雪）
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 4.4, seed: 71, wind: [0.3, 0.1], box: { w: 4.6, d: 4.0, h: 5.2 } });
life.fallers({ count: 170, cut: 'disc', colors: ['#FFFFFF', '#F6F0E6', '#E7EFF5', '#DCE8F0'], size: [0.032, 0.075], fall: [0.30, 0.62], sway: 0.75, tumble: 1.1, land: 4, wind: 0.3 });
life.fallers({ count: 22, cut: 'flake', colors: ['#FFFFFF', '#F6F0E6', '#E7EFF5'], size: [0.030, 0.068], fall: [0.26, 0.5], sway: 0.8, tumble: 1.3, land: 4, wind: 0.3 });
life.fallers({ count: 12, cut: 'confetti', colors: [C.gold, C.red, C.rose], size: [0.03, 0.06], fall: [0.24, 0.42], sway: 0.9, tumble: 2.2, land: 4, wind: 0.4 });
life.motes({ count: 120, colors: ['#FFFFFF', '#F6F0E6'], cut: 'disc', size: [0.010, 0.026], speed: [0.08, 0.26], height: [0.05, 3.6], rise: -0.4, near: 1.2, day: 1, night: 1 });
const LIFE_C = new THREE.Vector3(2.2, 0, -1.6);
life.reset(LIFE_C);
H.onRestart(() => life.reset(LIFE_C));

// =====================================================================================================================
// 8 · 21.0s 时间线（6 镜）：S1 0–2.5 · S2 共舞 2.5–12.5（10.0s 一镜到底）· S3 12.5–15.0 · S4 15.0–17.5 · S5 17.5–19.8 · S6 19.8–21.0
// =====================================================================================================================
// ---- 共舞 10.0s（S2 2.5–12.5，一镜到底）：8 段大动作，含 3 次 360° 旋转（②双人转圈 ③G 旋身 ④R 旋身）----
const MV = {
  sway: [2.65, 2.95, 3.45, 3.75],      // ① 大摆臂 + 大摇摆（整对平移 ±0.45，roll 同向 ±0.10，外手 0.30↔2.05）
  pair: [3.75, 4.05, 5.35, 5.65],      // ② 双人转圈 360°（整对绕中点转一圈；半间距 0.88→1.146，内手 out 0.53 牵住）
  twG: [5.65, 5.90, 6.45, 6.70],       // ③ G 单人旋身 360°（收臂 0.15 原地转；R 看着 G）
  twR: [6.70, 6.95, 7.50, 7.75],       // ④ R 单人旋身 360°（G 看着 R）
  jump: [7.75, 8.00, 8.60, 8.85],      // ⑤ 大跳 + 大跨步（+0.30 跳两次，G 一腿前一腿后 ±0.55，整对前移 0.30）
  dip: [8.85, 9.15, 9.65, 9.95],       // ⑥ 大侧倾（向外 roll ±0.30 + G 屈膝 0.30，外手 2.20）
  sweep: [9.95, 10.25, 10.75, 11.05],  // ⑦ 大摆臂 + 换手（外手 0.30→2.05，内手松开到 0.11）
  settle: [11.05, 11.35, 11.85, 12.15],// ⑧ 收势摇摆（回到牵手基准）
};
const winAt = (t, a, b, c, d) => sm(a, b, t) * (1 - sm(c, d, t));

function posAt(t) {
  let gx, gz, rx, rz;
  if (t < WALK_T.G[0]) {
    // S1 站位 → 共舞 10s：两人并排（半间距 0.88，水平间距 1.76）；② 双人转圈时整对绕 DANCE 中点转 2π，
    // 同时半间距加宽到 1.146（手伸 1.146 才牵得到）；① 大摇摆整对平移 ±0.45；⑤ 大跨步整对前移 0.30
    const wPair = winAt(t, ...MV.pair);
    const Rh = ORBIT + (1.146 - ORBIT) * wPair;
    const ps = 2 * Math.PI * sm(4.05, 5.35, t);
    const cs = Math.cos(ps), sn = Math.sin(ps);
    const swayX = 0.45 * winAt(t, ...MV.sway) * Math.sin((t - 2.65) * 4.2);
    const strideX = 0.30 * Math.sin(Math.PI * sm(7.75, 8.85, t));
    const cxm = DANCE.x + swayX + strideX, czm = DANCE.z;
    gx = cxm - Rh * cs; gz = czm + Rh * sn;
    rx = cxm + Rh * cs; rz = czm - Rh * sn;
  } else {
    const k = sm(WALK_T.G[0], 14.9, t);
    gx = mix(START.G[0], END.G[0], k); gz = mix(START.G[1], END.G[1], k);
    rx = mix(START.R[0], END.R[0], k); rz = mix(START.R[1], END.R[1], k);
  }
  return { gx, gz, rx, rz };
}

const DIST_G = Math.hypot(END.G[0] - START.G[0], END.G[1] - START.G[1]);
const DIST_R = Math.hypot(END.R[0] - START.R[0], END.R[1] - START.R[1]);

function stateAt(tRaw) {
  const t = Math.min(tRaw, HOLD);
  const { gx, gz, rx, rz } = posAt(t);
  const wG = sm(WALK_T.G[0], 14.9, t);
  const walkGate = 1 - sm(14.75, 14.95, t);
  const gPh = wG * DIST_G / 1.05 * Math.PI;
  const swG = 0.34 * Math.sin(gPh) * walkGate;
  // ---- 共舞 10.0s（S2 2.5–12.5，一镜到底）：8 段大动作 + 3 次 360° 旋转，窗口见 MV ----
  const w1 = winAt(t, ...MV.sway), wPair = winAt(t, ...MV.pair), wTwG = winAt(t, ...MV.twG), wTwR = winAt(t, ...MV.twR);
  const w5 = winAt(t, ...MV.jump), w6 = winAt(t, ...MV.dip), w7 = winAt(t, ...MV.sweep), w8 = winAt(t, ...MV.settle);
  const danceK = sm(2.55, 2.95, t) * (1 - sm(12.1, 12.45, t));
  const dPh = (t - 2.6) * 6.2;
  const pairSpin = 2 * Math.PI * sm(4.05, 5.35, t);   // ② 整对转 360°
  const spinG = 2 * Math.PI * sm(5.90, 6.45, t);      // ③ G 原地旋身 360°
  const spinR = 2 * Math.PI * sm(6.95, 7.50, t);      // ④ R 原地旋身 360°
  const swayS = Math.sin((t - 2.65) * 4.2), sweepS = Math.sin((t - 9.95) * 5.2), settleS = Math.sin((t - 11.05) * 4.6);
  const twistS = 0.15 * (w1 * swayS + w7 * sweepS);
  const crouchK = sm(15.35, 15.95, t) * (1 - sm(16.55, 17.05, t));   // S4 G 蹲下从收纳箱取礼物
  const crouch = 0.45 * crouchK;
  const hopR = 0.2 * Math.sin(Math.PI * clamp01((t - 18.92) / 0.42)); // S5 R 惊喜轻跳
  const legDance = 0.30 * danceK * Math.sin(dPh);
  const bendG = 0.30 * w6 + 0.28 * w5;                               // G 屈膝（⑥大侧倾 / ⑤大跳）
  const jump = 0.30 * w5 * Math.abs(Math.sin((t - 7.8) * 5.4));      // ⑤ 大跳（两次，+0.30）
  const kickG = 0.55 * w5;                                           // ⑤ 大跨步（一腿前一腿后）
  const outRoll = 0.30 * w6;                                         // ⑥ 大侧倾（向外，G 正 / R 负）
  const bothRoll = 0.10 * w1 * swayS + 0.06 * w7 * sweepS - 0.05 * w8 * settleS;  // 同向摆动

  // 朝向：base 镜像 yaw + 三次旋转（②两人一起 / ③只 G / ④只 R）+ 扭转（叠加后为 2π 的整数倍，回原位）
  const gYawBase = seq(t, [[0, 0.12], [2.5, 0.12], [2.95, 0.14], [12.5, 0.14], [14.9, 0.18], [15.5, -0.18], [16.9, -0.15], [17.6, -0.12], [18.05, 0.05], [18.5, 0.05], [19.0, 0.25], [19.4, 0.25], [20.1, 0.18]]);
  const rYawBase = seq(t, [[0, -0.12], [2.5, -0.12], [2.95, -0.14], [12.5, -0.14], [14.9, -0.18], [15.3, -0.15], [17.5, -0.15], [18.05, 0.05], [18.5, 0.05], [19.0, -0.15], [19.4, -0.15], [20.1, -0.12]]);
  const gYaw = gYawBase + pairSpin + spinG + twistS;
  const rYaw = rYawBase + pairSpin + spinR - twistS;

  // 手臂：内手 base out 0.17 fwd 0.26（手到中点 u≈0.80，两手相碰不穿过）；② 双人转圈 0.53/0.10；③④ 旋身收臂 0.15；⑦ 换手 0.11
  //       外手 base 0.30 → ① 波浪摆 0.30↔2.05 → ② 1.60 → ⑤ 1.20 → ⑥ 2.20 → ⑦ 2.05 → ⑧ 0.90
  const s1 = 1 - sm(2.5, 2.95, t);
  const invite = sm(1.0, 1.8, t) * (1 - sm(2.3, 2.65, t));
  const gInRight = rx > gx, rInRight = gx > rx;
  const inOut = 0.17 + 0.36 * wPair - 0.06 * w7 - 0.02 * (wTwG + wTwR);
  const inFwd = 0.26 - 0.16 * wPair;
  const outOut = 0.30 + 1.75 * w1 * (0.5 + 0.5 * Math.sin((t - 2.65) * 5.4)) + 1.30 * wPair + 0.90 * w5 + 1.90 * w6 + 1.75 * w7 + 0.60 * w8;
  const outFwd = 0.06 + 0.10 * wPair + 0.15 * w7 + 0.35 * w5 + swG;
  const gIn = { out: inOut + 0.15 * invite * s1, fwd: inFwd + 0.50 * invite * s1 };
  const gOut = { out: outOut, fwd: outFwd };
  const rIn = { out: inOut, fwd: inFwd };
  const rOut = { out: outOut, fwd: outFwd };
  const gArms = gInRight ? { R: gIn, L: gOut } : { L: gIn, R: gOut };
  const rArms = rInRight ? { R: rIn, L: rOut } : { L: rIn, R: rOut };

  // 头：③ G 旋身时 R 看着 G（headY −0.20）④ R 旋身时 G 看着 R（+0.20）；⑥ 大侧倾头随之外倾；⑦ 挥臂头微偏
  const gHead = {
    x: seq(t, [[0, 0], [2.95, 0], [12.5, 0], [15.4, 0], [16.0, 0.22], [16.9, 0.05], [17.6, 0.05], [19.6, 0.0], [20.2, -0.24]]) - 0.10 * w6 - 0.08 * w5,
    y: seq(t, [[0, 0], [0.6, 0], [1.3, 0.22], [2.4, 0.22], [2.95, 0.05], [12.5, 0.05], [14.9, 0], [17.6, 0], [18.2, 0.28], [19.4, 0.28], [20.2, 0.06]]) + 0.20 * wTwR + 0.10 * w7 + 0.06 * w1 * swayS,
    z: seq(t, [[0, 0], [0.5, 0], [1.2, -0.14], [2.4, -0.14], [2.95, -0.04], [12.5, -0.04], [15.6, 0], [20.2, 0.1]]) + 0.08 * w6 + 0.05 * w7 * sweepS,
  };
  const rHead = {
    x: seq(t, [[0, 0], [12.5, 0], [15.6, 0], [16.2, 0.12], [17.5, 0.12], [18.3, 0.2], [18.8, 0.14], [19.05, -0.05], [19.5, -0.05], [20.2, -0.26]]) - 0.10 * w6 - 0.08 * w5,
    y: seq(t, [[0, 0], [2.95, -0.05], [12.5, -0.05], [14.9, 0], [17.5, 0], [18.1, -0.26], [19.3, -0.26], [19.8, -0.05], [20.2, 0]]) - 0.20 * wTwG - 0.10 * w7 - 0.06 * w1 * swayS,
    z: seq(t, [[0, 0], [1.4, 0.08], [2.4, 0.08], [2.95, 0], [12.5, 0], [17.5, 0], [18.6, 0.1], [19.1, -0.1], [20.2, -0.1]]) - 0.08 * w6 - 0.05 * w7 * sweepS,
  };

  // 腿 / 身体起伏：女生（长裙）双腿不转；男生：步点 ±0.30 / ⑤ 跨步 ±0.55 / 蹲下 / 屈膝
  const gLegs = { L: legDance + 0.5 * Math.sin(gPh) * walkGate - crouch - bendG + kickG, R: -legDance - 0.5 * Math.sin(gPh) * walkGate - crouch - bendG - kickG };
  const rLegs = { L: 0, R: 0 };
  const bobG = 0.045 * Math.abs(Math.sin(gPh)) * walkGate + 0.05 * danceK * Math.abs(Math.sin(dPh)) - 1.88 * (1 - Math.cos(crouch + bendG)) + jump + 0.008 * Math.sin(t * 1.9);
  const bobR = 0.045 * Math.abs(Math.sin(gPh)) * walkGate + 0.05 * danceK * Math.abs(Math.sin(dPh)) - 0.06 * w6 + jump + hopR + 0.008 * Math.sin(t * 1.9 + 1.1);

  const gFace = t < 3.3 ? 'calm' : 'smile';
  const rFace = t < 3.3 ? 'calm' : t < 18.72 ? 'smile' : t < 19.42 ? 'surprised' : 'smile';

  const stG = {
    x: gx, y: bobG, z: gz, yaw: gYaw,
    leanX: seq(t, [[0, 0], [2.9, 0], [12.5, 0], [12.9, -0.09], [14.9, -0.09], [15.9, -0.17], [16.5, -0.19], [17.05, -0.05], [17.6, -0.05], [18.25, -0.12], [19.2, 0], [20.2, 0.02]]) - 0.20 * w6 + 0.05 * w5,
    rollZ: bothRoll + outRoll,
    headX: gHead.x, headY: gHead.y, headZ: gHead.z,
    armL: gArms.L, armR: gArms.R, legL: gLegs.L, legR: gLegs.R,
    skirtX: 0.05 * danceK * Math.sin(t * 3.3), skirtZ: 0.09 * danceK * Math.sin(t * 4.7) + 0.03 * Math.sin(t * 2.2),
    scarfZ: 0.16 * (0.35 + danceK) * Math.sin(t * 3.7), face: gFace,
  };
  const stR = {
    x: rx, y: bobR, z: rz, yaw: rYaw,
    leanX: seq(t, [[0, 0], [12.5, 0], [12.9, -0.07], [14.9, -0.07], [15.6, -0.1], [17.5, -0.1], [18.2, -0.05], [18.9, -0.02], [19.1, 0], [20.2, 0.02]]) + 0.10 * w6 + 0.04 * w5,
    rollZ: bothRoll - outRoll,
    headX: rHead.x, headY: rHead.y, headZ: rHead.z,
    armL: rArms.L, armR: rArms.R, legL: rLegs.L, legR: rLegs.R,
    skirtX: 0.05 * danceK * Math.sin(t * 3.3 + 0.8), skirtZ: 0.11 * danceK * Math.sin(t * 4.7 + 0.5) + 0.035 * Math.sin(t * 2.4),
    scarfZ: 0.2 * (0.35 + danceK) * Math.sin(t * 3.7 + 0.9), face: rFace,
  };

  // ---- 礼物流转：收纳箱 GIFT0 → G 手中（S4，16.0–16.7，分段绕行 G 左侧）→ R 手中（S5，18.05–18.55，两人正前方同一 z 平面）
  const GIFT_HOLD = 0.72;
  const gHand = { x: gx + Math.sin(gYaw) * GIFT_HOLD, y: 1.68 + 0.5 * crouchK, z: gz + Math.cos(gYaw) * GIFT_HOLD };
  const rHand = { x: rx + Math.sin(rYaw) * GIFT_HOLD, y: 1.72 + hopR * 0.5, z: rz + Math.cos(rYaw) * GIFT_HOLD };
  const K1 = sm(16.0, 16.7, t), K2 = sm(18.05, 18.55, t);
  const gLoc = (lx, ly, lz) => ({ x: gx + lx * Math.cos(gYaw) + lz * Math.sin(gYaw), y: ly, z: gz - lx * Math.sin(gYaw) + lz * Math.cos(gYaw) });
  const dgx = GIFT0.x - gx, dgz = GIFT0.z - gz;
  const lx0 = dgx * Math.cos(gYaw) - dgz * Math.sin(gYaw), lz0 = dgx * Math.sin(gYaw) + dgz * Math.cos(gYaw);
  const path = [
    [0.00, gLoc(lx0, GIFT0.y, lz0)],
    [0.34, gLoc(lx0, 1.66, lz0)],
    [0.56, gLoc(-1.45, 1.66, lz0)],
    [0.84, gLoc(-1.45, 1.66, 0.75)],
    [1.00, { x: gHand.x, y: gHand.y, z: gHand.z }],
  ];
  const segAt = (k) => {
    for (let i = 1; i < path.length; i++) if (k <= path[i][0]) {
      const [k0, a] = path[i - 1], [k1, b] = path[i], u = sm(k0, k1, k);
      return { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u) };
    }
    return path[path.length - 1][1];
  };
  const pk = segAt(K1);
  let gp = { x: pk.x, y: pk.y + 0.08 * Math.sin(Math.PI * K1), z: pk.z, yaw: mix(-0.16, 0.06, K1) };
  gp = { x: mix(gp.x, rHand.x, K2), y: mix(gp.y, rHand.y, K2) + 0.1 * Math.sin(Math.PI * K2), z: mix(gp.z, rHand.z, K2), yaw: mix(gp.yaw, -0.06, K2) };
  gp.y += 0.05 * sm(19.8, 20.3, t);
  // ---- S7 庆祝（21.0–24.5）：礼盒从 R 手里飞起（二次贝塞尔，先向前上方抛出绕过两人头部）→ 画面正中：居中、放大、悬停 ----
  const fly = sm(21.0, 22.2, t);
  gp.s = 1 + (S7_SCALE - 1) * fly;
  if (fly > 0) {
    const ctrl = { x: 6.8, y: 4.6, z: 1.2 };
    const u = 1 - fly;
    const half = 0.975 * 0.66 * S7_SCALE * fly;            // 礼盒自身高度一半（含放大）→ 让「中心」落在 C7
    gp.x = u * u * rHand.x + 2 * u * fly * ctrl.x + fly * fly * C7.x;
    gp.y = u * u * rHand.y + 2 * u * fly * ctrl.y + fly * fly * (C7.y - half);
    gp.z = u * u * rHand.z + 2 * u * fly * ctrl.z + fly * fly * C7.z;
    gp.yaw = mix(-0.06, 0.0, fly);
    const hov = sm(22.2, 22.7, t);                        // 悬停：轻浮 + 微摆
    gp.y += 0.07 * hov * Math.sin((t - 22.2) * 3.0);
    gp.yaw += 0.06 * hov * Math.sin((t - 22.2) * 2.1);
  }
  return { stG, stR, gp };
}

function applyPose(p, s) {
  p.root.position.set(s.x, s.y, s.z);
  p.root.rotation.y = s.yaw;
  p.body.rotation.x = s.leanX || 0;
  p.body.rotation.z = s.rollZ || 0;
  p.head.rotation.set(s.headX || 0, s.headY || 0, s.headZ || 0);
  for (const side of ['L', 'R']) {
    const a = p.arms[side], v = s['arm' + side] || {}, dir = side === 'L' ? -1 : 1;
    a.rotation.z = dir * (v.out || 0);
    a.rotation.x = -(v.fwd || 0);
  }
  p.hips.L.rotation.x = s.legL || 0; p.hips.R.rotation.x = s.legR || 0;
  if (p.skirt) { p.skirt.rotation.x = s.skirtX || 0; p.skirt.rotation.z = s.skirtZ || 0; }
  p.tail.rotation.z = s.scarfZ || 0;
  for (const k of ['calm', 'smile', 'surprised']) p.faces[k].visible = (k === (s.face || 'calm'));
}

// =====================================================================================================================
// 9 · 7 镜机位（每个镜头一个明确的运动；切点 = 分镜时间码）
// =====================================================================================================================
function camAt(tRaw) {
  const t = Math.min(tRaw, HOLD);
  const P = posAt(t);
  const S = stateAt(t);
  const mx = (P.gx + P.rx) / 2, mz = (P.gz + P.rz) / 2;
  if (t < 2.5) {                                          // S1 0.0–2.5 全景 · 缓慢推近 3%→8%
    const u = sm(0, 2.5, t), dist = 58 / (1.03 + 0.05 * u);
    return { tx: 0.4, ty: 7.9, tz: -1.8, azim: 0.4 * u, pitch: 14, dist, fx: DANCE.x, fy: 2.5, fz: DANCE.z, band: 0.2, ramp: 0.26, blur: 9 };
  }
  if (t < 12.5) {                                         // S2 2.5–12.5 共舞 10.0s：**一镜到底**中景（不切、不推成特写）
    const u = sm(2.5, 12.5, t);
    return { tx: DANCE.x, ty: 2.8, tz: DANCE.z, azim: -6 + 20 * u, pitch: 12 - 1.5 * u, dist: 30.5 - 1.5 * u, fx: mx, fy: 2.5, fz: mz, band: 0.17, ramp: 0.28, blur: 12 };
  }
  if (t < 15.0) {                                         // S3 12.5–15.0 侧向跟拍走向树下收纳箱；14.15–14.95 焦点转到存放处
    const u = sm(12.5, 15.0, t), rack = sm(14.15, 14.95, t);
    return { tx: mx - 0.35, ty: 2.65, tz: mz - 0.2, azim: mix(4, 14, u), pitch: 12, dist: mix(30, 28, u),
      fx: mix(mx, GIFT0.x, rack), fy: mix(2.45, GIFT0.y + 0.7, rack), fz: mix(mz, GIFT0.z + 0.6, rack), band: 0.18, ramp: 0.28, blur: 11 };
  }
  if (t < 17.5) {                                         // S4 15.0–17.5：G 蹲下从收纳箱捧起礼物 → 16.55 硬切礼物微距
    if (t < 16.55) {
      const u = sm(15.0, 16.55, t);
      return { tx: mix(END.G[0] + 0.55, GIFT0.x + 0.55, u), ty: mix(2.95, 2.2, u), tz: mix(END.G[1] - 0.1, GIFT0.z + 0.5, u), azim: mix(14, 9, u), pitch: mix(10, 8, u), dist: mix(23, 19, u),
        fx: mix(END.G[0], GIFT0.x, u), fy: mix(2.5, GIFT0.y + 0.5, u), fz: mix(END.G[1] - 0.2, GIFT0.z + 0.2, u), band: 0.17, ramp: 0.28, blur: 12 };
    }
    const u = sm(16.55, 17.5, t);
    return { tx: S.gp.x, ty: S.gp.y + 0.72, tz: S.gp.z, azim: mix(8, 5, u), pitch: 7, dist: mix(9.4, 8.2, u),
      fx: S.gp.x, fy: S.gp.y + 0.7, fz: S.gp.z, band: 0.12, ramp: 0.26, blur: 15 };
  }
  if (t < 19.8) {                                         // S5 17.5–19.8 赠礼与反应：双人 → 缓推 R（18.15–18.95）→ 微回拉（19.05–19.8）
    const push = sm(18.15, 18.95, t) * (1 - sm(19.05, 19.8, t));
    const tx = mix(mx, END.R[0], push), ty = mix(3.0, 3.15, push), tz = mix(mz, END.R[1], push);
    return { tx, ty, tz, azim: mix(5, 1, push), pitch: 9, dist: 25.5 - 9.0 * push, fx: tx, fy: ty - 0.25, fz: tz + 0.35, band: 0.14, ramp: 0.26, blur: 14 };
  }
  if (t < 21.0) {                                          // S6 19.8–21.0 收尾：回全景，缓慢拉远
    const u = sm(19.8, 21.0, t);
    return { tx: 2.6, ty: 7.5, tz: -2.0, azim: 0.3, pitch: 14, dist: 47 + 6.5 * u, fx: 5.8, fy: 2.5, fz: -1.9, band: 0.2, ramp: 0.26, blur: 9 };
  }
  // S7 21.0–24.5 庆祝：镜头推近到中景（对准礼盒落点 C7），22.2 后缓推，24.1–24.5 定格
  const u7 = sm(21.0, 22.2, t), v7 = sm(22.2, HOLD, t);
  const gp7 = stateAt(t).gp;
  return { tx: mix(2.6, C7.x, u7), ty: mix(7.5, C7.y, u7), tz: mix(-2.0, C7.z, u7), azim: mix(0.3, 0, u7), pitch: mix(14, 8, u7), dist: mix(53.5, 27.0 - 1.5 * v7, u7),
    fx: gp7.x, fy: gp7.y + 0.975 * 0.66 * S7_SCALE, fz: gp7.z, band: 0.24, ramp: 0.3, blur: 8 };
}

// =====================================================================================================================
// 10 · 接线：相机控制器 / 每帧姿态 / 灯光 / 循环
// =====================================================================================================================
let loopArmed = !(Q.has('t') || Q.has('play') || Q.has('capture'));

H.setCameraController((time, dt, ctx) => {
  if (time <= 1e-6) for (const h of H.hinges) h.reset(1);    // 立体书在 t=0 就是立起来的
  const c = camAt(Math.min(time, DUR));
  const a = c.azim * DEG, p = c.pitch * DEG, cp = Math.cos(p);
  ctx.target.set(c.tx, c.ty, c.tz);
  ctx.camera.position.set(c.tx + Math.sin(a) * cp * c.dist, c.ty + Math.sin(p) * c.dist, c.tz + Math.cos(a) * cp * c.dist);
  ctx.camera.lookAt(ctx.target);
  ctx.setFocus(c.fx, c.fy, c.fz);
  ctx.post.o.focusBand = c.band; ctx.post.o.ramp = c.ramp; ctx.post.o.maxBlur = c.blur;
  ctx.fitShadow(ctx.lights, ctx.target);
});

// =====================================================================================================================
// 9b · S7 庆祝层：纸艺「圣诞快乐」标题 + 接收礼物者名字（canvas 2D → CanvasTexture → 相机前半程的透明面片）
//   · 轮廓优先：干净实心红纸字面 + 纸白厚边 + 深棕厚切边 + 受光侧浅高光 + 顶部雪帽（无多层细描边 / 无光晕 / 无羽化）
//   · 配色取自布景：圣诞红 #B23A32（字面 / 剪纸投影）、纸白 #F6F0E6（厚边 / 雪帽 / 雪花）、深棕 #5A3E2B（切边）、
//     暖金 #E3B25C（灯串 / 星）、松绿 #2F5A3A（冬青）—— 夜色纸蓝 #22344A 背景上高对比
//   · ?name=（1–12 字，默认「亲爱的」）显示在「圣诞快乐」正上方居中：与主标题完全同款 paperText，仅字号更小（无底衬）
//   · 画布加大（标题 2304×768 / 字号 470；名字 1536×360 / 字号 255）→ 1080 宽下约 2.4× 超采样，边缘清晰
// =====================================================================================================================
const NAME_RAW = String(Q.get('name') || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim();
const RECEIVER_NAME = ([...NAME_RAW].slice(0, 12).join('')) || '亲爱的';
const PAPER_FONT = '"Kaiti SC", "STKaiti", "Songti SC", "STSong", "Hiragino Mincho ProN", serif';
const grainRnd = (() => { let s = 20261224; return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; })();

// 纸艺字（逐字）：① 圣诞红剪纸投影（平涂错位）② 深棕厚切边 ③ 纸白厚边 ④ 干净实心红字面 + 受光侧浅高光 + 极淡纸纹 + 顶部雪帽
function paperText(g, tmp, tg, text, cx, cy, font, size) {
  const k = size / 470;
  const chars = [...text];
  g.save(); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  const ws = chars.map((c) => g.measureText(c).width);
  const total = ws.reduce((a, b) => a + b, 0);
  let x = cx - total / 2;
  chars.forEach((ch, i) => {
    const ccx = x + ws[i] / 2; x += ws[i];
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = '#B23A32'; g.strokeStyle = '#B23A32'; g.lineWidth = 10 * k;
    g.strokeText(ch, ccx + 13 * k, cy + 17 * k); g.fillText(ch, ccx + 13 * k, cy + 17 * k); g.restore();
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.lineWidth = 44 * k; g.strokeStyle = '#5A3E2B'; g.strokeText(ch, ccx, cy); g.restore();
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.lineWidth = 30 * k; g.strokeStyle = '#F6F0E6'; g.strokeText(ch, ccx, cy); g.restore();
    tg.clearRect(0, 0, 640, 640);
    tg.save(); tg.font = font; tg.textAlign = 'center'; tg.textBaseline = 'middle';
    tg.lineJoin = 'round'; tg.lineWidth = 10 * k; tg.strokeStyle = '#B23A32';
    tg.strokeText(ch, 320, 320);
    tg.fillStyle = '#B23A32'; tg.fillText(ch, 320, 320);
    tg.globalCompositeOperation = 'source-atop';
    const hl = tg.createLinearGradient(110, 110, 470, 470);
    hl.addColorStop(0, 'rgba(246,240,230,0.26)'); hl.addColorStop(0.45, 'rgba(246,240,230,0.03)'); hl.addColorStop(1, 'rgba(90,62,43,0.10)');
    tg.fillStyle = hl; tg.fillRect(0, 0, 640, 640);
    for (let q = 0; q < 200; q++) {
      const gx = grainRnd() * 640, gy = grainRnd() * 640, len = 3 + grainRnd() * 10, a = grainRnd() * 6.2832;
      tg.strokeStyle = grainRnd() > 0.5 ? 'rgba(246,240,230,' + (0.035 + grainRnd() * 0.045).toFixed(3) + ')' : 'rgba(90,62,43,' + (0.035 + grainRnd() * 0.04).toFixed(3) + ')';
      tg.lineWidth = 1.5 + grainRnd() * 1.2; tg.beginPath(); tg.moveTo(gx, gy); tg.lineTo(gx + Math.cos(a) * len, gy + Math.sin(a) * len); tg.stroke();
    }
    const snowY = 320 - 0.33 * size;
    const sg = tg.createLinearGradient(0, snowY - 0.24 * size, 0, snowY + 0.10 * size);
    sg.addColorStop(0, '#F6F0E6'); sg.addColorStop(0.78, '#F2EBDD'); sg.addColorStop(1, 'rgba(246,240,230,0)');
    tg.fillStyle = sg;
    tg.beginPath(); tg.moveTo(0, 0); tg.lineTo(640, 0); tg.lineTo(640, snowY);
    for (let q = 640; q >= 0; q -= 26) tg.lineTo(q, snowY + 13 * k * Math.sin(q * 0.055 + i * 1.1));
    tg.closePath(); tg.fill();
    tg.strokeStyle = 'rgba(90,62,43,0.32)'; tg.lineWidth = 3 * k;
    tg.beginPath();
    for (let q = 0; q <= 640; q += 26) { const yy = snowY + 13 * k * Math.sin(q * 0.055 + i * 1.1); q ? tg.lineTo(q, yy) : tg.moveTo(q, yy); }
    tg.stroke();
    tg.restore();
    g.drawImage(tmp, ccx - 320, cy - 320);
  });
  g.restore();
}

// ---- 主标题「圣诞快乐」（2304×768，字号 470）--------------------------------------------
const TITLE_C = document.createElement('canvas');
TITLE_C.width = 2304; TITLE_C.height = 768;
const TITLE_TMP = document.createElement('canvas'); TITLE_TMP.width = 640; TITLE_TMP.height = 640;
const TITLE_TG = TITLE_TMP.getContext('2d');
(() => {
  const g = TITLE_C.getContext('2d');
  const size = 470, font = '700 ' + size + 'px ' + PAPER_FONT;
  paperText(g, TITLE_TMP, TITLE_TG, '圣诞快乐', 1152, 392, font, size);
  // 上方灯串（纸艺小灯泡：暖金 / 圣诞红 / 纸白，深棕细边，无光晕）
  const strY = (x) => { const u = (x - 225) / 1854; return 120 + 111 * 4 * u * (1 - u) * 0.42; };
  g.save(); g.strokeStyle = '#5A3E2B'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(225, strY(225)); for (let x = 240; x <= 2079; x += 30) g.lineTo(x, strY(x)); g.stroke(); g.restore();
  const BULB = ['#E3B25C', '#B23A32', '#F6F0E6', '#E3B25C'];
  for (let i = 0; i < 11; i++) {
    const x = 225 + i * 185.4, y = strY(x) + 24, col = BULB[i % 4];
    g.fillStyle = col; g.strokeStyle = '#5A3E2B'; g.lineWidth = 4.5;
    g.beginPath(); g.arc(x, y, 21, 0, 6.2832); g.fill(); g.stroke();
    g.fillStyle = 'rgba(246,240,230,0.5)'; g.beginPath(); g.arc(x - 7, y - 7, 6, 0, 6.2832); g.fill();
  }
  // 纸片金星（暖金 + 深棕边）
  const star = (cx, cy2, r, rot) => {
    g.save(); g.translate(cx, cy2); g.rotate(rot);
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.44 : r; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath();
    g.fillStyle = '#E3B25C'; g.strokeStyle = '#5A3E2B'; g.lineWidth = 5; g.fill(); g.stroke(); g.restore();
  };
  star(168, 78, 45, 0.2); star(2136, 90, 39, -0.3); star(1152, 51, 51, 0.05); star(588, 60, 27, 0.5); star(1725, 54, 27, -0.5);
  // 纸白雪花
  const snow = (cx, cy2, r, al) => {
    g.save(); g.translate(cx, cy2); g.strokeStyle = 'rgba(246,240,230,' + al + ')'; g.lineWidth = r * 0.17; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.moveTo(0, -r * 0.6); g.lineTo(r * 0.32, -r * 0.84); g.moveTo(0, -r * 0.6); g.lineTo(-r * 0.32, -r * 0.84); g.stroke(); }
    g.restore();
  };
  snow(105, 648, 62, 0.95); snow(2199, 639, 56, 0.95); snow(450, 716, 34, 0.8); snow(1854, 710, 38, 0.8); snow(1152, 746, 28, 0.65);
  // 冬青叶 + 红果（两端；松绿 #2F5A3A + 圣诞红）
  const holly = (bx, by, s) => {
    g.save(); g.translate(bx, by); g.scale(s, s);
    const leaf = (rot, sc) => { g.save(); g.rotate(rot); g.scale(sc, sc); g.fillStyle = '#2F5A3A'; g.strokeStyle = '#5A3E2B'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(36, -22, 74, 0); g.quadraticCurveTo(36, 22, 0, 0); g.closePath(); g.fill(); g.stroke(); g.restore(); };
    leaf(-0.55, 1.0); leaf(0.55, 1.0); leaf(0.05, 0.8);
    for (const [dx, dy] of [[10, 6], [26, -2], [18, 22]]) { g.fillStyle = '#B23A32'; g.strokeStyle = '#5A3E2B'; g.lineWidth = 4; g.beginPath(); g.arc(dx, dy, 12, 0, 6.2832); g.fill(); g.stroke(); g.fillStyle = 'rgba(246,240,230,0.5)'; g.beginPath(); g.arc(dx - 4, dy - 4, 4, 0, 6.2832); g.fill(); }
    g.restore();
  };
  holly(78, 501, 1.5); holly(2226, 501, -1.5);
})();

// ---- 接收礼物者名字（?name=，1–12 字；与主标题完全同款 paperText，仅字号更小；无底衬）--------
const NAME_C = document.createElement('canvas');
NAME_C.width = 1536; NAME_C.height = 360;
const NAME_TMP = document.createElement('canvas'); NAME_TMP.width = 640; NAME_TMP.height = 640;
const NAME_TG = NAME_TMP.getContext('2d');
(() => {
  const g = NAME_C.getContext('2d');
  let size = 255;
  g.font = '700 ' + size + 'px ' + PAPER_FONT;
  const w0 = g.measureText(RECEIVER_NAME).width;
  if (w0 > 1335) size = Math.max(93, Math.floor(size * 1335 / w0));
  const font = '700 ' + size + 'px ' + PAPER_FONT;
  g.font = font;
  const tw = g.measureText(RECEIVER_NAME).width;
  // 名字两侧小金星 + 板外小雪花（与主标题同一套装饰；无底衬）
  const star2 = (cx, cy2, r) => {
    g.save(); g.translate(cx, cy2); g.rotate(0.15);
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr2 = i % 2 ? r * 0.44 : r; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr2, Math.sin(a) * rr2); } g.closePath();
    g.fillStyle = '#E3B25C'; g.strokeStyle = '#5A3E2B'; g.lineWidth = 4; g.fill(); g.stroke(); g.restore();
  };
  const snow2 = (cx, cy2, r) => {
    g.save(); g.translate(cx, cy2); g.strokeStyle = 'rgba(246,240,230,0.92)'; g.lineWidth = r * 0.17; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.moveTo(0, -r * 0.6); g.lineTo(r * 0.32, -r * 0.84); g.moveTo(0, -r * 0.6); g.lineTo(-r * 0.32, -r * 0.84); g.stroke(); }
    g.restore();
  };
  const sx1 = Math.max(40, 768 - tw / 2 - 96), sx2 = Math.min(1498, 768 + tw / 2 + 96);
  star2(sx1, 186, 38); star2(sx2, 186, 38);
  if (sx1 > 120) snow2(sx1 - 70, 292, 24);
  if (sx2 < 1420) snow2(sx2 + 70, 292, 24);
  paperText(g, NAME_TMP, NAME_TG, RECEIVER_NAME, 768, 186, font, size);
})();

const titleTex = new THREE.CanvasTexture(TITLE_C);
titleTex.colorSpace = THREE.SRGBColorSpace;
titleTex.anisotropy = 4;
const titleMat = new THREE.MeshBasicMaterial({ map: titleTex, transparent: true, alphaTest: 0.02, depthWrite: true, depthTest: true, toneMapped: false, side: THREE.DoubleSide });
const titleMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), titleMat);
titleMesh.visible = false; titleMesh.renderOrder = 20;
H.scene.add(titleMesh);
const nameTex = new THREE.CanvasTexture(NAME_C);
nameTex.colorSpace = THREE.SRGBColorSpace;
nameTex.anisotropy = 4;
const nameMat = new THREE.MeshBasicMaterial({ map: nameTex, transparent: true, alphaTest: 0.02, depthWrite: true, depthTest: true, toneMapped: false, side: THREE.DoubleSide });
const nameMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), nameMat);
nameMesh.visible = false; nameMesh.renderOrder = 21;
H.scene.add(nameMesh);
const _titleObj = new THREE.Object3D();
function camPosOf(c) {
  const a = c.azim * DEG, p = c.pitch * DEG, cp = Math.cos(p);
  return { x: c.tx + Math.sin(a) * cp * c.dist, y: c.ty + Math.sin(p) * c.dist, z: c.tz + Math.cos(a) * cp * c.dist };
}
// 把一层纸艺字贴到相机前半程（景深焦面内、所有场景物件之前）：offFrac = 相对画面中心的上移量（画面高的比例）
function placeTitleLayer(mesh, mat, cv, tk, offFrac, widthFrac, t, t0) {
  mesh.visible = tk > 0.002;
  if (!mesh.visible) return;
  const c = camAt(t), cp = camPosOf(c);
  const fwx = c.tx - cp.x, fwy = c.ty - cp.y, fwz = c.tz - cp.z;
  const fl = Math.hypot(fwx, fwy, fwz) || 1;
  _titleObj.position.set(cp.x, cp.y, cp.z); _titleObj.up.set(0, 1, 0); _titleObj.lookAt(c.tx, c.ty, c.tz);
  _titleObj.rotateY(Math.PI);   // Object3D.lookAt 让 +z 朝目标，相机是 −z 朝目标 → 转 180° 正面朝相机（文字不镜像）
  const q = _titleObj.quaternion;
  const ux = 2 * (q.x * q.y - q.w * q.z), uy = 1 - 2 * (q.x * q.x + q.z * q.z), uz = 2 * (q.y * q.z + q.w * q.x);
  const d = c.dist * 0.5;
  const fovY = (H.camera.fov || 34.3) * Math.PI / 180;
  const frameH = 2 * d * Math.tan(fovY / 2), frameW = frameH * (H.camera.aspect || 0.5625);
  const w = widthFrac * frameW * (0.84 + 0.16 * tk), h = w * (cv.height / cv.width);
  const off = offFrac * frameH;
  mesh.position.set(cp.x + fwx / fl * d + ux * off, cp.y + fwy / fl * d + uy * off, cp.z + fwz / fl * d + uz * off);
  mesh.quaternion.copy(q);
  mesh.rotateZ(0.028 * Math.sin((t - t0) * 2.5));
  mesh.scale.set(w, h, 1);
  const br = 0.95 + 0.05 * Math.sin((t - t0) * 3.2);
  mat.color.setRGB(br, br, br);
  mat.opacity = tk;
}

const LIGHT_ON = [[0.15, 0.75], [0.65, 1.25], [1.15, 1.85]];
H.onStep((time, dt) => {
  const t = Math.min(time, DUR);
  const S = stateAt(t);
  applyPose(puppetG, S.stG);
  applyPose(puppetR, S.stR);
  giftH.group.position.set(S.gp.x, S.gp.y, S.gp.z);
  giftH.group.rotation.y = S.gp.yaw;
  giftH.group.scale.setScalar(0.66 * (S.gp.s || 1));           // S7 礼盒放大（GIFT_S 0.66 × 2.4）
  // ---- S7 庆祝：「圣诞快乐」主标题 + 上方接收礼物者名字（22.0 起淡入，轻微摇摆 + 哑光纸光呼吸）----
  placeTitleLayer(titleMesh, titleMat, TITLE_C, sm(22.0, 22.4, t), 0.225, 0.90, t, 22.0);
  placeTitleLayer(nameMesh, nameMat, NAME_C, sm(22.15, 22.55, t), 0.385, 0.68, t, 22.15);
  // 灯串逐段亮起（S1 自下而上）；S7 再依次微亮；轻微闪烁
  for (let i = 0; i < bulbStrings.length; i++) {
    const on = sm(LIGHT_ON[i][0], LIGHT_ON[i][1], t);
    const again = sm(19.9 + i * 0.12, 20.32 + i * 0.12, t);
    const tw = 0.86 + 0.14 * Math.sin(t * 3.1 + i * 1.7);
    bulbStrings[i].mat.emissiveIntensity = 0.04 + (2.3 * on + 0.7 * again) * tw;
  }
  starMesh.material[0].emissiveIntensity = 0.35 + 2.5 * sm(1.2, 2.5, t) * (0.9 + 0.1 * Math.sin(t * 2.3));
  life.update(dt, LIFE_C);
  if (loopArmed && time > DUR + 1.2) window.__papercraft.restart();   // 实时观看：停 1.2s 后循环
});

H.start();

window.__christmas = {
  duration: DUR, giver: GIVER_WOMAN ? 'woman' : 'man',
  shots: [0, 2.5, 12.5, 15.0, 17.5, 19.8, 21.0, 24.5],
  cameraAt: camAt, stateAt,
  parts: { G: puppetG, R: puppetR, gift: giftH, tree: treeH },   // 供 QA 脚本读世界坐标（穿模自检）
  name: RECEIVER_NAME, title: titleMesh, titleCanvas: TITLE_C, nameMesh, nameCanvas: NAME_C,
};

// ?t=SEC / ?play=0：定格（同时停掉实时循环）
if (Q.has('t') || Q.has('play')) {
  const sec = Q.has('t') ? Math.max(0, Math.min(DUR, Number(Q.get('t')) || 0)) : 0;
  window.__papercraft.restart();
  window.__papercraft.step(sec, 30);
}
