/* Twin Lanterns — game state machine, modes, meta systems.
   Screens: title -> level map -> twin-picture gameplay -> star
   settlement -> next level, plus daily / endless / rush / versus,
   achievements, gallery codex, statistics, settings and save. */
'use strict';

var SAVE_KEY = 'twin-lanterns-save-v1';
var ACHIEVEMENTS = [
  { id: 'first-light', icon: '🏮', en: 'First Light', zh: '初灯', enDesc: 'Clear your first level.', zhDesc: '通关第一个关卡。' },
  { id: 'sharp-eyes', icon: '👁', en: 'Sharp Eyes', zh: '火眼金睛', enDesc: 'Clear a level with zero mistakes.', zhDesc: '零点错通关一关。' },
  { id: 'no-help', icon: '🦉', en: 'No Help Needed', zh: '自力更生', enDesc: 'Clear a level without hints.', zhDesc: '不用提示通关一关。' },
  { id: 'combo-5', icon: '🔥', en: 'Combo ×5', zh: '五连击', enDesc: 'Reach a 5-find combo.', zhDesc: '达成 5 连击。' },
  { id: 'combo-10', icon: '🌋', en: 'Combo ×10', zh: '十连击', enDesc: 'Reach a 10-find combo.', zhDesc: '达成 10 连击。' },
  { id: 'speedster', icon: '⚡', en: 'Speedster', zh: '疾风', enDesc: 'Clear a level in under 45 seconds.', zhDesc: '45 秒内通关一关。' },
  { id: 'three-stars', icon: '⭐', en: 'Three Stars', zh: '三星灯', enDesc: 'Earn 3 stars on any level.', zhDesc: '任意关卡获得三星。' },
  { id: 'star-collector', icon: '🌟', en: 'Star Collector', zh: '集星者', enDesc: 'Collect 30 stars in total.', zhDesc: '累计收集 30 颗星。' },
  { id: 'star-master', icon: '💫', en: 'Star Master', zh: '星辰大师', enDesc: 'Collect 90 stars in total.', zhDesc: '累计收集 90 颗星。' },
  { id: 'pack-1', icon: '🎪', en: 'Market Regular', zh: '夜市常客', enDesc: 'Clear all 6 Night Market levels.', zhDesc: '通关夜市全部 6 关。' },
  { id: 'half-map', icon: '🗺', en: 'Half the Map', zh: '半程地图', enDesc: 'Clear 24 levels.', zhDesc: '通关 24 个关卡。' },
  { id: 'full-map', icon: '👑', en: 'Lantern Sovereign', zh: '灯会之王', enDesc: 'Clear all 48 levels.', zhDesc: '通关全部 48 关。' },
  { id: 'diff-100', icon: '🔎', en: 'Century of Secrets', zh: '百处秘密', enDesc: 'Find 100 differences.', zhDesc: '累计找到 100 处差异。' },
  { id: 'diff-500', icon: '🧭', en: 'Secret Cartographer', zh: '秘密制图师', enDesc: 'Find 500 differences.', zhDesc: '累计找到 500 处差异。' },
  { id: 'daily-1', icon: '📅', en: 'Daily Devotee', zh: '每日打卡', enDesc: 'Clear a Daily Challenge.', zhDesc: '完成一次每日挑战。' },
  { id: 'endless-3', icon: '♾', en: 'Endless Walker', zh: '无尽行者', enDesc: 'Survive 3 Endless rounds.', zhDesc: '在无尽模式撑过 3 轮。' },
  { id: 'endless-6', icon: '🌌', en: 'Endless Voyager', zh: '无尽远航', enDesc: 'Survive 6 Endless rounds.', zhDesc: '在无尽模式撑过 6 轮。' },
  { id: 'rush-win', icon: '🏃', en: 'Beat the Lanterns', zh: '赶在灯灭前', enDesc: 'Win a Time Rush.', zhDesc: '赢下一场竞速模式。' },
  { id: 'versus-win', icon: '🤝', en: 'Friendly Rivalry', zh: '友谊对决', enDesc: 'Finish a 2-Player Versus game.', zhDesc: '完成一场双人对战。' },
  { id: 'hard-clear', icon: '🪨', en: 'Hard Mode Hero', zh: '困难英雄', enDesc: 'Clear a level on Hard.', zhDesc: '以困难难度通关一关。' },
  { id: 'master-clear', icon: '🐉', en: 'Lantern Master', zh: '灯会大师', enDesc: 'Clear a level on Master.', zhDesc: '以大师难度通关一关。' },
  { id: 'codex-all', icon: '📖', en: 'Codex Complete', zh: '图鉴大成', enDesc: 'Find all 9 kinds of difference.', zhDesc: '找齐全部 9 种差异类型。' },
  { id: 'perfect-12', icon: '🎯', en: 'Flawless Dozen', zh: '完美十二', enDesc: 'Find 12 differences with no mistakes.', zhDesc: '零点错找齐 12 处差异。' },
  { id: 'score-5000', icon: '💰', en: 'Golden Ledger', zh: '金账本', enDesc: 'Reach 5,000 total score.', zhDesc: '总得分达到 5,000。' },
  { id: 'glyph-5', icon: '🀄', en: 'Glyph Reader', zh: '读字人', enDesc: 'Spot 5 glyph swaps on lanterns, signs and scrolls.', zhDesc: '找齐 5 处灯笼/招牌/卷轴上的文字变化。' },
  { id: 'daily-3', icon: '🗓', en: 'Three-Day Lantern', zh: '三日灯火', enDesc: 'Clear the Daily Challenge on 3 different days.', zhDesc: '在 3 个不同日期完成每日挑战。' },
  { id: 'rush-fast', icon: '🌪', en: 'Lantern Hurricane', zh: '疾风骤雨', enDesc: 'Win Time Rush with 30+ seconds to spare.', zhDesc: '竞速模式获胜且剩余 30 秒以上。' },
  { id: 'endless-10', icon: '🪐', en: 'Eternal Festival', zh: '不夜灯会', enDesc: 'Survive 10 Endless rounds.', zhDesc: '在无尽模式撑过 10 轮。' },
  { id: 'master-stars', icon: '🏯', en: 'Master of Masters', zh: '大师之上', enDesc: 'Earn 3 stars on Master difficulty.', zhDesc: '以大师难度获得三星。' },
  { id: 'versus-shutout', icon: '🥊', en: 'Clean Sweep', zh: '横扫双人局', enDesc: 'Win Versus while your rival finds none.', zhDesc: '双人对战获胜且对手一处未找到。' }
];

function defaultSave() {
  return {
    stars: {}, bestScore: {}, achievements: {}, dailyDone: {},
    stats: { levelsCleared: 0, diffsFound: 0, mistakes: 0, hintsUsed: 0, totalScore: 0,
      bestCombo: 0, playSeconds: 0, gamesPlayed: 0, typeCounts: {}, fastestClear: 0 },
    settings: { sound: true, music: false, radius: 1, colorblind: false, lang: 'en', difficulty: 'normal' }
  };
}
function loadSave() {
  try {
    var raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultSave();
    var data = JSON.parse(raw), base = defaultSave();
    for (var k in base) if (data[k] === undefined) data[k] = base[k];
    for (var s in base.settings) if (data.settings[s] === undefined) data.settings[s] = base.settings[s];
    for (var st in base.stats) if (data.stats[st] === undefined) data.stats[st] = base.stats[st];
    return data;
  } catch (e) { return defaultSave(); }
}
var save = loadSave();
var shotMode = 0;
function persist() { if (!shotMode) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} } }
function lang() { return save.settings.lang || 'en'; }
function L(key, vars) { return t(lang(), key, vars); }
function $(id) { return document.getElementById(id); }
function totalStars() { var n = 0; for (var k in save.stars) n += save.stars[k]; return n; }
function clearedCount() { return Object.keys(save.stars).length; }
function sceneCleared(si) { var n = 0; for (var lv = 0; lv < 6; lv++) if (save.stars[si + '-' + lv]) n++; return n; }
function sceneStars(si) { var n = 0; for (var lv = 0; lv < 6; lv++) n += save.stars[si + '-' + lv] || 0; return n; }
function sceneUnlocked(si) {
  if (si === 0) return true;
  return sceneCleared(si - 1) >= 4 || totalStars() >= si * 7;
}
function levelUnlocked(si, lv) {
  if (!sceneUnlocked(si)) return false;
  if (lv === 0) return true;
  return !!save.stars[si + '-' + (lv - 1)] || !!save.stars[si + '-' + lv];
}

