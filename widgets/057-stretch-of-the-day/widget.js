// Stretch of the Day: one gentle stretch a day with how long to hold it and its steps. Done marks today; the week shows the days you did it.
// The stretches are common, simple ones, described in words written for this widget. Not medical advice: move slowly and stop if it hurts.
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

// [name, body area, how long to hold, steps]. Gentle, standard stretches, written for this widget.
const STRETCHES = [
  ["Neck side tilt", "Neck", "20 s each side", ["Sit tall with your shoulders relaxed.", "Tip your right ear toward your right shoulder.", "Breathe slowly, then switch sides."]],
  ["Chin tuck", "Neck", "5 s, 8 times", ["Sit or stand tall, looking ahead.", "Slide your chin straight back, as if making a double chin.", "Hold, then let go slowly."]],
  ["Shoulder rolls", "Shoulders", "10 slow rolls", ["Stand with your arms loose at your sides.", "Lift your shoulders up, back and down in a circle.", "Do 10, then 10 the other way."]],
  ["Cross-body shoulder", "Shoulders", "20 s each side", ["Bring your right arm across your chest.", "Hold it near the elbow with your left hand.", "Keep your shoulder down, then switch."]],
  ["Overhead triceps", "Arms", "20 s each side", ["Raise your right arm and bend the elbow behind your head.", "Gently press the elbow with your left hand.", "Stand tall, then switch arms."]],
  ["Wrist flexor", "Wrists", "20 s each side", ["Hold your right arm out, palm up.", "With your left hand, ease the fingers down and back.", "Keep the elbow straight, then switch."]],
  ["Wrist extensor", "Wrists", "20 s each side", ["Hold your right arm out, palm down.", "With your left hand, ease the back of the hand down.", "Keep it gentle, then switch."]],
  ["Doorway chest", "Chest", "20 s", ["Stand in a doorway, forearms on the frame at shoulder height.", "Step one foot forward until you feel the chest open.", "Keep your back straight and breathe."]],
  ["Clasped hands chest", "Chest", "20 s", ["Clasp your hands behind your back.", "Straighten your arms and lift them a little.", "Draw your shoulder blades together."]],
  ["Upper back hug", "Upper back", "20 s", ["Wrap your arms around your shoulders as in a hug.", "Round your upper back and let your head drop.", "Breathe into the space between your shoulder blades."]],
  ["Seated twist", "Back", "20 s each side", ["Sit tall on a chair, feet flat.", "Turn your chest to the right, a hand on the chair back.", "Keep your hips still, then switch."]],
  ["Standing side bend", "Sides", "15 s each side", ["Stand with feet hip-width apart.", "Reach your right arm overhead and lean left.", "Keep both feet down, then switch."]],
  ["Cat and cow", "Back", "8 slow rounds", ["Kneel on all fours, hands under shoulders.", "Breathe in and let your belly drop, looking up.", "Breathe out and round your back, looking down."]],
  ["Child's pose", "Back", "30 s", ["Kneel and sit back toward your heels.", "Walk your hands forward and rest your forehead down.", "Let your back lengthen as you breathe."]],
  ["Knee to chest", "Lower back", "20 s each side", ["Lie on your back with your legs straight.", "Draw your right knee toward your chest with both hands.", "Keep the other leg relaxed, then switch."]],
  ["Lying twist", "Lower back", "20 s each side", ["Lie on your back with your knees bent.", "Let both knees fall to the right, arms out wide.", "Keep both shoulders down, then switch."]],
  ["Figure four", "Hips", "20 s each side", ["Lie on your back with your knees bent.", "Cross your right ankle over your left knee.", "Draw the left thigh in gently, then switch."]],
  ["Butterfly", "Hips", "30 s", ["Sit with the soles of your feet together.", "Hold your feet and let your knees drop open.", "Sit tall and breathe slowly."]],
  ["Kneeling hip flexor", "Hips", "20 s each side", ["Kneel on your right knee, left foot forward.", "Tuck your hips under and shift forward a little.", "Feel the front of the right hip, then switch."]],
  ["Seated hamstring", "Legs", "20 s each side", ["Sit with your right leg straight, left foot in.", "Hinge forward from the hips toward your right foot.", "Keep your back long, then switch."]],
  ["Standing hamstring", "Legs", "20 s each side", ["Rest your right heel on a low step, leg straight.", "Hinge forward from the hips with a flat back.", "Stop at a gentle pull, then switch."]],
  ["Standing quad", "Legs", "20 s each side", ["Hold a wall or chair for balance.", "Bend your right knee and hold the ankle behind you.", "Keep knees together, then switch."]],
  ["Wall calf", "Calves", "20 s each side", ["Face a wall with your hands on it.", "Step your right foot back, heel down, leg straight.", "Lean in gently, then switch."]],
  ["Bent-knee calf", "Calves", "20 s each side", ["Face a wall, right foot back.", "Bend the back knee while the heel stays down.", "Feel it low in the calf, then switch."]],
  ["Ankle circles", "Ankles", "10 each way", ["Sit and lift your right foot a little.", "Draw slow circles with your toes.", "Do 10 each way, then switch feet."]],
  ["Toe and shin", "Feet", "20 s each side", ["Stand and hold a chair.", "Point your right foot behind you, toes curled under.", "Ease forward to feel the shin, then switch."]],
  ["Side lunge", "Legs", "20 s each side", ["Stand with your feet wide apart.", "Bend your right knee and shift your weight right.", "Keep the left leg straight, then switch."]],
  ["Glute cross-over", "Hips", "20 s each side", ["Sit on a chair with both feet flat.", "Rest your right ankle on your left knee.", "Lean forward with a straight back, then switch."]],
  ["Reach to the sky", "Whole body", "15 s", ["Stand tall and lace your fingers.", "Turn your palms up and reach overhead.", "Grow tall and breathe."]],
  ["Forward fold", "Back and legs", "20 s", ["Stand with your knees soft.", "Fold forward from the hips and let your arms hang.", "Roll up slowly, head last."]],
  ["Thread the needle", "Upper back", "20 s each side", ["Kneel on all fours.", "Slide your right arm under your left, shoulder down.", "Rest there and breathe, then switch."]],
  ["Sphinx", "Lower back", "20 s", ["Lie on your front, forearms under your shoulders.", "Press gently to lift your chest a little.", "Keep your hips down and neck long."]],
  ["Finger spread", "Hands", "5 s, 8 times", ["Make a soft fist with both hands.", "Open and spread your fingers wide.", "Hold, then relax and repeat."]],
  ["Prayer hands", "Wrists", "20 s", ["Press your palms together in front of your chest.", "Lower your hands slowly, palms still together.", "Stop where you feel the wrists stretch."]],
  ["Neck side reach", "Neck", "20 s each side", ["Sit tall and hold the chair seat with your right hand.", "Tip your left ear toward your left shoulder.", "Breathe, then switch sides."]],
  ["Look over the shoulder", "Neck", "10 s each side", ["Sit tall with your shoulders still.", "Turn your head slowly to look right.", "Return to the middle, then look left."]],
  ["Arm circles", "Shoulders", "10 each way", ["Hold your arms out to the sides.", "Draw small circles, growing a little bigger.", "Do 10 forward, then 10 back."]],
  ["Eagle arms", "Upper back", "20 s each side", ["Cross your right arm under your left at the elbows.", "Bring your palms toward each other.", "Lift the elbows a little, then switch."]],
  ["Seated side reach", "Sides", "15 s each side", ["Sit tall on a chair.", "Reach your right arm up and over to the left.", "Keep both hips on the seat, then switch."]],
  ["Towel hamstring", "Legs", "20 s each side", ["Lie on your back, a towel around your right foot.", "Raise the leg, keeping it nearly straight.", "Hold a gentle pull, then switch."]],
  ["Happy baby", "Hips", "30 s", ["Lie on your back and draw your knees up.", "Hold the outsides of your feet, knees wide.", "Rock gently side to side."]],
  ["Standing chest opener", "Chest", "20 s", ["Stand tall with your hands behind your head.", "Draw your elbows back wide.", "Lift your chest and breathe."]],
];
const N = STRETCHES.length;
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GOLD = "#FED48C";
const { t, second, main, quiet, well, ink, muted, root } = system({ ground: P("#045A7E", "#003A54"), well: P("#014867", "#012A3E"), ink: "#FFFFFF", gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: GOLD, muted: P("#FFFFFFBF", "#FFFFFF9E") });

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const stretchOn = day => STRETCHES[((day % N) + N) % N];
const doneOn = (ctx, day) => !!(ctx.state.done || {})[day];
const weekDone = ctx => { const today = todayOf(ctx); let k = 0; for (let i = 0; i < 7; i++) if (doneOn(ctx, today - i)) k++; return k; };

