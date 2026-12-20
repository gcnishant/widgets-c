// Make 24: four numbers a day to combine into 24 with + − × ÷. Each day's numbers are made on the phone
// and checked to have at least one way to 24 before they are shown. The widget makes no web requests.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GROUND = P("#99EBAA", "#042F12"), WELL = P("#7CDD93", "#0D401E"), INK = P("#04270F", "#E7F7E9"), DEEP = P("#005725", "#86DF9A");
const { t, second, muted, root: base } = system({ ground: GROUND, well: WELL, ink: INK, gray: P("#04270FBF", "#E7F7E9B8"), accent: DEEP, muted: P("#04270FB8", "#E7F7E99E") });

const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => { const date = new Date(when ?? NaN), p = {}; if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day); };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// ---- Exact fractions [top, bottom], so 8 ÷ 3 × 9 is exactly 24.
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const frac = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return [n / g, d / g]; };
const OPS = { "+": (a, b) => frac(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), "−": (a, b) => frac(a[0] * b[1] - b[0] * a[1], a[1] * b[1]),
  "×": (a, b) => frac(a[0] * b[0], a[1] * b[1]), "÷": (a, b) => (b[0] === 0 ? null : frac(a[0] * b[1], a[1] * b[0])) };
const ORDER = ["+", "−", "×", "÷"];
const show = f => (f[0] < 0 ? "−" : "") + (f[1] === 1 ? String(Math.abs(f[0])) : Math.abs(f[0]) + "/" + f[1]);
const is24 = f => f[0] === 24 && f[1] === 1;
// Tries every order and operator; returns one way to 24 as text, or null.
const solve = items => { if (items.length === 1) return is24(items[0].v) ? items[0].e : null;
  for (let i = 0; i < items.length; i++) for (let j = 0; j < items.length; j++) { if (i === j) continue;
    const rest = items.filter((_, k) => k !== i && k !== j);
    for (const o of ORDER) { if ((o === "+" || o === "×") && j < i) continue; const v = OPS[o](items[i].v, items[j].v); if (!v) continue;
      const e = solve([...rest, { v, e: "(" + items[i].e + " " + o + " " + items[j].e + ")" }]); if (e) return e; } }
  return null; };
const rng = seed => { let x = Math.abs(Math.floor(seed)) % 2147483646 + 1; return () => (x = x * 16807 % 2147483647) / 2147483647; };
const CACHE = {};
const puzzleFor = seed => { if (CACHE[seed]) return CACHE[seed]; const r = rng(seed * 104729 + 7);
  for (;;) { const nums = Array.from({ length: 4 }, () => 1 + Math.floor(r() * 9)).sort((a, b) => a - b);
    const way = solve(nums.map(n => ({ v: frac(n), e: String(n) }))); if (way) return (CACHE[seed] = { nums, way: way.replace(/^\((.*)\)$/, "$1") }); } };

// ---- State: day, n (puzzles started today), items (fractions still in play, in their slots; null for an empty slot), sel, op, steps, hist, reveal.
const fresh = p => p.nums.map(n => frac(n));
const view = ctx => { const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), stale = s.day !== today, n = stale ? 0 : s.n | 0, p = puzzleFor(today * 1000 + n);
  const items = stale || !Array.isArray(s.items) || s.items.length !== 4 ? fresh(p) : s.items, live = items.filter(Boolean);
  const done = live.length === 1, solved = done && is24(live[0]);
  return { today, n, p, items, sel: stale ? -1 : s.sel ?? -1, op: stale ? "+" : s.op || "+", steps: stale ? [] : s.steps || [], canUndo: !stale && (s.hist || []).length > 0, done, solved, reveal: !stale && !!s.reveal }; };
const ensure = ctx => { const s = ctx.state, v = view(ctx);
  if (s.day !== v.today) Object.assign(s, { day: v.today, n: 0, items: fresh(v.p), sel: -1, op: "+", steps: [], hist: [], reveal: false });
  return view(ctx); };
const status = v => v.solved ? "You made 24!" : v.done ? "That's " + show(v.items.find(Boolean)) + ", not 24" : v.sel >= 0 ? show(v.items[v.sel]) + " " + v.op + " ?" : "Pick a number";