var G = null; /* current game state */
var toastTimer = null;
function toast(msg, ms) {
  var el = $('toast'); el.textContent = msg; el.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.add('hidden'); }, ms || 2400);
}
function showScreen(name) {
  ['title', 'map', 'game', 'achievements', 'gallery', 'stats', 'help', 'settings'].forEach(function (s) {
    $('screen-' + s).classList.toggle('active', s === name);
  });
  window.scrollTo(0, 0);
}
function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    el.textContent = L(el.getAttribute('data-i18n'));
  });
  document.documentElement.lang = lang() === 'zh' ? 'zh-CN' : 'en';
}

/* ---------- achievements ---------- */
function unlockAchievement(id, silent) {
  if (save.achievements[id]) return false;
  save.achievements[id] = Date.now();
  var def = ACHIEVEMENTS.filter(function (a) { return a.id === id; })[0];
  if (def && !silent) {
    toast(L('newAchievement') + def.icon + ' ' + (lang() === 'zh' ? def.zh : def.en), 3200);
    Sound.unlockJingle();
  }
  persist();
  return true;
}
function checkMetaAchievements() {
  var st = save.stats, got = [];
  function tryUnlock(id, cond) { if (cond && unlockAchievement(id, true)) got.push(id); }
  tryUnlock('star-collector', totalStars() >= 30);
  tryUnlock('star-master', totalStars() >= 90);
  tryUnlock('pack-1', sceneCleared(0) >= 6);
  tryUnlock('half-map', clearedCount() >= 24);
  tryUnlock('full-map', clearedCount() >= 48);
  tryUnlock('diff-100', st.diffsFound >= 100);
  tryUnlock('diff-500', st.diffsFound >= 500);
  tryUnlock('codex-all', Object.keys(st.typeCounts).length >= 9);
  tryUnlock('glyph-5', (st.typeCounts.glyph || 0) >= 5);
  tryUnlock('daily-3', Object.keys(save.dailyDone).length >= 3);
  tryUnlock('score-5000', st.totalScore >= 5000);
  tryUnlock('combo-5', st.bestCombo >= 5);
  tryUnlock('combo-10', st.bestCombo >= 10);
  return got;
}

/* ---------- title ---------- */
function drawPreview() {
  var lvl = generateLevel({ sceneIdx: 0, diffCount: 5, seed: 'title-preview', difficulty: 'normal' });
  [['preview-left', lvl.left], ['preview-right', lvl.right]].forEach(function (pair) {
    var c = $(pair[0]), ctx = c.getContext('2d');
    ctx.save(); ctx.scale(c.width / BOARD_W, c.height / BOARD_H);
    drawScene(ctx, lvl.scene, pair[1], BOARD_W, BOARD_H, rngFromString(lvl.bgSeed));
    ctx.restore();
  });
  $('title-lanterns').innerHTML = '<span>🏮</span><span>🏮</span><span>🏮</span><span>🏮</span><span>🏮</span>';
  $('title-foot').innerHTML = '⭐ <b>' + totalStars() + '</b> ' + L('starsTotal') +
    ' · 🗺 <b>' + clearedCount() + '/48</b> ' + L('levelsDone') +
    ' · 🔎 <b>' + save.stats.diffsFound + '</b> ' + L('diffsFound') +
    ' · 🏆 <b>' + Object.keys(save.achievements).length + '/' + ACHIEVEMENTS.length + '</b>';
}

