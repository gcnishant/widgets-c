// Color of the Day: one color a day from a built-in list, with its name, hex, RGB and a palette worked out from it.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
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
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// The colors, one a day by day of the year, cycling. Plain descriptive names.
const LIST = ("Brick Red:A23B2A;Tomato Red:E5462F;Cherry Red:B5122B;Deep Maroon:6B0F1A;Coral:F27A62;Salmon Pink:F4A08A;Dusty Rose:C98B8B;Blush Pink:F3C5C0;Rose Pink:E8708E;Raspberry:C2185B;" +
  "Hot Pink:F0509A;Plum Wine:7A2048;Bubblegum Pink:F7A8C8;Watermelon:F25F6A;Burnt Orange:C4561B;Tangerine:F28C28;Pumpkin:E07020;Apricot:F6B37F;Peach:FBC9A4;Terracotta:C0643F;" +
  "Rust:9C4221;Copper:B4693E;Amber:F0A202;Marigold:F4B43A;Chocolate Brown:5A3825;Coffee Bean:3E2A20;Caramel:B9783F;Sand:D8C19A;Camel:B88A5A;Walnut:6E4B32;" +
  "Cinnamon:9A5B32;Tan:CBA77F;Mocha:7D5A4A;Khaki:BDB07F;Lemon Yellow:F7E03C;Sunflower:F5C518;Mustard:C9A227;Butter Yellow:F8E6A0;Honey:E3A740;Canary Yellow:FFEF5E;" +
  "Ochre:C88A1E;Straw:E4D49A;Pale Gold:D9C27A;Lime Green:9BD04A;Chartreuse:C2D82F;Olive Green:6E7A2B;Moss Green:7A8A45;Sage Green:9CAF88;Mint Green:A8E6C4;Spring Green:4CC97A;" +
  "Emerald:13915F;Forest Green:22553A;Kelly Green:3A9A3A;Pine Green:1E5E4B;Jade:3AA785;Pistachio:B6D39A;Fern Green:4F7942;Seafoam:8ED1B8;Hunter Green:2F4F2F;Pea Green:8FB040;" +
  "Deep Teal:0D5C63;Teal:168C8C;Turquoise:2EC4C4;Aqua:6FDDE0;Lagoon Blue:1BA3B8;Pale Aqua:BDEBEA;Peacock Blue:0E6F84;Spruce:2C5F5A;Duck Egg Blue:C4E3DF;Cyan:22B8E0;" +
  "Sky Blue:7EC8F0;Baby Blue:B8DDF5;Cornflower Blue:6A8FE0;Royal Blue:3355DD;Navy Blue:1C2A5A;Cobalt Blue:0F47AF;Denim Blue:3F5F8F;Steel Blue:4A7BA6;Powder Blue:A9C6E0;Midnight Blue:14213D;" +
  "Sapphire:1B4A9C;Ocean Blue:1F6FB2;Slate Blue:5A6C99;Periwinkle:8C9EEB;Ice Blue:DCEEFA;Lavender:B9A6E3;Lilac:C8A8D8;Violet:7B4FD0;Grape Purple:5B2A86;Amethyst:9461C0;" +
  "Eggplant:3F1F45;Orchid:C76BC8;Mauve:B08AA6;Indigo:3B2A8F;Heather:A493B5;Royal Purple:6A2C9A;Wisteria:9F8BD8;Magenta:CC2E8F;Fuchsia:D63AAF;Mulberry:8A2D5B;" +
  "Charcoal:36393F;Graphite:4B4F55;Stone Gray:8C8A84;Silver Gray:BFC1C4;Warm Gray:9E968C;Cloud White:ECEEF1;Ivory:F7F2E2;Bone:E3DAC9;Pewter:8A9097;Ink Black:15171C;" +
  "Taupe:8B7D72;Oyster:D8D2C8;Blue Gray:7A8794;Ash Gray:B2B5B0;Sea Green:2E8B57;Cranberry:9B1B30;Persimmon:EC5B24;Seaweed Green:3E6B48;Flamingo Pink:F28DA4;Glacier Blue:8FC1D4;" +
  "Poppy Red:E23D28;Bronze:A0712E;Mint Cream:E3F5EA;Rosewood:65000B;Cocoa:8B5E4A;Honeydew Green:D3EDB9;Electric Blue:2D7FF9;Burgundy:800032;Spearmint:5CC8A8;Peony Pink:E6A0C4;" +
  "Juniper:3D6B66;Desert Rose:C1716C;Lemongrass:C8C46A;Clay:B06C49;Cerulean:2E9CCA;Sunset Orange:F86F3D;Plum:8E4585;Seashell Pink:F6DCD3;Avocado:7C8B3A;Storm Blue:3B5266")
  .split(";").map(s => { const [name, hex] = s.split(":"); return { name, hex: "#" + hex }; });

