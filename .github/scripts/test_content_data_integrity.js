// Synthetic public-calendar HTML and chat-feed fixtures. No network or native runtime required.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ROOT = process.env.WIDGET_TEST_ROOT || path.resolve(__dirname, "../..");
const NOW = Date.parse("2026-12-19T12:00:00-05:00"), DAY = 86400000;
const clone = x => JSON.parse(JSON.stringify(x));
function harness(folder, input, username) {
  const box = { storage: { get: (_, fallback) => input ?? fallback }, fetch: async () => ({ ok: true, text: async () => input }) };
  for (const k of "Text VStack HStack ZStack Spacer Icon Button Link Gauge Dots Path Capsule Circle Rectangle RoundedRectangle Ellipse Grid GridRow Chart List Header Group Progress".split(" ")) box[k] = (...args) => ({ k, args });
  vm.createContext(box);
  const src = fs.readFileSync(path.join(ROOT,"widgets",folder,"widget.js"),"utf8");
  vm.runInContext(username ? src.replace('const USER = "your-github-username";', 'const USER = ' + JSON.stringify(username) + ";") : src,box);
  const widget = box.widget, ctx = { state: clone(widget.initialState), now: NOW, timeZone: "America/New_York", locale:"en-US", units:{hours:12,system:"us"}, width:342,height:162,family:"medium" };
  box.ctx = ctx;
  function strings(tree) { const result=[]; function walk(v) { if (!v || typeof v!=="object") return; if(v.k==="Text") result.push(String(v.args[0])); Object.values(v).forEach(walk); } walk(tree); return result; }
  return {ctx,widget,load:()=>widget.load(ctx),set:d=>input=d,run:e=>clone(vm.runInContext(e,box)),texts:()=>strings(widget.render(ctx)),lockTexts:()=>Object.values(widget.lockScreen).flatMap(fn=>strings(fn(ctx)))};
}
const streak = (html, username) => harness("001-coding-streak",html,username);
const fridge = list => harness("049-leftovers",{dishes:list});
const cell = (id,date,level,count) => '<td id="'+id+'" data-date="'+date+'" '+(level===null?"":'data-level="'+level+'" ')+(count===undefined?"":'data-count="'+count+'"')+'></td>';
const tip = (id,text) => '<tool-tip for="'+id+'">'+text+'</tool-tip>';
const date = offset => new Date(Date.UTC(2026,11,19)+offset*DAY).toISOString().slice(0,10);
const dish = (name, inDate) => ({name,in:inDate});
const gone = x => { const key=x.run("fridge(ctx)[0].key");x.widget.actions.gone(x.ctx,{key});return key; };
test("positive intensity without tooltip confirms activity but not an exact count or annual total",async()=>{
 const x=streak(cell("a",date(0),4));await x.load();
 assert.equal(x.run("info(ctx).done"),true);
 assert.equal(x.run("info(ctx).todayCount"),null);
 assert.equal(x.run("info(ctx).n"),1);
 assert.equal(x.run("info(ctx).streakText"),"≥1 day");
 assert.equal(x.run("info(ctx).total"),null);
 assert.match(x.texts().join(" "),/count unavailable/);
 assert.doesNotMatch(x.texts().join(" "),/4 contributions/);
});
test("exact tooltip overrides positive intensity and annual headline stays independent",async()=>{
 const html=cell("a",date(0),4)+tip("a","1,234 contributions on December 19th.")+"<h2>2,345 contributions in the last year</h2>";
 const x=streak(html);await x.load();
 assert.equal(x.run("info(ctx).todayCount"),1234);
 assert.equal(x.run("info(ctx).total"),2345);
});
test("single-quoted attributes, nested tooltip text, and explicit count attributes",async()=>{
 const x=streak("<td data-date='"+date(0)+"' id='a' data-level='2'></td>"+tip("a","<strong>12</strong> contributions on December 19th.")+cell("b",date(-1),1,5)+cell("c",date(-2),0));
 await x.load();assert.equal(x.run("info(ctx).todayCount"),12);
 assert.equal(x.run("info(ctx).exact(info(ctx).today-1)"),5);
 assert.equal(x.run("info(ctx).n"),2);assert.equal(x.run("info(ctx).streakText"),"2 days");
});
test("zero intensity denotes known zero activity and yesterday's streak remains live",async()=>{
 const x=streak(cell("a",date(0),0)+cell("b",date(-1),3)+tip("b","2 contributions")+cell("c",date(-2),0));
 await x.load();assert.equal(x.run("info(ctx).todayCount"),0);
 assert.equal(x.run("info(ctx).streakText"),"1 day");
 assert.match(x.texts().join(" "),/None yet today/);
});
test("missing data is not zero activity and does not imply a broken streak",async()=>{
 const x=streak(cell("a",date(-1),2));await x.load();
 assert.equal(x.run("info(ctx).todayMark"),null);
 assert.equal(x.run("info(ctx).streakText"),"≥1 day");
 assert.match(x.texts().join(" "),/Today unavailable/);
});
test("missing level, invalid date, and malformed count remain unknown",async()=>{
 const x=streak(cell("a",date(0),null)+tip("a","1,23 contributions")+cell("b","2026-02-30",4));
 await x.load();assert.equal(x.run("info(ctx).todayMark"),null);
 assert.equal(x.run("Object.keys(ctx.state.days).length"),1);assert.equal(x.run("info(ctx).total"),null);
});
test("conflicting duplicate levels, counts, and tooltip evidence are not definitive",async()=>{
 for(const html of [cell("a",date(0),0)+tip("a","3 contributions"),cell("a",date(0),4)+tip("a","No contributions"),cell("a",date(0),4)+cell("b",date(0),0),cell("a",date(0),4,5)+tip("a","6 contributions")]){
  const x=streak(html);await x.load();assert.equal(x.run("info(ctx).todayMark"),null);assert.equal(x.run("info(ctx).todayCount"),null);
 }
});
test("weekly totals need every elapsed exact count and ignore future cells",async()=>{
 let html="";for(let i=-6;i<=0;i++)html+=cell("d"+i,date(i),1,2);
 html+=cell("future",date(1),4,900);
 const x=streak(html);await x.load();assert.equal(x.run("info(ctx).weekCount"),14);assert.equal(x.run("info(ctx).week"),7);
 x.set(html.replace('data-count="2"','')); await x.load(); assert.equal(x.run("info(ctx).weekCount"),null);assert.equal(x.run("info(ctx).week"),7);
});
test("legacy and expired cached values require a refresh instead of fabricated totals",async()=>{
 const x=streak(cell("a",date(0),4)+tip("a","10 contributions"));
 x.ctx.state={days:{[Math.floor(NOW/DAY)]:4},total:4,at:NOW};
 assert.equal(x.run("info(ctx).loaded"),false);assert.match(x.texts().join(" "),/Refresh calendar/);
 await x.load();x.ctx.now+=DAY;assert.equal(x.run("info(ctx).total"),null);
 assert.equal(x.run("info(ctx).streakText"),"–");assert.match(x.lockTexts().join(" "),/unavailable/);
});
test("missing calendar throws without replacing the last good state",async()=>{
 const x=streak(cell("a",date(0),1,2));await x.load();
 x.set("<html>Not a contribution calendar</html>");await assert.rejects(x.load(),/no contribution calendar/);
 assert.equal(x.run("info(ctx).todayCount"),2);
});
test("future and invalid storage dates are visible, flagged, and never labelled fresh",async()=>{
 const x=fridge([dish("Future",date(1)),dish("Impossible","2026-02-30"),dish("Missing",null)]);
 await x.load();assert.equal(x.run("fridge(ctx).length"),3);
 assert.deepEqual(x.run("fridge(ctx).map(d => d.age)"),[null,null,null]);
 assert.deepEqual(x.run("fridge(ctx).map(d => verdict(d))"),["Check date","Check date","Check date"]);
 assert.equal(x.widget.relevantNow(x.ctx),true);assert.match(x.lockTexts().join(" "),/3 dishes to check/);
 assert.doesNotMatch(x.lockTexts().join(" "),/Fridge is clear|to use soon/);
 for(const [family,w,h] of [["small",162,162],["medium",342,162],["large",342,354],["extraWide",720,354],["extraLarge",720,720]]){
  Object.assign(x.ctx,{family,width:w,height:h});
  const texts=x.texts().join(" ");
  assert.match(texts,/Date\?|Check date|Check storage date/,family);assert.doesNotMatch(texts,/In today|Fresh|NaN|All eaten/);
 }
});
test("normal dates preserve day age, reminders and oldest ordering",async()=>{
 const x=fridge([dish("Today",date(0)),dish("Old",date(-5)),dish("Soon",date(-3))]);await x.load();
 assert.deepEqual(x.run("fridge(ctx).map(d => d.age)"),[5,3,0]);
 assert.deepEqual(x.run("fridge(ctx).map(d => verdict(d))"),["Past 4 days","Use soon","Stored today"]);
 assert.match(x.lockTexts().join(" "),/2 dishes to check/);
});
test("duplicate name/date dishes are distinct and survive reload and Undo",async()=>{
 const a=dish("Soup",date(-1)),x=fridge([a,a]);await x.load();gone(x);
 assert.equal(x.run("fridge(ctx).length"),1);await x.load();assert.equal(x.run("fridge(ctx).length"),1);
 x.widget.actions.undo(x.ctx);assert.equal(x.run("fridge(ctx).length"),2);
});
test("duplicate removal and ambiguous legacy mark never hide a remaining dish",async()=>{
 const a=dish("Soup",date(-1)),x=fridge([a,a]);await x.load();gone(x);
 x.set({dishes:[a]});await x.load();assert.equal(x.run("fridge(ctx).length"),1);
 const legacy=a.name+"|"+a.in;x.ctx.state={dishes:[a,a],gone:{[legacy]:true},undo:[legacy]};
 await x.load();assert.equal(x.run("fridge(ctx).length"),1);
});
test("legacy single mark and new unique ID preserve Gone and Undo",async()=>{
 const a=dish("Soup",date(-1)),x=fridge([a]),legacy=a.name+"|"+a.in;
 x.ctx.state={dishes:[a],gone:{[legacy]:true},undo:[legacy]};await x.load();assert.equal(x.run("fridge(ctx).length"),0);
 x.set({dishes:[{...a,id:"soup"}]});await x.load();assert.equal(x.run("fridge(ctx).length"),0);
 x.widget.actions.undo(x.ctx);assert.equal(x.run("fridge(ctx)[0].id"),"soup");
});
test("distinct IDs and date corrections prevent marking a different batch Gone",async()=>{
 const a={...dish("Soup",date(-1)),id:"a"},b={...a,id:"b"},x=fridge([a,b]);await x.load();const key=gone(x);
 x.set({dishes:[b,a]});await x.load();assert.deepEqual(x.run("fridge(ctx).map(d => d.id)"),["b"]);
 x.set({dishes:[{...a,in:date(0)},b]});await x.load();x.widget.actions.gone(x.ctx,{key});
 assert.equal(x.run("fridge(ctx).length"),2);
});
test("missing transient feed retains existing dishes, explicit empty feed clears them",async()=>{
 const x=fridge([dish("Soup",date(-1))]);await x.load();
 x.set(null);await x.load();assert.equal(x.run("fridge(ctx).length"),1);
 x.set({dishes:[]});await x.load();assert.equal(x.run("fridge(ctx).length"),0);
});
test("all 31 valid dishes are tracked; invalid dates can be corrected",async()=>{
 const list=Array.from({length:31},(_,i)=>dish("Dish "+i,date(-1))),x=fridge(list.concat(dish("Future",date(1))));
 await x.load();assert.equal(x.run("fridge(ctx).length"),32);
 x.set({dishes:list.concat(dish("Future",date(0)))});await x.load();
 assert.equal(x.run("fridge(ctx).filter(d=>d.age===null).length"),0);
});
test("later duplicate intensity conflicting with earlier explicit zero is unknown", async () => {
  const x=streak(cell("a",date(0),null,0)+cell("b",date(0),4));
  await x.load();assert.equal(x.run("info(ctx).todayMark"),null);
});
test("annual headline cannot be less than known contribution lower bound", async()=>{
 const x=streak(cell("a",date(0),4,12)+"<h2>3 contributions in the last year</h2>");
 await x.load();assert.equal(x.run("info(ctx).todayCount"),12);assert.equal(x.run("info(ctx).total"),null);
});
test("a future storage date remains unconfirmed when the date arrives", async()=>{
 const a={...dish("Soup",date(1)),id:"soup"},x=fridge([a]);await x.load();
 x.ctx.now += DAY;assert.equal(x.run("fridge(ctx)[0].age"),null);
 await x.load();assert.equal(x.run("fridge(ctx)[0].age"),null);
 x.set({dishes:[{...a,in:date(0)}]});await x.load();assert.equal(x.run("fridge(ctx)[0].age"),1);
});

