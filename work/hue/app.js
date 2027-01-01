/* Hue Studio — a small gradient tool.
   State lives in one array of stops plus an angle; everything else re-renders from it. */

(function () {
  'use strict';

  var STORAGE_KEY = 'hue-studio.palettes.v1';

  var state = {
    angle: 120,
    stops: [
      { color: '#ff4d1c', pos: 0 },
      { color: '#ffc94d', pos: 50 },
      { color: '#0fb89b', pos: 100 }
    ]
  };

  var els = {
    canvas: document.getElementById('canvas'),
    cssOut: document.getElementById('cssOut'),
    angle: document.getElementById('angle'),
    angleValue: document.getElementById('angleValue'),
    angleLabel: document.getElementById('angleLabel'),
    stopLabel: document.getElementById('stopLabel'),
    stops: document.getElementById('stops'),
    presets: document.getElementById('presets'),
    saved: document.getElementById('saved'),
    savedEmpty: document.getElementById('savedEmpty'),
    savedCount: document.getElementById('savedCount'),
    addStop: document.getElementById('addStop'),
    shuffleBtn: document.getElementById('shuffleBtn'),
    saveBtn: document.getElementById('saveBtn'),
    copyBtn: document.getElementById('copyBtn'),
    toast: document.getElementById('toast')
  };

  var PRESETS = [
    { angle: 120, stops: ['#ff4d1c', '#ffc94d', '#0fb89b'] },
    { angle: 160, stops: ['#0f172a', '#1e3a8a', '#38bdf8'] },
    { angle: 45, stops: ['#fde68a', '#fb7185', '#a78bfa'] },
    { angle: 200, stops: ['#052e2b', '#0fb89b', '#d9f99d'] },
    { angle: 90, stops: ['#111827', '#4b5563', '#f9fafb'] },
    { angle: 135, stops: ['#ffedd5', '#fdba74', '#ea580c', '#7c2d12'] }
  ];

  var toastTimer;
  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove('is-visible'); }, 1900);
  }

  /* ---------- gradient string ---------- */
  function gradientCss() {
    var parts = state.stops
      .slice()
      .sort(function (a, b) { return a.pos - b.pos; })
      .map(function (s) { return s.color + ' ' + s.pos + '%'; });
    return 'linear-gradient(' + state.angle + 'deg, ' + parts.join(', ') + ')';
  }

  function cssRule() {
    return 'background: ' + gradientCss() + ';';
  }

  /* ---------- render ---------- */
  function renderGradient() {
    var css = gradientCss();
    els.canvas.style.background = css;
    els.cssOut.textContent = cssRule();
    els.angleValue.textContent = state.angle + '°';
    els.angleLabel.textContent = state.angle + '°';
    els.stopLabel.textContent = state.stops.length + (state.stops.length === 1 ? ' stop' : ' stops');
    els.angle.value = state.angle;
  }

  function renderStops() {
    els.stops.innerHTML = '';

    state.stops.forEach(function (stop, index) {
      var li = document.createElement('li');
      li.className = 'stop';

      var color = document.createElement('input');
      color.type = 'color';
      color.value = stop.color;
      color.setAttribute('aria-label', 'Colour ' + (index + 1));
      color.addEventListener('input', function () {
        state.stops[index].color = color.value;
        hex.textContent = color.value.toUpperCase();
        renderGradient();
      });

      var hex = document.createElement('span');
      hex.className = 'hex';
      hex.textContent = stop.color.toUpperCase();

      var posWrap = document.createElement('label');
      posWrap.className = 'pos-wrap';
      var pos = document.createElement('input');
      pos.type = 'number';
      pos.min = '0';
      pos.max = '100';
      pos.value = stop.pos;
      pos.setAttribute('aria-label', 'Position of colour ' + (index + 1) + ' in percent');
      pos.addEventListener('input', function () {
        var v = Math.max(0, Math.min(100, parseInt(pos.value, 10) || 0));
        state.stops[index].pos = v;
        renderGradient();
      });
      pos.addEventListener('blur', function () { pos.value = state.stops[index].pos; });
      var pct = document.createElement('span');
      pct.textContent = '%';
      posWrap.append(pos, pct);

      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'remove';
      remove.textContent = '×';
      remove.setAttribute('aria-label', 'Remove colour ' + (index + 1));
      remove.disabled = state.stops.length <= 2;
      remove.addEventListener('click', function () {
        state.stops.splice(index, 1);
        renderStops();
        renderGradient();
      });

      li.append(color, hex, posWrap, remove);
      els.stops.appendChild(li);
    });

    els.addStop.disabled = state.stops.length >= 6;
    els.addStop.style.opacity = els.addStop.disabled ? 0.4 : 1;
  }

  /* ---------- saved palettes ---------- */
  function loadSaved() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      return [];
    }
  }

  function persist(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
    catch (err) { toast('This browser blocked local storage.'); }
  }

  function renderSaved() {
    var list = loadSaved();
    els.saved.innerHTML = '';
    els.savedCount.textContent = list.length;
    els.savedEmpty.hidden = list.length > 0;

    list.forEach(function (item, index) {
      var li = document.createElement('li');
      li.className = 'saved-item';

      var swatch = document.createElement('span');
      swatch.className = 'saved-swatch';
      swatch.style.background = 'linear-gradient(' + item.angle + 'deg, ' +
        item.stops.map(function (s) { return s.color + ' ' + s.pos + '%'; }).join(', ') + ')';

      var meta = document.createElement('div');
      meta.className = 'saved-meta';
      var title = document.createElement('strong');
      title.textContent = item.stops.length + ' colours · ' + item.angle + '°';
      var sub = document.createElement('span');
      sub.textContent = item.stops.map(function (s) { return s.color; }).join(' ');
      meta.append(title, sub);

      var actions = document.createElement('div');
      actions.className = 'saved-actions';

      var use = document.createElement('button');
      use.type = 'button';
      use.textContent = 'Use';
      use.addEventListener('click', function () {
        state.angle = item.angle;
        state.stops = item.stops.map(function (s) { return { color: s.color, pos: s.pos }; });
        renderStops();
        renderGradient();
        toast('Palette loaded');
      });

      var del = document.createElement('button');
      del.type = 'button';
      del.textContent = 'Delete';
      del.addEventListener('click', function () {
        var next = loadSaved();
        next.splice(index, 1);
        persist(next);
        renderSaved();
        toast('Deleted');
      });

      actions.append(use, del);
      li.append(swatch, meta, actions);
      els.saved.appendChild(li);
    });
  }

  /* ---------- presets ---------- */
  function renderPresets() {
    PRESETS.forEach(function (preset, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'preset';
      b.setAttribute('aria-label', 'Preset ' + (i + 1));
      b.style.background = 'linear-gradient(' + preset.angle + 'deg, ' +
        preset.stops.map(function (c, idx) {
          return c + ' ' + Math.round((idx / (preset.stops.length - 1)) * 100) + '%';
        }).join(', ') + ')';
      b.addEventListener('click', function () {
        state.angle = preset.angle;
        state.stops = preset.stops.map(function (c, idx) {
          return { color: c, pos: Math.round((idx / (preset.stops.length - 1)) * 100) };
        });
        renderStops();
        renderGradient();
      });
      els.presets.appendChild(b);
    });
  }

  /* ---------- actions ---------- */
  function randomHex() {
    return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
  }

  function shuffle() {
    var count = state.stops.length;
    state.angle = Math.floor(Math.random() * 361);
    state.stops = state.stops.map(function (s, i) {
      return {
        color: randomHex(),
        pos: i === 0 ? 0 : i === count - 1 ? 100 : Math.round((i / (count - 1)) * 100)
      };
    });
    renderStops();
    renderGradient();
  }

  function copyCss() {
    var text = cssRule();
    function done() { toast('CSS copied'); }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { toast('Copy failed, select the CSS instead'); });
    } else {
      toast('Copy is not available here, select the CSS instead');
    }
  }

  /* ---------- events ---------- */
  els.angle.addEventListener('input', function () {
    state.angle = parseInt(els.angle.value, 10);
    renderGradient();
  });

  document.querySelectorAll('[data-angle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.angle = parseInt(btn.getAttribute('data-angle'), 10);
      renderGradient();
    });
  });

  els.addStop.addEventListener('click', function () {
    if (state.stops.length >= 6) return;
    var last = state.stops[state.stops.length - 1];
    state.stops.push({ color: randomHex(), pos: Math.max(0, Math.min(100, last.pos - 10)) });
    renderStops();
    renderGradient();
  });

  els.shuffleBtn.addEventListener('click', shuffle);
  els.copyBtn.addEventListener('click', copyCss);

  els.saveBtn.addEventListener('click', function () {
    var list = loadSaved();
    list.unshift({ angle: state.angle, stops: state.stops.map(function (s) { return { color: s.color, pos: s.pos }; }) });
    persist(list.slice(0, 12));
    renderSaved();
    toast('Palette saved');
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (e.code === 'Space') { e.preventDefault(); shuffle(); }
    if (e.key === 'c' || e.key === 'C') { copyCss(); }
  });

  /* ---------- start ---------- */
  renderPresets();
  renderStops();
  renderGradient();
  renderSaved();
})();