// Color math. Channels are whole numbers 0 to 255; hue in degrees, saturation and lightness 0 to 1.
const rgbOf = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const hexOf = rgb => "#" + rgb.map(c => c.toString(16).padStart(2, "0")).join("").toUpperCase();
const hslOf = ([r, g, b]) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1)), h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};
const rgbOfHsl = ([h, s, l]) => {
  const c = (1 - Math.abs(2 * l - 1)) * s, hp = (((h % 360) + 360) % 360) / 60, x = c * (1 - Math.abs((hp % 2) - 1)), m = l - c / 2;
  const [r, g, b] = hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
  return [r, g, b].map(v => Math.min(255, Math.max(0, Math.round(Math.round((v + m) * 255 * 1e6) / 1e6))));   // snap float noise first, so an exact half rounds up
};
const turn = (rgb, deg) => { const [h, s, l] = hslOf(rgb); return rgbOfHsl([h + deg, s, l]); };
const mix = (rgb, to, pct) => rgb.map(c => c + Math.round((to - c) * pct / 100));   // whole-number percent, so halves round exactly
const palette = rgb => [["Complement", turn(rgb, 180)], ["Analogous −30°", turn(rgb, -30)], ["Analogous +30°", turn(rgb, 30)], ["Lighter", mix(rgb, 255, 35)], ["Darker", mix(rgb, 0, 35)]]
  .map(([role, c]) => ({ role, rgb: c, hex: hexOf(c) }));
