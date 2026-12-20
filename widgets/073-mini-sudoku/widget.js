// Mini Sudoku: a fresh 6-by-6 puzzle each day, made on the phone. Every puzzle is checked to have exactly one answer.
// Fill each row, column and 2-by-3 box with 1 to 6. The widget makes no web requests.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GOLD = P("#FFD57B", "#FFD57B"), WHITE = P("#FFFFFF", "#FFFFFF"), WELL = P("#810010", "#4F0107"), GROUND = P("#9E0117", "#69040D"), OPEN = P("#B8102A", "#86101C"), PINK = P("#FFB3C1", "#FFB3C1");
const { t, second, muted, root: base } = system({ ground: GROUND, well: WELL, ink: WHITE, gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: GOLD, muted: P("#FFFFFFBF", "#FFFFFF9E") });

const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// ---- The puzzle maker. 6 rows, 6 columns, boxes of 2 rows by 3 columns.
const box = i => Math.floor(Math.floor(i / 6) / 2) * 2 + Math.floor((i % 6) / 3);
const PEERS = Array.from({ length: 36 }, (_, i) => Array.from({ length: 36 }, (_, j) => j).filter(j => j !== i && (Math.floor(j / 6) === Math.floor(i / 6) || j % 6 === i % 6 || box(j) === box(i))));
const fits = (g, i, v) => PEERS[i].every(j => g[j] !== v);
const rng = seed => { let x = Math.abs(Math.floor(seed)) % 2147483646 + 1; return () => (x = x * 16807 % 2147483647) / 2147483647; };
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fill = (g, r) => { const i = g.indexOf(0); if (i < 0) return true;
  for (const v of shuffle([1, 2, 3, 4, 5, 6], r)) if (fits(g, i, v)) { g[i] = v; if (fill(g, r)) return true; g[i] = 0; } return false; };
// Counts solutions, stopping at `limit`. A puzzle is kept only when this is exactly 1.
const solutions = (g, limit = 2) => { let best = -1, bestN = 7;
  for (let i = 0; i < 36; i++) if (!g[i]) { let n = 0; for (let v = 1; v <= 6; v++) if (fits(g, i, v)) n++; if (n < bestN) { best = i; bestN = n; } }
  if (best < 0) return 1; let found = 0;
  for (let v = 1; v <= 6 && found < limit; v++) if (fits(g, best, v)) { g[best] = v; found += solutions(g, limit - found); g[best] = 0; }
  return found; };
const CACHE = {};
const puzzleFor = seed => { if (CACHE[seed]) return CACHE[seed];
  const r = rng(seed * 7919 + 13), sol = new Array(36).fill(0); fill(sol, r);
  const puz = sol.slice();
  for (const i of shuffle([...Array(36).keys()], r)) { if (puz.filter(Boolean).length <= 12) break; const v = puz[i]; puz[i] = 0; if (solutions(puz.slice()) !== 1) puz[i] = v; }
  return (CACHE[seed] = { sol, puz }); };

// ---- State: day, n (puzzles started today), vals (36 digits typed, "0" for none), cur (the chosen cell).
const BLANK = "0".repeat(36);
const view = ctx => { const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), fresh = s.day !== today, n = fresh ? 0 : s.n | 0;
  const { sol, puz } = puzzleFor(today * 1000 + n), vals = fresh || typeof s.vals !== "string" || s.vals.length !== 36 ? BLANK : s.vals;
  const grid = puz.map((v, i) => v || +vals[i]);
  const bad = grid.map((v, i) => !!v && !puz[i] && PEERS[i].some(j => grid[j] === v));
  const left = grid.filter(v => !v).length, solved = left === 0 && !bad.some(Boolean);
  const firstOpen = Math.max(0, puz.findIndex((v, i) => !v && !grid[i]));
  return { today, n, sol, puz, vals, grid, bad, left, solved, cur: fresh ? firstOpen : (s.cur ?? firstOpen) % 36, typed: grid.filter((v, i) => v && !puz[i]).length }; };
const ensure = ctx => { const s = ctx.state, v = view(ctx); if (s.day !== v.today) { s.day = v.today; s.n = 0; s.vals = BLANK; s.cur = v.cur; } return view(ctx); };
const setVal = (s, i, d) => { const vals = typeof s.vals === "string" && s.vals.length === 36 ? s.vals : BLANK; s.vals = vals.slice(0, i) + d + vals.slice(i + 1); };

