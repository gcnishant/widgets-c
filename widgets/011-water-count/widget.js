// Water Count: tap once for each glass of water, see today against a goal of 8 on a shelf of glasses, start fresh at midnight.
const GOAL = 8;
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// Shelf of glasses: white ground, deep blue for a glass you drank, pale blue for one to go.
const GROUND = P("#FFFFFF", "#10161C"), PALE = P("#E3EEF7", "#22313F"), INK = P("#142C40", "#E6F0F8"), GRAY = P("#142C40B3", "#E6F0F8B3"), MUTED = P("#142C409E", "#E6F0F88C"), ACCENT = P("#2273B5", "#5AA8F0"), INK25 = { color: INK, opacity: 0.18 };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const ROOT = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACCENT, color: INK, lineGap: 3, padding: 4, design: "rounded", ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const got = (ctx, day) => ctx.state.log[day] ?? 0;
const today = ctx => got(ctx, todayOf(ctx));
const heroWords = n => (n === 0 ? GOAL + " to go" : n > GOAL ? count(n, "glass", "glasses") : n + " of " + GOAL);
const verdict = n => (n >= GOAL ? "Done for today" : n === 0 ? "None yet" : GOAL - n + " to go");
const hero = (ctx, font) => VStack({ align: "leading", spacing: 2, ...LEFT },
  second("Water today"),
  t(heroWords(today(ctx)), font, "bold", { color: today(ctx) >= GOAL ? ACCENT : INK, contentTransition: "numericText", accentable: true, minScale: 0.8, ...LEFT }));

// One glass: a tapered cup, deep blue once drunk.
const glass = (full, w, h) => Path({ d: [["M", 0, 0], ["L", 1, 0], ["L", 0.84, 1], ["L", 0.16, 1], ["Z"]], fill: full ? ACCENT : PALE, width: w, height: h, accentable: full });
const shelf = (ctx, width, h, gap) => { const n = today(ctx), w = Math.floor((width - (GOAL - 1) * gap) / GOAL);
  return HStack({ spacing: gap, width, frameAlign: "leading", label: Math.min(n, GOAL) + " of " + GOAL + " glasses" }, Array.from({ length: GOAL }, (_, i) => glass(i < n, w, h))); };

const add = (word, h, o = {}) => Button({ action: "add" }, HStack({ spacing: 6, height: h, padding: { horizontal: 16 }, background: ACCENT, clip: "capsule", ...o },
  Icon("plus", { font: 17, weight: "semibold", color: GROUND, ...(word ? {} : { label: "Add a glass" }) }), word ? t(word, 15, "semibold", { color: GROUND, padding: { trailing: 4 } }) : null));
const minus = (ctx, d) => Button({ action: "remove", hidden: today(ctx) === 0 }, Icon("minus", { label: "Remove a glass", font: 17, weight: "semibold", color: INK, width: d, height: d, border: { color: { color: INK, opacity: 0.3 }, width: 1 }, clip: "circle" }));
const buttons = (ctx, h, o = {}, word = "Glass") => HStack({ spacing: 8, ...o }, minus(ctx, h), add(word, h, { maxWidth: "infinity" }));

// The week: a bar for each of the last 7 days, as full as the day was; a day with none is a dot.
const week = (ctx, width, h) => { const d0 = todayOf(ctx), w = 14;
  return HStack({ spacing: 0, width }, Array.from({ length: 7 }, (_, i) => { const day = d0 - 6 + i, v = got(ctx, day), isToday = day === d0;
    return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 4, width: 28 },
      ZStack({ align: "bottom", width: w, height: h }, Capsule({ fill: v > 0 ? ACCENT : isToday ? INK : INK25, width: w, height: Math.max(w, h * Math.min(v, GOAL) / GOAL) })),
      t(sayDay(day, ctx.locale, { weekday: "narrow" }), 13, isToday ? "semibold" : "regular", { color: isToday ? INK : MUTED, label: sayDay(day, ctx.locale, { weekday: "long" }) + ", " + count(v, "glass", "glasses") }))];
  })); };
