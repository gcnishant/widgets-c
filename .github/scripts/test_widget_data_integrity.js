// Regression tests for budget and bill accounting. No native runtime or network is required.
// Run from the repo root: node --test .github/scripts/test_widget_data_integrity.js
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ROOT = process.env.WIDGET_TEST_ROOT || path.resolve(__dirname, "../..");
const NOW = Date.parse("2026-12-19T20:00:00-05:00");
const clone = value => JSON.parse(JSON.stringify(value));
const budget = spent => ({ budget: 1000, currency: "USD", weekStarts: "sunday", spent });
const bill = (name, due = "2026-12-19", amount = "$10", every = "") => ({ name, due, amount, every });
const day = value => Date.parse(value + "T00:00:00Z") / 86400000;
function loadWidget(folder, data) {
  const box = { storage: { get: (_, fallback) => data ?? fallback } };
  for (const name of "Text VStack HStack ZStack Spacer Icon Button Link Gauge Dots Path Capsule Circle Rectangle RoundedRectangle Ellipse Grid GridRow Chart List Header Group Progress".split(" ")) {
    box[name] = (...args) => ({ name, args });
  }
  vm.createContext(box);
  const src = fs.readFileSync(path.join(ROOT, "widgets", folder, "widget.js"), "utf8");
  vm.runInContext(src, box);
  const widget = box.widget, ctx = { state: clone(widget.initialState), now: NOW, timeZone: "America/New_York", locale: "en-US", units: { hours: 12, system: "us" }, width: 342, height: 162, family: "medium" };
  box.ctx = ctx;
  return { ctx, widget, load: () => widget.load(ctx), set: input => { data = input; }, run: expr => clone(vm.runInContext(expr, box)) };
}
const spend = data => loadWidget("028-safe-to-spend", data);
const bills = list => loadWidget("014-bills-due", { bills: list });
const pay = x => { const key = x.run("due(ctx)[0].key"); x.widget.actions.pay(x.ctx, { key }); return key; };
test("quick spends retain every in-week amount and Undo", async () => {
  const x = spend(budget([])); await x.load();
  for (let i = 0; i < 61; i++) x.widget.actions.add(x.ctx, { k: 0 });
  assert.equal(x.run("model(ctx).spent"), 305);
  assert.equal(x.run("model(ctx).left"), 695);
  assert.equal(x.run("model(ctx).list.length"), 61);
  for (let i = 0; i < 61; i++) x.widget.actions.undo(x.ctx);
  assert.equal(x.run("model(ctx).spent"), 0);
});
test("feed totals include all 201 entries, local quick adds and reloads", async () => {
  const entries = Array.from({ length: 201 }, () => ({ day: "2026-12-19", amount: 2 }));
  const x = spend(budget(entries)); await x.load();
  assert.equal(x.run("model(ctx).spent"), 402);
  x.widget.actions.add(x.ctx, { k: 1 }); await x.load();
  assert.equal(x.run("model(ctx).spent"), 412);
  x.widget.actions.undo(x.ctx);
  assert.equal(x.run("model(ctx).spent"), 402);
  // Receipt presentation remains bounded without changing totals.
  assert.equal(x.run("model(ctx).list.length"), 201);
  x.ctx.family = "large"; x.ctx.height = 354; assert.ok(x.widget.render(x.ctx));
});
test("week rollover excludes old feed and taps; Undo cannot remove last week's spend", async () => {
  const x = spend(budget([{ day: "2026-12-19", amount: 10 }, { day: "2026-12-20", amount: 3 }]));
  await x.load(); x.widget.actions.add(x.ctx, { k: 0 });
  assert.equal(x.run("model(ctx).spent"), 15);
  x.ctx.now = Date.parse("2026-12-20T00:01:00-05:00");
  assert.equal(x.run("model(ctx).spent"), 3);
  x.widget.actions.undo(x.ctx);
  assert.equal(x.run("model(ctx).spent"), 3);
  x.widget.actions.add(x.ctx, { k: 0 });
  assert.equal(x.run("model(ctx).spent"), 8);
});
test("invalid calendar spend dates are rejected; leap days work", async () => {
  const x = spend(budget([{ day: "2028-02-30", amount: 8 }, { day: "2028-02-29", amount: 5 }]));
  x.ctx.now = Date.parse("2028-03-01T12:00:00-05:00"); await x.load();
  assert.equal(x.ctx.state.d.spent.length, 1);
  assert.equal(x.run("model(ctx).spent"), 5);
});
test("distinct same-name, same-date bills survive payment, reorder and Undo", async () => {
  const a = bill("Insurance"), b = bill("Insurance", "2026-12-19", "$20");
  const x = bills([a, b]); await x.load(); pay(x);
  assert.deepEqual(x.run("due(ctx).map(b => b.amount)"), ["$20"]);
  x.set({ bills: [b, a] }); await x.load();
  assert.deepEqual(x.run("due(ctx).map(b => b.amount)"), ["$20"]);
  x.widget.actions.undo(x.ctx); assert.equal(x.run("due(ctx).length"), 2);
});
test("identical rows are distinct and paying cannot hide both", async () => {
  const a = bill("Insurance"), x = bills([a, a]); await x.load();
  assert.equal(new Set(x.run("due(ctx).map(b => b.key)")).size, 2);
  pay(x); await x.load(); assert.equal(x.run("due(ctx).length"), 1);
  x.widget.actions.undo(x.ctx); assert.equal(x.run("due(ctx).length"), 2);
});
test("stable explicit ID retains payment across name and amount edits", async () => {
  const a = { ...bill("Insurance"), id: "insurance-a" }, x = bills([a]); await x.load(); pay(x);
  x.set({ bills: [{ ...a, name: "Renamed", amount: "$25" }] }); await x.load();
  assert.equal(x.run("due(ctx).length"), 0);
  x.widget.actions.undo(x.ctx); assert.equal(x.run("due(ctx)[0].name"), "Renamed");
});
test("paid one-time bill more than 400 days old remains paid after reload", async () => {
  const x = bills([bill("Old", "2025-01-01")]); await x.load(); pay(x); await x.load();
  assert.equal(x.run("due(ctx).length"), 0);
  x.widget.actions.undo(x.ctx); assert.equal(x.run("due(ctx).length"), 1);
});
test("legacy unambiguous one-time payment migrates without losing Undo", async () => {
  const a = bill("Old|bill", "2025-01-01");
  const x = bills([a]), key = a.name + "|" + day(a.due);
  x.ctx.state = { bills: [a], paid: { [key]: true }, undo: [key] };
  await x.load(); assert.equal(x.run("due(ctx).length"), 0);
  x.widget.actions.undo(x.ctx); assert.equal(x.run("due(ctx).length"), 1);
});
test("ambiguous legacy payment is not applied to either duplicate", async () => {
  const a = bill("Insurance"), b = { ...a, amount: "$20" }, x = bills([a, b]), key = a.name + "|" + day(a.due);
  x.ctx.state = { bills: [a, b], paid: { [key]: true }, undo: [key] };
  await x.load(); assert.equal(x.run("due(ctx).length"), 2);
  assert.equal(x.ctx.state.undo.length, 0);
});
test("legacy ambiguous payment does not transfer to surviving same-name bill", async () => {
  const a = bill("Insurance"), b = { ...a, amount: "$20" }, x = bills([b]), key = a.name + "|" + day(a.due);
  x.ctx.state = { bills: [a, b], paid: { [key]: true }, undo: [key] };
  await x.load(); assert.equal(x.run("due(ctx).length"), 1);
});
test("invalid bill dates are rejected and leap dates are preserved", async () => {
  const x = bills([bill("Bad", "2026-02-30"), bill("Leap", "2028-02-29"), bill("Bad month", "2026-13-01"), bill("Bad type", 123)]);
  await x.load(); assert.deepEqual(x.run("due(ctx).map(b => b.name)"), ["Leap"]);
});
test("recurring bill advances to next occurrence, clamps month end, reloads and undoes", async () => {
  const x = bills([bill("Rent", "2027-01-31", "$10", "month")]); await x.load();
  const key = pay(x);
  assert.equal(x.run("due(ctx)[0].day"), day("2027-02-28"));
  x.widget.actions.pay(x.ctx, { key }); // repeat/stale tap must not pay another occurrence
  await x.load(); assert.equal(x.run("due(ctx)[0].day"), day("2027-02-28"));
  x.widget.actions.undo(x.ctx); assert.equal(x.run("due(ctx)[0].day"), day("2027-01-31"));
});
test("weekly recurring bill older than 800 weeks is still visible", async () => {
  const x = bills([bill("Weekly", "2000-01-01", "$10", "week")]); await x.load();
  const due = x.run("due(ctx)[0]"); assert.ok(due.left >= -60 && due.left <= 7);
});
test("all 31 valid bills remain visible, including after one is paid", async () => {
  const x = bills(Array.from({ length: 31 }, (_, i) => bill("Bill " + i))); await x.load();
  assert.equal(x.run("due(ctx).length"), 31); pay(x); assert.equal(x.run("due(ctx).length"), 30);
});
test("ambiguous duplicate removal does not hide the remaining bill", async () => {
  const a = bill("Insurance"), x = bills([a, a]); await x.load(); pay(x);
  x.set({ bills: [a] }); await x.load();
  assert.equal(x.run("due(ctx).length"), 1);
  assert.equal(x.ctx.state.undo.length, 0);
});
test("growing an indistinguishable group requires payment reconfirmation", async () => {
  const a = bill("Insurance"), x = bills([a]); await x.load(); pay(x);
  x.set({ bills: [a, a] }); await x.load();
  assert.equal(x.run("due(ctx).length"), 2);
});
test("removing one explicitly identified duplicate preserves the other's unpaid status", async () => {
  const a = {...bill("Insurance"), id: "a"}, b = {...a, id: "b"}, x = bills([a,b]); await x.load(); pay(x);
  x.set({bills:[b]}); await x.load(); assert.deepEqual(x.run("due(ctx).map(b => b.id)"), ["b"]);
});
test("balance display preserves cents even above $100", async () => {
  const x = spend({...budget([{ day: "2026-12-19", amount: 0.25 }]), budget: 150.75}); await x.load();
  assert.equal(x.run("model(ctx).left"), 150.5);
  assert.equal(x.run("money(ctx,model(ctx).left)"), "$150.50");
});
test("daily estimate is rounded down without overstating remaining balance", async () => {
  const x = spend({...budget([]), budget: 10}); x.ctx.now = Date.parse("2026-12-13T12:00:00-05:00"); await x.load();
  assert.equal(x.run("model(ctx).perDay"), 1.42);
  assert.ok(x.run("model(ctx).perDay * model(ctx).w.left <= model(ctx).left"));
});
test("malformed spend date suffixes are rejected", async () => {
  const x = spend(budget([{ day: "2026-12-19nonsense", amount: 9 }, {day:"2026-12-19", amount:2}])); await x.load();
  assert.equal(x.run("model(ctx).spent"), 2);
});

