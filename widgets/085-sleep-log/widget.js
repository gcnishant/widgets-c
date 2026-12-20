// Sleep Log: tap at bedtime and again on waking. Shows last night, the last 7 nights and their average. The widget makes no web requests.
// A night belongs to the day you wake up. A bedtime tap older than 18 hours with no wake tap is dropped as forgotten.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: accent, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, weight: "semibold", color: ink, width: 40, height: 40, border: { color: { color: ink, opacity: 0.3 }, width: 1 }, clip: "circle", ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const DAY = 86400000, HOUR = 3600000;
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
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Moon ring: near-black night, white ink, a warm apricot ring that fills with the hours slept out of 10.
const S = system({ ground: P("#121214", "#121214"), well: P("#232326", "#232326"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFB3", "#FFFFFFB3"), accent: P("#FEC394", "#FEC394"), muted: P("#FFFFFF8C", "#FFFFFF8C") });
const { t, second, main, round } = S;
const SCALE = 10, MIN_SLEEP = 20 * 60000, MAX_SLEEP = 18 * HOUR;

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const openOf = ctx => { const o = ctx.state.open; return typeof o === "number" && ctx.now - o >= 0 && ctx.now - o < MAX_SLEEP ? o : null; };
const hm = ms => { const m = Math.round(ms / 60000); return Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m"; };
const clock = (ctx, ms) => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));
// Total sleep by the day you woke up.
const byDay = ctx => { const m = new Map(); for (const s of ctx.state.log) { const d = dayOf(s.wake, ctx.timeZone); m.set(d, (m.get(d) || 0) + s.wake - s.bed); } return m; };
// The last day you woke up: its total sleep, and the longest sleep of it for the times (a nap adds to the total only).
const latest = ctx => { const log = ctx.state.log; if (!log.length) return null; const last = log[log.length - 1], d = dayOf(last.wake, ctx.timeZone);
  const that = log.filter(s => dayOf(s.wake, ctx.timeZone) === d), main = that.reduce((a, b) => (b.wake - b.bed > a.wake - a.bed ? b : a));
  return { day: d, total: byDay(ctx).get(d), bed: main.bed, wake: main.wake, naps: that.length - 1 }; };
const week = ctx => { const m = byDay(ctx), days = daysFrom(todayOf(ctx) - 6, 7), got = days.map(d => m.get(d) || 0), on = got.filter(v => v > 0);
  return { days, got, n: on.length, avg: on.length ? on.reduce((a, b) => a + b, 0) / on.length : 0 }; };
const labelOf = ctx => { const l = latest(ctx); if (!l) return "Sleep"; const n = todayOf(ctx) - l.day; return n === 0 ? "Last night" : n === 1 ? "Woke yesterday" : "Woke " + sayDay(l.day, ctx.locale, { weekday: "short" }); };
const span = (ctx, l) => clock(ctx, l.bed) + " to " + clock(ctx, l.wake) + (l.naps ? " + nap" : "");

// The motif: one thick ring, the hours slept out of 10 in apricot, a crescent moon in its middle.
const ring = (ctx, d) => { const l = latest(ctx), open = openOf(ctx), share = open ? 0 : l ? Math.min(l.total / HOUR, SCALE) / SCALE : 0, lw = Math.round(d / 9);
  return ZStack({ width: d, height: d, label: open ? "Asleep" : l ? hm(l.total) + " of sleep" : "No sleep logged" },
    Circle({ stroke: { color: S.ink, opacity: 0.15 }, lineWidth: lw, width: d - lw, height: d - lw }),
    share > 0 ? Circle({ trim: [0, share], stroke: S.accent, lineWidth: lw, lineCap: "round", rotation: -90, width: d - lw, height: d - lw, accentable: true }) : null,
    Icon(open ? "moon-stars" : "moon", { font: Math.round(d / 3), style: "fill", color: open ? S.accent : S.ink })); };
// The value and its words: asleep for a live time, or the last night's hours.
const hero = (ctx, font = 34, withSpan = true) => { const l = latest(ctx), open = openOf(ctx);
  if (open) return VStack({ align: "leading", spacing: 2, ...LEFT }, second("Asleep for"), Text({ date: open, style: "timer" }, { font, weight: "bold", color: S.ink, monospacedDigit: true, lineLimit: 1, accentable: true }), withSpan ? second("Since " + clock(ctx, open), 15, { color: S.muted }) : null);
  return VStack({ align: "leading", spacing: 2, ...LEFT }, second(labelOf(ctx)), t(l ? hm(l.total) : "None yet", font, "bold", { contentTransition: "numericText", accentable: true, height: font * 1.2, minScale: 0.8, privacy: !!l }),
    withSpan ? second(l ? span(ctx, l) : "Starts tonight", 15, { color: S.muted, minScale: 0.8 }) : null); };
const buttons = (ctx, word = true) => { const open = openOf(ctx), undo = ctx.state.undo && ctx.now - ctx.state.undo.at < 12 * HOUR;
  return HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } },
    !word ? Button({ action: open ? "wake" : "bed" }, Icon(open ? "sun" : "bed", { label: open ? "I'm up" : "Bedtime", font: 17, weight: "semibold", color: S.ground, height: 40, maxWidth: "infinity", background: S.accent, clip: "capsule" }))
      : open ? main("I'm up", "wake", {}, { icon: "sun", maxWidth: "infinity" }) : main("Bedtime", "bed", {}, { icon: "bed", maxWidth: "infinity" }),
    round("arrow-bend-up-left", "Undo", "undo", {}, { hidden: !undo })); };
