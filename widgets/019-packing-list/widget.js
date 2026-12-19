// Packing List: tick things off before a trip, then start a new list. A second tap on a row takes the tick back.
// Your list. Change these to your own.
const ITEMS = ["Phone charger", "Passport or ID", "Wallet and cards", "Keys", "Toothbrush", "Medicines", "Clothes", "Headphones", "Laptop", "Water bottle"];

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// Luggage tag in teal: the tag holds the count, rows have rings that fill when packed.
const GROUND = P("#E9F7F6", "#0B1918"), WELL = P("#C9ECE9", "#17302E"), INK = P("#0E3533", "#E2F4F2"), GRAY = P("#0E3533B3", "#E2F4F2B3"), MUTED = P("#0E35339E", "#E2F4F28C"), TEAL = P("#0B6B63", "#4FD1C5"), ON_TEAL = P("#FFFFFF", "#0B1918");
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const ROOT = { containerBackground: { linear: [GROUND, GROUND] }, tint: TEAL, color: INK, lineGap: 3, padding: 4, design: "rounded", ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

const got = ctx => ctx.state.got.filter(n => ITEMS.includes(n));
const open = ctx => ITEMS.filter(n => !got(ctx).includes(n));
const countWords = (ctx, short) => (open(ctx).length ? got(ctx).length + " of " + ITEMS.length : short ? "Done" : "All packed");

// The tag: a teal shape with a cut corner at the left, the count on it, and the share packed as a bar inside.
const tag = (ctx, w, h, font, stacked) => { const k = got(ctx).length, cut = Math.min(0.2, 22 / w), done = !open(ctx).length;
  return ZStack({ align: "leading", width: w, height: h, label: k + " of " + ITEMS.length + " packed" },
    Path({ d: [["M", cut, 0], ["L", 1, 0], ["L", 1, 1], ["L", cut, 1], ["L", 0, 0.5], ["Z"]], fill: TEAL, width: w, height: h, accentable: true }),
    VStack({ align: "leading", spacing: 4, padding: { leading: w * cut + 10, trailing: 12 }, maxWidth: "infinity" },
      stacked ? [t(done ? "All" : k, font, "bold", { color: ON_TEAL, contentTransition: "numericText", ...LEFT }), t(done ? "packed" : "of " + ITEMS.length + " packed", 15, "semibold", { color: ON_TEAL, lineLimit: 2, ...LEFT })]
        : t(countWords(ctx, w < 160), font, "bold", { color: ON_TEAL, contentTransition: "numericText", minScale: 0.8, ...LEFT }),
      h >= 64 && !stacked ? t(done ? "Ready to go" : open(ctx).length + " left to pack", 15, "semibold", { color: ON_TEAL, ...LEFT }) : null,
      h >= 80 ? ZStack({ align: "leading", maxWidth: "infinity", height: 6, padding: { top: 4 } }, Capsule({ fill: { color: ON_TEAL, opacity: 0.3 }, maxWidth: "infinity", height: 6 }), Capsule({ fill: ON_TEAL, width: Math.max(6, (w * (1 - cut) - 22) * k / ITEMS.length), height: 6, hidden: !k })) : null)); };
const ring = on => Icon(on ? "check-circle" : "circle", { style: on ? "fill" : undefined, font: 20, color: on ? TEAL : { color: INK, opacity: 0.55 }, label: on ? "Packed" : "Not packed" });
const row = (ctx, h) => name => { const on = got(ctx).includes(name);
  return Button({ action: "toggle", args: { name }, label: (on ? "Packed, " : "Pack, ") + name }, HStack({ spacing: 12, height: h, maxWidth: "infinity" }, ring(on), on ? second(name, 15, LEFT) : t(name, 15, "semibold", LEFT))); };
// The corner key: start a new list once something is packed, or bring the old ticks back right after a new list.
const corner = ctx => { const back = !got(ctx).length && (ctx.state.prev ?? []).length;
  return Button({ action: back ? "undo" : "reset", hidden: !back && !got(ctx).length }, Icon(back ? "arrow-bend-up-left" : "arrow-counter-clockwise", { label: back ? "Undo new list" : "Start a new list", font: 17, color: GRAY, width: 32, height: 32 })); };
const head = (ctx, words) => Header({ height: 40, padding: { bottom: 8 } }, t(words, 17, "semibold", { minScale: 0.8, ...LEFT }), corner(ctx));
const fresh = (o = {}) => Button({ action: "reset" }, HStack({ spacing: 6, height: 40, maxWidth: "infinity", background: INK, clip: "capsule", ...o }, Icon("arrow-counter-clockwise", { font: 17, weight: "semibold", color: GROUND }), t("New list", 15, "semibold", { color: GROUND, padding: { trailing: 4 } })));

widget = {
  layout: 2,
  initialState: { got: [], prev: [] },
  leftOut: { medium: ["undo"] },   // there a second tap on a row takes the tick back
  actions: {
    toggle(ctx, a) { if (!ITEMS.includes(a?.name)) return; const g = got(ctx); ctx.state.got = g.includes(a.name) ? g.filter(n => n !== a.name) : [...g, a.name]; ctx.state.prev = []; },
    reset(ctx) { if (got(ctx).length) ctx.state.prev = got(ctx); ctx.state.got = []; },
    undo(ctx) { if (!got(ctx).length && (ctx.state.prev ?? []).length) { ctx.state.got = ctx.state.prev; ctx.state.prev = []; } else ctx.state.got = got(ctx).slice(0, -1); },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, left = open(ctx);
    const COL = { ...ROOT, align: "leading", spacing: 0 }, HIGH = { ...COL, padding: { horizontal: 4, bottom: 4 } };
    if (f === "small") return VStack(COL, tag(ctx, W - 40, 40, 20), Spacer({ minLength: 6 }),
      second(left.length ? left[0] : "Have a good trip", 13, { lineLimit: 2, ...LEFT }), Spacer({ minLength: 6 }),
      left.length ? HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } },
        Button({ action: "undo", hidden: !got(ctx).length && !(ctx.state.prev ?? []).length }, Icon("arrow-bend-up-left", { label: "Undo", font: 17, weight: "semibold", color: INK, width: 36, height: 36, border: { color: { color: INK, opacity: 0.3 }, width: 1 }, clip: "circle" })),
        Button({ action: "toggle", args: { name: left[0] }, label: "Packed, " + left[0] }, HStack({ spacing: 0, height: 36, maxWidth: "infinity", background: INK, clip: "capsule" }, t("Packed", 15, "semibold", { color: GROUND }))))
        : fresh({ height: 36, margin: { horizontal: -4, bottom: -4 } }));
    if (f === "medium") return HStack({ ...ROOT, align: "top", spacing: 16 }, tag(ctx, 104, H - 40, 34, true),
      left.length ? VStack({ ...FULL, margin: { vertical: -4 } }, List({ id: "items", spacing: 0 }, ITEMS.map(row(ctx, Math.floor((H - 40 - 24) / 2))))) : VStack({ ...FULL, align: "leading" }, t("All packed", 17, "semibold"), second("Have a good trip", 15), Spacer({ minLength: 0 }), fresh({ margin: { bottom: -4, trailing: -4 } })));
    const words = left.length ? left.length + " left to pack" : "All packed";
    if (f === "extraWide") { const col = (W - 40 - 32) / 2;
      return HStack({ ...ROOT, spacing: 32, align: "top", padding: { horizontal: 4, bottom: 4 } },
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity", padding: { top: 4 } }, tag(ctx, col, 120, 34), Spacer({ minLength: 16 }), second(left.length ? "Next: " + left[0] : "Have a good trip", 15, LEFT), Spacer({ minLength: 0 }), left.length ? null : fresh({ margin: { horizontal: -4 } })),
        VStack({ align: "leading", spacing: 0, width: col, maxHeight: "infinity" }, List({ id: "items", spacing: 0 }, head(ctx, words), ITEMS.map(row(ctx, Math.floor((H - 76) / 5)))))); }
    if (f === "extraLarge") return HStack({ ...ROOT, spacing: 16, align: "top", padding: { horizontal: 4, bottom: 4 } },
      VStack({ ...FULL }, List({ id: "items", spacing: 0 }, head(ctx, "To pack"), ITEMS.map(row(ctx, Math.floor((H - 40 - 40) / 10))))),
      VStack({ width: 96, maxHeight: "infinity", padding: { top: 4 } }, tag(ctx, 96, 200, 34, true), Spacer({ minLength: 0 })));
    const top = 80, rows = 5;
    return VStack({ ...COL, padding: { horizontal: 4, bottom: 4, top: 4 } }, tag(ctx, W - 40, top, 34), Spacer({ minLength: 12 }),
      List({ id: "items", spacing: 0 }, head(ctx, "To pack"), ITEMS.map(row(ctx, Math.floor((H - 40 - top - 12 - 40) / rows)))));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => Gauge({ value: got(ctx).length, min: 0, max: ITEMS.length, valueLabel: String(got(ctx).length), label: "Packed", style: "circularCapacity" }),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Packing", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(open(ctx).length ? got(ctx).length + " of " + ITEMS.length + " packed" : "All packed", { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(open(ctx).length ? "Next: " + open(ctx)[0] : "Ready to go", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })),
    inline: ctx => Text(open(ctx).length ? "Packed " + got(ctx).length + " of " + ITEMS.length : "All packed", { lineLimit: 1, minScale: 0.6 }),
  },
};
