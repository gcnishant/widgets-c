// Knot of the Day: a useful knot each day from a built-in list, with its tying steps one at a time.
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// name | what it is for | steps split by ; with no space after it | where it slips, jams or must not be used
const RAW = `Square knot|Ties a bundle or bandage shut|Cross the left end over the right and tuck it under.;Bring both ends up and cross them again.;This time put the right end over the left and tuck it under.;Pull both ends so the two loops lock flat together.|Never use it to join two ropes or hold a load; it can spill.
Bowline|A fixed loop that won't slip|Make a small loop in the standing part, end side on top.;Pass the end up through the small loop from below.;Take the end around behind the standing part.;Bring the end back down through the small loop.;Hold the end and loop, then pull the standing part tight.|Can shake loose when not under load; leave a long tail.
Clove hitch|Quick hitch to a post or rail|Pass the end around the post.;Cross over the first turn and go around the post again.;Tuck the end under that second turn, beside the first.;Pull both ends to snug it against the post.|Can slip or roll off if the pull shifts; add a half hitch.
Two half hitches|Ties a line to a ring or post|Pass the end around the post or through the ring.;Wrap the end around the standing part and tuck it through.;Make a second hitch the same way, farther from the post.;Slide both hitches up snug against the post.|Turn both hitches the same way, or the knot is weaker.
Taut-line hitch|Adjustable loop for tent lines|Pass the end around the stake and back along the line.;Wrap the end twice around the line, inside the loop.;Make one more wrap around the line, outside the loop.;Snug it, then slide the knot to tighten the line.|May slip on stiff or slick rope; add an extra inside wrap.
Figure-eight stopper|Stops a rope end running out|Make a loop near the end, end crossing over the line.;Take the end around behind the standing part.;Push the end down through the loop from the front.;Pull tight; it should look like the number 8.|Easier to untie than an overhand, but can still jam.
Figure-eight loop|Strong fixed loop on a bight|Fold the rope back on itself to make a doubled section.;With the doubled rope, make a loop.;Take the doubled end around behind the standing parts.;Push it down through the loop and pull all strands tight.|Very hard to untie after a heavy load.
Sheet bend|Joins two ropes, even unequal|Fold the thicker rope's end into a U-shaped bight.;Pass the thinner end up through the bight from below.;Take it around behind both legs of the bight.;Tuck it under itself, not back through the bight.;Pull tight so both short ends sit on the same side.|Can loosen when slack; double it for very unequal ropes.
Trucker's hitch|Cinches a load down tight|Tie a loop in the standing part, partway along the line.;Pass the end around the hook or rail below.;Bring the end up and through the loop.;Pull the end down; the loop works like a pulley.;Hold the tension and lock it with two half hitches.|A loop that can slip or collapse may fail under load.
Round turn & two half hitches|Holds a steady pull on a post|Wrap the end twice around the post or ring.;Bring the end around the standing part and tuck it through.;Make a second half hitch the same way.;Snug the hitches up against the turns.|Turn both half hitches the same way, as with two half hitches.
Overhand loop|Quick loop anywhere in a rope|Fold the rope to make a doubled section, or bight.;Tie a plain overhand knot with the doubled rope.;Pull the loop and both strands to tighten.|Jams hard after a load and may have to be cut off.
Slip knot|A loop that pulls free fast|Make a loop in the rope, like the letter p.;Reach through and grab a bight of the free end side.;Pull that bight through the loop.;Tighten the knot around the bight.|A tug on the free end undoes it; never trust it to hold.
Cleat hitch|Ties a boat line to a cleat|Lead the line around the far horn of the cleat first.;Bring it around the other horn, turning the same way.;Cross over the top in a figure eight; add another.;Finish with an underhand loop slipped over a horn.;Pull the tail so the last loop lies flat.|Skip the locking loop on lines that must be freed fast.
Sheepshank|Shortens a rope for a while|Fold the rope into a flat S with three parallel parts.;Make a small loop in one outer part next to a bend.;Drop that loop over the bend so it locks as a half hitch.;Do the same at the other bend.;Keep the rope under tension.|Falls apart when slack; never use it for a real load.
Prusik|Cord loop that grips a rope|Use a closed loop of cord thinner than the main rope.;Wrap the loop around the rope, passing it through itself.;Repeat for 2 to 4 wraps in all, neat and side by side.;Pull the loop to grip; push the knot to slide it.|Grips by friction only; wet or icy rope can let it slip.
Double fisherman's|Joins two ropes very securely|Lay the two ends side by side, pointing opposite ways.;Wrap one end twice around both ropes.;Tuck it back through the two wraps and pull snug.;Do the same with the other end on the other rope.;Pull the standing parts so the two knots meet.|Jams tight and is very hard to untie after loading.
Constrictor|Binds a bag or bundle tight|Wrap the end around the object.;Cross over the standing part and go around again.;Tuck the end under the crossing turn, next to the other end.;Pull both ends hard to lock it.|Can be nearly impossible to untie; you may need to cut it.
Timber hitch|Drags or lifts a log or bundle|Pass the rope around the log.;Take the end around the standing part.;Twist the end around its own part three or more times.;Pull the standing part so the turns grip the log.|Holds only under tension; add a half hitch for long loads.
Rolling hitch|Takes a pull along a pole|Wrap the end around the pole, toward the coming pull.;Wrap again, crossing over the standing part.;Finish with a half hitch around the pole, away from the pull.;Snug it tight before you load it.|Holds a pull in one direction only; may slip on slick rope.
Overhand knot|Simple stopper for a rope end|Make a loop near the end of the rope.;Pass the end through the loop.;Pull both sides to tighten.|Jams when loaded and weakens the rope a lot.
Cow hitch|Hangs a loop on a ring or bar|Fold the rope or strap into a bight.;Push the bight through the ring or over the bar.;Pull both ends through the bight.;Tighten by pulling both ends evenly.|Holds well only when both ends are pulled equally.`;
const KNOTS = RAW.split("\n").map(l => { const [name, use, steps, care] = l.split("|"); return { name, use, steps: steps.split(/;(?! )/), care }; });   // a ; inside a step has a space after it
const N = KNOTS.length;

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WIDE = { maxWidth: "infinity" };
const { t, second, main, quiet, round, root, ink, accent, gray, ground } = system({ ground: P("#E0C8FE", "#2E1C41"), well: P("#D5B2FF", "#3F2956"), ink: P("#261736", "#F5EEFF"), gray: P("#261736BF", "#F5EEFFB8"), accent: P("#5D258B", "#D7B6FF"), muted: P("#261736B8", "#F5EEFF9E") });
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const shift = ctx => (ctx.state.on === today(ctx) ? ctx.state.skip : 0);   // a new day goes back to its own knot
const keyOf = ctx => today(ctx) + shift(ctx);
const knotOf = k => KNOTS[(((k * 8) % N) + N) % N];   // 8 and 21 share no factor, so every knot comes once in 21 days
const stepOf = ctx => (ctx.state.at === keyOf(ctx) ? Math.min(ctx.state.i, knotOf(keyOf(ctx)).steps.length - 1) : 0);
const move = (ctx, n) => { const s = ctx.state; s.skip = n === 0 ? 0 : shift(ctx) + n; s.on = today(ctx); s.i = 0; s.at = keyOf(ctx); };
const setStep = (ctx, i) => { const s = ctx.state, n = knotOf(keyOf(ctx)).steps.length; s.i = Math.max(0, Math.min(n - 1, i)); s.at = keyOf(ctx); };

