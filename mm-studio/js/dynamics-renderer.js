/* ==========================================================================
   Math Modelling Visual Studio — Pure SVG Plot Renderers for Dynamical Systems
   Zero external chart dependencies (100% offline / file:// safe):
   1. renderCobwebSVG()       — Cobweb diagram + y=x + y=f(x) + equilibria dots
   2. renderOrbitSVG()        — Time-series orbit plot (1D or multi-series 2D/SIR)
   3. renderBifurcationSVG()  — Logistic map bifurcation diagram
   4. renderPhaseLineSVG()    — 1D f(x) curve + Horizontal Phase Line with flow arrows
   5. renderNumericalODESVG() — Exact vs Euler vs Heun vs RK4 trajectory overlay
   6. renderPhasePlaneSVG()   — 2D Direction Field + Nullclines + RK4 Trajectories + Equilibria
   7. renderPoincareSVG()     — Trace-Determinant (τ, Δ) 6-type stability plane
   ========================================================================== */

(function (global) {
  'use strict';

  const SVG_COLOR_MAP = {
    'var(--cyan)': 'var(--svg-cyan)',
    'var(--emerald)': 'var(--svg-emerald)',
    'var(--amber)': 'var(--svg-amber)',
    'var(--rose)': 'var(--svg-rose)',
    'var(--text-primary)': 'var(--svg-text)',
    'var(--text-secondary)': 'var(--svg-text-sec)',
    'var(--text-muted)': 'var(--svg-text-muted)',
    'var(--border)': 'var(--svg-grid)',
    'var(--bg-surface)': 'var(--svg-node-bg)'
  };
  function sc(c) { return SVG_COLOR_MAP[c] || c; }

  const UNI_SUB_MAP = {
    '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9',
    '₊':'+','₋':'-','ₐ':'a','ₑ':'e','ₒ':'o','ₓ':'x','ₕ':'h','ₖ':'k','ₗ':'l','ₘ':'m',
    'ₙ':'n','ₚ':'p','ₛ':'s','ₜ':'t','ᵢ':'i','ⱼ':'j'
  };
  function fmtSvgSub(str, dy = 2.6) {
    return esc(str).replace(/([₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₒₓₕₖₗₘₙₚₛₜᵢⱼ]+)/g, (run) => {
      const ascii = [...run].map(ch => UNI_SUB_MAP[ch] || ch).join('');
      return `<tspan dy="${dy}" font-size="0.72em">${ascii}</tspan><tspan dy="${-dy}">&#8203;</tspan>`;
    });
  }

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function fmtShort(v) {
    if (!Number.isFinite(v)) return '';
    if (Math.abs(v) < 1e-9) return '0';
    if (Math.abs(v) >= 1000) return v.toFixed(0);
    if (Math.abs(v) >= 10) return Number(v.toFixed(1)).toString();
    return Number(v.toFixed(2)).toString();
  }

  function makeMapper(xMin, xMax, yMin, yMax, pad, W, H) {
    const dx = Math.max(1e-9, xMax - xMin);
    const dy = Math.max(1e-9, yMax - yMin);
    return {
      sx: x => pad.l + ((x - xMin) / dx) * (W - pad.l - pad.r),
      sy: y => H - pad.b - ((y - yMin) / dy) * (H - pad.t - pad.b),
      invX: px => xMin + ((px - pad.l) / (W - pad.l - pad.r)) * dx,
      invY: py => yMin + ((H - pad.b - py) / (H - pad.t - pad.b)) * dy
    };
  }

  function calcLeftPad(yMin, yMax, minPad = 52) {
    const ticks = 4;
    let maxLen = 1;
    for (let i = 0; i <= ticks; i++) {
      const yv = yMin + (i / ticks) * (yMax - yMin);
      maxLen = Math.max(maxLen, fmtShort(yv).length);
    }
    return Math.max(minPad, Math.round(maxLen * 6.8 + 28));
  }

  function boxesOverlap(a, b, pad = 2) {
    return a.x1 < b.x2 + pad && a.x2 > b.x1 - pad && a.y1 < b.y2 + pad && a.y2 > b.y1 - pad;
  }

  function drawAxesGrid(xMin, xMax, yMin, yMax, map, pad, W, H, xLabel, yLabel) {
    let s = '';
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const xv = xMin + (i / ticks) * (xMax - xMin);
      const px = map.sx(xv);
      s += `<line x1="${px.toFixed(1)}" y1="${pad.t}" x2="${px.toFixed(1)}" y2="${H - pad.b}" stroke="var(--svg-grid)" stroke-width="0.7" stroke-dasharray="3,3" />`;
      s += `<text x="${px.toFixed(1)}" y="${H - pad.b + 15}" text-anchor="middle" font-size="10" fill="var(--svg-text-muted)" font-family="var(--font-mono)">${fmtShort(xv)}</text>`;

      const yv = yMin + (i / ticks) * (yMax - yMin);
      const py = map.sy(yv);
      s += `<line x1="${pad.l}" y1="${py.toFixed(1)}" x2="${W - pad.r}" y2="${py.toFixed(1)}" stroke="var(--svg-grid)" stroke-width="0.7" stroke-dasharray="3,3" />`;
      s += `<text x="${pad.l - 6}" y="${(py + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="var(--svg-text-muted)" font-family="var(--font-mono)">${fmtShort(yv)}</text>`;
    }
    // Zero axes if inside range
    if (xMin <= 0 && xMax >= 0) {
      const zx = map.sx(0);
      s += `<line x1="${zx.toFixed(1)}" y1="${pad.t}" x2="${zx.toFixed(1)}" y2="${H - pad.b}" stroke="var(--svg-text-muted)" stroke-width="1.2" />`;
    }
    if (yMin <= 0 && yMax >= 0) {
      const zy = map.sy(0);
      s += `<line x1="${pad.l}" y1="${zy.toFixed(1)}" x2="${W - pad.r}" y2="${zy.toFixed(1)}" stroke="var(--svg-text-muted)" stroke-width="1.2" />`;
    }
    // Border frame
    s += `<rect x="${pad.l}" y="${pad.t}" width="${W - pad.l - pad.r}" height="${H - pad.t - pad.b}" fill="none" stroke="var(--svg-grid)" stroke-width="1" />`;
    if (xLabel) s += `<text x="${(pad.l + W - pad.r) / 2}" y="${H - 5}" text-anchor="middle" font-size="10.8" font-weight="700" fill="var(--svg-text-sec)">${fmtSvgSub(xLabel)}</text>`;
    if (yLabel) s += `<text x="11" y="${(pad.t + H - pad.b) / 2}" text-anchor="middle" font-size="10.8" font-weight="700" fill="var(--svg-text-sec)" transform="rotate(-90 11 ${(pad.t + H - pad.b) / 2})">${fmtSvgSub(yLabel)}</text>`;
    return s;
  }

  /* 1. COBWEB DIAGRAM SVG */
  function renderCobwebSVG(sim, opts = {}) {
    const W = opts.width || 480, H = opts.height || 310;
    const maxStep = opts.maxStep !== undefined ? opts.maxStep : sim.cobweb.length;

    let xMin = sim.xMin !== undefined ? sim.xMin : Math.min(0, ...sim.orbit);
    let xMax = sim.xMax !== undefined ? sim.xMax : Math.max(1, ...sim.orbit);
    if (sim.equilibrium !== undefined && sim.equilibrium !== null && Number.isFinite(sim.equilibrium)) {
      const span = Math.max(1, Math.abs(sim.a0 - sim.equilibrium) * 1.4);
      xMin = Math.min(xMin, sim.equilibrium - span * 0.2);
      xMax = Math.max(xMax, sim.equilibrium + span * 0.4, sim.a0 * 1.15);
    }
    if (Math.abs(xMax - xMin) < 1e-4) { xMin -= 1; xMax += 1; }
    const yMin = xMin, yMax = xMax;
    const pad = { l: calcLeftPad(yMin, yMax, 52), r: 18, t: 18, b: 36 };
    const map = makeMapper(xMin, xMax, yMin, yMax, pad, W, H);
    const clipId = 'cbclip' + Math.floor(Math.random() * 1e6);

    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs><clipPath id="${clipId}"><rect x="${pad.l}" y="${pad.t}" width="${W - pad.l - pad.r}" height="${H - pad.t - pad.b}" /></clipPath></defs>`;
    svg += drawAxesGrid(xMin, xMax, yMin, yMax, map, pad, W, H, 'aₙ', 'aₙ₊₁');

    let body = '';
    // Diagonal y = x
    body += `<line x1="${map.sx(xMin).toFixed(1)}" y1="${map.sy(xMin).toFixed(1)}" x2="${map.sx(xMax).toFixed(1)}" y2="${map.sy(xMax).toFixed(1)}" stroke="var(--svg-text-muted)" stroke-width="1.4" stroke-dasharray="5,4" />`;

    // Curve y = f(x)
    if (sim.curve && sim.curve.length > 1) {
      const d = sim.curve.map((p, i) => `${i === 0 ? 'M' : 'L'} ${map.sx(p.x).toFixed(1)} ${map.sy(p.y).toFixed(1)}`).join(' ');
      body += `<path d="${d}" fill="none" stroke="var(--svg-cyan)" stroke-width="2.4" />`;
    } else if (sim.r !== undefined && sim.b !== undefined) {
      const y1 = sim.r * xMin + sim.b, y2 = sim.r * xMax + sim.b;
      body += `<line x1="${map.sx(xMin).toFixed(1)}" y1="${map.sy(y1).toFixed(1)}" x2="${map.sx(xMax).toFixed(1)}" y2="${map.sy(y2).toFixed(1)}" stroke="var(--svg-cyan)" stroke-width="2.4" />`;
    }

    // Cobweb segments up to maxStep
    const segs = (sim.cobweb || []).slice(0, maxStep);
    segs.forEach((sg, idx) => {
      const isLast = idx === segs.length - 1;
      body += `<line x1="${map.sx(sg.x1).toFixed(1)}" y1="${map.sy(sg.y1).toFixed(1)}" x2="${map.sx(sg.x2).toFixed(1)}" y2="${map.sy(sg.y2).toFixed(1)}" stroke="${isLast ? 'var(--svg-amber)' : 'var(--svg-rose)'}" stroke-width="${isLast ? 2.4 : 1.5}" stroke-opacity="${isLast ? 1 : 0.8}" />`;
    });

    // Equilibria markers
    const eqList = sim.equilibria || (sim.equilibrium !== null && sim.equilibrium !== undefined
      ? [{ x: sim.equilibrium, tone: sim.stabilityTone }] : []);
    for (const eq of eqList) {
      const cx = map.sx(eq.x), cy = map.sy(eq.x);
      const isStable = eq.tone === 'ok';
      body += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5.5" fill="${isStable ? 'var(--svg-emerald)' : 'var(--svg-node-bg)'}" stroke="${isStable ? 'var(--svg-emerald)' : 'var(--svg-rose)'}" stroke-width="2.2" />`;
    }

    // Start dot a_0
    body += `<circle cx="${map.sx(sim.a0).toFixed(1)}" cy="${map.sy(0).toFixed(1)}" r="4.5" fill="var(--svg-amber)" />`;

    svg += `<g clip-path="url(#${clipId})">${body}</g></svg>`;
    return svg;
  }

  /* 2. TIME-SERIES ORBIT SVG (1D or multi-series) */
  function renderOrbitSVG(seriesList, opts = {}) {
    // seriesList: [{ name, color, points: [{t, v}] }]
    const W = opts.width || 480, H = opts.height || 240;
    const allT = [], allV = [];
    seriesList.forEach(sr => sr.points.forEach(p => {
      if (Number.isFinite(p.t) && Number.isFinite(p.v)) { allT.push(p.t); allV.push(p.v); }
    }));
    if (allT.length === 0) return '<div class="text-muted text-sm">Không có dữ liệu chuỗi thời gian.</div>';

    const tMin = Math.min(...allT), tMax = Math.max(tMin + 1, ...allT);
    let vMin = Math.min(0, ...allV), vMax = Math.max(...allV);
    if (Math.abs(vMax - vMin) < 1e-4) { vMin -= 1; vMax += 1; }
    else { vMax += (vMax - vMin) * 0.08; }

    const padL = calcLeftPad(vMin, vMax, 52);
    // Compute wrapped legend rows so legend items NEVER clip off the right edge
    const legendItems = [];
    let lx = padL + 4, lyRow = 0;
    seriesList.forEach(sr => {
      const estW = Math.max(46, sr.name.length * 6.1 + 22);
      if (lx > padL + 4 && lx + estW > W - 12) {
        lx = padL + 4;
        lyRow++;
      }
      legendItems.push({ sr, x: lx, row: lyRow });
      lx += estW + 10;
    });
    const legendRows = lyRow + 1;
    const pad = { l: padL, r: 18, t: 10 + legendRows * 16, b: 34 };
    const map = makeMapper(tMin, tMax, vMin, vMax, pad, W, H);

    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
    svg += drawAxesGrid(tMin, tMax, vMin, vMax, map, pad, W, H, opts.xLabel || 'Bước n', opts.yLabel || 'Giá trị');

    // Horizontal reference lines (equilibria)
    (opts.refLines || []).forEach(rl => {
      if (rl.y >= vMin && rl.y <= vMax) {
        const py = map.sy(rl.y);
        const rc = sc(rl.color || 'var(--svg-emerald)');
        svg += `<line x1="${pad.l}" y1="${py.toFixed(1)}" x2="${W - pad.r}" y2="${py.toFixed(1)}" stroke="${rc}" stroke-width="1.3" stroke-dasharray="5,4" />`;
        const rlTextY = (py - 12 < pad.t) ? (py + 12) : (py - 4);
        svg += `<text x="${W - pad.r - 4}" y="${rlTextY.toFixed(1)}" text-anchor="end" font-size="10" font-weight="700" fill="${rc}">${fmtSvgSub(rl.label || '', 2.3)}</text>`;
      }
    });

    // Plot each series
    seriesList.forEach(sr => {
      const pts = sr.points.filter(p => Number.isFinite(p.v));
      if (pts.length === 0) return;
      const col = sc(sr.color);
      const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${map.sx(p.t).toFixed(1)} ${map.sy(p.v).toFixed(1)}`).join(' ');
      svg += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" ${sr.dashed ? 'stroke-dasharray="5,3"' : ''} />`;
      if (pts.length <= 36) {
        pts.forEach(p => {
          svg += `<circle cx="${map.sx(p.t).toFixed(1)}" cy="${map.sy(p.v).toFixed(1)}" r="2.8" fill="${col}" />`;
        });
      }
    });

    // Auto-wrapped Legend
    legendItems.forEach(it => {
      const y = 6 + it.row * 16;
      svg += `<rect x="${it.x.toFixed(1)}" y="${y}" width="9" height="9" rx="2" fill="${sc(it.sr.color)}" />`;
      svg += `<text x="${(it.x + 13).toFixed(1)}" y="${y + 8.5}" font-size="9.8" font-weight="700" fill="var(--svg-text)">${fmtSvgSub(it.sr.name, 2.3)}</text>`;
    });

    svg += '</svg>';
    return svg;
  }

  /* 3. BIFURCATION DIAGRAM SVG */
  function renderBifurcationSVG(bif, currentR = null, opts = {}) {
    const W = opts.width || 480, H = opts.height || 208;
    const pad = { l: calcLeftPad(0, 1.45, 56), r: 22, t: 28, b: 34 };
    const map = makeMapper(bif.rMin, bif.rMax, 0, 1.45, pad, W, H);
    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
    svg += drawAxesGrid(bif.rMin, bif.rMax, 0, 1.45, map, pad, W, H, 'Tham số r (uₙ₊₁ = uₙ + r·uₙ(1 − uₙ))', 'u*');
    // Key bifurcation markers r = 2 (2-cycle), r = 2.449 (4-cycle), r = 2.57 (chaos)
    // Placed cleanly ABOVE the plot frame with staggered anchor alignment so they NEVER overlap!
    const markers = [
      { rb: 2.0,   lbl: 'r=2',    anchor: 'middle', dx: 0,  dy: -6 },
      { rb: 2.449, lbl: 'r≈2.45', anchor: 'end',    dx: -2, dy: -6 },
      { rb: 2.57,  lbl: 'Chaos',  anchor: 'start',  dx: 2,  dy: -6 }
    ];
    markers.forEach(mk => {
      if (mk.rb >= bif.rMin && mk.rb <= bif.rMax) {
        const px = map.sx(mk.rb);
        svg += `<line x1="${px.toFixed(1)}" y1="${pad.t}" x2="${px.toFixed(1)}" y2="${H - pad.b}" stroke="var(--svg-amber)" stroke-width="1" stroke-dasharray="3,3" stroke-opacity="0.7" />`;
        svg += `<line x1="${px.toFixed(1)}" y1="${pad.t - 3}" x2="${px.toFixed(1)}" y2="${pad.t}" stroke="var(--svg-amber)" stroke-width="1.2" />`;
        svg += `<text x="${(px + mk.dx).toFixed(1)}" y="${pad.t + mk.dy}" text-anchor="${mk.anchor}" font-size="9.5" font-weight="700" fill="var(--svg-amber)">${mk.lbl}</text>`;
      }
    });
    if (currentR !== null && currentR >= bif.rMin && currentR <= bif.rMax) {
      const cx = map.sx(currentR);
      svg += `<line x1="${cx.toFixed(1)}" y1="${pad.t}" x2="${cx.toFixed(1)}" y2="${H - pad.b}" stroke="var(--svg-rose)" stroke-width="1.8" />`;
    }
    for (const pt of bif.points) {
      svg += `<circle cx="${map.sx(pt.r).toFixed(1)}" cy="${map.sy(pt.u).toFixed(1)}" r="1.2" fill="var(--svg-cyan)" fill-opacity="0.82" />`;
    }
    svg += '</svg>';
    return svg;
  }

  /* 4. 1D PHASE LINE + f(x) PLOT SVG */
  function renderPhaseLineSVG(odeRes, opts = {}) {
    const W = opts.width || 520, H = opts.height || 302;
    const ys = odeRes.curve.map(p => p.y);
    let yMin = Math.min(-1, ...ys), yMax = Math.max(1, ...ys);
    const ySpan = Math.max(1e-4, yMax - yMin);
    yMin -= ySpan * 0.08; yMax += ySpan * 0.08;
    const pad = { l: calcLeftPad(yMin, yMax, 60), r: 22, t: 18, b: 90 };
    const map = makeMapper(odeRes.xMin, odeRes.xMax, yMin, yMax, pad, W, H);
    const uid = 'pl' + Math.floor(Math.random() * 1e6);

    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="pl-r-${uid}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--svg-emerald)" /></marker>
        <marker id="pl-l-${uid}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--svg-rose)" /></marker>
      </defs>`;
    svg += drawAxesGrid(odeRes.xMin, odeRes.xMax, yMin, yMax, map, pad, W, H, '', 'f(x) = dx/dt');

    // f(x) curve
    if (odeRes.curve.length > 1) {
      const d = odeRes.curve.map((p, i) => `${i === 0 ? 'M' : 'L'} ${map.sx(p.x).toFixed(1)} ${map.sy(p.y).toFixed(1)}`).join(' ');
      svg += `<path d="${d}" fill="none" stroke="var(--svg-cyan)" stroke-width="2.4" />`;
    }

    // Zero points on f(x)
    const yZero = map.sy(0);
    const phaseY = H - 40;
    svg += `<text x="${pad.l}" y="${phaseY - 16}" font-size="11" font-weight="800" fill="var(--svg-amber)">Đường pha (Phase Line) — Chiều biến thiên của x(t):</text>`;
    svg += `<line x1="${pad.l}" y1="${phaseY}" x2="${W - pad.r}" y2="${phaseY}" stroke="var(--svg-text-sec)" stroke-width="2.2" />`;

    const placedLabels = [];
    // Flow arrows on each interval
    for (const iv of odeRes.intervals) {
      const px1 = map.sx(iv.from), px2 = map.sx(iv.to);
      if (px2 - px1 < 22) continue;
      const midX = (px1 + px2) / 2;
      const half = Math.min(20, (px2 - px1) * 0.28);
      if (iv.dir > 0) {
        svg += `<line x1="${(midX - half).toFixed(1)}" y1="${phaseY}" x2="${(midX + half).toFixed(1)}" y2="${phaseY}" stroke="var(--svg-emerald)" stroke-width="2.6" marker-end="url(#pl-r-${uid})" />`;
        const lblW = 54;
        if (px2 - px1 >= 44) {
          svg += `<text x="${midX.toFixed(1)}" y="${phaseY + 17}" text-anchor="middle" font-size="9.6" font-weight="700" fill="var(--svg-emerald)">f &gt; 0 (↑)</text>`;
          placedLabels.push({ x1: midX - lblW / 2, x2: midX + lblW / 2, y1: phaseY + 8, y2: phaseY + 20 });
        }
      } else if (iv.dir < 0) {
        svg += `<line x1="${(midX + half).toFixed(1)}" y1="${phaseY}" x2="${(midX - half).toFixed(1)}" y2="${phaseY}" stroke="var(--svg-rose)" stroke-width="2.6" marker-end="url(#pl-l-${uid})" />`;
        const lblW = 54;
        if (px2 - px1 >= 44) {
          svg += `<text x="${midX.toFixed(1)}" y="${phaseY + 17}" text-anchor="middle" font-size="9.6" font-weight="700" fill="var(--svg-rose)">f &lt; 0 (↓)</text>`;
          placedLabels.push({ x1: midX - lblW / 2, x2: midX + lblW / 2, y1: phaseY + 8, y2: phaseY + 20 });
        }
      }
    }

    // Equilibria dots on BOTH f(x)=0 and Phase Line with anti-overlap staggering
    for (const eq of odeRes.equilibria) {
      const px = map.sx(eq.x);
      svg += `<line x1="${px.toFixed(1)}" y1="${yZero.toFixed(1)}" x2="${px.toFixed(1)}" y2="${phaseY}" stroke="var(--svg-grid)" stroke-width="1" stroke-dasharray="3,3" />`;
      const fill = eq.kind === 'stable' ? 'var(--svg-emerald)' : (eq.kind === 'unstable' ? 'var(--svg-node-bg)' : 'var(--svg-amber)');
      const stroke = eq.kind === 'stable' ? 'var(--svg-emerald)' : (eq.kind === 'unstable' ? 'var(--svg-rose)' : 'var(--svg-amber)');
      svg += `<circle cx="${px.toFixed(1)}" cy="${yZero.toFixed(1)}" r="5" fill="${fill}" stroke="${stroke}" stroke-width="2.2" />`;
      svg += `<circle cx="${px.toFixed(1)}" cy="${phaseY}" r="6" fill="${fill}" stroke="${stroke}" stroke-width="2.4" />`;

      const lbl = `x*=${fmtShort(eq.x)}`;
      const lw = Math.max(36, lbl.length * 6.4);
      const clampedX = Math.max(pad.l + lw / 2, Math.min(W - pad.r - lw / 2, px));
      let ly = phaseY + 30;
      const candBox = (y) => ({ x1: clampedX - lw / 2, x2: clampedX + lw / 2, y1: y - 9, y2: y + 2 });
      if (placedLabels.some(b => boxesOverlap(b, candBox(ly), 1))) ly = phaseY + 18;
      if (placedLabels.some(b => boxesOverlap(b, candBox(ly), 1))) ly = phaseY + 36;
      placedLabels.push(candBox(ly));
      svg += `<text x="${clampedX.toFixed(1)}" y="${ly}" text-anchor="middle" font-size="9.6" font-weight="800" font-family="var(--font-mono)" fill="${stroke}">${lbl}</text>`;
    }

    svg += '</svg>';
    return svg;
  }

  /* 5. NUMERICAL ODE COMPARISON SVG (Exact vs Euler vs Heun vs RK4) */
  function renderNumericalODESVG(numRes, opts = {}) {
    const series = [
      { name: 'Tham chiếu (Chính xác)', color: '#94a3b8', dashed: true, points: numRes.fineCurve.map(p => ({ t: p.t, v: p.x })) },
      { name: 'Euler (Bậc 1)', color: '#f43f5e', points: numRes.rows.map(r => ({ t: r.t, v: r.euler })) },
      { name: 'Heun (Bậc 2)', color: '#f59e0b', points: numRes.rows.map(r => ({ t: r.t, v: r.heun })) },
      { name: 'RK4 (Bậc 4)', color: '#10b981', points: numRes.rows.map(r => ({ t: r.t, v: r.rk4 })) }
    ];
    return renderOrbitSVG(series, { width: opts.width || 520, height: opts.height || 260, xLabel: 'Thời gian t', yLabel: 'x(t)' });
  }

  /* 6. 2D PHASE PLANE SVG (Direction Field + Nullclines + RK4 Trajectories + Equilibria) */
  function renderPhasePlaneSVG(res, opts = {}) {
    const W = opts.width || 520, H = opts.height || 360;
    const pad = { l: calcLeftPad(res.yMin, res.yMax, 52), r: 22, t: 24, b: 36 };
    const map = makeMapper(res.xMin, res.xMax, res.yMin, res.yMax, pad, W, H);
    const clipId = 'ppclip' + Math.floor(Math.random() * 1e6);
    const uid = 'pp' + Math.floor(Math.random() * 1e6);

    let svg = `<svg class="mm-svg-clickable" data-pp-xmin="${res.xMin}" data-pp-xmax="${res.xMax}" data-pp-ymin="${res.yMin}" data-pp-ymax="${res.yMax}" data-pp-padl="${pad.l}" data-pp-padr="${pad.r}" data-pp-padt="${pad.t}" data-pp-padb="${pad.b}" data-pp-w="${W}" data-pp-h="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id="${clipId}"><rect x="${pad.l}" y="${pad.t}" width="${W - pad.l - pad.r}" height="${H - pad.t - pad.b}" /></clipPath>
        <marker id="vf-${uid}" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M 0 1 L 7 4 L 0 7 z" fill="var(--svg-text-muted)" fill-opacity="0.82" /></marker>
      </defs>`;
    svg += drawAxesGrid(res.xMin, res.xMax, res.yMin, res.yMax, map, pad, W, H, opts.xLabel || 'x', opts.yLabel || 'y');

    let body = '';
    // Direction field arrows
    const arrowLen = 13;
    for (const v of res.vectors) {
      const px = map.sx(v.x), py = map.sy(v.y);
      // Note SVG y is inverted relative to math y
      const sx1 = px - v.vx * arrowLen * 0.45, sy1 = py + v.vy * arrowLen * 0.45;
      const sx2 = px + v.vx * arrowLen * 0.55, sy2 = py - v.vy * arrowLen * 0.55;
      body += `<line x1="${sx1.toFixed(1)}" y1="${sy1.toFixed(1)}" x2="${sx2.toFixed(1)}" y2="${sy2.toFixed(1)}" stroke="var(--svg-text-muted)" stroke-width="1" stroke-opacity="0.58" marker-end="url(#vf-${uid})" />`;
    }

    // Nullclines (f=0 cyan dashed, g=0 amber dashed)
    for (const sg of res.xNullcline) {
      body += `<line x1="${map.sx(sg.x1).toFixed(1)}" y1="${map.sy(sg.y1).toFixed(1)}" x2="${map.sx(sg.x2).toFixed(1)}" y2="${map.sy(sg.y2).toFixed(1)}" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5,3" />`;
    }
    for (const sg of res.yNullcline) {
      body += `<line x1="${map.sx(sg.x1).toFixed(1)}" y1="${map.sy(sg.y1).toFixed(1)}" x2="${map.sx(sg.x2).toFixed(1)}" y2="${map.sy(sg.y2).toFixed(1)}" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5,3" />`;
    }

    // Trajectories
    const colors = ['#10b981', '#a855f7', '#f43f5e', '#06b6d4', '#eab308'];
    res.trajectories.forEach((tr, idx) => {
      const col = colors[idx % colors.length];
      if (tr.points.length < 2) return;
      const d = tr.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${map.sx(p.x).toFixed(1)} ${map.sy(p.y).toFixed(1)}`).join(' ');
      body += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.1" />`;
      // Start point
      const p0 = tr.points[0];
      body += `<circle cx="${map.sx(p0.x).toFixed(1)}" cy="${map.sy(p0.y).toFixed(1)}" r="4" fill="${col}" stroke="#fff" stroke-width="1" />`;
    });

    // Critical points (with collision-free & right-edge-safe label placement)
    const placedEqBoxes = [];
    const denseLine = res.equilibria.length > 5;
    res.equilibria.forEach((eq, idx) => {
      const px = map.sx(eq.x), py = map.sy(eq.y);
      const isSelected = opts.selectedEqIdx === idx;
      const col = eq.tone === 'ok' ? 'var(--svg-emerald)' : (eq.tone === 'warn' ? 'var(--svg-rose)' : 'var(--svg-amber)');
      const fill = eq.tone === 'ok' ? 'var(--svg-emerald)' : 'var(--svg-node-bg)';
      const fullLbl = `E${idx + 1}(${fmtShort(eq.x)},${fmtShort(eq.y)})`;
      const showLbl = denseLine ? `E${idx + 1}` : fullLbl;
      body += `<g><title>${esc(fullLbl)}</title><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${isSelected ? 8 : 6}" fill="${fill}" stroke="${col}" stroke-width="${isSelected ? 3 : 2.2}" /></g>`;

      const lw = showLbl.length * 6.5 + 4;
      const lh = 13;
      const cands = [
        { x: px + 8, y: py - 7, anchor: 'start' },
        { x: px - 8, y: py - 7, anchor: 'end' },
        { x: px + 8, y: py + 14, anchor: 'start' },
        { x: px,     y: py - 18, anchor: 'middle' },
        { x: px,     y: py - 32, anchor: 'middle' }
      ];
      let chosen = null;
      for (const cd of cands) {
        const bx1 = cd.anchor === 'start' ? cd.x : (cd.anchor === 'end' ? cd.x - lw : cd.x - lw / 2);
        const bx2 = bx1 + lw;
        const by1 = cd.y - lh + 2, by2 = cd.y + 2;
        if (bx1 < pad.l + 2 || bx2 > W - pad.r - 2 || by1 < pad.t + 2 || by2 > H - pad.b - 2) continue;
        const box = { x1: bx1, x2: bx2, y1: by1, y2: by2 };
        if (!placedEqBoxes.some(b => boxesOverlap(b, box, 2))) {
          chosen = { ...cd, box };
          break;
        }
      }
      if (chosen) {
        placedEqBoxes.push(chosen.box);
        body += `<text x="${chosen.x.toFixed(1)}" y="${chosen.y.toFixed(1)}" text-anchor="${chosen.anchor}" font-size="${denseLine ? 9.5 : 10}" font-weight="800" font-family="var(--font-mono)" fill="${col}"><title>${esc(fullLbl)}</title>${esc(showLbl)}</text>`;
      }
    });

    svg += `<g clip-path="url(#${clipId})">${body}</g>`;
    // Top legend (spacing safe down to 420px width)
    const compactLegend = W < 500;
    svg += `<text x="${pad.l}" y="14" font-size="${compactLegend ? 9.5 : 10.2}" font-weight="700" fill="#38bdf8">--- x-nullcline (f=0)</text>`;
    svg += `<text x="${pad.l + (compactLegend ? 114 : 132)}" y="14" font-size="${compactLegend ? 9.5 : 10.2}" font-weight="700" fill="#f59e0b">--- y-nullcline (g=0)</text>`;
    svg += `<text x="${W - pad.r}" y="14" text-anchor="end" font-size="${compactLegend ? 9.2 : 9.8}" fill="var(--svg-text-muted)">${compactLegend ? 'Click để thả quỹ đạo' : 'Click bất kỳ để thả quỹ đạo mới'}</text>`;
    svg += '</svg>';
    return svg;
  }

  /* 7. POINCARE (τ, Δ) STABILITY DIAGRAM SVG */
  function renderPoincareSVG(equilibria, selectedIdx = 0, opts = {}) {
    const W = opts.width || 340, H = opts.height || 208;
    const pad = { l: 28, r: 16, t: 22, b: 24 };
    const maxAbsT = Math.max(4, ...equilibria.map(e => Math.abs(e.trace) * 1.35));
    const maxAbsD = Math.max(4, ...equilibria.map(e => Math.abs(e.det) * 1.35), (maxAbsT * maxAbsT) / 4);
    const tMin = -maxAbsT, tMax = maxAbsT;
    const dMin = -maxAbsD * 0.45, dMax = maxAbsD;
    const map = makeMapper(tMin, tMax, dMin, dMax, pad, W, H);

    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
    // Axes
    const zx = map.sx(0), zy = map.sy(0);
    svg += `<rect x="${pad.l}" y="${pad.t}" width="${W - pad.l - pad.r}" height="${H - pad.t - pad.b}" fill="none" stroke="var(--svg-grid)" stroke-width="1" />`;
    svg += `<line x1="${pad.l}" y1="${zy.toFixed(1)}" x2="${W - pad.r}" y2="${zy.toFixed(1)}" stroke="var(--svg-text-muted)" stroke-width="1.3" />`;
    svg += `<line x1="${zx.toFixed(1)}" y1="${pad.t}" x2="${zx.toFixed(1)}" y2="${H - pad.b}" stroke="var(--svg-text-muted)" stroke-width="1.3" />`;

    // Parabola Δ = τ² / 4
    let pd = '';
    for (let i = 0; i <= 60; i++) {
      const t = tMin + (i / 60) * (tMax - tMin);
      const d = (t * t) / 4;
      if (d > dMax) continue;
      pd += `${pd ? 'L' : 'M'} ${map.sx(t).toFixed(1)} ${map.sy(d).toFixed(1)} `;
    }
    svg += `<path d="${pd}" fill="none" stroke="var(--svg-cyan)" stroke-width="1.8" stroke-dasharray="4,3" />`;

    // Axis titles placed cleanly OUTSIDE/EDGE of regions so ZERO overlap with quadrant text
    svg += `<text x="${zx.toFixed(1)}" y="${pad.t - 6}" text-anchor="middle" font-size="9.8" font-weight="700" fill="var(--svg-text-sec)">Δ = det(J)</text>`;
    svg += `<text x="${W - pad.r - 4}" y="${(zy + 13).toFixed(1)}" text-anchor="end" font-size="9.6" font-weight="700" fill="var(--svg-text-sec)">τ = tr(J)</text>`;

    // Region labels (tracked so equilibrium badges never collide with them!)
    const regionBoxes = [];
    const addRegion = (x, y, text, color, fs = 9.2, anchor = 'middle') => {
      const w = text.length * fs * 0.56;
      const x1 = anchor === 'start' ? x : (anchor === 'end' ? x - w : x - w / 2);
      regionBoxes.push({ x1, x2: x1 + w, y1: y - fs, y2: y + 2 });
      svg += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="${fs}" font-weight="700" fill="${color}">${text}</text>`;
    };
    addRegion((pad.l + zx) / 2, pad.t + 16, 'Xoáy ổn định', 'var(--svg-emerald)', 9.0);
    addRegion((zx + W - pad.r) / 2, pad.t + 16, 'Xoáy KÔĐ', 'var(--svg-rose)', 9.0);
    addRegion(pad.l + 6, zy - 10, 'Nút ÔĐ', 'var(--svg-emerald)', 8.8, 'start');
    addRegion(W - pad.r - 6, zy - 10, 'Nút KÔĐ', 'var(--svg-rose)', 8.8, 'end');
    addRegion(pad.l + 6, H - pad.b - 6, 'Yên ngựa (Δ < 0)', 'var(--svg-rose)', 9.0, 'start');

    // Group nearby equilibria dots (e.g., SIR equilibrium line along Δ = 0)
    const groups = [];
    equilibria.forEach((eq, idx) => {
      const px = map.sx(Math.max(tMin, Math.min(tMax, eq.trace)));
      const py = map.sy(Math.max(dMin, Math.min(dMax, eq.det)));
      const hit = groups.find(g => Math.hypot(g.px - px, g.py - py) < 22);
      if (hit) hit.indices.push(idx);
      else groups.push({ px, py, indices: [idx], eq });
    });

    const placedBoxes = [...regionBoxes];
    groups.forEach(g => {
      const isSel = g.indices.includes(selectedIdx);
      const col = g.eq.tone === 'ok' ? 'var(--svg-emerald)' : (g.eq.tone === 'warn' ? 'var(--svg-rose)' : 'var(--svg-amber)');
      const lbl = g.indices.length > 2
        ? `E${g.indices[0] + 1}–${g.indices[g.indices.length - 1] + 1}`
        : g.indices.map(i => `E${i + 1}`).join(',');
      svg += `<g><title>${esc(lbl)}</title><circle cx="${g.px.toFixed(1)}" cy="${g.py.toFixed(1)}" r="${isSel ? 6.5 : 4.5}" fill="${col}" stroke="#fff" stroke-width="${isSel ? 2 : 1}" /></g>`;
      const lw = lbl.length * 6.0 + 4;
      const cands = [
        { x: g.px + 8,  y: g.py - 5,  anchor: 'start' },
        { x: g.px - 8,  y: g.py - 5,  anchor: 'end' },
        { x: g.px + 8,  y: g.py + 12, anchor: 'start' },
        { x: g.px - 8,  y: g.py + 12, anchor: 'end' },
        { x: g.px,      y: g.py - 12, anchor: 'middle' },
        { x: g.px,      y: g.py - 24, anchor: 'middle' },
        { x: g.px,      y: g.py + 16, anchor: 'middle' },
        { x: g.px,      y: g.py + 28, anchor: 'middle' },
        { x: g.px + 12, y: g.py - 16, anchor: 'start' },
        { x: g.px - 12, y: g.py - 16, anchor: 'end' },
        { x: g.px - 10, y: g.py + 22, anchor: 'end' },
        { x: g.px + 10, y: g.py + 22, anchor: 'start' }
      ];
      let chosen = null;
      for (const cd of cands) {
        const bx1 = cd.anchor === 'start' ? cd.x : (cd.anchor === 'end' ? cd.x - lw : cd.x - lw / 2);
        const box = { x1: bx1, x2: bx1 + lw, y1: cd.y - 10, y2: cd.y + 2 };
        if (bx1 < pad.l + 1 || bx1 + lw > W - pad.r - 1 || box.y1 < pad.t + 1 || box.y2 > H - pad.b - 1) continue;
        if (!placedBoxes.some(b => boxesOverlap(b, box, 2))) {
          chosen = cd;
          placedBoxes.push(box);
          break;
        }
      }
      if (chosen) {
        svg += `<text x="${chosen.x.toFixed(1)}" y="${chosen.y.toFixed(1)}" text-anchor="${chosen.anchor}" font-size="9.0" font-weight="800" fill="${col}">${lbl}</text>`;
      }
    });

    svg += '</svg>';
    return svg;
  }

  global.DynamicsRenderer = {
    renderCobwebSVG,
    renderOrbitSVG,
    renderBifurcationSVG,
    renderPhaseLineSVG,
    renderNumericalODESVG,
    renderPhasePlaneSVG,
    renderPoincareSVG
  };
})(typeof window !== 'undefined' ? window : globalThis);
