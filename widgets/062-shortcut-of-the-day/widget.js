// Shortcut of the Day: one keyboard shortcut a day for a Mac, or for an iPad with a keyboard, shown as key caps with what it does.
// Another shows a different one; the next day starts again with that day's shortcut. Nothing is fetched.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, label ? t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }) : null);
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, design: "rounded", ...FULL } }; };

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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// [device, group, keys, what it does]. From Apple's own lists: "Mac keyboard shortcuts" (support.apple.com/102650)
// and "Learn iPad keyboard shortcuts" (support.apple.com/102393), checked December 2026. Wording is ours.
const SHORTCUTS = [
  ["Mac", "System", ["⌘", "Space"], "Spotlight search"],
  ["Mac", "Windows", ["⌘", "Tab"], "Switch to the last app"],
  ["Mac", "Windows", ["⌘", "`"], "Next window of this app"],
  ["Mac", "Screenshots", ["⇧", "⌘", "5"], "Screenshot and recording tools"],
  ["Mac", "Screenshots", ["⇧", "⌘", "3"], "Screenshot the whole screen"],
  ["Mac", "Screenshots", ["⇧", "⌘", "4"], "Screenshot an area you drag"],
  ["Mac", "System", ["⌃", "⌘", "Space"], "Emoji and symbols"],
  ["Mac", "Windows", ["⌃", "⌘", "F"], "Full screen on or off"],
  ["Mac", "System", ["⌥", "⌘", "Esc"], "Force quit a stuck app"],
  ["Mac", "Windows", ["⌘", "H"], "Hide the front app"],
  ["Mac", "Windows", ["⌥", "⌘", "H"], "Hide all other apps"],
  ["Mac", "Windows", ["⌘", "M"], "Minimize the window"],
  ["Mac", "Windows", ["⌥", "⌘", "W"], "Close all its windows"],
  ["Mac", "System", ["⌘", ","], "The app's settings"],
  ["Mac", "Text", ["⇧", "⌘", "Z"], "Redo"],
  ["Mac", "Text", ["⌘", "G"], "Find the next match"],
  ["Mac", "Text", ["⇧", "⌘", "G"], "Find the previous match"],
  ["Mac", "System", ["⌃", "⌘", "Q"], "Lock the screen"],
  ["Mac", "System", ["⇧", "⌘", "Q"], "Log out"],
  ["Mac", "System", ["fn", "Q"], "New Quick Note"],
  ["Mac", "System", ["fn", "E"], "Emoji and symbols"],
  ["Mac", "System", ["fn", "A"], "Show or hide the Dock"],
  ["Mac", "System", ["fn", "C"], "Control Center"],
  ["Mac", "System", ["fn", "N"], "Notification Center"],
  ["Mac", "System", ["fn", "D"], "Start or stop dictation"],
  ["Mac", "Windows", ["⌃", "↑"], "Mission Control"],
  ["Mac", "Windows", ["⌃", "↓"], "All windows of this app"],
  ["Mac", "Finder", ["⌘", "D"], "Duplicate the files"],
  ["Mac", "Finder", ["⌘", "I"], "Get Info on a file"],
  ["Mac", "Finder", ["⇧", "⌘", "D"], "Desktop folder"],
  ["Mac", "Finder", ["⌥", "⌘", "L"], "Downloads folder"],
  ["Mac", "Finder", ["⇧", "⌘", "O"], "Documents folder"],
  ["Mac", "Finder", ["⇧", "⌘", "H"], "Home folder"],
  ["Mac", "Finder", ["⇧", "⌘", "N"], "New folder"],
  ["Mac", "Finder", ["⇧", "⌘", "G"], "Go to a folder by path"],
  ["Mac", "Finder", ["⌘", "Delete"], "Move to the Trash"],
  ["Mac", "Finder", ["⇧", "⌘", "Delete"], "Empty the Trash"],
  ["Mac", "Finder", ["⌘", "↑"], "Up one folder"],
  ["Mac", "Finder", ["⌘", "↓"], "Open the selected item"],
  ["Mac", "Finder", ["Space"], "Quick Look preview"],
  ["Mac", "Finder", ["⇧", "⌘", "R"], "AirDrop window"],
  ["Mac", "Finder", ["⌥", "⌘", "D"], "Show or hide the Dock"],
  ["Mac", "Finder", ["⌘", "2"], "List view"],
  ["Mac", "Finder", ["⌘", "3"], "Column view"],
  ["Mac", "Finder", ["⌥", "⌘", "P"], "Show or hide the path bar"],
  ["Mac", "Finder", ["⌥", "⌘", "S"], "Show or hide the sidebar"],
  ["Mac", "Finder", ["⌘", "K"], "Connect to a server"],
  ["Mac", "Finder", ["⌥", "⌘", "V"], "Move copied files here"],
  ["Mac", "Finder", ["⌘", "["], "Back one folder"],
  ["Mac", "Text", ["⌥", "Delete"], "Delete the word before"],
  ["Mac", "Text", ["fn", "Delete"], "Delete forward"],
  ["Mac", "Text", ["⌘", "←"], "Start of the line"],
  ["Mac", "Text", ["⌘", "→"], "End of the line"],
  ["Mac", "Text", ["⌘", "↑"], "Top of the document"],
  ["Mac", "Text", ["⌘", "↓"], "End of the document"],
  ["Mac", "Text", ["⌥", "←"], "Back one word"],
  ["Mac", "Text", ["⌥", "→"], "Forward one word"],
  ["Mac", "Text", ["⇧", "⌘", "→"], "Select to the line's end"],
  ["Mac", "Text", ["⌥", "⇧", "→"], "Select to the word's end"],
  ["Mac", "Text", ["⌃", "A"], "Start of the paragraph"],
  ["Mac", "Text", ["⌃", "E"], "End of the paragraph"],
  ["Mac", "Text", ["⌃", "K"], "Cut to the paragraph's end"],
  ["Mac", "Text", ["⌃", "Y"], "Paste what Control-K cut"],
  ["Mac", "Text", ["⌃", "T"], "Swap two letters"],
  ["Mac", "Text", ["⌥", "⇧", "⌘", "V"], "Paste and match style"],
  ["Mac", "Text", ["⌃", "⌘", "D"], "Define the selected word"],
  ["Mac", "Text", ["⌘", ";"], "Find misspelled words"],
  ["Mac", "Text", ["⇧", "⌘", "?"], "Search the menus"],
  ["Mac", "Text", ["⌘", "K"], "Add a web link"],
  ["Mac", "Text", ["⇧", "⌘", "S"], "Save as or duplicate"],
  ["Mac", "Text", ["⌥", "⌘", "C"], "Copy the text style"],
  ["Mac", "Text", ["⌥", "⌘", "V"], "Paste the text style"],
  ["Mac", "Text", ["⌘", "="], "Make the text bigger"],
  ["Mac", "System", ["⌃", "Space"], "Previous input source"],
  ["Mac", "System", ["⌥", "⌘", "F5"], "Accessibility Shortcuts"],
  ["iPad", "System", ["Globe", "H"], "Home Screen"],
  ["iPad", "System", ["Globe", "A"], "Show or hide the Dock"],
  ["iPad", "System", ["Globe", "⇧", "A"], "Show or hide App Library"],
  ["iPad", "System", ["Globe", "C"], "Control Center"],
  ["iPad", "System", ["Globe", "M"], "Show the menu bar"],
  ["iPad", "System", ["⌘", "Space"], "Spotlight search"],
  ["iPad", "Windows", ["⌘", "Tab"], "Switch to the last app"],
  ["iPad", "Windows", ["Globe", "F"], "Full screen on or off"],
  ["iPad", "Screenshots", ["⇧", "⌘", "3"], "Take a screenshot"],
  ["iPad", "Screenshots", ["⇧", "⌘", "4"], "Screenshot, then Markup"],
  ["iPad", "Text", ["Globe", "E"], "Emoji keyboard"],
  ["iPad", "Text", ["Globe", "D"], "Start dictation"],
  ["iPad", "Windows", ["⌃", "Globe", "←"], "Window to the left half"],
];
const N = SHORTCUTS.length;
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const { t, second, main, quiet, well, ink, muted, accent, root } = system({ ground: P("#EDEFF3", "#161A22"), well: P("#FFFFFF", "#2A303C"), ink: P("#1D2433", "#E9ECF2"), gray: P("#1D2433BF", "#E9ECF2B8"), accent: P("#3B5BDB", "#8DA2FF"), muted: P("#1D2433A8", "#E9ECF299") });
const NAMES = { "⌘": "Command", "⇧": "Shift", "⌥": "Option", "⌃": "Control", "fn": "fn key", "↑": "Up arrow", "↓": "Down arrow", "←": "Left arrow", "→": "Right arrow", "`": "Grave accent", ",": "Comma", ";": "Semicolon", "?": "Question mark", "=": "Equals", "[": "Left bracket" };

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const indexOf = ctx => { const d = todayOf(ctx), k = (ctx.state.skip || {})[d] || 0; return (((d * 37 + k * 13) % N) + N) % N; };   // 37 and 13 share no factor with 88, so every shortcut gets a turn
const pick = ctx => SHORTCUTS[indexOf(ctx)];
const spoken = keys => keys.map(k => NAMES[k] || k).join(" ");

