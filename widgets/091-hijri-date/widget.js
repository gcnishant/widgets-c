// Hijri Date: today's date in the Islamic calendar, by the tabular (arithmetic) calculation, worked out on the phone. No location, no web requests.
// Tabular dates follow a fixed 30-year cycle (11 leap years: 2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29). Dates set by local moon sighting,
// or by a country's own calendar, can differ by a day or two. The widget turns the day at midnight, not at sunset.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// The tabular Islamic calendar, counted from the civil epoch (Friday, July 16, 622). A day is the count of days since Jan 1, 1970.
const toHijri = day => { let l = day + 2440588 - 1948440 + 10632; const n = Math.floor((l - 1) / 10631); l = l - 10631 * n + 354;
  const j = Math.floor((10985 - l) / 5316) * Math.floor(50 * l / 17719) + Math.floor(l / 5670) * Math.floor(43 * l / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor(17719 * j / 50) - Math.floor(j / 16) * Math.floor(15238 * j / 43) + 29;
  const m = Math.floor(24 * l / 709); return { y: 30 * n + j - 30, m, d: l - Math.floor(709 * m / 24) }; };
const fromHijri = (y, m, d) => Math.floor((11 * y + 3) / 30) + 354 * y + 30 * m - Math.floor((m - 1) / 2) + d + 1948440 - 385 - 2440588;
const monthLength = (y, m) => fromHijri(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - fromHijri(y, m, 1);
const MONTHS = ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Awwal", "Jumada al-Thani", "Rajab", "Shaban", "Ramadan", "Shawwal", "Dhu al-Qadah", "Dhu al-Hijjah"];
const SHORT = ["Muharram", "Safar", "Rabi I", "Rabi II", "Jumada I", "Jumada II", "Rajab", "Shaban", "Ramadan", "Shawwal", "Dhul-Qadah", "Dhul-Hijjah"];
const OCCASIONS = [[1, 1, "Islamic New Year"], [1, 10, "Ashura"], [9, 1, "Ramadan begins"], [10, 1, "Eid al-Fitr"], [12, 9, "Day of Arafah"], [12, 10, "Eid al-Adha"]];

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Calendar leaf on a deep sky: a cream leaf with a gold band holds the day; white ink, gold for today.
const S = system({ ground: P("#045A7E", "#003A54"), well: P("#014867", "#012A3E"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: P("#FED48C", "#FED48C"), muted: P("#FFFFFFBF", "#FFFFFF9E") });
const { t, second } = S;
const PAGE = P("#FBF6EA", "#F3EBD8"), PAGE_INK = P("#06324A", "#06324A");

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const hijri = ctx => toHijri(todayOf(ctx));
const dateWords = h => h.d + " " + MONTHS[h.m - 1] + " " + h.y;
// The occasions to come, soonest first, over the next 13 months.
const occasions = ctx => { const today = todayOf(ctx), h = hijri(ctx), list = [];
  for (const y of [h.y, h.y + 1]) for (const [m, d, name] of OCCASIONS) { const day = fromHijri(y, m, d); if (day >= today) list.push({ day, name, h: { y, m, d } }); }
  return list.sort((a, b) => a.day - b.day).slice(0, 8); };

// The motif: a calendar leaf, the month on a gold band over the day on a cream page.
const leaf = (ctx, w, h, font = 48) => { const x = hijri(ctx);
  return VStack({ spacing: 0, width: w, height: h, background: PAGE, cornerRadius: "concentric", label: dateWords(x) + " AH" },
    t(MONTHS[x.m - 1], 13, "bold", { color: PAGE_INK, height: 28, maxWidth: "infinity", background: S.accent, minScale: 0.7, padding: { horizontal: 6 } }),
    t(x.d, font, "bold", { color: PAGE_INK, maxHeight: "infinity", accentable: true, contentTransition: "numericText" })); };
const hero = (ctx, font = 28) => { const x = hijri(ctx);
  return VStack({ align: "leading", spacing: 6, ...LEFT }, second(sayDay(todayOf(ctx), ctx.locale, { weekday: "long", month: "long", day: "numeric" }), 15, { minScale: 0.8 }),
    t(x.d + " " + MONTHS[x.m - 1], font, "bold", { minScale: 0.6 }), second(x.y + " AH", 15)); };
// The month as nights: one dot a day, the days gone by in gold, today ringed.
const month = (ctx, w) => { const x = hijri(ctx), n = monthLength(x.y, x.m), size = w / 30;
  return VStack({ align: "leading", spacing: 6, width: w }, HStack({ width: w }, t("Day " + x.d + " of " + n, 15, "semibold"), Spacer(), second(n - x.d === 0 ? "Last day" : (n - x.d) + " left", 13)),
    Dots({ data: Array.from({ length: 30 }, (_, i) => (i >= n ? null : i < x.d ? 1 : 0)), columns: 30, gap: 0.3, color: S.accent, empty: { color: S.ink, opacity: 0.2 }, today: x.d - 1, width: w, height: size, label: "Days of the month, today ringed" })); };
const row = (ctx, o, h) => HStack({ spacing: 12, height: h, maxWidth: "infinity" },
  S.chip(sayDay(o.day, ctx.locale, { month: "short", day: "numeric" }), 15, { width: 72, height: 24, cornerRadius: 8, color: PAGE_INK, padding: 0 }),
  t(o.name, 15, "semibold", { ...LEFT, minScale: 0.8 }), second(o.day - todayOf(ctx) <= 1 ? sayIn(o.day - todayOf(ctx)) : (o.day - todayOf(ctx)) + " days", 15, { fixedSize: true }));
const list = (ctx, h) => List({ id: "days", spacing: 0 }, Header({ height: 32 }, t("Coming up", 17, "semibold", { ...LEFT, minScale: 0.8 })), occasions(ctx).map(o => row(ctx, o, h)));
const note = s => second(s, 13, { color: S.muted, ...LEFT, lineLimit: 2 });
// The months of this Hijri year, each with the Gregorian day it starts on; this month in gold.
const year = (ctx, w) => { const x = hijri(ctx), cw = (w - 16) / 3;
  return VStack({ align: "leading", spacing: 8, width: w }, t("Year " + x.y, 15, "semibold", { height: 20 }), VStack({ align: "leading", spacing: 4 },
    [0, 1, 2, 3].map(r => HStack({ spacing: 8 }, [0, 1, 2].map(c => { const m = r * 3 + c + 1, on = m === x.m;
      return VStack({ align: "leading", spacing: 4, width: cw, height: 36 }, t(SHORT[m - 1], 13, on ? "bold" : "regular", { color: on ? S.accent : S.ink }), t(sayDay(fromHijri(x.y, m, 1), ctx.locale, { month: "short", day: "numeric" }), 13, "regular", { color: on ? S.accent : S.muted })); }))))); };

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { const o = occasions(ctx)[0]; return !!o && o.day - todayOf(ctx) <= 1; },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, root = { ...S.root, align: "leading", spacing: 0 }, x = hijri(ctx), next = occasions(ctx)[0];
    if (f === "small") return VStack({ ...root, spacing: 8 }, leaf(ctx, W - 40, H - 40 - 26, 48), second(x.y + " AH · " + sayDay(todayOf(ctx), ctx.locale, { month: "short", day: "numeric" }), 13, { ...LEFT, height: 18, minScale: 0.9 }));
    if (f === "medium") return HStack({ ...root, spacing: 16 }, leaf(ctx, 96, H - 40, 48), VStack({ align: "leading", spacing: 8, ...FULL, frameAlign: "leading" }, hero(ctx, 20),
      t(next.name + " " + sayIn(next.day - todayOf(ctx)), 15, "semibold", { color: S.accent, minScale: 0.8 }), Spacer({ minLength: 0 }), note("Sighting can differ by a day")));
    const top = HStack({ spacing: 16, height: 96 }, leaf(ctx, 96, 96, 48), hero(ctx));
    if (f === "extraWide") { const cw = (W - 72) / 2;
      return HStack({ ...root, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 16, width: cw, maxHeight: "infinity" }, top, month(ctx, cw), Spacer({ minLength: 0 }), note("Tabular dates. Local sighting can differ by a day.")),
        VStack({ width: cw, maxHeight: "infinity" }, list(ctx, (H - 40 - 32) / 6))); }
    const monthH = 26 + (W - 40) / 30, rest = H - 40 - 96 - 16 - monthH - 16 - 18 - 8 - (f === "extraLarge" ? 184 + 16 : 0);
    return VStack({ ...root, spacing: 16 }, top, month(ctx, W - 40), f === "extraLarge" ? year(ctx, W - 40) : null,
      VStack({ height: rest }, list(ctx, (rest - 32) / Math.max(3, Math.floor((rest - 32) / 36)))), VStack({ margin: { top: -8 } }, note("Tabular dates. Local sighting can differ by a day.")));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const x = hijri(ctx); return VStack({ spacing: 0 }, Text(String(x.d), { font: 20, weight: "bold", lineLimit: 1 }), Text(MONTHS[x.m - 1].split(" ")[0], { font: 13, lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const x = hijri(ctx), o = occasions(ctx)[0]; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(x.d + " " + MONTHS[x.m - 1], { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }), Text(x.y + " AH", { font: 15, lineLimit: 1 }),
      Text(o.name + " " + sayIn(o.day - todayOf(ctx)), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => Text(dateWords(hijri(ctx)) + " AH", { lineLimit: 1, minScale: 0.6 }),
  },
};
