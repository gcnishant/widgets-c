// Card of the Day: one flashcard at a time from the cards the person gives Claude. Flip shows the back,
// then Got it pushes the card out (1, 3, 7, 14, 30 days) and Again brings it back later today. The cards come in data.json.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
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
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" };
const { ink, t, second, main, quiet, round, root } = system({ ground: P("#045A7E", "#003A54"), well: P("#014867", "#012A3E"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: P("#FED48C", "#FED48C"), muted: P("#FFFFFFBF", "#FFFFFF9E") });
const PAPER = P("#FFE3A8", "#EFCB85"), EDGE1 = P("#E2B964", "#B89150"), EDGE2 = P("#C39446", "#86693A"), CINK = "#1E2A33", CGRAY = "#1E2A33B8", RULE = P("#C8443A", "#B03A31");
const STEPS = [1, 3, 7, 14, 30], NEW_PER_DAY = 10, MOST = 120;   // days after each Got it in a row; new cards a day; cards kept
const clean = v => (typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "");
const keyOf = front => front.slice(0, 80);
// The largest size of the list at which the words fit the box w x h, and how many lines the box holds at that size.
const fit = (text, w, h, sizes) => {
  const room = z => Math.max(1, Math.floor((h + 3) / (z * 1.2 + 3)));
  for (const z of sizes) { const per = Math.max(1, Math.floor(w / (z * 0.6))), need = Math.ceil(text.length * 1.15 / per); if (need <= room(z)) return { z, lines: room(z) }; }
  const z = sizes[sizes.length - 1]; return { z, lines: room(z), shrink: 0.7 };   // a long card: the words get smaller rather than cut
};

// The queue: cards due today (reviews seen before today, then new cards, then cards marked Again today), and the rest by due day.
function queue(s, now, zone) {
  const today = dayOf(now, zone), sched = s.sched || {}, due = [], later = [];
  let room = Math.max(0, NEW_PER_DAY - Object.values(sched).filter(e => e.first === today).length);
  (s.cards || []).forEach((c, i) => {
    const k = keyOf(c.front), e = sched[k];
    if (!e) { if (room > 0) { room--; due.push({ c, k, rank: 1, at: i }); } else later.push({ c, k, day: today + 1, at: i }); return; }
    if (e.due <= today) due.push({ c, k, rank: dayOf(e.seen, zone) === today ? 2 : 0, at: e.seen });
    else later.push({ c, k, day: e.due, at: e.seen });
  });
  due.sort((a, b) => a.rank - b.rank || a.at - b.at);
  later.sort((a, b) => a.day - b.day || a.at - b.at);
  const ahead = !due.length && s.ahead === today && later.length > 0;
  return { today, due, later, cur: due[0] || (ahead ? later[0] : null), ahead };
}

widget = {
  layout: 2,
  initialState: { cards: [], deck: null, sched: {}, log: {}, open: {}, ahead: -1 },
  refreshMinutes: 60,
  // The iPhone puts the newest data.json into the storage under "data", then runs load().
  async load(ctx) {
    const d = storage.get("data", null), s = ctx.state, seen = new Set();
    s.deck = d && clean(d.deck) ? clean(d.deck).slice(0, 30) : null;
    s.cards = (d && Array.isArray(d.cards) ? d.cards : []).map(c => ({ front: clean(c?.front).slice(0, 60), back: clean(c?.back).slice(0, 100) }))
      .filter(c => c.front && c.back && !seen.has(keyOf(c.front)) && seen.add(keyOf(c.front))).slice(0, MOST);
    const keep = {};
    for (const c of s.cards) if (s.sched?.[keyOf(c.front)]) keep[keyOf(c.front)] = s.sched[keyOf(c.front)];
    s.sched = keep;
  },
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    flip(ctx, args) { const s = ctx.state; s.open = s.open || {}; s.open[ctx.family] = s.open[ctx.family] === args?.k ? null : args?.k ?? null; },
    grade(ctx, args) {
      const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), k = args?.k;
      if (!(s.cards || []).some(c => keyOf(c.front) === k)) return;
      const e = s.sched[k] || { step: -1, first: today };
      if (args.ok) { e.step = Math.min(e.step + 1, STEPS.length - 1); e.due = today + STEPS[e.step]; } else { e.step = -1; e.due = today; }
      e.seen = ctx.now; s.sched[k] = e; s.open = {};
      const tally = s.log[today] || [0, 0]; tally[args.ok ? 0 : 1]++; s.log[today] = tally;
      for (const day of Object.keys(s.log)) if (+day < today - 30) delete s.log[day];
    },
    more(ctx) { ctx.state.ahead = dayOf(ctx.now, ctx.timeZone); ctx.state.open = {}; },
  },
  render(ctx) {
    const f = ctx.family, s = ctx.state, q = queue(s, ctx.now, ctx.timeZone), cur = q.cur, open = !!cur && s.open?.[f] === cur.k, has = s.cards.length > 0;
    const small = f === "small", medium = f === "medium", xl = f === "extraLarge", wide = f === "extraWide", W = ctx.width - 40, H = ctx.height - 40;
    const tag = !has ? "" : q.ahead ? "Extra card" : q.due.length ? count(q.due.length, "card") + " due" : "All done";
    // What comes after this card, in words.
    const tomorrow = q.later.filter(x => x.day === q.today + 1).length, rest = q.due.length - (q.ahead ? 0 : 1);
    const next = rest > 0 ? count(rest, "more card") + " today" : tomorrow ? count(tomorrow, "card") + " tomorrow" : q.later.length ? "Next " + sayIn(q.later[0].day - q.today) : "";
    // The card stack: the top card holds the words, up to 2 cards peek out under it while more are due.
    const peek = small ? 3 : 5, depth = Math.min(Math.max(q.due.length - 1, 0), 2), pad = small ? 8 : 12;
    const stack = (w, h, margin, kids, ground = PAPER) => ZStack({ align: "top", width: w, height: h, margin },
      RoundedRectangle({ radius: 16, fill: EDGE2, width: w - 24, height: h, opacity: depth > 1 && ground === PAPER ? 1 : 0 }),
      RoundedRectangle({ radius: 16, fill: EDGE1, width: w - 12, height: h - peek, opacity: depth > 0 && ground === PAPER ? 1 : 0 }),
      VStack({ align: "leading", spacing: 0, width: w, height: h - 2 * peek, padding: { horizontal: pad + 2, vertical: pad }, background: ground, cornerRadius: 16 }, kids));
    const card = (w, h, margin, head, sizes) => {
      const inner = h - 2 * peek - 2 * pad, iw = w - 2 * pad - 4;
      if (!has) return stack(w, h, margin, [Spacer({ minLength: 0 }), Icon("cards", { font: small || medium ? 34 : 48, style: "duotone", color: ink, fill: "#FED48C", label: "Cards", ...WIDE }),
        t("A fresh deck", small ? 17 : 28, "bold", { padding: { top: 8 }, lineLimit: 2, textAlign: "center", ...WIDE }), Spacer({ minLength: 0 })], { color: ink, opacity: 0.16 });
      if (!cur) return stack(w, h, margin, [Spacer({ minLength: 0 }), Icon("check-circle", { font: small ? 17 : 28, style: "duotone", color: CINK, fill: EDGE1, label: "All done" }),
        t(small || medium ? "All done" : "All done for today", small ? 17 : 20, "bold", { color: CINK, padding: { top: small ? 4 : 6 }, ...LEFT }),
        next ? t(small ? next.replace(/ cards?/, "") : next, small ? 13 : 15, "regular", { color: CGRAY, padding: { top: 2 }, ...LEFT }) : null, Spacer({ minLength: 0 })]);
      const words = open ? cur.c.back : cur.c.front, { z, lines, shrink } = fit(words, iw, inner - (head ? 36 : 0), sizes);
      return stack(w, h, margin, [head ? HStack({ spacing: 6, height: 20, ...WIDE }, t(open ? "Back" : "Front", 15, "semibold", { color: CGRAY, ...LEFT }), t(tag, 15, "regular", { color: CGRAY, fixedSize: true })) : null,
        head ? Rectangle({ fill: RULE, height: 2, padding: { top: 6 } }) : null, Spacer({ minLength: head ? 8 : 0 }),
        t(words, z, "bold", { color: CINK, lineLimit: lines, minScale: shrink, ...LEFT, id: "w" + (open ? 1 : 0), transition: "push:bottom" }), Spacer({ minLength: 0 })]);
    };
    // The buttons: Flip, then Again and Got it in its place. With nothing due: Keep going.
    const again = o => quiet("Again", "grade", { k: cur.k, ok: false }, { icon: "arrow-counter-clockwise", ...o }), got = o => main("Got it", "grade", { k: cur.k, ok: true }, { ...WIDE, icon: "check", ...o });
    const plain = medium ? { icon: undefined } : {};
    const controls = (z, margin) => !has ? Spacer({ minLength: z - 4, maxHeight: z - 4 }) : !cur ? main(small || medium ? "More" : "Keep going", "more", undefined, { ...WIDE, height: z, icon: "arrow-right", margin, ...plain })
      : !open ? main("Flip", "flip", { k: cur.k }, { ...WIDE, height: z, icon: "arrows-clockwise", margin, ...plain })
      : HStack({ spacing: 8, margin, ...WIDE }, small ? round("arrow-counter-clockwise", "Again", "grade", { k: cur.k, ok: false }, { width: 36, height: 36, color: ink, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, clip: "circle" }) : again({ height: z }), got(small ? { height: z, icon: undefined, padding: { horizontal: 8 } } : { height: z }));
    if ((small || medium) && !has) return VStack({ ...root, align: "leading", spacing: 0 }, card(W + 8, H + 8, { horizontal: -4, vertical: -4 }, false, []));
    if (small) return VStack({ ...root, align: "leading", spacing: 0 }, card(W + 8, H + 8 - 8 - 36, { horizontal: -4, top: -4 }, false, [17, 15, 13]), Spacer({ minLength: 8 }), controls(36, { horizontal: -4, bottom: -4 }));
    if (medium) {
      const cw = W + 4 - 12 - 100;
      return HStack({ ...root, align: "top", spacing: 12 }, card(cw, H + 8, { leading: -4, vertical: -4 }, false, [20, 17, 15]),
        VStack({ align: "leading", spacing: 0, ...FULL }, t(has ? (open ? "Back" : cur ? "Front" : "Today") : "Cards", 15, "semibold", LEFT), second(has ? tag : "None yet", 13, { ...LEFT, padding: { top: 8 } }), Spacer({ minLength: 8 }),
          !has ? null : !cur || !open ? controls(40, { trailing: -4, bottom: -4 }) : VStack({ spacing: 8, margin: { trailing: -4, bottom: -4 }, ...WIDE }, again({ ...WIDE, icon: undefined }), got({ height: 36, icon: undefined }))));
    }
    // Up next: the cards after this one, with when they come.
    const upcoming = n => {
      const rows = [...q.due.slice(q.ahead ? 0 : 1), ...q.later.slice(q.ahead ? 1 : 0)].slice(0, n);
      return VStack({ align: "leading", spacing: 0, ...LEFT }, t("Up next", 17, "semibold", { height: 24, ...LEFT }), Spacer({ minLength: 4, maxHeight: 4 }),
        rows.length ? rows.map(x => HStack({ spacing: 12, height: 40, ...LEFT }, t(x.c.front, 13, "regular", { lineLimit: 2, ...LEFT }), second(x.day === undefined ? "today" : sayIn(x.day - q.today), 13, { fixedSize: true })))
          : second(has ? "Nothing more for now" : "Your cards show here", 15, { height: 44, ...LEFT }));
    };
    const ch = 318 + 4 - 24 - 12 - 12 - 18 - 12 - 40;
    // With no cards yet, the wide size shows how the cards come back, which holds from the first card on.
    const ladder = (pitch) => VStack({ align: "leading", spacing: 0, ...LEFT }, t("How cards come back", 17, "semibold", { height: 24, ...LEFT }), Spacer({ minLength: 4, maxHeight: 4 }),
      [["Again", "Later today"], ["Got it", "In 1 day"], ["Got it twice", "In 3 days"], ["Three times", "In 7 days"], ["Four times", "In 14 days"], ["After that", "In 30 days"]]
        .map(([a, b]) => HStack({ spacing: 12, height: pitch, ...LEFT }, t(a, 15, "regular", LEFT), second(b, 15, { fixedSize: true }))));
    const tall = (cw, h = ch) => VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, HStack({ spacing: 8, height: 24, ...WIDE }, t(s.deck || "Card of the day", 17, "semibold", LEFT)), Spacer({ minLength: 12, maxHeight: 12 }),
      card(cw + 8, h, { horizontal: -4 }, true, [28, 20, 17, 15]), Spacer({ minLength: 12, maxHeight: 12 }),
      second(has && cur ? next || " " : " ", 15, { height: 18, ...LEFT }), Spacer({ minLength: 12 }), controls(40, { horizontal: -4, bottom: -4 }));
    if (wide) return HStack({ ...root, align: "top", spacing: 32 }, tall((W - 32) / 2), VStack({ ...FULL }, has ? upcoming(6) : ladder(44), Spacer({ minLength: 0 })));
    if (xl && !has) return VStack({ ...root, align: "leading", spacing: 0 }, VStack({ height: 318, ...WIDE }, tall(W)), Spacer({ minLength: 16, maxHeight: 16 }), ladder(25), Spacer({ minLength: 0 }));
    if (xl) return VStack({ ...root, align: "leading", spacing: 0 }, VStack({ height: 318 + 4 - 4, ...WIDE }, tall(W)), Spacer({ minLength: 16, maxHeight: 16 }), upcoming(3), Spacer({ minLength: 0 }));
    return VStack({ ...root, align: "leading", spacing: 0 }, tall(W));
  },
  lockScreen: {
    circular: ctx => { const q = queue(ctx.state, ctx.now, ctx.timeZone); return VStack({ spacing: 0 }, Icon("cards", { font: 17, style: "fill", label: "Cards" }), Text(String(q.due.length), { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const s = ctx.state, q = queue(s, ctx.now, ctx.timeZone);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(q.due.length ? count(q.due.length, "card") + " due" : "Card of the day", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(q.due.length ? q.due[0].c.front : s.cards.length ? "All done for today" : "A fresh deck", { font: 15, lineLimit: 2, minScale: 0.6, color: q.due.length ? undefined : "secondary" })); },
    inline: ctx => { const s = ctx.state, n = queue(s, ctx.now, ctx.timeZone).due.length; return Text(!s.cards.length ? "Flashcards" : n ? count(n, "card") + " due" : "Cards all done"); },
  },
  extraWide: ctx => widget.render(ctx),
};