const tile = (v, i, w, h, font) => { const f = v.items[i], on = i === v.sel;
  if (!f) return RoundedRectangle({ radius: 12, stroke: { color: INK, opacity: 0.2 }, lineWidth: 1.5, dash: [4, 4], width: w, height: h });
  return Button({ action: "num", args: { i } }, t(show(f), font, "bold", { width: w, height: h, textAlign: "center", background: on ? DEEP : WELL, color: on ? GROUND : INK, cornerRadius: 12, border: on ? { color: INK, width: 2 } : undefined, minScale: 0.6, label: "Card " + (i + 1) + ", " + show(f) + (on ? ", picked" : ""), accentable: true })); };
const tiles = (v, w, h, font, cols = 4) => { const tw = (w - 8 * (cols - 1)) / cols, rows = Math.ceil(4 / cols);
  return VStack({ spacing: 8, width: w }, Array.from({ length: rows }, (_, r) => HStack({ spacing: 8 }, [0, 1, 2, 3].slice(r * cols, r * cols + cols).map(i => tile(v, i, tw, h, font))))); };
const opKey = (v, o, w, h) => Button({ action: "op", args: { o } }, t(o, 20, "bold", { width: w, height: h, textAlign: "center", cornerRadius: 10, color: v.op === o ? GROUND : INK, background: v.op === o ? INK : undefined, border: { color: INK, width: v.op === o ? 0 : 1.5 }, label: { "+": "Plus", "−": "Minus", "×": "Times", "÷": "Divide by" }[o] + (v.op === o ? ", chosen" : "") }));
const icon = (name, label, action, hidden) => Button({ action, hidden }, Icon(name, { font: 17, color: INK, width: 32, height: 32, border: { color: { color: INK, opacity: 0.25 }, width: 1 }, cornerRadius: 16, label }));
const newOne = (w, h = 40) => Button({ action: "next" }, HStack({ spacing: 6, width: w, height: h, background: INK, cornerRadius: h / 2 }, Icon("sparkle", { font: 17, style: "fill", color: GROUND }), t("New numbers", 15, "semibold", { color: GROUND, padding: { trailing: 4 } })));

