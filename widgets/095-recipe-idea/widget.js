// Recipe Idea: one simple meal idea a day from a built-in list, with Another idea and Back to today's idea.
// All recipes are written for this widget. Meat and fish steps give safe inside temperatures; eggs are always cooked until set.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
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
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// Height a text needs when it wraps: lines at about 0.55 x the font per letter, 1.2 x the font per line, 3 pt between lines.
const tall = (text, width, font, most = 9) => { const per = Math.max(1, Math.floor(width / (font * 0.55))); let n = 1, cur = 0; for (const w of String(text).split(" ")) { const L = w.length + (cur ? 1 : 0); if (cur + L > per) { n++; cur = w.length; } else cur += L; } n = Math.min(n, most); return n * font * 1.2 + (n - 1) * 3; };
const { t, second, main, quiet, round, box, root, accent } = system({ ground: "#121214", well: "#232326", ink: "#FFFFFF", gray: "#FFFFFFB3", accent: "#FEC394", muted: "#FFFFFF8C" });
// [name, minutes, serves, vegetarian, meal, "amount;item|...", "step|..."]
const RECIPES = [
  ["Veggie Scramble", 15, 2, 1, "Breakfast", "4;eggs|1;bell pepper|2;scallions|1 cup;spinach|1 tbsp;butter", "Chop the pepper and scallions.|Soften them in butter over medium heat, 3 min.|Add the spinach and beaten eggs.|Stir gently until the eggs are fully set."],
  ["Overnight Oats", "Overnight", 1, 1, "Breakfast", "1/2 cup;rolled oats|1/2 cup;milk|1/4 cup;yogurt|1 tsp;honey|1/2 cup;berries", "Stir oats, milk, yogurt and honey in a jar, 5 min.|Cover and chill overnight.|Top with berries and eat cold."],
  ["Banana Pancakes", 25, 3, 1, "Breakfast", "1 cup;flour|2 tsp;baking powder|1 tbsp;sugar|1 cup;milk|1;egg|1;ripe banana|;butter", "Mash the banana, then whisk in milk and egg.|Stir in flour, baking powder and sugar.|Pour 1/4 cups onto a buttered pan over medium heat.|Flip when bubbles form; cook until set in the middle."],
  ["Avocado Egg Toast", 10, 2, 1, "Breakfast", "2 slices;bread|1;avocado|2;eggs|1/2;lemon|;salt, chili flakes", "Toast the bread.|Fry the eggs until whites and yolks are firm.|Mash avocado with lemon and salt; spread on toast.|Top each with an egg and chili flakes."],
  ["Breakfast Burritos", 15, 2, 1, "Breakfast", "2;large tortillas|4;eggs|1/2 cup;black beans|1/2 cup;shredded cheese|;salsa", "Warm the beans in a small pan.|Scramble the eggs until fully set.|Fill tortillas with eggs, beans, cheese and salsa.|Roll up and serve."],
  ["Yogurt Parfait", 5, 1, 1, "Breakfast", "3/4 cup;plain yogurt|1/2 cup;berries|1/3 cup;granola|1 tsp;honey", "Spoon half the yogurt into a glass.|Add half the berries and granola.|Repeat the layers and drizzle with honey."],
  ["French Toast", 20, 2, 1, "Breakfast", "4 slices;bread|2;eggs|1/2 cup;milk|1/2 tsp;cinnamon|;butter, maple syrup", "Whisk eggs, milk and cinnamon in a shallow dish.|Dip each slice for a few seconds a side.|Cook in butter, about 3 min a side, until set.|Serve with maple syrup."],
  ["Banana Toast", 5, 1, 1, "Breakfast", "2 slices;whole wheat bread|2 tbsp;peanut butter|1;banana|1 tsp;honey", "Toast the bread.|Spread with peanut butter.|Top with banana slices and a little honey."],
  ["Cheese Omelet", 10, 1, 1, "Breakfast", "2;eggs|1/4 cup;shredded cheddar|1 tsp;butter|;chives, salt", "Beat the eggs with a pinch of salt.|Pour into a buttered pan over medium heat.|When nearly set, add the cheese and fold over.|Cook 1 min more until set inside; add chives."],
  ["Baked Oatmeal", 40, 4, 1, "Breakfast", "2 cups;rolled oats|1 1/2 cups;milk|1;egg|1/4 cup;maple syrup|1 tsp;baking powder|1;apple", "Heat the oven to 375°F (190°C).|Dice the apple.|Mix it all in a greased 8-inch baking dish.|Bake 30 to 35 min, until set in the center."],
  ["Egg Muffins", 30, 3, 0, "Breakfast", "6;eggs|1/4 cup;milk|1/2 cup;diced ham|1/2 cup;shredded cheese|2;scallions", "Heat the oven to 350°F (175°C); grease 6 muffin cups.|Whisk eggs and milk; stir in ham, cheese, scallions.|Fill the cups; bake 20 min, until the centers are set."],
  ["Smoothie Bowl", 5, 1, 1, "Breakfast", "1;frozen banana|1/2 cup;frozen berries|1/2 cup;yogurt|;splash of milk|;granola", "Blend banana, berries, yogurt and milk until thick.|Pour into a bowl.|Top with granola."],
  ["Sweet Potato Hash", 30, 2, 1, "Breakfast", "1;sweet potato|1/2;onion|1;bell pepper|2 tbsp;oil|2;eggs|1 tsp;paprika", "Dice the vegetables.|Cook the potato in oil, covered, 10 min.|Add onion, pepper and paprika; cook 5 min.|Crack in the eggs, cover, and cook until fully set."],
  ["Apple Oatmeal", 10, 2, 1, "Breakfast", "1 cup;rolled oats|2 cups;milk or water|1;apple|1 tsp;cinnamon|1 tbsp;brown sugar", "Simmer the oats in milk for 5 min, stirring.|Grate in the apple; add cinnamon and sugar.|Cook 2 min more and serve."],
  ["Bacon Egg Sandwich", 15, 2, 0, "Breakfast", "2;English muffins|4 slices;bacon|2;eggs|2 slices;cheese", "Cook the bacon until crisp; drain.|Fry the eggs until the yolks are firm.|Toast the muffins.|Stack egg, cheese and bacon inside."],
  ["Caprese Sandwich", 10, 2, 1, "Lunch", "1;ciabatta loaf|8 oz;fresh mozzarella|2;tomatoes|;fresh basil|;olive oil, balsamic", "Split the bread and drizzle with olive oil.|Layer sliced mozzarella, tomato and basil.|Add a little balsamic, close, and cut in two."],
  ["Bean Quesadillas", 15, 2, 1, "Lunch", "4;flour tortillas|1 can;black beans|1 cup;shredded cheese|1/2 cup;corn|;salsa", "Drain and lightly mash the beans.|Spread on 2 tortillas; add cheese and corn; cover.|Cook in a dry pan, 3 min a side, until golden.|Cut into wedges and serve with salsa."],
  ["Tuna Salad Sandwich", 10, 2, 0, "Lunch", "1 can;tuna|2 tbsp;mayonnaise|1;celery stalk|1 tsp;lemon juice|4 slices;bread|;lettuce", "Drain the tuna and chop the celery.|Mix tuna, celery, mayo and lemon juice.|Spread on bread and add lettuce."],
  ["Chickpea Salad Wrap", 10, 2, 1, "Lunch", "1 can;chickpeas|2 tbsp;mayo or yogurt|1 tsp;mustard|1;celery stalk|2;tortillas|;lettuce", "Drain and mash the chickpeas with a fork.|Stir in mayo, mustard and chopped celery.|Spoon onto tortillas with lettuce and roll up."],
  ["Grilled Cheese & Soup", 25, 2, 1, "Lunch", "28 oz;crushed tomatoes|1 cup;veggie broth|1/2;onion|3 tbsp;butter|4 slices;bread|4 slices;cheddar", "Soften the onion in 1 tbsp butter, 5 min.|Add tomatoes and broth; simmer 15 min, then blend.|Butter the bread, add cheese, and grill 3 min a side."],
  ["Greek Salad", 15, 2, 1, "Lunch", "1;cucumber|2;tomatoes|1/4;red onion|1/2 cup;olives|1/2 cup;feta|;olive oil, vinegar, oregano", "Chop the cucumber, tomatoes and onion.|Toss with olives and crumbled feta.|Dress with oil, vinegar and a pinch of oregano."],
  ["Chicken Caesar Wrap", 25, 2, 0, "Lunch", "1;chicken breast|1 head;romaine|1/4 cup;parmesan|1/4 cup;bottled Caesar dressing|2;large tortillas", "Season the chicken and cook 6 to 7 min a side.|It is done at 165°F (74°C) inside; rest and slice.|Toss the romaine with dressing and parmesan.|Fill the tortillas and roll up."],
  ["Egg Salad Sandwich", 20, 2, 1, "Lunch", "4;eggs|2 tbsp;mayonnaise|1 tsp;mustard|;chives|4 slices;bread", "Cover eggs with water, boil, then simmer 10 to 12 min.|Cool in cold water, then peel and chop.|Mix with mayo, mustard and chives; spread on bread."],
  ["Lentil Soup", 40, 4, 1, "Lunch", "1 cup;lentils|1;onion|2;carrots|2;celery stalks|1 can;diced tomatoes|6 cups;veggie broth|1 tsp;cumin", "Chop the onion, carrots and celery.|Soften them in a little oil, 5 min.|Add lentils, tomatoes, broth and cumin.|Simmer 25 to 30 min, until the lentils are tender."],
  ["Pasta Salad", 20, 4, 1, "Lunch", "8 oz;short pasta|1 cup;cherry tomatoes|1;cucumber|1/2 cup;olives|1/2 cup;feta|1/3 cup;Italian dressing", "Cook the pasta, then rinse under cold water.|Halve the tomatoes and dice the cucumber.|Toss everything with the dressing."],
  ["Hummus Pita", 10, 2, 1, "Lunch", "2;pitas|1/2 cup;hummus|1;cucumber|1;tomato|1;carrot|;lettuce", "Warm the pitas.|Spread hummus inside.|Fill with sliced cucumber, tomato, carrot and lettuce."],
  ["Turkey Club", 10, 2, 0, "Lunch", "6 slices;bread|6 oz;sliced turkey|4 slices;cooked bacon|1;tomato|;lettuce, mayonnaise", "Toast the bread and spread with mayo.|Layer turkey, bacon, lettuce and tomato in 2 decks.|Stack, cut in quarters, and hold with picks."],
  ["Rice and Bean Bowl", 15, 2, 1, "Lunch", "2 cups;cooked rice|1 can;black beans|1/2 cup;corn|1;avocado|;salsa, lime", "Warm the beans and corn together.|Spoon over the rice.|Top with avocado, salsa and a squeeze of lime."],
  ["Minestrone", 40, 4, 1, "Lunch", "1;onion|2;carrots|1 can;diced tomatoes|1 can;white beans|4 cups;veggie broth|1/2 cup;small pasta", "Soften chopped onion and carrots in oil, 5 min.|Add tomatoes and broth; simmer 10 min.|Add beans and pasta; cook until tender, 10 min."],
  ["Chicken Noodle Soup", 35, 4, 0, "Lunch", "1 lb;chicken thighs|1;onion|2;carrots|2;celery stalks|6 cups;chicken broth|2 cups;egg noodles", "Simmer chicken, chopped vegetables and broth, 20 min.|Check the chicken is at 165°F (74°C); shred it.|Add the noodles and cook 7 min more."],
  ["Veggie Fried Rice", 20, 2, 1, "Lunch", "2 cups;cold cooked rice|2;eggs|1 cup;frozen peas and carrots|2;scallions|2 tbsp;soy sauce|1 tbsp;oil", "Scramble the eggs in oil until set; set aside.|Fry the peas and carrots 3 min.|Add the rice and fry 4 min, stirring.|Stir in soy sauce, eggs and sliced scallions."],
  ["Black Bean Corn Salad", 10, 4, 1, "Lunch", "1 can;black beans|1 1/2 cups;corn|1;bell pepper|1/4;red onion|1;lime|2 tbsp;olive oil", "Drain and rinse the beans.|Dice the pepper and onion.|Toss everything with lime juice, oil and salt."],
  ["Pita Pizzas", 15, 2, 1, "Lunch", "2;pitas|1/2 cup;pizza sauce|1 cup;shredded mozzarella|1 cup;sliced vegetables", "Heat the oven to 425°F (220°C).|Spread sauce on the pitas; add cheese and vegetables.|Bake 8 to 10 min, until the cheese bubbles."],
  ["Baked Potato Bar", 70, 4, 1, "Dinner", "4;russet potatoes|2 cups;broccoli|1 cup;shredded cheese|2;scallions|;sour cream, butter", "Heat the oven to 425°F (220°C).|Prick the potatoes and bake 50 to 60 min.|Steam the broccoli for the last 5 min.|Split the potatoes and add the toppings."],
  ["Spaghetti Marinara", 25, 4, 1, "Dinner", "1 lb;spaghetti|28 oz;crushed tomatoes|3;garlic cloves|3 tbsp;olive oil|;basil, parmesan", "Cook sliced garlic in oil over low heat, 1 min.|Add tomatoes and simmer 15 min; season.|Boil the spaghetti and toss with the sauce.|Top with basil and parmesan."],
  ["Sheet Pan Chicken", 40, 4, 0, "Dinner", "1 1/2 lb;chicken thighs|1 lb;baby potatoes|2 cups;broccoli|3 tbsp;olive oil|;garlic powder, paprika", "Heat the oven to 425°F (220°C).|Toss halved potatoes with oil; roast 10 min.|Add seasoned chicken and broccoli; roast 20 to 25 min.|The chicken is done at 165°F (74°C) inside."],
  ["Black Bean Tacos", 20, 4, 1, "Dinner", "2 cans;black beans|1 tsp;cumin|1 tsp;chili powder|8;corn tortillas|2 cups;shredded cabbage|;salsa, lime", "Warm the beans with the spices and a splash of water.|Mash them a little and season.|Fill warm tortillas with beans, cabbage and salsa."],
  ["Beef Tacos", 20, 4, 0, "Dinner", "1 lb;ground beef|1 tbsp;chili powder|1 tsp;cumin|8;taco shells|;lettuce, cheese, salsa", "Brown the beef, breaking it up, to 160°F (71°C).|Drain; stir in the spices and 1/4 cup water.|Simmer 3 min.|Fill the shells and add toppings."],
  ["Veggie Stir-Fry", 25, 3, 1, "Dinner", "1 cup;rice|2 cups;broccoli|1;bell pepper|1;carrot|2;garlic cloves|3 tbsp;soy sauce|1 tsp;cornstarch", "Cook the rice.|Stir-fry sliced vegetables and garlic in oil, 5 min.|Mix soy sauce, cornstarch and 1/4 cup water; add.|Stir until glossy, 1 min; serve over rice."],
  ["Chicken Stir-Fry", 25, 3, 0, "Dinner", "1 lb;chicken breast|2 cups;broccoli|1;bell pepper|3 tbsp;soy sauce|2;garlic cloves|1 cup;rice", "Cook the rice.|Stir-fry bite-size chicken in oil to 165°F (74°C).|Add the vegetables and garlic; cook 4 min.|Stir in soy sauce and serve over rice."],
  ["Baked Salmon", 25, 2, 0, "Dinner", "2;salmon fillets|2 cups;green beans|2 tbsp;olive oil|1;lemon|2;garlic cloves", "Heat the oven to 400°F (200°C).|Toss the beans with oil and garlic on a sheet pan.|Add the salmon, season, and top with lemon slices.|Bake 12 to 15 min, until 145°F (63°C) inside."],
  ["Chickpea Curry", 35, 4, 1, "Dinner", "1;onion|2 tbsp;curry powder|1 can;chickpeas|1 can;coconut milk|1 can;diced tomatoes|2 cups;spinach|;rice", "Soften chopped onion in oil, 5 min; add curry powder.|Add chickpeas, coconut milk and tomatoes.|Simmer 15 min; stir in spinach until wilted.|Serve over rice."],
  ["Turkey Chili", 45, 4, 0, "Dinner", "1 lb;ground turkey|1;onion|2 tbsp;chili powder|1 can;kidney beans|1 can;diced tomatoes|1 cup;broth", "Brown the turkey and chopped onion to 165°F (74°C).|Stir in chili powder, beans, tomatoes and broth.|Simmer 25 min, stirring now and then."],
  ["Veggie Chili", 40, 4, 1, "Dinner", "1;onion|1;bell pepper|2 tbsp;chili powder|2 cans;beans|1 can;diced tomatoes|1 cup;corn", "Soften chopped onion and pepper in oil, 5 min.|Add the chili powder; stir 1 min.|Add beans, tomatoes and corn.|Simmer 25 min, until thick."],
  ["Pesto Pasta with Peas", 15, 4, 1, "Dinner", "1 lb;pasta|1/2 cup;jarred pesto|1 cup;frozen peas|;parmesan", "Boil the pasta; add the peas for the last 2 min.|Save 1/2 cup of the water, then drain.|Toss with pesto and a little pasta water.|Top with parmesan."],
  ["Mac and Cheese", 25, 4, 1, "Dinner", "8 oz;elbow pasta|2 tbsp;butter|2 tbsp;flour|2 cups;milk|2 cups;shredded cheddar", "Cook the pasta and drain.|Melt butter, whisk in the flour, and cook 1 min.|Whisk in the milk; simmer until thick, 3 to 4 min.|Stir in the cheese until smooth, then the pasta."],
  ["Pork Chops", 25, 2, 0, "Dinner", "2;boneless pork chops|1 tbsp;oil|1 cup;applesauce|;salt and pepper|;green salad", "Season the chops with salt and pepper.|Sear in oil, 4 to 5 min a side, to 145°F (63°C).|Rest 3 min.|Serve with applesauce and salad."],
  ["Garlic Butter Shrimp", 20, 3, 0, "Dinner", "1 lb;peeled shrimp|4;garlic cloves|2 tbsp;butter|1;lemon|;parsley|1 cup;rice", "Cook the rice.|Melt the butter and cook the garlic 30 seconds.|Add shrimp; cook 2 min a side, until pink and opaque.|Add lemon juice and parsley; serve over rice."],
  ["Veggie Fajitas", 25, 4, 1, "Dinner", "2;bell peppers|1;onion|1;zucchini|1 tsp;cumin|1 tsp;chili powder|8;tortillas|;sour cream, salsa", "Slice the vegetables into strips.|Cook in oil over high heat with the spices, 8 min.|Warm the tortillas and fill."],
  ["Chicken Fajitas", 25, 4, 0, "Dinner", "1 lb;chicken breast|2;bell peppers|1;onion|1 tsp;cumin|1 tsp;chili powder|8;tortillas", "Slice the chicken and vegetables into strips.|Cook chicken with spices to 165°F (74°C), 6 to 8 min.|Add the vegetables and cook 5 min more.|Fill warm tortillas."],
  ["Stuffed Peppers", 45, 4, 1, "Dinner", "4;bell peppers|1 cup;cooked rice|1 can;black beans|1 cup;salsa|1 cup;shredded cheese", "Heat the oven to 375°F (190°C).|Cut the tops off the peppers and take out the seeds.|Mix rice, beans, salsa and half the cheese; fill.|Bake covered 30 min; add cheese, bake 10 more."],
  ["Baked Ziti", 45, 6, 1, "Dinner", "1 lb;ziti|24 oz;marinara sauce|1 cup;ricotta|2 cups;shredded mozzarella|1/4 cup;parmesan", "Heat the oven to 375°F (190°C).|Cook the ziti 2 min short of done; drain.|Mix with sauce and ricotta; top with the cheeses.|Bake 20 to 25 min, until bubbling."],
  ["Lemon Herb Chicken", 40, 4, 0, "Dinner", "1 1/2 lb;boneless chicken thighs|1;lemon|2;garlic cloves|1 tsp;dried oregano|2 tbsp;olive oil|;rice", "Heat the oven to 425°F (220°C).|Toss the chicken with lemon, garlic, oregano and oil.|Roast 20 to 25 min, to 165°F (74°C) inside.|Serve over rice with the pan juices."],
  ["Eggs in Tomato Sauce", 30, 3, 1, "Dinner", "1;onion|1;bell pepper|28 oz;crushed tomatoes|1 tsp;cumin|1 tsp;paprika|6;eggs|;crusty bread", "Soften chopped onion and pepper in oil, 5 min.|Add tomatoes and spices; simmer 10 min.|Make 6 wells and crack in the eggs.|Cover; cook until the eggs are fully set, 8 to 10 min."],
  ["Crispy Tofu Bowl", 30, 3, 1, "Dinner", "14 oz;firm tofu|2 tbsp;cornstarch|2 tbsp;oil|3 tbsp;soy sauce|1 tbsp;honey|2 cups;broccoli|;rice", "Press and cube the tofu; toss with cornstarch.|Fry in oil until crisp, 8 to 10 min.|Steam the broccoli.|Toss tofu with soy and honey; serve over rice."],
  ["Fish Tacos", 25, 4, 0, "Dinner", "1 lb;cod fillets|1 tsp;chili powder|8;tortillas|2 cups;shredded cabbage|1;lime|;sour cream", "Season the fish with chili powder and salt.|Cook in oil 3 to 4 min a side, to 145°F (63°C).|Flake into warm tortillas.|Add cabbage, sour cream and lime."],
  ["Mushroom Risotto", 40, 4, 1, "Dinner", "1 1/2 cups;arborio rice|8 oz;mushrooms|1;onion|5 cups;hot veggie broth|1/2 cup;parmesan|2 tbsp;butter", "Cook sliced mushrooms and onion in butter, 6 min.|Stir in the rice for 1 min.|Add broth a ladle at a time, stirring, about 20 min.|Stir in the parmesan when creamy."],
  ["Sausage and Peppers", 30, 4, 0, "Dinner", "4;Italian sausages|2;bell peppers|1;onion|1 tbsp;oil|4;sandwich rolls", "Brown the sausages in oil, 8 min.|Add sliced peppers and onion; cover.|Cook until the sausages reach 160°F (71°C).|Serve in the rolls."],
  ["Peanut Noodles", 20, 4, 1, "Dinner", "8 oz;spaghetti|1/4 cup;peanut butter|3 tbsp;soy sauce|1 tbsp;honey|1;cucumber|2;scallions", "Cook the spaghetti and drain.|Whisk peanut butter, soy, honey and 1/4 cup hot water.|Toss with the noodles.|Top with sliced cucumber and scallions."],
  ["Veggie Couscous", 35, 4, 1, "Dinner", "1 cup;couscous|1;zucchini|1;bell pepper|1;red onion|1 can;chickpeas|3 tbsp;olive oil|1;lemon", "Heat the oven to 425°F (220°C).|Roast chopped vegetables and chickpeas in oil, 25 min.|Soak the couscous in 1 1/4 cups boiling water, 5 min.|Fluff, mix in the vegetables, and add lemon juice."],
  ["Beef and Broccoli", 25, 3, 0, "Dinner", "1 lb;flank steak|3 cups;broccoli|3 tbsp;soy sauce|1 tbsp;brown sugar|1 tsp;cornstarch|;rice", "Slice the steak thin across the grain.|Sear in hot oil to 145°F (63°C); set aside.|Cook the broccoli 4 min, then add the beef.|Add soy, sugar, cornstarch, 1/4 cup water; stir 1 min."],
  ["Bean Enchiladas", 40, 4, 1, "Dinner", "8;tortillas|1 can;refried beans|2 cups;shredded cheese|10 oz;enchilada sauce|2;scallions", "Heat the oven to 375°F (190°C).|Fill tortillas with beans and half the cheese; roll.|Cover with sauce and the rest of the cheese.|Bake 20 min; top with scallions."],
  ["Potato Leek Soup", 40, 4, 1, "Dinner", "3;leeks|2 lb;potatoes|2 tbsp;butter|4 cups;veggie broth|1/2 cup;milk", "Slice the leeks and rinse them well.|Soften them in butter, 8 min.|Add diced potatoes and broth; simmer 20 min.|Blend, stir in the milk, and season."],
  ["Turkey Burgers", 20, 4, 0, "Dinner", "1 lb;ground turkey|1/4 cup;breadcrumbs|1 tsp;garlic powder|4;buns|;lettuce, tomato", "Mix turkey, breadcrumbs, garlic powder and salt.|Shape 4 patties.|Cook 5 to 6 min a side, to 165°F (74°C).|Serve on buns with lettuce and tomato."],
  ["Tortellini Soup", 25, 4, 1, "Dinner", "9 oz;cheese tortellini|1 can;diced tomatoes|4 cups;veggie broth|2 cups;spinach|2;garlic cloves|;parmesan", "Cook the garlic in a little oil, 1 min.|Add tomatoes and broth; bring to a boil.|Add tortellini; cook as the package says.|Stir in spinach until wilted; top with parmesan."],
].map(([name, mins, serves, veg, meal, ing, steps]) => ({ name, mins, serves, veg: !!veg, meal, ing: ing.split("|").map(x => x.split(";")), steps: steps.split("|") }));
const N = RECIPES.length;
const pick = (day, k) => RECIPES[((day * 37 + k * 7) % N + N) % N];   // 37 and 7 share no factor with N, so Another idea runs through all before a repeat
const time = r => (typeof r.mins === "string" ? r.mins : r.mins >= 60 ? Math.floor(r.mins / 60) + " hr" + (r.mins % 60 ? " " + (r.mins % 60) + " min" : "") : r.mins + " min");
const stateOf = ctx => { const day = dayOf(ctx.now, ctx.timeZone), p = (ctx.state.picks || {})[ctx.family]; return { day, k: p && p.day === day ? p.k : 0 }; };

