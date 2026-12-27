/* ==========================================================================
   Math Modelling Visual Studio — Interactive SVG Finite Automaton & GTG Renderer
   Renders clean, non-overlapping directed graphs with:
   - Automatic planar crossing-minimization for 4–6 state graphs (untangles X crossings!)
   - Automatic canvas height/width expansion enforcing safe inter-node spacing (>= 110px)
   - Curved opposite edges (A->B and B->A never collide)
   - Start-arrow-safe outer self-loops with readable pill labels
   - Geometric collision-avoidance solver for ALL edge label pills (vs nodes, pills, arrows)
   - Native <title> tooltips showing full equivalence class names on hover
   ========================================================================== */

(function (global) {
  'use strict';

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Helper: strict 2D segment intersection test (ignoring shared endpoints) */
  function segmentsIntersect(a, b, c, d) {
    const eps = 1e-4;
    if ((Math.abs(a.x - c.x) < eps && Math.abs(a.y - c.y) < eps) ||
        (Math.abs(a.x - d.x) < eps && Math.abs(a.y - d.y) < eps) ||
        (Math.abs(b.x - c.x) < eps && Math.abs(b.y - c.y) < eps) ||
        (Math.abs(b.x - d.x) < eps && Math.abs(b.y - d.y) < eps)) {
      return false;
    }
    const ccw = (p1, p2, p3) => (p3.y - p1.y) * (p2.x - p1.x) - (p2.y - p1.y) * (p3.x - p1.x);
    const d1 = ccw(a, b, c), d2 = ccw(a, b, d);
    const d3 = ccw(c, d, a), d4 = ccw(c, d, b);
    return ((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) &&
           ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps));
  }

  /* Helper: generate permutations of small arrays (len <= 5 => at most 120 perms) */
  function getPermutations(arr) {
    if (arr.length <= 1) return [arr];
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const rest = arr.slice(0, i).concat(arr.slice(i + 1));
      for (const p of getPermutations(rest)) {
        out.push([arr[i], ...p]);
      }
    }
    return out;
  }

  /* Assign states to slot coordinates minimizing edge crossings and total edge length */
  function assignBestSlots(states, startState, transitions, slots) {
    const uniqueEdges = [];
    const seenEdge = new Set();
    for (const tr of (transitions || [])) {
      if (tr.from === tr.to) continue;
      const key = tr.from < tr.to ? `${tr.from}\0${tr.to}` : `${tr.to}\0${tr.from}`;
      if (!seenEdge.has(key)) {
        seenEdge.add(key);
        uniqueEdges.push([tr.from, tr.to]);
      }
    }

    const rest = states.filter(s => s !== startState);
    const orderedFirst = states.includes(startState) ? [startState] : [];
    const perms = rest.length <= 5 ? getPermutations(rest) : [rest];

    let bestScore = Infinity;
    let bestMap = null;
    for (const perm of perms) {
      const fullOrder = [...orderedFirst, ...perm];
      const pos = {};
      fullOrder.forEach((s, idx) => { pos[s] = slots[idx]; });

      let crossings = 0;
      let totalLen = 0;
      for (let i = 0; i < uniqueEdges.length; i++) {
        const [u1, v1] = uniqueEdges[i];
        const p1 = pos[u1], p2 = pos[v1];
        if (!p1 || !p2) continue;
        totalLen += Math.hypot(p2.x - p1.x, p2.y - p1.y);
        for (let j = i + 1; j < uniqueEdges.length; j++) {
          const [u2, v2] = uniqueEdges[j];
          const p3 = pos[u2], p4 = pos[v2];
          if (p3 && p4 && segmentsIntersect(p1, p2, p3, p4)) {
            crossings++;
          }
        }
      }
      const score = crossings * 10000 + totalLen;
      if (score < bestScore) {
        bestScore = score;
        bestMap = pos;
      }
    }
    return bestMap;
  }

  function computeLayout(fa, width, height) {
    const states = fa.states || [];
    const n = states.length;
    const pos = {};
    if (n === 0) return pos;

    // Respect explicit normalized or pixel positions if provided for all states
    if (fa.positions && states.every(s => fa.positions[s])) {
      const padX = Math.max(82, width * 0.13);
      const padY = Math.max(66, height * 0.16);
      for (const s of states) {
        const p = fa.positions[s];
        pos[s] = {
          x: p.x <= 1 ? padX + p.x * (width - padX * 2) : p.x,
          y: p.y <= 1 ? padY + p.y * (height - padY * 2) : p.y
        };
      }
      return pos;
    }

    const starts = fa.starts && fa.starts.length ? fa.starts : [fa.start];
    const primaryStart = starts[0] || states[0];

    // 1..3 states: clean horizontal line with generous headroom for upward self-loops
    if (n <= 3) {
      const padX = Math.max(106, width * 0.19);
      const stepX = n === 1 ? 0 : (width - padX * 2) / (n - 1);
      // Put start state first on the left
      const ordered = states.includes(primaryStart)
        ? [primaryStart, ...states.filter(s => s !== primaryStart)]
        : states;
      ordered.forEach((s, i) => {
        pos[s] = { x: n === 1 ? width / 2 : padX + i * stepX, y: height * 0.58 };
      });
      return pos;
    }

    // 4 states: crossing-minimized spacious 2x2 rectangle (Start fixed at Top-Left)
    if (n === 4) {
      const slots = [
        { x: width * 0.24, y: height * 0.28 },
        { x: width * 0.76, y: height * 0.28 },
        { x: width * 0.76, y: height * 0.76 },
        { x: width * 0.24, y: height * 0.76 }
      ];
      return assignBestSlots(states, primaryStart, fa.transitions, slots);
    }

    // 5 or 6 states: crossing-minimized 2-row spacious grid (Start fixed at Top-Left)
    if (n === 5 || n === 6) {
      const slots = n === 5
        ? [
            { x: width * 0.18, y: height * 0.30 },
            { x: width * 0.50, y: height * 0.26 },
            { x: width * 0.82, y: height * 0.30 },
            { x: width * 0.68, y: height * 0.76 },
            { x: width * 0.32, y: height * 0.76 }
          ]
        : [
            { x: width * 0.18, y: height * 0.28 },
            { x: width * 0.50, y: height * 0.28 },
            { x: width * 0.82, y: height * 0.28 },
            { x: width * 0.82, y: height * 0.76 },
            { x: width * 0.50, y: height * 0.76 },
            { x: width * 0.18, y: height * 0.76 }
          ];
      return assignBestSlots(states, primaryStart, fa.transitions, slots);
    }

    // 7..12 states: BFS layering from start states
    const adj = {};
    states.forEach(s => { adj[s] = []; });
    (fa.transitions || []).forEach(tr => {
      if (adj[tr.from] && !adj[tr.from].includes(tr.to)) adj[tr.from].push(tr.to);
    });
    const depth = {};
    const q = [];
    for (const st of starts) {
      if (depth[st] === undefined) { depth[st] = 0; q.push(st); }
    }
    while (q.length) {
      const u = q.shift();
      for (const v of (adj[u] || [])) {
        if (depth[v] === undefined) { depth[v] = depth[u] + 1; q.push(v); }
      }
    }
    let maxD = 0;
    states.forEach(s => {
      if (depth[s] === undefined) depth[s] = maxD + 1;
      if (depth[s] > maxD) maxD = depth[s];
    });

    if (maxD >= 1 && maxD <= 5 && n <= 12) {
      const buckets = {};
      states.forEach(s => {
        const d = depth[s];
        if (!buckets[d]) buckets[d] = [];
        buckets[d].push(s);
      });
      const cols = Object.keys(buckets).map(Number).sort((a, b) => a - b);
      const padX = 96;
      const padY = 66;
      const colStep = cols.length === 1 ? 0 : (width - padX * 2) / (cols.length - 1);
      cols.forEach((d, ci) => {
        const list = buckets[d];
        const rowStep = list.length === 1 ? 0 : (height - padY * 2) / (list.length - 1);
        list.forEach((s, ri) => {
          pos[s] = {
            x: cols.length === 1 ? width / 2 : padX + ci * colStep,
            y: list.length === 1 ? height / 2 : padY + ri * rowStep
          };
        });
      });
      return pos;
    }

    // Fallback: spacious ellipse layout
    const cx = width / 2, cy = height / 2 + 4;
    const rx = width * 0.38, ry = height * 0.36;
    states.forEach((s, i) => {
      const ang = -Math.PI + (2 * Math.PI * i) / n;
      pos[s] = { x: cx + rx * Math.cos(ang), y: cy + ry * Math.sin(ang) };
    });
    return pos;
  }

  /* Guarantee comfortable center-to-center spacing so circles & labels NEVER crowd */
  function computeSpacedLayout(fa, initW, initH, nodeR) {
    let width = initW;
    let height = initH;
    const states = fa.states || [];
    const n = states.length;

    // Enforce sensible baseline height for multi-row graphs regardless of small caller hint
    if (n >= 7) height = Math.max(height, 390);
    else if (n >= 4) height = Math.max(height, 265);
    else height = Math.max(height, 210);

    let pos = computeLayout(fa, width, height);
    if (n <= 1) return { width, height, pos };

    const minSafeY = nodeR * 2 + 78; // e.g., 122px vertical center-to-center for 3-row graphs
    const minSafeX = nodeR * 2 + 86; // e.g., 130px horizontal center-to-center

    let minRowDy = Infinity;
    let minColDx = Infinity;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = pos[states[i]], b = pos[states[j]];
        const dx = Math.abs(a.x - b.x);
        const dy = Math.abs(a.y - b.y);
        if (dx < nodeR * 2.5 && dy > 2) minRowDy = Math.min(minRowDy, dy);
        if (dy < nodeR * 2.5 && dx > 2) minColDx = Math.min(minColDx, dx);
      }
    }

    let resized = false;
    if (minRowDy < minSafeY && Number.isFinite(minRowDy)) {
      const scaleY = Math.min(2.2, minSafeY / Math.max(24, minRowDy));
      height = Math.round(Math.min(540, height * scaleY));
      resized = true;
    }
    if (minColDx < minSafeX && Number.isFinite(minColDx)) {
      const scaleX = Math.min(1.8, minSafeX / Math.max(24, minColDx));
      width = Math.round(Math.min(820, width * scaleX));
      resized = true;
    }
    if (resized) {
      pos = computeLayout(fa, width, height);
    }
    return { width, height, pos };
  }

  function renderFA(fa, opts = {}) {
    if (!fa || !fa.states) return '<div class="text-muted text-sm">Không có dữ liệu automaton.</div>';
    const maxLabelLen = Math.max(...fa.states.map(s => Math.min(10, String(s).length)), 2);
    const nodeR = maxLabelLen >= 7 ? 29 : (maxLabelLen >= 5 ? 25 : 22);

    const initW = opts.width || 640;
    const initH = opts.height || (fa.states.length > 6 ? 400 : 285);
    const { width, height, pos } = computeSpacedLayout(fa, initW, initH, nodeR);

    const activeStates = new Set(opts.activeStates || []);
    const acceptSet = new Set(fa.accept || []);
    const starts = fa.starts && fa.starts.length ? fa.starts : [fa.start];
    const startSet = new Set(starts);
    const firedSet = new Set((opts.firedEdges || []).map(e => `${e.from}\0${e.to}`));
    const highlightState = opts.highlightState || null;
    const uid = opts.uid || ('fa' + Math.floor(Math.random() * 1e6));

    // Group edges by (from, to)
    const edgeMap = new Map();
    for (const tr of (fa.transitions || [])) {
      const k = `${tr.from}\0${tr.to}`;
      if (!edgeMap.has(k)) edgeMap.set(k, []);
      if (!edgeMap.get(k).includes(tr.symbol)) edgeMap.get(k).push(tr.symbol);
    }

    const cxAll = fa.states.reduce((s, st) => s + pos[st].x, 0) / Math.max(1, fa.states.length);
    const cyAll = fa.states.reduce((s, st) => s + pos[st].y, 0) / Math.max(1, fa.states.length);
    const isSingleRow = fa.states.every(st => Math.abs(pos[st].y - cyAll) < 18);

    // Pre-register start arrow exclusion boxes so no label ever sits on a green Start arrow
    const fixedObstacles = [];
    for (const s of starts) {
      const sp = pos[s];
      if (sp) {
        fixedObstacles.push({
          x1: Math.max(2, sp.x - nodeR - 38),
          x2: sp.x - nodeR,
          y1: sp.y - 14,
          y2: sp.y + 14
        });
      }
    }
    const pillRecords = [];
    const pillGap = 5;
    const nodePad = 5;

    const boxOverlapArea = (a, b) => {
      const ox = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1);
      const oy = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1);
      return (ox > 0 && oy > 0) ? ox * oy : 0;
    };
    const pillRect = (cx, cy, w, h, pad = 0) => ({
      x1: cx - w / 2 - pad, x2: cx + w / 2 + pad,
      y1: cy - h / 2 - pad, y2: cy + h / 2 + pad
    });
    const circleHitsRect = (np, rad, r) => {
      const nx = Math.max(r.x1, Math.min(np.x, r.x2));
      const ny = Math.max(r.y1, Math.min(np.y, r.y2));
      return Math.hypot(nx - np.x, ny - np.y) < rad;
    };
    const pillCost = (cx, cy, w, h, anchorX, anchorY) => {
      let cost = 0;
      const box = pillRect(cx, cy, w, h, 0);
      const pbox = pillRect(cx, cy, w, h, pillGap);
      for (const ob of fixedObstacles) {
        const area = boxOverlapArea(pbox, ob);
        if (area > 0) cost += 2000 + area * 8;
      }
      for (const pr of pillRecords) {
        const area = boxOverlapArea(pbox, pillRect(pr.x, pr.y, pr.w, pr.h, 0));
        if (area > 0) cost += 1800 + area * 12;
      }
      for (const st of fa.states) {
        const np = pos[st];
        if (circleHitsRect(np, nodeR + nodePad, box)) {
          const nx = Math.max(box.x1, Math.min(np.x, box.x2));
          const ny = Math.max(box.y1, Math.min(np.y, box.y2));
          const pen = (nodeR + nodePad) - Math.hypot(nx - np.x, ny - np.y);
          cost += 1600 + pen * pen * 6;
        }
      }
      cost += Math.hypot(cx - anchorX, cy - anchorY) * 0.25;
      return cost;
    };
    const pillCollides = (cx, cy, w, h) => {
      const box = pillRect(cx, cy, w, h, 0);
      const pbox = pillRect(cx, cy, w, h, pillGap);
      for (const ob of fixedObstacles) {
        if (boxOverlapArea(pbox, ob) > 0) return true;
      }
      for (const pr of pillRecords) {
        if (boxOverlapArea(pbox, pillRect(pr.x, pr.y, pr.w, pr.h, 0)) > 0) return true;
      }
      for (const st of fa.states) {
        if (circleHitsRect(pos[st], nodeR + nodePad, box)) return true;
      }
      return false;
    };
    const clampPill = (cx, cy, w, h) => ({
      x: Math.max(w / 2 + 6, Math.min(width - w / 2 - 6, cx)),
      y: Math.max(h / 2 + 5, Math.min(height - h / 2 - 5, cy))
    });
    const pickBestPill = (candidates, anchorX, anchorY, w, h) => {
      let best = null, bestCost = Infinity;
      for (const raw of candidates) {
        const c = clampPill(raw.x, raw.y, w, h);
        if (!pillCollides(c.x, c.y, w, h)) return c;
        const sc = pillCost(c.x, c.y, w, h, anchorX, anchorY);
        if (sc < bestCost) { bestCost = sc; best = c; }
      }
      // Radial spiral fallback around anchor before accepting any overlap
      for (const rad of [14, 24, 34, 46, 58, 72]) {
        for (let ai = 0; ai < 16; ai++) {
          const a = (ai / 16) * Math.PI * 2;
          const c = clampPill(anchorX + Math.cos(a) * rad, anchorY + Math.sin(a) * rad, w, h);
          if (!pillCollides(c.x, c.y, w, h)) return c;
          const sc = pillCost(c.x, c.y, w, h, anchorX, anchorY);
          if (sc < bestCost) { bestCost = sc; best = c; }
        }
      }
      return best || clampPill(anchorX, anchorY, w, h);
    };

    let edgesSvg = '';
    for (const [k, syms] of edgeMap.entries()) {
      const [from, to] = k.split('\0');
      const p1 = pos[from], p2 = pos[to];
      if (!p1 || !p2) continue;
      const fullLabel = syms.join(', ');
      const dispLabel = fullLabel.length > 30 ? fullLabel.slice(0, 29) + '…' : fullLabel;
      const isFired = firedSet.has(k);
      const stroke = isFired ? 'var(--svg-cyan)' : 'var(--svg-text-sec)';
      const strokeW = isFired ? 2.6 : 1.65;
      const marker = isFired ? `url(#arr-active-${uid})` : `url(#arr-${uid})`;
      const pillH = 20;
      const pillW = Math.max(24, Math.min(238, dispLabel.length * 7.4 + 14));

      if (from === to) {
        let ang;
        if (isSingleRow) {
          ang = -Math.PI / 2;
        } else {
          ang = Math.atan2(p1.y - cyAll, p1.x - cxAll);
          if (Math.hypot(p1.x - cxAll, p1.y - cyAll) < 25) ang = -Math.PI / 2;
          if (startSet.has(from) && Math.cos(ang) < -0.45) {
            ang = p1.y <= cyAll + 10 ? -Math.PI / 2 : Math.PI / 2;
          }
          if (p1.y < 76 && Math.sin(ang) < -0.5) {
            ang = p1.x >= cxAll ? -0.25 : (startSet.has(from) ? -Math.PI / 3 : Math.PI + 0.25);
          } else if (p1.y > height - 76 && Math.sin(ang) > 0.5) {
            ang = p1.x >= cxAll ? 0.25 : Math.PI - 0.25;
          }
        }
        const spread = 0.46;
        const sx = p1.x + nodeR * Math.cos(ang - spread);
        const sy = p1.y + nodeR * Math.sin(ang - spread);
        const ex = p1.x + (nodeR + 2) * Math.cos(ang + spread);
        const ey = p1.y + (nodeR + 2) * Math.sin(ang + spread);
        const loopR = nodeR + 34;
        const c1x = p1.x + loopR * Math.cos(ang - 0.65);
        const c1y = p1.y + loopR * Math.sin(ang - 0.65);
        const c2x = p1.x + loopR * Math.cos(ang + 0.65);
        const c2y = p1.y + loopR * Math.sin(ang + 0.65);
        const loopDist = nodeR + 40 + (pillW * 0.24 * Math.abs(Math.cos(ang)));
        const anchor = clampPill(p1.x + loopDist * Math.cos(ang), p1.y + loopDist * Math.sin(ang), pillW, pillH);
        const cands = [];
        for (const dr of [0, 10, 20]) {
          for (const da of [0, 0.35, -0.35, 0.7, -0.7]) {
            cands.push({ x: p1.x + (loopDist + dr) * Math.cos(ang + da), y: p1.y + (loopDist + dr) * Math.sin(ang + da) });
          }
        }
        const cp = pickBestPill(cands, anchor.x, anchor.y, pillW, pillH);

        edgesSvg += `<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${strokeW}" marker-end="${marker}" />`;
        pillRecords.push({ x: cp.x, y: cp.y, w: pillW, h: pillH, label: dispLabel, fullLabel, isFired });
      } else {
        const hasReverse = edgeMap.has(`${to}\0${from}`);
        const dx = p2.x - p1.x, dy = p2.y - p1.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist, uy = dy / dist;
        const nx = -uy, ny = ux;
        const bend = hasReverse ? Math.min(34, Math.max(20, dist * 0.20)) : 0;

        const mx = (p1.x + p2.x) / 2 + nx * bend;
        const my = (p1.y + p2.y) / 2 + ny * bend;

        const sdx = mx - p1.x, sdy = my - p1.y, sd = Math.hypot(sdx, sdy) || 1;
        const edx = p2.x - mx, edy = p2.y - my, ed = Math.hypot(edx, edy) || 1;
        const sx = p1.x + (sdx / sd) * nodeR;
        const sy = p1.y + (sdy / sd) * nodeR;
        const ex = p2.x - (edx / ed) * (nodeR + 3);
        const ey = p2.y - (edy / ed) * (nodeR + 3);

        edgesSvg += `<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${strokeW}" marker-end="${marker}" />`;

        const bezAt = (t) => ({
          x: (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * mx + t * t * ex,
          y: (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * my + t * t * ey
        });

        const isDiagonal = bend === 0 && Math.abs(dx) > 90 && Math.abs(dy) > 55;
        const isVertical = Math.abs(dx) < 28 && Math.abs(dy) >= 28;
        const tCandidates = isDiagonal
          ? [0.30, 0.70, 0.50, 0.22, 0.78, 0.40, 0.60]
          : [0.50, 0.36, 0.64, 0.26, 0.74, 0.20, 0.80];
        const normOffsets = hasReverse
          ? [12, 22, 32, 0, -10, 42, -20]
          : (isVertical ? [18, -18, 30, -30, 42, -42, 0] : [0, -14, 14, -26, 26, -38, 38]);

        const cands = [];
        for (const noff of normOffsets) {
          for (const tc of tCandidates) {
            const pt = bezAt(tc);
            let cx = pt.x + nx * noff;
            let cy = pt.y + ny * noff;
            if (!hasReverse && !isVertical && noff === 0 && Math.abs(dy) < 22) {
              cy -= 13;
            }
            cands.push({ x: cx, y: cy });
          }
        }
        const midPt = bezAt(0.5);
        const best = pickBestPill(cands, midPt.x + nx * (hasReverse ? 14 : 0), midPt.y + ny * (hasReverse ? 14 : 0), pillW, pillH);
        pillRecords.push({ x: best.x, y: best.y, w: pillW, h: pillH, label: dispLabel, fullLabel, isFired });
      }
    }

    // Force-relaxation pass: separate any remaining touching/overlapping pills while staying off nodes & start arrows
    for (let iter = 0; iter < 36; iter++) {
      let moved = false;
      for (let i = 0; i < pillRecords.length; i++) {
        const a = pillRecords[i];
        // Push away from other pills
        for (let j = i + 1; j < pillRecords.length; j++) {
          const b = pillRecords[j];
          const needX = (a.w + b.w) / 2 + pillGap;
          const needY = (a.h + b.h) / 2 + pillGap;
          const dx = b.x - a.x, dy = b.y - a.y;
          const ox = needX - Math.abs(dx);
          const oy = needY - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            moved = true;
            if (oy <= ox) {
              const s = dy === 0 ? (i % 2 === 0 ? 1 : -1) : Math.sign(dy);
              a.y -= s * oy * 0.52; b.y += s * oy * 0.52;
            } else {
              const s = dx === 0 ? 1 : Math.sign(dx);
              a.x -= s * ox * 0.52; b.x += s * ox * 0.52;
            }
          }
        }
        // Push away from fixed start-arrow boxes
        for (const ob of fixedObstacles) {
          const obCx = (ob.x1 + ob.x2) / 2, obCy = (ob.y1 + ob.y2) / 2;
          const obW = ob.x2 - ob.x1, obH = ob.y2 - ob.y1;
          const ox = (a.w + obW) / 2 + pillGap - Math.abs(a.x - obCx);
          const oy = (a.h + obH) / 2 + pillGap - Math.abs(a.y - obCy);
          if (ox > 0 && oy > 0) {
            moved = true;
            if (oy <= ox) a.y += (a.y >= obCy ? 1 : -1) * oy;
            else a.x += (a.x >= obCx ? 1 : -1) * ox;
          }
        }
        // Push away from node circles
        for (const st of fa.states) {
          const np = pos[st];
          const box = pillRect(a.x, a.y, a.w, a.h, 0);
          if (circleHitsRect(np, nodeR + nodePad, box)) {
            moved = true;
            const ddx = a.x - np.x, ddy = a.y - np.y;
            const dd = Math.hypot(ddx, ddy) || 1;
            a.x += (ddx / dd) * 4;
            a.y += (ddy / dd) * 4;
          }
        }
        const cl = clampPill(a.x, a.y, a.w, a.h);
        a.x = cl.x; a.y = cl.y;
      }
      if (!moved) break;
    }

    let edgeLabelsSvg = '';
    for (const pr of pillRecords) {
      const titleTag = pr.fullLabel !== pr.label ? `<title>${esc(pr.fullLabel)}</title>` : '';
      edgeLabelsSvg += `<g>${titleTag}<rect x="${(pr.x - pr.w / 2).toFixed(1)}" y="${(pr.y - pr.h / 2).toFixed(1)}" width="${pr.w.toFixed(1)}" height="${pr.h}" rx="6" fill="var(--svg-node-bg)" stroke="${pr.isFired ? 'var(--svg-cyan)' : 'var(--svg-node-border)'}" stroke-width="1" /><text x="${pr.x.toFixed(1)}" y="${(pr.y + 4).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" font-family="var(--font-mono)" fill="${pr.isFired ? 'var(--svg-cyan)' : 'var(--svg-amber)'}">${esc(pr.label)}</text></g>`;
    }

    // Start arrows & Nodes
    let nodesSvg = '';
    for (const s of fa.states) {
      const p = pos[s];
      const isStart = startSet.has(s);
      const isAccept = acceptSet.has(s);
      const isActive = activeStates.has(s);
      const isHi = highlightState === s;

      if (isStart) {
        const ax1 = Math.max(6, p.x - nodeR - 32);
        const ax2 = p.x - nodeR - 4;
        nodesSvg += `<line x1="${ax1.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${ax2.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="var(--svg-emerald)" stroke-width="2.5" marker-end="url(#arr-start-${uid})" />`;
      }

      const fill = isHi
        ? 'var(--svg-rose-dim)'
        : (isActive ? (isAccept ? 'var(--svg-emerald-dim)' : 'var(--svg-cyan-dim)') : 'var(--svg-node-bg)');
      const stroke = isHi
        ? 'var(--svg-rose)'
        : (isActive ? (isAccept ? 'var(--svg-emerald)' : 'var(--svg-cyan)') : (isAccept ? 'var(--svg-emerald)' : 'var(--svg-node-border)'));
      const sw = isActive || isHi ? 3 : 2;

      const rawStr = String(s);
      const tooltip = (fa.stateTooltips && fa.stateTooltips[s]) ? `${rawStr} = ${fa.stateTooltips[s]}` : rawStr;
      const fontSize = rawStr.length >= 7 ? 9.6 : (rawStr.length >= 5 ? 10.8 : 12.5);
      const maxChars = Math.max(5, Math.floor((nodeR * 1.92) / (fontSize * 0.57)));
      const displayStr = rawStr.length > maxChars ? rawStr.slice(0, maxChars - 1) + '…' : rawStr;

      nodesSvg += `<g class="fa-node" data-fa-state="${esc(s)}">`;
      nodesSvg += `<title>${esc(tooltip)}</title>`;
      nodesSvg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${nodeR}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" />`;
      if (isAccept) {
        nodesSvg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${nodeR - 4.5}" fill="none" stroke="${stroke}" stroke-width="1.6" />`;
      }
      nodesSvg += `<text x="${p.x.toFixed(1)}" y="${(p.y + 4).toFixed(1)}" text-anchor="middle" font-size="${fontSize}" font-weight="800" font-family="var(--font-mono)" fill="var(--svg-text)">${esc(displayStr)}</text>`;
      nodesSvg += `</g>`;
    }

    return `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(fa.name || 'Automaton')}">
      <defs>
        <marker id="arr-${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--svg-text-sec)" />
        </marker>
        <marker id="arr-active-${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--svg-cyan)" />
        </marker>
        <marker id="arr-start-${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--svg-emerald)" />
        </marker>
      </defs>
      ${edgesSvg}
      ${nodesSvg}
      ${edgeLabelsSvg}
    </svg>`;
  }

  /* Render Regular Constraint -> ILP Layered Transition Graph */
  function renderLayeredDAG(ilpRes, opts = {}) {
    const width = opts.width || 620;
    const height = opts.height || 260;
    const uid = 'dag' + Math.floor(Math.random() * 1e6);
    if (!ilpRes || !ilpRes.layers) return '<div class="text-muted text-sm">Không có đồ thị phân tầng.</div>';

    const T = ilpRes.horizon;
    const dfaStates = ilpRes.dfa.states;
    const acceptSet = new Set(ilpRes.dfa.accept);
    const padX = 56, padY = 44;
    const colW = T === 0 ? 0 : (width - padX * 2) / T;
    const rowH = dfaStates.length <= 1 ? 0 : (height - padY * 2) / (dfaStates.length - 1);

    const pos = {};
    for (let t = 0; t <= T; t++) {
      for (let ri = 0; ri < dfaStates.length; ri++) {
        pos[`${t}|${dfaStates[ri]}`] = {
          x: padX + t * colW,
          y: padY + ri * rowH
        };
      }
    }

    let svg = `<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="dag-arr-${uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--svg-cyan)" />
        </marker>
      </defs>`;

    for (let t = 0; t <= T; t++) {
      const x = padX + t * colW;
      svg += `<line x1="${x}" y1="22" x2="${x}" y2="${height - 14}" stroke="var(--svg-grid)" stroke-dasharray="3,3" stroke-width="1" />`;
      svg += `<text x="${x}" y="15" text-anchor="middle" font-size="11" font-weight="700" font-family="var(--font-mono)" fill="var(--svg-text-muted)">t=${t}</text>`;
    }

    const r = 15;
    const dagW = 13, dagH = 12, dagGap = 4;
    const dagNodes = [];
    for (let t = 0; t <= T; t++) {
      for (const s of ilpRes.layers[t]) dagNodes.push(pos[`${t}|${s}`]);
    }
    const dagLabels = [];
    const dagHitsNode = (cx, cy) => {
      const x1 = cx - dagW / 2, x2 = cx + dagW / 2, y1 = cy - dagH / 2, y2 = cy + dagH / 2;
      return dagNodes.some(np => {
        if (!np) return false;
        const nx = Math.max(x1, Math.min(np.x, x2)), ny = Math.max(y1, Math.min(np.y, y2));
        return Math.hypot(nx - np.x, ny - np.y) < r + 2;
      });
    };
    const dagHitsLabel = (cx, cy, ignoreIdx = -1) => dagLabels.some((b, i) => {
      if (i === ignoreIdx) return false;
      return Math.abs(cx - b.x) < dagW + dagGap && Math.abs(cy - b.y) < dagH + dagGap;
    });
    const clampDag = (cx, cy) => ({
      x: Math.max(dagW / 2 + 4, Math.min(width - dagW / 2 - 4, cx)),
      y: Math.max(22 + dagH / 2, Math.min(height - dagH / 2 - 4, cy))
    });

    for (const arc of ilpRes.arcs) {
      const p1 = pos[`${arc.t}|${arc.from}`];
      const p2 = pos[`${arc.t + 1}|${arc.to}`];
      if (!p1 || !p2) continue;
      const dx = p2.x - p1.x, dy = p2.y - p1.y, dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist, uy = dy / dist, nx = -uy, ny = ux;
      const sx = p1.x + ux * r, sy = p1.y + uy * r;
      const ex = p2.x - ux * (r + 2), ey = p2.y - uy * (r + 2);
      svg += `<line x1="${sx.toFixed(1)}" y1="${sy.toFixed(1)}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="var(--svg-cyan)" stroke-width="1.6" stroke-opacity="0.82" marker-end="url(#dag-arr-${uid})" />`;
      const isFlat = Math.abs(dy) < 6;
      const tCands = [0.50, 0.34, 0.66, 0.24, 0.76];
      const nOffs = isFlat ? [-9, 9, -18, 18] : [0, -10, 10, -18, 18];
      let chosen = null;
      outerDag:
      for (const noff of nOffs) {
        for (const tc of tCands) {
          const c = clampDag(sx + (ex - sx) * tc + nx * noff, sy + (ey - sy) * tc + ny * noff);
          if (!dagHitsLabel(c.x, c.y) && !dagHitsNode(c.x, c.y)) { chosen = c; break outerDag; }
        }
      }
      if (!chosen) {
        const ax = (sx + ex) / 2, ay = (sy + ey) / 2 + (isFlat ? -9 : 0);
        outerSp:
        for (const rad of [8, 16, 24, 32]) {
          for (let ai = 0; ai < 12; ai++) {
            const a = (ai / 12) * Math.PI * 2;
            const c = clampDag(ax + Math.cos(a) * rad, ay + Math.sin(a) * rad);
            if (!dagHitsLabel(c.x, c.y) && !dagHitsNode(c.x, c.y)) { chosen = c; break outerSp; }
          }
        }
        if (!chosen) chosen = clampDag(ax, ay);
      }
      dagLabels.push({ x: chosen.x, y: chosen.y, symbol: arc.symbol });
    }
    // Mini relaxation for DAG labels
    for (let iter = 0; iter < 24; iter++) {
      let moved = false;
      for (let i = 0; i < dagLabels.length; i++) {
        const a = dagLabels[i];
        for (let j = i + 1; j < dagLabels.length; j++) {
          const b = dagLabels[j];
          const ox = dagW + dagGap - Math.abs(b.x - a.x);
          const oy = dagH + dagGap - Math.abs(b.y - a.y);
          if (ox > 0 && oy > 0) {
            moved = true;
            if (oy <= ox) {
              const s = b.y >= a.y ? 1 : -1;
              a.y -= s * oy * 0.52; b.y += s * oy * 0.52;
            } else {
              const s = b.x >= a.x ? 1 : -1;
              a.x -= s * ox * 0.52; b.x += s * ox * 0.52;
            }
          }
        }
        for (const np of dagNodes) {
          if (!np) continue;
          const x1 = a.x - dagW / 2, x2 = a.x + dagW / 2, y1 = a.y - dagH / 2, y2 = a.y + dagH / 2;
          const nx = Math.max(x1, Math.min(np.x, x2)), ny = Math.max(y1, Math.min(np.y, y2));
          if (Math.hypot(nx - np.x, ny - np.y) < r + 1.5) {
            moved = true;
            const ddx = a.x - np.x, ddy = a.y - np.y, dd = Math.hypot(ddx, ddy) || 1;
            a.x += (ddx / dd) * 3; a.y += (ddy / dd) * 3;
          }
        }
        const cl = clampDag(a.x, a.y);
        a.x = cl.x; a.y = cl.y;
      }
      if (!moved) break;
    }
    for (const lb of dagLabels) {
      svg += `<rect x="${(lb.x - dagW / 2).toFixed(1)}" y="${(lb.y - dagH / 2).toFixed(1)}" width="${dagW}" height="${dagH}" rx="3" fill="var(--svg-node-bg)" stroke="var(--svg-node-border)" stroke-width="0.6" opacity="0.96" />`;
      svg += `<text x="${lb.x.toFixed(1)}" y="${(lb.y + 3.4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="var(--font-mono)" fill="var(--svg-amber)">${esc(lb.symbol)}</text>`;
    }

    const activeNodeKeys = new Set();
    ilpRes.arcs.forEach(a => { activeNodeKeys.add(`${a.t}|${a.from}`); activeNodeKeys.add(`${a.t + 1}|${a.to}`); });

    for (let t = 0; t <= T; t++) {
      for (const s of ilpRes.layers[t]) {
        const key = `${t}|${s}`;
        const p = pos[key];
        const isAlive = activeNodeKeys.has(key);
        const isGoal = t === T && acceptSet.has(s);
        const isStart = t === 0 && s === ilpRes.dfa.start;
        const fill = isGoal ? 'var(--svg-emerald-dim)' : (isStart ? 'var(--svg-cyan-dim)' : 'var(--svg-node-bg)');
        const stroke = isGoal ? 'var(--svg-emerald)' : (isAlive ? 'var(--svg-cyan)' : 'var(--svg-node-border)');
        svg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isAlive ? 2 : 1.2}" opacity="${isAlive ? 1 : 0.45}" />`;
        const dagFs = s.length >= 6 ? 7.2 : (s.length >= 4 ? 8.6 : 10.5);
        svg += `<text x="${p.x.toFixed(1)}" y="${(p.y + (dagFs * 0.34)).toFixed(1)}" text-anchor="middle" font-size="${dagFs}" font-weight="700" font-family="var(--font-mono)" fill="var(--svg-text)" opacity="${isAlive ? 1 : 0.55}">${esc(s)}</text>`;
      }
    }

    svg += '</svg>';
    return svg;
  }

  global.AutomataRenderer = {
    renderFA,
    renderLayeredDAG
  };
})(typeof window !== 'undefined' ? window : globalThis);