/* ---------- level map ---------- */
function renderMap() {
  applyI18n();
  $('map-stats').innerHTML = '⭐ <b>' + totalStars() + '/144</b> · 🗺 <b>' + clearedCount() + '/48</b> ' + L('levelsDone');
  var row = $('difficulty-row');
  row.innerHTML = '<span class="diff-label">🏮 ' + L('difficultyLabel') + '</span>';
  ['easy', 'normal', 'hard', 'master'].forEach(function (d) {
    var b = document.createElement('button');
    b.className = 'diff-btn' + (save.settings.difficulty === d ? ' on' : '');
    b.textContent = L(d);
    b.onclick = function () { save.settings.difficulty = d; persist(); Sound.click(); renderMap(); };
    row.appendChild(b);
  });
  var desc = document.createElement('span');
  desc.className = 'diff-desc'; desc.textContent = L(save.settings.difficulty + 'Desc');
  row.appendChild(desc);

  var wrap = $('scene-packs'); wrap.innerHTML = '';
  SCENES.forEach(function (scene, si) {
    var unlocked = sceneUnlocked(si);
    var card = document.createElement('div');
    card.className = 'pack-card' + (unlocked ? '' : ' locked');
    var thumb = document.createElement('div'); thumb.className = 'pack-thumb';
    var cv = document.createElement('canvas'); cv.width = 640; cv.height = 300;
    var lvl = generateLevel({ sceneIdx: si, diffCount: 0, seed: 'thumb-' + scene.id, difficulty: 'normal' });
    var ctx = cv.getContext('2d');
    ctx.save(); ctx.scale(1, 300 / BOARD_H);
    drawScene(ctx, scene, lvl.left, BOARD_W, BOARD_H, rngFromString(lvl.bgSeed));
    ctx.restore();
    thumb.appendChild(cv);
    if (!unlocked) {
      var lock = document.createElement('div'); lock.className = 'pack-lock'; lock.textContent = '🔒';
      thumb.appendChild(lock);
    }
    card.appendChild(thumb);
    var body = document.createElement('div'); body.className = 'pack-body';
    body.innerHTML =
      '<div class="pack-name">' + scene.icon + ' ' + (lang() === 'zh' ? scene.zh : scene.en) +
      '<span class="zh">' + (lang() === 'zh' ? scene.en : scene.zh) + '</span></div>' +
      '<div class="pack-desc">' + (unlocked ? (lang() === 'zh' ? scene.zhDesc : scene.enDesc) : L('locked')) + '</div>' +
      '<div class="pack-meta"><span>⭐ ' + sceneStars(si) + '/18</span><span>🗺 ' + sceneCleared(si) + '/6</span>' +
      '<span>🔎 ' + LEVEL_DIFFS[0] + '–' + LEVEL_DIFFS[5] + '</span></div>';
    var levels = document.createElement('div'); levels.className = 'level-row';
    for (var lv = 0; lv < 6; lv++) {
      (function (lv) {
        var stars = save.stars[si + '-' + lv] || 0;
        var b = document.createElement('button');
        b.className = 'level-btn' + (stars ? ' done' : '');
        b.disabled = !levelUnlocked(si, lv);
        b.innerHTML = '<span class="lv-num">' + (b.disabled ? '🔒' : (lv + 1)) + '</span>' +
          '<span class="lv-diff">🔎×' + LEVEL_DIFFS[lv] + '</span>' +
          '<span class="lv-stars">' + (stars ? '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars) : '☆☆☆') + '</span>';
        b.onclick = function () {
          Sound.unlock(); Sound.click();
          startGame({ mode: 'campaign', sceneIdx: si, levelIdx: lv,
            diffCount: LEVEL_DIFFS[lv], seed: 'campaign-' + si + '-' + lv });
        };
        levels.appendChild(b);
      })(lv);
    }
    body.appendChild(levels);
    card.appendChild(body);
    wrap.appendChild(card);
  });
}

/* ---------- game setup ---------- */
function startGame(cfg) {
  var difficulty = cfg.difficulty || save.settings.difficulty;
  var level = generateLevel({
    sceneIdx: cfg.sceneIdx, diffCount: cfg.diffCount, seed: cfg.seed,
    difficulty: difficulty, colorblind: save.settings.colorblind
  });
  var diffCfg = DIFFICULTIES[difficulty];
  var timeLimit = null;
  if (cfg.mode === 'campaign' || cfg.mode === 'daily') {
    timeLimit = diffCfg.timeMul ? Math.round(LEVEL_TIME[cfg.levelIdx || 3] * diffCfg.timeMul) : null;
  } else if (cfg.mode === 'rush') timeLimit = 90;
  else if (cfg.mode === 'endless') timeLimit = cfg.timeLeft || 90;
  G = {
    cfg: cfg, level: level, difficulty: difficulty, mode: cfg.mode,
    found: {}, foundP1: {}, foundP2: {}, foundCount: 0,
    mistakes: 0, clicks: 0, combo: 0, bestCombo: 0, score: 0,
    hints: cfg.mode === 'versus' ? 0 : diffCfg.hints, hintsUsed: 0,
    elapsed: 0, timeLimit: timeLimit, timeLeft: timeLimit,
    paused: false, over: false, magnifier: false,
    hintDiff: null, hintUntil: 0, hintTier: 0, hintTargetId: -1, hintExact: false,
    wrongMarks: [], foundAt: {}, popups: [], ripples: [],
    round: cfg.round || 1, lastTickSecond: -1, startedAt: Date.now()
  };
  save.stats.gamesPlayed++; persist();
  showScreen('game');
  $('overlay-settle').classList.add('hidden');
  $('overlay-pause').classList.add('hidden');
  $('versus-bar').classList.toggle('hidden', cfg.mode !== 'versus');
  $('btn-magnifier').classList.remove('on');
  $('magnifier-lens').classList.add('hidden');
  paintBoards();
  updateHud();
  var scene = level.scene;
  var modeKey = { campaign: 'campaign', daily: 'dailyMode', endless: 'endlessMode', rush: 'rushMode', versus: 'versusMode' }[cfg.mode];
  var title = scene.icon + ' ' + (lang() === 'zh' ? scene.zh : scene.en);
  if (cfg.mode === 'campaign') title += ' · Lv ' + (cfg.levelIdx + 1);
  if (cfg.mode === 'endless') title += ' · ' + L('round', { n: G.round });
  if (cfg.mode === 'daily') title += ' · ' + new Date().toLocaleDateString();
  $('hud-level-name').textContent = title;
  $('hud-mode-name').textContent = L(modeKey) + ' · ' + L(difficulty) + ' · 🔎×' + cfg.diffCount;
  var types = [];
  level.diffs.forEach(function (d) { if (types.indexOf(d.type) < 0) types.push(d.type); });
  $('foot-types').textContent = L('typesInLevel') + types.map(function (tp) {
    var def = DIFF_TYPES.filter(function (x) { return x.id === tp; })[0];
    return def.icon + ' ' + (lang() === 'zh' ? def.zh : def.en);
  }).join(' · ');
  $('foot-message').textContent = cfg.mode === 'rush' ? L('rushGoal') : L('footMsg');
}
function paintBoards() {
  [['canvas-left', G.level.left], ['canvas-right', G.level.right]].forEach(function (pair) {
    var c = $(pair[0]), ctx = c.getContext('2d');
    drawScene(ctx, G.level.scene, pair[1], BOARD_W, BOARD_H, rngFromString(G.level.bgSeed));
  });
}
function remainingCount() { return G.level.diffs.length - G.foundCount; }
function updateHud() {
  if (!G) return;
  var total = G.level.diffs.length;
  $('hud-remaining').textContent = remainingCount();
  $('hud-total').textContent = total;
  $('divider-diff').textContent = remainingCount();
  var pips = '';
  for (var i = 0; i < total; i++) pips += '<i class="' + (i < G.foundCount ? 'found' : '') + '"></i>';
  $('hud-pips').innerHTML = pips;
  $('hud-combo').textContent = '×' + G.combo;
  $('hud-combo-box').classList.toggle('hot', G.combo >= 3);
  $('hud-score').textContent = G.score;
  $('hint-count').textContent = G.hints;
  $('btn-hint').disabled = G.hints <= 0 || G.over;
  var shown = G.timeLimit !== null ? G.timeLeft : G.elapsed;
  $('hud-timer').textContent = fmtTime(shown);
  $('hud-timer').style.color = (G.timeLimit !== null && G.timeLeft <= 15) ? '#ff8a80' : '#fff';
  var pct = total ? Math.round(G.foundCount / total * 100) : 0;
  $('progress-fill').style.width = pct + '%';
  $('progress-text').textContent = '🔎 ' + G.foundCount + ' ' + L('foundOf') + ' · ' + remainingCount() + ' ' + L('toGo') + ' · ' + pct + '%';
  $('found-left').textContent = '✓ ' + G.foundCount + '/' + total;
  $('found-right').textContent = '✓ ' + G.foundCount + '/' + total;
  if (G.mode === 'versus') {
    var p1n = Object.keys(G.foundP1).length, p2n = Object.keys(G.foundP2).length;
    $('vs-p1').textContent = p1n + '/' + total + (p1n > p2n ? ' 👑' : '');
    $('vs-p2').textContent = p2n + '/' + total + (p2n > p1n ? ' 👑' : '');
  }
}

/* ---------- overlay markers + particles ---------- */
var particles = [];
function burst(x, y, colors, n) {
  var pc = $('particles');
  for (var i = 0; i < (n || 26); i++) {
    var a = Math.random() * Math.PI * 2, sp = 1.4 + Math.random() * 4.4;
    particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.2,
      life: 1, decay: 0.012 + Math.random() * 0.02, r: 2.4 + Math.random() * 4.4,
      color: colors[Math.floor(Math.random() * colors.length)] });
  }
  if (pc.width !== window.innerWidth) { pc.width = window.innerWidth; pc.height = window.innerHeight; }
}
function drawOverlaySide(ctx, side, now) {
  ctx.clearRect(0, 0, BOARD_W, BOARD_H);
  if (!G) return;
  G.level.diffs.forEach(function (d) {
    var found = G.found[d.id];
    var x = side === 'left' ? d.lx : d.rx, y = side === 'left' ? d.ly : d.ry;
    if (found) {
      var age = Math.min(1, (now - (G.foundAt[d.id] || now)) / 380);
      var r = 34 * (1.7 - 0.7 * age) * (1 + 0.05 * Math.sin(now / 260 + d.id));
      var color = G.mode === 'versus'
        ? (G.foundP1[d.id] && side === 'left' ? '#5b9bff' : G.foundP2[d.id] && side === 'right' ? '#ff7a72' : '#7ee2c8')
        : '#2ee6a8';
      ctx.save();
      ctx.strokeStyle = color; ctx.lineWidth = 4.4;
      ctx.shadowColor = color; ctx.shadowBlur = 13;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(x, y, r + 4.4, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('✓', x + r * 0.72, y - r * 0.72 + 0.5);
      ctx.restore();
    }
  });
  if (G.hintDiff && now < G.hintUntil) {
    var d = G.hintDiff;
    var hx = side === 'left' ? d.lx : d.rx, hy = side === 'left' ? d.ly : d.ry;
    var pulse = 0.5 + 0.5 * Math.sin(now / 130);
    ctx.save();
    var g = ctx.createRadialGradient(hx, hy, 4, hx, hy, 74);
    g.addColorStop(0, 'rgba(255,220,120,' + (0.5 + pulse * 0.35) + ')');
    g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 74, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(245,185,66,' + (0.55 + pulse * 0.45) + ')';
    ctx.lineWidth = 3.4; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -now / 26;
    ctx.beginPath(); ctx.arc(hx, hy, 52 + pulse * 9, 0, Math.PI * 2); ctx.stroke();
    if (G.hintExact) { /* tier-3 hint: pinpoint ring + crosshair */
      ctx.setLineDash([]);
      ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 4;
      ctx.shadowColor = '#ff5252'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(hx, hy, 36, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(hx - 48, hy); ctx.lineTo(hx - 40, hy); ctx.moveTo(hx + 40, hy); ctx.lineTo(hx + 48, hy);
      ctx.moveTo(hx, hy - 48); ctx.lineTo(hx, hy - 40); ctx.moveTo(hx, hy + 40); ctx.lineTo(hx, hy + 48);
      ctx.stroke();
    }
    ctx.restore();
  }
  /* click ripples (both panels mirror the feedback) */
  G.ripples = G.ripples.filter(function (r) { return now - r.at < 520; });
  G.ripples.forEach(function (r) {
    var age = Math.max(0, Math.min(1, (now - r.at) / 520));
    ctx.save(); ctx.globalAlpha = (1 - age) * 0.9;
    ctx.strokeStyle = r.color; ctx.lineWidth = 3.6 - age * 2;
    ctx.beginPath(); ctx.arc(r.x, r.y, 8 + age * 40, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(r.x, r.y, 4 + age * 22, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  });
  /* floating score popups */
  G.popups = G.popups.filter(function (p) { return now - p.at < 1150; });
  G.popups.forEach(function (p) {
    if (p.side !== side) return;
    var age = Math.max(0, Math.min(1, (now - p.at) / 1150));
    ctx.save(); ctx.globalAlpha = 1 - age * age;
    ctx.font = '900 27px sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(43,26,18,0.85)';
    var py = p.y - 34 - age * 52;
    ctx.strokeText(p.text, p.x, py);
    ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, py);
    ctx.restore();
  });
  G.wrongMarks = G.wrongMarks.filter(function (m) { return now - m.at < 750; });
  G.wrongMarks.forEach(function (m) {
    if (m.side !== side) return;
    var a = 1 - (now - m.at) / 750;
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = '#ff5252'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.shadowColor = '#ff5252'; ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.moveTo(m.x - 15, m.y - 15); ctx.lineTo(m.x + 15, m.y + 15);
    ctx.moveTo(m.x + 15, m.y - 15); ctx.lineTo(m.x - 15, m.y + 15);
    ctx.stroke(); ctx.restore();
  });
}
function frameLoop(now) {
  if (G && $('screen-game').classList.contains('active')) {
    drawOverlaySide($('overlay-left').getContext('2d'), 'left', now);
    drawOverlaySide($('overlay-right').getContext('2d'), 'right', now);
  }
  var pc = $('particles'), pctx = pc.getContext('2d');
  if (particles.length) {
    if (pc.width !== window.innerWidth) { pc.width = window.innerWidth; pc.height = window.innerHeight; }
    pctx.clearRect(0, 0, pc.width, pc.height);
    particles = particles.filter(function (p) { return p.life > 0; });
    particles.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.11; p.life -= p.decay;
      pctx.save(); pctx.globalAlpha = Math.max(0, p.life);
      pctx.fillStyle = p.color; pctx.shadowColor = p.color; pctx.shadowBlur = 9;
      pctx.beginPath(); pctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); pctx.fill(); pctx.restore();
    });
  } else if (pc.width) pctx.clearRect(0, 0, pc.width, pc.height);
  requestAnimationFrame(frameLoop);
}

