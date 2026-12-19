// Roman Date: today's day, month and year in Roman numerals, worked out on the phone. Nothing is fetched.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const { t, second, box, accent, muted, root: base } = system({ ground: P("#FEC4BE", "#431614"), well: P("#FFABA3", "#572220"), ink: P("#371210", "#FFEDEB"), gray: P("#371210BF", "#FFEDEBB8"), accent: P("#8A0314", "#FFB0A9"), muted: P("#371210B8", "#FFEDEB9E") });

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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// Standard Roman numerals (1 to 3999), with subtractive pairs like IV, IX, XL, XC, CD and CM.
const STEPS = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const roman = n => { let out = ""; for (const [v, s] of STEPS) while (n >= v) { out += s; n -= v; } return out; };
// The numeral split by place value: 2026 = MM + XX + VI = 2000 + 20 + 6.
const places = n => [1000, 100, 10, 1].map(p => Math.floor(n / p) % 10 * p).filter(v => v > 0);
const breakdown = n => { const ps = places(n); return ps.map(roman).join(" + ") + " = " + ps.join(" + "); };
const KEY = [["I", 1], ["V", 5], ["X", 10], ["L", 50], ["C", 100], ["D", 500], ["M", 1000]];

const today = ctx => { const d = dayOf(ctx.now, ctx.timeZone), p = partsOf(d); return { d, p, day: roman(p.n), month: roman(p.month), year: roman(p.year) }; };
const pairCol = (label, value, font, o = {}) => VStack({ align: "leading", spacing: 2, ...LEFT, ...o }, second(label, 15), t(value, font, "bold", { color: accent, accentable: true, ...o.v }));
const dayMonth = (r, font) => HStack({ spacing: 8, maxWidth: "infinity" }, pairCol("Day", r.day, font), pairCol("Month", r.month, font));
const words = (r, ctx) => VStack({ align: "leading", spacing: 8, ...LEFT }, VStack({ align: "leading", spacing: 2 }, second("Today", 15), t(sayDay(r.d, ctx.locale, { weekday: "long" }), 20, "semibold")), second(sayDay(r.d, ctx.locale, { month: "long", day: "numeric" }) + "\n" + r.p.year, 15, { lineLimit: 2 }));
const row = (label, value, n) => VStack({ align: "leading", spacing: 4, ...LEFT }, t(label + " " + value, 15, "semibold"), second(breakdown(n), 13));
const keyRow = w => HStack({ spacing: 6, width: w }, KEY.map(([s, v]) => VStack({ spacing: 2, maxWidth: "infinity" }, t(s, 15, "bold", { color: accent }), second(v, 13))));
const heroRow = r => HStack({ spacing: 12, maxWidth: "infinity", align: "bottom" },
  [["Day", r.day, 64], ["Month", r.month, 64], ["Year", r.year, 0]].map(([l, v, w]) => VStack({ align: "leading", spacing: 2, ...(w ? { width: w } : LEFT) }, second(l, 15), t(v, 28, "bold", { minScale: 0.6, color: accent, accentable: true }))));
const RULES = ["Read from left to right and add: VI is 5 + 1, so 6.", "A smaller numeral before a larger one takes away: IV is 4, IX is 9.", "A numeral repeats at most 3 times: XXX is 30, and 40 is XL."];
const rules = () => VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t("How to read them", 15, "semibold"), RULES.map(x => second(x, 13, { lineLimit: 2, ...LEFT })));

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const r = today(ctx), f = ctx.family, w = ctx.width - 40;
    if (f === "small")
      return VStack({ ...base, align: "leading", spacing: 6 }, t("Roman date", 15, "semibold"), dayMonth(r, 17), pairCol("Year", r.year, 17), Spacer({ minLength: 0 }));
    if (f === "medium")
      return HStack({ ...base, spacing: 16 },
        box({ spacing: 8, width: 168, maxHeight: "infinity", margin: { vertical: -4, leading: -4 } }, pairCol("Year", r.year, 28, { v: { minScale: 0.6 } }), dayMonth(r, 20)), words(r, ctx));
    const rows = VStack({ spacing: 8, maxWidth: "infinity" }, row("Day", r.day, r.p.n), row("Month", r.month, r.p.month), row("Year", r.year, r.p.year));
    const top = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t(sayDay(r.d, ctx.locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" }), 15, "semibold", { minScale: 0.87 }), heroRow(r));
    const key = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t("The seven numerals", 15, "semibold"), keyRow(f === "extraWide" ? 335 : w));
    if (f === "extraWide")
      return HStack({ ...base, align: "top", spacing: 32 }, VStack({ spacing: 16, width: 335 }, top, rows, key, Spacer({ minLength: 0 })),
        VStack({ spacing: 16, width: 335 }, rules(), VStack({ align: "leading", spacing: 4, maxWidth: "infinity" }, t("The next days", 15, "semibold"),
          [1, 2, 3, 4, 5].map(i => HStack({ spacing: 8, height: 22 }, second(sayDay(r.d + i, ctx.locale), 13, LEFT), t("Day " + roman(partsOf(r.d + i).n), 13, "semibold", { color: accent })))), Spacer({ minLength: 0 })));
    return VStack({ ...base, spacing: 16 }, top, rows, key, f === "extraLarge" ? rules() : null, Spacer({ minLength: 0 }));
  },
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Text("Day", { font: 12, color: "secondary" }), Text(today(ctx).day, { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const r = today(ctx);
      return VStack({ align: "leading", spacing: 0, ...LEFT }, Text("Roman date", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text("Day " + r.day + " · Month " + r.month, { font: 15, lineLimit: 1, minScale: 0.6 }), Text("Year " + r.year, { font: 15, lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const r = today(ctx); return Text(r.day + " · " + r.month + " · " + r.year, { lineLimit: 1, minScale: 0.6 }); },
  },
  extraWide: ctx => widget.render(ctx),
};
