/* TypingTest Lightweight Pure SVG Charts & Interactive Keyboard Heatmap */
(function (global) {
  'use strict';
  global.TypingTest = global.TypingTest || {};

  const t = key => global.TypingTest.i18n.t(key);

  function renderRunChart(container, timeline) {
    if (!container) return;
    if (!timeline || timeline.length < 2) {
      container.innerHTML = '<div class="chart-empty">'+t('curve')+'</div>';
      return;
    }

    const w = 640;
    const h = 155;
    const padL = 36;
    const padR = 16;
    const padT = 16;
    const padB = 24;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxWpm = Math.max(40, ...timeline.map((d) => Math.max(d.wpm, d.rawWpm)));
    const yMax = Math.ceil(maxWpm / 20) * 20;

    const xAt = (i) => padL + (i / (timeline.length - 1)) * plotW;
    const yAt = (val) => padT + plotH - (Math.min(yMax, Math.max(0, val)) / yMax) * plotH;

    const rawPoints = timeline.map((d, i) => `${xAt(i).toFixed(1)},${yAt(d.rawWpm).toFixed(1)}`).join(' ');
    const wpmPoints = timeline.map((d, i) => `${xAt(i).toFixed(1)},${yAt(d.wpm).toFixed(1)}`).join(' ');
    const areaPath =
      `M ${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)} ` +
      timeline.map((d, i) => `L ${xAt(i).toFixed(1)},${yAt(d.wpm).toFixed(1)}`).join(' ') +
      ` L ${xAt(timeline.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

    let gridLines = '';
    for (let step = 0; step <= 4; step++) {
      const val = Math.round((yMax / 4) * step);
      const y = yAt(val).toFixed(1);
      gridLines += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" class="chart-grid" />`;
      gridLines += `<text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" class="chart-axis-text">${val}</text>`;
    }

    let errDots = '';
    timeline.forEach((d, i) => {
      if (d.errors > 0) {
        errDots += `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(d.wpm).toFixed(1)}" r="4" class="chart-err-dot"><title>${d.sec}s: ${d.wpm} WPM (${t('errors')} · ${d.errors})</title></circle>`;
      }
    });

    const xLabels = [0, Math.floor((timeline.length - 1) / 2), timeline.length - 1]
      .filter((v, idx, arr) => arr.indexOf(v) === idx)
      .map((i) => `<text x="${xAt(i).toFixed(1)}" y="${h - 6}" text-anchor="middle" class="chart-axis-text">${timeline[i].sec}s</text>`)
      .join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" class="typing-svg-chart" preserveAspectRatio="none">
        <defs>
          <linearGradient id="kfWpmGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.32" />
            <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${gridLines}
        <path d="${areaPath}" fill="url(#kfWpmGrad)" />
        <polyline points="${rawPoints}" fill="none" class="chart-line-raw" />
        <polyline points="${wpmPoints}" fill="none" class="chart-line-wpm" />
        ${errDots}
        ${xLabels}
      </svg>
    `;
  }

  function renderTrendChart(container, history) {
    if (!container) return;
    const recent = (history || []).slice(-30);
    if (recent.length < 2) {
      container.innerHTML = '<div class="chart-empty">'+t('trend')+'</div>';
      return;
    }

    const w = 600;
    const h = 140;
    const padL = 34;
    const padR = 14;
    const padT = 14;
    const padB = 20;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxWpm = Math.max(40, ...recent.map((r) => r.wpm));
    const yMax = Math.ceil(maxWpm / 20) * 20;
    const xAt = (i) => padL + (i / (recent.length - 1)) * plotW;
    const yAt = (val) => padT + plotH - (val / yMax) * plotH;

    const pts = recent.map((r, i) => `${xAt(i).toFixed(1)},${yAt(r.wpm).toFixed(1)}`).join(' ');
    const dots = recent.map((r, i) =>
      `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(r.wpm).toFixed(1)}" r="3.5" class="chart-trend-dot"><title>${r.wpm} WPM • ${r.acc}% (${r.mode})</title></circle>`
    ).join('');

    let grid = '';
    for (let s = 0; s <= 3; s++) {
      const val = Math.round((yMax / 3) * s);
      const y = yAt(val).toFixed(1);
      grid += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" class="chart-grid" />`;
      grid += `<text x="${padL - 6}" y="${Number(y) + 4}" text-anchor="end" class="chart-axis-text">${val}</text>`;
    }

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" class="typing-svg-chart">
        ${grid}
        <polyline points="${pts}" fill="none" class="chart-line-wpm" />
        ${dots}
      </svg>
    `;
  }

  function renderStreakCalendar(container, dailyActivity) {
    if (!container) return;
    const cells = [];
    const d = new Date();
    for (let i = 29; i >= 0; i--) {
      const dt = new Date(d);
      dt.setDate(d.getDate() - i);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      const info = dailyActivity[key];
      const runs = info ? info.runs : 0;
      const words = info ? info.words : 0;
      let level = 0;
      if (runs >= 6) level = 4;
      else if (runs >= 4) level = 3;
      else if (runs >= 2) level = 2;
      else if (runs >= 1) level = 1;
      cells.push(`<div class="streak-cell lvl-${level}" title="${key}: ${t('runs')} ${runs} · ${t('wordsLabel')} ${words}"></div>`);
    }
    container.innerHTML = `<div class="streak-grid">${cells.join('')}</div>`;
  }

  // Render QWERTY keyboard either in Finger-Guide mode or Heatmap mode.
  // In guide mode, reuse existing DOM and toggle .kb-next in O(1) to avoid per-keystroke innerHTML rebuilds.
  function renderKeyboard(container, mode, keyStats, nextChar) {
    if (!container) return;
    const normNext = (nextChar || '').toLowerCase();

    if (mode === 'guide' && container._kbMode === 'guide' && container._kbMap) {
      const prevEl = container._kbActiveEl;
      const nextEl = container._kbMap.get(normNext) || null;
      if (prevEl !== nextEl) {
        if (prevEl) prevEl.classList.remove('kb-next');
        if (nextEl) nextEl.classList.add('kb-next');
        container._kbActiveEl = nextEl;
      }
      return;
    }

    const rows = global.TypingTest.data.KEYBOARD_ROWS;
    const html = rows.map((row) => {
      const keysHtml = row.map((item) => {
        const isNext = mode === 'guide' && normNext === item.k;
        const label = item.label || item.k.toUpperCase();
        let extraClass = `kb-key finger-${item.f}`;
        if (item.wide) extraClass += ' kb-wide';
        if (item.home) extraClass += ' kb-home';
        if (isNext) extraClass += ' kb-next';

        let sub = '';
        let title = label;
        if (mode === 'heatmap' && keyStats && keyStats[item.k] && keyStats[item.k].hits >= 2) {
          const st = keyStats[item.k];
          const avgMs = Math.round(st.totalMs / st.hits);
          const acc = Math.round((1 - st.errors / st.hits) * 100);
          sub = `<span class="kb-sub">${avgMs}ms</span>`;
          title = `${label}: ${avgMs}ms • ${t('accuracy')} ${acc}% (×${st.hits})`;
          if (acc < 88 || avgMs > 200) extraClass += ' heat-weak';
          else if (acc >= 96 && avgMs <= 135) extraClass += ' heat-fast';
          else extraClass += ' heat-mid';
        }

        return `<div class="${extraClass}" data-key="${item.k}" title="${title}"><span>${label}</span>${sub}</div>`;
      }).join('');
      return `<div class="kb-row">${keysHtml}</div>`;
    }).join('');

    container.innerHTML = `<div class="kb-wrap kb-mode-${mode}">${html}</div>`;
    container._kbMode = mode;
    if (mode === 'guide') {
      const map = new Map();
      let activeEl = null;
      container.querySelectorAll('.kb-key[data-key]').forEach((el) => {
        const k = el.getAttribute('data-key');
        map.set(k, el);
        if (k === normNext) activeEl = el;
      });
      container._kbMap = map;
      container._kbActiveEl = activeEl;
    } else {
      container._kbMap = null;
      container._kbActiveEl = null;
    }
  }

  // Pure Canvas 1200x630 Shareable PNG Result Card (Zero Dependencies, Theme-Aware!)
  function downloadResultCardPNG(info) {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cs = getComputedStyle(document.documentElement);
    const cv = (name, fallback) => (cs.getPropertyValue(name) || '').trim() || fallback;
    const colBg = cv('--bg', '#0c0f17');
    const colCard = cv('--bg-card', '#192030');
    const colElev = cv('--bg-elev', '#141926');
    const colText = cv('--text', '#e2e8f0');
    const colMuted = cv('--text-muted', '#94a3b8');
    const colAccent = cv('--accent-ink', cv('--accent', '#f59e0b'));
    const colGood = cv('--good', '#34d399');
    const colAccent2 = cv('--accent-2', '#38bdf8');
    const colBorder = cv('--border', 'rgba(148, 163, 184, 0.25)');

    // Background gradient following active theme
    const bg = ctx.createLinearGradient(0, 0, 1200, 630);
    bg.addColorStop(0, colBg);
    bg.addColorStop(1, colCard);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 630);

    // Subtle border frame
    ctx.strokeStyle = colAccent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 1152, 582);
    ctx.globalAlpha = 1;

    const icon = document.querySelector('#brandHome img');
    if (icon && icon.complete && icon.naturalWidth) ctx.drawImage(icon, 64, 56, 70, 70);
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = colText;
    ctx.font = '800 38px "Segoe UI", sans-serif';
    ctx.fillText(document.title, 152, 98, 970);
    ctx.fillStyle = colMuted;
    ctx.font = '600 20px -apple-system, Segoe UI, sans-serif';
    ctx.fillText(`${info.mode}  •  ${info.rankName || ''}`, 152, 126);

    // Hero WPM
    ctx.fillStyle = colAccent;
    ctx.font = '900 148px Consolas, monospace';
    ctx.fillText(String(info.wpm), 64, 315);
    ctx.fillStyle = colMuted;
    ctx.font = '700 26px -apple-system, Segoe UI, sans-serif';
    ctx.fillText('NET WPM', 70, 355);

    // Secondary stat boxes
    const stats = [
      { lbl: t('accuracy'), val: `${info.acc}%`, color: colGood },
      { lbl: t('rawWpm'), val: String(info.rawWpm), color: colText },
      { lbl: t('consistency'), val: `${info.consistency}%`, color: colAccent2 },
      { lbl: 'KDPH', val: String(info.kdph), color: colAccent }
    ];
    stats.forEach((st, i) => {
      const bx = 64 + i * 274;
      const by = 400;
      ctx.fillStyle = colElev;
      ctx.fillRect(bx, by, 252, 118);
      ctx.strokeStyle = colBorder;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, 252, 118);
      ctx.fillStyle = st.color;
      ctx.font = '800 44px Consolas, monospace';
      ctx.fillText(st.val, bx + 20, by + 64);
      ctx.fillStyle = colMuted;
      ctx.font = '700 16px -apple-system, Segoe UI, sans-serif';
      ctx.fillText(st.lbl, bx + 20, by + 96, 212);
    });

    // Footer URL
    ctx.fillStyle = colMuted;
    ctx.font = '600 20px Consolas, monospace';
    ctx.fillText('https://peterkuo.github.io/typing-test-en/   •   100% Free & Offline-First', 64, 574);

    const a = document.createElement('a');
    a.download = `english-typing-test-${info.wpm}wpm-${info.acc}acc.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  global.TypingTest.charts = {
    renderRunChart,
    renderTrendChart,
    renderStreakCalendar,
    renderKeyboard,
    downloadResultCardPNG
  };
})(window);