/* ---------- clicking ---------- */
function boardCoords(evt, canvas) {
  var rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) / rect.width * BOARD_W,
    y: (evt.clientY - rect.top) / rect.height * BOARD_H,
    clientX: evt.clientX, clientY: evt.clientY
  };
}
function onBoardClick(side) {
  return function (evt) {
    if (!G || G.over || G.paused) return;
    Sound.unlock();
    var pos = boardCoords(evt, side === 'left' ? $('canvas-left') : $('canvas-right'));
    var tolerance = save.settings.radius || 1;
    var best = null, bestDist = 1e9;
    G.level.diffs.forEach(function (d) {
      var x = side === 'left' ? d.lx : d.rx, y = side === 'left' ? d.ly : d.ry;
      var dist = Math.hypot(pos.x - x, pos.y - y);
      if (dist < bestDist) { bestDist = dist; best = d; }
    });
    G.clicks++;
    if (best && bestDist <= best.r * tolerance) {
      if (G.mode === 'versus') {
        var mine = side === 'left' ? G.foundP1 : G.foundP2;
        if (mine[best.id]) { toast(L('alreadyFound'), 1300); return; }
        mine[best.id] = true;
        if (!G.found[best.id]) { G.found[best.id] = true; G.foundCount++; }
        G.foundAt[best.id] = performance.now();
        G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
        G.score += 200 + G.combo * 25;
        G.ripples.push({ x: pos.x, y: pos.y, at: performance.now(), color: side === 'left' ? '#5b9bff' : '#ff7a72' });
        G.popups.push({ x: pos.x, y: pos.y, side: side, at: performance.now(),
          text: (side === 'left' ? '🔵 +' : '🔴 +') + (200 + G.combo * 25), color: '#fff' });
        Sound.found(G.combo);
        burst(pos.clientX, pos.clientY, ['#5b9bff', '#ff7a72', '#f5b942', '#7ee2c8'], 22);
        registerFind(best);
        updateHud();
        var p1n = Object.keys(G.foundP1).length, p2n = Object.keys(G.foundP2).length;
        if (p1n >= G.level.diffs.length || p2n >= G.level.diffs.length) {
          finishGame(true, p1n >= G.level.diffs.length ? 1 : 2);
        }
        return;
      }
      if (G.found[best.id]) { toast(L('alreadyFound'), 1300); return; }
      G.found[best.id] = true; G.foundCount++;
      G.foundAt[best.id] = performance.now();
      if (G.hintTargetId === best.id) { G.hintTier = 0; G.hintTargetId = -1; G.hintExact = false; G.hintDiff = null; }
      G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
      var gained = 200 + G.combo * 30;
      G.score += gained;
      G.ripples.push({ x: pos.x, y: pos.y, at: performance.now(), color: '#2ee6a8' });
      G.popups.push({ x: pos.x, y: pos.y, side: side, at: performance.now(),
        text: '+' + gained + (G.combo >= 3 ? ' 🔥×' + G.combo : ''), color: '#ffe9a8' });
      if (G.mode === 'rush' && G.timeLeft !== null) {
        G.timeLeft += 2;
        G.popups.push({ x: pos.x, y: pos.y - 30, side: side, at: performance.now() + 140,
          text: '+2s ⚡', color: '#7ee2c8' });
      }
      Sound.found(G.combo);
      burst(pos.clientX, pos.clientY, ['#f5b942', '#ff8c42', '#2ee6a8', '#fff3c4'], 26);
      if (G.combo >= 3) toast(L('comboMsg', { n: G.combo, p: G.combo * 30 }), 1500);
      registerFind(best);
      updateHud();
      if (G.foundCount >= G.level.diffs.length) {
        if (G.mode === 'endless') endlessNextRound();
        else finishGame(true);
      }
    } else {
      G.mistakes++; G.combo = 0;
      save.stats.mistakes++; persist();
      var penalty = DIFFICULTIES[G.difficulty].wrongPenalty;
      if (G.mode === 'versus') penalty = 0;
      if (penalty && G.timeLeft !== null) G.timeLeft = Math.max(0, G.timeLeft - penalty);
      G.score = Math.max(0, G.score - DIFFICULTIES[G.difficulty].wrongScore);
      G.wrongMarks.push({ x: pos.x, y: pos.y, side: side, at: performance.now() });
      G.ripples.push({ x: pos.x, y: pos.y, at: performance.now(), color: '#ff5252' });
      if (penalty) G.popups.push({ x: pos.x, y: pos.y, side: side, at: performance.now(),
        text: '−' + penalty + 's ✗', color: '#ff8a80' });
      var holder = $(side === 'left' ? 'holder-left' : 'holder-right');
      holder.classList.remove('shake'); void holder.offsetWidth; holder.classList.add('shake');
      Sound.wrong();
      if (penalty) toast(L('wrongClick', { n: penalty }), 1500);
      updateHud();
      if (G.timeLeft !== null && G.timeLeft <= 0) finishGame(false);
    }
  };
}
function registerFind(diff) {
  save.stats.diffsFound++;
  save.stats.typeCounts[diff.type] = (save.stats.typeCounts[diff.type] || 0) + 1;
  save.stats.bestCombo = Math.max(save.stats.bestCombo, G.bestCombo);
  persist();
  checkMetaAchievements();
}
function endlessNextRound() {
  var bonus = 25;
  G.timeLeft += bonus;
  unlockAchievement('endless-3', G.round < 3);
  if (G.round >= 3) unlockAchievement('endless-3');
  if (G.round >= 6) unlockAchievement('endless-6');
  if (G.round >= 10) unlockAchievement('endless-10');
  toast(L('endlessNext', { n: bonus }), 2600);
  Sound.win();
  burst(window.innerWidth / 2, window.innerHeight / 3, ['#f5b942', '#ff8c42', '#e56bb1', '#7ee2c8'], 70);
  var carry = { score: G.score, mistakes: G.mistakes, hintsUsed: G.hintsUsed, hints: G.hints,
    bestCombo: G.bestCombo, elapsed: G.elapsed, clicks: G.clicks };
  /* escalation: each round hides one more difference, up to 12 */
  startGame({ mode: 'endless', sceneIdx: Math.floor(Math.random() * 8),
    diffCount: Math.min(12, 6 + G.round),
    seed: 'endless-' + Date.now() + '-' + (G.round + 1), round: G.round + 1, timeLeft: G.timeLeft });
  G.score = carry.score; G.mistakes = carry.mistakes; G.hintsUsed = carry.hintsUsed;
  G.hints = Math.min(5, carry.hints + 1); G.bestCombo = carry.bestCombo;
  G.elapsed = carry.elapsed; G.clicks = carry.clicks;
  updateHud();
}

