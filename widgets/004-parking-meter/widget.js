// Parking Meter: tap Parked to save the time and the spot, then watch a live countdown to the meter limit.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const P = (light, dark) => ({ light, dark });
const WHITE = "#FFFFFF", BLUE = P("#1748B8", "#0F2A6B"), RED = P("#B3261E", "#6E1510");
const WELL = P("#FFFFFF24", "#FFFFFF1A");
const LIMITS = [30, 60, 120], STEP = 15, MIN = 15, MAX = 240;
const sayLimit = m => (m < 60 ? m + " min" : m % 60 ? Math.floor(m / 60) + " h " + (m % 60) + " min" : count(m / 60, "hour"));
const short = m => (m < 60 ? m + " min" : m / 60 + " h");
const mapsUrl = sp => "https://maps.apple.com/?ll=" + sp.lat + "," + sp.lon + "&q=Parked%20car";
const clock = (ctx, ms) => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hourCycle: ctx.units?.hours === 24 ? "h23" : "h12", timeZone: ctx.timeZone }).format(new Date(ms));
const view = ctx => {
  const s = ctx.state, end = s.at + s.limit * 60000, parked = s.at > 0, over = parked && ctx.now >= end;
  const soon = parked && !over && end - ctx.now <= 600000;
  return { s, end, parked, over, soon, ground: over ? RED : BLUE, label: !parked ? "Meter limit" : over ? "Over the limit by" : soon ? "Almost up" : "Time left" };
};

