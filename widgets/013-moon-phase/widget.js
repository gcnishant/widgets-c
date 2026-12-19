// Moon Phase: tonight's moon, how much of it is lit, and when the next full moon comes. Worked out on the phone (Meeus), no web requests.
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
const daysUntil = (when, now, zone) => dayOf(when, zone) - dayOf(now, zone);
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
// The moon (Meeus, Astronomical Algorithms, chapter 49), from parts.js as it is.
const moonPhase = k => {
  const T = k / 1236.85, E = 1 - 0.002516 * T, r = Math.PI / 180, q = Math.round((k % 1 + 1) % 1 * 4);
  const M = (2.5534 + 29.1053567 * k) * r, A = (201.5643 + 385.81693528 * k + 0.0107582 * T * T) * r, F = (160.7108 + 390.67050284 * k - 0.0016118 * T * T) * r, O = (124.7746 - 1.56375588 * k) * r, s = Math.sin, c = Math.cos;
  const fix = q % 2 === 0
    ? (q ? -0.40614 : -0.4072) * s(A) + (q ? 0.17302 : 0.17241) * E * s(M) + (q ? 0.01614 : 0.01608) * s(2 * A) + (q ? 0.01043 : 0.01039) * s(2 * F) + (q ? 0.00734 : 0.00739) * E * s(A - M) - (q ? 0.00515 : 0.00514) * E * s(A + M) + (q ? 0.00209 : 0.00208) * E * E * s(2 * M)
      - 0.00111 * s(A - 2 * F) - 0.00057 * s(A + 2 * F) + 0.00056 * E * s(2 * A + M) - 0.00042 * s(3 * A) + 0.00042 * E * s(M + 2 * F) + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * A - M) - 0.00017 * s(O)
    : -0.62801 * s(A) + 0.17172 * E * s(M) - 0.01183 * E * s(A + M) + 0.00862 * s(2 * A) + 0.00804 * s(2 * F) + 0.00454 * E * s(A - M) + 0.00204 * E * E * s(2 * M) - 0.0018 * s(A - 2 * F) - 0.0007 * s(A + 2 * F) - 0.0004 * s(3 * A)
      - 0.00034 * E * s(2 * A - M) + 0.00032 * E * s(M + 2 * F) + 0.00032 * E * s(M - 2 * F) - 0.00028 * E * E * s(A + 2 * M) + 0.00027 * E * s(2 * A + M) - 0.00017 * s(O)
      + (q === 1 ? 1 : -1) * (0.00306 - 0.00038 * E * c(M) + 0.00026 * c(A));
  return (2451550.09766 + 29.530588861 * k + 0.00015437 * T * T + fix - 2440587.5) * DAY - 70000;
};
const MOON_0 = 10962.76, MOON_MONTH = 29.530588861;
const MOON_NAMES = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
const nextMoonPhases = (now, n = 4) => { let k = Math.floor((now / DAY - MOON_0) / MOON_MONTH * 4) / 4 - 0.5; while (moonPhase(k) <= now) k += 0.25; return Array.from({ length: n }, (_, i) => ({ at: moonPhase(k + i / 4), name: MOON_NAMES[Math.round(((k + i / 4) % 1 + 1) % 1 * 4) % 4 * 2] })); };
const moonAt = (now, zone) => {
  const next = nextMoonPhases(now, 1)[0], q = MOON_NAMES.indexOf(next.name) / 2, k = Math.round((next.at / DAY - MOON_0) / MOON_MONTH * 4) / 4, before = moonPhase(k - 0.25);
  const turn = (((q - 1 + (now - before) / (next.at - before)) / 4) % 1 + 1) % 1, today = dayOf(now, zone);
  const name = dayOf(next.at, zone) === today ? next.name : dayOf(before, zone) === today ? MOON_NAMES[(q + 3) % 4 * 2] : MOON_NAMES[Math.floor(turn * 4) * 2 + 1];
  return { turn, lit: (1 - Math.cos(turn * 2 * Math.PI)) / 2, waxing: turn < 0.5, name };
};
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const moon = (x, y, d, k, lit, shade, waxing = true) => { const c = 0.276, t = (1 - 2 * Math.min(1, Math.max(0, k))) * 0.5, m = v => (waxing ? v : 1 - v);
  return box(x, y, d, d, Circle({ fill: shade, width: d, height: d }), draw([["M", 0.5, 0], ["C", m(0.5 + c), 0, m(1), 0.5 - c, m(1), 0.5], ["C", m(1), 0.5 + c, m(0.5 + c), 1, 0.5, 1], ["C", m(0.5 + t * 0.5523), 1, m(0.5 + t), 0.5 + c, m(0.5 + t), 0.5], ["C", m(0.5 + t), 0.5 - c, m(0.5 + t * 0.5523), 0, 0.5, 0], ["Z"]], d, d, { fill: lit })); };

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
// Moon disc: a deep indigo night in both modes, a cream moon, gold for the full moon.
const GROUND = { light: "#1E2A78", dark: "#0E1440" }, SHADE = { light: "#34419A", dark: "#232D6B" }, LIT = "#F6EED2", INK = "#FFFFFF", GRAY = "#FFFFFFC4", MUTED = "#FFFFFFA6", GOLD = "#F5D27A";
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const ROOT = { containerBackground: { linear: [GROUND, GROUND] }, tint: GOLD, color: INK, lineGap: 3, padding: 4, ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

// "Tonight" is 9 PM today, so the picture changes only at midnight.
const atHour = (ctx, h, plus = 0) => { const d = new Date(ctx.now); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + plus, h).getTime(); };
const T9 = ctx => atHour(ctx, 21);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const tonight = ctx => moonAt(T9(ctx), ctx.timeZone);
const disc = (ctx, d, at = T9(ctx)) => { const m = moonAt(at, ctx.timeZone);
  return ZStack({ width: d, height: d, label: m.name + ", " + Math.round(m.lit * 100) + "% lit" }, moon(0, 0, d, m.lit, LIT, SHADE, m.waxing), Circle({ stroke: { color: LIT, opacity: 0.35 }, lineWidth: d > 40 ? 1.5 : 1, width: d, height: d })); };
