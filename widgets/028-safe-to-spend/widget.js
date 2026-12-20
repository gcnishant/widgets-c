// Safe to Spend: what is left of this week's budget, and what that leaves per day until the week ends.
// The budget and the spends come from the chat (data.json, a feed). Quick buttons add small spends here, kept in ctx.state for the current week, with Undo. No bank link.
// Defaults: the week starts on data.weekStarts, else the locale's first day, else Monday. The currency is data.currency, else the locale's region. Per day = what is left / the days left, today included.
const QUICK = [5, 10, 20];
const STEP = { JPY: 100, KRW: 1000, INR: 10, IDR: 1000, VND: 1000, HUF: 100, CLP: 100, COP: 1000, ISK: 100, PHP: 10, THB: 10, TWD: 10, RUB: 10, NGN: 100, PKR: 100, KES: 10, ARS: 100 };
const EURO = "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK";
const REGION = { US: "USD", GB: "GBP", CA: "CAD", AU: "AUD", NZ: "NZD", IN: "INR", JP: "JPY", CN: "CNY", KR: "KRW", CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", CZ: "CZK", HU: "HUF",
  BR: "BRL", MX: "MXN", ZA: "ZAR", SG: "SGD", HK: "HKD", TW: "TWD", AE: "AED", SA: "SAR", TR: "TRY", IL: "ILS", ID: "IDR", PH: "PHP", TH: "THB", MY: "MYR", VN: "VND", NG: "NGN",
  KE: "KES", EG: "EGP", AR: "ARS", CL: "CLP", CO: "COP", PK: "PKR", RU: "RUB", IS: "ISK" };

// from start.js, as they are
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
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));

// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const { t, second, root, ink, gray, accent, ground, muted } = system({ ground: { light: "#A5DDFE", dark: "#012A3E" }, well: { light: "#7DCFFE", dark: "#003A54" }, ink: { light: "#012333", dark: "#E5F4FE" },
  gray: { light: "#012333BF", dark: "#E5F4FEB8" }, accent: { light: "#024E6E", dark: "#85D2FE" }, muted: { light: "#012333B8", dark: "#E5F4FE9E" } });
const TRACK = { color: ink, opacity: 0.18 }, LEFT = { maxWidth: "infinity", frameAlign: "leading" }, PRIV = { privacy: true };

// The money and the week
const text = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const valid = c => { try { new Intl.NumberFormat("en", { style: "currency", currency: c }); return true; } catch (e) { return false; } };
function regionCurrency(locale) { try { const r = new Intl.Locale(locale).maximize().region; return r && EURO.includes(r) ? "EUR" : REGION[r] ?? "USD"; } catch (e) { return "USD"; } }
const cur = ctx => (ctx.state.d?.currency && valid(ctx.state.d.currency) ? ctx.state.d.currency : regionCurrency(ctx.locale));
const quick = (ctx, k) => QUICK[k] * (STEP[cur(ctx)] ?? 1);
function money(ctx, x, short) {
  const a = Math.abs(x), o = short && a >= 1000 ? { notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 }
    : Math.round(a * 100) % 100 === 0 ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  try { return new Intl.NumberFormat(ctx.locale, { style: "currency", currency: cur(ctx), ...o }).format(x); } catch (e) { return Math.round(x) + " " + cur(ctx); }
}
function firstWeekday(ctx) {
  const ws = ctx.state.d?.weekStarts;
  if (ws === "monday") return 1;
  if (ws === "sunday") return 0;
  try { const l = new Intl.Locale(ctx.locale), w = typeof l.getWeekInfo === "function" ? l.getWeekInfo() : l.weekInfo; if (w && w.firstDay >= 1 && w.firstDay <= 7) return w.firstDay % 7; } catch (e) {}
  return 1;
}
function week(ctx) {
  const today = dayOf(ctx.now, ctx.timeZone), fw = firstWeekday(ctx), days = weekOf(today, fw);
  return { today, fw, days, start: days[0], end: days[6], left: days[6] - today + 1 };
}
// Keep arithmetic in integer cents. The upper bound leaves room for reliable
// conversion back to display amounts and guards against malformed numeric feeds.
const MAX_CENTS = 100_000_000_000_000;
function toCents(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  // Shift the decimal exponent before rounding; direct multiplication can turn
  // amounts such as 10.075 into 1007.4999999999999 and round down incorrectly.
  const [digits, exponent = "0"] = String(value).split("e");
  const n = Math.round(Number(digits + "e" + (Number(exponent) + 2)));
  return Number.isSafeInteger(n) && n > 0 && n <= MAX_CENTS ? n : null;
}
// Reject impossible calendar dates instead of letting Date.UTC roll them into the next month.
const validDay = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = dayAt(+value.slice(0, 4), +value.slice(5, 7), +value.slice(8, 10));
  return new Date(day * DAY).toISOString().slice(0, 10) === value;
};
function model(ctx) {
  const w = week(ctx), d = ctx.state.d, inWeek = e => e.day >= w.start && e.day <= w.end;
  const feed = (d?.spent ?? []).map((e, i) => ({ day: dayOf(e.day, ctx.timeZone), amount: e.amount, label: e.label || "Spend", at: -i }));
  const taps = (ctx.state.taps ?? []).map(e => ({ ...e, label: "Quick add" }));
  const list = [...feed, ...taps].filter(inWeek).sort((a, b) => b.day - a.day || b.at - a.at);
  let spentCents = 0, invalid = !!(d?.invalidBudget || d?.invalidFeed ||
    d?.invalidDays?.some(date => inWeek({ day: dayOf(date, ctx.timeZone) })));
  for (const e of list) {
    const amount = toCents(e.amount);
    if (amount === null || spentCents + amount > MAX_CENTS) { invalid = true; break; }
    spentCents += amount;
  }
  const budgetCents = d?.budget == null ? null : toCents(d.budget);
  if (d?.budget != null && budgetCents === null) invalid = true;
  const budget = budgetCents === null ? null : budgetCents / 100;
  const leftCents = invalid || budgetCents === null ? null : budgetCents - spentCents;
  const state = invalid ? "invalid" : budget === null ? "none" : leftCents >= 0 ? "ok" : "over";
  return { w, list, spent: invalid ? null : spentCents / 100, budget,
    left: leftCents === null ? null : leftCents / 100, state,
    perDay: state === "ok" ? Math.floor(leftCents / w.left) / 100 : 0, taps: taps.some(inWeek),
    resets: sayDay(w.end + 1, ctx.locale, { weekday: "short" }) };
}