// The last 7 nights by the day you woke: a dot on the base line with no night, a bar out of it for the hours.
const bars = (ctx, w, h) => { const wk = week(ctx), bw = Math.min(24, (w - 6 * 8) / 7);
  return VStack({ spacing: 8, width: w },
    HStack({ width: w }, t("Last 7 nights", 15, "semibold"), Spacer(), second(wk.n ? "Avg " + hm(wk.avg) : "No average yet", 15)),
    HStack({ spacing: 0, width: w, align: "bottom" }, wk.days.map((d, i) => [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 4, width: bw },
      ZStack({ align: "bottom", width: bw, height: h }, Capsule({ fill: wk.got[i] ? S.accent : { color: S.ink, opacity: 0.25 }, width: bw, height: Math.max(bw, Math.min(wk.got[i] / HOUR, 12) / 12 * h) })),
      t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === todayOf(ctx) ? "semibold" : "regular", { color: d === todayOf(ctx) ? S.ink : S.muted, label: sayDay(d, ctx.locale, { weekday: "long" }) + ", " + (wk.got[i] ? hm(wk.got[i]) : "no sleep logged") }))])),
    second(wk.n ? count(wk.n, "night") + " logged this week" : "Your week fills in here", 13, { color: S.muted, ...LEFT })); };
const count = (n, one) => n + " " + one + (n === 1 ? "" : "s");
// The nights before, newest first, with bedtime, wake time and hours.
const rows = (ctx, w, n) => { const list = ctx.state.log.slice(-n).reverse();
  return VStack({ spacing: 0, width: w }, t("Recent", 15, "semibold", { ...LEFT, height: 28 }),
    list.length ? list.map(s => HStack({ spacing: 8, height: 32 }, t(sayDay(dayOf(s.wake, ctx.timeZone), ctx.locale, { weekday: "short", month: "short", day: "numeric" }), 15, "semibold", { width: 96 }), second(span(ctx, s), 15, { ...LEFT, minScale: 0.8 }), t(hm(s.wake - s.bed), 15, "semibold", { monospacedDigit: true })))
      : second("Each night you log shows here", 15, { ...LEFT, height: 32 })); };

