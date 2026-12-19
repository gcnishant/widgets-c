// Morse Practice: one Morse character a day, A to Z then 0 to 9, with its dots and dashes drawn as a paper tape. Hide the code to test yourself; Another shows the next character for the rest of the day.
// International Morse code (ITU-R M.1677): a dash is three dots long.
const CODES = [["A", ".-"], ["B", "-..."], ["C", "-.-."], ["D", "-.."], ["E", "."], ["F", "..-."], ["G", "--."], ["H", "...."], ["I", ".."], ["J", ".---"], ["K", "-.-"], ["L", ".-.."], ["M", "--"],
  ["N", "-."], ["O", "---"], ["P", ".--."], ["Q", "--.-"], ["R", ".-."], ["S", "..."], ["T", "-"], ["U", "..-"], ["V", "...-"], ["W", ".--"], ["X", "-..-"], ["Y", "-.--"], ["Z", "--.."],
  ["1", ".----"], ["2", "..---"], ["3", "...--"], ["4", "....-"], ["5", "....."], ["6", "-...."], ["7", "--..."], ["8", "---.."], ["9", "----."], ["0", "-----"]];

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Paper tape on navy: the code punched as amber dots and dashes on a lighter strip.
const AMBER = "#FFB020", STRIP = { light: "#1F3352", dark: "#192A44" };
const { t, second, main, round, box, root } = system({ ground: { light: "#0E1A2B", dark: "#0A1220" }, well: STRIP, ink: "#FFFFFF", gray: "#FFFFFFB8", accent: AMBER, muted: "#FFFFFF8C" });

const N = CODES.length;
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const skipOf = ctx => (ctx.state.day === today(ctx) ? ctx.state.skip ?? 0 : 0);
const at = k => ((k % N) + N) % N;
const now = ctx => at(today(ctx) + skipOf(ctx));
const shown = ctx => !ctx.state.hide;
const glyphs = code => [...code].map(c => (c === "." ? "·" : "−")).join(" ");
const tight = code => [...code].map(c => (c === "." ? "·" : "−")).join("");
const words = code => [...code].map(c => (c === "." ? "dot" : "dash")).join(" ");
// The tape: a strip with each dot a circle and each dash a capsule three dots long, one dot of space between.
const tape = (ctx, code, w, h, o = {}) => { const units = [...code].reduce((a, c) => a + (c === "." ? 1 : 3), 0) + code.length - 1, d = Math.floor(Math.min(h * 0.42, (w - h - 8) / units)), on = shown(ctx);
  return ZStack({ width: w, height: h, label: on ? "Code: " + words(code) : "Code hidden", ...o }, Capsule({ fill: STRIP, width: w, height: h }),
    on ? HStack({ spacing: d }, [...code].map(c => Capsule({ fill: AMBER, width: c === "." ? d : 3 * d, height: d, accentable: true })))
      : t("Code hidden", h >= 28 ? 15 : 13, "regular", { color: "#FFFFFFB8" })); };
const eye = ctx => round(shown(ctx) ? "eye-slash" : "eye", shown(ctx) ? "Hide code" : "Show code", "toggle", {});
const next = round("arrow-right", "Another character", "another", {}, { color: AMBER });
const earlier = (ctx, h, n) => { const d0 = today(ctx);
  return List({ id: "earlier", spacing: 0 }, Header({ height: 32 }, t("Earlier this week", 17, "semibold", { minScale: 0.8, ...LEFT })),
    Array.from({ length: n }, (_, k) => { const [c, code] = CODES[at(d0 - 1 - k)];
      return HStack({ spacing: 12, height: h, maxWidth: "infinity" }, t(c, 15, "semibold", { width: 20, textAlign: "leading", frameAlign: "leading" }), tape(ctx, code, 150, 22), Spacer({ minLength: 0 })); })); };