const phaseDisc = (name, d) => { const lit = name === "New Moon" ? 0 : name === "Full Moon" ? 1 : 0.5;
  return ZStack({ width: d, height: d }, moon(0, 0, d, lit, LIT, SHADE, name !== "Last Quarter"), Circle({ stroke: { color: LIT, opacity: 0.35 }, lineWidth: 1, width: d, height: d })); };
const fullMoon = ctx => { if (tonight(ctx).name === "Full Moon") return { at: ctx.now, n: 0 }; const f = nextMoonPhases(atHour(ctx, 0), 4).find(p => p.name === "Full Moon"); return { at: f.at, n: daysUntil(f.at, ctx.now, ctx.timeZone) }; };
const fullLine = (ctx, long) => { const f = fullMoon(ctx); return f.n === 0 ? "Full moon tonight" : long ? "Full moon " + sayDay(dayOf(f.at, ctx.timeZone), ctx.locale) + ", " + sayIn(f.n) : "Full moon " + sayIn(f.n); };
const litLine = ctx => Math.round(tonight(ctx).lit * 100) + "% lit";
const name = (ctx, font, o = {}) => t(tonight(ctx).name, font, "bold", { accentable: true, lineLimit: 2, minScale: 0.9, ...LEFT, ...o });

// The next 4 main phases: a small disc, the name over its date, and how many days to go.
const phases = (ctx, w, pitch) => List({ id: "phases", spacing: 0 }, nextMoonPhases(atHour(ctx, 0), 4).map(p => { const d = dayOf(p.at, ctx.timeZone), full = p.name === "Full Moon";
  return HStack({ spacing: 12, height: pitch, maxWidth: "infinity" },
    phaseDisc(p.name, 28),
    VStack({ align: "leading", spacing: 4, ...LEFT }, t(p.name, 13, "semibold", { color: full ? GOLD : INK }), second(sayDay(d, ctx.locale), 13)),
    t(sayIn(daysUntil(p.at, ctx.now, ctx.timeZone)), 13, "regular", { color: GRAY })); }));