/* ---------- finish / settlement ---------- */
function finishGame(won, versusWinner) {
  if (!G || G.over) return;
  G.over = true;
  var total = G.level.diffs.length;
  var accuracy = G.clicks ? Math.max(0, (G.clicks - G.mistakes) / G.clicks) : 1;
  var timeRatio = G.timeLimit ? G.elapsed / G.timeLimit : null;
  var stars = won && G.mode !== 'versus' ? starsFor({ won: won, accuracy: accuracy, hintsUsed: G.hintsUsed, timeRatio: timeRatio }) : 0;
  var finalScore = G.score + (won ? scoreFor(total, G.timeLeft || 0, G.bestCombo, 0, 0, G.difficulty) - total * 200 : 0);
  finalScore = Math.max(G.score, Math.round(finalScore));
  var unlocks = [];
  save.stats.playSeconds += Math.round(G.elapsed);
  save.stats.totalScore += finalScore;
  if (won) {
    if (G.mode === 'campaign') {
      var key = G.cfg.sceneIdx + '-' + G.cfg.levelIdx;
      var wasUnlockedNext = G.cfg.sceneIdx + 1 < 8 && sceneUnlocked(G.cfg.sceneIdx + 1);
      if (!save.stars[key] || stars > save.stars[key]) save.stars[key] = stars;
      if (!save.bestScore[key] || finalScore > save.bestScore[key]) save.bestScore[key] = finalScore;
      if (!wasUnlockedNext && G.cfg.sceneIdx + 1 < 8 && sceneUnlocked(G.cfg.sceneIdx + 1)) {
        var ns = SCENES[G.cfg.sceneIdx + 1];
        unlocks.push(L('newScene') + ns.icon + ' ' + (lang() === 'zh' ? ns.zh : ns.en));
      }
    }
    if (G.mode === 'daily') { save.dailyDone[todaySeed()] = stars; unlockAchievement('daily-1', true); }
    if (G.mode === 'rush') {
      unlockAchievement('rush-win', true);
      if ((G.timeLeft || 0) >= 30 && unlockAchievement('rush-fast', true))
        unlocks.push('🌪 ' + (lang() === 'zh' ? '疾风骤雨' : 'Lantern Hurricane'));
    }
    if (G.mode === 'versus') {
      unlockAchievement('versus-win', true);
      var loser = versusWinner === 1 ? Object.keys(G.foundP2).length : Object.keys(G.foundP1).length;
      if (loser === 0 && unlockAchievement('versus-shutout', true))
        unlocks.push('🥊 ' + (lang() === 'zh' ? '横扫双人局' : 'Clean Sweep'));
    }
    if (G.difficulty === 'master' && stars === 3 && unlockAchievement('master-stars', true))
      unlocks.push('🏯 ' + (lang() === 'zh' ? '大师之上' : 'Master of Masters'));
    if (G.difficulty === 'hard') unlockAchievement('hard-clear', true);
    if (G.difficulty === 'master') unlockAchievement('master-clear', true);
    if (unlockAchievement('first-light', true)) unlocks.push('🏮 ' + ACHIEVEMENTS[0][lang() === 'zh' ? 'zh' : 'en']);
    if (G.mistakes === 0 && unlockAchievement('sharp-eyes', true)) unlocks.push('👁 ' + (lang() === 'zh' ? '火眼金睛' : 'Sharp Eyes'));
    if (G.hintsUsed === 0 && unlockAchievement('no-help', true)) unlocks.push('🦉 ' + (lang() === 'zh' ? '自力更生' : 'No Help Needed'));
    if (G.elapsed < 45 && G.mode !== 'endless' && unlockAchievement('speedster', true)) unlocks.push('⚡ ' + (lang() === 'zh' ? '疾风' : 'Speedster'));
    if (stars === 3 && unlockAchievement('three-stars', true)) unlocks.push('⭐ ' + (lang() === 'zh' ? '三星灯' : 'Three Stars'));
    if (total >= 12 && G.mistakes === 0 && unlockAchievement('perfect-12', true)) unlocks.push('🎯 ' + (lang() === 'zh' ? '完美十二' : 'Flawless Dozen'));
    if (!save.stats.fastestClear || G.elapsed < save.stats.fastestClear) save.stats.fastestClear = Math.round(G.elapsed);
  }
  checkMetaAchievements().forEach(function (id) {
    var def = ACHIEVEMENTS.filter(function (a) { return a.id === id; })[0];
    if (def) unlocks.push(def.icon + ' ' + (lang() === 'zh' ? def.zh : def.en));
  });
  save.stats.levelsCleared = clearedCount();
  persist();
  updateHud();
  /* settlement card */
  $('settle-ribbon').textContent = G.mode === 'versus'
    ? (versusWinner === 1 ? '🔵 ' + L('player1') : '🔴 ' + L('player2')) + ' ' + L('versusWin')
    : won ? L('levelComplete') : L('timeUp');
  var starEls = $('settle-stars').children;
  for (var i = 0; i < 3; i++) starEls[i].className = i < stars ? 'lit' : '';
  $('settle-title').textContent = $('hud-level-name').textContent;
  $('sg-time').textContent = fmtTime(G.elapsed);
  $('sg-acc').textContent = Math.round(accuracy * 100) + '%';
  $('sg-combo').textContent = '×' + G.bestCombo;
  $('sg-found').textContent = G.foundCount + '/' + total;
  $('sg-miss').textContent = G.mistakes;
  $('sg-hints').textContent = G.hintsUsed;
  $('sg-score').textContent = finalScore;
  $('settle-unlocks').innerHTML = unlocks.join('<br>');
  $('btn-settle-next').style.display =
    (G.mode === 'campaign' && (G.cfg.levelIdx < 5 || G.cfg.sceneIdx < 7)) || G.mode === 'endless' ? '' : 'none';
  setTimeout(function () {
    $('overlay-settle').classList.remove('hidden');
    if (won) {
      Sound.win();
      burst(window.innerWidth / 2, window.innerHeight * 0.32, ['#f5b942', '#ff8c42', '#e56bb1', '#7ee2c8', '#fff3c4'], 110);
      for (var s = 0; s < stars; s++) (function (s) { setTimeout(function () { Sound.star(s); }, 350 + s * 260); })(s);
    } else Sound.lose();
  }, won ? 650 : 250);
}

/* ---------- timer ---------- */
setInterval(function () {
  if (!G || G.over || G.paused || shotMode) return;
  if (!$('screen-game').classList.contains('active')) return;
  if (!$('overlay-settle').classList.contains('hidden')) return;
  G.elapsed += 0.25;
  if (G.timeLimit !== null) {
    G.timeLeft -= 0.25;
    var sec = Math.ceil(G.timeLeft);
    if (sec <= 10 && sec !== G.lastTickSecond && sec > 0) { G.lastTickSecond = sec; Sound.tick(); }
    if (G.timeLeft <= 0) { G.timeLeft = 0; updateHud(); finishGame(false); return; }
  }
  updateHud();
}, 250);

/* ---------- tools ---------- */
/* Tiered hints: ① names the zone + kind, ② lantern glow, ③ pinpoint ring.
   Repeated hints stay on the same difference until it is found. */