widget = {
  layout: 2,
  initialState: { log: [], open: null, undo: null },
  refreshMinutes: 720,
  // At midnight the days move on; when a bedtime tap runs out after 18 hours and when Undo goes away after 12, the picture changes too.
  timeline(ctx) { const u = ctx.state.undo, o = openOf(ctx), more = [u ? u.at + 12 * HOUR + 1000 : 0, o ? o + MAX_SLEEP + 1000 : 0].filter(at => at > ctx.now).map(at => ({ at, state: {} }));
    return [...midnights(ctx.now), ...more].sort((a, b) => a.at - b.at); },
  actions: {
    bed(ctx) { ctx.state.undo = { at: ctx.now, open: ctx.state.open, added: false }; ctx.state.open = ctx.now; },
    wake(ctx) { const open = openOf(ctx); if (!open) return;
      const ms = ctx.now - open, keep = ms >= MIN_SLEEP && ms <= MAX_SLEEP;
      ctx.state.undo = { at: ctx.now, open, added: keep };
      if (keep) ctx.state.log = [...ctx.state.log, { bed: open, wake: ctx.now }].slice(-60);
      ctx.state.open = null; },
    // Undo takes back the last tap: a bedtime goes back to what was before it, a wake-up takes its night off the log and you are asleep again.
    undo(ctx) { const u = ctx.state.undo; if (!u) return; if (u.added) ctx.state.log = ctx.state.log.slice(0, -1); ctx.state.open = u.open; ctx.state.undo = null; },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, root = { ...S.root, align: "leading", design: "rounded" };
    if (f === "small") return VStack({ ...root, spacing: 0 }, hero(ctx, 28, false), Spacer({ minLength: 8 }), buttons(ctx, false));
    if (f === "medium") return HStack({ ...root, spacing: 16 }, ring(ctx, 96), VStack({ align: "leading", spacing: 0, ...FULL }, hero(ctx, 28), Spacer({ minLength: 8 }), buttons(ctx)));
    const top = HStack({ spacing: 16, height: 96 }, ring(ctx, 96), hero(ctx));
    if (f === "extraWide") { const cw = (W - 72) / 2;
      return HStack({ ...root, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 16, width: cw, maxHeight: "infinity" }, top, bars(ctx, cw, 64), Spacer({ minLength: 0 }), buttons(ctx)), rows(ctx, cw, 8)); }
    if (f === "large") return VStack({ ...root, spacing: 16 }, top, bars(ctx, W - 40, H - 40 - 96 - 16 - 16 - 40 - 76), buttons(ctx));
    return VStack({ ...root, spacing: 16 }, top, bars(ctx, W - 40, 96), rows(ctx, W - 40, 5), Spacer({ minLength: 0 }), buttons(ctx));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const l = latest(ctx), open = openOf(ctx);
      return open ? VStack({ spacing: 0 }, Icon("moon-stars", { font: 20, style: "fill", label: "Asleep" }), Text("Asleep", { font: 13, lineLimit: 1, minScale: 0.6 }))
        : Gauge({ value: l ? Math.min(l.total / HOUR, SCALE) : 0, min: 0, max: SCALE, valueLabel: l ? (Math.round(l.total / HOUR * 10) / 10) + "h" : "–", label: "Sleep", style: "circularCapacity" }); },
    rectangular: ctx => { const l = latest(ctx), open = openOf(ctx), wk = week(ctx);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Sleep", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(open ? "Asleep since " + clock(ctx, open) : l ? hm(l.total) + " · " + labelOf(ctx).toLowerCase() : "No nights yet", { font: 15, lineLimit: 1, minScale: 0.6, privacy: true }),
        Text(wk.n ? "Week avg " + hm(wk.avg) : "No average yet", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6, privacy: true })); },
    inline: ctx => { const l = latest(ctx), open = openOf(ctx); return Text(open ? "Asleep since " + clock(ctx, open) : l ? "Slept " + hm(l.total) : "No sleep logged", { lineLimit: 1, minScale: 0.6, privacy: true }); },
  },
  control: ctx => (openOf(ctx) ? { title: "I'm up", value: "Asleep", icon: "sun", action: "wake" } : { title: "Going to bed", value: "Awake", icon: "bed", action: "bed" }),
};
