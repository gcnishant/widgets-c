// Trash Day: the next trash and recycling pickups, worked out on the phone from a weekly schedule. No location, no web requests.
// Set your own schedule in PICKUPS (one or more). days: weekdays, 0 Sunday to 6 Saturday. every: 2 for every other week, counted from the week of start; start is the first pickup.
// Holiday changes to the schedule are not known to the widget.
const PICKUPS = [
  { name: "Trash", icon: "trash", days: [2, 5] },                                   // every Tuesday and Friday
  { name: "Recycling", icon: "recycle", days: [3], every: 2, start: "2026-12-09" },  // every other Wednesday, from Dec 9, 2026
];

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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Two bins: a pale gray street ground, a charcoal bin for trash and a blue bin for recycling, white words on each bin.
const S = system({ ground: P("#F2F4F7", "#15191E"), well: P("#E3E7EC", "#232A31"), ink: P("#1F2933", "#EEF1F4"), gray: P("#1F2933B3", "#EEF1F4B3"), accent: P("#2B5FC2", "#5B93F0"), muted: P("#1F29339E", "#EEF1F48C") });
const { t, second } = S;
const BIN = [P("#3C4650", "#4A5562"), P("#2B5FC2", "#2F66CC")], ON = "#FFFFFF", ON2 = "#FFFFFFD1";

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
// Every other week counts calendar weeks (Sunday to Saturday) from the week of start, and starts on that date.
const weekStart = day => day - partsOf(day).weekday;
const isPickup = (p, day) => { if (!p.days.includes(partsOf(day).weekday)) return false; if (!(p.every > 1)) return true;
  const start = dayOf(p.start, "UTC"); if (isNaN(start) || day < start) return false;
  const n = Math.round((weekStart(day) - weekStart(start)) / 7); return n % p.every === 0; };
const nextOf = (p, from) => { for (let d = from; d < from + 120; d++) if (isPickup(p, d)) return d; return null; };
// Every pickup in the days ahead, soonest first; two on one day stay side by side.
const ahead = (ctx, n = 40) => { const today = todayOf(ctx), list = [];
  for (const d of daysFrom(today, 70)) PICKUPS.forEach((p, i) => { if (isPickup(p, d)) list.push({ p, i, day: d }); });
  return list.slice(0, n); };
const keyOf = (i, day) => PICKUPS[i].name + "|" + day;
const isOut = (ctx, i, day) => !!ctx.state.out[keyOf(i, day)];
const whenOf = (ctx, day) => { const n = day - todayOf(ctx); return n <= 1 ? (n === 0 ? "Today" : "Tomorrow") : sayDay(day, ctx.locale, { weekday: "long" }); };
const soonFirst = ctx => PICKUPS.map((p, i) => ({ p, i, day: nextOf(p, todayOf(ctx)) })).filter(x => x.day != null).sort((a, b) => a.day - b.day || a.i - b.i);

// The out mark: a check that the bins are at the curb for this pickup. A second tap takes it back.
const outButton = (ctx, x, o = {}) => { const on = isOut(ctx, x.i, x.day);
  return Button({ action: "out", args: { i: x.i, day: x.day } }, HStack({ spacing: 6, height: 32, maxWidth: "infinity", background: { color: "#FFFFFF", opacity: on ? 0.95 : 0.2 }, clip: "capsule", ...o },
    Icon(on ? "check-circle" : "circle", { font: 17, weight: "semibold", style: on ? "fill" : undefined, color: on ? BIN[x.i % 2] : ON, label: on ? PICKUPS[x.i].name + " is out" : PICKUPS[x.i].name + " is not out yet" }),
    t(on ? "Out" : "Put out", 15, "semibold", { color: on ? BIN[x.i % 2] : ON, padding: { trailing: 4 } }))); };
// A bin: its color holds the kind, its words the day.
const bin = (ctx, x, w, h, big) => VStack({ align: "leading", spacing: 4, width: w, height: h, padding: 12, background: BIN[x.i % 2], cornerRadius: "concentric" },
  HStack({ spacing: 6 }, Icon(x.p.icon, { font: 17, weight: "semibold", color: ON }), t(x.p.name, 15, "semibold", { color: ON, ...LEFT, minScale: 0.8 })),
  t(whenOf(ctx, x.day), big ? 28 : 20, "bold", { color: ON, minScale: 0.7, accentable: true }),
  big ? t(sayDay(x.day, ctx.locale, x.day - todayOf(ctx) <= 1 ? { weekday: "short", month: "short", day: "numeric" } : { month: "short", day: "numeric" }), 15, "regular", { color: ON2, minScale: 0.8 }) : null,
  Spacer({ minLength: 0 }), outButton(ctx, x));
const bins = (ctx, w, h, big) => { const s = soonFirst(ctx); return HStack({ spacing: 8, width: w, height: h }, s.map(x => bin(ctx, x, (w - 8 * (s.length - 1)) / s.length, h, big))); };
// The pickups after the two on the bins, each with a date chip in its bin's color.
const list = (ctx, h) => List({ id: "pickups", spacing: 0 }, Header({ height: 32 }, t("Coming up", 17, "semibold", { ...LEFT, minScale: 0.8 })),
  ahead(ctx).filter(x => !soonFirst(ctx).some(b => b.i === x.i && b.day === x.day)).map(x => HStack({ spacing: 12, height: h, maxWidth: "infinity" },
    S.chip(sayDay(x.day, ctx.locale, { month: "short", day: "numeric" }), 15, { width: 68, height: 26, cornerRadius: 8, background: BIN[x.i % 2], color: ON, padding: 0 }),
    t(x.p.name, 15, "semibold", LEFT), second(x.day - todayOf(ctx) <= 1 ? whenOf(ctx, x.day) : sayDay(x.day, ctx.locale, { weekday: "short" }) + ", " + sayIn(x.day - todayOf(ctx)), 15, { fixedSize: true }))));