// the motif: the shortcut as a row of key caps, the modifiers in the accent
function caps(s, h, font) {
  return HStack({ spacing: Math.round(h / 6), label: s[0] + " shortcut: " + spoken(s[2]) }, s[2].map(k => { const wide = k.length > 2;
    return t(k, wide ? (font > 20 ? 20 : font > 15 ? 15 : 13) : font, "semibold", { color: ["⌘", "⇧", "⌥", "⌃", "fn", "Globe"].includes(k) ? accent : ink, height: h, padding: { horizontal: wide ? (h >= 40 ? 12 : 8) : 0 }, minWidth: h, background: well, cornerRadius: Math.round(h / 4), border: { color: { color: P("#1D2433", "#E9ECF2"), opacity: 0.12 }, width: 1 } }); }));
}
const another = (o = {}) => quiet("Another", "next", null, { icon: "shuffle", ...o });
const tag = s => second(s[0] + " · " + s[1], 15, LEFT);
// more of the same kind, for large and up
const more = (ctx, rows, w) => { const s = pick(ctx), same = SHORTCUTS.filter(x => x !== s && x[0] === s[0] && x[1] === s[1]), list = same.length >= rows ? same : [...same, ...SHORTCUTS.filter(x => x !== s && x[0] === s[0] && x[1] !== s[1])];
  const start = list.length ? indexOf(ctx) % list.length : 0, shown = Array.from({ length: Math.min(rows, list.length) }, (_, i) => list[(start + i) % list.length]);
  return VStack({ align: "leading", spacing: 0, ...LEFT }, t("More for " + (same.length >= rows ? (s[1] === "Text" ? "text" : s[1]) : "the " + s[0]), 17, "semibold", { height: 32, ...LEFT }),
    shown.map(x => HStack({ spacing: 8, height: 40, ...LEFT }, t(x[2].join(" "), 15, "semibold", { color: accent, width: 96, frameAlign: "leading", label: spoken(x[2]) }), second(x[3], 13, { lineLimit: 2, ...LEFT })))); };

