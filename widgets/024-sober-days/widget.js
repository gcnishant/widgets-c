// Sober Days: a discreet day counter. Days since a start date, the next milestone, and the sum saved at a daily amount.
// The start date, the daily amount and the currency come from the feed (data.json), which Claude writes from what the person says.
// A start set by a button wins over the feed's start when it is later; a newer feed with another start wins again.
// Words stay neutral: Days, Next milestone, Saved. The values carry privacy: true.
const MILES = [1, 7, 14, 30, 60, 90, 180];   // days, then each year on the date of the start
const ARM = 10000;   // Start again waits 10 s for its second tap
const AHEAD = 7;   // milestones listed ahead in the larger sizes
const EURO = "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK".split(" ");
const REGION = { US: "USD", GB: "GBP", CA: "CAD", AU: "AUD", NZ: "NZD", IN: "INR", JP: "JPY", CN: "CNY", CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", MX: "MXN", BR: "BRL", ZA: "ZAR", SG: "SGD", HK: "HKD", KR: "KRW", IL: "ILS", AE: "AED", TR: "TRY", CZ: "CZK", HU: "HUF", PH: "PHP", MY: "MYR", TH: "THB", ID: "IDR", NG: "NGN", KE: "KES", AR: "ARS", CL: "CLP", CO: "COP" };

// from start.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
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
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// the look: Day page, a calm light blue with a deep blue band at the top of the page
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const FAINT = P("#111E3B2E", "#ECF2FE2E");
const S = system({ ground: P("#C0D4FE", "#152448"), well: P("#A8C4FE", "#21335E"), ink: P("#111E3B", "#ECF2FE"), gray: P("#111E3BBF", "#ECF2FEB8"), accent: P("#1B3D9C", "#ADC7FF"), muted: P("#111E3BB8", "#ECF2FE9E") });
const { t, second, main, hero, ground, accent, ink, muted, root: base } = S;

// milestone i: 1, 7, 14, 30, 60, 90, 180 days, then 1 year, 2 years... Its day count from the start day `base`; a year falls on the start's own date
const mile = (i, base) => { if (i < MILES.length) return MILES[i]; const p = partsOf(base); return dayAt(p.year + i - MILES.length + 1, p.month, p.n) - base; };
const nextIdx = (n, base) => { let i = 0; while (mile(i, base) <= n) i++; return i; };
const mileName = i => (i < MILES.length ? count(MILES[i], "day") : count(i - MILES.length + 1, "year"));
const mileShort = i => (i < MILES.length ? String(MILES[i]) : i - MILES.length + 1 + " yr");

const iso = day => { const p = partsOf(day); return p.year + "-" + String(p.month).padStart(2, "0") + "-" + String(p.n).padStart(2, "0"); };
const okDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(dayOf(s)) === s;
const regionOf = loc => { try { return new Intl.Locale(loc).maximize().region; } catch (e) { return (String(loc).match(/[-_]([A-Z]{2})\b/) || [])[1]; } };
const curOf = (c, loc) => (/^[A-Z]{3}$/.test(c ?? "") ? c : (r => (EURO.includes(r) ? "EUR" : REGION[r] ?? null))(regionOf(loc)));
const money = (v, cur, loc) => {
  const o = cur ? { style: "currency", currency: cur } : {};
  try { return new Intl.NumberFormat(loc, v >= 10000 ? { ...o, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 } : v >= 100 || Number.isInteger(v) ? { ...o, minimumFractionDigits: 0, maximumFractionDigits: 0 } : { ...o, maximumFractionDigits: 2 }).format(v); }
  catch (e) { return String(Math.round(v)); }
};

// which start counts: the feed's, or the one a button set
const startOf = s => {
  const f = s.feed || {}, l = s.local && okDate(s.local.start) ? s.local : null, fs = okDate(f.start) ? f.start : null;
  if (!l) return fs;
  if (!fs) return l.start;
  if ((Date.parse(f.at) || 0) > l.at && fs !== l.start) return fs;
  return l.start > fs ? l.start : fs;
};
const info = ctx => {
  const s = ctx.state, f = s.feed || {}, today = dayOf(ctx.now, ctx.timeZone), st = startOf(s), start = st ? dayOf(st) : null;
  const base = start ?? today, n = start == null ? 0 : today - start, days = Math.max(n, 0), i = nextIdx(days, base), next = mile(i, base), prev = i ? mile(i - 1, base) : 0;
  const perDay = typeof f.perDay === "number" && isFinite(f.perDay) && f.perDay >= 0 ? f.perDay : null;
  return { today, start, n, days, i, next, prev, perDay, cur: perDay == null ? null : curOf(f.currency, ctx.locale), armed: s.armedUntil > ctx.now, base };
};
const num = (I, ctx) => new Intl.NumberFormat(ctx.locale).format(I.days);

// parts
const sayFar = (day, I, ctx, short) => sayDay(day, ctx.locale, partsOf(day).year !== partsOf(I.today).year ? { month: "short", day: "numeric", year: "numeric" } : short ? { month: "short", day: "numeric" } : undefined);
const since = (I, ctx, short) => (I.start == null ? "Not started" : I.armed ? "From today?" : (I.n < 0 ? "Starts " : "Since ") + sayFar(I.start, I, ctx, short));
// the page: a calm ground with a thin band of the accent along its top
const page = (...kids) => ZStack({ ...base, padding: 0, fullBleed: true, align: "top" }, Rectangle({ fill: accent, height: 10, maxWidth: "infinity", frameAlign: "top" }),
  VStack({ align: "leading", spacing: 0, ...FULL, padding: 20 }, kids));
const startBtn = o => main("Start today", "start", {}, { height: 36, ...o });
const againBtn = I => Button({ action: "again" }, t(I.armed ? "Confirm" : "Start again", 15, "semibold", { width: 124, height: 32, textAlign: "center", clip: "capsule", border: { color: { color: ink, opacity: 0.25 }, width: 1 } }));
const fact = (label, value, line, wide) => VStack({ align: "leading", spacing: 2, ...LEFT }, second(label, 13),
  wide ? HStack({ align: "baseline", spacing: 6 }, t(value, 15, "semibold", { privacy: true, fixedSize: true }), second(line, 15, { privacy: true, minScale: 0.87, ...LEFT }))
    : VStack({ align: "leading", spacing: 6 }, t(value, 15, "semibold", { privacy: true }), second(line, 13, { privacy: true })));
const nextFact = (I, wide) => fact("Next milestone", mileName(I.i), I.start == null ? "after the start" : sayIn(I.next - I.days), wide);
const savedFact = (I, ctx, wide) => fact("Saved", I.perDay == null ? "—" : money(I.perDay * I.days, I.cur, ctx.locale), I.perDay == null ? "No daily amount" : money(I.perDay, I.cur, ctx.locale) + " a day", wide);
const bar = (I, w) => ZStack({ align: "leading", width: w, height: 8, clip: "capsule" }, Capsule({ fill: FAINT }),
  Rectangle({ fill: accent, width: I.start == null ? 0 : w * (I.days - I.prev) / (I.next - I.prev), privacy: true }));
const stones = I => {
  const from = Math.max(0, I.i - 5), d = 28;
  return HStack({ spacing: 0, maxWidth: "infinity" }, Array.from({ length: 8 }, (_, k) => {
    const m = mile(from + k, I.base), done = I.start != null && I.days >= m, now = from + k === I.i;
    const mark = done ? Circle({ fill: accent, width: d, height: d, label: "Reached", privacy: true }) : now ? Circle({ stroke: accent, lineWidth: 3, width: d, height: d, label: "Next", privacy: true }) : Circle({ fill: FAINT, width: d, height: d, label: "Ahead", privacy: true });
    return VStack({ spacing: 6, maxWidth: "infinity" }, mark, t(mileShort(from + k), 13, now ? "semibold" : "regular", { color: done || now ? ink : muted }));
  }));
};
const ahead = (I, ctx, rowH) => List({ id: "ahead", spacing: 0 },
  Header({ height: 32 }, t(I.start == null ? "Milestones from today" : "Milestones ahead", 17, "semibold", { minScale: 0.8, ...LEFT })),
  Array.from({ length: AHEAD }, (_, k) => I.i + k).map((j, k, _, m = mile(j, I.base)) => HStack({ height: rowH, spacing: 12, maxWidth: "infinity" },
    t(mileName(j), 15, "semibold", { color: k ? ink : accent, width: 84, frameAlign: "leading", privacy: true }),
    second(sayFar(I.base + m, I, ctx), 15, { privacy: true, ...LEFT }),
    I.perDay == null ? null : t(money(I.perDay * m, I.cur, ctx.locale), 15, "regular", { fixedSize: true, privacy: true }))));

widget = {
  layout: 2,
  initialState: { local: null, feed: null, armedUntil: 0 },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null);
    ctx.state.feed = d && typeof d === "object" ? { at: typeof d.at === "string" ? d.at : null, start: typeof d.start === "string" ? d.start : null,
      perDay: typeof d.perDay === "number" ? d.perDay : null, currency: typeof d.currency === "string" ? d.currency.toUpperCase() : null } : null;
  },
  timeline(ctx) { const e = midnights(ctx.now); if (ctx.state.armedUntil > ctx.now) e.unshift({ at: ctx.state.armedUntil + 500, state: {} }); return e; },
  relevantNow(ctx) { const I = info(ctx); return I.start != null && I.n > 0 && I.n === I.prev; },
  actions: {
    start(ctx) { ctx.state.local = { start: iso(dayOf(ctx.now, ctx.timeZone)), at: ctx.now }; ctx.state.armedUntil = 0; },
    again(ctx) { if (ctx.state.armedUntil > ctx.now) return widget.actions.start(ctx); ctx.state.armedUntil = ctx.now + ARM; },
  },
  render(ctx) {
    const f = ctx.family, I = info(ctx), gap = min => Spacer({ minLength: min }), big = I.days > 999 ? 34 : 48;
    const dayHero = font => hero("Days", num(I, ctx), font, { privacy: true });
    if (f === "small") {
      if (I.start == null) return page(second("Days", 15), t("Not started", 17, "bold", { padding: { top: 2 } }), gap(0), startBtn({ maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }));
      const today = I.n > 0 && I.n === I.prev;
      return page(ZStack({ align: "topTrailing", maxWidth: "infinity" }, HStack(LEFT, dayHero(I.days > 99 ? 34 : 48)),
        Button({ action: "again" }, Icon(I.armed ? "check" : "arrow-counter-clockwise", { label: I.armed ? "Confirm start again" : "Start again", font: 17, color: S.gray, width: 32, height: 32, frameAlign: "topTrailing" }))),
        gap(0), VStack({ align: "leading", spacing: 4, ...LEFT }, second(I.armed ? "Start again?" : today ? "Milestone today" : "Next milestone", 13), t(mileName(today ? I.i - 1 : I.i), 13, "semibold", { privacy: true })));
    }
    if (f === "medium") return page(HStack({ align: "top", spacing: 16, ...FULL },
      VStack({ align: "leading", spacing: 4, width: 136, maxHeight: "infinity" }, dayHero(I.days > 99 ? 34 : 48), second(since(I, ctx, true), 15, { privacy: I.start != null, minScale: 0.87 }), gap(0), bar(I, 136)),
      VStack({ align: "leading", spacing: 6, ...FULL }, nextFact(I, true), savedFact(I, ctx, true), gap(0), I.start == null ? startBtn({ margin: { leading: -4, bottom: -4 } }) : againBtn(I))));
    const head = HStack({ align: "top", spacing: 8, maxWidth: "infinity" }, dayHero(big), gap(0), VStack({ align: "trailing", spacing: 8 },
      second(since(I, ctx), 15, { privacy: I.start != null }), I.start == null ? startBtn({ margin: { trailing: -4 } }) : HStack({ margin: { trailing: -4 } }, againBtn(I))));
    const facts = HStack({ align: "top", spacing: 16, maxWidth: "infinity" }, nextFact(I), savedFact(I, ctx));
    if (f === "extraWide") {
      const rowH = Math.min(40, Math.floor((ctx.height - 40 - 32 - 8) / AHEAD));
      return page(HStack({ align: "top", spacing: 32, ...FULL }, VStack({ align: "leading", spacing: 0, ...FULL }, head, gap(16), stones(I), gap(16), facts),
        VStack({ align: "leading", spacing: 0, ...FULL }, ahead(I, ctx, rowH))));
    }
    if (f === "extraLarge") {
      const rowH = Math.min(40, Math.floor((ctx.height - 40 - 236 - 32 - 8) / AHEAD));
      return page(VStack({ align: "leading", spacing: 12, ...FULL }, head, stones(I), facts, ahead(I, ctx, rowH)));
    }
    return page(head, gap(16), stones(I), gap(16), facts);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const I = info(ctx); return Gauge({ value: I.start == null ? 0 : I.days - I.prev, min: 0, max: I.next - I.prev, valueLabel: num(I, ctx), label: "Days", style: "circularCapacity", privacy: true }); },
    rectangular: ctx => { const I = info(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Days", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(I.start == null ? "Not started" : count(num(I, ctx), "day"), { font: 15, lineLimit: 1, minScale: 0.6, privacy: true }),
      Text("Next milestone " + mileShort(I.i), { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary", privacy: true })); },
    inline: ctx => { const I = info(ctx); return Text(I.start == null ? "Days: not started" : count(num(I, ctx), "day") + " · next " + mileShort(I.i), { lineLimit: 1, minScale: 0.6, privacy: true }); },
  },
};