test("adding a stable ID to one unchanged paid bill retains the mark and Undo", async () => {
  const a = bill("Insurance"), x = bills([a]); await x.load(); pay(x);
  x.set({ bills: [{...a, id: "insurance"}] }); await x.load();
  assert.equal(x.run("due(ctx).length"), 0);
  x.widget.actions.undo(x.ctx); assert.deepEqual(x.run("due(ctx).map(b => b.id)"), ["insurance"]);
});
test("adding IDs to only part of an indistinguishable group does not transfer an ambiguous mark", async () => {
  const a = bill("Insurance"), x = bills([a,a]); await x.load(); pay(x);
  x.set({ bills: [{...a, id: "insurance"}, a] }); await x.load();
  assert.equal(x.run("due(ctx).length"), 2);
});

test("decimal half-cent inputs round predictably and totals use integer cents", async () => {
  const x = spend({...budget([{ day: "2026-12-19", amount: 1.005 }, { day: "2026-12-19", amount: 0.1 }]), budget: 10.075});
  await x.load();
  assert.equal(x.run("model(ctx).budget"), 10.08);
  assert.equal(x.run("model(ctx).spent"), 1.11);
  assert.equal(x.run("model(ctx).left"), 8.97);
});

test("a positive budget that rounds to zero cannot produce a zero-capacity gauge", async () => {
  const x = spend({...budget([]), budget: 0.001}); await x.load();
  assert.equal(x.run("model(ctx).state"), "invalid");
  assert.equal(x.run("model(ctx).left"), null);
  assert.match(JSON.stringify(x.widget.lockScreen.circular(x.ctx)), /Check amounts/);
});

