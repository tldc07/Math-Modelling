/* ==========================================================================
   Math Modelling Visual Studio — Pure Dynamical Systems Engine
   Zero DOM dependencies (runs directly in Browser file:// & Node.js tests).
   Covers:
   - 1D Discrete Linear (a_{n+1} = r*a_n + b: Loan, Savings, Drug, Depreciation)
   - 1D Discrete Nonlinear (Logistic map, Cobweb, Fixed points, |f'(a*)|, 2-cycle/Chaos, Bifurcation)
   - 2D Discrete Systems (Linear Markov/Car Rental/Canteens, Discrete SIR, Owls & Hawks)
   - 1D Continuous ODE (Malthus, Cooling, Logistic, Harvesting, Allee, Phase Line, f'(x*))
   - Numerical ODE Solvers (Euler, Heun/RK2, RK4 step-by-step vs Exact)
   - 2D Continuous ODE (Lotka-Volterra, Competing Species, Continuous SIR,
     Nullclines via Marching Squares, Direction Field, RK4 Trajectories,
     Jacobian J(x*,y*), Trace/Det/Eigenvalues, 6-Type Classification)
   ========================================================================== */

(function (global) {
  'use strict';

  /* ========================================================================
     0. SAFE MATH EXPRESSION COMPILER
     ======================================================================== */
  const MATH_ENV = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan,
    exp: Math.exp, log: Math.log, ln: Math.log, log10: Math.log10,
    sqrt: Math.sqrt, abs: Math.abs, pow: Math.pow,
    min: Math.min, max: Math.max, PI: Math.PI, pi: Math.PI, E: Math.E, e: Math.E
  };

  function sanitizeExpr(raw) {
    let s = String(raw || '').trim();
    if (!s) return '0';
    // Allow '^' as exponentiation
    s = s.replace(/\^/g, '**');
    // Normalize unicode minus/multiply
    s = s.replace(/[−–—]/g, '-').replace(/[×·]/g, '*');
    // Guard against unsafe identifiers
    if (/(window|document|global|Function|eval|fetch|constructor|__proto__|prototype|process|require)/i.test(s)) {
      throw new Error('Biểu thức chứa từ khóa không hợp lệ.');
    }
    return s;
  }

  function compileExpr(raw, varNames = ['x'], params = {}) {
    const clean = sanitizeExpr(raw);
    const keys = [...varNames, ...Object.keys(params), ...Object.keys(MATH_ENV)];
    const fn = new Function(...keys, `"use strict"; return (${clean});`);
    const pVals = Object.values(params);
    const mVals = Object.values(MATH_ENV);
    return (...args) => {
      const v = fn(...args, ...pVals, ...mVals);
      return Number.isFinite(v) ? v : NaN;
    };
  }

  function fmt(v, digits = 4) {
    if (!Number.isFinite(v)) return 'NaN';
    if (Math.abs(v) < 1e-10) return '0';
    const fixed = Number(v.toFixed(digits));
    return String(fixed);
  }

  /* ========================================================================
     1. 1D DISCRETE LINEAR & NONLINEAR SYSTEMS + COBWEB + BIFURCATION
     ======================================================================== */
  function solveLinear1D(opts = {}) {
    const r = Number(opts.r ?? 0.5);
    const b = Number(opts.b ?? 0.1);
    const a0 = Number(opts.a0 ?? 0.5);
    const steps = Math.max(1, Math.min(200, parseInt(opts.steps ?? 20, 10)));
    const targetVal = opts.targetVal !== undefined && opts.targetVal !== '' && opts.targetVal !== null
      ? Number(opts.targetVal) : null;

    const orbit = [a0];
    for (let n = 0; n < steps; n++) {
      orbit.push(r * orbit[n] + b);
    }

    let eq = null;
    let stability = '';
    let stabilityTone = 'active';
    let closedForm = '';
    let exactN = null;

    if (Math.abs(r - 1) > 1e-12) {
      eq = b / (1 - r);
      const c = a0 - eq;
      closedForm = `a_n = ${fmt(eq, 4)} + (${fmt(c, 4)}) \\cdot (${fmt(r, 4)})^n`;
      if (Math.abs(r) < 1) {
        stability = r >= 0 ? 'Ổn định đơn điệu (|r| < 1, r ≥ 0)' : 'Ổn định dao động tắt dần (-1 < r < 0)';
        stabilityTone = 'ok';
      } else if (Math.abs(r) > 1) {
        stability = r > 1 ? 'Không ổn định — phân kỳ đơn điệu (r > 1)' : 'Không ổn định — dao động phân kỳ (r < -1)';
        stabilityTone = 'warn';
      } else {
        stability = 'Dao động tuần hoàn chu kỳ 2 (r = -1)';
        stabilityTone = 'active';
      }
      if (targetVal !== null && Number.isFinite(targetVal) && Math.abs(c) > 1e-12 && r > 0) {
        const ratio = (targetVal - eq) / c;
        if (ratio > 0) {
          exactN = Math.log(ratio) / Math.log(r);
        }
      }
    } else {
      closedForm = `a_n = ${fmt(a0, 4)} + ${fmt(b, 4)} n`;
      if (Math.abs(b) < 1e-12) {
        eq = a0;
        stability = 'Mọi điểm đều là điểm cân bằng (r = 1, b = 0)';
        stabilityTone = 'active';
      } else {
        eq = null;
        stability = 'Không có điểm cân bằng (r = 1, b ≠ 0 — tăng/giảm tuyến tính)';
        stabilityTone = 'warn';
      }
      if (targetVal !== null && Number.isFinite(targetVal) && Math.abs(b) > 1e-12) {
        exactN = (targetVal - a0) / b;
      }
    }

    // Cobweb segments for plotting
    const cobweb = [];
    if (orbit.length >= 2) {
      cobweb.push({ x1: orbit[0], y1: 0, x2: orbit[0], y2: orbit[1], step: 0, kind: 'init' });
      for (let i = 0; i < Math.min(orbit.length - 1, 40); i++) {
        const x = orbit[i], y = orbit[i + 1];
        if (i > 0) cobweb.push({ x1: x, y1: x, x2: x, y2: y, step: i, kind: 'v' });
        if (i + 1 < orbit.length - 1) cobweb.push({ x1: x, y1: y, x2: y, y2: y, step: i + 1, kind: 'h' });
      }
    }

    // Drug window stats (pre-dose trough r*a* vs post-dose peak a*)
    const drugPreDose = (eq !== null && r > 0 && r < 1 && b > 0) ? r * eq : null;

    return {
      r, b, a0, steps, orbit,
      equilibrium: eq,
      stability, stabilityTone,
      closedForm,
      exactN,
      targetVal,
      drugPreDose,
      cobweb
    };
  }

  function findRoots1D(gFn, xMin, xMax, samples = 400) {
    const roots = [];
    const dx = (xMax - xMin) / samples;
    let prevX = xMin;
    let prevY = gFn(prevX);

    function addRoot(r) {
      if (!Number.isFinite(r) || r < xMin - 1e-5 || r > xMax + 1e-5) return;
      const clamped = Math.max(xMin, Math.min(xMax, r));
      if (roots.every(ex => Math.abs(ex - clamped) > Math.max(1e-3, (xMax - xMin) * 1e-3))) {
        roots.push(clamped);
      }
    }

    if (Math.abs(prevY) < 1e-8) addRoot(prevX);
    for (let i = 1; i <= samples; i++) {
      const x = xMin + i * dx;
      const y = gFn(x);
      if (Math.abs(y) < 1e-8) {
        addRoot(x);
      } else if (Number.isFinite(prevY) && Number.isFinite(y) && prevY * y < 0) {
        // Bisection refinement
        let lo = prevX, hi = x, ylo = prevY;
        for (let k = 0; k < 45; k++) {
          const mid = 0.5 * (lo + hi);
          const ym = gFn(mid);
          if (!Number.isFinite(ym)) break;
          if (Math.abs(ym) < 1e-11) { lo = hi = mid; break; }
          if (ylo * ym <= 0) { hi = mid; }
          else { lo = mid; ylo = ym; }
        }
        addRoot(0.5 * (lo + hi));
      } else if (i >= 2) {
        // Catch tangent/double roots where |g| has a local minimum near 0
        const xPrev2 = xMin + (i - 2) * dx;
        const yPrev2 = gFn(xPrev2);
        if (Math.abs(prevY) <= Math.abs(yPrev2) && Math.abs(prevY) <= Math.abs(y) && Math.abs(prevY) < 0.05) {
          // Golden-section search on |g(x)|
          let a = xPrev2, b = x;
          for (let k = 0; k < 35; k++) {
            const m1 = a + 0.381966 * (b - a);
            const m2 = a + 0.618034 * (b - a);
            if (Math.abs(gFn(m1)) < Math.abs(gFn(m2))) b = m2;
            else a = m1;
          }
          const cand = 0.5 * (a + b);
          if (Math.abs(gFn(cand)) < 1e-5) addRoot(cand);
        }
      }
      prevX = x;
      prevY = y;
    }
    return roots.sort((a, b) => a - b);
  }

  function simulateNonlinear1D(opts = {}) {
    const expr = opts.expr || 'x + r * x * (1 - x)';
    const params = opts.params ? { ...opts.params } : {};
    if (opts.r !== undefined && params.r === undefined) params.r = Number(opts.r);
    if (params.r === undefined) params.r = 1.5;
    const a0 = Number(opts.a0 ?? 0.2);
    const steps = Math.max(1, Math.min(120, parseInt(opts.steps ?? 25, 10)));
    const xMin = Number(opts.xMin ?? 0);
    const xMax = Number(opts.xMax ?? 1.5);

    const f = compileExpr(expr, ['x'], params);
    const deriv = (x) => {
      const eps = 1e-6;
      return (f(x + eps) - f(x - eps)) / (2 * eps);
    };

    const orbit = [a0];
    let diverged = false;
    for (let n = 0; n < steps; n++) {
      const nxt = f(orbit[n]);
      if (!Number.isFinite(nxt) || Math.abs(nxt) > 1e8) {
        diverged = true;
        break;
      }
      orbit.push(nxt);
    }

    // Equilibria: f(x*) - x* = 0
    const rootXs = findRoots1D(x => f(x) - x, xMin, xMax, 500);
    const equilibria = rootXs.map(x => {
      const fp = deriv(x);
      const absFp = Math.abs(fp);
      let status, tone;
      if (absFp < 1 - 1e-4) {
        status = fp >= 0 ? 'Ổn định đơn điệu (0 ≤ f\' < 1)' : 'Ổn định dao động tắt dần (-1 < f\' < 0)';
        tone = 'ok';
      } else if (absFp > 1 + 1e-4) {
        status = fp > 1 ? 'Không ổn định — phân kỳ (f\' > 1)' : 'Không ổn định — dao động phân kỳ (f\' < -1)';
        tone = 'warn';
      } else {
        status = 'Tới hạn / Phân nhánh (|f\'| = 1)';
        tone = 'active';
      }
      return { x, derivative: fp, status, tone };
    });

    // Cobweb segments
    const cobweb = [];
    if (orbit.length >= 2) {
      cobweb.push({ x1: orbit[0], y1: 0, x2: orbit[0], y2: orbit[1], step: 0, kind: 'init' });
      for (let i = 0; i < Math.min(orbit.length - 1, 50); i++) {
        const x = orbit[i], y = orbit[i + 1];
        if (i > 0) cobweb.push({ x1: x, y1: x, x2: x, y2: y, step: i, kind: 'v' });
        if (i + 1 < orbit.length - 1) cobweb.push({ x1: x, y1: y, x2: y, y2: y, step: i + 1, kind: 'h' });
      }
    }

    // Asymptotic regime detector (fixed point, 2-cycle, 4-cycle, chaos)
    let regime = diverged ? 'Phân kỳ ra vô cực' : 'Đang tiến triển';
    if (!diverged && orbit.length >= 16) {
      const tail = orbit.slice(-12);
      const spread = Math.max(...tail) - Math.min(...tail);
      const last = tail[tail.length - 1], prev1 = tail[tail.length - 2], prev2 = tail[tail.length - 3], prev3 = tail[tail.length - 4], prev4 = tail[tail.length - 5];
      if (spread < 1e-3) {
        regime = `Hội tụ về điểm cân bằng a* ≈ ${fmt(last, 4)}`;
      } else if (Math.abs(last - prev1) > 1e-2 &&
                 Math.abs(last - prev2) < 5e-3 &&
                 Math.abs(prev1 - prev3) < 5e-3) {
        const u1 = Math.min(last, prev1);
        const u2 = Math.max(last, prev1);
        regime = `Chu kỳ 2 (2-cycle): {${fmt(u1, 4)}, ${fmt(u2, 4)}}`;
      } else if (Math.abs(last - prev2) > 1e-2 && Math.abs(last - prev4) < 8e-3) {
        regime = 'Chu kỳ 4 (4-cycle — nhân đôi chu kỳ)';
      } else if (spread < 0.08 && equilibria.some(e => Math.abs(e.derivative) < 1 && Math.abs(last - e.x) < 0.05)) {
        regime = `Đang hội tụ tắt dần về a* ≈ ${fmt(last, 4)}`;
      } else {
        regime = 'Dao động bậc cao / Hỗn loạn (Chaos)';
      }
    }

    // Curve points for plotting y = f(x)
    const curve = [];
    const nCurve = 120;
    for (let i = 0; i <= nCurve; i++) {
      const x = xMin + (i / nCurve) * (xMax - xMin);
      const y = f(x);
      if (Number.isFinite(y)) curve.push({ x, y });
    }

    return {
      expr, params, a0, steps, xMin, xMax,
      orbit, diverged, equilibria, cobweb, regime, curve
    };
  }

  function computeLogisticBifurcation(opts = {}) {
    // Scaled lecture form: u_{n+1} = u_n + r * u_n * (1 - u_n), r in [0, 3.0]
    const rMin = Number(opts.rMin ?? 0.5);
    const rMax = Number(opts.rMax ?? 2.95);
    const rSteps = opts.rSteps || 180;
    const points = [];
    for (let i = 0; i <= rSteps; i++) {
      const r = rMin + (i / rSteps) * (rMax - rMin);
      let u = 0.27;
      for (let k = 0; k < 140; k++) {
        u = u + r * u * (1 - u);
        if (!Number.isFinite(u) || Math.abs(u) > 5) { u = NaN; break; }
      }
      if (!Number.isFinite(u)) continue;
      const seen = [];
      for (let k = 0; k < 28; k++) {
        u = u + r * u * (1 - u);
        if (!Number.isFinite(u) || u < -0.2 || u > 1.6) break;
        if (seen.every(v => Math.abs(v - u) > 0.008)) {
          seen.push(u);
          points.push({ r, u });
        }
      }
    }
    return { rMin, rMax, points };
  }

  /* ========================================================================
     2. 2D DISCRETE SYSTEMS (MARKOV / LINEAR, DISCRETE SIR, COMPETING)
     ======================================================================== */
  function simulateLinear2D(opts = {}) {
    const a11 = Number(opts.a11 ?? 0.7), a12 = Number(opts.a12 ?? 0.4);
    const a21 = Number(opts.a21 ?? 0.3), a22 = Number(opts.a22 ?? 0.6);
    const x0 = Number(opts.x0 ?? 1000), y0 = Number(opts.y0 ?? 400);
    const steps = Math.max(1, Math.min(100, parseInt(opts.steps ?? 20, 10)));
    const labelX = opts.labelX || 'H_n (Hà Nội)';
    const labelY = opts.labelY || 'S_n (Sài Gòn)';

    const series = [{ n: 0, x: x0, y: y0, total: x0 + y0 }];
    let x = x0, y = y0;
    for (let n = 1; n <= steps; n++) {
      const nx = a11 * x + a12 * y;
      const ny = a21 * x + a22 * y;
      x = nx; y = ny;
      series.push({ n, x, y, total: x + y });
    }

    const trace = a11 + a22;
    const det = a11 * a22 - a12 * a21;
    const disc = trace * trace - 4 * det;
    let eigenvalues, spectralRadius;
    if (disc >= 0) {
      const l1 = (trace + Math.sqrt(disc)) / 2;
      const l2 = (trace - Math.sqrt(disc)) / 2;
      eigenvalues = [l1, l2];
      spectralRadius = Math.max(Math.abs(l1), Math.abs(l2));
    } else {
      const re = trace / 2, im = Math.sqrt(-disc) / 2;
      eigenvalues = [`${fmt(re, 4)} + ${fmt(im, 4)}i`, `${fmt(re, 4)} - ${fmt(im, 4)}i`];
      spectralRadius = Math.hypot(re, im);
    }

    const isMarkov = Math.abs(a11 + a21 - 1) < 1e-6 && Math.abs(a12 + a22 - 1) < 1e-6;
    let steadyState = null;
    if (isMarkov && Math.abs(a21 + a12) > 1e-9) {
      const N = x0 + y0;
      const px = a12 / (a21 + a12);
      const py = a21 / (a21 + a12);
      steadyState = { x: px * N, y: py * N, pctX: px * 100, pctY: py * 100, total: N };
    }

    return {
      matrix: [[a11, a12], [a21, a22]],
      labelX, labelY, x0, y0, steps,
      series, trace, det, disc, eigenvalues, spectralRadius,
      isMarkov, steadyState
    };
  }

  function simulateDiscreteSIR(opts = {}) {
    const S0 = Number(opts.S0 ?? 990);
    const I0 = Number(opts.I0 ?? 10);
    const R0init = Number(opts.R0 ?? 0);
    const a = Number(opts.a ?? 0.0005); // transmission rate
    const r = Number(opts.r ?? 0.15);   // recovery rate
    const steps = Math.max(1, Math.min(150, parseInt(opts.steps ?? 45, 10)));

    const series = [{ n: 0, S: S0, I: I0, R: R0init }];
    let S = S0, I = I0, R = R0init;
    let peakI = I0, peakDay = 0;

    for (let n = 1; n <= steps; n++) {
      const newInf = Math.min(S, Math.max(0, a * S * I));
      const newRec = Math.min(I, Math.max(0, r * I));
      S = Math.max(0, S - newInf);
      I = Math.max(0, I + newInf - newRec);
      R = R + newRec;
      series.push({ n, S, I, R });
      if (I > peakI) { peakI = I; peakDay = n; }
    }

    const r0Number = r > 0 ? (a * S0) / r : Infinity;
    const totalPop = S0 + I0 + R0init;
    const last = series[series.length - 1];
    return {
      S0, I0, R0: R0init, a, r, steps,
      series, r0Number, peakI, peakDay, totalPop,
      finalS: last.S, finalI: last.I, finalR: last.R,
      outbreak: r0Number > 1
    };
  }

  function simulateDiscreteCompete(opts = {}) {
    // Owls & Hawks (Lecture 1 Slide 6.30):
    // O_{n+1} = (1 + rx) O_n - cx O_n H_n
    // H_{n+1} = (1 + ry) H_n - cy O_n H_n
    const x0 = Number(opts.x0 ?? 150), y0 = Number(opts.y0 ?? 200);
    const rx = Number(opts.rx ?? 0.2), ry = Number(opts.ry ?? 0.3);
    const cx = Number(opts.cx ?? 0.001), cy = Number(opts.cy ?? 0.002);
    const steps = Math.max(1, Math.min(80, parseInt(opts.steps ?? 20, 10)));
    const labelX = opts.labelX || 'O_n (Cú)';
    const labelY = opts.labelY || 'H_n (Diều hâu)';

    const series = [{ n: 0, x: x0, y: y0 }];
    let x = x0, y = y0;
    for (let n = 1; n <= steps; n++) {
      const nx = Math.max(0, (1 + rx) * x - cx * x * y);
      const ny = Math.max(0, (1 + ry) * y - cy * x * y);
      x = Math.min(1e7, nx);
      y = Math.min(1e7, ny);
      series.push({ n, x, y });
    }
    const interiorEq = (cx > 0 && cy > 0) ? { x: ry / cy, y: rx / cx } : null;
    return { x0, y0, rx, ry, cx, cy, steps, labelX, labelY, series, interiorEq };
  }

  /* ========================================================================
     3. 1D CONTINUOUS ODE, PHASE LINE & NUMERICAL SOLVERS (EULER/HEUN/RK4)
     ======================================================================== */
  function analyzeODE1D(opts = {}) {
    const expr = opts.expr || 'r * x * (1 - x / K) - h';
    const params = opts.params || { r: 0.4, K: 1000, h: 0 };
    const xMin = Number(opts.xMin ?? -100);
    const xMax = Number(opts.xMax ?? 1200);

    const f = compileExpr(expr, ['x'], params);
    const deriv = (x) => {
      const eps = Math.max(1e-6, (xMax - xMin) * 1e-6);
      return (f(x + eps) - f(x - eps)) / (2 * eps);
    };

    const roots = findRoots1D(f, xMin, xMax, 600);
    const equilibria = roots.map(x => {
      const fp = deriv(x);
      const eps = Math.max(1e-4, (xMax - xMin) * 1e-4);
      const leftSign = f(x - eps) > 0 ? 1 : (f(x - eps) < 0 ? -1 : 0);
      const rightSign = f(x + eps) > 0 ? 1 : (f(x + eps) < 0 ? -1 : 0);
      let status, tone, kind;
      if (fp < -1e-5 || (leftSign > 0 && rightSign < 0)) {
        status = 'Ổn định (Stable / Sink: f\'(x*) < 0)';
        tone = 'ok';
        kind = 'stable';
      } else if (fp > 1e-5 || (leftSign < 0 && rightSign > 0)) {
        status = 'Không ổn định (Unstable / Source: f\'(x*) > 0)';
        tone = 'warn';
        kind = 'unstable';
      } else {
        status = 'Nửa ổn định / Điểm gập (Semi-stable: f\'(x*) = 0)';
        tone = 'active';
        kind = 'semi';
      }
      return { x, derivative: fp, status, tone, kind };
    });

    // Sign intervals along phase line
    const cuts = [xMin, ...roots, xMax];
    const intervals = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i], b = cuts[i + 1];
      if (b - a < 1e-7) continue;
      const mid = 0.5 * (a + b);
      const val = f(mid);
      intervals.push({ from: a, to: b, mid, val, dir: val > 0 ? 1 : (val < 0 ? -1 : 0) });
    }

    const curve = [];
    const N = 160;
    for (let i = 0; i <= N; i++) {
      const x = xMin + (i / N) * (xMax - xMin);
      const y = f(x);
      if (Number.isFinite(y)) curve.push({ x, y });
    }

    return { expr, params, xMin, xMax, equilibria, intervals, curve };
  }

  function solveNumericalODE1D(opts = {}) {
    const expr = opts.expr || '0.5 * x * (1 - x / 100)';
    const params = opts.params || {};
    const x0 = Number(opts.x0 ?? 10);
    const t0 = Number(opts.t0 ?? 0);
    const tEnd = Number(opts.tEnd ?? 4);
    const h = Math.max(1e-3, Number(opts.h ?? 1));
    const exactKind = opts.exactKind || null; // 'exp' | 'logistic' | 'cooling' | null

    const f = compileExpr(expr, ['x', 't'], params);
    const nSteps = Math.max(1, Math.min(200, Math.round((tEnd - t0) / h)));

    function exactAt(t) {
      const dt = t - t0;
      if (exactKind === 'exp') {
        const r = Number(params.r ?? 1);
        return x0 * Math.exp(r * dt);
      }
      if (exactKind === 'logistic') {
        const r = Number(params.r ?? 0.5);
        const K = Number(params.K ?? 100);
        return (K * x0) / (x0 + (K - x0) * Math.exp(-r * dt));
      }
      if (exactKind === 'cooling') {
        const k = Number(params.k ?? 0.0334);
        const Te = Number(params.Tenv ?? 25);
        return Te + (x0 - Te) * Math.exp(-k * dt);
      }
      return null;
    }

    let xEu = x0, xHe = x0, xRk = x0;
    const rows = [{
      n: 0, t: t0,
      euler: x0, heun: x0, rk4: x0,
      exact: exactAt(t0),
      euSlope: f(x0, t0),
      heunK1: null, heunK2: null,
      rkK1: null, rkK2: null, rkK3: null, rkK4: null
    }];

    for (let i = 1; i <= nSteps; i++) {
      const tPrev = t0 + (i - 1) * h;
      const tCur = t0 + i * h;

      // Euler
      const eK1 = f(xEu, tPrev);
      xEu = xEu + h * eK1;

      // Heun (RK2)
      const hK1 = f(xHe, tPrev);
      const hPred = xHe + h * hK1;
      const hK2 = f(hPred, tCur);
      xHe = xHe + (h / 2) * (hK1 + hK2);

      // RK4
      const rK1 = f(xRk, tPrev);
      const rK2 = f(xRk + 0.5 * h * rK1, tPrev + 0.5 * h);
      const rK3 = f(xRk + 0.5 * h * rK2, tPrev + 0.5 * h);
      const rK4 = f(xRk + h * rK3, tCur);
      xRk = xRk + (h / 6) * (rK1 + 2 * rK2 + 2 * rK3 + rK4);

      const ex = exactAt(tCur);
      rows.push({
        n: i, t: tCur,
        euler: xEu, heun: xHe, rk4: xRk,
        exact: ex,
        euSlope: eK1,
        heunK1: hK1, heunK2: hK2,
        rkK1: rK1, rkK2: rK2, rkK3: rK3, rkK4: rK4,
        errEuler: ex !== null ? Math.abs(xEu - ex) : null,
        errHeun: ex !== null ? Math.abs(xHe - ex) : null,
        errRK4: ex !== null ? Math.abs(xRk - ex) : null
      });
    }

    // High-resolution reference curve (RK4 with fine step)
    const fineSteps = 120;
    const hf = (tEnd - t0) / fineSteps;
    let xf = x0;
    const fineCurve = [{ t: t0, x: x0 }];
    for (let i = 1; i <= fineSteps; i++) {
      const tp = t0 + (i - 1) * hf;
      const k1 = f(xf, tp);
      const k2 = f(xf + 0.5 * hf * k1, tp + 0.5 * hf);
      const k3 = f(xf + 0.5 * hf * k2, tp + 0.5 * hf);
      const k4 = f(xf + hf * k3, tp + hf);
      xf = xf + (hf / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      if (Number.isFinite(xf)) fineCurve.push({ t: t0 + i * hf, x: xf });
    }

    return { expr, params, x0, t0, tEnd, h, nSteps, rows, fineCurve, hasExact: exactKind !== null };
  }

  /* ========================================================================
     4. 2D CONTINUOUS ODE: PHASE PLANE, NULLCLINES, JACOBIAN & 6 TYPES
     ======================================================================== */
  function classifyJacobian2D(J) {
    const a = J[0][0], b = J[0][1], c = J[1][0], d = J[1][1];
    const trace = a + d;
    const det = a * d - b * c;
    const disc = trace * trace - 4 * det;
    const tol = 1e-6;

    let eigStr, eigVals;
    if (disc >= -tol) {
      const sq = Math.sqrt(Math.max(0, disc));
      const l1 = 0.5 * (trace + sq);
      const l2 = 0.5 * (trace - sq);
      eigVals = [l1, l2];
      eigStr = `λ₁ = ${fmt(l1, 3)}, λ₂ = ${fmt(l2, 3)}`;
    } else {
      const re = 0.5 * trace;
      const im = 0.5 * Math.sqrt(-disc);
      eigVals = [{ re, im }, { re, im: -im }];
      eigStr = `λ = ${fmt(re, 3)} ± ${fmt(im, 3)}i`;
    }

    let type, viType, stability, tone;
    if (Math.abs(det) < tol) {
      type = 'Degenerate';
      viType = 'Suy biến (det J = 0)';
      stability = 'Không cô lập';
      tone = 'active';
    } else if (det < 0) {
      type = 'Saddle';
      viType = 'Điểm yên ngựa (Saddle)';
      stability = 'Không ổn định (Unstable)';
      tone = 'warn';
    } else if (Math.abs(trace) < tol) {
      type = 'Center';
      viType = 'Tâm (Center — dao động tuần hoàn)';
      stability = 'Ổn định trung tính (Neutrally stable)';
      tone = 'active';
    } else if (disc < 0) {
      if (trace < 0) {
        type = 'Stable Spiral';
        viType = 'Xoáy ổn định (Stable Spiral)';
        stability = 'Ổn định tiệm cận (Stable)';
        tone = 'ok';
      } else {
        type = 'Unstable Spiral';
        viType = 'Xoáy không ổn định (Unstable Spiral)';
        stability = 'Không ổn định (Unstable)';
        tone = 'warn';
      }
    } else {
      if (trace < 0) {
        type = 'Stable Node';
        viType = 'Nút ổn định (Stable Node)';
        stability = 'Ổn định tiệm cận (Stable)';
        tone = 'ok';
      } else {
        type = 'Unstable Node';
        viType = 'Nút không ổn định (Unstable Node)';
        stability = 'Không ổn định (Unstable)';
        tone = 'warn';
      }
    }

    return { J, trace, det, disc, eigVals, eigStr, type, viType, stability, tone };
  }

  function marchingSquaresZero(fn, xMin, xMax, yMin, yMax, nx = 44, ny = 44) {
    const dx = (xMax - xMin) / nx;
    const dy = (yMax - yMin) / ny;
    const grid = [];
    for (let j = 0; j <= ny; j++) {
      const row = [];
      const y = yMin + j * dy;
      for (let i = 0; i <= nx; i++) {
        row.push(fn(xMin + i * dx, y));
      }
      grid.push(row);
    }

    const segments = [];
    function interp(x1, y1, v1, x2, y2, v2) {
      const denom = v2 - v1;
      const t = Math.abs(denom) < 1e-12 ? 0.5 : -v1 / denom;
      return { x: x1 + t * (x2 - x1), y: y1 + t * (y2 - y1) };
    }

    for (let j = 0; j < ny; j++) {
      const y0 = yMin + j * dy, y1 = y0 + dy;
      for (let i = 0; i < nx; i++) {
        const x0 = xMin + i * dx, x1 = x0 + dx;
        const v00 = grid[j][i], v10 = grid[j][i + 1], v11 = grid[j + 1][i + 1], v01 = grid[j + 1][i];
        if (!Number.isFinite(v00) || !Number.isFinite(v10) || !Number.isFinite(v11) || !Number.isFinite(v01)) continue;
        const pts = [];
        if ((v00 <= 0 && v10 > 0) || (v00 > 0 && v10 <= 0)) pts.push(interp(x0, y0, v00, x1, y0, v10));
        if ((v10 <= 0 && v11 > 0) || (v10 > 0 && v11 <= 0)) pts.push(interp(x1, y0, v10, x1, y1, v11));
        if ((v11 <= 0 && v01 > 0) || (v11 > 0 && v01 <= 0)) pts.push(interp(x1, y1, v11, x0, y1, v01));
        if ((v01 <= 0 && v00 > 0) || (v01 > 0 && v00 <= 0)) pts.push(interp(x0, y1, v01, x0, y0, v00));
        if (pts.length >= 2) {
          segments.push({ x1: pts[0].x, y1: pts[0].y, x2: pts[1].x, y2: pts[1].y });
          if (pts.length === 4) {
            segments.push({ x1: pts[2].x, y1: pts[2].y, x2: pts[3].x, y2: pts[3].y });
          }
        }
      }
    }
    return segments;
  }

  function analyzeODE2D(opts = {}) {
    const fExpr = opts.fExpr || 'x * (1 - 0.5 * y)';
    const gExpr = opts.gExpr || 'y * (-0.75 + 0.25 * x)';
    const params = opts.params || {};
    const xMin = Number(opts.xMin ?? 0), xMax = Number(opts.xMax ?? 8);
    const yMin = Number(opts.yMin ?? 0), yMax = Number(opts.yMax ?? 5);
    const seeds = opts.seeds || [[6, 2], [4, 2.5], [2, 1]];
    const tMax = Number(opts.tMax ?? 18);
    const dt = Number(opts.dt ?? 0.05);

    const f = compileExpr(fExpr, ['x', 'y'], params);
    const g = compileExpr(gExpr, ['x', 'y'], params);

    function jacobianAt(x, y) {
      const epsX = Math.max(1e-6, (xMax - xMin) * 1e-6);
      const epsY = Math.max(1e-6, (yMax - yMin) * 1e-6);
      return [
        [(f(x + epsX, y) - f(x - epsX, y)) / (2 * epsX), (f(x, y + epsY) - f(x, y - epsY)) / (2 * epsY)],
        [(g(x + epsX, y) - g(x - epsX, y)) / (2 * epsX), (g(x, y + epsY) - g(x, y - epsY)) / (2 * epsY)]
      ];
    }

    // Find critical points via multi-start 2D Newton-Raphson
    const candPts = [];
    const gridN = 8;
    for (let i = 0; i <= gridN; i++) {
      for (let j = 0; j <= gridN; j++) {
        candPts.push([xMin + (i / gridN) * (xMax - xMin), yMin + (j / gridN) * (yMax - yMin)]);
      }
    }
    if (Array.isArray(opts.knownEquilibria)) {
      opts.knownEquilibria.forEach(pt => candPts.push(pt));
    }

    const eqs = [];
    const dedupTol = Math.max(1e-2, Math.hypot(xMax - xMin, yMax - yMin) * 1e-2);
    for (const [sx, sy] of candPts) {
      let x = sx, y = sy;
      let ok = false;
      for (let it = 0; it < 25; it++) {
        const fv = f(x, y), gv = g(x, y);
        if (!Number.isFinite(fv) || !Number.isFinite(gv)) break;
        if (Math.hypot(fv, gv) < 1e-9) { ok = true; break; }
        const J = jacobianAt(x, y);
        const det = J[0][0] * J[1][1] - J[0][1] * J[1][0];
        if (Math.abs(det) < 1e-12) break;
        const dx = (J[1][1] * fv - J[0][1] * gv) / det;
        const dy = (-J[1][0] * fv + J[0][0] * gv) / det;
        x -= dx; y -= dy;
        if (x < xMin - (xMax - xMin) * 0.25 || x > xMax + (xMax - xMin) * 0.25 ||
            y < yMin - (yMax - yMin) * 0.25 || y > yMax + (yMax - yMin) * 0.25) break;
      }
      if (ok && x >= xMin - 1e-4 && x <= xMax + 1e-4 && y >= yMin - 1e-4 && y <= yMax + 1e-4) {
        const cx = Math.abs(x) < 1e-7 ? 0 : x;
        const cy = Math.abs(y) < 1e-7 ? 0 : y;
        if (eqs.every(e => Math.hypot(e.x - cx, e.y - cy) > dedupTol)) {
          const info = classifyJacobian2D(jacobianAt(cx, cy));
          eqs.push({ x: cx, y: cy, ...info });
        }
      }
    }
    eqs.sort((a, b) => (Math.abs(a.x - b.x) > 1e-3 ? a.x - b.x : a.y - b.y));

    // Vector field grid
    const vfCols = 14, vfRows = 12;
    const vectors = [];
    for (let i = 0; i <= vfCols; i++) {
      const x = xMin + ((i + 0.5) / (vfCols + 1)) * (xMax - xMin);
      for (let j = 0; j <= vfRows; j++) {
        const y = yMin + ((j + 0.5) / (vfRows + 1)) * (yMax - yMin);
        const vx = f(x, y), vy = g(x, y);
        const mag = Math.hypot(vx, vy);
        if (Number.isFinite(mag) && mag > 1e-9) {
          vectors.push({ x, y, vx: vx / mag, vy: vy / mag, rawMag: mag });
        }
      }
    }

    // Nullclines (f=0, g=0)
    const xNullcline = marchingSquaresZero(f, xMin, xMax, yMin, yMax, 40, 40);
    const yNullcline = marchingSquaresZero(g, xMin, xMax, yMin, yMax, 40, 40);

    // RK4 Trajectories
    function integrateFrom(x0, y0) {
      const pts = [{ t: 0, x: x0, y: y0 }];
      let x = x0, y = y0;
      const steps = Math.min(600, Math.round(tMax / dt));
      const padX = (xMax - xMin) * 0.4, padY = (yMax - yMin) * 0.4;
      for (let i = 1; i <= steps; i++) {
        const k1x = f(x, y), k1y = g(x, y);
        const k2x = f(x + 0.5 * dt * k1x, y + 0.5 * dt * k1y);
        const k2y = g(x + 0.5 * dt * k1x, y + 0.5 * dt * k1y);
        const k3x = f(x + 0.5 * dt * k2x, y + 0.5 * dt * k2y);
        const k3y = g(x + 0.5 * dt * k2x, y + 0.5 * dt * k2y);
        const k4x = f(x + dt * k3x, y + dt * k3y);
        const k4y = g(x + dt * k3x, y + dt * k3y);
        x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
        y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
        if (!Number.isFinite(x) || !Number.isFinite(y)) break;
        if (x < xMin - padX || x > xMax + padX || y < yMin - padY || y > yMax + padY) break;
        pts.push({ t: i * dt, x, y });
      }
      return pts;
    }

    const trajectories = seeds.map(([sx, sy]) => ({
      start: [sx, sy],
      points: integrateFrom(sx, sy)
    }));

    return {
      fExpr, gExpr, params, xMin, xMax, yMin, yMax,
      equilibria: eqs,
      vectors,
      xNullcline,
      yNullcline,
      trajectories
    };
  }

  /* ========================================================================
     PUBLIC API
     ======================================================================== */
  global.DynamicsEngine = {
    fmt,
    compileExpr,
    solveLinear1D,
    simulateNonlinear1D,
    computeLogisticBifurcation,
    simulateLinear2D,
    simulateDiscreteSIR,
    simulateDiscreteCompete,
    analyzeODE1D,
    solveNumericalODE1D,
    classifyJacobian2D,
    analyzeODE2D
  };
})(typeof window !== 'undefined' ? window : globalThis);
