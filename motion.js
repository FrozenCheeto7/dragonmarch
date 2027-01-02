// How units move. Each drawing is split into its own pieces (wings, legs, wheels...) and each piece gets a small loop.
// MOVES: on the way somewhere. REST: standing in one place. Numbers are the pieces of the plain drawing, counted in drawing order; negative ones count from the end.
// Holiday hats and outfits aren't numbered: they ride along with whatever they sit on.
const MOTION = (() => {
const R = (a, b, o, d = 1, p = 0) => ({ k: "R", a, b, o, d, p }), Y = (a, b, d = 1, p = 0) => ({ k: "Y", a, b, d, p }), S = (a, b, o, d = 1, p = 0) => ({ k: "S", a, b, o, d, p });
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const leg = (x) => `<path d="M${x} 25.500h6.600l.3 10.200h-7.200z" fill="var(--d)" stroke="#1c1b2e" stroke-width="1.700" stroke-linejoin="round"/><path d="M${x} 32.700h6.800l.1 3h-7.100z" fill="#6d4326"/>`;
const walk = (t, amp) => ({ hide: [1, 14, 15, 16, 17], legs: [[leg(20.400), R(amp, -amp, [23.500, 26])], [leg(13), R(-amp, amp, [16.500, 26])]] });
// gait: which way the four legs go. rn, rf: rear near and far. fn, ff: front near and far
const horse = (amp, ph, rider, head, nod, rest = []) => ({ gait: [amp, ph], parts: [[[1, 2], R(-9, 11, [9, 21], 1, .15)], [rider, Y(.9, -1.100, 1, .18)], [head, R(-nod, nod, [25, 22], 1, .1)], ...rest] });
const wheels = (...l) => l.map((w) => ({ hub: w[0], i: w }));
const MOVES = {
  rifle: { T: .74, m: 3, body: [Y(0, -1.300, .5), R(-1.500, 1.500, [20, 34])], ...walk(.74, 24), parts: [[[5, 6, 7, 26, 27], R(-5, 6, [26, 25])], [[...span(18, 25), 3, 4], R(1.500, -1.500, [20, 15])]] },
  breacher: { T: 1.050, m: 2, body: [Y(0, -.9, .5), R(3, 6, [20, 34], .5)], ...walk(1, 17), hide: [1, 16, 17], parts: [[[6], Y(0, -1.200, .25)], [[7, 8, 9, 10, 11, 26, 27, 28], R(-3, 1, [22, 22])], [[3, 4, 19, 20, 21, 22], R(-3, 2, [20, 15])]] },
  scout: { T: .44, m: 8, body: [Y(.8, -2.400), R(4, -4, [20, 28], 1, .1)], ...horse(36, { rn: 0, rf: .12, fn: .5, ff: .62 }, span(11, 27), span(28, 36), 6, [[[13], S("1 1", ".78 1.120", [8, 3], .5)]]) },
  tank: { T: .6, m: 6, body: [Y(.5, -1.900), R(2.500, -2.500, [20, 28], 1, .1)], ...horse(26, { rn: 0, rf: .2, fn: .45, ff: .65 }, span(12, 27), span(28, 36), 5, [[[20, 21, 22], R(-2, 3.500, [25, 18], 1, .25)], [[18, 19], R(-8, 8, [17, 4], .5)]]) },
  heavy: { T: .92, m: 5, body: [Y(0, -1.100, .5), S("1.020 .97", ".99 1.020", [20, 37], .5)], ...horse(17, { rn: 0, ff: 0, rf: .5, fn: .5 }, span(14, 30), span(31, 40), 4, [[[14], R(-3, 7, [14, 11], 1, .2)], [[23, 24, 25], R(-1, 2, [26, 18], .5)]]) },
  paladin: { T: .78, m: 6, body: [Y(.3, -2.300, .5), R(1, -1.500, [20, 30])], ...horse(28, { rn: 0, ff: 0, rf: .5, fn: .5 }, span(12, 29), span(30, 40), 4, [[[12], R(-4, 15, [14, 12], 1, .2)], [[21, 22, 23, 24, 25, 26], R(-2, 2, [26, 17])]]) },
  mage: { T: 1.200, m: 4, body: [Y(0, -1.200), R(-1.500, 1.500, [20, 36])], parts: [[[6, 7, 8, 9, 10, 21, 22, 23], Y(1, -3, 1, .2)], [[1, 2, 3, 4, 5], S("1 1", "1.080 .98", [20, 20], 1)], [[17, 18, 19, 20], R(-4, 4, [20, 14], 1, .15)], [[12, 13], R(-5, 5, [20, 17], 1, .25)], [[8], { k: "G", d: 1, p: 0 }]] },
  hauler: { T: 1.100, m: 6, road: 1, body: [{ k: "J", d: 1, p: 0 }], wheels: wheels([6, 7, 22, 23, 24], [8, 9, 25, 26, 27]), parts: [[[2, 3, 4, 16, 17, 18, 19], R(-2.500, 2.500, [17, 21], .5, .1)]] },
  howitzer: { T: 1.300, m: 5, road: 1, body: [{ k: "J", d: 1, p: 0 }], wheels: wheels([7, 8, 21, 22, 23], [9, 10, 24, 25, 26]), parts: [[[3, 4, 5, 6, 17, 18, 19, 20], R(1.500, -4, [11, 25], .5, .1)]] },
  launcher: { T: 1.700, m: 4, road: 1, heave: 1, body: [{ k: "H", d: 1, p: 0 }], parts: [[[7, 8, 20, 21, 22], R(-16, 14, [34, 6], 1, .15)], [[3, 4, 12, 13], R(-2, 2, [19, 11], 1, .1)], [[5, 14, 15, 16, 17, 18, 19], R(7, -6, [8, 15], 1, .15)]] },
  missile: { T: 1.500, m: 4, road: 1, body: [{ k: "J", d: 1, p: 0 }], wheels: wheels([10, 11, 22, 23, 24], [12, 13, 25, 26, 27]), parts: [[[3, 4, 5, 6, 7, 8, 9, 17, 18, 19, 20, 21], R(-1.300, 1.300, [13, 24], 1)]] },
  flak: { T: .8, m: 6, road: 1, body: [{ k: "J", d: 1, p: 0 }], wheels: wheels([12, 13, 28, 29, 30], [14, 15, 31, 32, 33]), parts: [[[4, 5, 6, 7, 8, 9, 10, 23, 24, 25, 26], R(-2, 2.500, [20, 20], .25)], [[10], Y(0, -.9, .25)]] },
  gunship: { T: .72, m: 5, air: 1, body: [Y(2.200, -2.800, 1, .22), R(-3, 1, [20, 24], 1, .2)], parts: [[[8, 9, 10, 11], R(12, -66, [21, 24])], [[3, 14, 20], R(10, -4, [20, 28], 1, .3)], [[1, 19], R(-10, 12, [11, 26], 1, .25)]] },
  fighter: { T: 1.700, m: 6, air: 1, body: [{ k: "GB", d: 1, p: 0 }], parts: [[[6, 8, 9], { k: "GF", o: [22.500, 23], d: 1, p: 0 }], [[7, 11], { k: "GN", o: [21, 22], d: 1, p: 0 }], [[17, 18], R(6, 14, [15, 29])], [[1], R(-5, 5, [9, 27])]] },
  bomber: { T: 1.350, m: 6, air: 1, body: [Y(3, -3.500, 1, .22), R(-2, 2, [20, 22], 1, .2)], parts: [[span(1, 5), R(10, -50, [26, 19], 1, .04)], [span(37, 43), R(10, -62, [19, 22])], [[6, 7, 8], R(-13, 13, [13, 26], 1, .3)], [span(44, 53), R(-5, 5, [28, 13], 1, .3)], [span(22, 27), R(-5, 9, [17, 27], 1, .3)], [span(13, 16), R(-5, 9, [17, 28], 1, .35)], [[...span(9, 12), ...span(28, 31)], R(-6, 6, [26, 22], 1, .3)]] },
  lifter: { T: .7, m: 6, air: 1, body: [Y(1.600, -2.200, 1, .2), R(3, -3, [20, 25], 1, .1)], gait: [18, { rn: 0, rf: .12, fn: .5, ff: .62 }], legset: [1, 7], pivots: [[11, 26], [27, 26]], parts: [[[5, 6, 13, 14], R(10, -60, [21.500, 24])], [[3], R(-10, 12, [9, 22], 1, .2)]] },
  lander: { T: 1.900, m: 6, sea: 24, body: [R(-4, 4, [20, 34]), Y(.6, -1.300, 1, .25)], parts: [[[1, 2, 3, 4, 9, 10], S("1 1", "1.070 1.030", [10, 12], .5)]] },
  cruiser: { T: 1.250, m: 6, sea: 27, body: [R(3, -6, [16, 34]), Y(.5, -1.500, 1, .25)], parts: [[[1, 2, 12, 13], S("1 1", "1.100 1", [9, 10], .5)], [[4, 5, 6, 7, 8, 15, 16, 17, 18], R(-2, 2, [26, 24], 1, .2)]] },
  battleship: { T: 2.800, m: 5, sea: 26, body: [R(-2.300, 2.300, [20, 36]), Y(.4, -.6, 1, .25)], parts: [[[6, 7, 8, 22, 23, 24, 25], R(3, -3, [25, 25], 1, .15)], [[2, 3, 12, 13], S("1 1", "1.050 1", [15, 9], .5)]] },
  sub: { T: 1.600, m: 5, sea: 31, deep: 1, still: [7], hide: [6], body: [], parts: [[[0, 8, 9, 10, 11, "4.0", "28.0"], Y(8, 0, 1, 0)], [[1, 12, 13, 14, 15, 16, 17, "4.1", "28.1"], Y(8, 0, 1, .2)], [[2, 3, 5, ...span(18, 27), 29, 30], Y(3.500, 0, 1, .42)]] },
  lord: { T: .6, m: 6, body: [Y(.5, -1.900), R(2.500, -2.500, [20, 28], 1, .1)], like: "tank", gait: [26, { rn: 0, rf: .2, fn: .45, ff: .65 }], parts: [] },
  rider: { T: 1.250, body: [Y(2, -2.500, 1, .22), R(-2, 2, [20, 22], 1, .2)], parts: [[[11, 12, 13, 14], R(8, -44, [17, 19.500])], [[1, 2, 3], R(-7, 7, [12, 19], 1, .3)], [[-11, -10, -9, -8, -7, -6, -5, -4, -3, -2, -1], R(-3, 4, [27, 17], 1, .3)], [[-13, -12], S("1 1", "1.150 .9", [31, 21], .25)]] },
  eagler: { T: 1.100, body: [Y(1.600, -2, 1, .22), R(-2, 2, [20, 28], 1, .2)], parts: [[[6, 8, 9], R(8, -40, [21.900, 30.900])], [[7, 11], R(6, -24, [20.300, 29.900])], [[1], R(-5, 5, [8, 35])]] },
  orc: { T: .85, m: 3, pale: 1, body: [R(-7, 7, [20, 36]), Y(0, -1.600, .5)], parts: [] },
  troll: { T: 1.350, m: 6, pale: 1, body: [R(-4.500, 4.500, [20, 36]), S("1.030 .95", ".99 1.020", [20, 37], .5)], parts: [] },
};
const breathe = (o, a = 1) => S("1 1", `${1 + .018 * a} ${1 - .03 * a}`, o);
const pony = (rider, head, rest = []) => [[[1, 2], R(0, 15, [9, 21], .5)], [rider, Y(0, .5)], [head, R(0, 5.500, [25, 24])], ...rest];
const REST = {
  rifle: { T: 2.400, body: [breathe([20, 36])], parts: [[[5, 6, 7, 26, 27], R(0, 5, [26, 25])]] },
  breacher: { T: 2.800, body: [breathe([20, 36])], parts: [[[7, 8, 9, 10, 11, 26, 27, 28], R(0, 5, [22, 22])], [[3, 4, 19, 20, 21, 22], R(0, -4, [20, 15])]] },
  scout: { T: 2.200, body: [], parts: pony(span(11, 27), span(28, 36), [[[13], S("1 1", ".86 1.050", [8, 3], .5)]]) },
  tank: { T: 2.800, body: [], parts: pony(span(12, 27), span(28, 36)) },
  heavy: { T: 3.200, body: [], parts: pony(span(14, 30), span(31, 40)) },
  paladin: { T: 3, body: [], parts: pony(span(12, 29), span(30, 40), [[[12], R(0, 8, [14, 12])]]) },
  lord: { T: 2.800, body: [], parts: [], restlike: 1 },
  mage: { T: 3, body: [breathe([20, 36], .6)], parts: [[[17, 18, 19, 20], R(0, 4, [20, 14])], [[12, 13], R(0, 4, [20, 17])], [[8], { k: "G", d: 1, p: 0 }]] },
  hauler: { T: 3, body: [], parts: [[[2, 3, 4, 16, 17, 18, 19], S("1 1", "1.025 1.020", [17, 21])]] },
  howitzer: { T: 3, body: [], parts: [[[3, 4, 5, 6, 17, 18, 19, 20], R(0, -3, [11, 25])]] },
  launcher: { T: 2.600, body: [], parts: [[[7, 8, 20, 21, 22], R(-5, 8, [34, 6])], [[5, 14, 15, 16, 17, 18, 19], R(3, -3, [8, 15])]] },
  flak: { T: 2.800, body: [], parts: [[[4, 5, 6, 7, 8, 9, 10, 23, 24, 25, 26], R(0, -3, [20, 20])]] },
  gunship: { T: 1.500, body: [Y(.8, -1.200)], parts: [[[8, 9, 10, 11], R(6, -32, [21, 24])], [[1, 19], R(-4, 8, [11, 26])]], fly: 1 },
  fighter: { T: 1.300, body: [Y(.8, -1.200)], parts: [[[6, 8, 9], R(6, -34, [22.500, 23])], [[7, 11], R(4, -20, [21, 22])]], fly: 1 },
  bomber: { still: span(9, 36), T: 2.100, body: [Y(1, -1.400)], parts: [[span(1, 5), R(5, -24, [26, 19])], [span(37, 43), R(5, -30, [19, 22])], [[6, 7, 8], R(-7, 7, [13, 26])], [span(44, 53), R(-2, 3, [28, 13])]], fly: 1 },
  lander: { T: 3.400, body: [R(-2, 2, [20, 34])], parts: [[[1, 2, 3, 4, 9, 10], S("1 1", "1.040 1.015", [10, 12])]], fly: 1 },
  cruiser: { T: 2.800, body: [R(-2, 2.500, [18, 34])], parts: [[[1, 2, 12, 13], S("1 1", "1.060 1", [9, 10])]], fly: 1 },
  sub: { T: 3.400, body: [], parts: [[[0, 8, 9, 10, 11, "4.0", "28.0"], Y(0, 3.500)], [[1, 12, 13, 14, 15, 16, 17, "4.1", "28.1"], Y(0, 3.500, 1, .25)], [[2, 3, 5, ...span(18, 27), 29, 30], Y(0, 1.500, 1, .5)]], fly: 1 },
  missile: { T: 3, body: [], parts: [[[3, 4, 5, 6, 7, 8, 9, 17, 18, 19, 20, 21], R(0, -2.500, [13, 24])]] },
  lifter: { T: 1.600, body: [Y(.8, -1.200)], parts: [[[5, 6, 13, 14], R(6, -32, [21.500, 24])], [[3], R(-4, 8, [9, 22])]], fly: 1 },
  battleship: { T: 4, body: [R(-1.300, 1.300, [20, 36])], parts: [[[6, 7, 8, 22, 23, 24, 25], R(0, -3, [25, 25])], [[2, 3, 12, 13], S("1 1", "1.040 1", [15, 9])]], fly: 1 },
  rider: { T: 2.200, body: [Y(1, -1.200)], parts: [[[11, 12, 13, 14], R(4, -24, [17, 19.500])], [[1, 2, 3], R(-5, 5, [12, 19])], [[-11, -10, -9, -8, -7, -6, -5, -4, -3, -2, -1], R(-1.500, 2.500, [27, 17])], [[-13, -12], S("1 1", "1.120 .92", [31, 21], .25)]], fly: 1 },
  eagler: { T: 1.500, body: [Y(.8, -1)], parts: [[[6, 8, 9], R(5, -26, [21.900, 30.900])], [[7, 11], R(4, -15, [20.300, 29.900])]], fly: 1 },
  troll: { T: 3, body: [breathe([20, 36], 1.200)], parts: [] },
  orc: { T: 2.200, body: [breathe([20, 36], 1.300)], parts: [] },
};


const NS = "http://www.w3.org/2000/svg", leaves = (root) => [...root.querySelectorAll("*")].filter((e) => e.tagName !== "g" && e.tagName !== "clipPath" && !e.closest("clipPath,defs"));
const hold = document.createElement("div"); hold.style.cssText = "position:fixed;left:0;top:0;width:200px;height:200px;visibility:hidden;pointer-events:none;z-index:-1";
hold.innerHTML = `<svg viewBox="0 0 40 40" width="0" height="0" style="position:absolute"><clipPath id="mvdeep"><path style="visibility:visible" d="M-20-20H60V36.600H-20z"/></clipPath></svg>`;
document.head.insertAdjacentHTML("beforeend", `<style>@keyframes mvR{0%,100%{rotate:var(--ra)}50%{rotate:var(--rb)}}@keyframes mvY{0%,100%{translate:var(--ya)}50%{translate:var(--yb)}}@keyframes mvS{0%,100%{scale:var(--sa)}50%{scale:var(--sb)}}@keyframes mvW{to{rotate:360deg}}@keyframes mvJ{0%,100%{translate:0 0;rotate:0deg}12%{translate:0 -1.3px;rotate:-1.2deg}26%{translate:0 0;rotate:.6deg}50%{translate:0 -.2px;rotate:0deg}63%{translate:0 -.9px;rotate:1deg}76%{translate:0 0;rotate:-.4deg}}@keyframes mvH{0%{translate:-1.5px 0;rotate:0deg}30%{translate:1.8px 0;rotate:-2deg}45%{translate:1.2px 0;rotate:1deg}60%,100%{translate:-1.5px 0;rotate:0deg}}@keyframes mvX{0%,100%{translate:-1.5px 0}50%{translate:1.5px 0}}@keyframes mvG{0%,100%{filter:none}50%{filter:drop-shadow(0 0 2.5px #7fe3ff) brightness(1.15)}}@keyframes mvGF{0%,26%,52%{rotate:10deg}13%,39%{rotate:-62deg}66%,92%{rotate:-22deg}80%{rotate:-17deg}100%{rotate:10deg}}@keyframes mvGN{0%,26%,52%{rotate:8deg}13%,39%{rotate:-38deg}66%,92%{rotate:-16deg}100%{rotate:8deg}}@keyframes mvGB{0%,26%{translate:0 1.5px;rotate:0deg}13%{translate:0 -.5px}39%{translate:0 -3px;rotate:-5deg}52%{translate:0 -3.5px;rotate:-3deg}75%{translate:0 -1px;rotate:5deg}100%{translate:0 1.5px;rotate:0deg}} #us .un{will-change:transform}#us svg.rest *{animation-play-state:paused!important}</style>`);
const cache = new Map(), kind = (k) => (k.startsWith("lord_") ? "lord" : k === "ridden_mage" ? "eagler" : k.startsWith("ridden_") ? "rider" : k);
function build(k, art, plain, horse, go) {
  const q0 = kind(k), base = MOVES[q0], M = go ? base : { like: base.like, sea: base.sea, air: base.air, deep: base.deep, still: base.still, hide: q0 === "sub" ? [6] : [], ...REST[q0] }; if (!base) return null;
  const svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 40 40"); svg.setAttribute("aria-hidden", "true"); svg.style.setProperty("--T", M.T + "s"); hold.append(svg);
  // number the pieces after the plain drawing
  svg.innerHTML = plain; const P = leaves(svg).map((e) => e.outerHTML); svg.innerHTML = art; let n = 0;
  const leaf = leaves(svg); leaf.forEach((e) => { const t = e.outerHTML; let j = n; while (j < P.length && P[j] !== t) j++; if (j < P.length) { e.ix = String(j); n = j + 1; e.setAttribute("data-i", j); } else e.ix = "x"; });
  const ids = (l) => l.map((i) => (typeof i === "number" && i < 0 ? String(P.length + i) : String(i)));
  const all = [];
  for (const e of leaf) { const d = e.getAttribute("d") || "", bits = d.match(/M[^M]+/g) || []; // strokes drawn in one go, like two legs, become separate pieces
    if (e.ix !== "x" && e.tagName === "path" && bits.length > 1 && (e.getAttribute("fill") === "none" || (e.ix === "4" && k === "sub"))) { bits.forEach((b, j) => { const c = e.cloneNode(false); c.setAttribute("d", b); c.ix = e.ix; c.sub = e.ix + "." + j; e.before(c); all.push(c); }); e.remove(); } else all.push(e); }
  const at = new Map(), give = (e, a) => { if (!at.has(e)) at.set(e, []); at.get(e).push(a); }, gone = ids(M.hide || []), fixed = ids(M.still || []);
  all.forEach((e) => { if (gone.includes(e.ix)) e.style.display = "none"; });
  let legs = (M.legset || [3, 4, 6, 7]).map(String), tail = [], head = [];
  if (M.like) { const box = document.createElementNS(NS, "svg"); box.innerHTML = horse; const ds = {}; leaves(box).forEach((e, i) => { if (e.hasAttribute("d")) ds[e.getAttribute("d")] = i; }); legs = []; leaf.forEach((e) => { const q = e.ix === "x" ? undefined : ds[e.getAttribute("d")]; if ([3, 4, 6, 7].includes(q)) legs.push(e.ix); if (q === 1 || q === 2) tail.push(e.ix); if (q >= 28) head.push(e.ix); }); }
  if (M.gait) { const [amp, ph] = M.gait, [rp, fp] = M.pivots || [[12, 27.500], [23, 27.500]], far = M.like ? legs.slice(0, legs.length / 2) : M.legset ? null : ["3", "4"];
    all.filter((e) => legs.includes(e.ix)).forEach((e) => { const b = e.getBBox(), cx = b.x + b.width / 2, rear = cx < 18, isFar = far ? far.includes(e.ix) : rear ? cx > 11 : cx < 29; give(e, R(amp, -amp, rear ? rp : fp, 1, ph[(rear ? "r" : "f") + (isFar ? "f" : "n")])); }); }
  const parts = [...(M.parts || [])]; if (M.like) parts.push(...(go ? [[tail, R(-9, 11, [9, 21], 1, .15)], [head, R(-5, 5, [25, 22], 1, .1)]] : [[tail, R(0, 15, [9, 21], .5)], [head, R(0, 5.500, [25, 24])]]));
  for (const [l, a] of parts) { const s = ids(l); all.filter((e) => s.includes(e.ix) || s.includes(e.sub)).forEach((e) => give(e, a)); }
  for (const w of M.wheels || []) { const s = ids(w.i), hub = all.find((e) => e.ix === String(w.hub)); if (!hub) continue; const b = hub.getBBox(), a = { k: "W", o: [b.x + b.width / 2, b.y + b.height / 2], d: 1, p: 0 }; all.filter((e) => s.includes(e.ix)).forEach((e) => give(e, a)); }
  // small details, and holiday outfits, go with whatever they are drawn on
  let onto = ""; const spot = (pt, from, to) => pt.matrixTransform(from.getScreenCTM()).matrixTransform(to.getScreenCTM().inverse());
  const under = (pt, e, i, skip) => { for (let j = i - 1; j >= 0; j--) { const q = all[j]; if (q.ix === "x" || q.style.display === "none" || !q.isPointInFill || (j === 0 && q.tagName === "ellipse")) continue; const p = spot(pt, e, q); let hit = false; try { hit = (q.getAttribute("fill") !== "none" && q.isPointInFill(p)) || q.isPointInStroke(p); } catch {} if (hit) { onto = q.ix; return skip(q) ? [] : at.get(q) || []; } } return null; };
  const plainOnes = (q) => legs.includes(q.ix) || (at.get(q) || []).some((a) => a.k === "W");
  all.forEach((e, i) => { if (e.ix === "x" || at.has(e) || fixed.includes(e.ix) || e.style.display === "none" || i === 0 || !e.getTotalLength) return; const L = e.getTotalLength(); if (!L) return; const l = under(e.getPointAtLength(L / 2), e, i, plainOnes); if (l && l.length) at.set(e, l.slice()); });
  const seen = new Set(); all.forEach((e, i) => { if (e.ix !== "x") return; let t = e; while (t.parentNode !== svg && leaves(t.parentNode).every((q) => q.ix === "x")) t = t.parentNode; if (seen.has(t)) return; seen.add(t);
    const b = t.getBBox(), c = (fx, fy) => new DOMPoint(b.x + b.width * fx, b.y + b.height * fy); for (const [fx, fy] of [[.5, .97], [.5, .85], [.3, .9], [.7, .9], [.5, .6], [.3, .5], [.7, .5]]) { const l = under(c(fx, fy), t, i, plainOnes); if (l) { t.setAttribute("data-on", onto); if (l.length) at.set(t, l.slice()); break; } } });
  const set = (e, l, from = e.parentNode) => { const inv = svg.getScreenCTM().inverse().multiply(from.getScreenCTM()).inverse(), an = []; e.style.transformBox = "view-box";
    for (const a of l) { if (a.o) { const p = new DOMPoint(...a.o).matrixTransform(inv); e.style.transformOrigin = `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`; } const v = a.k.toLowerCase(), u = a.k === "R" ? "deg" : a.k === "Y" ? "px" : "", z = a.k === "Y" ? "0 " : ""; if (a.a !== undefined) { e.style.setProperty(`--${v}a`, z + a.a + u); e.style.setProperty(`--${v}b`, z + a.b + u); } an.push(`mv${a.k} calc(var(--T)*${a.d}) ${a.k === "W" ? "linear" : "ease-in-out"} calc(var(--T)*${(-1 + a.p).toFixed(2)} - var(--o,0s)) infinite`); }
    e.style.animation = an.join(","); };
  const kids = [...svg.children], shadow = kids[0], body = document.createElementNS(NS, "g");
  // neighbors that move the same way share one wrapper, which is much less work for a phone
  const last = new Map(); at.forEach((l, e) => { const one = {}; l.forEach((a) => { one[a.k] = a; }); last.set(e, Object.values(one)); });
  new Set([...last.keys()].map((e) => e.parentNode)).forEach((p) => { let run = null, sig = ""; [...p.children].forEach((e) => { const l = last.get(e), s = l && l.length ? JSON.stringify(l) : ""; if (!s) { if (e.style.display !== "none") run = null; return; } if (!run || s !== sig) { run = document.createElementNS(NS, "g"); e.before(run); set(run, l, p); sig = s; if (kids.includes(e)) kids.splice(kids.indexOf(e), 0, run); } run.append(e); if (kids.includes(e)) kids.splice(kids.indexOf(e), 1); }); });
  svg.append(body); let inner = body; (M.body || []).forEach((a) => { const g = document.createElementNS(NS, "g"); inner.append(g); set(g, [a]); inner = g; });
  const ring = k.startsWith("lord_") || k.startsWith("ridden_"), ground = (e) => e === shadow && !M.sea && e.tagName === "ellipse", foam = M.sea ? all.filter((e) => e.ix === String(M.sea)) : [];
  kids.forEach((e) => { if (!ground(e)) inner.append(e); }); if (ground(shadow)) svg.prepend(shadow);
  if (go && M.legs) { const q = all.find((e) => e.ix === "2"); if (q) { let t = q; while (t.parentNode !== inner) t = t.parentNode; M.legs.forEach(([h, a]) => { const g = document.createElementNS(NS, "g"); g.innerHTML = h; t.before(g); set(g, [a]); }); } }
  if (foam.length) { const g = document.createElementNS(NS, "g"); g.append(...foam); svg.append(g); g.style.animation = "mvX calc(var(--T)*.5) ease-in-out calc(0s - var(--o,0s)) infinite"; }
  if (M.deep) body.setAttribute("clip-path", "url(#mvdeep)");
  svg.remove(); return svg;
}
// Standing units are moved on by hand about 15 times a second: slow movement looks the same, and a phone has a quarter of the work. If even that is heavy, it eases off further.
let gap = 66, heavy = 0; const t0 = performance.now();
function tick() {
  const us = document.getElementById("us"), now = performance.now(), on = us && !document.hidden && us.offsetParent !== null && !document.querySelector("dialog[open]");
  if (on) { for (const e of us.children) { const s = e.firstElementChild; if (e.hasAttribute("data-off") || !s || !s.classList.contains("rest") || !s.getAnimations) continue; if (!s.an) { s.an = s.getAnimations({ subtree: true }).filter((a) => a.animationName); s.a0 = s.an.map((a) => a.currentTime || 0); } s.an.forEach((a, i) => { a.currentTime = s.a0[i] + now - t0; }); }
    requestAnimationFrame(() => setTimeout(() => { const ms = performance.now() - now; heavy = ms > 55 ? heavy + 1 : Math.max(0, heavy - 1); if (heavy > 12 && gap < 250) { gap = Math.round(gap * 1.6); heavy = 0; } setTimeout(tick, Math.max(16, gap - ms)); }, 0)); }
  else setTimeout(tick, 250);
}
setTimeout(tick, 300);
return {
  clear: () => cache.clear(), // after a change of outfits
  pace: (m, tiles) => Math.round(Math.min({ 1: 260, 2: 250, 3: 215, 4: 185, 5: 160, 6: 140, 7: 120 }[m] || 100, 1500 / Math.max(1, tiles))), // milliseconds for one tile
  make: (k, go, art, plain, horse) => { const id = k + (go ? "+" : ""); if (!cache.has(id)) { if (!hold.isConnected) document.body.append(hold); let s = null; try { s = build(k, art, plain, horse, go); } catch (e) { console.error("motion", k, e); } cache.set(id, s); } const s = cache.get(id); return s && s.cloneNode(true); },
};
})();