// ---- Drawing. Cells sit in rows; a wider gap marks the edge of each 2-by-3 box.
const GAP_ROW = [2, 4, 2, 4, 2], GAP_COL = [2, 2, 4, 2, 2];
const boardSize = c => c * 6 + 12;
const cellView = (v, i, c, font, tap) => { const given = !!v.puz[i], d = v.grid[i], on = i === v.cur && !v.solved;
  // One Text per cell, with its own ground and edge, so a digit never sits on another shape's rim.
  const face = t(d ? String(d) : " ", font, given ? "bold" : "semibold", { width: c, height: c, textAlign: "center", cornerRadius: Math.min(6, c / 5),
    color: on ? GROUND : given ? WHITE : GOLD, background: on ? WHITE : given ? WELL : GROUND,
    border: v.bad[i] ? { color: PINK, width: 2 } : given || on ? undefined : { color: { color: WHITE, opacity: 0.45 }, width: 1 } });
  return tap ? Button({ action: "sel", args: { i } }, face, { label: "Row " + (Math.floor(i / 6) + 1) + ", column " + (i % 6 + 1) + (d ? ", " + d : ", empty") + (v.bad[i] ? ", clashes" : "") + (on ? ", chosen" : "") }) : face; };
const board = (v, c, font, tap) => VStack({ spacing: 0, width: boardSize(c), height: boardSize(c) }, Array.from({ length: 6 }, (_, r) => [
  HStack({ spacing: 0 }, Array.from({ length: 6 }, (_, k) => [cellView(v, r * 6 + k, c, font, tap), k < 5 ? Rectangle({ fill: "clear", width: GAP_COL[k], height: c }) : null])),
  r < 5 ? Rectangle({ fill: "clear", height: GAP_ROW[r], width: boardSize(c) }) : null]));
const padKey = (d, w, h) => Button({ action: "put", args: { v: d } }, d ? t(d, 20, "semibold", { width: w, height: h, textAlign: "center", background: WELL, cornerRadius: 10, color: GOLD })
  : Icon("eraser", { font: 17, color: WHITE, width: w, height: h, background: WELL, cornerRadius: 10, label: "Erase this cell" }));
const moveKey = (icon, d, label, w = 32) => Button({ action: "move", args: { d } }, Icon(icon, { font: 17, weight: "bold", color: WHITE, width: w, height: 32, background: WELL, cornerRadius: 10, label }));
const icon = (name, label, action, hidden) => Button({ action, hidden }, Icon(name, { font: 17, color: WHITE, width: 32, height: 32, border: { color: { color: WHITE, opacity: 0.3 }, width: 1 }, cornerRadius: 16, label }));
const newGame = (w, h = 40) => Button({ action: "next" }, HStack({ spacing: 6, width: w, height: h, background: WHITE, cornerRadius: h / 2 }, Icon("sparkle", { font: 17, style: "fill", color: GROUND }), t("New puzzle", 15, "semibold", { color: GROUND, padding: { trailing: 4 } })));
const statusOf = v => (v.solved ? "Solved!" : v.left ? v.left + " to fill" : "Check the circled cells");