widget = {
  layout: 2,
  initialState: { day: null, n: 0, items: null, sel: -1, op: "+", steps: [], hist: [], reveal: false },
  refreshMinutes: 720,
  leftOut: { small: ["op", "reveal"], medium: ["cycle", "reveal"], large: ["cycle"], extraLarge: ["cycle"] },   // small has 1 operator key that turns through the 4
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    num(ctx, args) { const v = ensure(ctx), s = ctx.state, i = args?.i | 0; if (!v.items[i] || v.done) return;
      if (v.sel < 0 || v.sel === i) { s.sel = v.sel === i ? -1 : i; return; }
      const a = v.items[v.sel], b = v.items[i], r = OPS[v.op](a, b); if (!r) return;   // no dividing by 0
      s.hist = [...(s.hist || []), { items: v.items, steps: v.steps }].slice(-4);
      const items = v.items.slice(); items[v.sel] = null; items[i] = r;
      s.items = items; s.steps = [...v.steps, show(a) + " " + v.op + " " + show(b) + " = " + show(r)]; s.sel = -1; },   // the next tap picks a number again
    op(ctx, args) { ensure(ctx); if (ORDER.includes(args?.o)) ctx.state.op = args.o; },
    cycle(ctx) { const v = ensure(ctx); ctx.state.op = ORDER[(ORDER.indexOf(v.op) + 1) % 4]; },
    undo(ctx) { ensure(ctx); const s = ctx.state, h = s.hist || []; if (!h.length) return; const last = h[h.length - 1]; s.items = last.items; s.steps = last.steps; s.hist = h.slice(0, -1); s.sel = -1; },
    reset(ctx) { const v = ensure(ctx), s = ctx.state; Object.assign(s, { items: fresh(v.p), sel: -1, steps: [], hist: [], reveal: false }); },
    reveal(ctx) { ensure(ctx); ctx.state.reveal = !ctx.state.reveal; },
    next(ctx) { const v = ensure(ctx), s = ctx.state; s.n = Math.min(999, (s.n | 0) + 1); Object.assign(s, { items: fresh(puzzleFor(v.today * 1000 + s.n)), sel: -1, op: "+", steps: [], hist: [], reveal: false }); },
  },
  render(ctx) {
    const v = view(ctx), f = ctx.family, w = ctx.width - 40, started = v.steps.length > 0;
    const undo = icon("arrow-bend-up-left", "Undo", "undo", !v.canUndo), reset = icon("arrow-counter-clockwise", "Start these numbers again", "reset", !started);
    if (f === "small")
      return VStack({ ...base, spacing: 8 }, v.solved ? VStack({ spacing: 2, ...FULL }, t("24", 48, "bold", { color: DEEP, accentable: true }), t("You made 24!", 15, "semibold")) : VStack({ margin: { horizontal: -4, top: -4 } }, tiles(v, w + 8, 34, 28, 2)),
        Spacer({ minLength: 0 }),
        v.solved ? VStack({ margin: { horizontal: -4, bottom: -4 } }, newOne(130, 36))
          : HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, Button({ action: "cycle" }, t(v.op, 20, "bold", { width: 50, height: 36, textAlign: "center", color: GROUND, background: INK, cornerRadius: 18, label: "Operator " + { "+": "plus", "−": "minus", "×": "times", "÷": "divide" }[v.op] + ", tap to change" })), undo, reset));
    const ops = (kw, kh) => HStack({ spacing: 8 }, ORDER.map(o => opKey(v, o, kw, kh)));
    const head = HStack({ spacing: 8, maxWidth: "infinity", height: 32 }, t("Make 24", 17, "semibold"), second(status(v), 17, { ...LEFT, minScale: 0.8 }), undo, VStack({ margin: { trailing: -4 } }, reset));
    if (f === "medium")
      return VStack({ ...base, spacing: 8 }, HStack({ spacing: 8, maxWidth: "infinity" }, t("Make 24", 15, "semibold"), second(status(v), 15, { ...LEFT, minScale: 0.8 })),
        VStack({ margin: { horizontal: -4 } }, tiles(v, w + 8, 44, 28)), Spacer({ minLength: 0 }),
        v.solved ? VStack({ margin: { horizontal: -4, bottom: -4 } }, newOne(w + 8, 36)) : HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, ops(44, 36), Spacer({ minLength: 0 }), undo, reset));
    const cw = f === "extraWide" ? 335 : w;
    const play = VStack({ spacing: 12, width: cw }, head, VStack({ margin: { horizontal: -4 } }, (f === "large" ? tiles(v, cw + 8, 56, 34) : tiles(v, cw + 8, f === "extraLarge" ? 72 : 64, 48, 2))),
      v.solved ? VStack({ margin: { horizontal: -4 } }, newOne(cw + 8, 44)) : VStack({ margin: { horizontal: -4 } }, ops((cw + 8 - 24) / 4, 44)));
    const steps = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t("Your steps", 15, "semibold"), 
      t([0, 1, 2].map(k => (k + 1) + ".  " + (v.steps[k] || "")).join("\n"), 15, "regular", { lineLimit: 3, monospacedDigit: true, lineGap: 4, ...LEFT }));
    const revealBtn = Button({ action: "reveal" }, t(v.reveal ? "Hide" : "Show", 15, "semibold", { width: 64, height: 32, textAlign: "center", border: { color: { color: INK, opacity: 0.25 }, width: 1 }, cornerRadius: 16, margin: { trailing: -4 } }));
    const way = t(v.reveal ? v.p.way : "Hidden until you ask", 15, v.reveal ? "semibold" : "regular", { color: v.reveal ? DEEP : muted, minScale: 0.8, ...LEFT });
    const answer = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, HStack({ spacing: 8, maxWidth: "infinity" }, t("One way to 24", 15, "semibold", LEFT), revealBtn), way);
    const answerLine = HStack({ spacing: 8, maxWidth: "infinity", height: 32 }, t("One way", 15, "semibold"), way, revealBtn);
    const rules = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t("How to play", 15, "semibold"),
      second("Pick a number, an operator, then another number: the two become one. Use all four numbers once each to reach 24.", 15, { lineLimit: 4, ...LEFT }));
    if (f === "extraWide")
      return HStack({ ...base, align: "top", spacing: 32 }, VStack({ spacing: 16, width: 335 }, play, Spacer({ minLength: 0 })), VStack({ spacing: 16, width: 335 }, steps, answer, rules, Spacer({ minLength: 0 })));
    return VStack({ ...base, spacing: 12 }, play, steps, f === "extraLarge" ? answer : answerLine, Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
};
