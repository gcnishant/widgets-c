// Code Kata: one small coding challenge a day, with an example and a hint that stays hidden until asked for.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// KATAS: [title, E (Easy) or M (Medium), statement, example input, example output, hint]. Positions count from 0.
const KATAS = [
  ["Fizz Buzz", "E", "Given n, return Fizz if 3 divides it, Buzz if 5 does, FizzBuzz if both do, else n as text.", "10", "\"Buzz\"", "Test the case where both 3 and 5 divide n first."],
  ["Reverse the words", "E", "Given a sentence with single spaces, return it with the words in reverse order.", "\"code every day\"", "\"day every code\"", "Split on spaces, reverse the list, join it back."],
  ["Balanced brackets", "M", "Decide whether every ( [ { in a string is closed by its partner in the right order.", "\"([]{})\"", "true", "Push openers on a stack. Each closer must match the top."],
  ["Two sum", "M", "Return the positions, from 0, of the two numbers in a list that add up to the target.", "[3,8,1,6], 7", "[2,3]", "Map each number to its position; look up target minus it."],
  ["Run-length encoding", "E", "Write each run of the same letter as that letter followed by the run's length.", "\"aaabccdd\"", "\"a3b1c2d2\"", "Walk the string, counting while the letter stays the same."],
  ["Palindrome word", "E", "Decide whether a word reads the same both ways, ignoring upper and lower case.", "\"Racecar\"", "true", "Lower-case it, then compare it with its reverse."],
  ["Count the vowels", "E", "Return how many of a, e, i, o and u appear in a string, in either case.", "\"Programming\"", "3", "Test each letter against a set of vowels."],
  ["Anagram pair", "E", "Decide whether two words use the same letters, each the same number of times.", "\"listen\", \"silent\"", "true", "Sort the letters of both words, or count each letter."],
  ["Best run sum", "M", "Return the largest sum of any non-empty stretch of neighbours in a list of whole numbers.", "[-2,3,-1,4,-6,2]", "6", "Keep a running sum; reset it to 0 when it goes negative."],
  ["Missing number", "E", "A list holds every number from 0 to n except one. Return the missing number.", "[3,0,1]", "2", "Sum 0 to n with a formula and subtract the list's sum."],
  ["The lonely number", "E", "Every number in a list appears twice except one. Return that one.", "[4,1,2,1,2]", "4", "XOR of a number with itself is 0, so XOR them all."],
  ["Zeros to the end", "E", "Move every 0 in a list to the end, keeping the other numbers in order.", "[0,1,0,3,12]", "[1,3,12,0,0]", "Copy non-zero numbers forward, then fill the rest with 0."],
  ["Roman to number", "M", "Convert a Roman numeral such as XIV into the number it stands for.", "\"MCMXCIV\"", "1994", "Subtract a symbol when a larger one comes right after it."],
  ["Number to Roman", "M", "Convert a whole number from 1 to 3999 into a Roman numeral.", "2024", "\"MMXXIV\"", "List values with CM, XC, IX and the like; take the largest."],
  ["First unique letter", "E", "Return the position, from 0, of the first letter that appears only once, or -1.", "\"swiss\"", "1", "Count every letter first, then scan again for a count of 1."],
  ["Common prefix", "E", "Return the longest beginning that every word in a list shares, or an empty string.", "[\"dog\",\"door\",\"dot\"]", "\"do\"", "Compare letter by letter until a word ends or differs."],
  ["Deepest nesting", "E", "Return how deeply the parentheses in a string are nested at their deepest point.", "\"(a(b)(c(d)))\"", "3", "Add 1 at each ( and take 1 at each ); keep the maximum."],
  ["Merge two sorted", "E", "Merge two lists that are already sorted into one sorted list.", "[1,4,9], [2,3,10]", "[1,2,3,4,9,10]", "Keep a pointer in each list; take the smaller each time."],
  ["Binary search", "E", "Return the position, from 0, of a target in a sorted list, or -1 if it is absent.", "[2,5,8,12,16], 12", "3", "Compare with the middle and halve the range each step."],
  ["Rotate right", "E", "Rotate a list k places to the right, so the last k numbers move to the front.", "[1,2,3,4,5], 2", "[4,5,1,2,3]", "Take k modulo the length, then join two slices."],
  ["Digital root", "E", "Add up the digits of a number again and again until one digit is left. Return it.", "9875", "2", "Loop while the number has more than one digit."],
  ["Happy number", "M", "Replace a number by the sum of its digits squared, over and over. Does it reach 1?", "19", "true", "Keep a set of numbers seen; a repeat means a loop."],
  ["Is it prime", "E", "Decide whether a whole number above 1 has no divisors but 1 and itself.", "97", "true", "Only test divisors up to the square root."],
  ["Primes below n", "M", "Return how many prime numbers are smaller than n.", "30", "10", "Sieve: cross out multiples of each prime, count the rest."],
  ["Fibonacci", "E", "Return Fibonacci number n, counting from 0. They start 0, 1; each next is the sum of the two before.", "10", "55", "Loop with two variables instead of recursion."],
  ["Climbing stairs", "E", "You climb 1 or 2 steps at a time. In how many ways can you climb n steps?", "5", "8", "Ways for n are ways for n - 1 plus ways for n - 2."],
  ["Greatest divisor", "E", "Return the largest number that divides both of two positive whole numbers.", "84, 36", "12", "Euclid: replace (a, b) with (b, a mod b) until b is 0."],
  ["Title case", "E", "Make the first letter of every word in a sentence upper case.", "\"hello kata world\"", "\"Hello Kata World\"", "Split into words, change each first letter, join again."],
  ["Caesar shift", "E", "Move each letter of a lower-case word k places on, wrapping from z back to a.", "\"xyz\", 3", "\"abc\"", "Work with letter codes and take the remainder by 26."],
  ["Isogram", "E", "Decide whether no letter appears more than once in a word, ignoring case.", "\"Dermatoglyphics\"", "true", "Add letters to a set; stop at one already in it."],
  ["Flatten a list", "M", "Turn a list of lists, nested to any depth, into one flat list in the same order.", "[1,[2,[3,4]],5]", "[1,2,3,4,5]", "Recurse into each item that is itself a list."],
  ["Chunk a list", "E", "Split a list into groups of size k, in order. The last group may be smaller.", "[1,2,3,4,5], 2", "[[1,2],[3,4],[5]]", "Step through the list k at a time and slice."],
  ["Drop duplicates", "E", "Remove repeated numbers from a list, keeping the first time each one appears.", "[3,1,3,2,1]", "[3,1,2]", "Keep a set of the numbers already seen."],
  ["Second largest", "E", "Return the second largest distinct number in a list.", "[5,9,9,7]", "7", "Track the top two distinct values in one pass."],
  ["Transpose a grid", "E", "Swap the rows and columns of a grid of numbers.", "[[1,2,3],[4,5,6]]", "[[1,4],[2,5],[3,6]]", "New row j holds item j of every old row."],
  ["Spiral order", "M", "Read a grid clockwise in a spiral from the top left and return the numbers in that order.", "[[1,2,3],[4,5,6]]", "[1,2,3,6,5,4]", "Keep four edges and pull each one in after its side."],
  ["Top word", "E", "Return the word that appears most often in a sentence. On a tie, the one seen first.", "\"a b a c b a\"", "\"a\"", "Count with a map; on a tie keep the word seen first."],
  ["Longest fresh run", "M", "Return the length of the longest stretch of a string where no letter repeats.", "\"abcabcbb\"", "3", "Slide a window; move its left edge past the last repeat."],
  ["Longest palindrome", "M", "Return the longest part of a string that reads the same both ways. On a tie, the first.", "\"babad\"", "\"bab\"", "Expand outward from every letter and every gap."],
  ["Product of others", "M", "For each position, return the product of all the other numbers, without division.", "[1,2,3,4]", "[24,12,8,6]", "Multiply products from the left by products from the right."],
  ["Pascal's row", "E", "Return row n of Pascal's triangle. Row 0 is [1]; each number is the sum of the two above.", "4", "[1,4,6,4,1]", "Build each row from the one before it."],
  ["Binary to number", "E", "Turn a string of 0s and 1s into the number it stands for in base 2.", "\"1101\"", "13", "Double the total and add each digit, left to right."],
  ["Number to binary", "E", "Write a positive whole number in base 2, as a string of 0s and 1s.", "37", "\"100101\"", "Take remainders by 2, then read them backwards."],
  ["Count the 1 bits", "E", "Return how many 1s a non-negative number has when written in binary.", "29", "4", "n & (n - 1) clears the lowest 1; count until 0."],
  ["Power of two", "E", "Decide whether a whole number is a power of two, such as 1, 2, 4 or 8.", "64", "true", "A power of two has exactly one 1 bit."],
  ["Reverse the digits", "E", "Reverse the digits of a non-negative number. Zeros that land in front are dropped.", "1200", "21", "Take the last digit with mod 10 and add it to a new number."],
  ["Armstrong number", "E", "Does a number equal the sum of its digits, each raised to the count of its digits?", "153", "true", "Count the digits first, then add up the powers."],
  ["Merge ranges", "M", "Merge the [start, end] ranges that overlap and return them sorted by start.", "[[1,3],[2,6],[8,10]]", "[[1,6],[8,10]]", "Sort by start, then extend the last range or add one."],
  ["One trade profit", "E", "Given prices by day, return the best profit from one buy and a later sell, or 0.", "[7,1,5,3,6,4]", "5", "Track the lowest price so far and the best gap above it."],
  ["Anagram groups", "M", "Return how many groups a list of words forms when words with the same letters go together.", "[\"tab\",\"bat\",\"cat\"]", "2", "Use each word's sorted letters as a key in a set."],
  ["Look and say", "M", "Describe digits by their runs: 21 is one 2, one 1, so 1211. Return the description.", "\"1211\"", "\"111221\"", "For each run of one digit, write its length, then the digit."],
  ["Hidden in order", "E", "Decide whether the letters of a appear in b in the same order, not always side by side.", "\"ace\", \"abcde\"", "true", "Walk through b, moving a pointer into a on each match."],
  ["Count the islands", "M", "In a grid of 1s (land) and 0s (water), count groups of land joined up, down or sideways.", "[\"110\",\"010\",\"001\"]", "2", "Flood-fill from each land cell you have not seen yet."],
  ["Majority number", "E", "Return the number that fills more than half of a list. One always does.", "[2,2,1,1,2]", "2", "Voting: keep a candidate and a count that rises and falls."],
  ["Leap year", "E", "Is a year a leap year? Divisible by 4, except by 100, unless also by 400.", "1900", "false", "Check 400 first, then 100, then 4."],
  ["Kind of triangle", "E", "Given three sides, return equilateral, isosceles, scalene, or none if no triangle.", "3, 4, 4", "\"isosceles\"", "Sort the sides; the two short ones must add to more."],
  ["Multiples of 3 or 5", "E", "Return the sum of all positive numbers below n that are multiples of 3 or of 5.", "10", "23", "Loop below n, adding numbers that 3 or 5 divides."],
  ["Collatz steps", "E", "Count the steps to reach 1 if you halve even numbers and turn odd n into 3n + 1.", "6", "8", "Loop until 1, counting each step."],
  ["Next bigger", "M", "For each number, return the first larger number to its right, or -1 if none.", "[2,1,3,5,4]", "[3,3,5,-1,-1]", "Keep a stack of positions still waiting for a larger number."],
  ["IPv4 address", "M", "Is a string four numbers from 0 to 255, split by dots, with no leading zeros?", "\"192.168.0.1\"", "true", "Split on dots; check count, digits, range and leading zeros."],
  ["Camel to snake", "E", "Turn a camelCase name into snake_case: each capital becomes _ and its small letter.", "\"parseHttpRequest\"", "\"parse_http_request\"", "Build a new string letter by letter."],
  ["Rotation check", "E", "Can word b be made by moving some letters from the front of word a to its back?", "\"abcde\", \"cdeab\"", "true", "With equal lengths, b must appear inside a + a."],
  ["Kth largest", "M", "Return the kth largest number in a list, counting repeats.", "[3,2,1,5,6,4], 2", "5", "Sort from high to low, or keep a min-heap of size k."],
  ["Fewest coins", "M", "Return the fewest coins that make an amount, with any number of each coin, or -1.", "[1,5,10,25], 63", "6", "Fill a table of best counts for every amount from 0 up."],
  ["Word break", "M", "Can a string be cut into pieces that are all words from a given list?", "\"catdog\", [\"cat\",\"dog\"]", "true", "Mark each position that a valid cut can reach."],
  ["Fix the brackets", "M", "Return the fewest ( or ) to add so a string of parentheses is balanced.", "\"())(\"", "2", "Count open ones; a ) with none open needs an extra (."],
];
const N = KATAS.length;
const P = (light, dark) => ({ light, dark });
const { t, second, main, quiet, round, box, root, ground, ink, gray, muted, accent } = system({ ground: P("#C0D4FE", "#152448"), well: P("#A8C4FE", "#21335E"), ink: P("#111E3B", "#ECF2FE"), gray: P("#111E3BBF", "#ECF2FEB8"), accent: P("#1B3D9C", "#ADC7FF"), muted: P("#111E3BB8", "#ECF2FE9E") });
const EASY = P("#0F5A2A", "#8EE6A8"), MED = P("#7A3A00", "#FFC27A");

