// Plant Care: days since each plant was watered, amber when one is due. Tap Watered when you water it; a second tap the same day undoes it.
// Your plants and how often each wants water, in days. Change these to your own.
const PLANTS = [{ name: "Monstera", every: 7 }, { name: "Pothos", every: 7 }, { name: "Snake plant", every: 14 }, { name: "Fern", every: 3 }, { name: "Succulents", every: 14 }, { name: "Basil", every: 2 }];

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
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// Moisture sticks on a fresh leaf-green ground: green while there is water left, amber once a plant is due.
const GROUND = P("#EEF6EA", "#0F1A10"), WELL = P("#D7EACD", "#1E2E1F"), INK = P("#1C3A1E", "#E3F0E1"), GRAY = P("#1C3A1EB3", "#E3F0E1B3"), MUTED = P("#1C3A1E9E", "#E3F0E18C"), GREEN = P("#2F7D32", "#6CC070"), AMBER = P("#B05A00", "#FFB547"), TRACK = { color: INK, opacity: 0.15 };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const ROOT = { containerBackground: { linear: [GROUND, GROUND] }, tint: GREEN, color: INK, lineGap: 3, padding: 4, ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const daysOf = (ctx, p) => { const log = ctx.state.water[p.name] ?? []; return log.length ? todayOf(ctx) - log[log.length - 1] : null; };
const isDue = (ctx, p) => { const d = daysOf(ctx, p); return d != null && d >= p.every; };
const wateredToday = (ctx, p) => daysOf(ctx, p) === 0;
const since = (ctx, p) => { const d = daysOf(ctx, p); return d == null ? "Not logged" : d === 0 ? "Watered today" : d === 1 ? "1 day ago" : d + " days ago"; };
const state = (ctx, p) => { const d = daysOf(ctx, p); return d == null ? "every " + count(p.every, "day") : d >= p.every ? (d === p.every ? "due today" : count(d - p.every, "day") + " late") : "next in " + count(p.every - d, "day"); };
const meta = (ctx, p) => { const d = daysOf(ctx, p); return d == null ? "Not logged" : d === 0 ? "Watered today" : since(ctx, p) + " · " + (d >= p.every ? (d === p.every ? "due today" : d - p.every + " late") : p.every - d + " to go"); };
const dueList = ctx => PLANTS.filter(p => isDue(ctx, p));

// The stick: full right after watering, draining day by day, empty and amber when due.
const stick = (ctx, p, w, h) => { const d = daysOf(ctx, p), left = d == null ? 0 : Math.max(0, 1 - d / p.every), due = isDue(ctx, p);
  return ZStack({ align: "bottom", width: w, height: h, clip: "capsule", label: d == null ? "Not logged" : due ? "Needs water" : "Has water" },
    Rectangle({ fill: due ? { color: AMBER, opacity: 0.35 } : TRACK }), Rectangle({ fill: GREEN, height: h * left, accentable: true })); };
const toggle = (ctx, p, o = {}, small) => { const on = wateredToday(ctx, p);
  return Button({ action: "water", args: { name: p.name }, label: on ? "Undo watering, " + p.name : "Watered, " + p.name }, HStack({ spacing: 6, height: small ? 36 : 32, width: small ? undefined : 84, padding: { horizontal: small ? 12 : 0 }, clip: "capsule",
    background: small && !on ? INK : undefined, border: small && !on ? undefined : { color: { color: INK, opacity: 0.25 }, width: 1 }, ...o },
    small ? Icon(on ? "arrow-bend-up-left" : "drop", { font: 17, weight: "semibold", color: on ? INK : GROUND }) : null, t(on ? "Undo" : "Watered", small ? 15 : 13, "semibold", { color: small && !on ? GROUND : INK, padding: { trailing: small ? 4 : 0 } }))); };
const row = (ctx, p, h) => HStack({ spacing: 12, height: h, maxWidth: "infinity" },
  stick(ctx, p, 10, Math.min(36, h - 12)),
  VStack({ align: "leading", spacing: 4, ...LEFT }, t(p.name, 13, "semibold", LEFT), t(meta(ctx, p), 13, "regular", { color: isDue(ctx, p) ? AMBER : GRAY, ...LEFT })),
  toggle(ctx, p));
const head = ctx => Header({ height: 32 }, t(dueList(ctx).length ? count(dueList(ctx).length, "plant") + " need water" : "Plants", 17, "semibold", { minScale: 0.8, ...LEFT }));
const verdict = ctx => { const n = dueList(ctx).length; return n ? count(n, "plant") + (n === 1 ? " needs" : " need") + " water" : PLANTS.some(p => daysOf(ctx, p) != null) ? "All watered" : PLANTS.length + " plants"; };
const nextUp = ctx => { const known = PLANTS.filter(p => daysOf(ctx, p) != null && !isDue(ctx, p)).sort((a, b) => (a.every - daysOf(ctx, a)) - (b.every - daysOf(ctx, b)));
  const due = dueList(ctx).map(p => p.name);
  return due.length ? (due.length > 2 ? due.slice(0, 2).join(", ") + " and " + (due.length - 2) + " more" : due.join(" and ")) : known.length ? known[0].name + " next, " + state(ctx, known[0]).replace("next ", "") : [...PLANTS].sort((a, b) => a.every - b.every)[0].name + " wants water most often"; };
// The last 4 weeks: a dot on each day a plant was watered.
const history = (ctx, w) => { const d0 = todayOf(ctx);
  return VStack({ align: "leading", spacing: 8, width: w }, HStack({ maxWidth: "infinity" }, t("Last 4 weeks", 15, "semibold"), Spacer(), second("watered days", 13)),
    VStack({ align: "leading", spacing: 10, ...LEFT }, PLANTS.map(p => { const log = ctx.state.water[p.name] ?? [];
      return HStack({ spacing: 8, height: 12, ...LEFT }, t(p.name, 13, "regular", { color: GRAY, width: 88, frameAlign: "leading" }), Dots({ data: Array.from({ length: 28 }, (_, i) => (log.includes(d0 - 27 + i) ? 1 : 0)), columns: 28, gap: 0.3, color: GREEN, empty: TRACK, today: 27, maxWidth: "infinity", height: 8, label: "Watering days of " + "the last 4 weeks" })); })));
};

widget = {
  layout: 2,
  initialState: { water: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    water(ctx, a) { const p = PLANTS.find(x => x.name === a?.name); if (!p) return; const d = todayOf(ctx), log = (ctx.state.water[p.name] ?? []).filter(x => x > d - 60);
      ctx.state.water = { ...ctx.state.water, [p.name]: log.includes(d) ? log.filter(x => x !== d) : [...log, d].slice(-30) }; },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height;
    const COL = { ...ROOT, design: "rounded", align: "leading", spacing: 0 }, HIGH = { ...COL, padding: { horizontal: 4, bottom: 4 } };
    if (f === "small") return VStack(HIGH, List({ id: "plants", spacing: 0 }, Header({ height: 32 }, t("Plants", 15, "semibold", LEFT)),
      PLANTS.map(p => VStack({ align: "leading", spacing: 0, height: H - 68, maxWidth: "infinity" },
        HStack({ spacing: 10, align: "top" }, stick(ctx, p, 10, 40), VStack({ align: "leading", spacing: 4, ...LEFT }, t(p.name, 15, "semibold", { minScale: 0.8, ...LEFT }), t(since(ctx, p), 13, "regular", { color: isDue(ctx, p) ? AMBER : GRAY, ...LEFT }))),
        Spacer({ minLength: 4 }), toggle(ctx, p, { maxWidth: "infinity" }, true)))));
    if (f === "medium") return VStack(HIGH, List({ id: "plants", spacing: 0 }, head(ctx), PLANTS.map(p => row(ctx, p, (H - 68) / 2))));
    const top = (w, short) => VStack({ align: "leading", spacing: 4, width: w }, VStack({ align: "leading", spacing: 2 }, second("Plants"), t(verdict(ctx), 28, "bold", { color: dueList(ctx).length ? AMBER : INK, accentable: true, minScale: 0.8, ...LEFT })), short ? null : second(nextUp(ctx), 15, { minScale: 0.8, ...LEFT }));
    const list = h => List({ id: "plants", spacing: 0 }, head(ctx), PLANTS.map(p => row(ctx, p, h)));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...ROOT, design: "rounded", spacing: 32, align: "top", padding: { horizontal: 4, bottom: 4 } },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity", padding: { top: 4 } }, top(col), Spacer({ minLength: 16 }), history(ctx, col), Spacer({ minLength: 0 })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, list(Math.floor((H - 68) / 5)))); }
    if (f === "extraLarge") return VStack({ ...COL, padding: { horizontal: 4, bottom: 4, top: 4 } }, history(ctx, W - 40), Spacer({ minLength: 16 }), list(Math.floor((H - 40 - 150 - 16 - 32) / 6)));
    return VStack(HIGH, list(Math.floor((H - 68) / 5)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 2 }, Icon("plant", { font: 20, style: "fill", label: dueList(ctx).length ? "Plants need water" : "Plants fine" }), Text(String(dueList(ctx).length), { font: 15, weight: "semibold", lineLimit: 1 })),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Plants", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(verdict(ctx), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(nextUp(ctx), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })),
    inline: ctx => Text(dueList(ctx).length ? verdict(ctx) : "Plants: " + verdict(ctx).toLowerCase(), { lineLimit: 1, minScale: 0.6 }),
  },
};