// The parts
function hero(ctx, m, size) {
  const label = m.state === "none" ? "Spent this week" : m.state === "ok" ? "Left this week" : "Over budget by";
  const value = m.state === "none" ? m.spent : m.state === "ok" ? m.left : -m.left;
  return VStack({ align: "leading", spacing: 2, ...LEFT }, second(label, 15, { height: 18 }),
    t(money(ctx, value), size, "bold", { ...PRIV, ...LEFT, height: Math.ceil(size * 1.2), minScale: 0.6, accentable: true, contentTransition: "numericText" }));
}
// The 2 lines beside the hero: per day and the days left, or the reset day.
const lines = (ctx, m) => m.state === "ok" && m.w.left === 1 ? ["Last day", "Resets " + m.resets] : m.state === "ok" ? [money(ctx, m.perDay) + " a day", count(m.w.left, "day") + " left"]
  : [count(m.w.left, "day") + " left", m.state === "none" ? "No budget yet" : "Resets " + m.resets];
const daily = m => m.state === "ok" && m.w.left > 1;
const side = (ctx, m) => { const [a, b] = lines(ctx, m); return VStack({ align: "trailing", spacing: 6, fixedSize: true },
  t(a, 15, "semibold", { height: 18, ...(daily(m) ? { ...PRIV, contentTransition: "numericText" } : {}) }), second(b, 15, { height: 18 })); };
// The bar: the share of the budget spent. Over the budget it is full and solid in the ink.
const barOf = (m, w, h = 8) => {
  const share = m.budget ? Math.min(1, m.spent / m.budget) : 0;
  return ZStack({ align: "leading", width: w, height: h, clip: "capsule", ...PRIV, label: "Share of the budget spent" },
    Rectangle({ fill: TRACK, width: w, height: h }), Rectangle({ fill: m.state === "over" ? ink : accent, width: share * w, height: h, accentable: true }));
};
const tally = (ctx, m) => m.state === "none" ? second("Resets " + m.resets, 15, { ...LEFT, height: 18 })
  : second(money(ctx, m.spent) + " spent of " + money(ctx, m.budget), 15, { ...PRIV, ...LEFT, height: 18 });
const addBtn = (ctx, k, o = {}) => Button({ action: "add", args: { k } },
  t("+" + money(ctx, quick(ctx, k)), 15, "semibold", { color: ground, background: ink, height: 36, maxWidth: "infinity", clip: "capsule", ...o }));
const undoBtn = m => Button({ action: "undo", hidden: !m.taps }, Icon("arrow-bend-up-left", { label: "Undo last quick add", font: 17, weight: "semibold", color: ink, width: 36, height: 36,
  border: { color: { color: ink, opacity: 0.4 }, width: 1 }, clip: "circle" }));
