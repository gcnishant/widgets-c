// Caffeine Count: a tap for each coffee or tea today, with undo and the last days. The counts are saved in widget state.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const INK = P("#111E3B", "#ECF2FE"), ACCENT = P("#1B3D9C", "#ADC7FF"), FAINT = P("#111E3B26", "#ECF2FE2E");
const { t, second, main, quiet, round, hero, ground, muted, root: base } = system({ ground: P("#C0D4FE", "#152448"), well: P("#A8C4FE", "#21335E"), ink: INK, gray: P("#111E3BBF", "#ECF2FEB8"), accent: ACCENT, muted: P("#111E3BB8", "#ECF2FE9E") });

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

// log: { day number: [ "c" or "t", in the order they were tapped ] }. Only the last 60 days are kept.
const KINDS = { c: { name: "coffee", many: "coffees", icon: "coffee" }, t: { name: "tea", many: "teas", icon: "tea-bag" } };
const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const drinks = (ctx, day) => ctx.state.log[String(day)] || [];
const tally = list => ({ c: list.filter(k => k === "c").length, t: list.filter(k => k === "t").length });
const mix = list => { const n = tally(list); return n.c + " " + (n.c === 1 ? "coffee" : "coffees") + " · " + n.t + " " + (n.t === 1 ? "tea" : "teas"); };
const stamps = (list, n, size) => HStack({ spacing: 6, height: size + 4 }, Array.from({ length: n }, (_, i) => i < list.length
  ? Icon(KINDS[list[i]].icon, { font: size, style: "fill", color: ACCENT, width: size + 4, height: size + 4, label: KINDS[list[i]].name })
  : Circle({ fill: FAINT, width: size - 6, height: size - 6, padding: 5 })));
const week = (ctx, w, h) => { const today = todayOf(ctx), days = Array.from({ length: 7 }, (_, i) => today - 6 + i), lists = days.map(d => drinks(ctx, d)), top = Math.max(4, ...lists.map(l => l.length));
  const bw = 14;
  return HStack({ spacing: 0, align: "bottom", width: w, height: h + 40 }, days.map((d, i) => { const n = tally(lists[i]), total = n.c + n.t, ch = total ? Math.max(bw, total / top * h) : bw;
    return VStack({ spacing: 4, maxWidth: "infinity" }, second(total, 13, { color: total ? undefined : muted }),
      Capsule({ fill: total ? ACCENT : FAINT, width: bw, height: ch }),
      second(i === 6 ? "Today" : sayDay(d, ctx.locale, { weekday: "short" }), 13, { color: i === 6 ? undefined : muted })); })); };
const cell = (label, value) => VStack({ align: "leading", spacing: 4, ...LEFT }, second(label, 13), t(value, 15, "semibold"));