const view = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), off = ctx.state.day === today ? ctx.state.offset : 0, i = (((today + off) % N) + N) % N, k = KATAS[i];
  const open = ctx.state.hintDay === today && (ctx.state.hints || []).includes(i);
  return { today, off, i, k, open, easy: k[1] === "E", label: off === 0 ? "Today's kata" : "Kata " + (i + 1) + " of " + N };
};
const step = (ctx, by) => { const v = view(ctx); ctx.state.day = v.today; ctx.state.offset = by === 0 ? 0 : (((v.off + by) % N) + N) % N; };
// difficulty: a colored word with 1 or 2 bars
const level = (v, o = {}, size = 15) => HStack({ spacing: 6, label: v.easy ? "Easy" : "Medium", ...o }, HStack({ spacing: 3 }, Capsule({ fill: v.easy ? EASY : MED, width: 6, height: 14 }), Capsule({ fill: v.easy ? EASY : MED, width: 6, height: 14, opacity: v.easy ? 0.25 : 1 })),
  t(v.easy ? "Easy" : "Medium", size, "semibold", { color: v.easy ? EASY : MED }));
const END = { maxWidth: "infinity", frameAlign: "trailing" };
const code = (s, o = {}) => t(s, 13, "medium", { design: "monospaced", ...o });
const example = (v, o = {}) => box({ spacing: 8, maxWidth: "infinity", ...o }, HStack({ spacing: 6 }, second("In", 13, { width: 26, frameAlign: "leading" }), code(v.k[3], END)), HStack({ spacing: 6 }, second("Out", 13, { width: 26, frameAlign: "leading" }), code(v.k[4], { color: accent, ...END })));
const hintLine = (v, o = {}) => t(v.open ? "Hint: " + v.k[5] : "Hint hidden", 13, "regular", { color: v.open ? ink : muted, lineLimit: 2, height: 36, maxWidth: "infinity", frameAlign: "topLeading", ...o });
const hintBtn = (v, o = {}) => quiet(v.open ? "Hide" : "Hint", "hint", undefined, { icon: v.open ? "eye-slash" : "eye", width: 92, ...o });
const upcoming = (ctx, v, n) => VStack({ align: "leading", spacing: 0 }, t("Coming up", 17, "semibold", { height: 26 }),
  Array.from({ length: n }, (_, j) => { const k = KATAS[(((v.today + j + 1) % N) + N) % N]; return HStack({ spacing: 8, height: 32 }, second(sayDay(v.today + j + 1, ctx.locale, { weekday: "short" }), 15, { width: 44, frameAlign: "leading" }), t(k[0], 15, "semibold", { maxWidth: "infinity", frameAlign: "leading" }), second(k[1] === "E" ? "Easy" : "Medium", 13)); }));