// WCAG relative luminance and contrast. The ink is white, or a very dark tint of the color, whichever reads better; black if the tint falls short of 4.5 to 1.
const lum = rgb => { const [r, g, b] = rgb.map(c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const inkOf = rgb => {
  const white = [255, 255, 255], dark = mix(rgb, 0, 88), best = (a, b) => (contrast(rgb, a) >= contrast(rgb, b) ? a : b), pick = best(white, dark);
  return contrast(rgb, pick) >= 4.5 ? pick : best(white, [0, 0, 0]);   // black or white always reach 4.5 to 1
};
const colorOn = day => { const c = LIST[(dayOfYear(day) - 1) % LIST.length], rgb = rgbOf(c.hex); return { ...c, rgb, ink: hexOf(inkOf(rgb)), pal: palette(rgb) }; };

// Which day each family shows: an offset from today, kept only for the day it was set, so the view comes back to today at midnight.
const offOf = (ctx, today) => { const v = (ctx.state.view || {})[ctx.family]; return v && v.on === today ? v.off : 0; };
const setOff = (ctx, off) => { const today = dayOf(ctx.now, ctx.timeZone); ctx.state.view = { ...(ctx.state.view || {}), [ctx.family]: { off: Math.max(-3650, Math.min(3650, off)), on: today } }; };

const txt = (s, ink, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
const code = (c, ink, font) => txt(c.hex, ink, font, "semibold", { design: "monospaced" });
const rgbLine = c => "RGB " + c.rgb.join(", ");
const button = (ink, kids, action, args, o = {}) => Button({ action, args, hidden: o.hidden }, HStack({ spacing: 6, height: 32, minWidth: 32, padding: { horizontal: o.pad ?? 0 }, clip: "capsule", border: { color: { color: ink, opacity: 0.35 }, width: 1 } }, kids));
const controls = (ink, off) => HStack({ spacing: 8 },
  button(ink, Icon("caret-left", { font: 17, weight: "semibold", color: ink, label: "Previous day" }), "shift", { by: -1 }),
  button(ink, txt("Today", ink, 15, "semibold"), "today", undefined, { hidden: off === 0, pad: 12 }),
  button(ink, Icon("caret-right", { font: 17, weight: "semibold", color: ink, label: "Next day" }), "shift", { by: 1 }));
// The palette as bars of color, each with its hex (and role) in its own ink.
// The last bar at the bottom edge grows by the bottom margin, its words staying where the others' are.
const bar = (p, h, last, o = {}) => { const top = (h - 18) / 2, pi = hexOf(inkOf(p.rgb));
  return ZStack({ align: "top", height: last ? top + 18 + 20 : h, maxWidth: "infinity", ...o }, Rectangle({ fill: p.hex }),
    HStack({ spacing: 8, padding: { horizontal: 20, top }, maxWidth: "infinity" }, txt(p.role, pi, 15, "semibold", { maxWidth: "infinity", frameAlign: "leading" }), code(p, pi, 15))); };

widget = {
  layout: 2,
  initialState: { view: {} }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },   // the new color at midnight, with no code running then
  actions: {
    shift(ctx, args) { setOff(ctx, offOf(ctx, dayOf(ctx.now, ctx.timeZone)) + (args?.by ?? 0)); },
    today(ctx) { setOff(ctx, 0); },
    jump(ctx, args) { setOff(ctx, args?.off ?? 0); },
  },
  leftOut: { small: ["shift", "today", "jump"], medium: ["jump"], large: ["jump"] },
  render(ctx) {
    const f = ctx.family, today = dayOf(ctx.now, ctx.timeZone), off = offOf(ctx, today), day = today + off, c = colorOn(day), ink = c.ink, W = ctx.width, H = ctx.height;
    const when = off === 0 ? "Today's color" : sayDay(day, ctx.locale), base = { containerBackground: { linear: [c.hex, c.hex] }, tint: ink, color: ink, lineGap: 3, fullBleed: true, padding: 0, ...FULL };
    const name = (font, o) => txt(c.name, ink, font, "bold", { accentable: true, ...o });
    const head = VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, HStack({ spacing: 8, height: 32 }, txt(when, ink, 15, "semibold", { maxWidth: "infinity", frameAlign: "leading", padding: { leading: 4 } }), controls(ink, off)));
    const strip = h => HStack({ spacing: 0, height: h }, c.pal.map(p => Rectangle({ fill: p.hex, maxWidth: "infinity" })));   // the palette at a glance, with no words
    if (f === "small")
      return VStack({ ...base, spacing: 0, align: "leading" }, VStack({ align: "leading", spacing: 4, padding: { horizontal: 20, top: 20 }, ...FULL }, txt(when, ink, 13, "semibold"), Spacer({ minLength: 4 }),
        name(17, { lineLimit: 2, minScale: 0.7 }), code(c, ink, 15), Spacer({ minLength: 12 })), strip(24));
    if (f === "medium")
      return VStack({ ...base, spacing: 0, align: "leading" }, VStack({ align: "leading", spacing: 4, padding: { horizontal: 16, top: 16 }, ...FULL }, head, VStack({ align: "leading", spacing: 4, padding: { horizontal: 4 } }, name(28),
        HStack({ spacing: 12 }, code(c, ink, 15), txt(rgbLine(c), ink, 15)))), strip(28));
    const hero = (o = {}) => VStack({ align: "leading", spacing: 4, ...o }, head, VStack({ align: "leading", spacing: 6, padding: { horizontal: 4, top: 4 } }, name(c.name.length > 13 ? 28 : 34, { height: 42 }), code(c, ink, 17), txt(rgbLine(c), ink, 15)));
    const week = (w) => {   // the last seven days up to today, in fixed places: tap one to see it, the one shown has a thick ring
      const tw = (w - 6 * 8) / 7;
      return VStack({ align: "leading", spacing: 8, width: w }, txt("The last 7 days", ink, 15, "semibold", { padding: { horizontal: 4 } }),
        HStack({ spacing: 8 }, Array.from({ length: 7 }, (_, i) => { const d = today - 6 + i, k = colorOn(d), on = d === day;
          return Button({ action: "jump", args: { off: i - 6 } }, ZStack({ width: tw, height: 56, label: sayDay(d, ctx.locale, { weekday: "long" }) + ", " + k.name + (on ? ", showing" : "") },
            RoundedRectangle({ radius: 10, fill: k.hex, border: { color: { color: ink, opacity: on ? 1 : 0.3 }, width: on ? 3 : 1 } }),
            txt(sayDay(d, ctx.locale, { weekday: "narrow" }), k.ink, 15, on ? "bold" : "regular")));
        })));
    };
    if (f === "extraWide") {
      const cw = (W - 40 - 32) / 2;
      return HStack({ ...base, spacing: 32, align: "top", padding: { horizontal: 16, vertical: 16 } }, VStack({ align: "leading", spacing: 0, width: cw + 4, maxHeight: "infinity" }, hero(), Spacer({ minLength: 12 }), week(cw)),
        VStack({ spacing: 8, width: cw + 4, maxHeight: "infinity" }, c.pal.map(p => bar(p, (H - 32 - 4 * 8) / 5, false, { cornerRadius: 12, border: { color: { color: ink, opacity: 0.25 }, width: 1 } }))));
    }
    const bh = f === "large" ? 36 : 48;   // large and extraLarge: the hero, then the palette as bars from edge to edge at the bottom
    return VStack({ ...base, spacing: 0, align: "leading" }, VStack({ align: "leading", spacing: 0, padding: { horizontal: 16, top: 16 }, ...FULL }, hero(), Spacer({ minLength: 12 }),
      f === "extraLarge" ? week(W - 40) : null, f === "extraLarge" ? Spacer({ minLength: 16 }) : null),
      VStack({ spacing: 0 }, c.pal.map((p, i) => bar(p, bh, i === 4))));
  },
  extraWide: ctx => widget.render(ctx),
};