widget = {
  layout: 2,
  initialState: { log: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    add(ctx, args) { const kind = args?.kind === "t" ? "t" : "c", key = String(todayOf(ctx)), log = ctx.state.log;
      log[key] = [...(log[key] || []), kind];
      for (const k of Object.keys(log)) if (+k <= +key - 60) delete log[k]; },
    undo(ctx) { const key = String(todayOf(ctx)), list = ctx.state.log[key] || []; if (list.length) ctx.state.log[key] = list.slice(0, -1); },
  },
  render(ctx) {
    const f = ctx.family, list = drinks(ctx, todayOf(ctx)), n = list.length, w = ctx.width - 40;
    const value = count(n, "drink"), coffee = (o = {}) => main("Coffee", "add", { kind: "c" }, { icon: "plus", ...o }), tea = (o = {}) => quiet("Tea", "add", { kind: "t" }, { icon: "plus", ...o });
    const undo = round("arrow-bend-up-left", "Undo last drink", "undo", undefined, { hidden: n === 0 });
    if (f === "small")
      return VStack({ ...base, align: "leading", spacing: 4 }, hero("Caffeine today", value, 28), second(mix(list), 13), Spacer({ minLength: 0 }),
        HStack({ spacing: 6, margin: { horizontal: -4, bottom: -4 } }, Button({ action: "add", args: { kind: "c" } }, Icon("coffee", { label: "Add a coffee", font: 17, style: "fill", color: ground, background: INK, width: 44, height: 40, cornerRadius: 20 })),
          Button({ action: "add", args: { kind: "t" } }, Icon("tea-bag", { label: "Add a tea", font: 17, color: INK, border: { color: { color: INK, opacity: 0.2 }, width: 1 }, width: 40, height: 40, cornerRadius: 20 })), undo));
    const card = (size, slots, font = 34) => VStack({ align: "leading", spacing: 6, ...LEFT, height: font + 89 }, hero("Caffeine today", value, font), second(mix(list), 15),
      HStack({ padding: { horizontal: 8, vertical: 4 }, background: P("#A8C4FE", "#21335E"), cornerRadius: "concentric", margin: { leading: -4 } }, stamps(list.slice(-slots), slots, size)));
    if (f === "medium")
      return HStack({ ...base, spacing: 12 }, card(20, 5, 28), VStack({ align: "trailing", spacing: 8, margin: { trailing: -4, vertical: -4 }, maxHeight: "infinity" }, coffee(), tea(), undo));
    const buttons = HStack({ spacing: 8, margin: { horizontal: -4 } }, coffee({ maxWidth: "infinity" }), tea({ maxWidth: "infinity", height: 40 }), undo);
    const last7 = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t("Drinks in the last 7 days", 15, "semibold"), week(ctx, f === "extraWide" ? 335 : w, f === "extraWide" ? 64 : 44));
    const today = todayOf(ctx), month = Array.from({ length: 28 }, (_, i) => drinks(ctx, today - 27 + i).length), peak = Math.max(1, ...month);
    const weeks = VStack({ align: "leading", spacing: 8, maxWidth: "infinity" }, t("Last 4 weeks", 15, "semibold"),
      Dots({ data: month.map(x => (x ? 0.3 + 0.7 * x / peak : 0)), columns: 7, gap: 0.3, color: ACCENT, empty: FAINT, today: 27, maxWidth: "infinity", height: 4 * (f === "extraWide" ? 335 : w) / 7 * 0.55, shape: "rounded" }),
      second(count(month.reduce((a, b) => a + b, 0), "drink") + " in 28 days", 13));
    const sevenDays = Array.from({ length: 7 }, (_, i) => tally(drinks(ctx, today - i))), wc = sevenDays.reduce((a, x) => a + x.c, 0), wt = sevenDays.reduce((a, x) => a + x.t, 0);
    const totals = HStack({ spacing: 8, maxWidth: "infinity" }, cell("Coffees, 7 days", String(wc)), cell("Teas, 7 days", String(wt)), cell("A day", (Math.round((wc + wt) / 7 * 10) / 10).toLocaleString(ctx.locale)));
    if (f === "extraWide")
      return HStack({ ...base, align: "top", spacing: 32 }, VStack({ spacing: 16, width: 335 }, card(20, 8), buttons, totals, Spacer({ minLength: 0 })), VStack({ spacing: 16, width: 335 }, last7, weeks, Spacer({ minLength: 0 })));
    return VStack({ ...base, spacing: 12 }, card(20, 10, f === "large" ? 28 : 34), buttons, last7, f === "extraLarge" ? weeks : null, Spacer({ minLength: 0 }));
  },
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("coffee", { font: 16 }), Text(String(drinks(ctx, todayOf(ctx)).length), { font: 22, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const list = drinks(ctx, todayOf(ctx));
      return VStack({ align: "leading", spacing: 0, ...LEFT }, Text("Caffeine", { font: 15, weight: "semibold", lineLimit: 1 }), Text(count(list.length, "drink") + " today", { font: 15, lineLimit: 1 }), Text(mix(list), { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })); },
    inline: ctx => Text(count(drinks(ctx, todayOf(ctx)).length, "drink") + " today"),
  },
  control: ctx => ({ title: "Add a coffee", value: count(drinks(ctx, todayOf(ctx)).length, "drink"), icon: "coffee", action: "add", args: { kind: "c" } }),
  extraWide: ctx => widget.render(ctx),
};