const bar = v => HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, round("caret-left", "Previous kata", "prev"), hintBtn(v), round("arrow-counter-clockwise", "Back to today's kata", "today", undefined, { hidden: v.off === 0 }),
  main("Next", "next", undefined, { icon: "caret-right", maxWidth: "infinity" }));
const titleOf = (v, o = {}, fit = 17) => t(v.k[0], v.k[0].length <= fit ? 28 : 20, "bold", { padding: { top: 4 }, accentable: true, maxWidth: "infinity", frameAlign: "leading", ...o });
const kataBlock = (v, fit, top) => [HStack({ spacing: 8 }, level(v), Spacer(), second(v.label, 15)), titleOf(v, {}, fit),
  t(v.k[2], 15, "regular", { color: gray, lineLimit: 4, padding: { top: 8 }, maxWidth: "infinity", frameAlign: "leading" }), Spacer({ minLength: 12, maxHeight: top ? 16 : undefined }), example(v), Spacer({ minLength: 12, maxHeight: 12 }), hintLine(v)];

widget = {
  layout: 2,
  initialState: { day: null, offset: 0, hintDay: null, hints: [] },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    next(ctx) { step(ctx, 1); }, prev(ctx) { step(ctx, -1); }, today(ctx) { step(ctx, 0); },
    hint(ctx) { const v = view(ctx); if (ctx.state.hintDay !== v.today) { ctx.state.hintDay = v.today; ctx.state.hints = []; } const h = ctx.state.hints; ctx.state.hints = h.includes(v.i) ? h.filter(x => x !== v.i) : [...h, v.i]; },
  },
  leftOut: { small: ["prev", "today", "hint"], medium: ["today"] },
  render(ctx) {
    const f = ctx.family, v = view(ctx), col = { ...root, align: "leading", spacing: 0 };
    if (f === "small") return VStack(col, HStack({ spacing: 8, height: 36 }, level(v, { maxWidth: "infinity", frameAlign: "leading" }, 13),
      Button({ action: "next" }, Icon("caret-right", { label: "Next kata", font: 17, weight: "bold", color: ground, width: 36, height: 36, background: ink, clip: "circle", margin: { top: -4, trailing: -4 } }))),
      t(v.k[0], 17, "bold", { lineLimit: 3, padding: { top: 6 }, accentable: true, maxWidth: "infinity", frameAlign: "leading" }), Spacer({ minLength: 4 }), second(v.label, 13, { color: muted }));
    if (f === "medium") return HStack({ ...root, spacing: 12, align: "top" },
      VStack({ align: "leading", spacing: 0, ...FULL }, level(v), titleOf(v, { lineLimit: 1 }, 15), Spacer({ minLength: 4 }),
        v.open ? box({ height: 59, maxWidth: "infinity", cornerRadius: "concentric", padding: { horizontal: 8, vertical: 6 } }, t("Hint: " + v.k[5], 13, "regular", { lineLimit: 3, maxWidth: "infinity", frameAlign: "leading" }))
          : example(v, { height: 59, cornerRadius: "concentric", padding: { horizontal: 8, vertical: 10 } })),
      VStack({ spacing: 8, margin: { trailing: -4, top: -4, bottom: -4 } }, Button({ action: "next" }, Icon("caret-right", { label: "Next kata", font: 17, weight: "bold", color: ground, width: 36, height: 36, background: ink, clip: "circle" })),
        round(v.open ? "eye-slash" : "lightbulb", v.open ? "Hide hint" : "Show hint", "hint"), round("caret-left", "Previous kata", "prev")));
    if (f === "extraWide") return HStack({ ...root, spacing: 32, align: "top" }, VStack({ align: "leading", spacing: 0, ...FULL }, kataBlock(v, 19, true), Spacer()),
      VStack({ align: "leading", spacing: 0, ...FULL }, upcoming(ctx, v, 6), Spacer({ minLength: 12 }), bar(v)));
    return VStack(col, kataBlock(v, 17), f === "extraLarge" ? [Spacer({ minLength: 16 }), upcoming(ctx, v, 4)] : null, Spacer({ minLength: 8 }), bar(v));
  },
  extraWide: ctx => widget.render(ctx),
};