const buttons = (ctx, m, n) => HStack({ spacing: 8, margin: { horizontal: -4 } }, daysFrom(0, n).map(k => addBtn(ctx, k)), undoBtn(m));
// The spends of the week, as the lines of a receipt.
function receipt(ctx, m, rowH) {
  if (!m.list.length) return VStack({ spacing: 8, ...FULL }, Icon("receipt", { font: 28, style: "duotone", color: ink, fill: accent }), second("No spends yet this week", 15));
  return List({ id: "spends", spacing: 0 },
    Header({ height: 32 }, t(count(m.list.length, "spend") + " this week", 17, "semibold", { maxWidth: "infinity", minScale: 0.8, frameAlign: "leading" })),
    m.list.slice(0, 40).map(e => HStack({ spacing: 8, height: rowH, maxWidth: "infinity" },
      second(sayDay(e.day, ctx.locale, { weekday: "short" }), 15, { width: 40, frameAlign: "leading" }), t(e.label, 15, "semibold", { ...PRIV, maxWidth: "infinity", frameAlign: "leading" }),
      t(money(ctx, e.amount), 15, "semibold", { ...PRIV, monospacedDigit: true, fixedSize: true, textAlign: "trailing" }))));
}
// Spend by day: 1 column a day, the days to come are dots.
function byDay(ctx, m, h) {
  const sums = m.w.days.map(day => m.list.filter(e => e.day === day).reduce((s, e) => s + e.amount, 0));
  const top = Math.max(...sums, m.budget ? m.budget / 7 : 0, 1), names = weekdayLabels(ctx.locale, m.w.fw, "narrow");
  return VStack({ align: "leading", spacing: 8, ...LEFT }, t("By day", 17, "semibold", { height: 20 }),
    HStack({ spacing: 0, maxWidth: "infinity" }, m.w.days.map((day, i) => VStack({ spacing: 6, maxWidth: "infinity" },
      ZStack({ align: "bottom", width: 16, height: h, ...PRIV }, Capsule({ fill: sums[i] > 0 ? accent : TRACK, width: 16, height: Math.max(16, sums[i] / top * h), accentable: sums[i] > 0 })),
      t(names[i], 13, day === m.w.today ? "bold" : "regular", { color: day > m.w.today ? muted : ink })))));
}