// The next 4 weeks: one small moon a day at this time of day, the day's number under it, full moon days in gold.
const weeks = (ctx, w) => { const d0 = dayOf(ctx.now, ctx.timeZone), cell = Math.floor((w - 6 * 8) / 7), dd = Math.min(20, cell - 4);
  return VStack({ align: "leading", spacing: 8, width: w }, t("Next 4 weeks", 15, "semibold"),
    VStack({ spacing: 6 }, Array.from({ length: 4 }, (_, r) => HStack({ spacing: 8 }, Array.from({ length: 7 }, (_, c) => { const i = r * 7 + c, m = moonAt(atHour(ctx, 21, i), ctx.timeZone), full = m.name === "Full Moon";
      return VStack({ spacing: 2, width: cell }, disc(ctx, dd, atHour(ctx, 21, i)), t(partsOf(d0 + i).n, 13, i === 0 || full ? "semibold" : "regular", { color: full ? GOLD : i === 0 ? INK : MUTED })); })))));
};

widget = {
  layout: 2,
  initialState: {},
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height;
    const BASE = { ...ROOT, align: "leading", spacing: 0 };
    if (f === "small") return VStack(BASE,
      HStack({ spacing: 10, align: "center" }, disc(ctx, 44), VStack({ align: "leading", spacing: 6, ...LEFT }, second("Moon"), t(litLine(ctx), 15, "semibold", LEFT))),
      Spacer({ minLength: 6 }), name(ctx, 17), Spacer({ minLength: 4 }), second(fullLine(ctx), 15, { minScale: 0.8, ...LEFT }));
    if (f === "medium") return HStack({ ...ROOT, spacing: 16, align: "center" }, disc(ctx, 104),
      VStack({ align: "leading", spacing: 8, ...LEFT }, VStack({ align: "leading", spacing: 2, ...LEFT }, second("Moon tonight"), name(ctx, 20, { lineLimit: 1 })), second(litLine(ctx), 15, LEFT), Spacer({ minLength: 4 }), t(fullLine(ctx), 15, "semibold", { color: GOLD, minScale: 0.8, ...LEFT })));
    const head = (w, d, font = 20) => HStack({ spacing: 16, align: "center", width: w, height: d }, disc(ctx, d),
      VStack({ align: "leading", spacing: 8, ...LEFT }, VStack({ align: "leading", spacing: 2, ...LEFT }, second("Moon tonight"), name(ctx, font, font > 20 ? { lineLimit: 1, minScale: 0.7 } : {})), second(litLine(ctx), 15, LEFT)));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...ROOT, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, head(col, 104, 28), Spacer({ minLength: 12 }), phases(ctx, col, 48)),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, weeks(ctx, col), Spacer({ minLength: 0 }))); }
    if (f === "extraLarge") return VStack(BASE, head(W - 40, 96), Spacer({ minLength: 12 }), phases(ctx, W - 40, 48), Spacer({ minLength: 12 }), weeks(ctx, W - 40));
    return VStack(BASE, head(W - 40, 104, 28), Spacer({ minLength: 12 }), phases(ctx, W - 40, 48));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const m = tonight(ctx); return ZStack({ width: 52, height: 52, label: m.name }, moon(0, 0, 52, m.lit, "white", { color: "white", opacity: 0.25 }, m.waxing)); },
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(tonight(ctx).name, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
      Text(litLine(ctx), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(fullLine(ctx), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })),
    inline: ctx => Text(fullMoon(ctx).n === 0 ? "Full moon tonight" : "Full moon " + sayIn(fullMoon(ctx).n), { lineLimit: 1, minScale: 0.6 }),
  },
};