const weekLine = ctx => { const days = Array.from({ length: 7 }, (_, i) => got(ctx, todayOf(ctx) - i)).filter(v => v >= GOAL).length;
  return HStack({ maxWidth: "infinity" }, t("Last 7 days", 15, "semibold"), Spacer(), second(count(days, "full day"))); };
// The month: 4 weeks of dots, each as strong as the day was full.
const month = (ctx, width, h) => { const d0 = todayOf(ctx), data = Array.from({ length: 28 }, (_, i) => Math.min(got(ctx, d0 - 27 + i), GOAL) / GOAL), full = data.filter(v => v >= 1).length;
  return VStack({ align: "leading", spacing: 8, ...LEFT },
    HStack({ maxWidth: "infinity" }, t("Last 4 weeks", 15, "semibold"), Spacer(), second(count(full, "full day"))),
    Dots({ data, columns: 7, gap: 0.3, shape: "rounded", color: ACCENT, empty: INK25, today: 27, width, height: h, frameAlign: "leading", label: count(full, "full day") + " in the last 4 weeks" })); };

widget = {
  layout: 2,
  initialState: { log: {} },
  refreshMinutes: 720,
  actions: {
    add(ctx) { const d = todayOf(ctx), log = Object.fromEntries(Object.entries(ctx.state.log).filter(([k]) => +k > d - 60)); log[d] = Math.min(99, (log[d] ?? 0) + 1); ctx.state.log = log; },
    remove(ctx) { const d = todayOf(ctx); if (got(ctx, d) > 0) ctx.state.log[d] = got(ctx, d) - 1; },
  },
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, n = today(ctx);
    const BASE = { ...ROOT, align: "leading", spacing: 0 };
    if (f === "small") return VStack(BASE, hero(ctx, 28), Spacer({ minLength: 6 }), shelf(ctx, W - 40, 18, 4), Spacer({ minLength: 8 }), buttons(ctx, 36, { margin: { horizontal: -4, bottom: -4 } }, null));
    if (f === "medium") return VStack(BASE,
      HStack({ align: "top", spacing: 12 }, VStack({ align: "leading", spacing: 4, ...LEFT }, hero(ctx, 34), second(verdict(n), 15, LEFT)), buttons(ctx, 40, { width: 164, margin: { trailing: -4, top: -4 } })),
      Spacer({ minLength: 8 }), shelf(ctx, W - 40, 30, 10));
    const head = (w, font = 34) => VStack({ align: "leading", spacing: 4, width: w }, hero(ctx, font), second(verdict(n), 15, LEFT));
    const button = o => buttons(ctx, 40, { maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 }, ...o });
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...ROOT, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, head(col), Spacer({ minLength: 16 }), shelf(ctx, col, 96, 8), Spacer({ minLength: 16 }), button()),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, weekLine(ctx), Spacer({ minLength: 8 }), week(ctx, col, 52), Spacer({ minLength: 16 }), month(ctx, col, 132))); }
    if (f === "extraLarge") return VStack(BASE, head(W - 40), Spacer({ minLength: 16 }), shelf(ctx, W - 40, 96, 8), Spacer({ minLength: 16 }), weekLine(ctx), Spacer({ minLength: 8 }), week(ctx, W - 40, 44),
      Spacer({ minLength: 16 }), month(ctx, W - 40, 112), Spacer({ minLength: 16 }), button());
    return VStack(BASE, head(W - 40), Spacer({ minLength: 16 }), shelf(ctx, W - 40, Math.max(56, H - 40 - 250), 8), Spacer({ minLength: 16 }), week(ctx, W - 40, 44), Spacer({ minLength: 16 }), button());
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Gauge({ value: Math.min(today(ctx), GOAL), min: 0, max: GOAL, valueLabel: String(today(ctx)), label: "Water", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 3, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 4 }, Icon("drop", { font: 14, style: "fill" }), Text("Water", { font: 15, weight: "semibold" })),
      Text(today(ctx) + " of " + GOAL + " glasses", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Progress({ value: Math.min(today(ctx), GOAL), total: GOAL })),
    inline: ctx => Text("Water " + today(ctx) + " of " + GOAL + " glasses", { lineLimit: 1, minScale: 0.6 }),
  },
  control: ctx => ({ title: "Add a glass", value: today(ctx) + " of " + GOAL, icon: "drop", action: "add" }),
};