// This week and the next 3: one square a day, full blue for recycling (also where both go), pale for trash, days gone by empty, today ringed.
const weeks = (ctx, w, h) => { const today = todayOf(ctx), first = today - partsOf(today).weekday, size = (h - 28) / 4, dw = Math.min(w, size * 7);
  const data = daysFrom(first, 28).map(d => { const hit = PICKUPS.map((p, i) => (isPickup(p, d) ? i : -1)).filter(i => i >= 0); return d < today || !hit.length ? 0 : hit.includes(1) ? 1 : 0.45; });
  return VStack({ align: "leading", spacing: 8, width: w, height: h }, HStack({ width: w, height: 20 }, t("Next 4 weeks", 15, "semibold"), Spacer(), second("Full: recycling · pale: trash", 13, { minScale: 0.9 })),
    Dots({ data, columns: 7, gap: 0.25, shape: "rounded", color: BIN[1], empty: { color: S.ink, opacity: 0.1 }, today: today - first, width: dw, height: h - 28, label: "Pickup days for the next 4 weeks" })); };

widget = {
  layout: 2,
  initialState: { out: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { const s = soonFirst(ctx)[0]; return !!s && s.day - todayOf(ctx) <= 1 && !isOut(ctx, s.i, s.day); },
  actions: {
    out(ctx, args) { const k = keyOf(args.i, args.day); const out = { ...ctx.state.out };
      if (out[k]) delete out[k]; else out[k] = true;
      // Marks for pickups already gone by are dropped.
      for (const key of Object.keys(out)) if (+key.split("|")[1] < todayOf(ctx)) delete out[key];
      ctx.state.out = out; },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, root = { ...S.root, align: "leading", design: "rounded", spacing: 0 }, s = soonFirst(ctx);
    if (!s.length) return VStack(root, Icon("trash", { font: 34, style: "duotone", color: S.ink, fill: S.well }), Spacer(), t("No pickups set", 20, "bold"));
    if (f === "small") { const x = s[0], other = s[1];
      return VStack({ ...root, spacing: 4 }, HStack({ spacing: 6 }, Icon(x.p.icon, { font: 17, weight: "semibold", color: BIN[x.i % 2] }), t(x.p.name, 15, "semibold", LEFT)),
        t(whenOf(ctx, x.day), 28, "bold", { minScale: 0.6, accentable: true }), other ? second(other.p.name + " " + sayDay(other.day, ctx.locale, { weekday: "short" }), 13, { minScale: 0.9 }) : null,
        Spacer({ minLength: 4 }), VStack({ margin: { horizontal: -4, bottom: -4 } }, outButton(ctx, x, { height: 36, background: BIN[x.i % 2] }))); }
    if (f === "medium") return HStack({ ...root, padding: 0 }, bins(ctx, W - 32, H - 32, false));
    const room = H - 40, top = 136;
    if (f === "extraWide") { const cw = (W - 72) / 2;
      return HStack({ ...root, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 16, width: cw, height: room }, bins(ctx, cw, top, true), weeks(ctx, cw, room - top - 16)), VStack({ width: cw, height: room }, list(ctx, (room - 32) / 7))); }
    const rest = f === "extraLarge" ? room - top - 16 - 140 - 16 : room - top - 16, n = Math.max(3, Math.min(8, Math.floor((rest - 32) / 33)));
    return VStack({ ...root, spacing: 16 }, bins(ctx, W - 40, top, true), f === "extraLarge" ? weeks(ctx, W - 40, 140) : null, VStack({ height: rest }, list(ctx, (rest - 32) / n)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const x = soonFirst(ctx)[0]; if (!x) return Icon("trash", { font: 20, style: "fill", label: "No pickups set" }); return VStack({ spacing: 0 }, Icon(x.p.icon, { font: 20, style: "fill", label: x.p.name }), Text(x.day - todayOf(ctx) <= 1 ? whenOf(ctx, x.day).slice(0, 3) : sayDay(x.day, ctx.locale, { weekday: "short" }), { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, soonFirst(ctx).length ? null : Text("No pickups set", { font: 15 }), soonFirst(ctx).slice(0, 3).map((x, k) =>
      Text(x.p.name + " " + (x.day - todayOf(ctx) <= 1 ? whenOf(ctx, x.day).toLowerCase() : sayDay(x.day, ctx.locale, { weekday: "short" })), { font: 15, weight: k ? "regular" : "semibold", color: k ? "secondary" : undefined, lineLimit: 1, minScale: 0.6 }))),
    inline: ctx => { const x = soonFirst(ctx)[0]; if (!x) return Text("No pickups set"); return Text(x.p.name + " " + (x.day - todayOf(ctx) <= 1 ? whenOf(ctx, x.day).toLowerCase() : sayDay(x.day, ctx.locale, { weekday: "short" })), { lineLimit: 1, minScale: 0.6 }); },
  },
};
