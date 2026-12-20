// Nepali Date: today's Bikram Sambat (BS) date, worked out from a published month-length table.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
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
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => Array.from({ length: 7 }, (_, i) => sayDay(3 + firstWeekday + i, locale, { weekday: width }));

// BS month lengths, Baisakh to Chaitra. They follow no rule, so they come from a table.
// 2075 to 2090: medic/bikram-sambat (Apache-2.0), https://github.com/medic/bikram-sambat.
// 2091 to 2095: npdatetime v0.2.4 (MIT), Copyright (c) 2026 Amrit Giri, https://github.com/4mritGiri/npdatetime.
// Month lengths extracted and reformatted as this JavaScript table; later years are projections.
// Retain the upstream licenses with redistributed copies: docs/licenses/ and docs/third-party-notices.md.
const BS = {
  2075: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], 2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], 2077: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2078: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30], 2079: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], 2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31], 2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], 2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30], 2085: [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30], 2086: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
  2087: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30], 2088: [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30], 2089: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
  2090: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], 2091: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30], 2092: [30, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30],
  2093: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], 2094: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30], 2095: [31, 31, 32, 31, 31, 31, 30, 29, 30, 30, 30, 30],
};
const FIRST_YEAR = 2075, LAST_YEAR = 2095, ANCHOR = dayAt(2023, 4, 14);   // anchor: BS 2080 Baisakh 1 is 14 April 2023
const yearLen = y => BS[y].reduce((a, b) => a + b, 0);
const START = (() => { let d = ANCHOR; for (let y = FIRST_YEAR; y < 2080; y++) d -= yearLen(y); return d; })();   // BS 2075 Baisakh 1
// The BS date of a day (days since 1970): y, m (0 is Baisakh), d, len (days in that month), first (its day 1), newYear (the next Baisakh 1). null outside the table.
const bsOf = day => {
  if (!(day >= START)) return null;
  let first = START;
  for (let y = FIRST_YEAR; y <= LAST_YEAR; y++) {
    const yearStart = first;
    for (let m = 0; m < 12; m++) {
      const len = BS[y][m];
      if (day < first + len) return { y, m, d: day - first + 1, len, first, newYear: yearStart + yearLen(y) };
      first += len;
    }
  }
  return null;
};
const DEV = s => String(s).replace(/\d/g, c => "०१२३४५६७८९"[c]);
const MONTHS_NE = ["बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कार्तिक", "मंसिर", "पुष", "माघ", "फागुन", "चैत"];
const MONTHS_EN = ["Baisakh", "Jestha", "Asar", "Shrawan", "Bhadra", "Asoj", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
const WEEK_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WHITE = "#FFFFFF", RED = "#C8102E", BAND = "#8E0B20";
const S = system({ ground: P("#1E2C6B", "#121B47"), well: P("#18245A", "#0C1336"), ink: WHITE, gray: "#FFFFFFC7", accent: RED, muted: "#FFFFFFA6" });
const { t, second } = S, MUTED = { color: S.muted };

// Everything the families show, worked out once.
const facts = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), b = bsOf(today), ad = sayDay(today, ctx.locale, { month: "short", day: "numeric", year: "numeric" });
  if (!b) return { today, ad };
  const wd = partsOf(today).weekday, left = b.len - b.d, ny = b.newYear - today, en = MONTHS_EN[b.m];
  return { today, ad, b, en, ne: MONTHS_NE[b.m] + " " + DEV(b.y), bsLine: WEEK_EN[wd] + ", " + b.d + " " + en + " " + b.y,
    left: left === 0 ? "Last day of " + en : count(left, "day") + " left in " + en, ny: b.y + 1 + " starts in " + count(ny, "day"),
    nyDate: "Baisakh 1, " + (b.y + 1) + " is " + sayDay(b.newYear, ctx.locale, { month: "short", day: "numeric", year: "numeric" }) };
};

// The motif: a crimson tear-off block that holds the BS day in Devanagari digits.
const block = (n, font, w, h) => ZStack({ width: w, height: h, cornerRadius: "concentric" },
  RoundedRectangle({ radius: "concentric", fill: RED }),
  VStack({ spacing: 0, ...FULL }, Rectangle({ fill: BAND, height: 10 }), t(DEV(n), font, "bold", { color: WHITE, accentable: true, ...FULL })));

// The BS month as a grid from Sunday, today on the crimson block: each cell is the BS day, then the Gregorian day in a fainter ink.
const grid = (ctx, F, w, h) => {
  const b = F.b, cw = w / 7, first = b.first - partsOf(b.first).weekday, weeks = Math.ceil((b.first + b.len - first) / 7), rh = (h - 20) / weeks;
  const cell = day => {
    if (day < b.first || day >= b.first + b.len) return Rectangle({ fill: "clear", width: cw, height: rh });
    const on = day === F.today;
    return VStack({ spacing: 0, width: cw, height: rh }, HStack({ spacing: 3, align: "baseline", width: cw - 2, height: Math.min(rh - 2, 34), background: on ? RED : "clear", cornerRadius: 8 },
      t(DEV(day - b.first + 1), 13, "semibold", { color: WHITE }), t(partsOf(day).n, 13, "regular", { color: on ? WHITE : S.muted })));
  };
  return VStack({ spacing: 0, width: w, height: h },
    HStack({ spacing: 0, height: 20 }, weekdayLabels(ctx.locale).map(s => t(s, 13, "regular", { ...MUTED, width: cw, textAlign: "center" }))),
    Array.from({ length: weeks }, (_, r) => HStack({ spacing: 0, height: rh }, Array.from({ length: 7 }, (_, c) => cell(first + r * 7 + c)))));
};

