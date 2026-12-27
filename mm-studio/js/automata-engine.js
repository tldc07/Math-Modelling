/* ==========================================================================
   Math Modelling Visual Studio — Pure Automata & Formal Languages Engine
   Zero DOM dependencies (runs directly in Browser file:// & Node.js tests).
   Covers:
   - Language operations (Union, Intersect, Diff, Concat, Power L^k, Star L*)
   - HCMUT Regular Expression Parser (+ union, * star, ^+ plus, ^k repeat, ε, ∅)
   - Thompson Regex -> ε-NFA Construction
   - DFA & ε-NFA Step-by-Step Simulator & Batch Verifier
   - Subset Construction (NFA / ε-NFA -> Complete & Partial DFA)
   - DFA Minimization (HCMUT cl_0..cl_n Partition Refinement + Unreachable Prune)
   - Product Automaton (∪, ∩, \, ∘, Complement) & Exact Equivalence + Shortest Counter-Example
   - State Elimination (FA -> Regex / GTG step-by-step + Arden's Lemma)
   - Pumping Lemma Proof Simulator & Regular Constraint -> ILP Flow Encoder
   ========================================================================== */

(function (global) {
  'use strict';

  const EPS = 'ε';
  const EMPTY_SET = '∅';

  function isEpsSymbol(sym) {
    if (sym === null || sym === undefined) return false;
    const s = String(sym).trim();
    return s === '' || s === 'ε' || s === 'ϵ' || s === 'λ' || s.toLowerCase() === 'eps' || s.toLowerCase() === 'lambda';
  }

  /* ========================================================================
     1. STRING SHORTHAND & LANGUAGE OPERATIONS
     ======================================================================== */
  function expandWordShorthand(raw) {
    if (raw === null || raw === undefined) return '';
    let s = String(raw).trim();
    if (!s || isEpsSymbol(s) || s === 'e' || s === '""' || s === "''") return '';
    // Support grouped powers like (ab)^3 or single char powers a^4, b^2
    let guard = 0;
    while (/\([^()]+\)\^\d+/.test(s) && guard++ < 20) {
      s = s.replace(/\(([^()]+)\)\^(\d+)/g, (_, inner, n) => inner.repeat(Math.min(40, parseInt(n, 10))));
    }
    s = s.replace(/([a-zA-Z0-9])\^(\d+)/g, (_, ch, n) => ch.repeat(Math.min(40, parseInt(n, 10))));
    s = s.replace(/[εϵλ]/g, '');
    return s;
  }

  function formatWord(w) {
    return w === '' ? EPS : w;
  }

  function parseWordList(input) {
    if (Array.isArray(input)) {
      return Array.from(new Set(input.map(expandWordShorthand)));
    }
    const raw = String(input || '').replace(/[{}\[\]]/g, '').trim();
    if (!raw) return [];
    const parts = raw.split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
    const out = [];
    const seen = new Set();
    for (const p of parts) {
      const w = expandWordShorthand(p);
      if (!seen.has(w)) { seen.add(w); out.push(w); }
    }
    return out;
  }

  function langUnion(L1, L2) {
    return Array.from(new Set([...L1, ...L2]));
  }

  function langIntersect(L1, L2) {
    const s2 = new Set(L2);
    return L1.filter(w => s2.has(w));
  }

  function langDiff(L1, L2) {
    const s2 = new Set(L2);
    return L1.filter(w => !s2.has(w));
  }

  function langConcat(L1, L2, maxSize = 200) {
    const out = [];
    const seen = new Set();
    for (const u of L1) {
      for (const v of L2) {
        const uv = u + v;
        if (!seen.has(uv)) {
          seen.add(uv);
          out.push(uv);
          if (out.length >= maxSize) return out;
        }
      }
    }
    return out;
  }

  function langPower(L, k, maxSize = 250) {
    const n = Math.max(0, Math.min(8, parseInt(k, 10) || 0));
    if (n === 0) return [''];
    let cur = [''];
    for (let i = 0; i < n; i++) {
      cur = langConcat(cur, L, maxSize);
    }
    return cur;
  }

  function checkWordInStar(L, rawWord) {
    const w = expandWordShorthand(rawWord);
    const nonEmpty = L.filter(x => x.length > 0);
    const n = w.length;
    const dp = new Array(n + 1).fill(false);
    const prev = new Array(n + 1).fill(null);
    dp[0] = true;
    for (let i = 0; i < n; i++) {
      if (!dp[i]) continue;
      for (const tok of nonEmpty) {
        if (w.startsWith(tok, i) && !dp[i + tok.length]) {
          dp[i + tok.length] = true;
          prev[i + tok.length] = { from: i, tok };
        }
      }
    }
    if (!dp[n]) return { word: w, inStar: false, factors: null };
    const factors = [];
    let cur = n;
    while (cur > 0) {
      const p = prev[cur];
      factors.push(p.tok);
      cur = p.from;
    }
    factors.reverse();
    return { word: w, inStar: true, factors };
  }

  function checkWordInPower(L, k, rawWord) {
    const w = expandWordShorthand(rawWord);
    const targetK = Math.max(0, Math.min(12, parseInt(k, 10) || 0));
    const n = w.length;
    // dp[step][pos] = { fromPos, tok }
    const dp = Array.from({ length: targetK + 1 }, () => new Array(n + 1).fill(null));
    dp[0][0] = { start: true };
    for (let step = 0; step < targetK; step++) {
      for (let i = 0; i <= n; i++) {
        if (!dp[step][i]) continue;
        for (const tok of L) {
          if (w.startsWith(tok, i) && !dp[step + 1][i + tok.length]) {
            dp[step + 1][i + tok.length] = { from: i, tok };
          }
        }
      }
    }
    if (!dp[targetK][n]) return { word: w, k: targetK, inPower: false, factors: null };
    const factors = [];
    let pos = n;
    for (let step = targetK; step > 0; step--) {
      const rec = dp[step][pos];
      factors.push(rec.tok);
      pos = rec.from;
    }
    factors.reverse();
    return { word: w, k: targetK, inPower: true, factors };
  }

  /* ========================================================================
     2. HCMUT REGULAR EXPRESSION PARSER & THOMPSON NFA COMPILER
     ======================================================================== */
  function preprocessRegex(raw) {
    let s = String(raw || '').trim();
    if (!s) return EPS;
    // Normalize brackets, unicode operators, spaces
    s = s.replace(/\[/g, '(').replace(/\]/g, ')')
         .replace(/\{/g, '(').replace(/\}/g, ')')
         .replace(/[·•.]/g, '')
         .replace(/\|/g, '+')
         .replace(/ϵ|λ/g, EPS)
         .replace(/∅/g, EMPTY_SET)
         .replace(/⁺/g, '^+')
         .replace(/∗/g, '*')
         .replace(/\s+/g, '');
    // Replace word tokens eps / empty
    s = s.replace(/empty/gi, EMPTY_SET).replace(/eps/gi, EPS);
    return s;
  }

  function tokenizeRegex(raw) {
    const s = preprocessRegex(raw);
    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === '(') { tokens.push({ type: 'LPAREN' }); i++; }
      else if (ch === ')') { tokens.push({ type: 'RPAREN' }); i++; }
      else if (ch === '+') {
        // In HCMUT notation '+' is UNION unless preceded by '^' (handled below)
        tokens.push({ type: 'UNION' }); i++;
      } else if (ch === '*') {
        tokens.push({ type: 'STAR' }); i++;
      } else if (ch === '?') {
        tokens.push({ type: 'OPT' }); i++;
      } else if (ch === '^') {
        // Postfix exponent: ^+, ^*, ^2, ^2*, ^(2*)
        i++;
        if (i < s.length && s[i] === '+') {
          tokens.push({ type: 'PLUS' }); i++;
        } else if (i < s.length && s[i] === '*') {
          tokens.push({ type: 'STAR' }); i++;
        } else if (i < s.length && s[i] === '(') {
          const end = s.indexOf(')', i);
          const inner = end > i ? s.slice(i + 1, end) : '';
          i = end > i ? end + 1 : s.length;
          if (/^\d+\*$/.test(inner)) {
            tokens.push({ type: 'POW', value: parseInt(inner, 10) });
            tokens.push({ type: 'STAR' });
          } else if (/^\d+\+$/.test(inner)) {
            tokens.push({ type: 'POW', value: parseInt(inner, 10) });
            tokens.push({ type: 'PLUS' });
          } else if (/^\d+$/.test(inner)) {
            tokens.push({ type: 'POW', value: parseInt(inner, 10) });
          } else if (inner === '+') {
            tokens.push({ type: 'PLUS' });
          } else if (inner === '*') {
            tokens.push({ type: 'STAR' });
          }
        } else {
          let num = '';
          while (i < s.length && /\d/.test(s[i])) { num += s[i]; i++; }
          if (num) {
            tokens.push({ type: 'POW', value: Math.min(20, parseInt(num, 10)) });
            if (i < s.length && s[i] === '*') { tokens.push({ type: 'STAR' }); i++; }
            else if (i < s.length && s[i] === '+') { tokens.push({ type: 'PLUS' }); i++; }
          }
        }
      } else if (ch === EPS) {
        tokens.push({ type: 'EPS' }); i++;
      } else if (ch === EMPTY_SET) {
        tokens.push({ type: 'EMPTY' }); i++;
      } else if (/[a-zA-Z0-9_]/.test(ch)) {
        tokens.push({ type: 'SYM', value: ch }); i++;
      } else {
        throw new Error(`Ký tự không hợp lệ trong biểu thức chính quy: "${ch}"`);
      }
    }
    return tokens;
  }

  function parseRegex(raw) {
    const tokens = tokenizeRegex(raw);
    if (tokens.length === 0) return { type: 'EPS' };
    let pos = 0;

    function peek() { return tokens[pos] || null; }
    function consume() { return tokens[pos++]; }

    function parseUnion() {
      let left = parseConcat();
      while (peek() && peek().type === 'UNION') {
        consume();
        const right = parseConcat();
        left = { type: 'UNION', left, right };
      }
      return left;
    }

    function canStartAtom(tok) {
      return tok && (tok.type === 'SYM' || tok.type === 'EPS' || tok.type === 'EMPTY' || tok.type === 'LPAREN');
    }

    function parseConcat() {
      let left = parsePostfix();
      while (canStartAtom(peek())) {
        const right = parsePostfix();
        left = { type: 'CONCAT', left, right };
      }
      return left;
    }

    function parsePostfix() {
      let node = parseAtom();
      while (peek() && (peek().type === 'STAR' || peek().type === 'PLUS' || peek().type === 'OPT' || peek().type === 'POW')) {
        const t = consume();
        if (t.type === 'STAR') node = { type: 'STAR', expr: node };
        else if (t.type === 'PLUS') node = { type: 'PLUS', expr: node };
        else if (t.type === 'OPT') node = { type: 'UNION', left: node, right: { type: 'EPS' } };
        else if (t.type === 'POW') node = { type: 'POW', expr: node, count: t.value };
      }
      return node;
    }

    function parseAtom() {
      const t = peek();
      if (!t) throw new Error('Biểu thức chính quy kết thúc đột ngột (thiếu toán hạng).');
      if (t.type === 'SYM') { consume(); return { type: 'SYM', value: t.value }; }
      if (t.type === 'EPS') { consume(); return { type: 'EPS' }; }
      if (t.type === 'EMPTY') { consume(); return { type: 'EMPTY' }; }
      if (t.type === 'LPAREN') {
        consume();
        const inner = parseUnion();
        if (!peek() || peek().type !== 'RPAREN') {
          throw new Error('Thiếu dấu ngoặc đóng ")" trong biểu thức chính quy.');
        }
        consume();
        return inner;
      }
      throw new Error(`Không mong đợi toán tử "${t.type}" tại vị trí ${pos}.`);
    }

    const ast = parseUnion();
    if (pos < tokens.length) {
      throw new Error(`Dư ký tự "${tokens[pos].type}" tại vị trí ${pos}.`);
    }
    return ast;
  }

  function collectAlphabetFromAST(ast, set = new Set()) {
    if (!ast) return set;
    if (ast.type === 'SYM') set.add(ast.value);
    if (ast.left) collectAlphabetFromAST(ast.left, set);
    if (ast.right) collectAlphabetFromAST(ast.right, set);
    if (ast.expr) collectAlphabetFromAST(ast.expr, set);
    return set;
  }

  function regexToNFA(regexStr, explicitAlphabet = null) {
    const ast = parseRegex(regexStr);
    const alphaSet = collectAlphabetFromAST(ast);
    if (Array.isArray(explicitAlphabet)) explicitAlphabet.forEach(a => alphaSet.add(a));
    const alphabet = Array.from(alphaSet).sort();
    if (alphabet.length === 0) alphabet.push('a');

    let nextId = 0;
    const transitions = [];
    const states = [];

    function newState() {
      const id = `s${nextId++}`;
      states.push(id);
      return id;
    }
    function addEdge(from, symbol, to) {
      transitions.push({ from, symbol, to });
    }

    function build(node) {
      if (node.type === 'EMPTY') {
        const s = newState(), e = newState();
        return { start: s, end: e };
      }
      if (node.type === 'EPS') {
        const s = newState(), e = newState();
        addEdge(s, EPS, e);
        return { start: s, end: e };
      }
      if (node.type === 'SYM') {
        const s = newState(), e = newState();
        addEdge(s, node.value, e);
        return { start: s, end: e };
      }
      if (node.type === 'CONCAT') {
        const a = build(node.left);
        const b = build(node.right);
        addEdge(a.end, EPS, b.start);
        return { start: a.start, end: b.end };
      }
      if (node.type === 'UNION') {
        const s = newState(), e = newState();
        const a = build(node.left);
        const b = build(node.right);
        addEdge(s, EPS, a.start);
        addEdge(s, EPS, b.start);
        addEdge(a.end, EPS, e);
        addEdge(b.end, EPS, e);
        return { start: s, end: e };
      }
      if (node.type === 'STAR') {
        const s = newState(), e = newState();
        const a = build(node.expr);
        addEdge(s, EPS, a.start);
        addEdge(s, EPS, e);
        addEdge(a.end, EPS, a.start);
        addEdge(a.end, EPS, e);
        return { start: s, end: e };
      }
      if (node.type === 'PLUS') {
        const s = newState(), e = newState();
        const a = build(node.expr);
        addEdge(s, EPS, a.start);
        addEdge(a.end, EPS, a.start);
        addEdge(a.end, EPS, e);
        return { start: s, end: e };
      }
      if (node.type === 'POW') {
        if (node.count === 0) {
          const s = newState(), e = newState();
          addEdge(s, EPS, e);
          return { start: s, end: e };
        }
        let cur = build(node.expr);
        for (let i = 1; i < node.count; i++) {
          const nxt = build(node.expr);
          addEdge(cur.end, EPS, nxt.start);
          cur = { start: cur.start, end: nxt.end };
        }
        return cur;
      }
      throw new Error('Unknown AST node: ' + node.type);
    }

    const frag = build(ast);
    return normalizeFA({
      name: `ε-NFA(${regexStr})`,
      states,
      alphabet,
      start: frag.start,
      accept: [frag.end],
      transitions
    });
  }

  /* ========================================================================
     3. FINITE AUTOMATON NORMALIZER & DSL PARSER
     ======================================================================== */
  function normalizeFA(raw) {
    const stateSet = new Set(Array.isArray(raw.states) ? raw.states.map(String) : []);
    const starts = Array.isArray(raw.starts) && raw.starts.length
      ? raw.starts.map(String)
      : (raw.start !== undefined && raw.start !== null ? [String(raw.start)] : []);
    starts.forEach(s => stateSet.add(s));
    const acceptSet = new Set(Array.isArray(raw.accept) ? raw.accept.map(String) : []);
    acceptSet.forEach(s => stateSet.add(s));

    const alphaSet = new Set(Array.isArray(raw.alphabet) ? raw.alphabet.map(String).filter(x => !isEpsSymbol(x)) : []);
    const transitions = [];
    const seenEdge = new Set();

    for (const tr of (raw.transitions || [])) {
      const from = String(tr.from).trim();
      const to = String(tr.to).trim();
      const sym = isEpsSymbol(tr.symbol) ? EPS : String(tr.symbol).trim();
      stateSet.add(from);
      stateSet.add(to);
      if (sym !== EPS) alphaSet.add(sym);
      const key = `${from}\0${sym}\0${to}`;
      if (!seenEdge.has(key)) {
        seenEdge.add(key);
        transitions.push({ from, symbol: sym, to });
      }
    }

    const states = Array.from(stateSet);
    const alphabet = Array.from(alphaSet).sort();
    const start = starts[0] || states[0] || 'q0';

    return {
      name: raw.name || 'Finite Automaton',
      states,
      alphabet,
      start,
      starts: starts.length ? starts : [start],
      accept: states.filter(s => acceptSet.has(s)),
      transitions,
      positions: raw.positions || null
    };
  }

  function parseFADSL(dslText, name = 'Custom FA') {
    const lines = String(dslText || '').split(/\r?\n/);
    const states = [];
    const alphabet = [];
    let starts = [];
    let accept = [];
    const transitions = [];

    for (let rawLine of lines) {
      const line = rawLine.replace(/#.*$/, '').trim();
      if (!line) continue;
      const lower = line.toLowerCase();
      if (lower.startsWith('states:')) {
        line.slice(7).split(/[\s,;]+/).filter(Boolean).forEach(s => states.push(s));
        continue;
      }
      if (lower.startsWith('alphabet:')) {
        line.slice(9).split(/[\s,;]+/).filter(Boolean).forEach(a => alphabet.push(a));
        continue;
      }
      if (lower.startsWith('start:') || lower.startsWith('starts:')) {
        const idx = line.indexOf(':');
        starts = line.slice(idx + 1).split(/[\s,;]+/).filter(Boolean);
        continue;
      }
      if (lower.startsWith('accept:') || lower.startsWith('final:')) {
        const idx = line.indexOf(':');
        accept = line.slice(idx + 1).split(/[\s,;]+/).filter(Boolean);
        continue;
      }
      // Transition formats:
      // 1) q0 --a,b--> q1
      // 2) q0, a -> q1
      let m = line.match(/^([^\s\-]+)\s*--\s*([^>]+?)\s*-->\s*([^\s]+)$/);
      if (!m) {
        m = line.match(/^([^\s,]+)\s*,\s*([^\-]+?)\s*->\s*([^\s]+)$/);
      }
      if (m) {
        const from = m[1].trim();
        const syms = m[2].split(/[,;]+/).map(x => x.trim()).filter(x => x.length > 0);
        const targets = m[3].split(/[,;]+/).map(x => x.trim()).filter(Boolean);
        for (const sym of syms) {
          for (const to of targets) {
            transitions.push({ from, symbol: isEpsSymbol(sym) ? EPS : sym, to });
          }
        }
      }
    }
    if (states.length === 0 && transitions.length === 0) {
      throw new Error('Chưa có trạng thái hoặc cung chuyển nào hợp lệ.');
    }
    return normalizeFA({ name, states, alphabet, starts, accept, transitions });
  }

  function faToDSL(fa) {
    const f = normalizeFA(fa);
    const lines = [];
    lines.push(`states: ${f.states.join(', ')}`);
    lines.push(`alphabet: ${f.alphabet.join(', ')}`);
    lines.push(`start: ${f.starts.join(', ')}`);
    lines.push(`accept: ${f.accept.join(', ')}`);
    // Group transitions by (from, to)
    const grouped = new Map();
    for (const tr of f.transitions) {
      const k = `${tr.from}\0${tr.to}`;
      if (!grouped.has(k)) grouped.set(k, []);
      grouped.get(k).push(tr.symbol);
    }
    for (const [k, syms] of grouped.entries()) {
      const [from, to] = k.split('\0');
      lines.push(`${from} --${syms.join(',')}--> ${to}`);
    }
    return lines.join('\n');
  }

  function buildTransitionMap(fa) {
    const map = {};
    for (const s of fa.states) map[s] = {};
    for (const tr of fa.transitions) {
      if (!map[tr.from]) map[tr.from] = {};
      if (!map[tr.from][tr.symbol]) map[tr.from][tr.symbol] = [];
      if (!map[tr.from][tr.symbol].includes(tr.to)) {
        map[tr.from][tr.symbol].push(tr.to);
      }
    }
    return map;
  }

  function analyzeFA(rawFA) {
    const fa = normalizeFA(rawFA);
    const tmap = buildTransitionMap(fa);
    const hasEps = fa.transitions.some(t => t.symbol === EPS);
    const multiStart = fa.starts.length > 1;
    const nonDetReasons = [];
    const missingTransitions = [];

    if (multiStart) {
      nonDetReasons.push(`Có ${fa.starts.length} trạng thái khởi đầu: {${fa.starts.join(', ')}}`);
    }
    if (hasEps) {
      const epsStates = Array.from(new Set(fa.transitions.filter(t => t.symbol === EPS).map(t => t.from)));
      nonDetReasons.push(`Có cung chuyển rỗng (${EPS}-transition) xuất phát từ: ${epsStates.join(', ')}`);
    }
    for (const s of fa.states) {
      for (const a of fa.alphabet) {
        const dests = (tmap[s] && tmap[s][a]) || [];
        if (dests.length > 1) {
          nonDetReasons.push(`Tại trạng thái ${s} khi đọc '${a}' có ${dests.length} đích: {${dests.join(', ')}}`);
        } else if (dests.length === 0) {
          missingTransitions.push({ state: s, symbol: a });
        }
      }
    }

    const isNFA = nonDetReasons.length > 0;
    const isCompleteDFA = !isNFA && missingTransitions.length === 0;
    const kind = hasEps ? 'ε-NFA' : (isNFA ? 'NFA' : (isCompleteDFA ? 'DFA đầy đủ (Complete DFA)' : 'DFA chưa đầy đủ (Partial DFA)'));
    return { kind, isNFA, hasEps, isCompleteDFA, nonDetReasons, missingTransitions };
  }

  /* ========================================================================
     4. ε-CLOSURE, MOVE & STEP-BY-STEP FA SIMULATOR
     ======================================================================== */
  function epsClosure(fa, stateList, tmap = null) {
    const tm = tmap || buildTransitionMap(fa);
    const visited = new Set(stateList);
    const stack = [...stateList];
    const epsEdges = [];
    while (stack.length > 0) {
      const u = stack.pop();
      const nexts = (tm[u] && tm[u][EPS]) || [];
      for (const v of nexts) {
        epsEdges.push({ from: u, symbol: EPS, to: v });
        if (!visited.has(v)) {
          visited.add(v);
          stack.push(v);
        }
      }
    }
    // Sort consistently by fa.states order
    const order = new Map(fa.states.map((s, idx) => [s, idx]));
    const sorted = Array.from(visited).sort((a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999));
    return { states: sorted, epsEdges };
  }

  function moveStates(fa, stateList, symbol, tmap = null) {
    const tm = tmap || buildTransitionMap(fa);
    const res = new Set();
    const edges = [];
    for (const u of stateList) {
      const nexts = (tm[u] && tm[u][symbol]) || [];
      for (const v of nexts) {
        res.add(v);
        edges.push({ from: u, symbol, to: v });
      }
    }
    const order = new Map(fa.states.map((s, idx) => [s, idx]));
    const sorted = Array.from(res).sort((a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999));
    return { states: sorted, edges };
  }

  function traceFA(rawFA, rawWord) {
    const fa = normalizeFA(rawFA);
    const tmap = buildTransitionMap(fa);
    const word = expandWordShorthand(rawWord);
    const acceptSet = new Set(fa.accept);
    const steps = [];

    const initCl = epsClosure(fa, fa.starts, tmap);
    steps.push({
      step: 0,
      symbol: null,
      prefix: '',
      fromStates: [...fa.starts],
      movedStates: [...fa.starts],
      activeStates: initCl.states,
      firedEdges: initCl.epsEdges,
      hasAccept: initCl.states.some(s => acceptSet.has(s)),
      dead: initCl.states.length === 0
    });

    let current = initCl.states;
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      const mv = moveStates(fa, current, ch, tmap);
      const cl = epsClosure(fa, mv.states, tmap);
      steps.push({
        step: i + 1,
        symbol: ch,
        prefix: word.slice(0, i + 1),
        fromStates: [...current],
        movedStates: mv.states,
        activeStates: cl.states,
        firedEdges: [...mv.edges, ...cl.epsEdges],
        hasAccept: cl.states.some(s => acceptSet.has(s)),
        dead: cl.states.length === 0
      });
      current = cl.states;
    }

    const last = steps[steps.length - 1];
    const acceptingReached = last.activeStates.filter(s => acceptSet.has(s));
    return {
      fa,
      word,
      accepted: acceptingReached.length > 0,
      acceptingReached,
      steps
    };
  }

  function batchTestFA(rawFA, words) {
    const fa = normalizeFA(rawFA);
    const list = Array.isArray(words) ? words : parseWordList(words);
    return list.map(raw => {
      const tr = traceFA(fa, raw);
      const finalStates = tr.steps[tr.steps.length - 1].activeStates;
      return {
        raw,
        word: tr.word,
        accepted: tr.accepted,
        finalStates
      };
    });
  }

  /* ========================================================================
     5. SUBSET CONSTRUCTION: NFA / ε-NFA -> DFA (DETERMINISATION)
     ======================================================================== */
  function subsetName(states) {
    if (!states || states.length === 0) return EMPTY_SET;
    return `{${states.join(',')}}`;
  }

  function nfaToDFA(rawFA, opts = {}) {
    const includeDeadState = opts.includeDeadState !== false;
    const maxStates = opts.maxStates || 64;
    const fa = normalizeFA(rawFA);
    const tmap = buildTransitionMap(fa);
    const acceptSet = new Set(fa.accept);

    const initCl = epsClosure(fa, fa.starts, tmap).states;
    const startKey = subsetName(initCl);
    const queue = [initCl];
    const discovered = new Map(); // key -> { name, members, isAccept, isDead }
    const steps = [];
    const transitions = [];

    function register(members) {
      const key = subsetName(members);
      if (!discovered.has(key)) {
        const info = {
          name: key,
          members: [...members],
          isAccept: members.some(s => acceptSet.has(s)),
          isDead: members.length === 0
        };
        discovered.set(key, info);
        if (discovered.size <= maxStates) queue.push(members);
      }
      return key;
    }

    discovered.set(startKey, {
      name: startKey,
      members: [...initCl],
      isAccept: initCl.some(s => acceptSet.has(s)),
      isDead: initCl.length === 0
    });

    let qIdx = 0;
    while (qIdx < queue.length && steps.length < maxStates) {
      const curMembers = queue[qIdx++];
      const curKey = subsetName(curMembers);
      const rowMoves = {};
      const newDiscovered = [];

      for (const a of fa.alphabet) {
        const mv = moveStates(fa, curMembers, a, tmap).states;
        const cl = epsClosure(fa, mv, tmap).states;
        const targetKey = subsetName(cl);
        const existed = discovered.has(targetKey);
        if (cl.length > 0 || includeDeadState) {
          if (!existed) {
            register(cl);
            newDiscovered.push(targetKey);
          }
          transitions.push({ from: curKey, symbol: a, to: targetKey });
        }
        rowMoves[a] = { moved: mv, closure: cl, target: targetKey, isNew: !existed && (cl.length > 0 || includeDeadState) };
      }

      steps.push({
        step: steps.length + 1,
        state: curKey,
        members: curMembers,
        isStart: curKey === startKey,
        isAccept: curMembers.some(s => acceptSet.has(s)),
        isDead: curMembers.length === 0,
        moves: rowMoves,
        newDiscovered
      });
    }

    const dfaStates = Array.from(discovered.keys());
    const dfaAccept = dfaStates.filter(k => discovered.get(k).isAccept);
    const dfa = normalizeFA({
      name: `DFA(${fa.name})`,
      states: dfaStates,
      alphabet: fa.alphabet,
      start: startKey,
      accept: dfaAccept,
      transitions
    });

    // Also compute both counts (with & without dead state)
    const hasDead = dfaStates.includes(EMPTY_SET);
    const stateCountWithDead = hasDead ? dfaStates.length : (
      steps.some(st => fa.alphabet.some(a => st.moves[a].closure.length === 0)) ? dfaStates.length + 1 : dfaStates.length
    );
    const stateCountWithoutDead = hasDead ? dfaStates.length - 1 : dfaStates.length;

    return {
      nfa: fa,
      dfa,
      steps,
      includeDeadState,
      truncated: discovered.size > maxStates,
      stateCount: dfaStates.length,
      stateCountWithDead,
      stateCountWithoutDead
    };
  }

  /* ========================================================================
     6. DFA MINIMIZATION (EXACT HCMUT cl_0..cl_n PARTITION REFINEMENT)
     ======================================================================== */
  function completeDFA(rawFA) {
    const fa = normalizeFA(rawFA);
    const analysis = analyzeFA(fa);
    if (analysis.isNFA) {
      return nfaToDFA(fa, { includeDeadState: true }).dfa;
    }
    if (analysis.isCompleteDFA) return fa;
    const deadName = fa.states.includes(EMPTY_SET) ? 'DEAD' : EMPTY_SET;
    const tmap = buildTransitionMap(fa);
    const transitions = [...fa.transitions];
    let needDead = false;
    for (const s of fa.states) {
      for (const a of fa.alphabet) {
        if (!tmap[s][a] || tmap[s][a].length === 0) {
          needDead = true;
          transitions.push({ from: s, symbol: a, to: deadName });
        }
      }
    }
    if (!needDead) return fa;
    for (const a of fa.alphabet) {
      transitions.push({ from: deadName, symbol: a, to: deadName });
    }
    return normalizeFA({
      name: fa.name,
      states: [...fa.states, deadName],
      alphabet: fa.alphabet,
      start: fa.start,
      accept: fa.accept,
      transitions
    });
  }

  function minimizeDFA(rawFA) {
    const fullDFA = completeDFA(rawFA);
    const tmap = buildTransitionMap(fullDFA);

    // Step 1: Reachable states via BFS from start
    const reachable = [];
    const seen = new Set([fullDFA.start]);
    const queue = [fullDFA.start];
    while (queue.length > 0) {
      const u = queue.shift();
      reachable.push(u);
      for (const a of fullDFA.alphabet) {
        const v = (tmap[u] && tmap[u][a] && tmap[u][a][0]) || null;
        if (v && !seen.has(v)) {
          seen.add(v);
          queue.push(v);
        }
      }
    }
    // Preserve original state order among reachable states
    const orderedReachable = fullDFA.states.filter(s => seen.has(s));
    const unreachable = fullDFA.states.filter(s => !seen.has(s));
    const acceptSet = new Set(fullDFA.accept);

    // Step 2: HCMUT cl_0..cl_n table iteration
    // cl_0: non-accept = 1, accept = 2 (if both exist; else all 1)
    const hasNonAccept = orderedReachable.some(s => !acceptSet.has(s));
    const hasAccept = orderedReachable.some(s => acceptSet.has(s));
    let curClass = {};
    for (const s of orderedReachable) {
      if (hasNonAccept && hasAccept) {
        curClass[s] = acceptSet.has(s) ? 2 : 1;
      } else {
        curClass[s] = 1;
      }
    }

    const iterations = [];
    let iterIdx = 0;
    while (iterIdx < 50) {
      const rows = [];
      const sigToNewClass = new Map();
      const nextClass = {};
      let nextId = 1;

      for (const s of orderedReachable) {
        const destClasses = {};
        const sigParts = [curClass[s]];
        for (const a of fullDFA.alphabet) {
          const dest = tmap[s][a][0];
          destClasses[a] = { dest, cl: curClass[dest] };
          sigParts.push(curClass[dest]);
        }
        const sig = sigParts.join('|');
        if (!sigToNewClass.has(sig)) {
          sigToNewClass.set(sig, nextId++);
        }
        nextClass[s] = sigToNewClass.get(sig);
        rows.push({
          state: s,
          isStart: s === fullDFA.start,
          isAccept: acceptSet.has(s),
          clPrev: curClass[s],
          destClasses,
          clNext: nextClass[s]
        });
      }

      const prevCount = new Set(Object.values(curClass)).size;
      const nextCount = nextId - 1;
      const converged = prevCount === nextCount;

      iterations.push({
        round: iterIdx,
        prevClassCount: prevCount,
        nextClassCount: nextCount,
        converged,
        rows
      });

      curClass = nextClass;
      iterIdx++;
      if (converged) break;
    }

    // Group states by final class id
    const groupsMap = new Map();
    for (const s of orderedReachable) {
      const cid = curClass[s];
      if (!groupsMap.has(cid)) groupsMap.set(cid, []);
      groupsMap.get(cid).push(s);
    }

    const sortedGroups = Array.from(groupsMap.entries()).sort((a, b) => a[0] - b[0]);
    const rawLabels = sortedGroups.map(([, members]) =>
      members.length === 1 ? members[0] : `{${members.join(',')}}`
    );
    // Use clean q0, q1, ... (and ∅ for dead state) whenever raw merged labels are overly long
    // or nested (e.g., from regexToNFA -> nfaToDFA or productDFA), preserving short textbook labels like {0,5,8}
    const useCompactNames = rawLabels.some(lbl => lbl.length > 10 || /\{.*\{|\(.*\{/.test(lbl));

    const classGroups = [];
    const cidToName = {};
    let qCounter = 0;
    let deadUsed = false;
    const stateTooltips = {};

    // Order start group first when compact-naming so start state is always q0
    const orderedGroups = useCompactNames
      ? [...sortedGroups].sort((a, b) => {
          const aStart = a[1].includes(fullDFA.start) ? 0 : 1;
          const bStart = b[1].includes(fullDFA.start) ? 0 : 1;
          return aStart - bStart || a[0] - b[0];
        })
      : sortedGroups;

    for (const [cid, members] of orderedGroups) {
      const fullLabel = members.length === 1 ? members[0] : `{${members.join(',')}}`;
      const isDead = members.every(m => !acceptSet.has(m)) &&
                     fullDFA.alphabet.every(a => curClass[tmap[members[0]][a][0]] === cid);
      let label = fullLabel;
      if (useCompactNames) {
        if (isDead && !deadUsed) {
          label = EMPTY_SET;
          deadUsed = true;
        } else {
          label = `q${qCounter++}`;
        }
      }
      cidToName[cid] = label;
      stateTooltips[label] = fullLabel;
      classGroups.push({
        id: cid,
        name: label,
        fullLabel,
        members,
        isStart: members.includes(fullDFA.start),
        isAccept: members.some(m => acceptSet.has(m)),
        isDead
      });
    }

    const minStates = classGroups.map(g => g.name);
    const minStart = cidToName[curClass[fullDFA.start]];
    const minAccept = classGroups.filter(g => g.isAccept).map(g => g.name);
    const minTrans = [];
    for (const g of classGroups) {
      const rep = g.members[0];
      for (const a of fullDFA.alphabet) {
        const targetCid = curClass[tmap[rep][a][0]];
        minTrans.push({ from: g.name, symbol: a, to: cidToName[targetCid] });
      }
    }

    const minDFA = normalizeFA({
      name: `minDFA(${fullDFA.name})`,
      states: minStates,
      alphabet: fullDFA.alphabet,
      start: minStart,
      accept: minAccept,
      transitions: minTrans
    });
    minDFA.stateTooltips = stateTooltips;

    const deadCount = classGroups.filter(g => g.isDead).length;

    return {
      inputDFA: fullDFA,
      reachable: orderedReachable,
      unreachable,
      iterations,
      classGroups,
      minDFA,
      stateCount: minStates.length,
      stateCountNoDead: minStates.length - deadCount
    };
  }

  /* ========================================================================
     7. PRODUCT AUTOMATON, CLOSURE OPERATIONS & EXACT EQUIVALENCE CHECKER
     ======================================================================== */
  function toCompleteDFAOver(target, sharedAlphabet) {
    let fa;
    if (typeof target === 'string') {
      fa = regexToNFA(target, sharedAlphabet);
    } else {
      fa = normalizeFA({ ...target, alphabet: Array.from(new Set([...(target.alphabet || []), ...sharedAlphabet])).sort() });
    }
    return completeDFA(fa);
  }

  function extractAlphabet(target) {
    if (typeof target === 'string') {
      return Array.from(collectAlphabetFromAST(parseRegex(target)));
    }
    return normalizeFA(target).alphabet;
  }

  function productDFA(target1, target2, op = 'intersect', minimizeResult = true) {
    const sharedAlpha = Array.from(new Set([...extractAlphabet(target1), ...extractAlphabet(target2)])).sort();
    if (sharedAlpha.length === 0) sharedAlpha.push('a');
    const d1 = toCompleteDFAOver(target1, sharedAlpha);
    const d2 = toCompleteDFAOver(target2, sharedAlpha);
    const tm1 = buildTransitionMap(d1);
    const tm2 = buildTransitionMap(d2);
    const f1 = new Set(d1.accept);
    const f2 = new Set(d2.accept);

    const startPair = `(${d1.start},${d2.start})`;
    const queue = [[d1.start, d2.start]];
    const seen = new Set([startPair]);
    const states = [];
    const accept = [];
    const transitions = [];

    function isAcc(p, q) {
      const a1 = f1.has(p), a2 = f2.has(q);
      if (op === 'union') return a1 || a2;
      if (op === 'intersect') return a1 && a2;
      if (op === 'diff') return a1 && !a2;
      if (op === 'symdiff') return a1 !== a2;
      return a1 && a2;
    }

    while (queue.length > 0 && states.length < 120) {
      const [p, q] = queue.shift();
      const name = `(${p},${q})`;
      states.push(name);
      if (isAcc(p, q)) accept.push(name);
      for (const a of sharedAlpha) {
        const np = tm1[p][a][0];
        const nq = tm2[q][a][0];
        const nname = `(${np},${nq})`;
        transitions.push({ from: name, symbol: a, to: nname });
        if (!seen.has(nname)) {
          seen.add(nname);
          queue.push([np, nq]);
        }
      }
    }

    const rawProd = normalizeFA({
      name: `${d1.name} ${op} ${d2.name}`,
      states,
      alphabet: sharedAlpha,
      start: startPair,
      accept,
      transitions
    });

    const minRes = minimizeResult ? minimizeDFA(rawProd) : null;
    return {
      d1, d2, op, sharedAlphabet: sharedAlpha,
      product: rawProd,
      minimized: minRes ? minRes.minDFA : rawProd,
      minDetail: minRes
    };
  }

  function complementDFA(target, explicitAlpha = null) {
    const alpha = explicitAlpha || extractAlphabet(target);
    const d = toCompleteDFAOver(target, alpha);
    const acc = new Set(d.accept);
    const comp = normalizeFA({
      name: `Complement(${d.name})`,
      states: d.states,
      alphabet: d.alphabet,
      start: d.start,
      accept: d.states.filter(s => !acc.has(s)),
      transitions: d.transitions
    });
    return { dfa: comp, minimized: minimizeDFA(comp).minDFA };
  }

  function concatAutomata(target1, target2) {
    const sharedAlpha = Array.from(new Set([...extractAlphabet(target1), ...extractAlphabet(target2)])).sort();
    const d1 = toCompleteDFAOver(target1, sharedAlpha);
    const d2 = toCompleteDFAOver(target2, sharedAlpha);
    const states = [...d1.states.map(s => `A:${s}`), ...d2.states.map(s => `B:${s}`)];
    const transitions = [
      ...d1.transitions.map(t => ({ from: `A:${t.from}`, symbol: t.symbol, to: `A:${t.to}` })),
      ...d2.transitions.map(t => ({ from: `B:${t.from}`, symbol: t.symbol, to: `B:${t.to}` })),
      ...d1.accept.map(a => ({ from: `A:${a}`, symbol: EPS, to: `B:${d2.start}` }))
    ];
    const nfa = normalizeFA({
      name: `${d1.name} ∘ ${d2.name}`,
      states,
      alphabet: sharedAlpha,
      start: `A:${d1.start}`,
      accept: d2.accept.map(s => `B:${s}`),
      transitions
    });
    const dfaRes = nfaToDFA(nfa, { includeDeadState: true });
    const minRes = minimizeDFA(dfaRes.dfa);
    return { nfa, dfa: dfaRes.dfa, minimized: minRes.minDFA, minDetail: minRes };
  }

  function findShortestInDiff(d1, d2, checkFn) {
    const tm1 = buildTransitionMap(d1);
    const tm2 = buildTransitionMap(d2);
    const f1 = new Set(d1.accept);
    const f2 = new Set(d2.accept);
    const queue = [{ p: d1.start, q: d2.start, word: '' }];
    const seen = new Set([`${d1.start}\0${d2.start}`]);
    while (queue.length > 0) {
      const { p, q, word } = queue.shift();
      if (checkFn(f1.has(p), f2.has(q))) {
        return { word, in1: f1.has(p), in2: f2.has(q) };
      }
      for (const a of d1.alphabet) {
        const np = tm1[p][a][0];
        const nq = tm2[q][a][0];
        const k = `${np}\0${nq}`;
        if (!seen.has(k)) {
          seen.add(k);
          queue.push({ p: np, q: nq, word: word + a });
        }
      }
    }
    return null;
  }

  function checkEquivalence(target1, target2, explicitAlpha = null) {
    const sharedAlpha = Array.from(new Set([
      ...(explicitAlpha || []),
      ...extractAlphabet(target1),
      ...extractAlphabet(target2)
    ])).sort();
    if (sharedAlpha.length === 0) sharedAlpha.push('a');

    const d1 = minimizeDFA(toCompleteDFAOver(target1, sharedAlpha)).minDFA;
    const d2 = minimizeDFA(toCompleteDFAOver(target2, sharedAlpha)).minDFA;

    const ceSym = findShortestInDiff(d1, d2, (a1, a2) => a1 !== a2);
    const ce1Not2 = findShortestInDiff(d1, d2, (a1, a2) => a1 && !a2);
    const ce2Not1 = findShortestInDiff(d1, d2, (a1, a2) => !a1 && a2);

    return {
      equivalent: ceSym === null,
      subset1In2: ce1Not2 === null,
      subset2In1: ce2Not1 === null,
      counterExample: ceSym ? ceSym.word : null,
      counterExampleIn1: ceSym ? ceSym.in1 : null,
      counterExampleIn2: ceSym ? ceSym.in2 : null,
      ce1Not2: ce1Not2 ? ce1Not2.word : null,
      ce2Not1: ce2Not1 ? ce2Not1.word : null,
      sharedAlphabet: sharedAlpha,
      minDFA1: d1,
      minDFA2: d2
    };
  }

  function sampleAcceptedWords(rawFA, maxWords = 10, maxLen = 8) {
    const fa = minimizeDFA(rawFA).minDFA;
    const tmap = buildTransitionMap(fa);
    const acceptSet = new Set(fa.accept);
    const results = [];
    const queue = [{ state: fa.start, word: '' }];
    let visitedNodes = 0;
    while (queue.length > 0 && results.length < maxWords && visitedNodes < 3000) {
      const { state, word } = queue.shift();
      visitedNodes++;
      if (acceptSet.has(state)) results.push(word);
      if (word.length < maxLen) {
        for (const a of fa.alphabet) {
          const nxt = tmap[state][a][0];
          queue.push({ state: nxt, word: word + a });
        }
      }
    }
    return results;
  }

  /* ========================================================================
     8. FA -> REGULAR EXPRESSION (STATE ELIMINATION / GTG + ARDEN'S LEMMA)
     ======================================================================== */
  function isTopLevelUnion(r) {
    let depth = 0;
    for (let i = 0; i < r.length; i++) {
      if (r[i] === '(') depth++;
      else if (r[i] === ')') depth--;
      else if (r[i] === '+' && depth === 0) return true;
    }
    return false;
  }

  function stripOuterParens(r) {
    let s = r.trim();
    while (s.startsWith('(') && s.endsWith(')')) {
      let depth = 0, wrapsAll = true;
      for (let i = 0; i < s.length - 1; i++) {
        if (s[i] === '(') depth++;
        else if (s[i] === ')') depth--;
        if (depth === 0) { wrapsAll = false; break; }
      }
      if (wrapsAll) s = s.slice(1, -1).trim();
      else break;
    }
    return s;
  }

  function splitTopUnion(r) {
    const parts = [];
    let depth = 0, start = 0;
    for (let i = 0; i < r.length; i++) {
      if (r[i] === '(') depth++;
      else if (r[i] === ')') depth--;
      else if (r[i] === '+' && depth === 0) {
        parts.push(r.slice(start, i).trim());
        start = i + 1;
      }
    }
    parts.push(r.slice(start).trim());
    return parts.filter(Boolean);
  }

  function reUnion(a, b) {
    if (!a || a === EMPTY_SET) return b || EMPTY_SET;
    if (!b || b === EMPTY_SET) return a;
    if (a === b) return a;
    const terms = Array.from(new Set([...splitTopUnion(a), ...splitTopUnion(b)]));
    // Simplify ε + r* -> r*
    const hasStar = terms.some(t => t.endsWith('*'));
    const filtered = terms.filter(t => !(t === EPS && hasStar && terms.length > 1));
    return filtered.join(' + ');
  }

  function reConcat(a, b) {
    if (!a || a === EMPTY_SET || !b || b === EMPTY_SET) return EMPTY_SET;
    if (a === EPS) return b;
    if (b === EPS) return a;
    const pa = isTopLevelUnion(a) ? `(${a})` : a;
    const pb = isTopLevelUnion(b) ? `(${b})` : b;
    return `${pa}${pb}`;
  }

  function reStar(a) {
    if (!a || a === EMPTY_SET || a === EPS) return EPS;
    const s = stripOuterParens(a);
    if (s.length === 1) return `${s}*`;
    // Already (X)*
    if (s.endsWith('*')) {
      const inner = s.slice(0, -1);
      if (inner.length === 1 || (inner.startsWith('(') && stripOuterParens(inner) !== inner)) {
        return s;
      }
    }
    return `(${s})*`;
  }

  function faToRegexSteps(rawFA, customOrder = null) {
    const fa = normalizeFA(rawFA);
    let states = [...fa.states];
    // Build edge matrix mat[u][v] = regex string
    let mat = {};
    function initRow(u) { if (!mat[u]) mat[u] = {}; }
    for (const s of states) initRow(s);
    for (const tr of fa.transitions) {
      initRow(tr.from);
      mat[tr.from][tr.to] = reUnion(mat[tr.from][tr.to], tr.symbol);
    }

    const steps = [];
    function snapshotGTG(activeStates, matrix) {
      const edges = [];
      for (const u of activeStates) {
        for (const v of activeStates) {
          if (matrix[u] && matrix[u][v] && matrix[u][v] !== EMPTY_SET) {
            edges.push({ from: u, symbol: matrix[u][v], to: v });
          }
        }
      }
      return { states: [...activeStates], edges, transitions: edges };
    }

    // Rule 1: New initial state q_s if incoming edges to start OR multiple starts
    const startHasIncoming = fa.starts.length > 1 ||
      fa.transitions.some(t => t.to === fa.start);
    let qs = fa.start;
    if (startHasIncoming) {
      qs = 'q_s';
      while (states.includes(qs)) qs += "'";
      states.unshift(qs);
      initRow(qs);
      for (const st of fa.starts) mat[qs][st] = EPS;
    }

    // Rule 2: New single final state q_f if |accept| !== 1 OR outgoing from accept OR accept === qs
    const acceptHasOutgoing = fa.accept.length !== 1 ||
      fa.accept[0] === qs ||
      fa.transitions.some(t => fa.accept.includes(t.from));
    let qf = fa.accept[0];
    if (acceptHasOutgoing) {
      qf = 'q_f';
      while (states.includes(qf)) qf += "'";
      states.push(qf);
      initRow(qf);
      for (const acc of fa.accept) {
        initRow(acc);
        mat[acc][qf] = reUnion(mat[acc][qf], EPS);
      }
    }

    steps.push({
      step: 0,
      eliminated: null,
      title: 'Bước 0 — Chuẩn hóa GTG (Rule 1 & Rule 2)',
      description: `${startHasIncoming ? `Thêm trạng thái đầu mới \`${qs}\` (có cạnh vào ở trạng thái đầu cũ). ` : `Giữ nguyên trạng thái đầu \`${qs}\` (không có cạnh vào). `}${acceptHasOutgoing ? `Thêm trạng thái kết thúc duy nhất \`${qf}\` (nối ${EPS} từ {${fa.accept.join(', ')}}).` : `Giữ nguyên trạng thái kết thúc duy nhất \`${qf}\`.`}`,
      updates: [],
      gtg: {
        ...snapshotGTG(states, mat),
        start: qs,
        accept: qf ? [qf] : []
      }
    });

    // Arden's Lemma equations on original FA (for pedagogical display)
    const ardenEquations = fa.states.map(q => {
      const terms = [];
      for (const tr of fa.transitions) {
        if (tr.from === q) terms.push(`${tr.symbol}·R_${tr.to}`);
      }
      if (fa.accept.includes(q)) terms.push(EPS);
      return `R_${q} = ${terms.length ? terms.join(' + ') : EMPTY_SET}`;
    });

    // Determine elimination order of intermediate states
    let remaining = states.filter(s => s !== qs && s !== qf);
    let orderedToElim = [];
    if (Array.isArray(customOrder) && customOrder.length) {
      orderedToElim = customOrder.filter(s => remaining.includes(s));
      remaining.forEach(s => { if (!orderedToElim.includes(s)) orderedToElim.push(s); });
    } else {
      // Dynamic greedy order: minimize in-degree * out-degree
      const pool = [...remaining];
      while (pool.length > 0) {
        let bestIdx = 0, bestScore = Infinity;
        for (let i = 0; i < pool.length; i++) {
          const k = pool[i];
          const active = [qs, qf, ...pool].filter(Boolean);
          let inDeg = 0, outDeg = 0;
          for (const u of active) {
            if (u !== k && mat[u] && mat[u][k]) inDeg++;
            if (u !== k && mat[k] && mat[k][u]) outDeg++;
          }
          const score = inDeg * outDeg + (mat[k] && mat[k][k] ? 1 : 0);
          if (score < bestScore) { bestScore = score; bestIdx = i; }
        }
        orderedToElim.push(pool.splice(bestIdx, 1)[0]);
      }
    }

    let activeStates = [...states];
    for (const k of orderedToElim) {
      const loopK = (mat[k] && mat[k][k]) || null;
      const loopStar = loopK ? reStar(loopK) : EPS;
      const preds = activeStates.filter(i => i !== k && mat[i] && mat[i][k]);
      const succs = activeStates.filter(j => j !== k && mat[k] && mat[k][j]);
      const updates = [];

      for (const i of preds) {
        for (const j of succs) {
          const rIK = mat[i][k];
          const rKJ = mat[k][j];
          const viaK = reConcat(reConcat(rIK, loopStar), rKJ);
          const oldIJ = (mat[i] && mat[i][j]) || null;
          const newIJ = reUnion(oldIJ, viaK);
          mat[i][j] = newIJ;
          updates.push({
            from: i,
            to: j,
            oldExpr: oldIJ || EMPTY_SET,
            viaExpr: viaK,
            newExpr: newIJ
          });
        }
      }

      // Remove state k
      activeStates = activeStates.filter(s => s !== k);
      delete mat[k];
      for (const u of activeStates) {
        if (mat[u]) delete mat[u][k];
      }

      steps.push({
        step: steps.length,
        eliminated: k,
        loopExpr: loopK || EMPTY_SET,
        title: `Bước ${steps.length} — Khử trạng thái \`${k}\``,
        description: `Khử \`${k}\` (vòng lặp $R_{${k},${k}} = ${loopK || EMPTY_SET}$). Cập nhật ${updates.length} cặp đường đi qua \`${k}\` theo công thức $R'_{ij} = R_{ij} + R_{ik}(R_{kk})^*R_{kj}$.`,
        updates,
        gtg: {
          ...snapshotGTG(activeStates, mat),
          start: qs,
          accept: qf ? [qf] : []
        }
      });
    }

    const finalRegex = (qf && mat[qs] && mat[qs][qf]) ? stripOuterParens(mat[qs][qf]) : EMPTY_SET;
    return {
      fa,
      start: qs,
      accept: qf,
      finalRegex,
      ardenEquations,
      steps
    };
  }

  /* ========================================================================
     9. PUMPING LEMMA PROOF ENGINE & REGULAR CONSTRAINT -> ILP ENCODER
     ======================================================================== */
  const PUMPING_PRESETS = [
    {
      id: 'anbn',
      name: 'L = { aⁿ bⁿ | n ≥ 0 } (Kinh điển)',
      formula: 'L = \\{a^n b^n \\mid n \\ge 0\\}',
      chooseWord: (p) => 'a'.repeat(p) + 'b'.repeat(p),
      wordDesc: (p) => `w = a^${p} b^${p} (|w| = ${2 * p} ≥ p = ${p})`,
      testMembership: (w) => {
        const m = w.match(/^(a*)(b*)$/);
        return Boolean(m && m[1].length === m[2].length);
      },
      explainSplit: (p, x, y, z, i, pumped) =>
        `Vì $|xy| \\le p = ${p}$ nên $xy$ chỉ gồm toàn ký tự \`a\`. Do $|y| = ${y.length} \\ge 1$, khi bơm $i = ${i}$ ta thu được chuỗi $xy^{${i}}z = \\texttt{${pumped || EPS}}$ có số chữ \`a\` là $${p + (i - 1) * y.length} \\neq ${p}$ (số chữ \`b\`) $\\implies xy^{${i}}z \\notin L$. Mâu thuẫn! Vậy $L$ không chính quy.`
    },
    {
      id: 'wwr',
      name: 'L = { w wᴿ | w ∈ {a,b}* } (Palindrome chẵn)',
      formula: 'L = \\{w w^R \\mid w \\in \\{a,b\\}^*\\}',
      chooseWord: (p) => 'a'.repeat(p) + 'b' + 'b' + 'a'.repeat(p),
      wordDesc: (p) => `w = a^${p} b b a^${p} (|w| = ${2 * p + 2} ≥ p = ${p})`,
      testMembership: (w) => w.length % 2 === 0 && w === w.split('').reverse().join(''),
      explainSplit: (p, x, y, z, i, pumped) =>
        `Vì $|xy| \\le p$ nên $y = a^k$ ($k=${y.length} \\ge 1$) nằm trọn ở nửa đầu. Với $i = ${i}$, nửa đầu có $${p + (i - 1) * y.length}$ chữ \`a\` trước \`bb\`, còn nửa sau vẫn chỉ có $${p}$ chữ \`a\` $\\implies xy^{${i}}z$ không còn đối xứng $\\notin L$.`
    },
    {
      id: 'na_eq_nb',
      name: 'L = { w ∈ {a,b}* | #a(w) = #b(w) } (Slide Practice 2.3)',
      formula: 'L = \\{w \\in \\{a,b\\}^* \\mid n_a(w) = n_b(w)\\}',
      chooseWord: (p) => 'a'.repeat(p) + 'b'.repeat(p),
      wordDesc: (p) => `w = a^${p} b^${p} (|w| = ${2 * p} ≥ p = ${p})`,
      testMembership: (w) => {
        const na = (w.match(/a/g) || []).length;
        const nb = (w.match(/b/g) || []).length;
        return /^[ab]*$/.test(w) && na === nb;
      },
      explainSplit: (p, x, y, z, i, pumped) =>
        `Chọn $w = a^p b^p \\in L$. Vì $|xy| \\le p$ nên $y = a^k$ ($k=${y.length} \\ge 1$). Khi chọn $i = ${i}$, $n_a(xy^{${i}}z) = ${p + (i - 1) * y.length} \\neq n_b = ${p} \\implies xy^{${i}}z \\notin L$.`
    },
    {
      id: 'an_gt_bm',
      name: 'L = { aⁿ bᵐ | n > m ≥ 0 }',
      formula: 'L = \\{a^n b^m \\mid n > m \\ge 0\\}',
      chooseWord: (p) => 'a'.repeat(p + 1) + 'b'.repeat(p),
      wordDesc: (p) => `w = a^{${p + 1}} b^${p} (n = ${p + 1} > m = ${p})`,
      testMembership: (w) => {
        const m = w.match(/^(a*)(b*)$/);
        return Boolean(m && m[1].length > m[2].length);
      },
      explainSplit: (p, x, y, z, i, pumped) =>
        `Với $w = a^{p+1}b^p$ và $|xy| \\le p$, ta có $y = a^k$ ($k=${y.length} \\ge 1$). Chọn **bơm xuống $i = 0$** (xóa $y$): số chữ \`a\` còn $${p + 1 - y.length} \\le ${p}$ (không còn lớn hơn số chữ \`b\`) $\\implies xy^0 z \\notin L$!`
    },
    {
      id: 'a_square',
      name: 'L = { aᵐ | m = n², n ≥ 1 } (Độ dài số chính phương)',
      formula: 'L = \\{a^{n^2} \\mid n \\ge 1\\}',
      chooseWord: (p) => 'a'.repeat(p * p),
      wordDesc: (p) => `w = a^{${p}^2} = a^{${p * p}} (|w| = ${p * p} ≥ p = ${p})`,
      testMembership: (w) => {
        if (!/^a+$/.test(w)) return false;
        const r = Math.round(Math.sqrt(w.length));
        return r * r === w.length;
      },
      explainSplit: (p, x, y, z, i, pumped) =>
        `Vì $1 \\le |y| = ${y.length} \\le p = ${p}$, khi bơm $i = 2$: $p^2 < |xy^2z| = ${p * p + y.length} \\le p^2 + p < (p+1)^2 = ${(p + 1) * (p + 1)}$. Nằm kẹt giữa hai số chính phương liên tiếp nên $|xy^2z|$ không thể là số chính phương $\\implies xy^2z \\notin L$!`
    }
  ];

  function evaluatePumping(presetId, pVal, xLen, yLen, pumpI) {
    const preset = PUMPING_PRESETS.find(pr => pr.id === presetId) || PUMPING_PRESETS[0];
    const p = Math.max(2, Math.min(8, parseInt(pVal, 10) || 4));
    const w = preset.chooseWord(p);
    const xl = Math.max(0, Math.min(p - 1, parseInt(xLen, 10) || 0));
    const yl = Math.max(1, Math.min(p - xl, parseInt(yLen, 10) || 1));
    const iVal = Math.max(0, Math.min(5, parseInt(pumpI, 10)));
    const x = w.slice(0, xl);
    const y = w.slice(xl, xl + yl);
    const z = w.slice(xl + yl);
    const pumped = x + y.repeat(iVal) + z;
    const inL = preset.testMembership(pumped);

    // Find guaranteed breaking i (0 or 2)
    let breakI = 2;
    if (!preset.testMembership(x + z)) breakI = 0;
    else if (!preset.testMembership(x + y + y + z)) breakI = 2;

    return {
      preset,
      p,
      word: w,
      wordDesc: preset.wordDesc(p),
      x, y, z,
      pumpI: iVal,
      pumped,
      pumpedInL: inL,
      contradiction: !inL,
      recommendedI: breakI,
      explanation: !inL
        ? preset.explainSplit(p, x, y, z, iVal, pumped)
        : `Với $i = ${iVal}$, chuỗi $xy^{${iVal}}z$ vẫn thuộc $L$ — hãy thử chọn **$i = ${breakI}** để phá vỡ tính thuộc $L$ và hoàn tất chứng minh phản chứng!`
    };
  }

  function regularToILP(rawFA, horizon = 4) {
    const dfa = minimizeDFA(rawFA).minDFA;
    const T = Math.max(1, Math.min(8, parseInt(horizon, 10) || 4));
    const tmap = buildTransitionMap(dfa);

    // Forward reachability per layer t = 0..T
    const layers = [new Set([dfa.start])];
    const arcs = [];
    for (let t = 0; t < T; t++) {
      const nextLayer = new Set();
      for (const q of layers[t]) {
        for (const a of dfa.alphabet) {
          const q2 = tmap[q][a][0];
          nextLayer.add(q2);
          arcs.push({ t, from: q, symbol: a, to: q2, varName: `f_{${t},${q},${a},${q2}}` });
        }
      }
      layers.push(nextLayer);
    }

    // Backward pruning: keep only nodes/arcs that can reach an accept state at layer T
    const acceptSet = new Set(dfa.accept);
    const validNodes = Array.from({ length: T + 1 }, () => new Set());
    for (const q of layers[T]) {
      if (acceptSet.has(q)) validNodes[T].add(q);
    }
    const validArcs = [];
    for (let t = T - 1; t >= 0; t--) {
      for (const arc of arcs) {
        if (arc.t === t && validNodes[t + 1].has(arc.to)) {
          validNodes[t].add(arc.from);
          validArcs.push(arc);
        }
      }
    }
    validArcs.reverse();

    // Generate exact ILP constraints (Pesant 2004 / HK261 S10 Regular Constraint -> ILP)
    const constraints = [];
    // 1. Source flow at t=0
    const srcArcs = validArcs.filter(a => a.t === 0 && a.from === dfa.start);
    constraints.push({
      group: 'Nguồn (t = 0)',
      expr: srcArcs.length ? `${srcArcs.map(a => a.varName).join(' + ')} = 1` : 'Infeasible (không có chuỗi độ dài T thuộc L)'
    });
    // 2. Flow conservation at intermediate layers t = 1..T-1
    for (let t = 1; t < T; t++) {
      for (const q of validNodes[t]) {
        const inA = validArcs.filter(a => a.t === t - 1 && a.to === q).map(a => a.varName);
        const outA = validArcs.filter(a => a.t === t && a.from === q).map(a => a.varName);
        constraints.push({
          group: `Bảo toàn luồng (t = ${t}, q = ${q})`,
          expr: `${inA.join(' + ')} = ${outA.join(' + ')}`
        });
      }
    }
    // 3. Sink flow at t=T
    const sinkArcs = validArcs.filter(a => a.t === T - 1 && acceptSet.has(a.to));
    if (sinkArcs.length) {
      constraints.push({
        group: `Đích chấp nhận (t = ${T})`,
        expr: `${sinkArcs.map(a => a.varName).join(' + ')} = 1`
      });
    }
    // 4. Linking constraints to decision variables x_{t,a}
    for (let t = 0; t < T; t++) {
      for (const sym of dfa.alphabet) {
        const symArcs = validArcs.filter(a => a.t === t && a.symbol === sym).map(a => a.varName);
        constraints.push({
          group: `Liên kết biến quyết định x_{${t + 1},${sym}}`,
          expr: `x_{${t + 1},${sym}} = ${symArcs.length ? symArcs.join(' + ') : '0'}`
        });
      }
    }

    return {
      dfa,
      horizon: T,
      layers: validNodes.map(s => Array.from(s)),
      arcs: validArcs,
      feasible: validNodes[0].has(dfa.start),
      numFlowVars: validArcs.length,
      numDecisionVars: T * dfa.alphabet.length,
      constraints
    };
  }

  /* ========================================================================
     PUBLIC API
     ======================================================================== */
  global.AutomataEngine = {
    EPS,
    EMPTY_SET,
    isEpsSymbol,
    expandWordShorthand,
    formatWord,
    parseWordList,
    langUnion,
    langIntersect,
    langDiff,
    langConcat,
    langPower,
    checkWordInStar,
    checkWordInPower,
    preprocessRegex,
    parseRegex,
    regexToNFA,
    normalizeFA,
    parseFADSL,
    faToDSL,
    analyzeFA,
    epsClosure,
    moveStates,
    traceFA,
    batchTestFA,
    nfaToDFA,
    completeDFA,
    minimizeDFA,
    productDFA,
    complementDFA,
    concatAutomata,
    checkEquivalence,
    sampleAcceptedWords,
    faToRegexSteps,
    PUMPING_PRESETS,
    evaluatePumping,
    regularToILP
  };
})(typeof window !== 'undefined' ? window : globalThis);