test("unsafe or malformed in-week amounts suppress the balance on all surfaces", async () => {
  for (const amount of [Number.MAX_VALUE, 0.001, -1, "20", null]) {
    const x = spend(budget([{ day: "2026-12-19", amount }])); await x.load();
    assert.equal(x.run("model(ctx).state"), "invalid");
    assert.equal(x.run("model(ctx).left"), null);
    assert.match(JSON.stringify(x.widget.render(x.ctx)), /Check amounts/);
    for (const name of ["circular", "rectangular", "inline"])
      assert.match(JSON.stringify(x.widget.lockScreen[name](x.ctx)), /Check/i);
    assert.equal(x.widget.control(x.ctx).value, "Check amounts");
    x.widget.actions.add(x.ctx, { k: 0 });
    assert.equal(x.ctx.state.taps.length, 0);
    x.set(budget([{ day: "2026-12-19", amount: 20 }])); await x.load();
    assert.equal(x.run("model(ctx).left"), 980);
  }
});

test("invalid amount from an earlier week does not disable this week's valid balance", async () => {
  const x = spend(budget([{ day: "2026-12-12", amount: "bad" }, { day: "2026-12-19", amount: 12 }]));
  await x.load(); assert.equal(x.run("model(ctx).left"), 988);
});

test("overflow of otherwise valid individual spends is flagged, not undercounted", async () => {
  const x = spend(budget([{ day: "2026-12-19", amount: 600_000_000_000 }, { day: "2026-12-19", amount: 600_000_000_000 }]));
  await x.load(); assert.equal(x.run("model(ctx).state"), "invalid");
  assert.equal(x.run("model(ctx).spent"), null);
});

test("a malformed spends collection cannot be treated as an empty receipt", async () => {
  const x = spend(budget({ day: "2026-12-19", amount: 20 })); await x.load();
  assert.equal(x.run("model(ctx).state"), "invalid");
  x.set(budget([])); await x.load(); assert.equal(x.run("model(ctx).left"), 1000);
});