// the motif: a figure in the stretch, on a plate that turns gold when today is done
const figure = (ctx, size) => { const done = doneOn(ctx, todayOf(ctx));
  return ZStack({ width: size, height: size }, Circle({ fill: done ? GOLD : well }), Icon(done ? "check" : "person-simple-tai-chi", { font: size >= 64 ? 34 : 17, weight: "bold", color: done ? "#3A2A00" : "#FFFFFF", label: done ? "Done today" : "Stretch" })); };
const doneButton = (ctx, o = {}) => { const done = doneOn(ctx, todayOf(ctx));
  return done ? quiet("Undo", "done", { value: false }, { icon: "arrow-bend-up-left", width: 112, ...o, height: o.height ?? 40 }) : main("Done", "done", { value: true }, { icon: "check", width: 112, ...o }); };
const steps = (s, font) => VStack({ align: "leading", spacing: 8, ...LEFT }, s[3].map((line, i) => HStack({ spacing: 8, align: "top", ...LEFT },
  t(i + 1, font, "bold", { color: GOLD, width: 16, frameAlign: "leading" }), t(line, font, "regular", { lineLimit: 3, ...LEFT }))));
function week(ctx, colW = 32) { const today = todayOf(ctx);
  return HStack({ spacing: 0, ...LEFT }, Array.from({ length: 7 }, (_, i) => today - 6 + i).map((d, i) => [i ? Spacer({ minLength: 0 }) : null,
    VStack({ spacing: 4, width: colW }, Circle({ fill: doneOn(ctx, d) ? GOLD : { color: "#FFFFFF", opacity: 0.2 }, width: 14, height: 14, accentable: doneOn(ctx, d) }),
      t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === today ? "semibold" : "regular", { color: d === today ? ink : muted, label: sayDay(d, ctx.locale, { weekday: "long" }) + (doneOn(ctx, d) ? ", done" : ", not done") }))])); }