widget = {
  layout: 2,
  initialState: { skip: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: { next(ctx) { const d = todayOf(ctx); ctx.state.skip = { [d]: (((ctx.state.skip || {})[d] || 0) + 1) % 1000 }; } },
  render(ctx) {
    const f = ctx.family, s = pick(ctx), col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(col, second(s[0] + " shortcut", 15, LEFT), Spacer({ minLength: 6, maxHeight: 8 }), caps(s, 26, 15), Spacer({ minLength: 8 }), t(s[3], 15, "semibold", { lineLimit: 4, minScale: 0.87, ...LEFT, frameAlign: "bottomLeading" }));
    if (f === "medium") return VStack(col, HStack({ spacing: 8, ...LEFT }, tag(s), VStack({ margin: { trailing: -4 } }, another())), Spacer({ minLength: 6 }), caps(s, 40, 20), Spacer({ minLength: 8 }), t(s[3], 17, "semibold", { lineLimit: 2, minScale: 0.9, ...LEFT }));
    const hero = [HStack({ spacing: 8, ...LEFT }, VStack({ align: "leading", spacing: 2, maxWidth: "infinity" }, second("Shortcut of the day"), t(s[0], 17, "semibold")), VStack({ margin: { trailing: -4 } }, another())),
      Spacer({ minLength: 12, maxHeight: 16 }), caps(s, 56, 28), Spacer({ minLength: 12, maxHeight: 16 }), t(s[3], 20, "bold", { lineLimit: 2, minScale: 0.9, ...LEFT }), second(s[1], 15, { padding: { top: 6 } })];
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 0, ...FULL }, hero, Spacer({ minLength: 0 })), VStack({ align: "leading", spacing: 0, ...FULL }, more(ctx, 7), Spacer({ minLength: 0 })));
    return VStack(col, hero, Spacer({ minLength: 16, maxHeight: 20 }), more(ctx, f === "extraLarge" ? 7 : 2), Spacer({ minLength: 0 }));
  },
  extraWide: ctx => widget.render(ctx),
  leftOut: { small: ["next"] },
};