function useHint() {
  if (!G || G.over || G.paused) return;
  if (G.hints <= 0) { toast(L('noHints')); Sound.wrong(); return; }
  var unfound = G.level.diffs.filter(function (d) { return !G.found[d.id]; });
  if (!unfound.length) return;
  G.hints--; G.hintsUsed++; save.stats.hintsUsed++; persist();
  var target = unfound.filter(function (d) { return d.id === G.hintTargetId; })[0];
  if (!target) {
    target = unfound[Math.floor(Math.random() * unfound.length)];
    G.hintTargetId = target.id; G.hintTier = 0;
  }
  G.hintTier = Math.min(3, G.hintTier + 1);
  Sound.hint();
  if (G.hintTier === 1) {
    var zone = (target.y < BOARD_H / 3 ? 'zoneTop' : target.y < BOARD_H * 2 / 3 ? 'zoneMid' : 'zoneBot') +
      (target.x < BOARD_W / 2 ? 'Left' : 'Right');
    var def = DIFF_TYPES.filter(function (x) { return x.id === target.type; })[0];
    toast(L('hintTier1', { zone: L(zone), type: def.icon + ' ' + (lang() === 'zh' ? def.zh : def.en) }), 3400);
  } else if (G.hintTier === 2) {
    G.hintDiff = target; G.hintExact = false;
    G.hintUntil = performance.now() + 3200;
    toast(L('hintGlow'), 2200);
  } else {
    G.hintDiff = target; G.hintExact = true;
    G.hintUntil = performance.now() + 6000;
    toast(L('hintTier3'), 2600);
  }
  updateHud();
}
function toggleMagnifier(force) {
  if (!G) return;
  G.magnifier = force !== undefined ? force : !G.magnifier;
  $('btn-magnifier').classList.toggle('on', G.magnifier);
  if (!G.magnifier) $('magnifier-lens').classList.add('hidden');
  toast(G.magnifier ? L('magnifierOn') : L('magnifierOff'), 1600);
  Sound.click();
}
function magnifierMove(side) {
  return function (evt) {
    if (!G || !G.magnifier) return;
    var src = side === 'left' ? $('canvas-left') : $('canvas-right');
    var pos = boardCoords(evt, src);
    var lens = $('magnifier-lens'), lc = $('magnifier-canvas'), lctx = lc.getContext('2d');
    lens.classList.remove('hidden');
    lens.style.left = (evt.clientX - 110) + 'px';
    lens.style.top = (evt.clientY - 110) + 'px';
    var zoom = 2.3, view = 220 / zoom;
    lctx.fillStyle = '#1b2340'; lctx.fillRect(0, 0, 220, 220);
    lctx.drawImage(src, pos.x - view / 2, pos.y - view / 2, view, view, 0, 0, 220, 220);
    lctx.strokeStyle = 'rgba(245,185,66,0.9)'; lctx.lineWidth = 2;
    lctx.beginPath(); lctx.arc(110, 110, 26, 0, Math.PI * 2); lctx.stroke();
    lctx.beginPath();
    lctx.moveTo(110 - 36, 110); lctx.lineTo(110 - 14, 110);
    lctx.moveTo(110 + 14, 110); lctx.lineTo(110 + 36, 110);
    lctx.moveTo(110, 110 - 36); lctx.lineTo(110, 110 - 14);
    lctx.moveTo(110, 110 + 14); lctx.lineTo(110, 110 + 36);
    lctx.stroke();
  };
}
function setPaused(v) {
  if (!G || G.over) return;
  G.paused = v;
  $('overlay-pause').classList.toggle('hidden', !v);
  Sound.click();
}

/* ---------- meta screens ---------- */
function renderAchievements() {
  applyI18n();
  var got = Object.keys(save.achievements).length;
  $('ach-stats').innerHTML = '🏆 <b>' + got + '/' + ACHIEVEMENTS.length + '</b>';
  var grid = $('achievement-grid'); grid.innerHTML = '';
  ACHIEVEMENTS.forEach(function (a) {
    var has = !!save.achievements[a.id];
    var card = document.createElement('div');
    card.className = 'ach-card' + (has ? '' : ' locked');
    card.innerHTML = '<div class="ach-icon">' + a.icon + '</div><div>' +
      '<div class="ach-name">' + (lang() === 'zh' ? a.zh : a.en) + '</div>' +
      '<div class="ach-desc">' + (lang() === 'zh' ? a.zhDesc : a.enDesc) + '</div></div>' +
      '<div class="ach-state">' + (has ? '✅' : '🔒') + '</div>';
    grid.appendChild(card);
  });
}
function renderGallery() {
  applyI18n();
  $('gallery-stats').innerHTML = '🖼 <b>' + SCENES.filter(function (_, i) { return sceneCleared(i) > 0; }).length + '/8</b> · 📖 <b>' +
    Object.keys(save.stats.typeCounts).length + '/' + DIFF_TYPES.length + '</b>';
  var codex = $('codex-grid'); codex.innerHTML = '';
  DIFF_TYPES.forEach(function (dt) {
    var card = document.createElement('div'); card.className = 'codex-card';
    card.innerHTML = '<div class="cx-icon">' + dt.icon + '</div>' +
      '<div class="cx-name">' + (lang() === 'zh' ? dt.zh : dt.en) + '</div>' +
      '<div class="cx-desc">' + (lang() === 'zh' ? dt.zhDesc : dt.enDesc) + '</div>' +
      '<div class="cx-count">🔎 ×' + (save.stats.typeCounts[dt.id] || 0) + '</div>';
    codex.appendChild(card);
  });
  var grid = $('gallery-grid'); grid.innerHTML = '';
  SCENES.forEach(function (scene, si) {
    var collected = sceneCleared(si) > 0;
    var card = document.createElement('div');
    card.className = 'gallery-card' + (collected ? '' : ' locked');
    var cv = document.createElement('canvas'); cv.width = 640; cv.height = 380;
    var lvl = generateLevel({ sceneIdx: si, diffCount: 0, seed: 'gallery-' + scene.id, difficulty: 'normal' });
    var ctx = cv.getContext('2d');
    ctx.save(); ctx.scale(1, 380 / BOARD_H);
    drawScene(ctx, scene, lvl.left, BOARD_W, BOARD_H, rngFromString(lvl.bgSeed));
    ctx.restore();
    card.appendChild(cv);
    var body = document.createElement('div'); body.className = 'gallery-body';
    body.innerHTML = '<span class="gallery-name">' + scene.icon + ' ' +
      (lang() === 'zh' ? scene.zh : scene.en) + (collected ? '' : ' 🔒') + '</span>' +
      '<span class="gallery-stars">⭐ ' + sceneStars(si) + '/18</span>';
    card.appendChild(body);
    grid.appendChild(card);
  });
}
function renderStats() {
  applyI18n();
  var st = save.stats;
  var cards = [
    ['🗺', clearedCount() + '/48', L('levelsDone')],
    ['⭐', totalStars() + '/144', L('starsTotal')],
    ['🔎', st.diffsFound, L('diffsFound')],
    ['💰', st.totalScore, L('totalScore')],
    ['🔥', '×' + st.bestCombo, L('bestCombo')],
    ['🎯', st.diffsFound + st.mistakes ? Math.round(st.diffsFound / (st.diffsFound + st.mistakes) * 100) + '%' : '—', L('accuracy')],
    ['⏱', fmtTime(st.playSeconds), lang() === 'zh' ? '总游玩时间' : 'Total play time'],
    ['⚡', st.fastestClear ? fmtTime(st.fastestClear) : '—', lang() === 'zh' ? '最快通关' : 'Fastest clear'],
    ['🏆', Object.keys(save.achievements).length + '/' + ACHIEVEMENTS.length, L('achievements')],
    ['🎮', st.gamesPlayed, lang() === 'zh' ? '已开始局数' : 'Games started']
  ];
  $('stats-grid').innerHTML = cards.map(function (c) {
    return '<div class="stat-card"><div class="stat-icon">' + c[0] + '</div>' +
      '<div class="stat-value">' + c[1] + '</div><div class="stat-label">' + c[2] + '</div></div>';
  }).join('');
  $('stats-scenes').innerHTML = SCENES.map(function (scene, si) {
    var pct = Math.round(sceneStars(si) / 18 * 100);
    return '<div class="scene-bar-row"><span class="sb-name">' + scene.icon + ' ' +
      (lang() === 'zh' ? scene.zh : scene.en) + '</span>' +
      '<span class="scene-bar-track"><span class="scene-bar-fill" style="display:block;width:' + pct + '%"></span></span>' +
      '<span class="sb-num">⭐ ' + sceneStars(si) + '/18</span></div>';
  }).join('');
}
function renderHelp() {
  applyI18n();
  var zh = lang() === 'zh';
  $('help-body').innerHTML = zh ?
    '<h3>🏮 目标</h3><p>左右两幅图几乎一模一样，但右图被悄悄改动了几处。点击任意一幅图上的差异处，把它们全部找出来即可过关。HUD 会显示还剩几处、计时、连击与得分。</p>' +
    '<h3>🔎 9 种差异</h3><ul><li>👻 消失术 / ✨ 不速之客——物件消失或凭空出现</li><li>🎨 变色龙——颜色改变（大师难度只有微差）</li><li>🐾 偷偷挪窝——位置移动</li><li>🔷 花纹魔术——条纹/圆点/格纹互换</li><li>🔭 大小变变变——放大或缩小</li><li>🪞 镜像翻转——朝向反转</li><li>🏮 灯火明暗——灯亮起或熄灭</li><li>🀄 文字变脸——灯笼/招牌/卷轴上的字换了</li></ul>' +
    '<h3>🎮 模式</h3><ul><li>🗺 闯关：8 个场景包 × 6 关，差异 3→12，星级评价解锁新场景</li><li>📅 每日挑战：日期种子，每天一关新图</li><li>♾ 无尽灯会：倒计时内连续找齐，每轮 +25 秒且差异递增至 12 处</li><li>⚡ 竞速：90 秒找齐 10 处，每找对一处 +2 秒</li><li>👥 双人对战：玩家 1 点左图、玩家 2 点右图，先找齐者胜，领先者头戴皇冠</li></ul>' +
    '<h3>💡 工具与技巧</h3><ul><li>💡 分级提示：①报方位与种类 ②灯光泛起 ③圆圈锁定确切位置（次数有限）</li><li>🔍 放大镜：悬停放大查看细节（快捷键 M）</li><li>🔥 连击：连续找对不断点错，连击加分越高</li><li>✗ 点错会扣时间与分数，并清零连击</li><li>⏸ Esc 暂停，H 使用提示</li></ul>' +
    '<h3>⭐ 星级</h3><p>通关 1 星；准确率高且少用提示 2 星；零提示、高准确、快速通关 3 星。进度自动保存，完全离线可玩。</p>'
    :
    '<h3>🏮 Goal</h3><p>The two pictures look identical — but the twin has been quietly altered. Click each difference on either picture and find them all to clear the level. The HUD shows how many remain, the timer, your combo and score.</p>' +
    '<h3>🔎 9 kinds of difference</h3><ul><li>👻 Vanishing Act / ✨ Sudden Guest — objects disappear or appear</li><li>🎨 Color Swap — a color changes (only slightly on Master)</li><li>🐾 Sneaky Shuffle — an object moves</li><li>🔷 Pattern Twist — stripes, dots and checks trade places</li><li>🔭 Grow &amp; Shrink — size changes</li><li>🪞 Mirror Flip — facing reverses</li><li>🏮 Lantern Light — a light turns on or off</li><li>🀄 Glyph Swap — the character on a lantern, sign or scroll changes</li></ul>' +
    '<h3>🎮 Modes</h3><ul><li>🗺 Campaign: 8 scene packs × 6 levels, 3→12 differences, stars unlock new scenes</li><li>📅 Daily Challenge: a date-seeded level, new every day</li><li>♾ Endless Lanterns: clear round after round against the clock, +25s each round and one more difference per round (up to 12)</li><li>⚡ Time Rush: find 10 differences in 90 seconds, +2s for every find</li><li>👥 2-Player Versus: Player 1 clicks the LEFT picture, Player 2 the RIGHT — first to finish wins, the leader wears a crown</li></ul>' +
    '<h3>💡 Tools &amp; tips</h3><ul><li>💡 Tiered hints: ① zone + kind, ② lantern glow, ③ pinpoint ring (limited uses)</li><li>🔍 Magnifier: hover to zoom into details (key M)</li><li>🔥 Combo: consecutive finds without a mistake earn growing bonuses</li><li>✗ Wrong clicks cost time and score, and reset your combo</li><li>⏸ Esc pauses, H uses a hint</li></ul>' +
    '<h3>⭐ Stars</h3><p>Clear for 1 star; high accuracy with few hints earns 2; no hints, high accuracy and a fast clear earns 3. Progress saves automatically — fully offline.</p>';
}
function renderSettings() {
  applyI18n();
  $('set-sound').checked = save.settings.sound;
  $('set-music').checked = save.settings.music;
  $('set-radius').value = String(save.settings.radius);
  $('set-colorblind').checked = save.settings.colorblind;
  $('set-lang').value = lang();
  $('set-difficulty').value = save.settings.difficulty;
}

