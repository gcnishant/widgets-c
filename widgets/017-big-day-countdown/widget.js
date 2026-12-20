// Big Day Countdown: days until a birthday, trip or deadline, from what you tell Claude in chat (data.json).
// data.json: {"at": time, "days": [{"name": "Beach trip", "date": "YYYY-MM-DD", "every": "year" | ""}]}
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
// A yearly date that a year lacks (Feb 29) falls on that month's last day (Feb 28) in those years.
const nextOccurrence = (month, n, now, zone) => { const today = dayOf(now, zone), year = partsOf(today).year; for (let y = year; y <= year + 8; y++) { const last = partsOf(dayAt(y, +month + 1, 0)).n, day = dayAt(y, +month, Math.min(+n, last)); if (day >= today) return day; } return undefined; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// Tear-off block on deep pink: a darker page, a peach strip that names the day.
const GROUND = P("#930660", "#61073F"), WELL = P("#79014E", "#49022E"), INK = "#FFFFFF", GRAY = P("#FFFFFFC7", "#FFFFFFB8"), MUTED = P("#FFFFFFBF", "#FFFFFF9E"), PEACH = "#FED2A0", ON_PEACH = "#5A0A3A";
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const ROOT = { containerBackground: { linear: [GROUND, GROUND] }, tint: PEACH, color: INK, lineGap: 3, padding: 4, design: "rounded", ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
// Each big day's next date: a yearly one moves to its next year; a one-time day stays 3 days after it has passed, marked over.
const upcoming = ctx => (ctx.state.days ?? []).map(x => { const base = dayOf(x.date, "UTC"), p = partsOf(base), day = x.every === "year" ? nextOccurrence(p.month, p.n, ctx.now, ctx.timeZone) : base;
  return day == null || isNaN(day) ? null : { ...x, day, left: day - todayOf(ctx) }; }).filter(x => x && x.left >= -3).sort((a, b) => (a.left < 0) - (b.left < 0) || a.day - b.day);
const big = (x, small) => (x.left < 0 ? "Over" : x.left === 0 ? "Today" : String(x.left));
const unit = x => (x.left < 0 ? "was " + count(-x.left, "day") + " ago" : x.left === 0 ? "it's the day" : x.left === 1 ? "day to go" : "days to go");
const when = x => (x.left < 0 ? "Over" : x.left === 0 ? "Today" : x.left === 1 ? "Tomorrow" : "In " + x.left + " days");
const date = (ctx, x, long) => sayDay(x.day, ctx.locale, long ? { weekday: "short", month: "short", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" });

// The block: a peach strip with the day's name, the page with the days left.
const block = (ctx, x, w, h, numFont) => VStack({ spacing: 0, width: w, height: h, background: WELL, cornerRadius: "concentric" },
  t(x.name, 13, "semibold", { color: ON_PEACH, privacy: true, minScale: 0.8, padding: { horizontal: 12 }, height: 28, maxWidth: "infinity", background: PEACH }),
  Spacer({ minLength: 0 }),
  t(big(x), x.left > 0 ? numFont : 28, "bold", { accentable: true, contentTransition: "numericText", minScale: 0.6 }),
  t(unit(x), 15, "semibold", { color: GRAY }),
  Spacer({ minLength: 0 }));
const row = (ctx, x, h) => HStack({ spacing: 12, height: h, maxWidth: "infinity" },
  t(date(ctx, x), 13, "bold", { color: ON_PEACH, width: 64, height: 32, background: PEACH, cornerRadius: 10 }),
  t(x.name, 13, "semibold", { privacy: true, ...LEFT }),
  t(when(x), 13, "semibold", { color: x.left <= 7 ? PEACH : GRAY }));
const KINDS = [["gift", "Birthdays"], ["airplane", "Trips"], ["flag", "Deadlines"], ["heart", "Anniversaries"], ["ticket", "Shows and games"], ["cake", "Parties"], ["calendar", "Any day you choose"]];
const empty = (ctx, w, n) => VStack({ align: "leading", spacing: 8, width: w }, t("No big day yet", 28, "bold", { accentable: true, ...LEFT }), second("Tell Claude a date to count down to", 15, { lineLimit: 2, ...LEFT }),
  n ? VStack({ align: "leading", spacing: 8, padding: { top: 8 } }, KINDS.slice(0, n).map(([icon, word]) => HStack({ spacing: 12, height: n > 4 ? 44 : 32 }, Icon(icon, { font: 17, style: "duotone", color: INK, fill: PEACH, width: 32 }), t(word, 15, "regular", { color: GRAY })))) : null);
const reload = (o = {}) => Button({ action: "refresh" }, HStack({ spacing: 6, height: 40, maxWidth: "infinity", background: INK, clip: "capsule", ...o }, Icon("arrow-clockwise", { font: 17, weight: "semibold", color: GROUND }), t("Reload", 15, "semibold", { color: GROUND, padding: { trailing: 4 } })));
// The next 12 months as a line, a dot for each big day on it.
const year = (ctx, list, w) => { const d = 14, spanDays = 365, place = n => d / 2 + (w - d) * Math.max(0, Math.min(spanDays, n)) / spanDays, soon = list.filter(x => x.left >= 0 && x.left <= spanDays);
  return VStack({ align: "leading", spacing: 8, width: w },
    HStack({ maxWidth: "infinity" }, t("Next 12 months", 15, "semibold"), Spacer(), second(count(soon.length, "big day"), 15)),
    ZStack({ align: "topLeading", width: w, height: d + 20, label: "Big days in the next 12 months" },
      Capsule({ fill: WELL, width: w, height: 4, offset: { y: d / 2 - 2 } }),
      soon.slice().reverse().map(x => Circle({ fill: x === list[0] ? PEACH : INK, width: d, height: d, offset: { x: place(x.left) - d / 2, y: 0 } })),
      t("Today", 13, "regular", { color: MUTED, offset: { y: d + 4 } }), t(sayDay(todayOf(ctx) + spanDays, ctx.locale, { month: "short" }), 13, "regular", { color: MUTED, width: 48, textAlign: "trailing", frameAlign: "trailing", offset: { x: w - 48, y: d + 4 } }))); };

widget = {
  layout: 2,
  initialState: { days: [] },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), list = Array.isArray(d?.days) ? d.days : [];
    ctx.state.days = list.filter(x => x && typeof x.name === "string" && x.name.trim() && !isNaN(dayOf(x.date, "UTC"))).slice(0, 30)
      .map(x => ({ name: x.name.trim().slice(0, 40), date: String(x.date).slice(0, 10), every: x.every === "year" ? "year" : "" }));
  },
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { const x = upcoming(ctx)[0]; return !!x && x.left >= 0 && x.left <= 1; },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, list = upcoming(ctx), next = list[0];
    const COL = { ...ROOT, align: "leading", spacing: 0 };
    if (!next) return VStack(COL, f === "small" ? [t("Big day", 15, "semibold", { color: GRAY, ...LEFT }), Spacer({ minLength: 4 }), t("None yet", 20, "bold", LEFT)] : empty(ctx, W - 40, f === "medium" ? 0 : f === "extraLarge" ? 7 : 4),
      Spacer({ minLength: 8 }), reload({ height: f === "small" ? 36 : 40, margin: { horizontal: -4, bottom: -4 } }));
    if (f === "small") return VStack({ ...COL, padding: { horizontal: 4, bottom: 4 } }, List({ id: "days", spacing: 0 }, Header({ height: 32 }, t("Big days", 15, "semibold", LEFT)), list.map(x => VStack({ height: H - 68, maxWidth: "infinity", margin: { horizontal: -4 } }, block(ctx, x, W - 32, H - 72, 34)))));
    if (f === "medium") { const rest = list.slice(1);
      return HStack({ ...ROOT, spacing: 16, align: "top" }, VStack({ width: 130, height: H - 32, margin: { leading: -4, vertical: -4 } }, block(ctx, next, 130, H - 32, 48)),
        rest.length ? List({ id: "days", spacing: 0 }, Header({ height: 32 }, t("Then", 15, "semibold", LEFT)), rest.map(x => VStack({ align: "leading", spacing: 4, height: Math.floor((H - 40 - 32) / 2), maxWidth: "infinity" }, t(x.name, 13, "semibold", { privacy: true, ...LEFT }), t(when(x) + " · " + date(ctx, x), 13, "regular", { color: GRAY, ...LEFT }))))
          : VStack({ align: "leading", spacing: 6, ...FULL }, t(date(ctx, next, true), 15, "semibold", { minScale: 0.8, ...LEFT }), second(next.every === "year" ? "Every year" : "Once", 15, LEFT), Spacer({ minLength: 0 }))); }
    const rows = h => List({ id: "days", spacing: 0 }, Header({ height: 32 }, t(count(list.length, "big day"), 17, "semibold", LEFT)), list.map(x => row(ctx, x, h)));
    const top = (w, h) => HStack({ spacing: 16, width: w, height: h, align: "center" }, block(ctx, next, 140, h, 48),
      VStack({ align: "leading", spacing: 6, ...LEFT }, t(next.name, 17, "semibold", { privacy: true, lineLimit: 2, ...LEFT }), second(date(ctx, next, true), 15, { minScale: 0.8, ...LEFT }), second(next.every === "year" ? "Every year" : "Once", 15, LEFT)));
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...ROOT, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, top(col, 150), Spacer({ minLength: 16 }), year(ctx, list, col), Spacer({ minLength: 0 })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, rows(Math.floor((H - 40 - 32) / 5)))); }
    if (f === "extraLarge") return VStack(COL, top(W - 40, 150), Spacer({ minLength: 16 }), year(ctx, list, W - 40), Spacer({ minLength: 12 }), rows(40));
    return VStack(COL, top(W - 40, 110), Spacer({ minLength: 12 }), rows(40));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const x = upcoming(ctx)[0]; return VStack({ spacing: 0 }, Text(x ? (x.left > 0 ? String(x.left) : x.left === 0 ? "Today" : "Over") : "None", { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 }), Text(x && x.left > 0 ? "days" : "big day", { font: 13, lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const x = upcoming(ctx)[0];
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(x ? x.name : "Big day", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6, privacy: true }),
        Text(x ? when(x) : "None yet", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(x ? date(ctx, x, true) : "", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const x = upcoming(ctx)[0]; return Text(!x ? "No big day yet" : x.left > 0 ? count(x.left, "day") + " to " + x.name : x.left === 0 ? x.name + " is today" : x.name + " is over", { lineLimit: 1, minScale: 0.6, privacy: true }); },
  },
};
