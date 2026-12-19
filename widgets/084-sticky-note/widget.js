// Sticky Note: one short note that you set by telling Claude in chat. It lives in data.json and stays on your phone.
// data.json: {"at": the time the note was set, "note": "Call the plumber about the sink"}. Up to 100 characters. An empty note shows the empty state.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Yellow sticky: the widget is the note. Pale yellow paper, dark brown ink, a folded corner at the bottom right.
const S = system({ ground: P("#FFE680", "#3A3200"), well: P("#F2D04B", "#4D4304"), ink: P("#3D3000", "#FFF3B0"), gray: P("#3D3000BF", "#FFF3B0B8"), accent: P("#7A5C00", "#F2CF4A"), muted: P("#3D3000B8", "#FFF3B09E") });
const { t, second, round } = S;

const noteOf = ctx => ctx.state.note || "";
// The note's size follows its length: a few words stand large, a longer note steps down.
const sizeFor = (text, family) => { const n = text.length;
  if (family === "small") return n <= 14 ? 20 : n <= 50 ? 17 : n <= 70 ? 15 : 13;
  if (family === "medium") return n <= 30 ? 28 : 20;
  if (family === "extraLarge") return 48;
  return 34; };
const setLine = ctx => { const d = dayOf(ctx.state.at, ctx.timeZone); if (isNaN(d)) return "Note"; const n = dayOf(ctx.now, ctx.timeZone) - d;
  return n <= 0 ? "Set today" : n === 1 ? "Set yesterday" : "Set " + sayDay(d, ctx.locale, { month: "short", day: "numeric" }); };

// The folded corner: one small triangle in a deeper yellow, laid at the widget's own corner.
const corner = (W, H, size) => ZStack({ align: "topLeading", width: W, height: H, frameAlign: "topLeading" },
  Path({ d: [["M", 0, 1], ["L", 1, 0], ["L", 1, 1], ["Z"]], fill: S.well, width: size, height: size, offset: { x: W - size, y: H - size } }));
const empty = (ctx, small) => VStack({ align: "leading", spacing: 8, ...FULL, frameAlign: "topLeading" },
  Icon("note", { font: small ? 34 : 48, style: "duotone", color: S.ink, fill: S.well, label: "Empty note" }), Spacer({ minLength: 0 }),
  t("No note yet", small ? 20 : 28, "bold", LEFT));

widget = {
  layout: 2,
  initialState: { note: "", at: null },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null), note = typeof d?.note === "string" ? d.note.replace(/\s+/g, " ").trim().slice(0, 100) : "";
    ctx.state.note = note; ctx.state.at = note && (typeof d?.at === "string" || typeof d?.at === "number") ? d.at : null;
  },
  timeline(ctx) { return midnights(ctx.now); },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, note = noteOf(ctx), small = f === "small";
    const words = (font, o) => t(note, font, "semibold", { lineLimit: 12, minScale: 0.6, privacy: true, accentable: true, ...LEFT, maxHeight: "infinity", frameAlign: "topLeading", ...o });
    const text = note ? words(sizeFor(note, f)) : empty(ctx, small || f === "medium");
    if (small) return ZStack({ ...S.root, padding: 0, fullBleed: true, align: "topLeading" }, corner(W, H, 28),
      VStack({ align: "leading", spacing: 8, ...FULL, padding: 20 }, VStack({ ...FULL, frameAlign: "topLeading" }, text), note && note.length <= 60 ? second(setLine(ctx), 13, { color: S.muted, height: 18, ...LEFT }) : null));
    // Medium and up: a pin and the day it was set on the top line, refresh at its end, the note under it.
    const head = HStack({ spacing: 8, height: 32 }, Icon("push-pin", { font: 17, style: "fill", color: S.accent, label: "Pinned" }), second(note ? setLine(ctx) : "Sticky note", 15, LEFT),
      round("arrow-clockwise", "Refresh", "refresh", {}, { offset: { x: 6 } }));
    const column = (w, o) => VStack({ align: "leading", spacing: 8, width: w, maxHeight: "infinity", ...o }, head, VStack({ ...FULL, frameAlign: "topLeading" }, text));
    if (f === "extraWide") return ZStack({ ...S.root, padding: 0, fullBleed: true, align: "topLeading" }, corner(W, H, 36),
      VStack({ align: "leading", spacing: 8, ...FULL, padding: { horizontal: 20, top: 14, bottom: 20 } }, head,
        HStack({ spacing: 32, ...FULL, align: "top" }, VStack({ width: (W - 72) / 2, maxHeight: "infinity", frameAlign: "topLeading" }, text),
          VStack({ align: "leading", spacing: 8, ...FULL }, Icon("note", { font: 48, style: "duotone", color: S.ink, fill: S.well, label: "Sticky note" }), Spacer(),
            t(note ? note.length + " of 100 characters" : "Up to 100 characters", 15, "semibold"), second("Kept on this phone, sent nowhere", 15)))));
    return ZStack({ ...S.root, padding: 0, fullBleed: true, align: "topLeading" }, corner(W, H, 36),
      VStack({ ...FULL, padding: { horizontal: 20, top: 14, bottom: 20 } }, column(W - 40)));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("note", { font: 20, style: "fill", label: noteOf(ctx) ? "Note set" : "No note" }), Text(noteOf(ctx) ? "Note" : "None", { font: 13, lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const n = noteOf(ctx);
      return n && n.length <= 60 ? Text(n, { font: 15, weight: "semibold", lineLimit: 3, minScale: 0.6, privacy: true, maxWidth: "infinity", frameAlign: "leading" })
        : VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Sticky note", { font: 15, weight: "semibold", lineLimit: 1 }), Text(n ? setLine(ctx) : "No note yet", { font: 15, lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => Text(!noteOf(ctx) ? "No note yet" : noteOf(ctx).length <= 24 ? noteOf(ctx) : "Note · " + setLine(ctx).replace("Set ", ""), { lineLimit: 1, privacy: true }),
  },
};