/* ---------- wiring ---------- */
function nextUncleared() {
  for (var si = 0; si < 8; si++) for (var lv = 0; lv < 6; lv++)
    if (levelUnlocked(si, lv) && !save.stars[si + '-' + lv]) return { si: si, lv: lv };
  return { si: 0, lv: 0 };
}
function wire() {
  document.querySelectorAll('.back-btn').forEach(function (b) {
    b.onclick = function () { Sound.click(); drawPreview(); showScreen('title'); };
  });
  $('btn-continue').onclick = function () {
    Sound.unlock(); Sound.click();
    var n = nextUncleared();
    startGame({ mode: 'campaign', sceneIdx: n.si, levelIdx: n.lv,
      diffCount: LEVEL_DIFFS[n.lv], seed: 'campaign-' + n.si + '-' + n.lv });
  };
  $('btn-map').onclick = function () { Sound.unlock(); Sound.click(); renderMap(); showScreen('map'); };
  $('btn-daily').onclick = function () {
    Sound.unlock(); Sound.click();
    var now = new Date();
    var dayIdx = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    startGame({ mode: 'daily', sceneIdx: dayIdx % 8, levelIdx: 3, diffCount: 8, seed: todaySeed(now) });
    if (save.dailyDone[todaySeed(now)]) toast(L('dailyDone'), 2800);
  };
  $('btn-endless').onclick = function () {
    Sound.unlock(); Sound.click();
    startGame({ mode: 'endless', sceneIdx: Math.floor(Math.random() * 8), diffCount: 6,
      seed: 'endless-' + Date.now(), round: 1, timeLeft: 90 });
  };
  $('btn-rush').onclick = function () {
    Sound.unlock(); Sound.click();
    startGame({ mode: 'rush', sceneIdx: Math.floor(Math.random() * 8), levelIdx: 4,
      diffCount: 10, seed: 'rush-' + Date.now() });
  };
  $('btn-versus').onclick = function () {
    Sound.unlock(); Sound.click();
    startGame({ mode: 'versus', sceneIdx: Math.floor(Math.random() * 8), levelIdx: 3,
      diffCount: 8, seed: 'versus-' + Date.now() });
  };
  $('btn-achievements').onclick = function () { Sound.click(); renderAchievements(); showScreen('achievements'); };
  $('btn-gallery').onclick = function () { Sound.click(); renderGallery(); showScreen('gallery'); };
  $('btn-stats').onclick = function () { Sound.click(); renderStats(); showScreen('stats'); };
  $('btn-help').onclick = function () { Sound.click(); renderHelp(); showScreen('help'); };
  $('btn-settings').onclick = function () { Sound.click(); renderSettings(); showScreen('settings'); };
  $('btn-lang').onclick = function () {
    save.settings.lang = lang() === 'zh' ? 'en' : 'zh'; persist();
    applyI18n(); drawPreview(); Sound.click();
  };
  $('canvas-left').addEventListener('click', onBoardClick('left'));
  $('canvas-right').addEventListener('click', onBoardClick('right'));
  $('overlay-left').addEventListener('click', onBoardClick('left'));
  $('overlay-right').addEventListener('click', onBoardClick('right'));
  $('holder-left').addEventListener('mousemove', magnifierMove('left'));
  $('holder-right').addEventListener('mousemove', magnifierMove('right'));
  $('holder-left').addEventListener('mouseleave', function () { $('magnifier-lens').classList.add('hidden'); });
  $('holder-right').addEventListener('mouseleave', function () { $('magnifier-lens').classList.add('hidden'); });
  $('btn-hint').onclick = useHint;
  $('btn-magnifier').onclick = function () { toggleMagnifier(); };
  $('btn-pause').onclick = function () { setPaused(true); };
  $('btn-resume').onclick = function () { setPaused(false); };
  $('btn-restart').onclick = function () {
    $('overlay-pause').classList.add('hidden');
    startGame(G.cfg);
  };
  $('btn-pause-quit').onclick = function () {
    $('overlay-pause').classList.add('hidden'); G = null;
    renderMap(); showScreen('map');
  };
  $('btn-quit').onclick = function () {
    Sound.click(); G = null; $('magnifier-lens').classList.add('hidden');
    renderMap(); showScreen('map');
  };
  $('btn-sound').onclick = function () {
    save.settings.sound = !save.settings.sound; persist();
    Sound.setEnabled(save.settings.sound);
    $('btn-sound').textContent = save.settings.sound ? '🔊' : '🔇';
    if (save.settings.sound && save.settings.music) Sound.startMusic();
  };
  $('btn-settle-map').onclick = function () {
    $('overlay-settle').classList.add('hidden'); G = null; renderMap(); showScreen('map');
  };
  $('btn-settle-replay').onclick = function () {
    $('overlay-settle').classList.add('hidden'); startGame(G.cfg);
  };
  $('btn-settle-next').onclick = function () {
    $('overlay-settle').classList.add('hidden');
    if (G.mode === 'endless') {
      startGame({ mode: 'endless', sceneIdx: Math.floor(Math.random() * 8), diffCount: 6,
        seed: 'endless-' + Date.now(), round: 1, timeLeft: 90 });
      return;
    }
    var si = G.cfg.sceneIdx, lv = G.cfg.levelIdx + 1;
    if (lv > 5) { si++; lv = 0; }
    if (si > 7) { renderMap(); showScreen('map'); return; }
    startGame({ mode: 'campaign', sceneIdx: si, levelIdx: lv,
      diffCount: LEVEL_DIFFS[lv], seed: 'campaign-' + si + '-' + lv });
  };
  $('set-sound').onchange = function () {
    save.settings.sound = this.checked; persist(); Sound.setEnabled(this.checked);
    if (this.checked && save.settings.music) Sound.startMusic();
  };
  $('set-music').onchange = function () {
    save.settings.music = this.checked; persist();
    if (this.checked) { Sound.unlock(); Sound.startMusic(); } else Sound.stopMusic();
  };
  $('set-radius').onchange = function () { save.settings.radius = parseFloat(this.value); persist(); };
  $('set-colorblind').onchange = function () { save.settings.colorblind = this.checked; persist(); };
  $('set-lang').onchange = function () {
    save.settings.lang = this.value; persist(); applyI18n(); renderSettings(); drawPreview();
  };
  $('set-difficulty').onchange = function () { save.settings.difficulty = this.value; persist(); };
  $('btn-reset').onclick = function () {
    if (window.confirm(lang() === 'zh' ? '确定要清除全部进度吗？' : 'Reset ALL progress?')) {
      save = defaultSave(); persist(); applyI18n(); renderSettings(); drawPreview();
      toast(lang() === 'zh' ? '进度已清除' : 'Progress reset');
    }
  };
  document.addEventListener('keydown', function (evt) {
    if (!G || !$('screen-game').classList.contains('active')) return;
    if (evt.key === 'Escape') setPaused(!G.paused);
    else if (evt.key === 'h' || evt.key === 'H') useHint();
    else if (evt.key === 'm' || evt.key === 'M') toggleMagnifier();
  });
  document.addEventListener('pointerdown', function () {
    Sound.unlock();
    if (save.settings.music && save.settings.sound) Sound.startMusic();
  }, { once: true });
}

