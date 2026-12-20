// Nepali Date: today's Bikram Sambat (BS) date, worked out from a published month-length table.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => Array.from({ length: 7 }, (_, i) => sayDay(3 + firstWeekday + i, locale, { weekday: width }));

// BS month lengths, Baisakh to Chaitra. They follow no rule, so they come from a table.
// 2075 to 2090: medic/bikram-sambat (Apache-2.0), https://github.com/medic/bikram-sambat.
// 2091 to 2095: npdatetime v0.2.4 (MIT), Copyright (c) 2026 Amrit Giri, https://github.com/4mritGiri/npdatetime.
// Month lengths extracted and reformatted as this JavaScript table; later years are projections.
// Complete applicable license texts are included at the end of this standalone file; retain them in redistributed copies.
const BS = {
  2075: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], 2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30], 2077: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2078: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30], 2079: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], 2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31], 2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], 2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30], 2085: [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30], 2086: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
  2087: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30], 2088: [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30], 2089: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
  2090: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], 2091: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30], 2092: [30, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30],
  2093: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], 2094: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30], 2095: [31, 31, 32, 31, 31, 31, 30, 29, 30, 30, 30, 30],
};
const FIRST_YEAR = 2075, LAST_YEAR = 2095, ANCHOR = dayAt(2023, 4, 14);   // anchor: BS 2080 Baisakh 1 is 14 April 2023
const yearLen = y => BS[y].reduce((a, b) => a + b, 0);
const START = (() => { let d = ANCHOR; for (let y = FIRST_YEAR; y < 2080; y++) d -= yearLen(y); return d; })();   // BS 2075 Baisakh 1
// The BS date of a day (days since 1970): y, m (0 is Baisakh), d, len (days in that month), first (its day 1), newYear (the next Baisakh 1). null outside the table.
const bsOf = day => {
  if (!(day >= START)) return null;
  let first = START;
  for (let y = FIRST_YEAR; y <= LAST_YEAR; y++) {
    const yearStart = first;
    for (let m = 0; m < 12; m++) {
      const len = BS[y][m];
      if (day < first + len) return { y, m, d: day - first + 1, len, first, newYear: yearStart + yearLen(y) };
      first += len;
    }
  }
  return null;
};
const DEV = s => String(s).replace(/\d/g, c => "०१२३४५६७८९"[c]);
const MONTHS_NE = ["बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कार्तिक", "मंसिर", "पुष", "माघ", "फागुन", "चैत"];
const MONTHS_EN = ["Baisakh", "Jestha", "Asar", "Shrawan", "Bhadra", "Asoj", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
const WEEK_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" }, WHITE = "#FFFFFF", RED = "#C8102E", BAND = "#8E0B20";
const S = system({ ground: P("#1E2C6B", "#121B47"), well: P("#18245A", "#0C1336"), ink: WHITE, gray: "#FFFFFFC7", accent: RED, muted: "#FFFFFFA6" });
const { t, second } = S, MUTED = { color: S.muted };

// Everything the families show, worked out once.
const facts = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), b = bsOf(today), ad = sayDay(today, ctx.locale, { month: "short", day: "numeric", year: "numeric" });
  if (!b) return { today, ad };
  const wd = partsOf(today).weekday, left = b.len - b.d, ny = b.newYear - today, en = MONTHS_EN[b.m];
  return { today, ad, b, en, ne: MONTHS_NE[b.m] + " " + DEV(b.y), bsLine: WEEK_EN[wd] + ", " + b.d + " " + en + " " + b.y,
    left: left === 0 ? "Last day of " + en : count(left, "day") + " left in " + en, ny: b.y + 1 + " starts in " + count(ny, "day"),
    nyDate: "Baisakh 1, " + (b.y + 1) + " is " + sayDay(b.newYear, ctx.locale, { month: "short", day: "numeric", year: "numeric" }) };
};

// The motif: a crimson tear-off block that holds the BS day in Devanagari digits.
const block = (n, font, w, h) => ZStack({ width: w, height: h, cornerRadius: "concentric" },
  RoundedRectangle({ radius: "concentric", fill: RED }),
  VStack({ spacing: 0, ...FULL }, Rectangle({ fill: BAND, height: 10 }), t(DEV(n), font, "bold", { color: WHITE, accentable: true, ...FULL })));

// The BS month as a grid from Sunday, today on the crimson block: each cell is the BS day, then the Gregorian day in a fainter ink.
const grid = (ctx, F, w, h) => {
  const b = F.b, cw = w / 7, first = b.first - partsOf(b.first).weekday, weeks = Math.ceil((b.first + b.len - first) / 7), rh = (h - 20) / weeks;
  const cell = day => {
    if (day < b.first || day >= b.first + b.len) return Rectangle({ fill: "clear", width: cw, height: rh });
    const on = day === F.today;
    return VStack({ spacing: 0, width: cw, height: rh }, HStack({ spacing: 3, align: "baseline", width: cw - 2, height: Math.min(rh - 2, 34), background: on ? RED : "clear", cornerRadius: 8 },
      t(DEV(day - b.first + 1), 13, "semibold", { color: WHITE }), t(partsOf(day).n, 13, "regular", { color: on ? WHITE : S.muted })));
  };
  return VStack({ spacing: 0, width: w, height: h },
    HStack({ spacing: 0, height: 20 }, weekdayLabels(ctx.locale).map(s => t(s, 13, "regular", { ...MUTED, width: cw, textAlign: "center" }))),
    Array.from({ length: weeks }, (_, r) => HStack({ spacing: 0, height: rh }, Array.from({ length: 7 }, (_, c) => cell(first + r * 7 + c)))));
};

