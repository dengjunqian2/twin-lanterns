/* Twin Lanterns — seeded difference engine.
   A level is generated purely from a seed string: same seed ->
   same objects, same differences, on every machine, forever.
   Twin panels share one background seed, so they are identical
   except for the injected differences. */
'use strict';

function hashSeed(str) {
  var h = 2166136261 >>> 0;
  for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function rngFromString(str) { return mulberry32(hashSeed(str)); }
function shuffle(rng, arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(rng() * (i + 1)), tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}
function hexMix(hex, target, amt) {
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  var a = rgb(hex), b = rgb(target), out = '#';
  for (var i = 0; i < 3; i++) {
    var v = Math.round(a[i] + (b[i] - a[i]) * amt);
    out += ('0' + v.toString(16)).slice(-2);
  }
  return out;
}

var BOARD_W = 640, BOARD_H = 480;
var LEVEL_DIFFS = [3, 5, 6, 8, 10, 12];          /* differences per level 1..6 */
var LEVEL_TIME = [150, 180, 200, 240, 280, 330]; /* normal-difficulty seconds */
var DIFFICULTIES = {
  easy:   { hints: 5, timeMul: 0,    wrongPenalty: 0,  wrongScore: 0,   hitMul: 1.3,  sizeMul: 1.14, subtle: 0 },
  normal: { hints: 3, timeMul: 1,    wrongPenalty: 5,  wrongScore: 25,  hitMul: 1.0,  sizeMul: 1.0,  subtle: 0 },
  hard:   { hints: 2, timeMul: 0.8,  wrongPenalty: 10, wrongScore: 60,  hitMul: 0.85, sizeMul: 0.92, subtle: 1 },
  master: { hints: 0, timeMul: 0.65, wrongPenalty: 15, wrongScore: 100, hitMul: 0.75, sizeMul: 0.86, subtle: 2 }
};
var GLYPHS = ['福', '灯', '茶', '山', '月', '市', '书', '花', '星', '海', '雪', '春', '喜', '乐', '安', '梦'];

/* 52 objects per picture in 6 depth rows (sky -> foreground). */
var ROWS = [
  { zone: 'sky',    y: 72,  n: 8, s: 0.8 },
  { zone: 'sky',    y: 140, n: 9, s: 0.86 },
  { zone: 'mid',    y: 214, n: 9, s: 0.96 },
  { zone: 'mid',    y: 290, n: 9, s: 1.0 },
  { zone: 'ground', y: 364, n: 9, s: 1.06 },
  { zone: 'ground', y: 436, n: 8, s: 1.1 }
];
/* objects carrying a readable glyph: the 'glyph' difference swaps the character */
var GLYPHABLE = { lantern: 1, sign: 1, book: 1, scroll: 1, bottle: 1, stall: 1 };

function cloneObj(o) {
  var c = {};
  for (var k in o) c[k] = o[k];
  return c;
}

function generateLevel(opts) {
  /* opts: sceneIdx, diffCount, seed (string), difficulty, colorblind */
  var scene = SCENES[opts.sceneIdx % SCENES.length];
  var diffCfg = DIFFICULTIES[opts.difficulty || 'normal'];
  var rng = rngFromString(opts.seed + '|' + scene.id);
  var objects = [], id = 0;
  ROWS.forEach(function (row) {
    var pool = row.zone === 'sky' ? scene.skyTypes : row.zone === 'mid' ? scene.midTypes : scene.groundTypes;
    var lastType = '';
    for (var i = 0; i < row.n; i++) {
      var type = pool[Math.floor(rng() * pool.length)];
      if (type === lastType && pool.length > 1) type = pool[(pool.indexOf(type) + 1 + Math.floor(rng() * (pool.length - 1))) % pool.length];
      lastType = type;
      var x = 52 + (BOARD_W - 104) * (row.n === 1 ? 0.5 : i / (row.n - 1)) + (rng() - 0.5) * 26;
      var y = row.y + (rng() - 0.5) * 22;
      objects.push({
        id: id++, type: type, zone: row.zone,
        x: Math.round(x), y: Math.round(y),
        s: row.s * diffCfg.sizeMul * (0.88 + rng() * 0.26),
        color: scene.palette[Math.floor(rng() * scene.palette.length)],
        pattern: (PATTERNABLE[type] && rng() < 0.34) ? 1 + Math.floor(rng() * 3) : 0,
        flip: !!(FLIPPABLE[type] && rng() < 0.5),
        lit: LIGHTABLE[type] ? rng() < 0.72 : false,
        glyph: GLYPHS[Math.floor(rng() * GLYPHS.length)],
        seed: Math.floor(rng() * 997),
        visible: true
      });
    }
  });

  /* choose difference targets, spread apart so markers never overlap */
  var candidates = shuffle(rng, objects);
  var targets = [], minDist = 118;
  while (targets.length < opts.diffCount && minDist > 40) {
    for (var ci = 0; ci < candidates.length && targets.length < opts.diffCount; ci++) {
      var cand = candidates[ci];
      if (targets.indexOf(cand) >= 0) continue;
      var ok = true;
      for (var ti = 0; ti < targets.length; ti++) {
        var dx = targets[ti].x - cand.x, dy = targets[ti].y - cand.y;
        if (dx * dx + dy * dy < minDist * minDist) { ok = false; break; }
      }
      if (ok) targets.push(cand);
    }
    minDist -= 18;
  }

  var typeCycle = shuffle(rng, ['vanish', 'color', 'move', 'pattern', 'scale', 'flip', 'light', 'appear', 'glyph']);
  var left = objects.map(cloneObj), right = objects.map(cloneObj);
  var diffs = [];
  targets.forEach(function (target, idx) {
    var L = left[target.id], R = right[target.id];
    var applicable = ['vanish', 'appear', 'color', 'move', 'scale'];
    if (PATTERNABLE[target.type]) applicable.push('pattern');
    if (FLIPPABLE[target.type]) applicable.push('flip');
    if (LIGHTABLE[target.type]) applicable.push('light');
    if (GLYPHABLE[target.type]) applicable.push('glyph');
    var wanted = typeCycle[idx % typeCycle.length];
    var dtype = applicable.indexOf(wanted) >= 0 ? wanted
      : applicable[Math.floor(rng() * applicable.length)];
    /* glyph carriers are a minority of objects: bias so glyph swaps show up regularly */
    if (dtype !== 'glyph' && applicable.indexOf('glyph') >= 0 && rng() < 0.3) dtype = 'glyph';
    var mx = target.x, my = target.y;
    if (dtype === 'vanish') { R.visible = false; }
    else if (dtype === 'appear') { L.visible = false; }
    else if (dtype === 'color') {
      if (diffCfg.subtle === 2) {
        R.color = hexMix(target.color, rng() < 0.5 ? '#ffffff' : '#201408', 0.34);
      } else if (diffCfg.subtle === 1) {
        R.color = hexMix(target.color, rng() < 0.5 ? '#ffffff' : '#201408', 0.52);
      } else {
        var others = scene.palette.filter(function (c) {
          if (c === target.color) return false;
          if (opts.colorblind) {
            var reds = ['#e64545', '#c0392b', '#b03a2e', '#d64541'], greens = ['#57a639', '#2e7d5b', '#229954', '#4e9a51', '#7bc96f'];
            var curRed = reds.indexOf(target.color) >= 0, curGreen = greens.indexOf(target.color) >= 0;
            if ((curRed && greens.indexOf(c) >= 0) || (curGreen && reds.indexOf(c) >= 0)) return false;
          }
          return true;
        });
        R.color = others[Math.floor(rng() * others.length)];
      }
    }
    else if (dtype === 'move') {
      var dir = target.x < BOARD_W / 2 ? 1 : -1;
      var dist = diffCfg.subtle ? 30 : 42;
      R.x = Math.round(target.x + dir * dist);
      R.y = Math.round(target.y + (rng() - 0.5) * 18);
      mx = (L.x + R.x) / 2; my = (L.y + R.y) / 2;
    }
    else if (dtype === 'pattern') {
      var pats = [0, 1, 2, 3].filter(function (p) { return p !== target.pattern; });
      R.pattern = pats[Math.floor(rng() * pats.length)];
      if (R.pattern === 0 && target.pattern === 0) R.pattern = 2;
    }
    else if (dtype === 'scale') {
      R.s = target.s * (rng() < 0.5 ? (diffCfg.subtle ? 1.34 : 1.5) : (diffCfg.subtle ? 0.7 : 0.6));
    }
    else if (dtype === 'flip') { R.flip = !target.flip; }
    else if (dtype === 'light') { R.lit = !target.lit; }
    else if (dtype === 'glyph') {
      var glyphs = GLYPHS.filter(function (g) { return g !== target.glyph; });
      R.glyph = glyphs[Math.floor(rng() * glyphs.length)];
    }
    diffs.push({
      id: idx, type: dtype, objType: target.type, objId: target.id,
      x: mx, y: my, lx: L.x, ly: L.y, rx: R.x, ry: R.y,
      r: Math.max(30, 42 * target.s) * diffCfg.hitMul
    });
  });

  return {
    scene: scene, sceneIdx: opts.sceneIdx % SCENES.length,
    seed: opts.seed, difficulty: opts.difficulty || 'normal',
    left: left, right: right, diffs: diffs,
    bgSeed: opts.seed + '|bg|' + scene.id,
    objectCount: objects.length
  };
}

function starsFor(result) {
  /* result: accuracy 0..1, hintsUsed, timeRatio (used/limit or null), won */
  if (!result.won) return 0;
  var points = 1;
  if (result.accuracy >= 0.8 && result.hintsUsed <= 1) points++;
  if (result.accuracy >= 0.92 && result.hintsUsed === 0 &&
      (result.timeRatio === null || result.timeRatio <= 0.62)) points++;
  return points;
}
function scoreFor(diffCount, secondsLeft, comboBest, mistakes, hintsUsed, difficulty) {
  var base = diffCount * 200;
  var timeBonus = Math.max(0, Math.round(secondsLeft)) * 4;
  var comboBonus = comboBest * comboBest * 15;
  var penalty = mistakes * (DIFFICULTIES[difficulty] ? DIFFICULTIES[difficulty].wrongScore : 25) + hintsUsed * 120;
  return Math.max(50, base + timeBonus + comboBonus - penalty);
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  var m = Math.floor(sec / 60), s = sec % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}
function todaySeed(date) {
  var d = date || new Date();
  return 'daily-' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}
