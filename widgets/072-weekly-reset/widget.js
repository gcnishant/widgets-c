// Weekly Reset: a short Sunday checklist with a tick on each row. It clears itself when a new week starts on Sunday. Tap a ticked row again to take it back.
// Change the list here. Keep it short: 4 to 7 items.
const ITEMS = ["Laundry", "Plan meals", "Tidy up", "Clear inbox", "Week plan", "Water plants"];
const WEEK_STARTS = 0;   // 0 is Sunday

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Fridge list on soft sky blue: an empty ring for each task, filled deep blue when it's done.
const BLUE = P("#1F6FB2", "#6FB5F0");
const { t, second, quiet, hero, box, root, ink, gray } = system({ ground: P("#EAF3FB", "#0E1B29"), well: P("#D6E7F6", "#16283B"), ink: P("#10263B", "#E6F0FA"), gray: P("#10263BB8", "#E6F0FAB3"), accent: BLUE, muted: P("#10263B9E", "#E6F0FA8C") });

const start = ctx => weekOf(dayOf(ctx.now, ctx.timeZone), WEEK_STARTS)[0];
// Ticks count only for the week they were made in, so a new week starts empty with no tap.
const done = ctx => (ctx.state.week === start(ctx) ? (ctx.state.done ?? []).filter(n => ITEMS.includes(n)) : []);
const roll = ctx => { const w = start(ctx); if (ctx.state.week !== w) { const h = { ...(ctx.state.history ?? {}) }; if (ctx.state.week != null) h[ctx.state.week] = (ctx.state.done ?? []).filter(n => ITEMS.includes(n)).length;
  for (const k of Object.keys(h)) if (+k < w - 7 * 12) delete h[k]; ctx.state.history = h; ctx.state.week = w; ctx.state.done = []; ctx.state.when = {}; } };
const ring = (on, font = 20) => Icon(on ? "check-circle" : "circle", { style: on ? "fill" : "regular", label: on ? "Done" : "Not done", font, color: on ? BLUE : { color: ink, opacity: 0.55 } });
const bar = (n, w) => ZStack({ align: "leading", width: w, height: 8, label: n + " of " + ITEMS.length + " done" }, Capsule({ fill: { color: ink, opacity: 0.15 }, width: w, height: 8 }), Capsule({ fill: BLUE, width: n ? Math.max(8, n / ITEMS.length * w) : 0, height: 8, hidden: !n, accentable: true }));
const clears = ctx => { const left = start(ctx) + 7 - dayOf(ctx.now, ctx.timeZone); return "Clears " + (left === 1 ? "tomorrow" : sayDay(start(ctx) + 7, ctx.locale, { weekday: "long" })); };
const rows = (ctx, h, font, head, days) => List({ id: "items", spacing: 0 }, head ? Header({ height: 32 }, t(head, font > 13 ? 17 : 15, "semibold", { minScale: 0.8, ...LEFT })) : null,
  ITEMS.map(name => { const on = done(ctx).includes(name), day = ctx.state.when?.[name];
    return Button({ action: "toggle", args: { name } }, HStack({ spacing: 12, height: h, maxWidth: "infinity" }, ring(on, font > 13 ? 20 : 17), t(name, font, on ? "regular" : "semibold", { color: on ? gray : ink, ...LEFT }),
      days ? t(on && day != null ? "Done " + sayDay(day, ctx.locale, { weekday: "short" }) : "To do", font, "regular", { color: gray, width: 84, textAlign: "trailing", frameAlign: "trailing" }) : null)); }));
// The last 8 weeks: how many tasks were done each week.
const weeks = (ctx, w) => { const w0 = start(ctx), list = Array.from({ length: 8 }, (_, k) => { const s = w0 - 7 * (7 - k); return { s, n: k === 7 ? done(ctx).length : ctx.state.week === s ? (ctx.state.done ?? []).filter(n => ITEMS.includes(n)).length : ctx.state.history?.[s] ?? 0 }; }), cw = Math.floor((w - 24 - 7 * 10) / 8), h = 44;
  return box({ width: w, spacing: 8, cornerRadius: "concentric" }, HStack({ maxWidth: "infinity" }, t("Last 8 weeks", 15, "semibold"), Spacer(), second("Weeks by their first day", 13)),
    ZStack({ label: "Tasks done in the last 8 weeks: " + list.map(x => x.n).join(", ") }, HStack({ spacing: 10, align: "bottom" }, list.map((x, k) => VStack({ spacing: 4, width: cw },
      ZStack({ align: "bottom", width: cw, height: h }, Capsule({ fill: x.n ? (k === 7 ? BLUE : { color: ink, opacity: 0.4 }) : { color: ink, opacity: 0.15 }, width: Math.min(cw, 12), height: Math.max(Math.min(cw, 12), x.n / ITEMS.length * h) })),
      t(String(partsOf(x.s).n), 13, "regular", { color: { color: ink, opacity: 0.72 } })))))); };