widget = {
  layout: 2,
  initialState: { d: null, taps: [] }, refreshMinutes: 60,
  // The iPhone puts the newest data.json into the storage under "data". Each field can be missing: it is checked here.
  async load(ctx) {
    const d = storage.get("data", null);
    if (d == null) { ctx.state.d = null; return; }
    if (typeof d !== "object" || Array.isArray(d)) {
      ctx.state.d = { budget: null, spent: [], invalidFeed: true };
      return;
    }
    const budgetCents = toCents(d.budget), budget = budgetCents === null ? null : budgetCents / 100;
    const invalidBudget = d.budget != null && budgetCents === null;
    const currency = typeof d.currency === "string" && /^[A-Za-z]{3}$/.test(d.currency.trim()) ? d.currency.trim().toUpperCase() : null;
    const weekStarts = d.weekStarts === "monday" || d.weekStarts === "sunday" ? d.weekStarts : null;
    const spent = [], invalidDays = [];
    for (const e of Array.isArray(d.spent) ? d.spent : []) {
      if (!e || !validDay(e.day)) continue;
      const amount = toCents(e.amount);
      if (amount === null) { invalidDays.push(e.day); continue; }
      spent.push({ day: e.day, amount: amount / 100, label: text(e.label, 20) });
    }
    ctx.state.d = { budget, currency, weekStarts, spent, invalidBudget, invalidDays,
      invalidFeed: d.spent != null && !Array.isArray(d.spent) };
  },
  // A new day changes the days left and the per day amount, a new week starts again: 1 picture at each of the next midnights.
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    add(ctx, args) {
      if (model(ctx).state === "invalid") return;
      const k = Math.min(2, Math.max(0, Math.floor(Number(args?.k) || 0))), w = week(ctx);
      // Keep every in-week spend (including undo history). Only the receipt display is limited.
      ctx.state.taps = (ctx.state.taps ?? []).filter(e => e.day >= w.start && e.day <= w.end);
      ctx.state.taps.push({ day: w.today, amount: quick(ctx, k), at: ctx.now });
    },
    undo(ctx) {
      const w = week(ctx), taps = (ctx.state.taps ?? []).filter(e => e.day >= w.start && e.day <= w.end);
      taps.pop();
      ctx.state.taps = taps;
    },
  },
  render(ctx) {
    const m = model(ctx), f = ctx.family, gap = n => Spacer({ minLength: n, maxHeight: n }), W = ctx.width - 40;
    if (m.state === "invalid") return VStack({ ...root, align: "leading", spacing: 8 },
      t("Check amounts", 24, "bold", { ...LEFT, minScale: 0.7 }),
      second("Update your budget or spends", 13, { ...LEFT, lineLimit: 2 }),
      Spacer({ minLength: 0 }), undoBtn(m));
    if (f === "small") {
      const [a] = lines(ctx, m);
      return VStack({ ...root, align: "leading", spacing: 0 }, hero(ctx, m, 28),
        t(daily(m) ? a : m.state === "ok" ? "Last day" : m.state === "none" ? "No budget yet" : "Resets " + m.resets, 13, "semibold", { ...(daily(m) ? PRIV : {}), color: gray, padding: { top: 4 }, ...LEFT }),
        Spacer({ minLength: 8 }), HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, addBtn(ctx, 0), undoBtn(m)));
    }
    const top = HStack({ align: "top", spacing: 12 }, hero(ctx, m, 34), side(ctx, m));
    if (f === "medium") return VStack({ ...root, align: "leading", spacing: 0 }, top, Spacer({ minLength: 8 }), barOf(m, W, 12), gap(8), HStack({ margin: { bottom: -4 } }, buttons(ctx, m, 3)));
    // The head is 153 pt in each family: hero, bar, tally, buttons.
    const head = colW => [top, gap(8), barOf(m, colW), gap(6), tally(ctx, m), gap(8), buttons(ctx, m, 3), gap(8)];
    const rows = (room, pitch = 32) => { const n = Math.max(1, Math.floor((room - 32) / pitch)); return receipt(ctx, m, Math.min(44, (room - 32) / n)); };
    if (f === "extraWide") {
      const colW = (ctx.width - 40 - 32) / 2;
      return HStack({ ...root, align: "top", spacing: 32 },
        VStack({ align: "leading", spacing: 0, width: colW, maxHeight: "infinity" }, head(colW), byDay(ctx, m, ctx.height - 40 - 153 - 50), Spacer({ minLength: 0 })),
        VStack({ align: "leading", spacing: 0, width: colW, maxHeight: "infinity" }, rows(ctx.height - 40, 36)));
    }
    const rest = ctx.height - 40 - 153;
    if (!m.list.length) return VStack({ ...root, align: "leading", spacing: 0 }, head(W), f === "extraLarge" ? [byDay(ctx, m, 120), gap(16), receipt(ctx, m, 36)] : byDay(ctx, m, rest - 54), Spacer({ minLength: 0 }));
    return VStack({ ...root, align: "leading", spacing: 0 }, head(W), f === "extraLarge" ? [byDay(ctx, m, 56), gap(16), rows(rest - 122)] : rows(rest));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const m = model(ctx);
      if (m.state === "invalid") return Text("Check amounts", { font: 13, weight: "semibold", lineLimit: 2, minScale: 0.7 });
      return m.state === "none" ? VStack({ spacing: 0 }, Icon("wallet", { font: 17, label: "Spent" }), Text(money(ctx, m.spent, true), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6, privacy: true }))
        : Gauge({ value: Math.max(0, m.left), min: 0, max: m.budget, valueLabel: money(ctx, m.left, true), label: "Left", style: "circularCapacity", privacy: true }); },
    rectangular: ctx => { const m = model(ctx);
      if (m.state === "invalid") return Text("Safe to Spend · Check amounts", { font: 15, lineLimit: 2 });
      const [a, b] = lines(ctx, m);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Safe to spend", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text((m.state === "over" ? "Over by " : "") + money(ctx, m.state === "none" ? m.spent : Math.abs(m.left)) + (m.state === "none" ? " spent" : m.state === "ok" ? " left" : ""), { font: 15, lineLimit: 1, minScale: 0.6, privacy: true }),
        Text(daily(m) ? a + " · " + b : b, { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary", ...(daily(m) ? PRIV : {}) })); },
    inline: ctx => { const m = model(ctx);
      if (m.state === "invalid") return Text("Check spending amounts", { lineLimit: 1 });
      return Text(m.state === "none" ? "Spent " + money(ctx, m.spent, true) : m.state === "ok" ? money(ctx, m.left, true) + " left to spend" : "Over budget by " + money(ctx, -m.left, true), { lineLimit: 1, minScale: 0.6, privacy: true }); },
  },
  control: ctx => { const m = model(ctx);
    return { title: "Add " + money(ctx, quick(ctx, 0)), value: m.state === "invalid" ? "Check amounts" : m.state === "none" ? money(ctx, m.spent, true) + " spent" : m.state === "ok" ? money(ctx, m.left, true) + " left" : "Over budget",
      icon: "coins", action: "add", args: { k: 0 }, privacy: true }; },
};