// The BS year: a row for each month, a dot for each day, the days gone filled, today ringed.
const year = (F, w) => {
  const b = F.b, data = [];
  let first = F.b.newYear - yearLen(b.y);
  for (let m = 0; m < 12; m++) { for (let i = 0; i < 32; i++) data.push(i < BS[b.y][m] ? (first + i <= F.today ? 1 : 0) : null); first += BS[b.y][m]; }
  const at = data.length - data.slice().reverse().findIndex(v => v === 1) - 1;
  return Dots({ data, columns: 32, gap: 0.3, color: RED, empty: { color: WHITE, opacity: 0.18 }, today: at, width: w, height: Math.round(w * 12 / 32), label: "Days of BS " + b.y + " gone, one row a month" });
};

// The hero beside the block: the BS lines, then the counts, both groups with even air.
const lines = F => VStack({ align: "leading", spacing: 0, ...LEFT, maxHeight: "infinity" },
  VStack({ align: "leading", spacing: 6 }, t(F.ne, 20, "bold"), t(F.bsLine, 15, "semibold"), second(F.ad, 15)), Spacer({ minLength: 10 }),
  VStack({ align: "leading", spacing: 6 }, t(F.left, 13, "regular", MUTED), t(F.ny, 13, "regular", MUTED)));
const TOP = 116;
const top = (F, h) => HStack({ spacing: 16, height: h, align: "top" }, block(F.b.d, 48, 88, h), lines(F));

const yearBlock = (F, w) => VStack({ align: "leading", spacing: 6, width: w }, second("Year " + F.b.y + ", a row for each month", 15), year(F, w), t(F.nyDate, 13, "regular", MUTED));

const outOfRange = (ctx, F) => VStack({ ...S.root, align: "leading", spacing: 4 }, second("Nepali date", 15), t("Out of range", ctx.family === "small" ? 20 : 28, "bold"), t(F.ad, 15),
  ctx.family === "small" ? null : second("This calendar covers BS 2075 to 2095", 13, { lineLimit: 2 }), Spacer());

widget = {
  layout: 2,
  initialState: {}, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },   // the date turns at midnight with no code running then
  render(ctx) {
    const F = facts(ctx), f = ctx.family, W = ctx.width - 40, H = ctx.height - 40;
    if (!F.b) return outOfRange(ctx, F);
    const root = { ...S.root, align: "leading", spacing: 0 };
    if (f === "small")
      return VStack(root, HStack({ spacing: 12, height: 64, align: "top" }, block(F.b.d, 34, 56, 64),
        VStack({ align: "leading", spacing: 2, ...LEFT }, t(MONTHS_NE[F.b.m], 20, "bold"), second(DEV(F.b.y), 15, { padding: { top: 4 } }))),
        Spacer(), t(F.b.d + " " + F.en + " " + F.b.y, 15, "semibold", { minScale: 0.7 }), t(WEEK_EN[partsOf(F.today).weekday] + ", " + sayDay(F.today, ctx.locale, { month: "short", day: "numeric" }), 13, "regular", { color: S.gray, padding: { top: 4 } }));
    if (f === "medium")
      return HStack({ ...root, spacing: 16, align: "top" }, block(F.b.d, 48, 96, H), lines(F));
    if (f === "extraWide") {
      const cw = (W - 32) / 2;
      return HStack({ ...root, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 0, width: cw, maxHeight: "infinity" }, top(F, TOP), Spacer(), yearBlock(F, cw)), grid(ctx, F, cw, H));
    }
    if (f === "large") return VStack(root, top(F, TOP), Spacer({ minLength: 12 }), grid(ctx, F, W, H - TOP - 12));
    const yh = 18 + 6 + Math.round(W * 12 / 32) + 6 + 16;   // extraLarge: large's top and grid, then the year
    return VStack(root, top(F, TOP), Spacer({ minLength: 12 }), grid(ctx, F, W, H - TOP - 12 - 16 - yh), Spacer({ minLength: 16 }), yearBlock(F, W));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const F = facts(ctx); return F.b ? VStack({ spacing: 0 }, Text(F.en, { font: 13, lineLimit: 1, minScale: 0.6 }), Text(String(F.b.d), { font: 28, weight: "bold", lineLimit: 1 })) : Text("BS", { font: 20, weight: "bold" }); },
    rectangular: ctx => { const F = facts(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      F.b ? [Text(DEV(F.b.d) + " " + F.ne, { font: 15, weight: "semibold", lineLimit: 1 }), Text(F.b.d + " " + F.en + " " + F.b.y + " BS", { font: 15, lineLimit: 1, minScale: 0.6 }), Text(WEEK_EN[partsOf(F.today).weekday] + ", " + F.ad, { font: 15, lineLimit: 1, minScale: 0.6, color: "secondary" })]
        : [Text("Nepali date", { font: 15, weight: "semibold" }), Text("Out of range", { font: 15, lineLimit: 1 })]); },
    inline: ctx => { const F = facts(ctx); return Text(F.b ? F.b.d + " " + F.en + " " + F.b.y + " BS" : "BS date out of range"); },
  },
};

/*
Standalone distribution notices (keep this comment with the widget).
The calendar table is extracted and reformatted from the separately licensed sources identified above.
Original repository license: https://github.com/gcnishant/widgets-c/blob/main/LICENSE
Upstream Apache license: https://github.com/medic/bikram-sambat/blob/aeaa7b88332384bddeea98c2445308d437966641/LICENSE
Upstream MIT license: https://github.com/4mritGiri/npdatetime/blob/v0.2.4/LICENSE

--- Original repository code ---

MIT License

Copyright (c) 2026 gcnishant

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

--- medic/bikram-sambat core table — Apache-2.0 ---

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.

--- npdatetime v0.2.4 table — MIT ---

MIT License

Copyright (c) 2026 Amrit Giri

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