widget = {
  layout: 2,
  initialState: { day: null, n: 0, vals: "", cur: 0 },
  refreshMinutes: 720,
  leftOut: { small: ["sel"], medium: ["sel"], large: ["move"], extraLarge: ["move"] },
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    sel(ctx, args) { ensure(ctx); const i = args?.i | 0; if (i >= 0 && i < 36) ctx.state.cur = i; },
    put(ctx, args) { const v = ensure(ctx), s = ctx.state, i = v.cur; if (v.puz[i] || v.solved) return;
      const d = args?.v === "next" ? (v.grid[i] + 1) % 7 : Math.max(0, Math.min(6, args?.v | 0)); setVal(s, i, String(d)); s.cur = i; },
    move(ctx, args) { const v = ensure(ctx), s = ctx.state, c = v.cur, r = Math.floor(c / 6), k = c % 6, d = args?.d;
      if (d === "next") { for (let step = 1; step <= 36; step++) { const j = (c + step) % 36; if (!v.puz[j] && !v.grid[j]) { s.cur = j; return; } } for (let step = 1; step <= 36; step++) { const j = (c + step) % 36; if (!v.puz[j]) { s.cur = j; return; } } return; }
      s.cur = d === "l" ? r * 6 + (k + 5) % 6 : d === "r" ? r * 6 + (k + 1) % 6 : d === "u" ? ((r + 5) % 6) * 6 + k : ((r + 1) % 6) * 6 + k; },
    restart(ctx) { const v = ensure(ctx); ctx.state.vals = BLANK; ctx.state.cur = Math.max(0, v.puz.indexOf(0)); },
    next(ctx) { ensure(ctx); const s = ctx.state; s.n = Math.min(999, (s.n | 0) + 1); s.vals = BLANK; s.cur = Math.max(0, puzzleFor(s.day * 1000 + s.n).puz.indexOf(0)); },
  },
  render(ctx) {
    const v = view(ctx), f = ctx.family, restart = icon("arrow-counter-clockwise", "Start this puzzle again", "restart", v.typed === 0);
    if (f === "small") {
      const dots = Dots({ data: v.grid.map((d, i) => (v.puz[i] ? WHITE : d ? (v.bad[i] ? PINK : GOLD) : null)), columns: 6, gap: 0.2, shape: "rounded", color: WHITE, empty: OPEN, width: 72, height: 72, label: v.left + " cells to fill" });
      const cur = v.grid[v.cur];
      return VStack({ ...base, spacing: 8 },
        HStack({ spacing: 12, maxWidth: "infinity" }, ZStack({ align: "topLeading", width: 72, height: 72 }, dots, v.solved ? null : RoundedRectangle({ radius: 3, stroke: GOLD, lineWidth: 2, width: 12, height: 12, offset: { x: (v.cur % 6) * 12, y: Math.floor(v.cur / 6) * 12 } })),
          VStack({ align: "leading", spacing: 0, ...LEFT }, second("Cell", 13), t(v.solved ? "✓" : cur ? String(cur) : "–", 34, "bold", { color: GOLD, accentable: true }))),
        Spacer({ minLength: 0 }),
        v.solved ? VStack({ margin: { horizontal: -4, bottom: -4 } }, newGame(130, 36))
          : HStack({ spacing: 6, margin: { horizontal: -4, bottom: -4 } }, moveKey("caret-right", "next", "Next empty cell", 36),
            Button({ action: "put", args: { v: "next" } }, Icon("plus", { font: 17, weight: "bold", color: GROUND, background: WHITE, width: 44, height: 36, cornerRadius: 18, label: v.puz[v.cur] ? "Given cell" : "Next digit in this cell" })),
            restart)); }
    if (f === "medium")
      return HStack({ ...base, spacing: 16 }, board(v, 18, 13, false),
        v.solved ? VStack({ align: "leading", spacing: 8, ...FULL }, t("Solved!", 28, "bold", { color: GOLD }), second("Every row, column and box holds 1 to 6.", 13, { lineLimit: 2 }), Spacer({ minLength: 0 }), VStack({ margin: { bottom: -4, leading: -4 } }, newGame(150)))
          : VStack({ align: "leading", spacing: 8, ...FULL, margin: { vertical: -4, trailing: -4 } },
            HStack({ spacing: 8 }, moveKey("arrow-left", "l", "Move left"), moveKey("arrow-up", "u", "Move up"), moveKey("arrow-down", "d", "Move down"), moveKey("arrow-right", "r", "Move right")),
            HStack({ spacing: 8 }, [1, 2, 3].map(d => padKey(d, 32, 32)), padKey(0, 32, 32)),
            HStack({ spacing: 8 }, [4, 5, 6].map(d => padKey(d, 32, 32)), restart)));
    const head = HStack({ spacing: 8, maxWidth: "infinity", height: 32 }, t("Mini sudoku", 15, "semibold"), second(statusOf(v), 15, LEFT), VStack({ margin: { trailing: -4 } }, restart));
    const RULES = "Fill each row, column and box with 1 to 6, once each. A circled number clashes with another.";
    if (f === "extraWide")
      return HStack({ ...base, spacing: 24 }, board(v, 49, 28, true), VStack({ align: "leading", spacing: 12, ...FULL }, head,
        v.solved ? newGame(200, 44) : VStack({ align: "leading", spacing: 8 }, HStack({ spacing: 8 }, [1, 2, 3].map(d => padKey(d, 56, 44)), padKey(0, 56, 44)), HStack({ spacing: 8 }, [4, 5, 6].map(d => padKey(d, 56, 44)))),
        second(RULES, 15, { lineLimit: 3 }), Spacer({ minLength: 0 })));
    const xl = f === "extraLarge", c = xl ? 44 : 35, w = ctx.width - 40;
    const pad = v.solved ? newGame(w + 8, 40) : HStack({ spacing: 6, width: w + 8 }, [1, 2, 3, 4, 5, 6].map(d => padKey(d, (w + 8 - 36) / 7, 40)), padKey(0, (w + 8 - 36) / 7, 40));
    return VStack({ ...base, spacing: 8 }, head, board(v, c, xl ? 24 : 20, true), VStack({ margin: { horizontal: -4 } }, pad),
      xl ? VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t("How to play", 15, "semibold"), second(RULES, 15, { lineLimit: 3 })) : null, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
};