// the rope with a knot mark for each step: done and coming steps faint, the current one solid with its number
const rope = (n, i, d, w) => { const seg = (w - n * d) / (n - 1);
  return ZStack({ width: w, height: d, label: "Step " + (i + 1) + " of " + n },
    Capsule({ fill: { color: ink, opacity: 0.25 }, width: w - d, height: 3 }),
    HStack({ spacing: seg, width: w }, Array.from({ length: n }, (_, j) => ZStack({ width: d, height: d },
      Circle({ fill: j === i ? accent : ground, width: d, height: d }),
      Circle({ fill: j === i ? accent : { color: ink, opacity: j < i ? 0.45 : 0.18 }, width: d, height: d, border: j === i ? { color: ink, width: 2 } : undefined }),
      Text(String(j + 1), { font: 13, weight: "bold", color: j === i ? ground : ink })))));
};
const nameText = (k, o = {}) => t(k.name, k.name.length > 17 ? 20 : 28, "bold", { height: 34, minScale: 0.8, accentable: true, ...LEFT, ...o });
const knotNav = (ctx, wide) => HStack({ spacing: 8, margin: { trailing: -4 } }, round("caret-left", "Previous knot", "prev"),
  wide ? quiet("Today", "today", undefined, { hidden: shift(ctx) === 0 }) : round("arrow-counter-clockwise", "Back to today's knot", "today", undefined, { hidden: shift(ctx) === 0 }), round("caret-right", "Next knot", "next"));
const stepNav = (ctx, k, i, wideMain) => { const last = i === k.steps.length - 1;
  return HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, quiet("Back", "stepBack", undefined, { hidden: i === 0 }),
    wideMain ? main(last ? "From step 1" : "Next step", last ? "stepFirst" : "stepNext", undefined, { height: 40, ...WIDE })
      // medium: one fixed 68 pt slot, so Back never moves and the last step's button is not cut
      : last ? Button({ action: "stepFirst" }, Icon("arrow-line-left", { label: "Back to step 1", font: 17, weight: "bold", color: ground, width: 68, height: 36, background: ink, clip: "capsule" }))
      : main("Next", "stepNext", undefined, { height: 36, width: 68 })); };
const caution = (k, o = {}) => HStack({ align: "top", spacing: 10, ...LEFT, ...o }, Icon("warning", { font: 17, color: accent, label: "Watch out", width: 22, height: 20 }),
  t(k.care, 15, "regular", { color: gray, lineLimit: 2, height: 39, maxWidth: "infinity", frameAlign: "topLeading" }));
