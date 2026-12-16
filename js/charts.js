/* KeyFlow Lightweight Pure SVG Charts & Interactive Keyboard Heatmap */
(function (global) {
  'use strict';
  global.KeyFlow = global.KeyFlow || {};

  function renderRunChart(container, timeline) {
    if (!container) return;
    if (!timeline || timeline.length < 2) {
      container.innerHTML = '<div class="chart-empty">Type a few more seconds to see your speed curve.</div>';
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
        errDots += `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(d.wpm).toFixed(1)}" r="4" class="chart-err-dot"><title>${d.sec}s: ${d.wpm} WPM (${d.errors} err)</title></circle>`;
      }
    });

    const xLabels = [0, Math.floor((timeline.length - 1) / 2), timeline.length - 1]
      .filter((v, idx, arr) => arr.indexOf(v) === idx)
      .map((i) => `<text x="${xAt(i).toFixed(1)}" y="${h - 6}" text-anchor="middle" class="chart-axis-text">${timeline[i].sec}s</text>`)
      .join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" class="kf-svg-chart" preserveAspectRatio="none">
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
      container.innerHTML = '<div class="chart-empty">Complete at least 2 runs to unlock your WPM growth trend.</div>';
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
      <svg viewBox="0 0 ${w} ${h}" class="kf-svg-chart">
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
      cells.push(`<div class="streak-cell lvl-${level}" title="${key}: ${runs} runs, ${words} words"></div>`);
    }
    container.innerHTML = `<div class="streak-grid">${cells.join('')}</div>`;
  }

  // Render QWERTY keyboard either in Finger-Guide mode or Heatmap mode
  function renderKeyboard(container, mode, keyStats, nextChar) {
    if (!container) return;
    const rows = global.KeyFlow.data.KEYBOARD_ROWS;
    const normNext = (nextChar || '').toLowerCase();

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
          title = `${label}: ${avgMs}ms avg • ${acc}% acc (${st.hits} hits)`;
          if (acc < 88 || avgMs > 200) extraClass += ' heat-weak';
          else if (acc >= 96 && avgMs <= 135) extraClass += ' heat-fast';
          else extraClass += ' heat-mid';
        }

        return `<div class="${extraClass}" data-key="${item.k}" title="${title}"><span>${label}</span>${sub}</div>`;
      }).join('');
      return `<div class="kb-row">${keysHtml}</div>`;
    }).join('');

    container.innerHTML = `<div class="kb-wrap kb-mode-${mode}">${html}</div>`;
  }

  // Pure Canvas 1200x630 Shareable PNG Result Card (Zero Dependencies!)
  function downloadResultCardPNG(info) {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 1200, 630);
    bg.addColorStop(0, '#0c0f17');
    bg.addColorStop(1, '#192030');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 630);

    // Subtle border frame
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 1152, 582);

    // Brand badge
    const logoGrad = ctx.createLinearGradient(64, 56, 134, 126);
    logoGrad.addColorStop(0, '#f59e0b');
    logoGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = logoGrad;
    ctx.fillRect(64, 56, 70, 70);
    ctx.fillStyle = '#0c0f17';
    ctx.font = '900 32px Consolas, monospace';
    ctx.fillText('KF', 79, 102);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '800 38px -apple-system, Segoe UI, sans-serif';
    ctx.fillText('KeyFlow', 152, 98);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 20px -apple-system, Segoe UI, sans-serif';
    ctx.fillText(`${String(info.mode || 'FLOW').toUpperCase()} MODE  •  ${info.rankBadge || ''} ${info.rankName || ''}`, 152, 126);

    // Hero WPM
    ctx.fillStyle = '#f59e0b';
    ctx.font = '900 148px Consolas, monospace';
    ctx.fillText(String(info.wpm), 64, 315);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 26px -apple-system, Segoe UI, sans-serif';
    ctx.fillText('NET WPM', 70, 355);

    // Secondary stat boxes
    const stats = [
      { lbl: 'ACCURACY', val: `${info.acc}%`, color: '#34d399' },
      { lbl: 'RAW WPM', val: String(info.rawWpm), color: '#e2e8f0' },
      { lbl: 'CONSISTENCY', val: `${info.consistency}%`, color: '#38bdf8' },
      { lbl: 'KDPH', val: String(info.kdph), color: '#a78bfa' }
    ];
    stats.forEach((st, i) => {
      const bx = 64 + i * 274;
      const by = 400;
      ctx.fillStyle = 'rgba(20, 25, 38, 0.9)';
      ctx.fillRect(bx, by, 252, 118);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, 252, 118);
      ctx.fillStyle = st.color;
      ctx.font = '800 44px Consolas, monospace';
      ctx.fillText(st.val, bx + 20, by + 64);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 16px -apple-system, Segoe UI, sans-serif';
      ctx.fillText(st.lbl, bx + 20, by + 96);
    });

    // Footer URL
    ctx.fillStyle = '#64748b';
    ctx.font = '600 20px Consolas, monospace';
    ctx.fillText('https://peterkuo.github.io/typingTestEng/   •   100% Free & Offline-First', 64, 574);

    const a = document.createElement('a');
    a.download = `keyflow-${info.wpm}wpm-${info.acc}acc.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  global.KeyFlow.charts = {
    renderRunChart,
    renderTrendChart,
    renderStreakCalendar,
    renderKeyboard,
    downloadResultCardPNG
  };
})(window);