widget = {
  layout: 2,
  initialState: { picks: {} }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },   // a new idea at midnight
  actions: {
    another(ctx) { const s = stateOf(ctx); ctx.state.picks = { ...(ctx.state.picks || {}), [ctx.family]: { day: s.day, k: s.k + 1 } }; },
    back(ctx) { const p = { ...(ctx.state.picks || {}) }; delete p[ctx.family]; ctx.state.picks = p; },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, s = stateOf(ctx), r = pick(s.day, s.k), today = s.k === 0, col = { ...root, align: "leading", spacing: 0 }, CH = ctx.height - 40;
    const leaf = r.veg ? Icon("leaf", { font: 17, style: "fill", color: accent, label: "Vegetarian" }) : null;
    const items = r.ing.map(([a, x]) => (a ? a + " " : "") + x).join(", "), serves = "Serves " + r.serves, gap = h => Spacer({ minLength: h, maxHeight: h });
    const kind = HStack({ spacing: 6, ...LEFT }, second(r.meal, 15), r.veg ? HStack({ spacing: 4 }, leaf, t("Vegetarian", 15, "semibold", { color: accent })) : null);
    const back = o => round("arrow-counter-clockwise", "Back to today's idea", "back", undefined, { hidden: today, ...o });
    const num = (i, font) => t(i + 1, font, "bold", { color: accent, width: font > 13 ? 14 : 12, frameAlign: "leading" });
    const step = (x, i, font, h) => HStack({ align: "top", spacing: 8, height: h, ...LEFT, frameAlign: "topLeading" }, num(i, font), t(x, font, "regular", { lineLimit: 2, ...LEFT }));
    const steps = (font, slot) => VStack({ align: "leading", spacing: 8, height: slot * 4 + 24, ...LEFT, frameAlign: "topLeading" }, r.steps.map((x, i) => step(x, i, font, slot)));
    const ingredients = (lines, o) => second(items, 13, { lineLimit: lines, height: lines * 15.6 + (lines - 1) * 3, ...LEFT, frameAlign: "topLeading", ...o });
    const buttons = HStack({ spacing: 8, height: 40, margin: { horizontal: -4 } }, main("Another idea", "another", undefined, { maxWidth: "infinity" }), quiet("Today's idea", "back", undefined, { hidden: today, height: 40 }));
    // What comes next: tomorrow's idea, in a box of fixed height.
    const tomorrow = corner => { const n = pick(s.day + 1, 0);
      return box({ spacing: 6, height: 86, maxWidth: "infinity", ...(corner ? { cornerRadius: "concentric" } : { margin: { horizontal: -4 } }), padding: { horizontal: corner ? 12 : 16, vertical: 12 } }, second("Tomorrow's idea", 13), HStack({ spacing: 6 }, t(n.name, 15, "semibold"), n.veg ? Icon("leaf", { font: 17, style: "fill", color: accent, label: "Vegetarian" }) : null), second(n.meal + " · " + time(n) + " · serves " + n.serves, 13)); };
    // The motif: a kitchen timer ring. Its arc is the cooking time as a share of 1 hour, full at 1 hour or more.
    const ring = (d, font) => { const n = typeof r.mins === "number", lw = d > 60 ? 6 : 5;
      return ZStack({ width: d, height: d, label: n ? "About " + time(r) : "Chill overnight" }, Circle({ stroke: { color: "#FFFFFF", opacity: 0.16 }, lineWidth: lw }), Circle({ trim: [0, n ? Math.min(r.mins, 60) / 60 : 1], stroke: accent, lineWidth: lw, lineCap: "round", rotation: -90 }),
        n ? VStack({ spacing: 4 }, t(r.mins, font, "bold", { accentable: true }), second("min", 15)) : Icon("moon", { font: 28, style: "fill", color: accent })); };
    if (f === "small") return VStack(col, t(r.name, 17, "bold", { lineLimit: 2, minScale: 0.85, accentable: true, ...LEFT }), HStack({ spacing: 4, padding: { top: 4 } }, second(time(r), 15), leaf), Spacer({ minLength: 8 }),
      HStack({ spacing: 8, margin: { leading: -4, bottom: -4 } }, main("Another", "another", undefined, { font: 13, height: 36, padding: { horizontal: 10 }, maxWidth: "infinity" }), back()));
    if (f === "medium") return HStack({ ...root, spacing: 14, align: "top" },
      VStack({ align: "leading", spacing: 8, width: 72, maxHeight: "infinity" }, ring(72, 28), Spacer({ minLength: 0 }), HStack({ spacing: 8, margin: { bottom: -4 } }, round("shuffle", "Another idea", "another", undefined, { frameAlign: "leading" }), back())),
      VStack({ align: "leading", spacing: 0, ...FULL }, HStack({ spacing: 6 }, t(r.name, 17, "bold", { minScale: 0.8, ...LEFT }), leaf),
        second(r.ing.map(x => x[1]).join(", "), 15, { lineLimit: 4, padding: { top: 6 }, ...LEFT }), Spacer({ minLength: 0 })));
    const label = VStack({ align: "leading", spacing: 6, ...LEFT }, kind, t(r.name, 20, "bold", { minScale: 0.8, ...LEFT }), second(serves, 15));
    if (f === "extraWide") return HStack({ ...root, spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 0, ...FULL }, HStack({ spacing: 14, height: 72 }, ring(72, 28), VStack({ align: "leading", spacing: 6, ...LEFT }, kind, second(serves, 15))),
        gap(12), t(r.name, 28, "bold", { lineLimit: 2, height: 70, ...LEFT, frameAlign: "topLeading" }), gap(10), ingredients(4), Spacer({ minLength: 12 }), VStack({ margin: { bottom: -4 } }, buttons)),
      VStack({ align: "leading", spacing: 0, ...FULL }, second("Steps", 13, { height: 16 }), gap(10), steps(15, 40), Spacer({ minLength: 12 }), tomorrow(true)));
    if (f === "extraLarge") return VStack(col, HStack({ spacing: 14, height: 72 }, ring(72, 28), label), gap(12), ingredients(4), gap(12), steps(15, 40), Spacer({ minLength: 12 }), tomorrow(), gap(16), buttons);
    const rh = (CH - 72 - 12 - 71 - 12) / 4;
    return VStack(col, HStack({ spacing: 14, height: 72 }, ring(72, 28), VStack({ align: "leading", spacing: 6, ...LEFT }, HStack({ height: 32, spacing: 8 }, HStack({ spacing: 4, ...LEFT }, second(serves, 15), leaf),
        HStack({ spacing: 8, margin: { top: -4, trailing: -4 } }, round("shuffle", "Another idea", "another"), back({ frameAlign: "trailing" }))), t(r.name, 20, "bold", { minScale: 0.8, ...LEFT }))),
      gap(12), ingredients(4), gap(12), List({ id: "steps", spacing: 0 }, r.steps.map((x, i) => step(x, i, 13, rh))));
  },
};