/* ---------- deterministic screenshot states (?shot=1..4) ---------- */
function applyShot(n) {
  shotMode = n;
  var freeze = document.createElement('style');
  freeze.textContent = '*{animation:none!important;transition:none!important}';
  document.head.appendChild(freeze);
  if (n === 1) {
    startGame({ mode: 'campaign', sceneIdx: 0, levelIdx: 3, diffCount: 8, seed: 'shot-main' });
    for (var i = 0; i < 4; i++) {
      G.found[G.level.diffs[i].id] = true; G.foundAt[G.level.diffs[i].id] = performance.now() - 900;
    }
    G.foundCount = 4; G.combo = 4; G.bestCombo = 4; G.score = 1870; G.clicks = 5; G.mistakes = 1;
    G.elapsed = 83; G.timeLeft = G.timeLimit - 83; G.hints = 1; G.hintsUsed = 2;
    /* tier-2 hint glow on a still-hidden difference + fresh find feedback */
    G.hintDiff = G.level.diffs[5]; G.hintTier = 2; G.hintTargetId = G.level.diffs[5].id;
    G.hintUntil = performance.now() + 600000;
    var last = G.level.diffs[3];
    G.ripples.push({ x: last.rx, y: last.ry, at: performance.now() - 120, color: '#2ee6a8' });
    G.popups.push({ x: last.rx, y: last.ry, side: 'right', at: performance.now() - 150,
      text: '+320 🔥×4', color: '#ffe9a8' });
    updateHud();
  } else if (n === 2) {
    /* rich map: plausible mid-journey progress, in-memory only */
    save.stars = {};
    var pattern = [3, 3, 2, 3, 2, 1, 3, 2, 3, 1, 2, 1, 2, 3, 1, 2, 1, 0, 2, 1, 2, 1, 0, 0,
      2, 1, 1, 0, 0, 0, 1, 2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0];
    pattern.forEach(function (s, i) { if (s) save.stars[Math.floor(i / 6) + '-' + (i % 6)] = s; });
    renderMap(); showScreen('map');
  } else if (n === 3) {
    startGame({ mode: 'campaign', sceneIdx: 3, levelIdx: 2, diffCount: 6, seed: 'shot-settle' });
    G.level.diffs.forEach(function (d) { G.found[d.id] = true; G.foundAt[d.id] = performance.now() - 900; });
    G.foundCount = 6; G.combo = 6; G.bestCombo = 6; G.score = 2100; G.clicks = 6;
    G.elapsed = 64; G.timeLeft = G.timeLimit - 64;
    updateHud();
    finishGame(true);
    $('overlay-settle').classList.remove('hidden');
    if (!$('settle-unlocks').innerHTML)
      $('settle-unlocks').innerHTML = '🏮 New scene pack unlocked: ⛵ Harbor at Dusk<br>⭐ Three Stars · 🔥 Combo ×5';
  } else if (n === 4) {
    save.settings.difficulty = 'hard';
    startGame({ mode: 'versus', sceneIdx: 7, levelIdx: 5, diffCount: 12, seed: 'shot-versus', difficulty: 'hard' });
    for (var a = 0; a < 4; a++) {
      G.foundP1[G.level.diffs[a].id] = true; G.found[G.level.diffs[a].id] = true;
      G.foundAt[G.level.diffs[a].id] = performance.now() - 900;
    }
    for (var b = 4; b < 7; b++) {
      G.foundP2[G.level.diffs[b].id] = true; G.found[G.level.diffs[b].id] = true;
      G.foundAt[G.level.diffs[b].id] = performance.now() - 900;
    }
    G.foundCount = 7; G.combo = 4; G.bestCombo = 5; G.score = 1980; G.clicks = 9; G.mistakes = 1;
    G.elapsed = 97; G.hints = 1;
    G.hintDiff = G.level.diffs[8]; G.hintUntil = performance.now() + 600000;
    updateHud();
    toggleMagnifier(true);
    $('toast').classList.add('hidden');
    /* park the lens over a busy corner of the right board for the screenshot */
    setTimeout(function () {
      var rect = $('canvas-right').getBoundingClientRect();
      var cx = rect.left + rect.width * 0.30, cy = rect.top + rect.height * 0.34;
      magnifierMove('right')({ clientX: cx, clientY: cy });
    }, 60);
  }
}

/* ---------- boot ---------- */
function boot() {
  Sound.setEnabled(save.settings.sound);
  $('btn-sound').textContent = save.settings.sound ? '🔊' : '🔇';
  applyI18n();
  wire();
  drawPreview();
  requestAnimationFrame(frameLoop);
  var params = new URLSearchParams(window.location.search);
  var shot = parseInt(params.get('shot') || '0', 10);
  if (shot >= 1 && shot <= 4) applyShot(shot);
  /* deterministic self-test hook: same seed -> same differences */
  window.TwinLanterns = {
    generateLevel: generateLevel, SCENES: SCENES, DIFF_TYPES: DIFF_TYPES,
    getGame: function () { return G; }, getSave: function () { return save; },
    startGame: startGame, version: '2.0.0'
  };
}
document.addEventListener('DOMContentLoaded', boot);
