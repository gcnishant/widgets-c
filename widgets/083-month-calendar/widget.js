// Month Calendar: this month at a glance, with today marked. Step to other months and back. No location, no web requests.
// Weeks start on Sunday. For Monday, set FIRST_WEEKDAY to 1.
const FIRST_WEEKDAY = 0;

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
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
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const weekNumber = day => { const thursday = day - (partsOf(day).weekday + 6) % 7 + 3; return 1 + Math.floor((thursday - dayAt(partsOf(thursday).year, 1, 1)) / 7); };
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const S = system({ ground: P("#FEC4BE", "#431614"), well: P("#FFABA3", "#572220"), ink: P("#371210", "#FFEDEB"), gray: P("#371210BF", "#FFEDEBB8"), accent: P("#8A0314", "#FFB0A9"), muted: P("#371210B8", "#FFEDEB9E") });
const { t, second, quiet, round } = S;

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
// The month shown: months away from this one. A step taken on an earlier day is forgotten, so each new day opens on this month.
const offsetOf = ctx => (ctx.state.on === todayOf(ctx) ? ctx.state.offset || 0 : 0);
const shown = ctx => { const p = partsOf(todayOf(ctx)), m = p.month - 1 + offsetOf(ctx); return { year: p.year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 + 1 }; };
const monthName = (y, m, locale, o = { month: "long", year: "numeric" }) => sayDay(dayAt(y, m, 1), locale, o);

// The motif: a tear-off block. A deep red band with the weekday and month over today's number.
const block = (ctx, w, h, big) => { const d = todayOf(ctx);
  return VStack({ spacing: 0, width: w, height: h, background: S.accent, cornerRadius: "concentric", label: "Today, " + sayDay(d, ctx.locale, { weekday: "long", month: "long", day: "numeric" }) },
    t(sayDay(d, ctx.locale, { weekday: "short" }) + " · " + sayDay(d, ctx.locale, { month: "short" }), 13, "semibold", { color: S.ground, height: 30, maxWidth: "infinity", background: { color: "#000000", opacity: 0.18 } }),
    t(partsOf(d).n, big, "bold", { color: S.ground, maxHeight: "infinity", accentable: true, contentTransition: "numericText" })); };

// The grid of a month: weekday letters, then always 6 week rows, so the height never changes. Today in a red disc.
const grid = (ctx, y, m, w, rowH, fixed = true) => { const today = todayOf(ctx), cw = w / 7, weeks = monthGrid(y, m, FIRST_WEEKDAY);
  while (fixed && weeks.length < 6) weeks.push(null);
  const cell = c => { const on = c && c.inMonth && c.day === today;
    if (!c || !c.inMonth) return Rectangle({ fill: "clear", width: cw, height: rowH });
    return ZStack({ width: cw, height: rowH }, on ? Capsule({ fill: S.accent, width: Math.min(cw - 2, 30), height: rowH }) : null,
      t(c.n, 13, on ? "bold" : "regular", { color: on ? S.ground : S.ink, monospacedDigit: true, label: on ? "Today, " + c.n : undefined })); };
  return VStack({ spacing: 0, width: w },
    HStack({ spacing: 0 }, weekdayLabels(ctx.locale, FIRST_WEEKDAY).map(l => t(l, 13, "semibold", { color: S.muted, width: cw, height: 18 }))),
    weeks.map(row => (row ? HStack({ spacing: 0 }, row.map(cell)) : Rectangle({ fill: "clear", width: w, height: rowH })))); };

// The line over the grid: the month's name, and the buttons that step back, forward and to today.
const nav = (ctx, w) => { const s = shown(ctx), off = offsetOf(ctx);
  return HStack({ spacing: 8, width: w, height: 32 }, t(monthName(s.year, s.month, ctx.locale), 17, "semibold", { ...LEFT, minScale: 0.8 }),
    quiet("Today", "today", {}, { hidden: off === 0, font: 13 }),
    round("caret-left", "Previous month", "step", { by: -1 }), round("caret-right", "Next month", "step", { by: 1 })); };

const daysLeft = ctx => { const p = partsOf(todayOf(ctx)), n = daysInMonth(p.year, p.month) - p.n; return n === 0 ? "Last day" : n + (n === 1 ? " day left" : " days left"); };
const hero = ctx => { const d = todayOf(ctx);
  return VStack({ align: "leading", spacing: 2, ...LEFT }, second(sayDay(d, ctx.locale, { weekday: "long" })), t(sayDay(d, ctx.locale, { month: "long", day: "numeric" }), 28, "bold", { minScale: 0.8 }), second(daysLeft(ctx) + " in " + sayDay(d, ctx.locale, { month: "long" }), 15, { minScale: 0.8 })); };

