/* Twin Lanterns — procedural vector scenes (zero external assets).
   Every scene is painted with Canvas 2D shapes: layered background
   (sky / distant silhouettes / midground / ground) plus 52 objects
   drawn by the object painters below. The same seed always paints
   the same picture, so twin panels are pixel-identical except for
   the injected differences. */
'use strict';

/* ---------- color helpers ---------- */
function shade(hex, amt) { /* amt -1..1 */
  var n = parseInt(hex.slice(1), 16);
  var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= (1 + amt); g *= (1 + amt); b *= (1 + amt); }
  return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function ell(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
function tri(ctx, x1, y1, x2, y2, x3, y3) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); }
function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }

/* ---------- scene definitions ---------- */
var SCENES = [
  { id: 'night-market', en: 'Night Market', zh: '夜市灯会', icon: '🏮',
    enDesc: 'Lantern stalls, drums and drifting balloons under a festival sky.',
    zhDesc: '灯会摊位、鼓声与飘浮的气球，节日的夜空。',
    sky: ['#1d2650', '#3a2a63', '#7a3b69'], ground: '#4a2c4f', ground2: '#5d3860', bg: 'roofs',
    palette: ['#e64545', '#f5a623', '#f7d154', '#2eb8a6', '#4a90d9', '#e56bb1', '#8e6cc8', '#ff7b54'],
    skyTypes: ['lantern', 'roundLantern', 'flag', 'balloon', 'kite'],
    midTypes: ['stall', 'umbrella', 'sign', 'lantern', 'drum', 'roundLantern', 'pinwheel'],
    groundTypes: ['crate', 'jar', 'basket', 'cat', 'drum', 'lantern', 'hat', 'person', 'pinwheel'] },
  { id: 'teahouse', en: 'Teahouse', zh: '茶馆', icon: '🍵',
    enDesc: 'Steaming teapots, paper windows and a very patient cat.',
    zhDesc: '冒着热气的茶壶、纸窗，和一只很有耐心的猫。',
    sky: ['#f3e2c2', '#ecd3a8', '#e2bc82'], ground: '#8a5a33', ground2: '#9c6a3d', bg: 'teahouse',
    palette: ['#c0392b', '#1f7a6d', '#d9a441', '#5b7fa6', '#8e5aa8', '#d96c47', '#4e9a51', '#b5651d'],
    skyTypes: ['lantern', 'scroll', 'window', 'bird', 'fan'],
    midTypes: ['window', 'scroll', 'plant', 'clock', 'sign', 'lantern'],
    groundTypes: ['teapot', 'cup', 'chair', 'table', 'jar', 'cat', 'plant', 'person'] },
  { id: 'study', en: 'The Study', zh: '书房', icon: '📚',
    enDesc: 'Towering bookshelves, scrolls and lamplight for night owls.',
    zhDesc: '高高的书架、卷轴，与夜猫子的灯光。',
    sky: ['#3d2c4e', '#54406b', '#6b5484'], ground: '#4c3423', ground2: '#5d412c', bg: 'shelves',
    palette: ['#b03a2e', '#2471a3', '#229954', '#b7950b', '#7d3c98', '#ca6f1e', '#148f77', '#922b21'],
    skyTypes: ['window', 'scroll', 'clock', 'lamp', 'star'],
    midTypes: ['book', 'scroll', 'lamp', 'plant', 'sign', 'jar'],
    groundTypes: ['book', 'chair', 'table', 'lamp', 'cat', 'crate', 'teapot', 'giftbox'] },
  { id: 'courtyard', en: 'Courtyard Garden', zh: '庭院', icon: '🌸',
    enDesc: 'Blossom trees, kites and mushrooms after spring rain.',
    zhDesc: '花树、风筝，和春雨后的蘑菇。',
    sky: ['#8fd0e8', '#b8e4f2', '#e8f7e0'], ground: '#5da85c', ground2: '#6fb96a', bg: 'garden',
    palette: ['#e56bb1', '#f5a623', '#e64545', '#7bc96f', '#4a90d9', '#f7d154', '#ff8fab', '#2eb8a6'],
    skyTypes: ['kite', 'bird', 'balloon', 'cloud', 'flag'],
    midTypes: ['tree', 'lantern', 'umbrella', 'plant', 'sign', 'bird', 'pinwheel'],
    groundTypes: ['flower', 'mushroom', 'cat', 'jar', 'basket', 'plant', 'hat', 'person'] },
  { id: 'harbor', en: 'Harbor at Dusk', zh: '港口', icon: '⛵',
    enDesc: 'Sails, gulls and lantern light dancing on the water.',
    zhDesc: '船帆、海鸥，与水面上跳舞的灯光。',
    sky: ['#2c4a7c', '#e07a4f', '#f7b267'], ground: '#1d5c73', ground2: '#26738c', bg: 'harbor',
    palette: ['#e64545', '#f5a623', '#f7f3e8', '#2eb8a6', '#4a90d9', '#f7d154', '#e56bb1', '#ff7b54'],
    skyTypes: ['bird', 'cloud', 'flag', 'kite', 'star'],
    midTypes: ['boat', 'sail', 'lamp', 'lantern', 'sign', 'flag'],
    groundTypes: ['fish', 'crate', 'basket', 'jar', 'boat', 'cat', 'hat', 'person'] },
  { id: 'snow-cabin', en: 'Snow Cabin', zh: '雪山小屋', icon: '⛄',
    enDesc: 'A glowing cabin, pine trees and one proud snowman.',
    zhDesc: '亮着灯的小屋、松树，和一个骄傲的雪人。',
    sky: ['#22355e', '#3c5a8a', '#7fa6c9'], ground: '#eef4fb', ground2: '#dce9f6', bg: 'snow',
    palette: ['#e64545', '#f5a623', '#2e7d5b', '#4a90d9', '#f7d154', '#e56bb1', '#8e6cc8', '#ff7b54'],
    skyTypes: ['star', 'moon', 'cloud', 'lantern', 'bird'],
    midTypes: ['tree', 'window', 'lamp', 'lantern', 'sign', 'hat'],
    groundTypes: ['snowman', 'crate', 'mushroom', 'cat', 'jar', 'lantern', 'basket', 'giftbox', 'person'] },
  { id: 'market', en: 'Morning Market', zh: '菜市场', icon: '🥕',
    enDesc: 'Pumpkins, fish, flowers and the freshest colors in town.',
    zhDesc: '南瓜、鲜鱼、鲜花，和全城最新鲜的颜色。',
    sky: ['#ffe3a3', '#ffd98a', '#ffc46b'], ground: '#b07a45', ground2: '#c28a52', bg: 'market',
    palette: ['#e64545', '#f28c28', '#57a639', '#f7d154', '#e56bb1', '#4a90d9', '#8e6cc8', '#d96c47'],
    skyTypes: ['umbrella', 'flag', 'sign', 'balloon', 'bird'],
    midTypes: ['stall', 'umbrella', 'sign', 'basket', 'lantern', 'hat', 'pinwheel'],
    groundTypes: ['vegetable', 'pumpkin', 'fish', 'flower', 'crate', 'jar', 'bottle', 'person', 'giftbox'] },
  { id: 'observatory', en: 'Observatory', zh: '星空天文台', icon: '🔭',
    enDesc: 'Telescopes, planets and a sky full of secrets.',
    zhDesc: '望远镜、行星，和满天秘密的星空。',
    sky: ['#0d1330', '#1d2650', '#33265e'], ground: '#2a2f52', ground2: '#363c66', bg: 'observatory',
    palette: ['#f5b942', '#e56bb1', '#4a90d9', '#2eb8a6', '#e64545', '#f7d154', '#8e6cc8', '#ff8fab'],
    skyTypes: ['star', 'moon', 'planet', 'cloud', 'kite'],
    midTypes: ['telescope', 'window', 'lantern', 'scroll', 'clock', 'sign'],
    groundTypes: ['telescope', 'book', 'lamp', 'cat', 'crate', 'jar', 'chair', 'giftbox'] }
];

var FLIPPABLE = { cat: 1, bird: 1, fish: 1, boat: 1, sail: 1, teapot: 1, flag: 1, kite: 1,
  telescope: 1, sign: 1, scroll: 1, chair: 1, lamp: 1, umbrella: 1, snowman: 1, fan: 1, hat: 1,
  person: 1, pinwheel: 1 };
var LIGHTABLE = { lantern: 1, roundLantern: 1, lamp: 1, window: 1, star: 1, sign: 1, moon: 1, planet: 1 };
var PATTERNABLE = { lantern: 1, roundLantern: 1, umbrella: 1, jar: 1, balloon: 1, book: 1, flag: 1,
  hat: 1, pumpkin: 1, cup: 1, basket: 1, drum: 1, kite: 1, planet: 1, sail: 1, fan: 1,
  pinwheel: 1, giftbox: 1 };