widget = {
  layout: 2,
  initialState: { done: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    done(ctx, args) { const today = todayOf(ctx), d = { ...(ctx.state.done || {}) };
      if (args?.value ?? !d[today]) d[today] = true; else delete d[today];
      for (const k of Object.keys(d)) if (+k < today - 60) delete d[k];
      ctx.state.done = d; },
  },
  render(ctx) {
    const f = ctx.family, s = stretchOn(todayOf(ctx)), col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(col, second(doneOn(ctx, todayOf(ctx)) ? "Done today" : s[2], 15, { ...LEFT, minScale: 0.9 }), Spacer({ minLength: 4, maxHeight: 4 }),
      t(s[0], 17, "bold", { lineLimit: 2, minScale: 0.8, ...LEFT }), Spacer({ minLength: 8 }), VStack({ margin: { horizontal: -4, bottom: -4 } }, doneButton(ctx, { height: 36, width: undefined, maxWidth: "infinity" })));
    const head = (font) => HStack({ spacing: 12, ...LEFT }, figure(ctx, font >= 28 ? 64 : 48),
      VStack({ align: "leading", spacing: 6, maxWidth: "infinity" }, t(s[0], font, "bold", { lineLimit: font >= 28 ? 1 : 2, minScale: 0.7, ...LEFT }), second(s[1] + " · " + s[2], 15, LEFT)));
    if (f === "medium") return VStack(col, head(28), Spacer({ minLength: 8 }),
      HStack({ spacing: 12, align: "center", ...LEFT }, week(ctx, 22), VStack({ margin: { trailing: -4, bottom: -4 } }, doneButton(ctx))));
    const foot = HStack({ spacing: 12, ...LEFT }, doneButton(ctx), second(weekDone(ctx) + " of 7 days this week", 15, LEFT));
    const care = second("Move slowly and stop if it hurts.", 13, LEFT);
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ align: "leading", spacing: 0, ...FULL }, head(28), Spacer({ minLength: 16 }), week(ctx), Spacer({ minLength: 16 }), VStack({ margin: { leading: -4, bottom: -4 } }, foot)),
      VStack({ align: "leading", spacing: 12, ...FULL, frameAlign: "topLeading" }, t("How to", 17, "semibold"), steps(s, 15), Spacer({ minLength: 0 }), care));
    const big = f === "extraLarge", next = stretchOn(todayOf(ctx) + 1);
    return VStack(col, head(28), Spacer({ minLength: 12, maxHeight: 16 }), steps(s, big ? 17 : 15), Spacer({ minLength: 12, maxHeight: 16 }),
      week(ctx), Spacer({ minLength: 12, maxHeight: 16 }),
      big ? [VStack({ align: "leading", spacing: 6, ...LEFT }, second("Tomorrow", 15), t(next[0] + " · " + next[1], 17, "semibold", LEFT)), Spacer({ minLength: 16, maxHeight: 20 }), care, Spacer({ minLength: 12 })] : Spacer({ minLength: 0 }),
      VStack({ margin: { leading: -4, bottom: -4 } }, foot));
  },
  extraWide: ctx => widget.render(ctx),
  control: ctx => ({ title: "Stretch done", value: doneOn(ctx, todayOf(ctx)) ? "Done today" : "Not yet", icon: "check", action: "done", args: { value: true } }),
};