// The year as 12 months side by side: each a track that fills as its days go by, this month part full.
const year = (ctx, w, h) => { const d = todayOf(ctx), y = partsOf(d).year, len = dayAt(y + 1, 1, 1) - dayAt(y, 1, 1), bw = (w - 11 * 6) / 12, bh = h - 20 - 8 - 18 - 4;
  const fill = m => { const first = dayAt(y, m, 1), n = daysInMonth(y, m); return Math.max(0, Math.min(1, (d - first + 1) / n)); };
  return VStack({ align: "leading", spacing: 8, width: w, height: h },
    HStack({ width: w, height: 20 }, t(String(y), 15, "semibold"), Spacer(), second("Day " + dayOfYear(d) + " of " + len, 13)),
    ZStack({ label: "The year so far, day " + dayOfYear(d) + " of " + len }, HStack({ spacing: 6, align: "bottom" },
      daysFrom(1, 12).map(m => VStack({ spacing: 4, width: bw },
        ZStack({ align: "bottom", width: bw, height: bh, clip: "capsule" }, Rectangle({ fill: { color: S.ink, opacity: 0.15 }, width: bw, height: bh }), Rectangle({ fill: S.accent, width: bw, height: bh * fill(m), accentable: true })),
        t(monthName(y, m, ctx.locale, { month: "narrow" }), 13, m === partsOf(d).month ? "bold" : "regular", { color: m === partsOf(d).month ? S.ink : S.muted, height: 18 })))))); };

widget = {
  layout: 2,
  initialState: { offset: 0, on: null },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    step(ctx, args) { const off = offsetOf(ctx) + (args?.by || 0); ctx.state.offset = Math.max(-120, Math.min(120, off)); ctx.state.on = todayOf(ctx); },
    today(ctx) { ctx.state.offset = 0; ctx.state.on = todayOf(ctx); },
  },
  leftOut: { small: ["step", "today"], medium: ["step", "today"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, root = { ...S.root, align: "leading" };
    const p = partsOf(todayOf(ctx));
    if (f === "small")
      return VStack({ ...root, spacing: 8 }, block(ctx, W - 40, H - 40 - 26, 48), second(daysLeft(ctx), 13, { ...LEFT, height: 18 }));
    if (f === "medium") {   // today's block at the left, this month's grid at the right, as many week rows as the month has
      const rows = monthGrid(p.year, p.month, FIRST_WEEKDAY).length;
      return HStack({ ...root, spacing: 16, align: "center" }, block(ctx, 84, H - 40, 48), grid(ctx, p.year, p.month, W - 40 - 84 - 16, (H - 40 - 18) / rows, false));
    }
    const wide = f === "extraWide", colW = wide ? (W - 40 - 32) / 2 : W - 40, s = shown(ctx);
    const top = HStack({ spacing: 16, height: 96, align: "center" }, block(ctx, 96, 96, 48), hero(ctx));
    const month = rowH => VStack({ spacing: 8, width: colW }, nav(ctx, colW), grid(ctx, s.year, s.month, colW, rowH));
    if (wide) return HStack({ ...root, spacing: 32, align: "top" }, VStack({ spacing: 24, width: colW, align: "leading" }, top, year(ctx, colW, H - 40 - 96 - 24)), month((H - 40 - 40 - 18) / 6));
    if (f === "large") return VStack({ ...root, spacing: 16 }, top, month((H - 40 - 96 - 16 - 40 - 18) / 6));
    return VStack({ ...root, spacing: 16 }, top, month(30), year(ctx, colW, H - 40 - 96 - 16 - 40 - 18 - 180 - 16));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Text(sayDay(todayOf(ctx), ctx.locale, { weekday: "short" }), { font: 13, weight: "semibold", lineLimit: 1 }), Text(String(partsOf(todayOf(ctx)).n), { font: 28, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const d = todayOf(ctx);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(monthName(partsOf(d).year, partsOf(d).month, ctx.locale) + " · Week " + weekNumber(weekOf(d, FIRST_WEEKDAY)[FIRST_WEEKDAY === 0 ? 1 : 0]), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        HStack({ spacing: 0 }, weekOf(d, FIRST_WEEKDAY).map(x => VStack({ spacing: 0, maxWidth: "infinity" },
          Text(sayDay(x, ctx.locale, { weekday: "narrow" }), { font: 13, color: "secondary" }),
          Text(String(partsOf(x).n), { font: 15, weight: x === d ? "bold" : "regular", color: x === d ? undefined : "secondary", monospacedDigit: true }))))); },
    inline: ctx => Text("Week " + weekNumber(todayOf(ctx)) + " · Day " + dayOfYear(todayOf(ctx))),
  },
};