// The whole alphabet and digits, to look up: today's in amber.
const chart = (ctx, w, cols = 4) => { const i = now(ctx), cw = (w - 24) / cols, rows = Math.ceil(N / cols);
  return box({ width: w, spacing: 4, cornerRadius: "concentric" }, HStack({ maxWidth: "infinity", padding: { bottom: 4 } }, t("All 36", 15, "semibold"), Spacer(), second("A to Z, 0 to 9", 15)),
    Array.from({ length: rows }, (_, r) => HStack({ spacing: 0 }, CODES.slice(r * cols, r * cols + cols).map(([c, code], k) => { const me = r * cols + k === i;
      return t(c + (cols > 4 ? " " : "  ") + (shown(ctx) || !me ? tight(code) : "?"), 13, me ? "bold" : "regular", { width: cw, color: me ? AMBER : "#FFFFFFD0", monospacedDigit: true, frameAlign: "leading" }); })))); };

widget = {
  layout: 2,
  initialState: { day: null, skip: 0, hide: false },
  refreshMinutes: 720,
  actions: {
    another(ctx) { const d = today(ctx); ctx.state.skip = (ctx.state.day === d ? ctx.state.skip ?? 0 : 0) + 1; ctx.state.day = d; },
    today(ctx) { ctx.state.skip = 0; ctx.state.day = today(ctx); },
    toggle(ctx) { ctx.state.hide = !ctx.state.hide; },
  },
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["today"], medium: ["today"] },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, i = now(ctx), [c, code] = CODES[i];
    const COL = { ...root, design: "rounded", align: "leading", spacing: 0 };
    const back = round("arrow-counter-clockwise", "Back to today's character", "today", {}, { hidden: skipOf(ctx) === 0 });
    const say = second(shown(ctx) ? words(code) : "Say it, then show the code", 15, LEFT);
    if (f === "small") return VStack(COL, HStack({ spacing: 0, align: "top" }, VStack({ align: "leading", spacing: 0 }, second("Morse", 13), t(c, 48, "bold", { accentable: true })), Spacer({ minLength: 0 }),
      VStack({ spacing: 6, margin: { trailing: -4, top: -4 } }, eye(ctx), next)), Spacer({ minLength: 6 }), tape(ctx, code, 114, 28));
    if (f === "medium") return VStack(COL, HStack({ spacing: 4, margin: { trailing: -4, top: -4 } }, second("Morse code · " + (i + 1) + " of " + N, 15, LEFT), eye(ctx), next),
      HStack({ spacing: 16 }, t(c, 48, "bold", { width: 52, accentable: true }), tape(ctx, code, W - 40 - 68, 32)), Spacer({ minLength: 2 }), say);
    const top = w => VStack({ align: "leading", spacing: 8, width: w },
      HStack({ spacing: 4, maxWidth: "infinity", margin: { trailing: -4 } }, second("Morse code", 15, LEFT), eye(ctx), back, main("Another", "another", {}, { height: 36 })),
      HStack({ spacing: 16 }, t(c, 48, "bold", { width: 52, accentable: true }), tape(ctx, code, w - 68, 36)), say);
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...COL, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, top(col), Spacer({ minLength: 12 }), earlier(ctx, 31, 8)),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, chart(ctx, col), Spacer({ minLength: 0 }))); }
    if (f === "large") return VStack(COL, top(W - 40), Spacer({ minLength: 12, maxHeight: 12 }), earlier(ctx, 31, 8));
    return VStack(COL, top(W - 40), Spacer({ minLength: 16, maxHeight: 16 }), chart(ctx, W - 40), Spacer({ minLength: 12, maxHeight: 12 }), earlier(ctx, 31, 8));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const [c, code] = CODES[now(ctx)]; return VStack({ spacing: 0 }, Text(c, { font: 20, weight: "bold", lineLimit: 1 }), Text(shown(ctx) ? tight(code) : "?", { font: 13, lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const [c, code] = CODES[now(ctx)]; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Morse: " + c, { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(shown(ctx) ? glyphs(code) : "Code hidden", { font: 15, lineLimit: 1, minScale: 0.6 }), Text(shown(ctx) ? words(code) : "Say it first", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const [c, code] = CODES[now(ctx)]; return Text("Morse " + c + (shown(ctx) ? "  " + glyphs(code) : ""), { lineLimit: 1, minScale: 0.6 }); },
  },
};
