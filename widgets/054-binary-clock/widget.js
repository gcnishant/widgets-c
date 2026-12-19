// Binary Clock: the time as lit lamps, one column per digit (binary-coded decimal: hours tens, hours ones, minutes tens, minutes ones).
// Each lamp is worth 8, 4, 2 or 1 from the top; add the lit ones in a column to read its digit. Show puts the time in numbers too.
// Everything is worked out on the phone from its own clock. A picture for each of the next 60 minutes is made ahead.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.25 }, width: 1 }, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GREEN = "#3DDC84";
const { t, second, quiet, ink, muted, root } = system({ ground: "#0B1410", well: "#1E3A2B", ink: "#E8F5EE", gray: "#E8F5EEC2", accent: GREEN, muted: "#E8F5EE9E" });
const OFF = { color: "#E8F5EE", opacity: 0.16 };

// the hour and minute on the phone's clock, in its zone, as 12 or 24 hours
const clockOf = ctx => { const p = {}; for (const { type, value } of new Intl.DateTimeFormat("en-US", { timeZone: ctx.timeZone, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(ctx.now))) p[type] = +value;
  const h24 = p.hour % 24, twelve = ctx.units?.hours === 12, h = twelve ? (h24 % 12 || 12) : h24;
  return { h, m: p.minute, pm: h24 >= 12, twelve }; };
const digitsOf = c => [Math.floor(c.h / 10), c.h % 10, Math.floor(c.m / 10), c.m % 10];
const BITS = [2, 4, 3, 4];            // lamps in each column: hours tens needs 2, minutes tens 3
const sayTime = c => c.h + ":" + String(c.m).padStart(2, "0") + (c.twelve ? (c.pm ? " PM" : " AM") : "");

// the motif: 4 columns of round lamps, lit ones green, as 1 Dots node. Rows are 8, 4, 2, 1 from the top; a blank column parts hours from minutes.
function lamps(ctx, h) {
  const ds = digitsOf(clockOf(ctx)), cols = [0, 1, null, 2, 3], data = [];
  for (const i of cols) for (const v of [8, 4, 2, 1]) data.push(i === null || v >= 2 ** BITS[i] ? null : (ds[i] & v ? 1 : 0));
  return Dots({ data, rows: 4, gap: 0.3, shape: "circle", color: GREEN, empty: OFF, width: h * (5 + 4 * 0.3) / (4 + 3 * 0.3), height: h, label: "Binary time " + sayTime(clockOf(ctx)), accentable: true });
}
const eye = ctx => Button({ action: "hint" }, Icon(ctx.state.hint ? "eye-slash" : "eye", { label: ctx.state.hint ? "Hide the time" : "Show the time", font: 17, color: ink, width: 32, height: 32, frameAlign: "trailing" }));
const timeText = (ctx, font) => t(ctx.state.hint ? sayTime(clockOf(ctx)) : "Hidden", font, "bold", { color: ctx.state.hint ? ink : muted, minScale: 0.7 });
const show = ctx => quiet(ctx.state.hint ? "Hide" : "Show", "hint", null, { icon: ctx.state.hint ? "eye-slash" : "eye", width: 96 });
// the key to read the lamps; with the time shown, the same time in plain binary too
const legend = (ctx, more) => { const c = clockOf(ctx); return second("Lamps from the top: 8, 4, 2, 1" + (more && ctx.state.hint ? ". In plain binary " + c.h.toString(2) + " : " + c.m.toString(2) : ""), 15, { ...LEFT, lineLimit: more ? 2 : 1 }); };

// the same time in plain binary (not digit by digit), for extra large
const plainRow = ctx => { const c = clockOf(ctx); return second("Plain binary: hours " + c.h.toString(2) + ", minutes " + c.m.toString(2), 15, { ...LEFT, minScale: 0.8 }); };

widget = {
  layout: 2,
  initialState: { hint: false },
  refreshMinutes: 15,
  timeline(ctx) { const start = Math.floor(ctx.now / 60000) * 60000; return Array.from({ length: 60 }, (_, i) => ({ at: start + (i + 1) * 60000, state: {} })); },
  actions: { hint(ctx) { ctx.state.hint = !ctx.state.hint; } },
  render(ctx) {
    const f = ctx.family, col = { ...root, align: "leading", spacing: 0 }, c = clockOf(ctx);
    if (f === "small") return VStack(col, HStack({ spacing: 8, ...LEFT }, ctx.state.hint ? t(sayTime(c), 15, "semibold", LEFT) : second("Binary time", 15, LEFT), eye(ctx)),
      Spacer({ minLength: 6 }), HStack(lamps(ctx, 80), { maxWidth: "infinity" }));
    if (f === "medium") return HStack({ ...root, spacing: 20 }, lamps(ctx, 122),
      VStack({ align: "leading", spacing: 0, ...FULL }, second("Binary time"), timeText(ctx, 28), Spacer({ minLength: 8 }), show(ctx)));
    const top = HStack({ spacing: 8, ...LEFT }, VStack({ align: "leading", spacing: 2, maxWidth: "infinity" }, second("Binary time"), timeText(ctx, 34)), show(ctx));
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 16, ...FULL, frameAlign: "topLeading" }, top, legend(ctx, true)),
      VStack({ spacing: 0, ...FULL }, lamps(ctx, 318)));
    const big = f === "extraLarge";
    if (!big) return VStack({ ...col, spacing: 16 }, top, lamps(ctx, 196), legend(ctx, false));
    return VStack({ ...col, spacing: 72 }, top, lamps(ctx, 236), VStack({ align: "leading", spacing: 8, ...LEFT }, legend(ctx, false), plainRow(ctx)));
  },
  extraWide: ctx => widget.render(ctx),
};
