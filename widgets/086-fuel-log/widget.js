// Fuel Log: miles per gallon from the fill-ups you tell Claude in chat. They live in data.json and stay on your phone.
// data.json: {"at": time, "units": "us" or "metric", "currency": "" or a code like "EUR", "fills": [{"date": "YYYY-MM-DD", "odometer": 41230, "gallons": 10.4, "cost": 36.40}]}
// Fill the tank to full each time: a fill-up's mpg is the miles since the fill-up before it, divided by the fuel it took.
// "units" is "us" when empty. With "units": "metric", odometer is in km and "gallons" holds liters, and the widget shows L/100 km. "cost" is optional.
// "currency" is an optional 3-letter code such as "EUR". When it is empty, costs show in the currency of the phone's region.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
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

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Pump sign: a fresh deep green, white ink, a white price-sign block that holds the mpg in deep green digits, yellow for the latest.
const S = system({ ground: P("#0B7A45", "#064D2B"), well: P("#06603A", "#0A6338"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFC7", "#FFFFFFBF"), accent: P("#FFFFFF", "#FFFFFF"), muted: P("#FFFFFFA8", "#FFFFFF9E") });
const { t, second, round } = S;
const SIGN_INK = P("#06492A", "#06492A"), SIGN_GRAY = P("#06492AB3", "#06492AB3"), LIT = P("#FFD84D", "#FFD84D");

const one = (ctx, v) => new Intl.NumberFormat(ctx.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
const EURO = "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK";
const REGION = { US: "USD", GB: "GBP", CA: "CAD", AU: "AUD", NZ: "NZD", IN: "INR", JP: "JPY", CN: "CNY", KR: "KRW", CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", CZ: "CZK", HU: "HUF",
  BR: "BRL", MX: "MXN", ZA: "ZAR", SG: "SGD", HK: "HKD", TW: "TWD", AE: "AED", SA: "SAR", TR: "TRY", IL: "ILS", ID: "IDR", PH: "PHP", TH: "THB", MY: "MYR", VN: "VND", NG: "NGN",
  KE: "KES", EG: "EGP", AR: "ARS", CL: "CLP", CO: "COP", PK: "PKR", RU: "RUB", IS: "ISK" };
// A code counts only if Intl knows the currency by name, so a typo such as "EUO" falls back to the region's currency.
const valid = c => { try { const n = new Intl.DisplayNames("en", { type: "currency" }).of(c); return !!n && n !== c; } catch (e) { return false; } };
const regionCurrency = locale => { try { const r = new Intl.Locale(locale).maximize().region; return r && EURO.includes(r) ? "EUR" : REGION[r] ?? "USD"; } catch (e) { return "USD"; } };
const money = (ctx, v) => new Intl.NumberFormat(ctx.locale, { style: "currency", currency: ctx.state.currency || regionCurrency(ctx.locale) }).format(v);
const metric = ctx => ctx.state.units === "metric";
const unit = ctx => (metric(ctx) ? "L/100 km" : "mpg"), fuel = ctx => (metric(ctx) ? "L" : "gal"), dist = ctx => (metric(ctx) ? "km" : "mi");
// Each fill-up after the first gets a figure: mpg, or liters per 100 km.
// A figure past what a car can do (over 150 mpg, or under 1.6 L/100 km) means a fill-up is missing or mistyped, so it is left out.
const rows = ctx => { const f = ctx.state.fills; return f.map((x, i) => { const miles = i ? x.odometer - f[i - 1].odometer : 0, mpg = x.gallons > 0 ? miles / x.gallons : 0;
  const ok = i > 0 && miles > 0 && (metric(ctx) ? 100 * x.gallons / miles >= 1.6 : mpg <= 150);
  return { ...x, miles: ok ? miles : 0, figure: ok ? (metric(ctx) ? 100 * x.gallons / miles : mpg) : null }; }); };
const totals = ctx => { const r = rows(ctx).filter(x => x.figure != null), miles = r.reduce((a, x) => a + x.miles, 0), gal = r.reduce((a, x) => a + x.gallons, 0);
  const spent = ctx.state.fills.reduce((a, x) => a + (x.cost || 0), 0), costed = ctx.state.fills.some(x => x.cost > 0);
  return { n: r.length, miles, gal, avg: r.length ? (metric(ctx) ? 100 * gal / miles : miles / gal) : null, spent, costed, last: r[r.length - 1] || null }; };
const when = (ctx, x) => sayDay(dayOf(x.date, "UTC"), ctx.locale, { month: "short", day: "numeric" });

// The sign: a white block with the last figure in big deep green digits.
const sign = (ctx, w, h, font = 34) => { const tt = totals(ctx), last = tt.last;
  return VStack({ align: "leading", spacing: 2, width: w, height: h, padding: { horizontal: 12, vertical: 10 }, background: P("#FFFFFF", "#E9F5EE"), cornerRadius: "concentric", frameAlign: "leading" },
    t("Last fill-up", 15, "semibold", { color: SIGN_GRAY }), Spacer({ minLength: 0 }),
    t(last ? one(ctx, last.figure) : "–", font, "bold", { color: SIGN_INK, accentable: true, contentTransition: "numericText", minScale: 0.7 }),
    t(last ? unit(ctx) : "Needs 2 fill-ups", 15, "semibold", { color: SIGN_GRAY, minScale: 0.9 })); };
const avgLine = ctx => { const tt = totals(ctx); return tt.avg != null ? "Avg " + one(ctx, tt.avg) + " " + unit(ctx) : "No average yet"; };
const empty = small => VStack({ align: "leading", spacing: 8, ...FULL, frameAlign: "topLeading" },
  Icon("gas-pump", { font: small ? 34 : 48, style: "duotone", color: S.ink, fill: LIT, label: "Fuel pump" }), Spacer({ minLength: 0 }),
  t("No fill-ups yet", small ? 17 : 28, "bold", LEFT));
// The figure of each fill-up as bars, the latest in yellow.
const chart = (ctx, w, h, n = 8) => { const r = rows(ctx).filter(x => x.figure != null).slice(-n);
  return Chart({ type: "bar", data: r.map((x, i) => ({ x: when(ctx, x) + "\u200b".repeat(i), y: Math.round(x.figure * 10) / 10 })), color: S.ink, highlight: -1, barRadius: 4, yAxis: false, xAxis: false, width: w, height: h, label: metric(ctx) ? "Liters per 100 km of each fill-up" : "Miles per gallon of each fill-up" }); };
const row = (ctx, x, h) => HStack({ spacing: 12, height: h, maxWidth: "infinity" },
  S.chip(when(ctx, x), 13, { width: 60, height: 32, color: S.ink, background: S.well, padding: 0 }),
  VStack({ align: "leading", spacing: 4, ...LEFT }, t(one(ctx, x.gallons) + " " + fuel(ctx), 13, "semibold"), second(x.cost > 0 ? money(ctx, x.cost) : "No cost given", 13, { privacy: x.cost > 0 })),
  t(x.figure != null ? one(ctx, x.figure) + " " + unit(ctx) : "First", 13, "semibold", { color: x.figure != null ? S.ink : S.muted, monospacedDigit: true }));
// The fill-ups, newest first, under a Header that leaves room for Refresh at its end.
const list = (ctx, h) => List({ id: "fills", spacing: 0 }, Header({ height: 32, align: "center", padding: { trailing: 32 } }, t("Fill-ups", 17, "semibold", { ...LEFT, minScale: 0.8 })), rows(ctx).reverse().slice(0, 40).map(x => row(ctx, x, h)));

widget = {
  layout: 2,
  initialState: { fills: [], units: "us", currency: null },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), raw = Array.isArray(d?.fills) ? d.fills : [];
    ctx.state.units = d?.units === "metric" ? "metric" : "us";
    const c = typeof d?.currency === "string" ? d.currency.trim().toUpperCase() : "";
    ctx.state.currency = /^[A-Z]{3}$/.test(c) && valid(c) ? c : null;
    const iso = day => new Date(day * DAY).toISOString().slice(0, 10);
    const list = raw.filter(x => x && !isNaN(dayOf(x.date, "UTC")) && Number(x.odometer) > 0 && Number(x.gallons) >= 0.1 && Number(x.gallons) < 500)
      .map(x => ({ date: iso(dayOf(x.date, "UTC")), odometer: Number(x.odometer), gallons: Number(x.gallons), cost: Number(x.cost) > 0 ? Number(x.cost) : 0 }))
      .sort((a, b) => a.odometer - b.odometer);
    // Two fill-ups at the same odometer are one stop: their fuel and cost add up.
    const merged = []; for (const x of list) { const last = merged[merged.length - 1]; if (last && last.odometer === x.odometer) { last.gallons += x.gallons; last.cost += x.cost; last.date = x.date > last.date ? x.date : last.date; } else merged.push({ ...x }); }
    ctx.state.fills = merged.slice(-60);
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, root = { ...S.root, align: "leading", spacing: 0 }, has = ctx.state.fills.length > 0, tt = totals(ctx);
    const refresh = round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: "trailing" });
    if (!has) return f === "small" ? VStack(root, empty(true)) : ZStack({ ...root, align: "topTrailing" }, empty(false), VStack({ margin: { top: -4, trailing: -4 } }, refresh));
    if (f === "small") return VStack({ ...root, spacing: 8 }, sign(ctx, W - 40, H - 40 - 26, 34), second(avgLine(ctx), 15, { ...LEFT, minScale: 0.8, height: 18 }));
    if (f === "medium") return HStack({ ...root, spacing: 16, align: "top" }, sign(ctx, 120, H - 40),
      VStack({ align: "leading", spacing: 4, ...FULL }, HStack({ spacing: 0, height: 32 }, t(avgLine(ctx), 15, "semibold", { ...LEFT, minScale: 0.8 }), VStack({ margin: { trailing: -4 } }, refresh)),
        second(tt.n ? tt.n + " measured · " + Math.round(tt.miles).toLocaleString(ctx.locale) + " " + dist(ctx) : "One more fill-up to start", 13, { minScale: 0.8 }), Spacer({ minLength: 4 }), tt.n ? chart(ctx, W - 40 - 136, 46, 6) : null));
    const facts = VStack({ align: "leading", spacing: 8, ...LEFT }, t(avgLine(ctx), 17, "semibold", { minScale: 0.8 }), second(tt.n ? Math.round(tt.miles).toLocaleString(ctx.locale) + " " + dist(ctx) + " measured" : "One more fill-up to start", 15),
      tt.costed ? second(money(ctx, tt.spent) + " spent", 15, { privacy: true }) : null);
    const top = HStack({ spacing: 16, height: 96 }, sign(ctx, 120, 96), facts);
    const listOf = (room, n) => list(ctx, (room - 32) / Math.max(3, Math.min(n, Math.floor((room - 32) / 48))));
    if (f === "extraWide") { const cw = (W - 72) / 2;
      return HStack({ ...root, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 16, width: cw, maxHeight: "infinity" }, top, tt.n ? chart(ctx, cw, H - 40 - 96 - 16, 10) : Spacer()),
        ZStack({ align: "topTrailing", width: cw, maxHeight: "infinity" }, listOf(H - 40, 7), refresh)); }
    const listBox = room => ZStack({ align: "topTrailing", maxWidth: "infinity", height: room }, listOf(room, 7), refresh);
    if (f === "large") return VStack({ ...root, spacing: 16 }, top, listBox(H - 40 - 96 - 16));
    return VStack({ ...root, spacing: 16 }, top, VStack({ align: "leading", spacing: 8 }, t("Each fill-up", 15, "semibold"), tt.n ? chart(ctx, W - 40, 96, 10) : second("Bars start with the second fill-up", 15, { height: 96 })), listBox(H - 40 - 96 - 16 - 126 - 16));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const l = totals(ctx).last; return VStack({ spacing: 0 }, Icon("gas-pump", { font: 17, style: "fill", label: "Fuel" }), Text(l ? one(ctx, l.figure) : "–", { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 }), Text(metric(ctx) ? "L/100" : "mpg", { font: 13, lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const tt = totals(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Fuel", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(tt.last ? one(ctx, tt.last.figure) + " " + unit(ctx) + " last" : "No fill-ups yet", { font: 15, lineLimit: 1, minScale: 0.6 }), Text(avgLine(ctx), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const l = totals(ctx).last; return Text(l ? one(ctx, l.figure) + " " + unit(ctx) + " last fill" : "No fill-ups yet", { lineLimit: 1, minScale: 0.6 }); },
  },
};