test("changing GitHub username invalidates a fresh cache until the new profile loads", async () => {
 const a=streak(cell("a",date(0),4,12),"example-account-one");await a.load();
 const b=streak(cell("b",date(0),0),"example-account-two");b.ctx.state=clone(a.ctx.state);
 assert.equal(b.run("info(ctx).loaded"),false);
 assert.equal(b.run("info(ctx).todayCount"),null);
 assert.match(b.texts().join(" "),/Refresh calendar/);
 b.set("<html>Unavailable</html>");await assert.rejects(b.load(),/no contribution calendar/);
 assert.equal(b.run("info(ctx).loaded"),false);
 b.set(cell("b",date(0),0));await b.load();assert.equal(b.run("info(ctx).todayCount"),0);
});
test("future calendar cells cannot become observed contributions at midnight", async () => {
 const x=streak(cell("a",date(0),1,2)+cell("b",date(1),4,42));await x.load();
 x.ctx.now += 13*3600000;
 assert.equal(x.run("info(ctx).loaded"),true);
 assert.equal(x.run("info(ctx).todayMark"),null);
 assert.equal(x.run("info(ctx).streakText"),"≥1 day");
 x.set(cell("a",date(0),1,2)+cell("b",date(1),1,3));await x.load();
 assert.equal(x.run("info(ctx).todayCount"),3);
});
test("stale Gone action cannot hide a dish after an indistinguishable batch count changes", async () => {
 const a=dish("Soup",date(-1)),x=fridge([a,a]);await x.load();
 const key=x.run("fridge(ctx)[0].key");
 x.set({dishes:[a]});await x.load();x.widget.actions.gone(x.ctx,{key});
 assert.equal(x.run("fridge(ctx).length"),1);
 const current=x.run("fridge(ctx)[0].key");
 x.set({dishes:[a,a]});await x.load();x.widget.actions.gone(x.ctx,{key:current});
 x.widget.actions.gone(x.ctx,{key});
 assert.equal(x.run("fridge(ctx).length"),2);
 gone(x);assert.equal(x.run("fridge(ctx).length"),1);
 x.widget.actions.undo(x.ctx);assert.equal(x.run("fridge(ctx).length"),2);
});
test("future date remains unconfirmed when duplicate IDs are repaired", async () => {
 const a={...dish("Soup",date(1)),id:"duplicate"},x=fridge([a,a]);await x.load();
 x.ctx.now+=DAY;
 x.set({dishes:[{...a,id:"batch-one"},{...a,id:"batch-two"}]});await x.load();
 assert.deepEqual(x.run("fridge(ctx).map(d=>d.age)"),[null,null]);
 x.set({dishes:[{...a,id:"batch-one",in:date(0)},{...a,id:"batch-two"}]});await x.load();
 assert.deepEqual(x.run("fridge(ctx).map(d=>d.age)"),[null,1]);
});

test("an unlabelled batch re-added after removal receives a new action key", async () => {
 const a=dish("Soup",date(-1)),x=fridge([a]);await x.load();
 const key=x.run("fridge(ctx)[0].key");
 await x.load();assert.equal(x.run("fridge(ctx)[0].key"),key);
 x.set({dishes:[]});await x.load();
 x.set({dishes:[a]});await x.load();x.widget.actions.gone(x.ctx,{key});
 assert.equal(x.run("fridge(ctx).length"),1);
 assert.notEqual(x.run("fridge(ctx)[0].key"),key);
});
