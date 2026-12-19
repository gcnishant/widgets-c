// Week Number: today's ISO 8601 week, the day of the year and the days left. Worked out on the phone, nothing is fetched.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const TEAL = P("#0E6E6E", "#5ED1C8"), PALE = P("#0E6E6E2E", "#5ED1C833");
const { t, second, hero, muted, ground, root: base } = system({ accent: TEAL });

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
const weekNumber = day => { const thursday = day - (partsOf(day).weekday + 6) % 7 + 3; return 1 + Math.floor((thursday - dayAt(partsOf(thursday).year, 1, 1)) / 7); };
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));

// Everything the widget shows, for one day. ISO weeks start on Monday; week 1 holds the year's first Thursday.
const facts = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), p = partsOf(today), week = weekNumber(today);
  const isoYear = partsOf(today - (p.weekday + 6) % 7 + 3).year, weeks = weekNumber(dayAt(isoYear, 12, 28));
  const doy = dayOfYear(today), inYear = dayAt(p.year + 1, 1, 1) - dayAt(p.year, 1, 1);
  return { today, p, week, isoYear, weeks, doy, inYear, left: inYear - doy, days: weekOf(today, 1), quarter: Math.floor((p.month - 1) / 3) + 1 };
};
const span = (f, ctx) => sayDay(f.days[0], ctx.locale, { month: "short", day: "numeric" }) + " to " + sayDay(f.days[6], ctx.locale, partsOf(f.days[0]).month === partsOf(f.days[6]).month ? { day: "numeric" } : { month: "short", day: "numeric" });

const strip = (f, ctx, w) => { const cw = Math.floor(w / 7), labels = weekdayLabels(ctx.locale, 1);
  return HStack({ spacing: 0, width: cw * 7 }, f.days.map((d, i) => { const on = d === f.today;
    return VStack({ spacing: 4, width: cw }, t(labels[i], 13, "regular", { color: muted }),
      ZStack({ width: cw, height: 24 }, Circle({ fill: on ? TEAL : "clear", width: 24, height: 24 }), t(partsOf(d).n, 13, on ? "bold" : "regular", { color: on ? ground : undefined, monospacedDigit: true }))); })); };
const yearDots = (f, w, cols = 13) => { const rows = Math.ceil(f.weeks / cols), cell = w / cols;
  return Dots({ data: Array.from({ length: f.weeks }, (_, i) => (i < f.week ? 1 : 0)), columns: cols, gap: 0.3, shape: "rounded", color: TEAL, empty: PALE, today: f.week - 1, width: w, height: rows * cell }); };
const head = (f, ctx, size = 48) => VStack({ align: "leading", spacing: 2, ...LEFT }, hero("Week of year", String(f.week), size), second(span(f, ctx), 15));
const bar = (f, w) => VStack({ align: "leading", spacing: 6, width: w },
  ZStack({ align: "leading", width: w, height: 8 }, Capsule({ fill: PALE }), Capsule({ fill: TEAL, width: Math.max(8, w * f.doy / f.inYear) })),
  second("Day " + f.doy + " · " + count(f.left, "day") + " left", 13));
const cell = (label, value) => VStack({ align: "leading", spacing: 4, ...LEFT }, second(label, 13), t(value, 15, "semibold"));
const factRow = f => HStack({ spacing: 8, maxWidth: "infinity" }, cell("Day of year", String(f.doy)), cell("Days left", String(f.left)), cell("Quarter", "Q" + f.quarter));
const block = (title, kid) => VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t(title, 15, "semibold", LEFT), kid);
const month = (f, ctx, w) => { const cw = w / 8, rows = monthGrid(f.p.year, f.p.month, 1), labels = weekdayLabels(ctx.locale, 1);
  const c = (s, o = {}) => t(s, 13, "regular", { width: cw, height: 24, textAlign: "center", monospacedDigit: true, ...o });
  return VStack({ spacing: 2, width: w },
    HStack({ spacing: 0 }, c("Wk", { color: muted }), labels.map(l => c(l, { color: muted }))),
    rows.map(r => HStack({ spacing: 0 }, c(weekNumber(r[0].day), { color: TEAL, weight: "semibold" }),
      r.map(x => x.day === f.today ? ZStack({ width: cw, height: 24 }, Circle({ fill: TEAL, width: 24, height: 24 }), t(x.n, 13, "bold", { color: ground }))
        : c(x.inMonth ? x.n : "", { color: x.inMonth ? undefined : muted }))))); };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = facts(ctx), fam = ctx.family, w = ctx.width - 40;
    if (fam === "small")
      return VStack({ ...base, align: "leading", spacing: 0 }, hero("Week of year", String(f.week), 48), second("Day " + f.doy + " of " + f.inYear, 13), Spacer({ minLength: 4 }),
        Dots({ data: f.days.map(d => (d <= f.today ? 1 : 0)), columns: 7, gap: 0.35, color: TEAL, empty: PALE, today: f.days.indexOf(f.today), width: w, height: w / 7 }));
    const top = HStack({ spacing: 16, maxWidth: "infinity" }, head(f, ctx, fam === "medium" ? 48 : 34), VStack({ align: "leading", spacing: 10 }, strip(f, ctx, 168), bar(f, 168)));
    if (fam === "medium") return VStack({ ...base }, top);
    const grid = block(f.weeks + " weeks in " + f.isoYear, yearDots(f, fam === "extraWide" ? 335 : w));
    if (fam === "extraWide")
      return HStack({ ...base, align: "top", spacing: 32 },
        VStack({ spacing: 12, width: 335 }, top, grid, factRow(f), Spacer({ minLength: 0 })),
        VStack({ spacing: 16, width: 335 }, block(sayDay(f.today, ctx.locale, { month: "long", year: "numeric" }), month(f, ctx, 335)), block("Year " + f.p.year, bar(f, 335)), Spacer({ minLength: 0 })));
    return VStack({ ...base, spacing: 12 }, top, grid,
      fam === "extraLarge" ? block(sayDay(f.today, ctx.locale, { month: "long", year: "numeric" }), month(f, ctx, w)) : null, factRow(f), Spacer({ minLength: 0 }));
  },
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Text("Week", { font: 12, color: "secondary" }), Text(String(facts(ctx).week), { font: 24, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const f = facts(ctx);
      return VStack({ align: "leading", spacing: 0, ...LEFT }, Text("Week " + f.week, { font: 15, weight: "semibold", lineLimit: 1 }),
        Text("Day " + f.doy + " of " + f.inYear, { font: 15, lineLimit: 1 }), Text(span(f, ctx), { font: 15, lineLimit: 1, color: "secondary" })); },
    inline: ctx => { const f = facts(ctx); return Text("Week " + f.week + " · Day " + f.doy); },
  },
  extraWide: ctx => widget.render(ctx),
};