/* ---------- backgrounds (identical for both twins) ---------- */
function bgStars(ctx, rng, W, H, n, alpha) {
  ctx.save();
  for (var i = 0; i < n; i++) {
    var x = rng() * W, y = rng() * H * 0.55, r = 0.8 + rng() * 1.9;
    ctx.globalAlpha = alpha * (0.35 + rng() * 0.65);
    ctx.fillStyle = '#fff6d8'; circ(ctx, x, y, r); ctx.fill();
    if (rng() < 0.18) { ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 1;
      line(ctx, x - r * 3, y, x + r * 3, y); line(ctx, x, y - r * 3, x, y + r * 3); }
  }
  ctx.restore();
}
function bgMoon(ctx, x, y, r) {
  var g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.2);
  g.addColorStop(0, 'rgba(255,240,190,0.55)'); g.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = g; circ(ctx, x, y, r * 3.2); ctx.fill();
  ctx.fillStyle = '#fdf3cf'; circ(ctx, x, y, r); ctx.fill();
  ctx.fillStyle = 'rgba(220,200,150,0.6)';
  circ(ctx, x - r * 0.35, y - r * 0.2, r * 0.18); ctx.fill();
  circ(ctx, x + r * 0.3, y + r * 0.35, r * 0.13); ctx.fill();
  circ(ctx, x + r * 0.45, y - r * 0.4, r * 0.1); ctx.fill();
}
function bgRoofline(ctx, rng, W, baseY, color, litWindows) {
  ctx.fillStyle = color;
  var x = -20;
  while (x < W + 20) {
    var w = 70 + rng() * 90, h = 60 + rng() * 110;
    ctx.fillRect(x, baseY - h, w, h);
    tri(ctx, x - 8, baseY - h, x + w / 2, baseY - h - 26 - rng() * 18, x + w + 8, baseY - h); ctx.fill();
    if (litWindows) {
      for (var wy = baseY - h + 16; wy < baseY - 18; wy += 26)
        for (var wx = x + 10; wx < x + w - 14; wx += 24)
          if (rng() < 0.55) { ctx.fillStyle = rng() < 0.8 ? 'rgba(255,205,110,0.9)' : 'rgba(180,220,255,0.85)';
            ctx.fillRect(wx, wy, 11, 14); ctx.fillStyle = color; }
    }
    x += w + 6 + rng() * 16;
  }
}
function bgStringLights(ctx, rng, W, y0, sag, colors) {
  for (var s = 0; s < 3; s++) {
    var y = y0 + s * 34;
    ctx.strokeStyle = 'rgba(30,20,40,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-10, y);
    ctx.quadraticCurveTo(W / 2, y + sag, W + 10, y - 6); ctx.stroke();
    for (var i = 0; i <= 14; i++) {
      var t = i / 14, px = -10 + t * (W + 20);
      var py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag) + t * t * (y - 6);
      var c = colors[Math.floor(rng() * colors.length)];
      var g = ctx.createRadialGradient(px, py + 7, 1, px, py + 7, 13);
      g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 0.5; ctx.fillStyle = g; circ(ctx, px, py + 7, 13); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = c; ell(ctx, px, py + 7, 4.6, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; circ(ctx, px - 1.4, py + 4.6, 1.5); ctx.fill();
    }
  }
}
function drawBackground(ctx, scene, W, H, rng) {
  var g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, scene.sky[0]); g.addColorStop(0.55, scene.sky[1]); g.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  var groundY = H * 0.74;
  if (scene.bg === 'roofs' || scene.bg === 'observatory' || scene.bg === 'snow') bgStars(ctx, rng, W, H, 90, 0.95);
  if (scene.bg === 'harbor') bgStars(ctx, rng, W, H, 26, 0.5);
  if (scene.bg === 'roofs') { bgMoon(ctx, W - 86, 66, 30); bgRoofline(ctx, rng, W, groundY + 26, 'rgba(24,20,54,0.85)', true); }
  if (scene.bg === 'observatory') {
    bgMoon(ctx, 84, 62, 26);
    ctx.fillStyle = 'rgba(16,18,44,0.9)';
    ctx.beginPath(); ctx.arc(W * 0.78, groundY + 30, 118, Math.PI, 0); ctx.fill();
    ctx.fillRect(W * 0.78 - 118, groundY + 28, 236, 60);
    ctx.save(); ctx.translate(W * 0.78 + 34, groundY - 66); ctx.rotate(-0.6);
    ctx.fillRect(-9, -96, 18, 110); ctx.restore();
    bgRoofline(ctx, rng, W * 0.55, groundY + 30, 'rgba(20,22,52,0.8)', true);
  }
  if (scene.bg === 'snow') {
    bgMoon(ctx, W - 80, 60, 27);
    ctx.fillStyle = 'rgba(90,120,170,0.75)';
    tri(ctx, -30, groundY + 30, 150, 130, 330, groundY + 30); ctx.fill();
    tri(ctx, 220, groundY + 30, 430, 100, 660, groundY + 30); ctx.fill();
    ctx.fillStyle = 'rgba(240,248,255,0.95)';
    tri(ctx, 118, 168, 150, 130, 182, 168); ctx.fill();
    tri(ctx, 392, 142, 430, 100, 468, 142); ctx.fill();
    for (var i = 0; i < 26; i++) { ctx.fillStyle = 'rgba(255,255,255,0.85)';
      circ(ctx, rng() * W, rng() * H * 0.8, 1.4 + rng() * 2.4); ctx.fill(); }
  }
  if (scene.bg === 'harbor') {
    var sg = ctx.createRadialGradient(W * 0.5, groundY - 8, 8, W * 0.5, groundY - 8, 150);
    sg.addColorStop(0, 'rgba(255,214,140,0.95)'); sg.addColorStop(0.35, 'rgba(255,170,90,0.55)');
    sg.addColorStop(1, 'rgba(255,150,80,0)');
    ctx.fillStyle = sg; circ(ctx, W * 0.5, groundY - 8, 150); ctx.fill();
    ctx.fillStyle = '#ffd98a'; circ(ctx, W * 0.5, groundY - 14, 34); ctx.fill();
    ctx.fillStyle = 'rgba(40,50,90,0.65)';
    tri(ctx, -20, groundY + 16, 130, groundY - 70, 300, groundY + 16); ctx.fill();
    tri(ctx, 420, groundY + 16, 560, groundY - 54, 680, groundY + 16); ctx.fill();
  }
  if (scene.bg === 'garden') {
    ctx.fillStyle = 'rgba(255,244,190,0.95)'; circ(ctx, 78, 64, 32); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,190,0.35)'; circ(ctx, 78, 64, 52); ctx.fill();
    ctx.fillStyle = 'rgba(90,160,110,0.55)';
    ell(ctx, 90, groundY + 34, 230, 74); ctx.fill();
    ell(ctx, 560, groundY + 40, 260, 84); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (var c = 0; c < 5; c++) { var cx = rng() * W, cy = 36 + rng() * 80;
      ell(ctx, cx, cy, 42, 15); ctx.fill(); ell(ctx, cx + 30, cy + 5, 32, 12); ctx.fill(); }
  }
  if (scene.bg === 'teahouse' || scene.bg === 'shelves' || scene.bg === 'market') {
    /* interior wall panels / shelf bands */
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    for (var p = 0; p < 6; p++) ctx.fillRect(18 + p * (W / 6), 22, W / 6 - 26, groundY - 30);
    ctx.strokeStyle = 'rgba(90,55,25,0.35)'; ctx.lineWidth = 3;
    for (var p2 = 0; p2 < 6; p2++) ctx.strokeRect(18 + p2 * (W / 6), 22, W / 6 - 26, groundY - 30);
    if (scene.bg === 'shelves') {
      for (var sh = 0; sh < 3; sh++) {
        var sy = 128 + sh * 96;
        ctx.fillStyle = '#3a2617'; ctx.fillRect(10, sy, W - 20, 10);
        var bx = 20;
        while (bx < W - 40) { var bw = 13 + rng() * 16, bh = 52 + rng() * 30;
          ctx.fillStyle = scene.palette[Math.floor(rng() * scene.palette.length)];
          ctx.globalAlpha = 0.75; ctx.fillRect(bx, sy - bh, bw, bh); ctx.globalAlpha = 1;
          ctx.fillStyle = 'rgba(255,240,200,0.8)'; ctx.fillRect(bx + 2, sy - bh + 7, bw - 4, 3);
          bx += bw + 3 + rng() * 8; }
      }
    }
    if (scene.bg === 'market') bgStringLights(ctx, rng, W, 30, 44, scene.palette);
    if (scene.bg === 'teahouse') bgStringLights(ctx, rng, W, 26, 40, ['#e64545', '#f5a623', '#f7d154']);
  }
  if (scene.bg === 'roofs') bgStringLights(ctx, rng, W, 40, 52, scene.palette);
  /* ground */
  var gg = ctx.createLinearGradient(0, groundY, 0, H);
  gg.addColorStop(0, scene.ground2); gg.addColorStop(1, scene.ground);
  ctx.fillStyle = gg; ctx.fillRect(0, groundY, W, H - groundY);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(0, groundY, W, 4);
  if (scene.bg === 'harbor') {
    ctx.strokeStyle = 'rgba(255,220,160,0.5)'; ctx.lineWidth = 2.4;
    for (var wv = 0; wv < 22; wv++) { var wy2 = groundY + 12 + rng() * (H - groundY - 22);
      var wx2 = W * 0.5 + (rng() - 0.5) * 190 * (0.4 + (wy2 - groundY) / (H - groundY));
      line(ctx, wx2 - 16 - rng() * 22, wy2, wx2 + 16 + rng() * 22, wy2); }
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    for (var wv2 = 0; wv2 < 16; wv2++) { var wy3 = groundY + 10 + rng() * (H - groundY - 18), wx3 = rng() * W;
      ctx.beginPath(); ctx.arc(wx3, wy3, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  }
  if (scene.bg === 'garden' || scene.bg === 'snow') {
    for (var f = 0; f < 46; f++) {
      ctx.fillStyle = scene.bg === 'garden'
        ? scene.palette[Math.floor(rng() * scene.palette.length)] : 'rgba(255,255,255,0.9)';
      circ(ctx, rng() * W, groundY + 12 + rng() * (H - groundY - 20), 2.4 + rng() * 2.6); ctx.fill();
    }
  }
  if (scene.bg === 'teahouse' || scene.bg === 'shelves' || scene.bg === 'market' || scene.bg === 'roofs') {
    ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 2;
    for (var pl = 0; pl < 9; pl++) line(ctx, pl * (W / 8), groundY, pl * (W / 8) - 34, H);
    line(ctx, 0, groundY + (H - groundY) * 0.45, W, groundY + (H - groundY) * 0.45);
  }
  /* soft vignette */
  var vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,8,30,0.20)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

/* ---------- object painters (drawn around origin, unit ~26px) ---------- */
function glow(ctx, r, color) {
  var g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.save(); ctx.globalAlpha = 0.75; ctx.fillStyle = g; circ(ctx, 0, 0, r); ctx.fill(); ctx.restore();
}
function patternMarks(ctx, o, r) {
  if (!o.pattern) return;
  ctx.save(); circ(ctx, 0, 0, r); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3.4;
  var i;
  if (o.pattern === 1) { for (i = -3; i <= 3; i++) line(ctx, i * r * 0.42, -r, i * r * 0.42, r); }
  else if (o.pattern === 2) { for (var a = -2; a <= 2; a++) for (var b = -2; b <= 2; b++) {
      circ(ctx, a * r * 0.52 + (b % 2 ? r * 0.26 : 0), b * r * 0.52, r * 0.13); ctx.fill(); } }
  else if (o.pattern === 3) { for (i = -3; i <= 3; i++) { line(ctx, -r, i * r * 0.42, r, i * r * 0.42);
      line(ctx, i * r * 0.42, -r, i * r * 0.42, r); } }
  ctx.restore();
}
var PAINTERS = {
  lantern: function (ctx, o) {
    if (o.lit) glow(ctx, 52, 'rgba(255,196,80,0.85)');
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 2.4; line(ctx, 0, -40, 0, -24);
    ctx.fillStyle = '#8a5a1d'; rr(ctx, -11, -27, 22, 7, 2); ctx.fill(); rr(ctx, -11, 20, 22, 7, 2); ctx.fill();
    ctx.fillStyle = o.lit ? shade(o.color, 0.18) : shade(o.color, -0.34);
    ell(ctx, 0, 0, 24, 22); ctx.fill();
    ctx.strokeStyle = shade(o.color, -0.32); ctx.lineWidth = 1.8;
    [-15, -7.5, 0, 7.5, 15].forEach(function (x) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.max(3, 24 - Math.abs(x) * 0.55), 22, 0, 0, Math.PI * 2);
      ctx.save(); ctx.translate(x * 0.55, 0); ctx.stroke(); ctx.restore(); });
    patternMarks(ctx, o, 19);
    ctx.fillStyle = o.lit ? '#fff3c4' : shade(o.color, -0.15);
    ctx.font = 'bold 17px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(o.glyph || '福', 0, 1);
    ctx.strokeStyle = '#d64541'; ctx.lineWidth = 2.6;
    line(ctx, 0, 27, 0, 34);
    for (var i = -2; i <= 2; i++) line(ctx, i * 2.4, 34, i * 3.4, 46);
  },
  roundLantern: function (ctx, o) {
    if (o.lit) glow(ctx, 48, 'rgba(255,210,110,0.85)');
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 2.2; line(ctx, 0, -38, 0, -20);
    ctx.fillStyle = o.lit ? shade(o.color, 0.22) : shade(o.color, -0.36);
    circ(ctx, 0, 0, 21); ctx.fill();
    ctx.strokeStyle = shade(o.color, -0.3); ctx.lineWidth = 1.7;
    [-12, -6, 0, 6, 12].forEach(function (x) {
      ctx.beginPath(); ctx.ellipse(x * 0.4, 0, Math.max(2.5, 21 - Math.abs(x) * 0.8), 21, 0, 0, Math.PI * 2); ctx.stroke(); });
    patternMarks(ctx, o, 17);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ell(ctx, -7, -8, 6, 4); ctx.fill();
    ctx.fillStyle = '#8a5a1d'; rr(ctx, -8, -24, 16, 6, 2); ctx.fill(); rr(ctx, -8, 18, 16, 6, 2); ctx.fill();
    ctx.strokeStyle = '#d64541'; ctx.lineWidth = 2.4; line(ctx, 0, 24, 0, 40);
  },
  flag: function (ctx, o) {
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3.4; line(ctx, -16, 30, -16, -32);
    ctx.fillStyle = '#f5b942'; circ(ctx, -16, -34, 4.4); ctx.fill();
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.moveTo(-16, -32);
    ctx.quadraticCurveTo(4, -38, 26, -28); ctx.quadraticCurveTo(6, -20, -16, -13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.22);
    ctx.beginPath(); ctx.moveTo(-16, -13); ctx.quadraticCurveTo(6, -20, 26, -28);
    ctx.quadraticCurveTo(10, -14, -16, -6); ctx.closePath(); ctx.fill();
    patternMarks(ctx, o, 13);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; circ(ctx, 0, -24, 4.6); ctx.fill();
  },
  umbrella: function (ctx, o) {
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 30); ctx.arc(6, 30, 6, Math.PI, 0, true); ctx.stroke();
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? shade(o.color, 0.32) : o.color;
      ctx.beginPath(); ctx.moveTo(0, -26);
      var a1 = Math.PI + i * Math.PI / 6, a2 = Math.PI + (i + 1) * Math.PI / 6;
      ctx.arc(0, -2, 34, a1, a2); ctx.closePath(); ctx.fill();
    }
    patternMarks(ctx, o, 20);
    ctx.strokeStyle = shade(o.color, -0.3); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -2, 34, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#f5b942'; circ(ctx, 0, -29, 3.6); ctx.fill();
  },
  stall: function (ctx, o) {
    ctx.fillStyle = '#7a4a26'; ctx.fillRect(-30, 2, 60, 30);
    ctx.fillStyle = shade('#7a4a26', 0.25); ctx.fillRect(-30, 2, 60, 6);
    for (var i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#fff7e8' : o.color;
      ctx.beginPath(); ctx.moveTo(-36 + i * 14.4, -16); ctx.lineTo(-28.8 + i * 14.4, -34);
      ctx.lineTo(-14.4 + i * 14.4, -34); ctx.lineTo(-21.6 + i * 14.4, -16); ctx.closePath(); ctx.fill();
      circ(ctx, -28.8 + i * 14.4, -15, 7.2); ctx.fill(); }
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 3.4;
    line(ctx, -30, -16, -30, 32); line(ctx, 30, -16, 30, 32);
    var cols = ['#e64545', '#f5a623', '#57a639', '#f7d154', '#e56bb1'];
    for (var j = 0; j < 7; j++) { ctx.fillStyle = cols[(j + (o.seed % 3)) % cols.length];
      circ(ctx, -24 + j * 8, -2 - (j % 2) * 5, 5.4); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; circ(ctx, -25.6 + j * 8, -4 - (j % 2) * 5, 1.7); ctx.fill(); }
    ctx.fillStyle = '#ffe9a8'; rr(ctx, -13, 12, 26, 14, 3); ctx.fill();
    ctx.fillStyle = '#a84e12'; ctx.font = 'bold 11px serif'; ctx.textAlign = 'center';
    ctx.fillText(o.glyph || '市', 0, 23);
  },
  crate: function (ctx, o) {
    ctx.fillStyle = shade(o.color, -0.05); rr(ctx, -24, -14, 48, 38, 3); ctx.fill();
    ctx.strokeStyle = shade(o.color, -0.38); ctx.lineWidth = 3;
    ctx.strokeRect(-24, -14, 48, 38);
    line(ctx, -24, -1, 24, -1); line(ctx, -24, 12, 24, 12);
    line(ctx, -24, -14, 24, 24); line(ctx, 24, -14, -24, 24);
    var cols = ['#e64545', '#f5a623', '#57a639', '#f7d154'];
    for (var j = 0; j < 4; j++) { ctx.fillStyle = cols[(j + o.seed) % 4];
      circ(ctx, -15 + j * 10, -19 - (j % 2) * 4, 6.4); ctx.fill();
      ctx.fillStyle = '#2e7d5b'; ell(ctx, -13 + j * 10, -26 - (j % 2) * 4, 4, 2.2); ctx.fill(); }
  },
  jar: function (ctx, o) {
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.moveTo(-10, -22); ctx.lineTo(10, -22);
    ctx.bezierCurveTo(24, -12, 26, 8, 18, 24); ctx.lineTo(-18, 24);
    ctx.bezierCurveTo(-26, 8, -24, -12, -10, -22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.3); rr(ctx, -13, -27, 26, 8, 3); ctx.fill();
    patternMarks(ctx, o, 17);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-18, -4); ctx.quadraticCurveTo(0, 4, 18, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-19, 8); ctx.quadraticCurveTo(0, 16, 19, 8); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ell(ctx, -9, -8, 4.6, 9); ctx.fill();
  },
  bottle: function (ctx, o) {
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.moveTo(-6, -30); ctx.lineTo(6, -30); ctx.lineTo(6, -12);
    ctx.bezierCurveTo(17, -4, 18, 6, 18, 26); ctx.lineTo(-18, 26);
    ctx.bezierCurveTo(-18, 6, -17, -4, -6, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c98d4b'; rr(ctx, -7, -36, 14, 8, 2); ctx.fill();
    ctx.fillStyle = '#fff7e8'; rr(ctx, -13, 0, 26, 17, 3); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.25); ctx.font = 'bold 12px serif'; ctx.textAlign = 'center';
    ctx.fillText(o.glyph || '酒', 0, 13);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ell(ctx, -8, -2, 3.4, 12); ctx.fill();
  },
  teapot: function (ctx, o) {
    ctx.fillStyle = o.color; ell(ctx, 0, 6, 25, 19); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.25); ell(ctx, 0, -11, 13, 5.4); ctx.fill();
    circ(ctx, 0, -16, 4.4); ctx.fillStyle = '#f5b942'; ctx.fill();
    ctx.fillStyle = shade(o.color, -0.12);
    ctx.beginPath(); ctx.moveTo(20, -2); ctx.quadraticCurveTo(38, -14, 40, -24);
    ctx.lineTo(31, -25); ctx.quadraticCurveTo(28, -12, 17, -8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(o.color, -0.3); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-26, 4, 11, Math.PI * 0.55, Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ell(ctx, -9, -2, 7, 4.6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.6;
    [30, 38].forEach(function (x, i) {
      ctx.beginPath(); ctx.moveTo(x, -30);
      ctx.bezierCurveTo(x - 5, -40, x + 5, -46, x, -56 - i * 4); ctx.stroke(); });
  },
  cup: function (ctx, o) {
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.moveTo(-19, -12); ctx.lineTo(19, -12); ctx.lineTo(14, 16); ctx.lineTo(-14, 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a26'; ell(ctx, 0, -12, 19, 5); ctx.fill();
    ctx.fillStyle = '#a06a3a'; ell(ctx, 0, -12.6, 15, 3.6); ctx.fill();
    patternMarks(ctx, o, 13);
    ctx.strokeStyle = shade(o.color, -0.3); ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(23, 1, 9, -Math.PI * 0.55, Math.PI * 0.55); ctx.stroke();
    ctx.fillStyle = shade(o.color, -0.3); rr(ctx, -20, 18, 40, 5, 2.4); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.4;
    [-7, 5].forEach(function (x) { ctx.beginPath(); ctx.moveTo(x, -22);
      ctx.bezierCurveTo(x - 4, -30, x + 4, -36, x, -44); ctx.stroke(); });
  },
  book: function (ctx, o) {
    ctx.fillStyle = shade(o.color, -0.28); rr(ctx, -19, -26, 40, 52, 4); ctx.fill();
    ctx.fillStyle = o.color; rr(ctx, -22, -26, 40, 52, 4); ctx.fill();
    ctx.fillStyle = '#fff7e8'; ctx.fillRect(12, -22, 6, 44);
    ctx.strokeStyle = shade(o.color, -0.35); ctx.lineWidth = 2.4; line(ctx, -15, -26, -15, 26);
    patternMarks(ctx, o, 15);
    ctx.fillStyle = '#ffe9a8'; rr(ctx, -10, -17, 18, 24, 2); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.3); ctx.font = 'bold 15px serif'; ctx.textAlign = 'center';
    ctx.fillText(o.glyph || '书', -1, 0);
    ctx.fillStyle = 'rgba(255,233,168,0.9)'; ctx.fillRect(-10, 13, 18, 3); ctx.fillRect(-10, 19, 18, 3);
  },
  scroll: function (ctx, o) {
    ctx.fillStyle = '#f7ead0'; rr(ctx, -17, -30, 34, 58, 3); ctx.fill();
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2.4; ctx.strokeRect(-17, -30, 34, 58);
    ctx.fillStyle = o.color; ctx.fillRect(-17, -30, 34, 9); ctx.fillRect(-17, 19, 34, 9);
    ctx.fillStyle = '#6b4a2a'; rr(ctx, -21, 27, 42, 6, 3); ctx.fill();
    ctx.fillStyle = '#3a2c20'; ctx.font = 'bold 19px serif'; ctx.textAlign = 'center';
    ctx.fillText(o.glyph || '山', 0, -2);
    ctx.strokeStyle = 'rgba(58,44,32,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-11, 14); ctx.lineTo(-4, 5); ctx.lineTo(2, 11); ctx.lineTo(8, 4); ctx.lineTo(12, 14); ctx.stroke();
    ctx.fillStyle = '#d64541'; rr(ctx, 6, 10, 8, 8, 1.6); ctx.fill();
  },
  plant: function (ctx, o) {
    ctx.fillStyle = '#b5651d';
    ctx.beginPath(); ctx.moveTo(-16, 8); ctx.lineTo(16, 8); ctx.lineTo(12, 30); ctx.lineTo(-12, 30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade('#b5651d', -0.25); rr(ctx, -18, 2, 36, 9, 3); ctx.fill();
    ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 3.4;
    var leaves = [[-16, -16, -0.8], [-7, -26, -0.35], [2, -30, 0.05], [11, -24, 0.45], [18, -13, 0.85]];
    leaves.forEach(function (L) {
      ctx.beginPath(); ctx.moveTo(0, 4); ctx.quadraticCurveTo(L[0] * 0.5, L[1] * 0.6, L[0], L[1]); ctx.stroke();
      ctx.save(); ctx.translate(L[0], L[1]); ctx.rotate(L[2]);
      ctx.fillStyle = o.color; ell(ctx, 0, -7, 6.4, 12); ctx.fill();
      ctx.strokeStyle = shade(o.color, -0.3); ctx.lineWidth = 1.6; line(ctx, 0, 3, 0, -17);
      ctx.restore();
    });
  },
  flower: function (ctx, o) {
    ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(0, 32); ctx.quadraticCurveTo(-4, 12, 0, -4); ctx.stroke();
    ctx.fillStyle = '#57a639'; ell(ctx, -11, 16, 10, 4.6); ctx.fill(); ell(ctx, 11, 22, 10, 4.6); ctx.fill();
    for (var i = 0; i < 7; i++) {
      var a = i / 7 * Math.PI * 2;
      ctx.fillStyle = i % 2 ? shade(o.color, 0.28) : o.color;
      ell(ctx, Math.cos(a) * 13, -14 + Math.sin(a) * 13, 9.4, 9.4); ctx.fill();
    }
    ctx.fillStyle = '#f7d154'; circ(ctx, 0, -14, 8.6); ctx.fill();
    ctx.fillStyle = '#d98a1f';
    [[-3, -17], [3, -12], [0, -10], [-4, -11], [4, -18]].forEach(function (p) { circ(ctx, p[0], p[1], 1.7); ctx.fill(); });
  },
  tree: function (ctx, o) {
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath(); ctx.moveTo(-6, 34); ctx.lineTo(-3, -6); ctx.lineTo(3, -6); ctx.lineTo(7, 34);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4.4;
    line(ctx, 0, 2, -18, -16); line(ctx, 0, -2, 17, -20);
    var blobs = [[0, -34, 25], [-21, -18, 18], [21, -19, 19], [-9, -44, 17], [12, -42, 16]];
    blobs.forEach(function (b, i) {
      ctx.fillStyle = i % 2 ? shade(o.color, 0.16) : o.color;
      circ(ctx, b[0], b[1], b[2]); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    blobs.forEach(function (b) { circ(ctx, b[0] - b[2] * 0.32, b[1] - b[2] * 0.36, b[2] * 0.3); ctx.fill(); });
    ctx.fillStyle = '#e64545';
    [[-14, -26], [8, -34], [18, -14], [-24, -12], [0, -48]].forEach(function (p) { circ(ctx, p[0], p[1], 3.4); ctx.fill(); });
  },
  lamp: function (ctx, o) {
    if (o.lit) glow(ctx, 54, 'rgba(255,214,120,0.9)');
    ctx.strokeStyle = '#3a3f52'; ctx.lineWidth = 4.4; line(ctx, 0, 32, 0, -8);
    ctx.fillStyle = '#3a3f52'; ell(ctx, 0, 33, 15, 4.6); ctx.fill();
    ctx.fillStyle = o.lit ? shade(o.color, 0.3) : shade(o.color, -0.3);
    ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(8, -30); ctx.lineTo(20, -4); ctx.lineTo(-20, -4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(o.color, -0.35); ctx.lineWidth = 2;
    line(ctx, -20, -4, 20, -4); line(ctx, -13, -17, 13, -17);
    if (o.lit) { ctx.fillStyle = '#fff3c4'; circ(ctx, 0, -2, 6.4); ctx.fill(); }
    ctx.fillStyle = '#f5b942'; circ(ctx, 0, -33, 3.6); ctx.fill();
  },
  window: function (ctx, o) {
    if (o.lit) glow(ctx, 50, 'rgba(255,210,120,0.8)');
    ctx.fillStyle = '#6b4a2a'; rr(ctx, -24, -30, 48, 58, 4); ctx.fill();
    ctx.fillStyle = o.lit ? '#ffd98a' : shade(o.color, -0.1);
    ctx.fillRect(-19, -25, 38, 48);
    if (!o.lit) { ctx.fillStyle = 'rgba(255,255,255,0.4)';
      tri(ctx, -19, 23, 2, -25, 13, -25); ctx.fill(); tri(ctx, -6, 23, 14, -14, 19, -14); ctx.fill(); }
    if (o.lit) { ctx.fillStyle = 'rgba(180,110,40,0.55)';
      circ(ctx, -8, 6, 7); ctx.fill(); ctx.fillRect(-15, 12, 14, 11);
      ctx.fillStyle = '#a84e12'; tri(ctx, 6, 23, 12, 8, 18, 23); ctx.fill(); }
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3.4;
    line(ctx, 0, -25, 0, 23); line(ctx, -19, -1, 19, -1);
    ctx.strokeRect(-19, -25, 38, 48);
    ctx.fillStyle = '#8a5a1d'; rr(ctx, -27, 27, 54, 6, 2.6); ctx.fill();
    ctx.fillStyle = '#e56bb1'; circ(ctx, -16, 24, 4.4); ctx.fill(); circ(ctx, 15, 24, 4.4); ctx.fill();
    ctx.fillStyle = '#57a639'; ell(ctx, -8, 25, 6, 3); ctx.fill(); ell(ctx, 7, 25, 6, 3); ctx.fill();
  },
  sign: function (ctx, o) {
    if (o.lit) glow(ctx, 48, 'rgba(255,200,100,0.75)');
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 4; line(ctx, 0, 34, 0, 8);
    ctx.fillStyle = o.lit ? shade(o.color, 0.22) : o.color;
    rr(ctx, -27, -28, 54, 38, 7); ctx.fill();
    ctx.strokeStyle = '#fff7e8'; ctx.lineWidth = 2.6; rr(ctx, -22, -23, 44, 28, 5); ctx.stroke();
    ctx.fillStyle = '#fff7e8'; ctx.font = 'bold 21px serif'; ctx.textAlign = 'center';
    ctx.fillText(o.glyph || '店', 0, 0);
    ctx.fillStyle = '#f5b942'; circ(ctx, -27, -28, 4); ctx.fill(); circ(ctx, 27, -28, 4); ctx.fill();
  },
  hat: function (ctx, o) {
    ctx.fillStyle = o.color; ell(ctx, 0, 12, 32, 9); ctx.fill();
    ctx.fillStyle = shade(o.color, 0.12);
    ctx.beginPath(); ctx.arc(0, 12, 19, Math.PI, 0); ctx.closePath(); ctx.fill();
    patternMarks(ctx, o, 14);
    ctx.fillStyle = shade(o.color, -0.35); ctx.fillRect(-19, 3, 38, 8);
    ctx.fillStyle = '#f7d154'; rr(ctx, -5, 4, 10, 6.4, 1.6); ctx.fill();
    ctx.fillStyle = '#e56bb1'; circ(ctx, 17, -4, 5.4); ctx.fill();
    ctx.fillStyle = '#fff'; circ(ctx, 17, -4, 2.2); ctx.fill();
  },
  cat: function (ctx, o) {
    ctx.strokeStyle = shade(o.color, -0.15); ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, 24); ctx.quadraticCurveTo(-34, 18, -30, -6); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = o.color; ell(ctx, 0, 14, 19, 17); ctx.fill();
    circ(ctx, 4, -12, 15.5); ctx.fill();
    tri(ctx, -8, -22, -11, -36, 1, -27); ctx.fill();
    tri(ctx, 10, -27, 19, -36, 19, -20); ctx.fill();
    ctx.fillStyle = '#ffb3c1';
    tri(ctx, -7, -25, -8.6, -32, -1, -27); ctx.fill();
    tri(ctx, 12.4, -27, 17, -32, 17, -23); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ell(ctx, 6, 20, 10, 9); ctx.fill();
    ctx.strokeStyle = '#2b1a12'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(-2, -13, 3.4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(11, -13, 3.4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#e56b8a'; tri(ctx, 2.6, -7, 6.4, -7, 4.5, -4.4); ctx.fill();
    ctx.strokeStyle = 'rgba(43,26,18,0.6)'; ctx.lineWidth = 1.4;
    line(ctx, -8, -6, -17, -8); line(ctx, -8, -3, -16, -1);
    line(ctx, 15, -6, 24, -8); line(ctx, 15, -3, 23, -1);
    ctx.fillStyle = shade(o.color, -0.2); ell(ctx, -9, 30, 8, 4); ctx.fill(); ell(ctx, 13, 30, 8, 4); ctx.fill();
    ctx.fillStyle = '#d64541'; rr(ctx, -6, -1, 20, 5, 2.4); ctx.fill();
    ctx.fillStyle = '#f7d154'; circ(ctx, 4, 6, 4); ctx.fill();
  },
  bird: function (ctx, o) {
    ctx.fillStyle = shade(o.color, -0.25);
    tri(ctx, -12, 4, -32, -6, -28, 12); ctx.fill();
    ctx.fillStyle = o.color; ell(ctx, 0, 2, 19, 14.5); ctx.fill();
    circ(ctx, 15, -10, 10.5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.88)'; ell(ctx, 5, 8, 11, 8); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.3); ell(ctx, -3, -1, 12, 7.6); ctx.fill();
    ctx.strokeStyle = shade(o.color, -0.45); ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(-3, -1, 8, 0.2, 2.4); ctx.stroke();
    ctx.fillStyle = '#f5a623'; tri(ctx, 24, -12, 36, -8, 24, -5); ctx.fill();
    ctx.fillStyle = '#2b1a12'; circ(ctx, 18, -13, 2.6); ctx.fill();
    ctx.fillStyle = '#fff'; circ(ctx, 19, -14, 1); ctx.fill();
    ctx.fillStyle = shade(o.color, 0.3); circ(ctx, 11, -4, 4.4); ctx.fill();
    ctx.strokeStyle = '#d98a1f'; ctx.lineWidth = 2.4;
    line(ctx, -2, 15, -2, 26); line(ctx, 7, 15, 7, 26);
    line(ctx, -6, 26, 2, 26); line(ctx, 3, 26, 11, 26);
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3.4; line(ctx, -24, 28, 24, 28);
  },
  fish: function (ctx, o) {
    ctx.fillStyle = shade(o.color, -0.22);
    tri(ctx, -16, 0, -34, -15, -34, 15); ctx.fill();
    ctx.fillStyle = o.color; ell(ctx, 2, 0, 25, 14.5); ctx.fill();
    ctx.fillStyle = shade(o.color, 0.3); ell(ctx, 6, 5, 16, 8.4); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.3); tri(ctx, -2, -12, 6, -24, 13, -11); ctx.fill();
    ell(ctx, 2, 4, 8.4, 5); ctx.fill();
    ctx.strokeStyle = shade(o.color, -0.4); ctx.lineWidth = 2;
    [-12, -3, 6].forEach(function (x) {
      ctx.beginPath(); ctx.arc(x + 8, 0, 11, -1.1, 1.1); ctx.stroke(); });
    ctx.fillStyle = '#fff'; circ(ctx, 17, -4, 4.6); ctx.fill();
    ctx.fillStyle = '#2b1a12'; circ(ctx, 18, -4, 2.5); ctx.fill();
    ctx.strokeStyle = shade(o.color, -0.45); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(23, 3, 4, 0.4, 2.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    circ(ctx, 30, -16, 3.4); ctx.fill(); circ(ctx, 36, -26, 4.6); ctx.fill(); circ(ctx, 28, -34, 2.6); ctx.fill();
  },
  boat: function (ctx, o) {
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3.6; line(ctx, 0, 8, 0, -38);
    ctx.fillStyle = '#fff7e8';
    ctx.beginPath(); ctx.moveTo(3, -36); ctx.quadraticCurveTo(26, -18, 24, 4); ctx.lineTo(3, 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(o.color, 0.35);
    ctx.beginPath(); ctx.moveTo(-3, -30); ctx.quadraticCurveTo(-22, -16, -20, 4); ctx.lineTo(-3, 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.color; tri(ctx, 0, -38, 17, -33, 0, -28); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.18);
    ctx.beginPath(); ctx.moveTo(-34, 8); ctx.lineTo(34, 8); ctx.lineTo(24, 26); ctx.lineTo(-22, 26);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-34, 8, 68, 5);
    ctx.fillStyle = '#fff'; circ(ctx, -14, 18, 3.6); ctx.fill(); circ(ctx, 2, 18, 3.6); ctx.fill(); circ(ctx, 17, 18, 3.6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(-18, 32, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, 34, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  },
  sail: function (ctx, o) {
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3.4; line(ctx, -4, 30, -4, -36);
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.moveTo(-1, -34); ctx.quadraticCurveTo(30, -12, 27, 22); ctx.lineTo(-1, 22);
    ctx.closePath(); ctx.fill();
    patternMarks(ctx, o, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.moveTo(-8, -26); ctx.quadraticCurveTo(-28, -10, -26, 22); ctx.lineTo(-8, 22);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a26';
    ctx.beginPath(); ctx.moveTo(-30, 24); ctx.lineTo(32, 24); ctx.lineTo(22, 36); ctx.lineTo(-20, 36);
    ctx.closePath(); ctx.fill();
  },
  star: function (ctx, o) {
    if (o.lit) glow(ctx, 44, 'rgba(255,230,150,0.9)');
    ctx.fillStyle = o.lit ? shade(o.color, 0.25) : shade(o.color, -0.3);
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? 11 : 26, a = -Math.PI / 2 + i * Math.PI / 5;
      var x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(o.color, -0.35); ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#2b1a12'; circ(ctx, -5, -2, 2.2); ctx.fill(); circ(ctx, 5, -2, 2.2); ctx.fill();
    ctx.strokeStyle = '#2b1a12'; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(0, 2, 5, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(255,150,160,0.8)'; circ(ctx, -9, 3, 3.2); ctx.fill(); circ(ctx, 9, 3, 3.2); ctx.fill();
  },
  moon: function (ctx, o) {
    if (o.lit) glow(ctx, 52, 'rgba(255,240,190,0.9)');
    ctx.fillStyle = o.lit ? '#fdf3cf' : shade(o.color, -0.15);
    ctx.beginPath(); ctx.arc(0, 0, 25, Math.PI * 0.32, Math.PI * 1.68); 
    ctx.quadraticCurveTo(14, 0, Math.cos(Math.PI * 0.32) * 25, Math.sin(Math.PI * 0.32) * 25);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b1a12'; circ(ctx, -9, -4, 2.4); ctx.fill();
    ctx.strokeStyle = '#2b1a12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-12, 4, 5, 0.1 * Math.PI, 0.75 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(255,150,160,0.75)'; circ(ctx, -15, 3, 3.6); ctx.fill();
    ctx.fillStyle = '#f5b942';
    [[16, -18], [22, 2], [14, 18]].forEach(function (p) {
      ctx.beginPath();
      for (var i = 0; i < 10; i++) { var r = i % 2 ? 3 : 7.4, a = -Math.PI / 2 + i * Math.PI / 5;
        var x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.closePath(); ctx.fill();
    });
  },
  cloud: function (ctx, o) {
    ctx.fillStyle = shade(o.color, 0.55);
    ell(ctx, -16, 6, 19, 13); ctx.fill(); ell(ctx, 4, -4, 23, 17); ctx.fill();
    ell(ctx, 20, 7, 17, 12); ctx.fill(); rr(ctx, -30, 2, 62, 15, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ell(ctx, -2, -12, 15, 8); ctx.fill();
    ctx.fillStyle = '#2b1a12'; circ(ctx, -6, 2, 2.2); ctx.fill(); circ(ctx, 8, 2, 2.2); ctx.fill();
    ctx.strokeStyle = '#2b1a12'; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.arc(1, 6, 4.6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(255,150,160,0.8)'; circ(ctx, -13, 7, 3.6); ctx.fill(); circ(ctx, 15, 7, 3.6); ctx.fill();
  },
  snowman: function (ctx, o) {
    ctx.fillStyle = '#ffffff'; circ(ctx, 0, 16, 21); ctx.fill(); circ(ctx, 0, -14, 15); ctx.fill();
    ctx.strokeStyle = 'rgba(140,170,210,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 16, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -14, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
    line(ctx, -16, 8, -34, -8); line(ctx, -29, -3, -36, -12);
    line(ctx, 16, 8, 33, -4); line(ctx, 28, 0, 36, -8);
    ctx.lineCap = 'butt';
    ctx.fillStyle = o.color; rr(ctx, -14, -38, 28, 7, 3); ctx.fill(); rr(ctx, -10, -52, 20, 16, 3); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.3); ctx.fillRect(-10, -41, 20, 5);
    ctx.fillStyle = '#2b1a12'; circ(ctx, -5, -17, 2.2); ctx.fill(); circ(ctx, 5, -17, 2.2); ctx.fill();
    ctx.fillStyle = '#f28c28'; tri(ctx, 0, -14, 17, -11.4, 0, -9.6); ctx.fill();
    ctx.fillStyle = 'rgba(255,150,160,0.85)'; circ(ctx, -10, -9, 3.6); ctx.fill(); circ(ctx, 10, -9, 3.6); ctx.fill();
    ctx.fillStyle = '#d64541'; rr(ctx, -13, -3, 26, 7, 3); ctx.fill(); rr(ctx, 6, 2, 8, 17, 3); ctx.fill();
    ctx.fillStyle = '#2b1a12'; circ(ctx, 0, 12, 2.6); ctx.fill(); circ(ctx, 0, 21, 2.6); ctx.fill();
  },
  telescope: function (ctx, o) {
    ctx.strokeStyle = '#3a3f52'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    line(ctx, 0, 6, -18, 34); line(ctx, 0, 6, 18, 34); line(ctx, 0, 6, 0, 34);
    ctx.lineCap = 'butt';
    ctx.save(); ctx.rotate(-0.62);
    ctx.fillStyle = o.color; rr(ctx, -34, -10, 62, 20, 8); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.3); rr(ctx, 20, -12.4, 13, 24.8, 5); ctx.fill();
    ctx.fillStyle = '#bfe6ff'; ell(ctx, 31, 0, 4, 10.4); ctx.fill();
    ctx.fillStyle = '#f5b942'; ctx.fillRect(-14, -10, 6, 20); ctx.fillRect(6, -10, 6, 20);
    ctx.fillStyle = shade(o.color, -0.4); rr(ctx, -44, -6, 12, 12, 4); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#f5b942'; circ(ctx, 0, 6, 6.4); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    [[30, -34], [40, -22], [24, -20]].forEach(function (p) { circ(ctx, p[0], p[1], 2.2); ctx.fill(); });
  },
  planet: function (ctx, o) {
    if (o.lit) glow(ctx, 50, 'rgba(190,170,255,0.8)');
    ctx.strokeStyle = shade(o.color, 0.35); ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, 4, 38, 12, -0.32, Math.PI * 0.95, Math.PI * 1.95); ctx.stroke();
    ctx.fillStyle = o.color; circ(ctx, 0, 0, 23); ctx.fill();
    ctx.save(); circ(ctx, 0, 0, 23); ctx.clip();
    ctx.fillStyle = shade(o.color, 0.3); ell(ctx, -4, -11, 26, 7); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.22); ell(ctx, 2, 3, 27, 7.6); ctx.fill();
    ctx.fillStyle = shade(o.color, 0.18); ell(ctx, -2, 15, 24, 6.4); ctx.fill();
    patternMarks(ctx, o, 20);
    ctx.restore();
    ctx.strokeStyle = shade(o.color, 0.45); ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(0, 4, 38, 12, -0.32, -Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ell(ctx, -9, -12, 7, 4.4); ctx.fill();
  },
  chair: function (ctx, o) {
    ctx.fillStyle = o.color; rr(ctx, -17, -34, 9, 44, 3.4); ctx.fill();
    ctx.fillStyle = shade(o.color, 0.18); rr(ctx, -15, -30, 5, 15, 2); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.12); rr(ctx, -17, 8, 40, 8.4, 3); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.3);
    ctx.fillRect(-15, 16, 6, 19); ctx.fillRect(15, 16, 6, 19);
    ctx.fillRect(-15, 27, 36, 4);
    ctx.fillStyle = '#e56bb1'; rr(ctx, -12, -1, 30, 10, 4.6); ctx.fill();
    ctx.fillStyle = '#fff'; circ(ctx, 3, 4, 2.6); ctx.fill();
  },
  table: function (ctx, o) {
    ctx.fillStyle = shade(o.color, -0.3);
    ctx.fillRect(-26, 8, 6.4, 27); ctx.fillRect(20, 8, 6.4, 27);
    ctx.fillStyle = o.color; rr(ctx, -34, -4, 68, 13, 4); ctx.fill();
    ctx.fillStyle = shade(o.color, 0.28); rr(ctx, -34, -4, 68, 5, 2.4); ctx.fill();
    ctx.fillStyle = '#fff7e8'; ell(ctx, -14, -8, 13, 4.6); ctx.fill();
    ctx.fillStyle = '#e64545'; circ(ctx, -18, -13, 5); ctx.fill(); circ(ctx, -9, -13, 5); ctx.fill();
    ctx.fillStyle = '#57a639'; ell(ctx, -14, -18, 5, 2.6); ctx.fill();
    ctx.fillStyle = '#4a90d9'; rr(ctx, 10, -17, 13, 13, 3); ctx.fill();
    ctx.strokeStyle = '#4a90d9'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(26, -10, 5.4, -1.2, 1.2); ctx.stroke();
  },
  basket: function (ctx, o) {
    var cols = ['#e64545', '#f5a623', '#57a639', '#e56bb1', '#f7d154'];
    for (var j = 0; j < 5; j++) { ctx.fillStyle = cols[(j + o.seed) % 5];
      circ(ctx, -17 + j * 8.6, -13 - (j % 2) * 6, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; circ(ctx, -19 + j * 8.6, -16 - (j % 2) * 6, 2); ctx.fill(); }
    ctx.strokeStyle = shade(o.color, -0.3); ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(0, -6, 21, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.moveTo(-27, -6); ctx.lineTo(27, -6); ctx.lineTo(20, 27); ctx.lineTo(-20, 27);
    ctx.closePath(); ctx.fill();
    patternMarks(ctx, o, 16);
    ctx.strokeStyle = shade(o.color, -0.35); ctx.lineWidth = 2.2;
    line(ctx, -25, 5, 25, 5); line(ctx, -23, 16, 23, 16);
    [-16, -6, 5, 15].forEach(function (x) { line(ctx, x, -6, x * 0.82, 27); });
    ctx.fillStyle = shade(o.color, -0.25); rr(ctx, -29, -11, 58, 8, 3.4); ctx.fill();
  },
  vegetable: function (ctx, o) {
    ctx.fillStyle = '#57a639';
    [[-12, -20, -0.7], [0, -26, 0], [12, -20, 0.7]].forEach(function (L) {
      ctx.save(); ctx.translate(L[0], L[1] + 12); ctx.rotate(L[2]);
      ell(ctx, 0, -9, 6, 13); ctx.fill(); ctx.restore(); });
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.moveTo(-15, -10); ctx.quadraticCurveTo(0, -17, 15, -10);
    ctx.quadraticCurveTo(11, 14, 0, 34); ctx.quadraticCurveTo(-11, 14, -15, -10);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(o.color, -0.32); ctx.lineWidth = 2.6;
    line(ctx, -9, 0, 4, 0); line(ctx, -7, 11, 7, 11); line(ctx, -4, 21, 4, 21);
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ell(ctx, -7, 2, 3.6, 10); ctx.fill();
  },
  pumpkin: function (ctx, o) {
    ctx.fillStyle = '#2e7d5b'; rr(ctx, -4, -30, 9, 13, 3.4); ctx.fill();
    ctx.fillStyle = '#57a639'; ell(ctx, 11, -24, 9, 4.4); ctx.fill();
    [-17, -8.5, 0, 8.5, 17].forEach(function (x, i) {
      ctx.fillStyle = i % 2 ? shade(o.color, 0.1) : o.color;
      ell(ctx, x, 2, 13.5, 21); ctx.fill();
    });
    patternMarks(ctx, o, 18);
    ctx.strokeStyle = shade(o.color, -0.3); ctx.lineWidth = 1.9;
    [-13, 13].forEach(function (x) {
      ctx.beginPath(); ctx.ellipse(x * 0.55, 2, 15, 21, 0, 0, Math.PI * 2); ctx.stroke(); });
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ell(ctx, -12, -9, 5.4, 8); ctx.fill();
  },
  mushroom: function (ctx, o) {
    ctx.fillStyle = '#f7ead0';
    ctx.beginPath(); ctx.moveTo(-9, 2); ctx.lineTo(9, 2); ctx.lineTo(12, 28); ctx.lineTo(-12, 28);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.arc(0, 4, 27, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.22); ell(ctx, 0, 4, 27, 5.4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    [[-14, -10, 5], [2, -19, 6.4], [15, -8, 4.4], [-4, -5, 3.6], [10, -16, 3]].forEach(function (p) {
      circ(ctx, p[0], p[1], p[2]); ctx.fill(); });
    ctx.fillStyle = '#2b1a12'; circ(ctx, -4, 15, 2); ctx.fill(); circ(ctx, 5, 15, 2); ctx.fill();
    ctx.strokeStyle = '#2b1a12'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0.5, 18.4, 3.8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  },
  kite: function (ctx, o) {
    ctx.strokeStyle = 'rgba(60,50,80,0.65)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, 26);
    ctx.bezierCurveTo(-14, 40, 12, 48, -4, 62); ctx.stroke();
    ctx.fillStyle = '#e64545'; tri(ctx, -8, 40, 2, 44, -6, 50); ctx.fill();
    ctx.fillStyle = '#4a90d9'; tri(ctx, 4, 52, 13, 55, 3, 62); ctx.fill();
    ctx.fillStyle = o.color; tri(ctx, 0, -32, 22, -2, 0, 26); ctx.fill();
    ctx.fillStyle = shade(o.color, 0.32); tri(ctx, 0, -32, -22, -2, 0, 26); ctx.fill();
    patternMarks(ctx, o, 15);
    ctx.strokeStyle = shade(o.color, -0.35); ctx.lineWidth = 2.2;
    line(ctx, 0, -32, 0, 26); line(ctx, -22, -2, 22, -2);
    ctx.fillStyle = '#fff'; circ(ctx, 0, -4, 4.6); ctx.fill();
  },
  balloon: function (ctx, o) {
    ctx.strokeStyle = 'rgba(60,50,80,0.6)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.bezierCurveTo(-9, 38, 9, 46, 0, 58); ctx.stroke();
    ctx.fillStyle = o.color; ell(ctx, 0, -4, 22, 27); ctx.fill();
    patternMarks(ctx, o, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ell(ctx, -8, -16, 6, 10); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.3); tri(ctx, -5, 22, 5, 22, 0, 29); ctx.fill();
  },
  drum: function (ctx, o) {
    ctx.fillStyle = o.color; ell(ctx, 0, 2, 27, 24); ctx.fill();
    ctx.fillStyle = '#f7ead0'; circ(ctx, 0, 2, 17.5); ctx.fill();
    ctx.strokeStyle = shade(o.color, -0.35); ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 2, 17.5, 0, Math.PI * 2); ctx.stroke();
    patternMarks(ctx, o, 22);
    ctx.fillStyle = '#f5b942';
    for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2;
      circ(ctx, Math.cos(a) * 23.4, 2 + Math.sin(a) * 20.6, 2.5); ctx.fill(); }
    ctx.strokeStyle = '#8a5a1d'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
    line(ctx, -30, -26, -9, -8); line(ctx, 30, -26, 9, -8);
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#e64545'; circ(ctx, -31, -27, 5.4); ctx.fill(); circ(ctx, 31, -27, 5.4); ctx.fill();
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4;
    line(ctx, -15, 23, -19, 35); line(ctx, 15, 23, 19, 35);
  },
  fan: function (ctx, o) {
    for (var i = 0; i < 7; i++) {
      var a = -Math.PI * 0.82 + i * Math.PI * 0.64 / 6;
      ctx.fillStyle = i % 2 ? shade(o.color, 0.3) : o.color;
      ctx.beginPath(); ctx.moveTo(0, 16);
      ctx.arc(0, 16, 36, a, a + Math.PI * 0.64 / 6); ctx.closePath(); ctx.fill();
    }
    patternMarks(ctx, o, 17);
    ctx.strokeStyle = '#8a5a1d'; ctx.lineWidth = 2.2;
    for (var j = 0; j <= 6; j++) { var a2 = -Math.PI * 0.82 + j * Math.PI * 0.64 / 6;
      line(ctx, 0, 16, Math.cos(a2) * 36, 16 + Math.sin(a2) * 36); }
    ctx.fillStyle = '#6b4a2a'; circ(ctx, 0, 16, 5); ctx.fill();
    ctx.strokeStyle = '#d64541'; ctx.lineWidth = 2.6; line(ctx, 0, 21, 0, 34);
  },
  clock: function (ctx, o) {
    ctx.fillStyle = shade(o.color, -0.2); circ(ctx, 0, 0, 27); ctx.fill();
    ctx.fillStyle = '#fff7e8'; circ(ctx, 0, 0, 22.4); ctx.fill();
    ctx.fillStyle = '#2b1a12';
    for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2;
      circ(ctx, Math.cos(a) * 18.4, Math.sin(a) * 18.4, i % 3 ? 1.5 : 2.4); ctx.fill(); }
    ctx.strokeStyle = '#2b1a12'; ctx.lineCap = 'round';
    ctx.lineWidth = 4; line(ctx, 0, 0, Math.cos(-1.1) * 12, Math.sin(-1.1) * 12);
    ctx.lineWidth = 3; line(ctx, 0, 0, Math.cos(0.5) * 17, Math.sin(0.5) * 17);
    ctx.strokeStyle = '#d64541'; ctx.lineWidth = 1.8;
    line(ctx, 0, 0, Math.cos(2.4) * 19, Math.sin(2.4) * 19);
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#f5b942'; circ(ctx, 0, 0, 3.4); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.35);
    circ(ctx, -17, -24, 6); ctx.fill(); circ(ctx, 17, -24, 6); ctx.fill();
  },
  person: function (ctx, o) {
    /* festival-goer: hat, coat, scarf and a shopping bag (asymmetric) */
    ctx.strokeStyle = shade(o.color, -0.45); ctx.lineWidth = 6; ctx.lineCap = 'round';
    line(ctx, -5, 16, -8, 34); line(ctx, 6, 16, 10, 34);
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#3a2c20'; ell(ctx, -9, 35, 6.4, 3); ctx.fill(); ell(ctx, 11, 35, 6.4, 3); ctx.fill();
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.moveTo(-13, 18); ctx.quadraticCurveTo(-15, -8, -7, -14);
    ctx.lineTo(8, -14); ctx.quadraticCurveTo(15, -6, 13, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.28); ctx.fillRect(-13, 12, 26, 6);
    ctx.strokeStyle = shade(o.color, -0.18); ctx.lineWidth = 6.4; ctx.lineCap = 'round';
    line(ctx, -11, -8, -20, 8); line(ctx, 12, -8, 21, 4);
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#f2c79b'; circ(ctx, -20, 10, 4); ctx.fill(); circ(ctx, 21, 6, 4); ctx.fill();
    ctx.fillStyle = '#f5b942'; rr(ctx, 15, 8, 15, 17, 2.4); ctx.fill();
    ctx.strokeStyle = '#a84e12'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(22.5, 8, 5.4, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#d64541'; circ(ctx, 22.5, 16, 4); ctx.fill();
    ctx.fillStyle = '#f2c79b'; circ(ctx, 0, -23, 10.6); ctx.fill();
    ctx.fillStyle = shade(o.color, -0.35); ell(ctx, 0, -31, 16, 4.6); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -31, 10.6, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7d154'; ctx.fillRect(-10.6, -33.4, 21.2, 3.4);
    ctx.fillStyle = '#2b1a12'; circ(ctx, -3.6, -23, 1.7); ctx.fill(); circ(ctx, 3.8, -23, 1.7); ctx.fill();
    ctx.strokeStyle = '#2b1a12'; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(0, -19.4, 3.8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(255,150,160,0.85)'; circ(ctx, -7, -19, 2.8); ctx.fill(); circ(ctx, 7.4, -19, 2.8); ctx.fill();
    ctx.fillStyle = '#e64545'; rr(ctx, -8, -15, 17, 6, 3); ctx.fill(); rr(ctx, 4, -10, 6, 13, 2.6); ctx.fill();
  },
  pinwheel: function (ctx, o) {
    ctx.strokeStyle = '#8a5a1d'; ctx.lineWidth = 3.6; line(ctx, 0, 2, 0, 38);
    var cols = [o.color, '#f7d154', shade(o.color, 0.38), '#fff7e8'];
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4 + (o.seed % 10) * 0.06;
      ctx.save(); ctx.translate(0, -12); ctx.rotate(a);
      ctx.fillStyle = cols[i % 4];
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(15, -13, 25, -4); ctx.quadraticCurveTo(12, 3, 0, 0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,58,26,0.4)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
    }
    patternMarks(ctx, o, 15);
    ctx.fillStyle = '#d64541'; circ(ctx, 0, -12, 5.6); ctx.fill();
    ctx.fillStyle = '#fff'; circ(ctx, -1.6, -13.8, 1.9); ctx.fill();
  },
  giftbox: function (ctx, o) {
    ctx.fillStyle = o.color; rr(ctx, -24, -8, 48, 36, 3.4); ctx.fill();
    patternMarks(ctx, o, 17);
    ctx.fillStyle = shade(o.color, -0.24); rr(ctx, -27, -19, 54, 13, 3.4); ctx.fill();
    ctx.fillStyle = '#f7d154'; ctx.fillRect(-4.4, -19, 8.8, 47);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-24, -8, 48, 4.4);
    ctx.strokeStyle = '#f5b942'; ctx.lineWidth = 4.6;
    ell(ctx, -10, -26, 10, 6.4); ctx.stroke();
    ell(ctx, 10, -26, 10, 6.4); ctx.stroke();
    ctx.fillStyle = '#e64545'; circ(ctx, 0, -22, 5.2); ctx.fill();
    ctx.fillStyle = '#fff7e8'; rr(ctx, 9, 6, 17, 12, 2.4); ctx.fill();
    ctx.fillStyle = '#a84e12'; ctx.font = 'bold 10px serif'; ctx.textAlign = 'center';
    ctx.fillText(o.glyph || '喜', 17.5, 15.4);
  }
};

function drawObject(ctx, o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale((o.flip ? -1 : 1) * o.s, o.s);
  /* soft ground shadow for ground objects */
  if (o.zone === 'ground') {
    ctx.save(); ctx.scale(o.flip ? -1 : 1, 1);
    ctx.fillStyle = 'rgba(20,12,30,0.20)'; ell(ctx, 0, 33, 26, 6.4); ctx.fill(); ctx.restore();
  }
  var painter = PAINTERS[o.type];
  if (painter) painter(ctx, o);
  ctx.restore();
}
function drawScene(ctx, scene, objects, W, H, bgRng) {
  drawBackground(ctx, scene, W, H, bgRng);
  var sorted = objects.slice().sort(function (a, b) { return a.y - b.y; });
  for (var i = 0; i < sorted.length; i++) if (sorted[i].visible !== false) drawObject(ctx, sorted[i]);
}
