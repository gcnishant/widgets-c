// Whose Turn: a chore rotation that lives only on this iPhone. Nothing is sent anywhere.
// SET UP HERE. Tell Claude your household and it fills these in:
// PEOPLE: who takes turns, in the order a turn passes (placeholder names).
// CHORES: each chore passes through PEOPLE on its own; chore 1 starts with person 1, chore 2 with person 2, and so on.
const PEOPLE = ["Alex", "Sam", "Jo"];
const CHORES = ["Dishes", "Trash", "Laundry"];
const TALLY_DAYS = 30; // the largest sizes count who did how many chores in this many days

// Dates, from the skill's tested functions.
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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const { t, second, main, round, ink, gray, accent, muted, root: base } = system({ ground: { light: "#FFC79B", dark: "#3C1E01" }, well: { light: "#FFB06E", dark: "#512A01" }, ink: { light: "#321800", dark: "#FEEFE3" }, gray: { light: "#321800BF", dark: "#FEEFE3B8" }, accent: { light: "#6B3900", dark: "#FFB578" }, muted: { light: "#321800B8", dark: "#FEEFE39E" } });
// The motif: a letter magnet for each person, in their own color, with their initial.
const MAGNETS = [{ light: "#6B3900", dark: "#FFB578" }, { light: "#0F5E5A", dark: "#86DCD2" }, { light: "#4B2C83", dark: "#C9B8F6" }, { light: "#8E1F2F", dark: "#FF9DA8" }];
const ON_MAGNET = { light: "#FFFFFF", dark: "#2A1500" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };

const N = Math.max(PEOPLE.length, 1), mod = (a, n) => ((a % n) + n) % n;
const who = p => String(PEOPLE[mod(p, N)] ?? "Someone");
const initial = p => (Array.from(who(p).trim())[0] ?? "?").toUpperCase();
const turnOf = (s, c) => mod(s.turns?.[c] ?? CHORES.indexOf(c), N);
const ago = n => (n <= 0 ? "today" : n === 1 ? "yesterday" : n + " days ago");
// The chore that waits longest: never done first (in the order of CHORES), then the one done longest ago.
const byWait = s => CHORES.map((c, i) => ({ c, i, at: s.last?.[c]?.t ?? -Infinity })).sort((a, b) => a.at - b.at || a.i - b.i).map(o => o.c);
const magnet = (p, size, font) => Text(initial(p), { font, weight: "bold", color: ON_MAGNET, width: size, height: size, background: MAGNETS[mod(p, N) % MAGNETS.length], cornerRadius: Math.round(size * 0.28), privacy: true });

