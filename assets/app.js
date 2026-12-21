/* Epochalypse ($2038). Vanilla JS, no tracking, no storage, never touches any clock. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (id) { return document.getElementById(id); };

  /* ── Sound (off unless the visitor turns it on) ── */
  var audio = null, soundOn = false;
  var soundBtn = $('sound');
  if (soundBtn && (window.AudioContext || window.webkitAudioContext)) {
    soundBtn.hidden = false;
    soundBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      soundBtn.setAttribute('aria-pressed', String(soundOn));
      soundBtn.textContent = soundOn ? 'Sound on' : 'Sound off';
      if (soundOn && !audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (soundOn) beep(880, 0.06);
    });
  }
  function beep(freq, dur) {
    if (!soundOn || !audio) return;
    var o = audio.createOscillator(), g = audio.createGain();
    o.type = 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.04, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g); g.connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur + 0.02);
  }

  /* ── Boot loader: < 2 s, skippable, skipped entirely for reduced motion ── */
  var loader = $('loader');
  function endLoader() {
    if (!loader || loader.classList.contains('hidden')) return;
    loader.classList.add('gone');
    setTimeout(function () { loader.classList.add('hidden'); }, reduce.matches ? 0 : 320);
    document.removeEventListener('keydown', endLoader);
  }
  if (loader) {
    if (reduce.matches) {
      loader.classList.add('hidden');
    } else {
      var lines = [
        'EPOCH-BIOS v2.0.38  (c) 1970-2038',
        'Memory test .......... 640K OK',
        'time_t width ......... 32 bits',
        'Max signed value ..... 2147483647',
        'Detecting 2038 ....... yes',
        'Booting story...'
      ];
      var out = $('loader-text'), i = 0;
      var skip = $('loader-skip');
      skip.tabIndex = 0;
      loader.removeAttribute('aria-hidden');
      skip.addEventListener('click', endLoader);
      loader.addEventListener('click', endLoader);
      document.addEventListener('keydown', endLoader);
      var tick = setInterval(function () {
        if (i >= lines.length) { clearInterval(tick); return; }
        out.textContent += (i ? '\n' : '') + lines[i++];
      }, 190);
      setTimeout(endLoader, 1500);
    }
  }

  /* ── 01 Countdown. Date.UTC + plain arithmetic, no bitwise ops. ── */
  var TARGET_MS = Date.UTC(2038, 0, 19, 3, 14, 7); // 2038-01-19T03:14:07Z
  // Test hook: ?now=2038-01-19T03:14:06Z shifts the page's notion of "now" (display only).
  var offset = 0;
  var q = /[?&]now=([^&]+)/.exec(location.search);
  if (q) { var t = Date.parse(decodeURIComponent(q[1])); if (!isNaN(t)) offset = t - Date.now(); }
  var el = { d: $('cd-d'), h: $('cd-h'), m: $('cd-m'), s: $('cd-s'), status: $('cd-status'), screen: $('screen') };
  function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
  var cdTimer = null;
  function renderCountdown() {
    var left = TARGET_MS - (Date.now() + offset);
    if (left <= 0) {
      el.d.textContent = '0'; el.h.textContent = '00'; el.m.textContent = '00'; el.s.textContent = '00';
      el.screen.classList.add('done');
      el.status.textContent = 'Zero. 2038-01-19 03:14:07 UTC has passed. A signed 32-bit clock cannot count past it.';
      if (cdTimer) { clearTimeout(cdTimer); cdTimer = null; }
      return false;
    }
    var total = Math.floor(left / 1000);
    var days = Math.floor(total / 86400);
    var hours = Math.floor((total - days * 86400) / 3600);
    var mins = Math.floor((total - days * 86400 - hours * 3600) / 60);
    var secs = total - days * 86400 - hours * 3600 - mins * 60;
    el.d.textContent = String(days);
    el.h.textContent = pad(hours, 2);
    el.m.textContent = pad(mins, 2);
    el.s.textContent = pad(secs, 2);
    el.status.textContent = '> Until signed 32-bit time runs out.';
    return true;
  }
  function loop() {
    if (!renderCountdown()) return;
    var ms = (Date.now() + offset) % 1000;
    cdTimer = setTimeout(loop, 1000 - ms + 5);
  }
  loop();

  /* ── 03 Simulator. Wrap is modelled explicitly; nothing touches a real clock. ── */
  var MAX = 2147483647, MIN = -2147483648, START = 2147483644;
  var sim = $('sim'), bitsEl = $('sim-bits'), valEl = $('sim-val'), dateEl = $('sim-date'), statusEl = $('sim-status');
  var value = START, cells = [];
  function bitsOf(v) {
    var u = v < 0 ? v + 4294967296 : v; // two's-complement view, via plain arithmetic
    var s = u.toString(2);
    while (s.length < 32) s = '0' + s;
    return s;
  }
  function fmt(v) { return new Date(v * 1000).toISOString().replace('T', ' ').replace('.000Z', ''); }
  if (bitsEl) {
    for (var b = 0; b < 32; b++) {
      var c = document.createElement('span');
      c.className = 'bit' + (b === 0 ? ' sign' : '');
      bitsEl.appendChild(c); cells.push(c);
    }
  }
  function drawSim(animate) {
    var s = bitsOf(value);
    for (var k = 0; k < 32; k++) {
      var on = s.charAt(k) === '1';
      var cell = cells[k];
      if (animate && cell.textContent !== s.charAt(k) && !reduce.matches) {
        cell.classList.remove('flip'); void cell.offsetWidth; cell.classList.add('flip');
      }
      cell.textContent = s.charAt(k);
      cell.classList.toggle('on', on);
    }
    valEl.textContent = String(value);
    dateEl.textContent = fmt(value);
    sim.classList.toggle('wrapped', value < 0);
  }
  function step() {
    var prev = value;
    if (value === MAX) {
      value = MIN;
      statusEl.textContent = 'Wrapped. 2147483647 + 1 became -2147483648: 1901-12-13 20:45:52 UTC.';
      beep(180, 0.35);
    } else {
      value = value + 1;
      var left = MAX - value;
      statusEl.textContent = value < 0
        ? 'Still in 1901. A wrapped clock keeps counting from there.'
        : (left === 0 ? 'At the limit: 2038-01-19 03:14:07 UTC. One more second.' : left + (left === 1 ? ' second' : ' seconds') + ' to the limit.');
      beep(660, 0.05);
    }
    drawSim(prev !== value);
  }
  function reset() {
    value = START;
    statusEl.textContent = 'Reset. Four seconds to the limit.';
    drawSim(true);
  }
  if (sim) {
    $('sim-step').addEventListener('click', step);
    $('sim-reset').addEventListener('click', reset);
    drawSim(false);
  }

  /* ── Chapter index + thread of time ── */
  var nav = document.querySelector('.index');
  var toggle = $('index-toggle'), count = $('index-count');
  var links = Array.prototype.slice.call(document.querySelectorAll('.index-list a'));
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.forEach(function (a) { a.addEventListener('click', function () {
      nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false');
    }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus();
      }
    });
  }
  var sections = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
  function setCurrent(id) {
    links.forEach(function (a, n) {
      var on = a.getAttribute('href') === '#' + id;
      if (on) { a.setAttribute('aria-current', 'true'); if (count) { count.textContent = pad(n + 1, 2); toggle.setAttribute('aria-label', 'Chapters, ' + pad(n + 1, 2) + ' / 05'); } }
      else a.removeAttribute('aria-current');
    });
  }
  var fill = $('thread-fill'), ticking = false;
  function onScroll() {
    ticking = false;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
    if (fill && !reduce.matches) fill.style.setProperty('--p', p.toFixed(4));
    var mid = window.innerHeight * 0.4, cur = sections[0].id;
    sections.forEach(function (s) { if (s.getBoundingClientRect().top <= mid) cur = s.id; });
    setCurrent(cur);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ── One quiet reveal per chapter body (skipped for reduced motion) ── */
  if (!reduce.matches && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('#ch02 .bits-figure, #ch03 .sim, #ch04 .exp');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    Array.prototype.forEach.call(targets, function (t) { t.classList.add('reveal'); io.observe(t); });
  }
})();
