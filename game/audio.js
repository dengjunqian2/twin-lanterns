/* Twin Lanterns — WebAudio synthesized sound (no audio files) */
'use strict';
var Sound = (function () {
  var ctx = null, master = null, enabled = true, musicOn = false, musicTimer = null, step = 0;
  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function tone(freq, dur, type, vol, delay, slideTo) {
    if (!enabled || !ensure()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol || 0.25, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(dur, vol, delay, freq) {
    if (!enabled || !ensure()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 900; f.Q.value = 0.8;
    var g = ctx.createGain(); g.gain.value = vol || 0.15;
    src.connect(f); f.connect(g); g.connect(master); src.start(t0);
  }
  var PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5];
  return {
    setEnabled: function (v) { enabled = !!v; if (!enabled) this.stopMusic(); },
    isEnabled: function () { return enabled; },
    unlock: function () { if (enabled) ensure(); },
    click: function () { tone(660, 0.07, 'triangle', 0.16); },
    found: function (combo) {
      var base = PENTA[Math.min(combo || 0, PENTA.length - 1)];
      tone(base, 0.22, 'sine', 0.3); tone(base * 1.5, 0.3, 'sine', 0.2, 0.06);
      tone(base * 2, 0.36, 'triangle', 0.14, 0.12); noise(0.12, 0.05, 0, 3200);
    },
    wrong: function () { tone(196, 0.28, 'sawtooth', 0.14, 0, 130); tone(98, 0.3, 'square', 0.08, 0.02); },
    hint: function () { tone(1567, 0.18, 'sine', 0.18); tone(2093, 0.3, 'sine', 0.14, 0.1); },
    tick: function () { tone(1200, 0.05, 'square', 0.07); },
    star: function (i) { tone(PENTA[3 + i] || 1046, 0.4, 'triangle', 0.28); noise(0.2, 0.05, 0, 4200); },
    win: function () {
      var seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      for (var i = 0; i < seq.length; i++) tone(seq[i], 0.42, 'triangle', 0.26, i * 0.13);
      noise(0.5, 0.06, 0.2, 5000);
    },
    lose: function () { tone(392, 0.4, 'triangle', 0.22); tone(329.6, 0.45, 'triangle', 0.22, 0.22); tone(261.6, 0.7, 'triangle', 0.24, 0.46); },
    unlockJingle: function () { tone(783.99, 0.25, 'sine', 0.24); tone(1046.5, 0.4, 'sine', 0.24, 0.12); },
    startMusic: function () {
      if (!enabled || musicOn) return; musicOn = true;
      var melody = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];
      var self = this;
      function playStep() {
        if (!musicOn) return;
        var idx = melody[step % melody.length];
        tone(PENTA[idx] / 2, 0.9, 'triangle', 0.07);
        if (step % 4 === 0) tone(130.81, 1.6, 'sine', 0.06);
        if (step % 8 === 4) tone(98, 1.6, 'sine', 0.05);
        step++;
        musicTimer = setTimeout(playStep, 620);
      }
      playStep();
    },
    stopMusic: function () { musicOn = false; if (musicTimer) clearTimeout(musicTimer); musicTimer = null; }
  };
})();