// The BS year: a row for each month, a dot for each day, the days gone filled, today ringed.
const year = (F, w) => {
  const b = F.b, data = [];
  let first = F.b.newYear - yearLen(b.y);
  for (let m = 0; m < 12; m++) { for (let i = 0; i < 32; i++) data.push(i < BS[b.y][m] ? (first + i <= F.today ? 1 : 0) : null); first += BS[b.y][m]; }
  const at = data.length - data.slice().reverse().findIndex(v => v === 1) - 1;
  return Dots({ data, columns: 32, gap: 0.3, color: RED, empty: { color: WHITE, opacity: 0.18 }, today: at, width: w, height: Math.round(w * 12 / 32), label: "Days of BS " + b.y + " gone, one row a month" });
};

// The hero beside the block: the BS lines, then the counts, both groups with even air.
const lines = F => VStack({ align: "leading", spacing: 0, ...LEFT, maxHeight: "infinity" },
  VStack({ align: "leading", spacing: 6 }, t(F.ne, 20, "bold"), t(F.bsLine, 15, "semibold"), second(F.ad, 15)), Spacer({ minLength: 10 }),
  VStack({ align: "leading", spacing: 6 }, t(F.left, 13, "regular", MUTED), t(F.ny, 13, "regular", MUTED)));
const TOP = 116;
const top = (F, h) => HStack({ spacing: 16, height: h, align: "top" }, block(F.b.d, 48, 88, h), lines(F));

const yearBlock = (F, w) => VStack({ align: "leading", spacing: 6, width: w }, second("Year " + F.b.y + ", a row for each month", 15), year(F, w), t(F.nyDate, 13, "regular", MUTED));

const outOfRange = (ctx, F) => VStack({ ...S.root, align: "leading", spacing: 4 }, second("Nepali date", 15), t("Out of range", ctx.family === "small" ? 20 : 28, "bold"), t(F.ad, 15),
  ctx.family === "small" ? null : second("This calendar covers BS 2075 to 2095", 13, { lineLimit: 2 }), Spacer());

widget = {
  layout: 2,
  initialState: {}, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },   // the date turns at midnight with no code running then
  render(ctx) {
    const F = facts(ctx), f = ctx.family, W = ctx.width - 40, H = ctx.height - 40;
    if (!F.b) return outOfRange(ctx, F);
    const root = { ...S.root, align: "leading", spacing: 0 };
    if (f === "small")
      return VStack(root, HStack({ spacing: 12, height: 64, align: "top" }, block(F.b.d, 34, 56, 64),
        VStack({ align: "leading", spacing: 2, ...LEFT }, t(MONTHS_NE[F.b.m], 20, "bold"), second(DEV(F.b.y), 15, { padding: { top: 4 } }))),
        Spacer(), t(F.b.d + " " + F.en + " " + F.b.y, 15, "semibold", { minScale: 0.7 }), t(WEEK_EN[partsOf(F.today).weekday] + ", " + sayDay(F.today, ctx.locale, { month: "short", day: "numeric" }), 13, "regular", { color: S.gray, padding: { top: 4 } }));
    if (f === "medium")
      return HStack({ ...root, spacing: 16, align: "top" }, block(F.b.d, 48, 96, H), lines(F));
    if (f === "extraWide") {
      const cw = (W - 32) / 2;
      return HStack({ ...root, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, top(F, TOP), Spacer(), yearBlock(F, cw)), grid(ctx, F, cw, H));
    }
    if (f === "large") return VStack(root, top(F, TOP), Spacer({ minLength: 12 }), grid(ctx, F, W, H - TOP - 12));
    const yh = 18 + 6 + Math.round(W * 12 / 32) + 6 + 16;   // extraLarge: large's top and grid, then the year
    return VStack(root, top(F, TOP), Spacer({ minLength: 12 }), grid(ctx, F, W, H - TOP - 12 - 16 - yh), Spacer({ minLength: 16 }), yearBlock(F, W));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const F = facts(ctx); return F.b ? VStack({ spacing: 0 }, Text(F.en, { font: 13, lineLimit: 1, minScale: 0.6 }), Text(String(F.b.d), { font: 28, weight: "bold", lineLimit: 1 })) : Text("BS", { font: 20, weight: "bold" }); },
    rectangular: ctx => { const F = facts(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      F.b ? [Text(DEV(F.b.d) + " " + F.ne, { font: 15, weight: "semibold", lineLimit: 1 }), Text(F.b.d + " " + F.en + " " + F.b.y + " BS", { font: 15, lineLimit: 1, minScale: 0.6 }), Text(WEEK_EN[partsOf(F.today).weekday] + ", " + F.ad, { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })]
        : [Text("Nepali date", { font: 15, weight: "semibold" }), Text("Out of range", { font: 15, lineLimit: 1 })]); },
    inline: ctx => { const F = facts(ctx); return Text(F.b ? F.b.d + " " + F.en + " " + F.b.y + " BS" : "BS date out of range"); },
  },
};