const stepRow = (s, j, i) => HStack({ align: "top", spacing: 12, ...LEFT }, ZStack({ width: 26, height: 26 },
    Circle({ fill: j === i ? accent : { color: ink, opacity: 0.18 }, width: 26, height: 26, border: j === i ? { color: ink, width: 2 } : undefined }), Text(String(j + 1), { font: 13, weight: "bold", color: j === i ? ground : ink })),
  t(s, 15, j === i ? "semibold" : "regular", { lineLimit: 2, height: 39, maxWidth: "infinity", frameAlign: "topLeading" }));
const allSteps = (k, i) => VStack({ align: "leading", spacing: 10, ...LEFT }, k.steps.map((s, j) => stepRow(s, j, i)));
const head = (ctx, k) => [HStack({ ...LEFT, height: 32, spacing: 8 }, second("Knot of the day", 15, LEFT), knotNav(ctx, true)), Spacer({ minLength: 4, maxHeight: 4 }), nameText(k), second(k.use, 15, LEFT)];

widget = {
  layout: 2,
  initialState: { skip: 0, on: null, i: 0, at: null }, refreshMinutes: 720,
  actions: {
    next(ctx) { move(ctx, 1); }, prev(ctx) { move(ctx, -1); }, today(ctx) { move(ctx, 0); },
    stepNext(ctx) { setStep(ctx, stepOf(ctx) + 1); }, stepBack(ctx) { setStep(ctx, stepOf(ctx) - 1); }, stepFirst(ctx) { setStep(ctx, 0); },
  },
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["prev", "stepNext", "stepBack", "stepFirst"] },
  render(ctx) {
    const f = ctx.family, key = keyOf(ctx), k = knotOf(key), i = stepOf(ctx), n = k.steps.length, W = ctx.width - 40, col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(col, t(k.name, 17, "bold", { lineLimit: 2, minScale: 0.76, accentable: true, ...LEFT }), second(k.use, 15, { lineLimit: 2, minScale: 0.87, padding: { top: 4 }, ...LEFT }), Spacer({ minLength: 0 }),
      HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, main("Next", "next", undefined, { height: 36, ...WIDE }), round("arrow-counter-clockwise", "Back to today's knot", "today", undefined, { hidden: shift(ctx) === 0 })));
    if (f === "medium") return VStack(col, HStack({ ...LEFT, height: 40, spacing: 8 }, t(k.name, 15, "bold", { lineLimit: 2, accentable: true, ...LEFT }), knotNav(ctx, false)),
      Spacer({ minLength: 2 }), t(k.steps[i], 15, "regular", { lineLimit: 2, height: 39, maxWidth: "infinity", frameAlign: "topLeading" }), Spacer({ minLength: 2 }),
      HStack({ spacing: 8, ...LEFT }, rope(n, i, 26, n * 30 - 4), Spacer({ minLength: 0 }), stepNav(ctx, k, i, false)));
    const big = w => [rope(n, i, 26, w), Spacer({ minLength: 10, maxHeight: 10 }), t(k.steps[i], 20, "semibold", { lineLimit: 3, height: 78, maxWidth: "infinity", frameAlign: "topLeading" })];
    const stepsH = n * 49 - 10, coming = avail => { const m = Math.max(0, Math.min(3, Math.floor((avail - 28 + 10) / 34)));
      return m ? VStack({ align: "leading", spacing: 10, padding: { top: 16 }, ...LEFT }, t("Coming up", 15, "semibold", LEFT), Array.from({ length: m }, (_, j) => HStack({ spacing: 10, height: 24, ...LEFT },
        second(sayDay(key + j + 1, ctx.locale, { weekday: "short" }), 15, { width: 44, frameAlign: "leading" }), t(knotOf(key + j + 1).name, 15, "semibold", LEFT)))) : null; };
    if (f === "extraWide") { const cw = (W - 32) / 2;
      return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, head(ctx, k), Spacer({ minLength: 12, maxHeight: 12 }), big(cw), Spacer({ minLength: 8 }), caution(k), Spacer({ minLength: 12, maxHeight: 12 }), stepNav(ctx, k, i, true)),
        VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, allSteps(k, i), coming(ctx.height - 40 - stepsH - 16), Spacer({ minLength: 0 }))); }
    if (f === "extraLarge") return VStack(col, head(ctx, k), Spacer({ minLength: 12, maxHeight: 12 }), allSteps(k, i), coming(ctx.height - 40 - 203 - stepsH - 16),
      Spacer({ minLength: 12 }), caution(k), Spacer({ minLength: 12, maxHeight: 12 }), stepNav(ctx, k, i, true));
    return VStack(col, head(ctx, k), Spacer({ minLength: 12, maxHeight: 12 }), big(W), Spacer({ minLength: 8 }), caution(k), Spacer({ minLength: 10, maxHeight: 12 }), stepNav(ctx, k, i, true));
  },
  extraWide: ctx => widget.render(ctx),
};