widget = {
  layout: 2,
  initialState: { at: 0, limit: 60, spot: null },
  refreshMinutes: 60,
  actions: {
    async park(ctx) {
      const s = ctx.state;
      s.at = ctx.now; s.spot = null;
      try {
        // Private-first: no street-name lookup. The spot is saved in widget state and added to the Maps link; the host controls storage.
        const p = await location.current({ maxAge: 60, precise: true, place: false });
        s.spot = { lat: +p.latitude.toFixed(5), lon: +p.longitude.toFixed(5), acc: Math.round(p.accuracy || 0) };
      } catch (e) { s.spot = null; }
    },
    limit(ctx, a) { if (LIMITS.includes(a?.min)) ctx.state.limit = a.min; },
    // Plus and minus: move the limit by 15 minutes, before parking or while the countdown runs (the end time moves with it).
    step(ctx, a) { const n = ctx.state.limit + (a?.by < 0 ? -STEP : STEP); if (n >= MIN && n <= MAX) ctx.state.limit = n; },
    clear(ctx) { ctx.state.at = 0; ctx.state.spot = null; },
  },
  timeline(ctx) {
    const s = ctx.state; if (!s.at) return [];
    const end = s.at + s.limit * 60000;
    return [end - 600000, end, end + 1800000].filter(at => at > ctx.now).map(at => ({ at, state: {} }));
  },
  relevantNow(ctx) { const v = view(ctx); return v.parked && ctx.now > v.end - 900000 && ctx.now < v.end + 1800000; },
  render(ctx) {
    const f = ctx.family, v = view(ctx), s = v.s, xl = f === "extraLarge", wide = f === "extraWide";
    const { t, second, root, gray, muted } = system({ ground: v.ground, well: WELL, ink: P(WHITE, WHITE), gray: P("#FFFFFFD1", "#FFFFFFC7"), muted: P("#FFFFFFBF", "#FFFFFFB3"), accent: P(WHITE, WHITE) });
    const sp = v.parked ? s.spot : null;
    const heroText = (font, o = {}) => {
      const base = { font, weight: "bold", color: WHITE, lineLimit: 1, minScale: 0.8, accentable: true, height: Math.ceil(font * 1.2), maxWidth: "infinity", frameAlign: "leading", ...o };
      if (!v.parked) return Text(sayLimit(s.limit), { ...base, contentTransition: "numericText" });
      if (v.over) return Text({ date: v.end, style: "timer", monospacedDigit: true, ...base });
      return Text({ timerInterval: [s.at, v.end], countsDown: true, monospacedDigit: true, ...base });
    };
    const hero = (font, o) => VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, second(v.label, 15), heroText(font, o));
    const badge = d => ZStack({ width: d, height: d, label: sp ? "Open spot in Maps" : "Parking sign" }, RoundedRectangle({ radius: Math.round(d * 0.22), fill: WHITE }), Text("P", { font: d >= 52 ? 34 : 28, weight: "bold", color: v.ground }));
    const bar = () => VStack({ spacing: 6, maxWidth: "infinity" },
      ZStack({ height: 10, maxWidth: "infinity" }, v.parked && !v.over ? Progress({ timerInterval: [s.at, v.end], tint: WHITE }) : Progress({ value: v.over ? 1 : 0, total: 1, tint: WHITE })),
      HStack({ spacing: 8, hidden: !v.parked }, t(v.parked ? clock(ctx, s.at) : "", 15, "regular", { color: muted }), Spacer({ minLength: 0 }), t(v.parked ? clock(ctx, v.end) : "", 15, "regular", { color: muted })));
    const main = o => v.parked
      ? Button({ action: "clear" }, HStack({ spacing: 6, maxWidth: "infinity", border: { color: { color: WHITE, opacity: 0.45 }, width: 1.5 }, clip: "capsule", ...o }, Icon("x", { font: 17, weight: "semibold", color: WHITE }), t("Clear", 15, "semibold", { padding: { trailing: 4 } })))
      : Button({ action: "park" }, HStack({ spacing: 6, maxWidth: "infinity", background: WHITE, clip: "capsule", ...o }, Icon("car", { font: 17, weight: "semibold", style: "fill", color: v.ground }), t("Parked", 15, "semibold", { color: v.ground, padding: { trailing: 4 } })));
    const stepBtn = (by, d = 36) => Button({ action: "step", args: { by }, hidden: by < 0 ? s.limit <= MIN : s.limit >= MAX },
      Icon(by < 0 ? "minus" : "plus", { label: by < 0 ? "15 minutes less" : "15 minutes more", font: 17, weight: "semibold", color: WHITE, width: d, height: d, border: { color: { color: WHITE, opacity: 0.45 }, width: 1.5 }, clip: "circle" }));
    const chip = (m, o = {}) => { const on = s.limit === m; return Button({ action: "limit", args: { min: m }, label: on ? "Chosen" : "Not chosen" },
      t(short(m), 15, "semibold", { color: on ? v.ground : WHITE, textAlign: "center", height: 36, maxWidth: "infinity", background: on ? WHITE : null, border: on ? null : { color: { color: WHITE, opacity: 0.45 }, width: 1.5 }, cornerRadius: 10, ...o })); };
    const limitRow = (m, i, h = 56) => { const on = s.limit === m; return Button({ action: "limit", args: { min: m }, label: on ? "Chosen" : "Not chosen" },
      HStack({ spacing: 12, padding: { horizontal: 12 }, height: h, maxWidth: "infinity", background: WELL, cornerRadius: wide && i === 2 ? "concentric" : 16, border: on ? { color: WHITE, width: 2 } : null },
        Icon(on ? "check-circle" : "circle", { font: 20, style: on ? "fill" : "regular", color: on ? WHITE : gray, label: on ? "Chosen" : "Not chosen" }),
        VStack({ align: "leading", spacing: 4, maxWidth: "infinity", frameAlign: "leading" }, t(sayLimit(m), 15, "semibold"), second(v.parked ? "Until " + clock(ctx, s.at + m * 60000) : "From when you park", 15)))); };
    const stepper = o => HStack({ spacing: 8, padding: { leading: 12, trailing: 10 }, height: 56, maxWidth: "infinity", background: WELL, cornerRadius: 16, ...o },
      VStack({ align: "leading", spacing: 4, maxWidth: "infinity", frameAlign: "leading" }, t(sayLimit(s.limit), 15, "semibold"), second(v.parked ? "Until " + clock(ctx, v.end) : "Meter limit", 15)),
      stepBtn(-STEP), stepBtn(STEP));
    const spotBox = (o = { margin: { horizontal: -4 }, cornerRadius: 16 }) => {
      const inner = HStack({ spacing: 12, padding: { horizontal: 12 }, height: 64, maxWidth: "infinity", background: WELL, ...o },
        Icon("map-pin", { font: 17, style: "fill", color: WHITE, label: "Spot" }),
        VStack({ align: "leading", spacing: 6, maxWidth: "infinity", frameAlign: "leading" },
          t(sp ? "Saved spot" : v.parked ? "Spot not saved" : "No spot yet", 15, "semibold", { privacy: !!sp }),
          second(sp ? (sp.acc > 100 ? "Rough, within " + Math.round(sp.acc / 100) / 10 + " km" : "Open in Maps") : v.parked ? "Location was not available" : "Saved when you park", 15)),
        Icon("caret-right", { font: 17, color: gray, hidden: !sp }));
      return sp ? Link(mapsUrl(sp), inner) : inner;
    };
    const card = { ...root, design: "rounded", spacing: 0, align: "leading" }, gap = Spacer({ minLength: 0 }), out = { horizontal: -4, bottom: -4 };
    if (f === "small") return VStack(card,
      HStack({ spacing: 8 }, sp ? Link(mapsUrl(sp), badge(32)) : badge(32), second(v.parked ? (v.over ? "Over by" : "Time left") : "Limit", 15, { maxWidth: "infinity", frameAlign: "leading" })),
      heroText(28, { padding: { top: 6 } }), gap,
      main({ height: 36, margin: out }));
    if (f === "medium") return VStack(card,
      HStack({ align: "top", spacing: 8 }, hero(34), sp ? Link(mapsUrl(sp), badge(40)) : badge(40)), gap,
      second(v.parked ? "Until " + clock(ctx, v.end) + " · " + sayLimit(s.limit) + " limit" : "Not parked", 15, { height: 18, maxWidth: "infinity", frameAlign: "leading" }),
      HStack({ spacing: 8, margin: out, padding: { top: 8 } }, stepBtn(-STEP), stepBtn(STEP), main({ height: 36 })));
    const top = HStack({ align: "top", spacing: 12 }, hero(48), badge(56));
    if (wide) return HStack({ ...root, design: "rounded", spacing: 32, align: "top" },
      VStack({ spacing: 0, align: "leading", ...FULL }, top, Spacer({ minLength: 16 }), bar(), Spacer({ minLength: 16 }), stepper({ margin: { horizontal: -4 } }), Spacer({ minLength: 12 }), main({ height: 44, margin: out })),
      VStack({ spacing: 8, align: "leading", ...FULL }, spotBox({ cornerRadius: "concentric" }), gap, VStack({ spacing: 8 }, LIMITS.map((m, i) => limitRow(m, i)))));
    return VStack(card, top, Spacer({ minLength: 16 }), bar(), Spacer({ minLength: 16 }), spotBox(), gap,
      xl ? VStack({ spacing: 8, margin: { horizontal: -4 } }, stepper(), LIMITS.map((m, i) => limitRow(m, i)))
        : HStack({ spacing: 8, margin: { horizontal: -4 } }, stepBtn(-STEP), LIMITS.map(m => chip(m)), stepBtn(STEP)),
      main({ height: 44, margin: { horizontal: -4, bottom: -4, top: 12 } }));
  },
  leftOut: { small: ["limit", "step"], medium: ["limit"] },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = view(ctx); return VStack({ spacing: 0 }, Text("P", { font: 15, weight: "bold" }),
      !v.parked ? Text("Off", { font: 15, lineLimit: 1 }) : v.over ? Text("Over", { font: 15, weight: "semibold", lineLimit: 1 })
        : Text({ timerInterval: [v.s.at, v.end], countsDown: true, font: 15, weight: "semibold", monospacedDigit: true, lineLimit: 1, minScale: 0.6, textAlign: "center" })); },
    rectangular: ctx => { const v = view(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(!v.parked ? "Parking" : v.over ? "Over the limit" : "Time left", { font: 15, weight: "semibold", lineLimit: 1 }),
      !v.parked ? Text("Not parked", { font: 15, lineLimit: 1 }) : v.over ? Text({ date: v.end, style: "timer", font: 15, monospacedDigit: true, lineLimit: 1 })
        : Text({ timerInterval: [v.s.at, v.end], countsDown: true, font: 15, monospacedDigit: true, lineLimit: 1 }),
      Text(v.parked ? (v.over ? "Ran out " : "Until ") + clock(ctx, v.end) : "Limit " + sayLimit(v.s.limit), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const v = view(ctx); return !v.parked ? Text("Not parked") : v.over ? Text("Meter ran out " + clock(ctx, v.end))
      : HStack(Text("Meter"), Text({ timerInterval: [v.s.at, v.end], countsDown: true })); },
  },
  control: ctx => { const v = view(ctx); return { title: "Park here", value: v.parked ? "Until " + clock(ctx, v.end) : "Not parked", icon: "car", action: "park" }; },
};