widget = {
  layout: 2,
  initialState: { turns: {}, last: {}, log: [] },   // turns: chore -> index in PEOPLE; last: chore -> {p: who, d: day, t: ms}; log: each pass, newest last, for undo and the tally
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    done(ctx, a) {
      const s = ctx.state, c = a?.chore; if (!CHORES.includes(c)) return;
      const p = turnOf(s, c), d = dayOf(ctx.now, ctx.timeZone);
      s.log = [...(s.log ?? []), { c, p, d, w: s.last?.[c] ?? null }].slice(-150);
      s.last = { ...s.last, [c]: { p, d, t: ctx.now } };
      s.turns = { ...s.turns, [c]: mod(p + 1, N) };
    },
    undo(ctx) {
      const s = ctx.state, e = s.log?.at(-1); if (!e) return;
      s.log = s.log.slice(0, -1);
      s.turns = { ...s.turns, [e.c]: e.p };
      const last = { ...s.last }; if (e.w) last[e.c] = e.w; else delete last[e.c]; s.last = last;
    },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), log = s.log ?? [];
    const root = { ...base, align: "leading", spacing: 0 };
    if (!CHORES.length) return VStack({ ...root, align: "center", spacing: 8 }, Spacer(), Icon("broom", { font: 44, style: "duotone", color: ink, fill: accent }), second("No chores set", 15), Spacer());
    const first = byWait(s)[0], p0 = turnOf(s, first);
    const undo = round("arrow-bend-up-left", "Undo last turn", "undo", undefined, { hidden: !log.length });
    const lastLine = c => { const l = s.last?.[c];
      return l ? HStack({ spacing: 4 }, Icon("check", { font: 15, weight: "semibold", color: gray, label: "Last done by" }), second(who(l.p), 15, { privacy: true }), second("· " + ago(today - l.d), 15)) : second("Not done yet", 15); };
    const doneMark = (h, font) => t("Done", font, "semibold", { height: h, padding: { horizontal: 12 }, clip: "capsule", border: { color: { color: ink, opacity: 0.3 }, width: 1 } });
    const row = (h, two) => c => { const p = turnOf(s, c), l = s.last?.[c], fs = two ? 15 : 13;
      return Button({ action: "done", args: { chore: c } }, HStack({ spacing: 10, height: h, maxWidth: "infinity" },
        magnet(p, two ? 36 : 26, fs),
        VStack({ align: "leading", spacing: 4, ...LEFT },
          HStack({ spacing: 6 }, t(c, fs, "semibold"), t("·", fs, "regular", { color: muted }), t(who(p), fs, "regular", { privacy: true })),
          two ? lastLine(c) : null),
        two ? null : t(l ? ago(today - l.d) : "not yet", 13, "regular", { color: muted, fixedSize: true }),
        doneMark(two ? 32 : 26, fs))); };
    const list = (h, two) => List({ id: "chores", spacing: 0 },
      Header({ height: 32 }, t("Whose turn", 15, "semibold", { minScale: 0.8, ...LEFT }), undo),
      CHORES.map(row(h, two)));
    const hero = HStack({ spacing: 12, height: 56 }, magnet(p0, 56, 28),
      VStack({ align: "leading", spacing: 2, ...LEFT }, second("Up next: " + first, 15), t(who(p0), 28, "bold", { privacy: true, accentable: true, minScale: 0.8 })));
    const order = HStack({ spacing: 6 }, second("Order", 15), t(PEOPLE.join(" → "), 15, "regular", { privacy: true }));
    const tally = w => { const counts = PEOPLE.map((_, p) => log.filter(e => e.p === p && today - e.d < TALLY_DAYS).length), top = Math.max(1, ...counts), bw = w - 156;
      return VStack({ align: "leading", spacing: 0 }, second("Done in the last " + TALLY_DAYS + " days", 13, { height: 20 }),
        PEOPLE.slice(0, 6).map((_, p) => HStack({ spacing: 8, height: 32 }, magnet(p, 24, 13), t(who(p), 13, "regular", { privacy: true, width: 72, frameAlign: "leading" }),
          ZStack({ align: "leading", width: bw, height: 8 }, Capsule({ fill: { color: ink, opacity: 0.15 } }), Capsule({ fill: counts[p] ? accent : { color: ink, opacity: 0.3 }, width: Math.max(8, counts[p] / top * bw) })),
          t(String(counts[p]), 13, "semibold", { width: 32, frameAlign: "trailing", monospacedDigit: true, contentTransition: "numericText" })))); };

    if (f === "small") return VStack(root,
      second(first, 15),
      HStack({ spacing: 10, margin: { top: 6 } }, magnet(p0, 36, 20), t(who(p0), 20, "bold", { privacy: true, accentable: true, ...LEFT })),
      Spacer({ minLength: 0 }),
      HStack({ spacing: 4 }, t("Then", 13, "regular", { color: muted }), t(who(p0 + 1), 13, "regular", { color: muted, privacy: true })),
      Spacer({ minLength: 8 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, main("Done", "done", { chore: first }, { height: 36, padding: { horizontal: 12 }, maxWidth: "infinity" }), undo));
    if (f === "medium") return VStack(root, VStack({ ...FULL, margin: { vertical: -4 } }, list(Math.floor((H - 64) / 3), false)));
    if (f === "extraWide") { const colW = Math.floor((W - 72) / 2);
      return HStack({ ...root, align: "top", spacing: 32 },
        VStack({ align: "leading", spacing: 0, width: colW, maxHeight: "infinity", frameAlign: "top" }, hero, VStack({ height: 8 }), order, Spacer({ minLength: 16 }), tally(colW)),
        VStack({ width: colW, maxHeight: "infinity", margin: { vertical: -4 } }, list(56, true))); }
    const xl = f === "extraLarge";
    return VStack(root, hero, VStack({ height: 8 }), order, VStack({ height: 16 }), xl ? tally(W - 40) : null, xl ? VStack({ height: 16 }) : null,
      VStack({ ...FULL, margin: { bottom: -4 } }, list(56, true)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const c = byWait(ctx.state)[0];
      return VStack({ spacing: 1 }, Icon("broom", { font: 17, label: c ?? "Chores" }), Text(c ? who(turnOf(ctx.state, c)) : "None", { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6, privacy: true })); },
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      CHORES.length ? byWait(ctx.state).slice(0, 3).map((c, k) => HStack({ spacing: 4 }, Text(c, { font: 15, weight: k ? "regular" : "semibold", lineLimit: 1 }), Text(who(turnOf(ctx.state, c)), { font: 15, color: "secondary", lineLimit: 1, privacy: true })))
        : Text("No chores set", { font: 15, weight: "semibold" })),
    inline: ctx => { const c = byWait(ctx.state)[0]; return Text(c ? c + ": " + who(turnOf(ctx.state, c)) : "No chores set", { lineLimit: 1, minScale: 0.6, privacy: true }); },
  },
};