widget = {
  layout: 2,
  initialState: { week: null, done: [], when: {}, history: {} },
  refreshMinutes: 720,
  actions: {
    toggle(ctx, a) { roll(ctx); if (!ITEMS.includes(a?.name)) return; const d = ctx.state.done ?? []; const w = { ...(ctx.state.when ?? {}) }; if (d.includes(a.name)) { ctx.state.done = d.filter(n => n !== a.name); delete w[a.name]; } else { ctx.state.done = [...d, a.name]; w[a.name] = dayOf(ctx.now, ctx.timeZone); } ctx.state.when = w; },
    undo(ctx) { roll(ctx); const d = ctx.state.done ?? [], last = d.at(-1); ctx.state.done = d.slice(0, -1); if (last) { const w = { ...(ctx.state.when ?? {}) }; delete w[last]; ctx.state.when = w; } },
  },
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { medium: ["undo"], large: ["undo"], extraLarge: ["undo"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, d = done(ctx), left = ITEMS.length - d.length, open = ITEMS.filter(n => !d.includes(n));
    const COL = { ...root, design: "rounded", align: "leading", spacing: 0 };
    const value = left ? left + " left" : "All done", label = "Weekly reset";
    if (f === "small") return VStack(COL, hero(label, value, 28, { minScale: 0.8 }), Spacer({ minLength: 4 }), bar(d.length, 122), Spacer({ minLength: 8 }),
      left ? Button({ action: "toggle", args: { name: open[0] } }, box({ height: 40, padding: { horizontal: 8 }, spacing: 0, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }, HStack({ spacing: 8 }, ring(false, 17), t(open[0], 13, "semibold", LEFT))))
        : quiet("Undo last", "undo", {}, { icon: "arrow-bend-up-left", height: 40, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }));
    const head = (w, font) => VStack({ align: "leading", spacing: 8, width: w }, HStack({ align: "bottom", maxWidth: "infinity" }, hero(label, value, font), Spacer({ minLength: 0 }), second(clears(ctx), 15)), bar(d.length, w));
    if (f === "medium") return HStack({ ...COL, spacing: 16, align: "top" },
      VStack({ align: "leading", spacing: 8, width: 116, maxHeight: "infinity" }, hero(label, value, 28, { minScale: 0.8 }), bar(d.length, 116), Spacer({ minLength: 0 }), second(clears(ctx), 13, { minScale: 0.85 })),
      VStack({ ...FULL, margin: { vertical: -4 } }, rows(ctx, Math.floor((H - 32 - 32) / 3), 13, "Tasks")));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...COL, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, head(col, 34), Spacer({ minLength: 16 }), weeks(ctx, col), Spacer({ minLength: 0 })),
        VStack({ width: col, maxHeight: "infinity", margin: { vertical: -4 } }, rows(ctx, Math.floor((H - 32) / ITEMS.length), 15, null, true))); }
    if (f === "large") return VStack(COL, head(W - 40, 34), Spacer({ minLength: 12, maxHeight: 12 }), rows(ctx, Math.floor((H - 40 - 80 - 12) / ITEMS.length), 15, null, true));
    return VStack(COL, head(W - 40, 34), Spacer({ minLength: 16, maxHeight: 16 }), weeks(ctx, W - 40), Spacer({ minLength: 12, maxHeight: 12 }), rows(ctx, Math.floor((H - 40 - 80 - 16 - 124 - 12) / ITEMS.length), 15, null, true));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Gauge({ value: done(ctx).length, min: 0, max: ITEMS.length, valueLabel: String(ITEMS.length - done(ctx).length), label: "Tasks left", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Weekly reset", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(done(ctx).length + " of " + ITEMS.length + " done", { font: 15, lineLimit: 1, minScale: 0.6 }), Progress({ value: done(ctx).length, total: ITEMS.length })),
    inline: ctx => Text("Weekly reset: " + done(ctx).length + " of " + ITEMS.length, { lineLimit: 1, minScale: 0.6 }),
  },
};
