// Together Since: days together since the date you tell Claude in chat, and the next anniversary. The date lives in data.json on your phone.
// data.json: {"at": time, "since": "YYYY-MM-DD"}. An empty "since" shows the empty state. A Feb 29 date has its anniversary on Feb 28 in other years.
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n.toLocaleString("en-US") + " days" : (-n).toLocaleString("en-US") + " days ago");
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Year ring: deep plum, white ink, a pink ring that fills from the last anniversary to the next, a heart in its middle.
const S = system({ ground: P("#2B1640", "#1A0D27"), well: P("#3C2156", "#2A1840"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFC2", "#FFFFFFB8"), accent: P("#FF8FB1", "#FF8FB1"), muted: P("#FFFFFFA3", "#FFFFFF9E") });
const { t, second, round } = S;

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const sinceOf = ctx => dayOf(ctx.state.since, "UTC");
const num = (ctx, n) => new Intl.NumberFormat(ctx.locale).format(n);
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
// The k-th anniversary. A Feb 29 start falls on Feb 28 in years that have no Feb 29.
const anniversary = (start, k) => { const p = partsOf(start), y = p.year + k; return dayAt(y, p.month, Math.min(p.n, daysInMonth(y, p.month))); };
const yearsDone = (start, today) => { let k = Math.max(0, partsOf(today).year - partsOf(start).year); while (k > 0 && anniversary(start, k) > today) k--; return k; };
// Years, months and days between two dates, as a calendar counts them: whole months first (a month on from Jan 31 is Feb 28), then the days left.
const addMonths = (start, n) => { const p = partsOf(start), m = p.month - 1 + n, y = p.year + Math.floor(m / 12), mo = ((m % 12) + 12) % 12 + 1; return dayAt(y, mo, Math.min(p.n, daysInMonth(y, mo))); };
const ymd = (start, today) => { let months = Math.max(0, (partsOf(today).year - partsOf(start).year) * 12 + partsOf(today).month - partsOf(start).month + 1);
  while (months > 0 && addMonths(start, months) > today) months--; return { y: Math.floor(months / 12), m: months % 12, d: today - addMonths(start, months) }; };
const spanWords = (start, today, short) => { const s = ymd(start, today), parts = [];
  if (s.y) parts.push(count(s.y, "year")); if (s.m) parts.push(count(s.m, "month")); if ((s.d && !(short && parts.length > 1)) || !parts.length) parts.push(count(s.d, "day")); return parts.join(", "); };
const info = ctx => { const s = sinceOf(ctx), today = todayOf(ctx); if (isNaN(s)) return null;
  const k = yearsDone(s, today), last = k ? anniversary(s, k) : s, next = anniversary(s, k + 1), isToday = k > 0 && last === today;
  // On the day itself, the anniversary is today: left is 0, k is the one being kept today and the ring is full.
  return { s, today, days: today - s, k: isToday ? k - 1 : k, next: isToday ? today : next, left: isToday ? 0 : next - today, share: isToday ? 1 : Math.max(0, Math.min(1, (today - last) / (next - last))) }; };
// What comes next: the next three anniversaries and the round numbers of days, soonest first.
const milestones = ctx => { const x = info(ctx); if (!x) return []; const done = Math.max(0, x.days);
  const list = [1, 2, 3].map(i => ({ day: anniversary(x.s, x.k + i), what: ordinal(x.k + i) + " anniversary" }));
  const step = done < 1000 ? 100 : 500; for (let n = (Math.floor(done / step) + 1) * step, i = 0; i < 6; n += step, i++) list.push({ day: x.s + n, what: num(ctx, n) + " days" });
  if (done < 10000) list.push({ day: x.s + 10000, what: num(ctx, 10000) + " days" });
  return list.filter((m, i, all) => m.day >= x.today && all.findIndex(o => o.day === m.day && o.what === m.what) === i).sort((a, b) => a.day - b.day).slice(0, 10); };

// The motif: one thick ring from the last anniversary to the next, with a heart in its middle.
const ring = (ctx, d) => { const x = info(ctx), lw = Math.round(d / 10), share = x && x.days >= 0 ? x.share : 0;
  return ZStack({ width: d, height: d, label: x && x.days >= 0 ? "Progress to the next anniversary" : "No date yet" },
    Circle({ stroke: { color: S.ink, opacity: 0.18 }, lineWidth: lw, width: d - lw, height: d - lw }),
    share > 0 ? Circle({ trim: [0, share], stroke: S.accent, lineWidth: lw, lineCap: "round", rotation: -90, width: d - lw, height: d - lw, accentable: true }) : null,
    Icon("heart", { font: Math.round(d / 3), style: "fill", color: S.accent })); };
const nextLine = (ctx, x) => (x.left === 0 ? ordinal(x.k + 1) + " anniversary today" : ordinal(x.k + 1) + " anniversary " + sayIn(x.left));
const hero = (ctx, font = 34) => { const x = info(ctx);
  if (x.days < 0) return VStack({ align: "leading", spacing: 2, ...LEFT }, second("Starts"), t(sayIn(-x.days), font, "bold", { minScale: 0.7 }), second(sayDay(x.s, ctx.locale, { month: "long", day: "numeric", year: "numeric" }), 15));
  return VStack({ align: "leading", spacing: 2, ...LEFT }, second("Together"), t(count(num(ctx, x.days), "day"), font, "bold", { accentable: true, contentTransition: "numericText", minScale: 0.7 }), second(spanWords(x.s, x.today, font < 34), 15, { minScale: 0.8 })); };
const empty = small => VStack({ align: "leading", spacing: 8, ...FULL, frameAlign: "topLeading" },
  Icon("heart", { font: small ? 34 : 48, style: "duotone", color: S.ink, fill: S.accent, label: "Heart" }), Spacer({ minLength: 0 }), t("No date yet", small ? 20 : 28, "bold", LEFT));
const row = (ctx, m, h) => HStack({ spacing: 12, height: h, maxWidth: "infinity" },
  S.chip(sayDay(m.day, ctx.locale, { month: "short", day: "numeric" }), 15, { width: 72, height: 28, cornerRadius: 8, padding: 0 }),
  t(m.what, 15, "semibold", { ...LEFT, minScale: 0.8 }), second(m.day - todayOf(ctx) <= 1 ? sayIn(m.day - todayOf(ctx)) : count(num(ctx, m.day - todayOf(ctx)), "day"), 15, { fixedSize: true }));
const list = (ctx, h) => List({ id: "milestones", spacing: 0 }, Header({ height: 32, align: "center", padding: { trailing: 32 } }, t("Coming up", 17, "semibold", { ...LEFT, minScale: 0.8 })), milestones(ctx).map(m => row(ctx, m, h)));
// The years as dots: one a month since the start, the months gone by filled.
// After 10 years only the last 10 show, so the dots stay large enough to see.
const months = (ctx, w, h) => { const x = info(ctx), done = Math.max(0, ymd(x.s, x.today).y * 12 + ymd(x.s, x.today).m), cols = 12, skip = Math.max(0, Math.floor(done / 12) - 9) * 12, total = Math.max(60, Math.ceil((done + 1) / 12) * 12) - skip;
  const data = Array.from({ length: total }, (_, i) => (i + skip < done ? 1 : i + skip === done ? 0.4 : 0)), cell = Math.min(w / cols, (h - 28) / (total / cols));
  return VStack({ align: "leading", spacing: 8, width: w, height: h }, HStack({ width: w, height: 20 }, t("Month by month", 15, "semibold"), Spacer(), second(count(done, "month"), 13)),
    Dots({ data, columns: cols, gap: 0.3, color: S.accent, empty: { color: S.ink, opacity: 0.15 }, width: cell * cols, height: cell * total / cols, label: "Months together, one dot a month" })); };

widget = {
  layout: 2,
  initialState: { since: null },
  refreshMinutes: 60,
  async load(ctx) { const d = storage.get("data", null), s = typeof d?.since === "string" ? d.since.trim().slice(0, 10) : "", [y, m, n] = s.split("-").map(Number), ok = /^\d{4}-\d{2}-\d{2}$/.test(s) && m >= 1 && m <= 12 && n >= 1 && n <= daysInMonth(y, m);
    ctx.state.since = ok ? s : null; },
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { const x = info(ctx); return !!x && x.days >= 0 && x.left <= 1; },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, root = { ...S.root, align: "leading", spacing: 0, design: "rounded" }, x = info(ctx);
    const refresh = round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: f === "medium" || !x ? "topTrailing" : "trailing" });
    if (!x) { if (f === "small") return VStack(root, empty(true));
      const words = VStack({ align: "leading", spacing: 4, ...LEFT, maxHeight: f === "medium" ? "infinity" : undefined }, second("Together"), t("No date yet", 28, "bold"), second(f === "medium" ? "Days and anniversaries" : "Days, years and anniversaries", 15, { lineLimit: 2, ...LEFT }));
      if (f === "medium") return ZStack({ ...root, align: "topTrailing" }, HStack({ spacing: 16, ...FULL, padding: { trailing: 24 } }, ring(ctx, 96), words), refresh);
      return ZStack({ ...root, align: "topTrailing" }, VStack({ align: "leading", spacing: 16, ...FULL }, ring(ctx, Math.min(H - 40 - 120, f === "extraLarge" ? 302 : 200)), Spacer({ minLength: 0 }), words), refresh); }
    if (f === "small") return VStack({ ...root, spacing: 4 }, second(x.days < 0 ? "Starts" : "Together", 15), t(x.days < 0 ? sayIn(-x.days) : count(num(ctx, x.days), "day"), 28, "bold", { minScale: 0.6, accentable: true }),
      Spacer({ minLength: 4 }), x.days >= 0 ? second(x.left === 0 ? "Anniversary today" : x.left === 1 ? "Anniversary tomorrow" : "Next in " + count(x.left, "day"), 13, { minScale: 0.9 }) : null,
      x.days >= 0 ? ZStack({ align: "leading", height: 8, maxWidth: "infinity", clip: "capsule" }, Rectangle({ fill: { color: S.ink, opacity: 0.18 } }), Rectangle({ fill: S.accent, width: (W - 40) * x.share })) : null);
    if (f === "medium") return ZStack({ ...root, align: "topTrailing" }, HStack({ spacing: 16, ...FULL, padding: { trailing: 24 } }, ring(ctx, 96),
      VStack({ align: "leading", spacing: 6, ...LEFT }, hero(ctx, 28), x.days >= 0 ? t(nextLine(ctx, x), 15, "semibold", { color: S.accent, lineLimit: 2, ...LEFT }) : null)), refresh);
    const top = HStack({ spacing: 16, height: 96 }, ring(ctx, 96), VStack({ align: "leading", spacing: 6, ...LEFT }, hero(ctx), x.days >= 0 ? t(nextLine(ctx, x), 15, "semibold", { color: S.accent, minScale: 0.8 }) : null));
    const room = H - 40, box = (h, n) => ZStack({ align: "topTrailing", maxWidth: "infinity", height: h }, list(ctx, (h - 32) / Math.max(3, Math.min(n, Math.floor((h - 32) / 36)))), refresh);
    if (f === "extraWide") { const cw = (W - 72) / 2;
      return HStack({ ...root, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 16, width: cw, height: room }, top, x.days >= 0 ? months(ctx, cw, room - 96 - 16) : Spacer()), VStack({ width: cw, height: room }, box(room, 7))); }
    if (f === "large") return VStack({ ...root, spacing: 16 }, top, box(room - 96 - 16, 6));
    return VStack({ ...root, spacing: 16 }, top, x.days >= 0 ? months(ctx, W - 40, 150) : null, box(room - 96 - 16 - (x.days >= 0 ? 166 : 0), 8));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const x = info(ctx); return x && x.days >= 0 ? Gauge({ value: x.share, min: 0, max: 1, valueLabel: x.k + "y", label: "Together", style: "circularCapacity" }) : VStack({ spacing: 0 }, Icon("heart", { font: 20, style: "fill", label: "Heart" }), Text("None", { font: 13, lineLimit: 1 })); },
    rectangular: ctx => { const x = info(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Together", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(!x ? "No date yet" : x.days < 0 ? "Starts " + sayIn(-x.days) : count(num(ctx, x.days), "day"), { font: 15, lineLimit: 1, minScale: 0.6 }),
      x && x.days >= 0 ? Text(x.left === 0 ? "Anniversary today" : "Anniversary " + sayIn(x.left), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 }) : null); },
    inline: ctx => { const x = info(ctx); return Text(!x ? "No date yet" : x.days < 0 ? "Starts " + sayIn(-x.days) : count(num(ctx, x.days), "day") + " together", { lineLimit: 1, minScale: 0.6 }); },
  },
};
