// Every shot in the film that comes from the website. F is the frame inside the shot, u the place in the scene, t its clock.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)); const lerp = (a, b, k) => a + (b - a) * k; const seg = (v, a, b) => clamp((v - a) / (b - a))
const E = { lin: k => k, io: k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, s: k => k * k * (3 - 2 * k), out: k => 1 - (1 - k) ** 3, out5: k => 1 - (1 - k) ** 5, into: k => k ** 3, in2: k => k * k, out2: k => 1 - (1 - k) ** 2 }
const keys = (F, K) => { if (F <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (F <= K[i][0]) return lerp(K[i - 1][1], K[i][1], E[K[i][2] || 's']((F - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1] }
const S = module.exports = {}
const DROP = [['line(b, wb, 1.55, 2.1)', 'line(b, wb, 1.0, 2.1)']]
const sc = (id, T0, K, o = {}) => ({ scenes: [id], at: F => ({ id, u: keys(F, K), t: T0 + F / 30 * (o.speed || 1) }), ...o })
const HERO = { 'scenes/hero.js': [['const wake = seg(u, 0.75, 1.0); const legs = seg(u, 1.35, 2.15)', 'const wake = window.__w ?? seg(u, 0.75, 1.0); const legs = window.__l ?? seg(u, 1.35, 2.15)']] }
// 120-164 This is Norm.
S.norm = sc('hero', 12, [[0, .44], [3, .5], [12, .95, 'out2'], [47, 1.0]], { n: 46, dpr: 1.5, patch: HERO, vars: () => ({ __w: 0, __l: 0 }) })
// 165-239 over his shoulder: it opens its eyes, then stands up, one leg a quaver
S.wake = sc('hero', 13.5, [[0, 1.0], [15, 1.0], [38, 1.36], [43, 1.72], [56, 2.2, 'out2'], [75, 2.28]], { n: 75, dpr: 2, patch: HERO, vars: F => { const q = (F - 15) / 5; const i = Math.floor(q); const f = clamp(q - i); const need = k => (k <= 0 ? 0 : (k * .09 + .30) / 1.7); return { __w: seg(F, 3, 6), __l: F < 15 ? 0 : i >= 8 ? 1 : lerp(need(i), need(i + 1), E.out(f)) } } })
S.eyes = { ...S.wake, n: 15, dpr: 4, clip: [236, 240, 480, 270] }
// 240-261 wings
S.wings = sc('drop', 8, [[0, .92], [9, 1.26, 'out2'], [18, 1.9, 'lin'], [30, 2.0]], { n: 24, dpr: 1.25, patch: { 'scenes/drop.js': DROP }, vars: F => ({ __say: seg(F, 4, 12) }), css: '#drop .say.a,#drop .a{visibility:hidden!important}' })
S.lunge = sc('bite', 10, [[0, .3], [6, 1.0, 'in2']], { n: 6, sub: 48, shutter: 1 })
S.ow = sc('bite', 11, [[0, .91], [3, .99], [30, 1.17, 'lin']], { n: 30, dpr: 2 })
S.knit = sc('bite', 12, [[0, 1.52], [15, 2.0, 'out'], [30, 2.52, 'out2'], [45, 3.05, 'out'], [60, 3.5, 'out2']], { n: 60, dpr: 2 })
// 360-419 the words stay, he keeps changing: a look a quaver. Then the dog
const SUITS = { 'scenes/suits.js': [["const pose = side ?", "const pose = window.__pose ? { ...P[window.__pose], ...window.__more } : side ?"], ["red: '#c50f1a'", "red: window.__pose ? '#d3141f' : '#c50f1a'"]] }
const LOOK = [['hero', 128, 'rgba(22,116,52,.92)'], ['wave', 226, 'rgba(44,88,196,.92)'], ['cross', 44, 'rgba(176,100,24,.92)'], ['run1', 175, 'rgba(16,124,124,.92)'], ['shrug', 262, 'rgba(108,74,206,.92)'], ['cheer', 20, 'rgba(206,84,24,.92)']]
S.suits = sc('suits', 6, [[0, .955], [5, 1.34, 'out2'], [44, 1.44, 'lin'], [45, 1.56], [51, 2.03, 'out2'], [60, 2.15, 'lin']], { n: 60, dpr: 1.5, patch: SUITS, vars: F => { const i = Math.floor((F - 15) / 5); const L = i >= 0 && i < 6 ? LOOK[i] : null; return { __pose: L && L[0], __skin: L && L[2], __more: { hatSway: L ? 16 * (1 - ((F - 15) % 5) / 5) : 0, eyes: 'open', mouth: 'grin' } } }, each: (p, f) => p.evaluate(h => { document.querySelector('#suits .photo').style.filter = h ? `hue-rotate(${h}deg) saturate(1.05) brightness(1.12)` : 'none' }, f >= 15 && f < 45 ? LOOK[Math.floor((f - 15) / 5)][1] : 0) })
// 420-539 one giant a bar, each lands on the big drum
const FOG = { 'scenes/fog.js': [['const k = seg(u, q.k.at, q.k.at + 0.62); const e = out(k)', 'const k = window.__g ? window.__g[q.el.dataset.who] : seg(u, q.k.at, q.k.at + 0.62); const e = out(k)'], ["q.el.style.opacity = Math.min(1, k * 1.5)", "q.el.style.opacity = Math.min(1, k * 2.6)"]] }
const HIT = { santa: 0, snowman: 30, teddy: 60, ginger: 90, robin: 92 }
S.fog = sc('fog', 5, [[0, .97], [10, 1.2, 'out2'], [28, 1.26, 'lin'], [40, 1.44], [58, 1.5, 'lin'], [87, 1.93, 'lin'], [101, 2.4, 'out2'], [120, 2.6, 'lin']], { n: 122, dpr: 2, patch: FOG, vars: F => ({ __g: Object.fromEntries(Object.entries(HIT).map(([n, f]) => [n, clamp((F - f + 4) / 13)])) }) })
// 540-659 twelve windows, twelve notes: quavers 0 2 3 4 of three bars
const ROOF = { 'scenes/roof.js': [
  ["const fire = i => {", "window.__fire = (i, at) => shots.push({ i, t: at, g: gifts[(i * 3 + 1) % 5] }); const fire = i => {"],
  ["t < s.t ? seg(t, s.t - 0.16, s.t) : 1 - io(seg(t, s.t + 0.16, s.t + 0.5))", "t < s.t ? seg(t, s.t - 0.13, s.t) : 1 - io(seg(t, s.t + 0.06, s.t + 0.3))"],
  ["won += ((hits === 12 ? 1 : 0) - won) * Math.min(1, dt * 3)", "won = hits === 12 ? io(clamp((t - Math.max(...lit)) * 2.4)) : 0"],
  ["if (u > 1.45 && u < 2.6 && !auto && dt)", "if (false)"]] }
const NOTES = [0, 1, 2].flatMap(b => [0, 10, 15, 20].map(q => b * 30 + q)); const PATH = [0, 1, 2, 5, 4, 3, 6, 7, 8, 11, 10, 9]
S.roof = sc('roof', 5, [[0, .5], [12, 1.12, 'out2'], [20, 1.36, 'out2'], [120, 1.44, 'lin']], { n: 122, dpr: 2, patch: ROOF, css: '#roof .done{transition:none!important}#roof .again{display:none!important}', setup: p => p.evaluate(([n, w]) => { window.bitten.seek('roof', .4, 3); n.forEach((f, i) => window.__fire(w[i], 5 + f / 30 - .725)) }, [NOTES, PATH]) })
// 660-841 a heave a crotchet; the stop; then everything hangs in the air until the band comes back
const PULL = { 'scenes/pull.js': [["const tug = Math.pow(Math.max(0, Math.sin(tugT)), 2)", "const tug = window.__tug ?? Math.pow(Math.max(0, Math.sin(tugT)), 2)"], ["const w1 = moving > 0 ? 0.5 + 0.5 * Math.sin(t * 6) : tug * work", "const w1 = moving > 0 ? tug : tug * work"], ["const bob = Math.abs(Math.sin(t * 8.4))", "const bob = Math.abs(Math.sin(t * 9.4248))"], ["g.rotate(Math.sin(t * 8.4) * 0.022)", "g.rotate(Math.sin(t * 9.4248) * 0.03)"]] }
const PK = [[0, .8], [10, 1.12, 'out2'], [30, 1.46, 'lin'], [40, 1.62, 'lin'], [54, 2.04], [70, 2.36, 'lin'], [84, 2.72, 'lin'], [104, 3.2, 'lin'], [120, 3.56, 'lin'], [126, 3.75, 'out2'], [131, 3.88, 'lin'], [150, 4.03, 'lin'], [163, 4.62, 'out2'], [182, 4.72, 'lin']]
S.pull = { scenes: ['pull'], n: 182, dpr: 2, patch: PULL, at: F => { const b = Math.floor(F / 10); const q = F / 10 - b; const G = F < 120 ? 10 * (b + lerp(q, 1 - (1 - q) ** 2, .75)) : F; const T = F < 135 ? F : F < 150 ? 135 + (F - 135) * .3 : 139.5 + F - 150; return { id: 'pull', u: keys(G, PK), t: 5 + T / 30 } }, vars: F => { const q = (F % 10) / 10; return { __tug: F >= 135 ? 0 : q < .22 ? E.out(q / .22) : 1 - E.io((q - .22) / .78) } } }
// 840-929 wrap one: live, so the box swings and the form works
const click = (p, q, i = 0) => p.evaluate(([q, i]) => document.querySelectorAll(q)[i].click(), [q, i])
const type = (p, q, v) => p.evaluate(([q, v]) => { const e = document.querySelector(q); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })) }, [q, v])
const live = (id, K, o) => ({ scenes: [id], live: true, at: F => ({ id, u: keys(F, K) }), ...o })
S.wrap = live('wrap', [[0, .22], [26, 1.62, 'out2'], [32, 1.75, 'lin'], [90, 1.78, 'lin']], { n: 92, dpr: 2, css: '#wrap .boxat{will-change:auto}', each: async (p, f) => {
  const P = { 30: 1, 35: 2, 40: 3, 45: 4, 50: 0 }; const R = { 32: 2, 42: 1, 52: 0 }; if (P[f] !== undefined) await click(p, '#wrap .papers button', P[f]); if (R[f] !== undefined) await click(p, '#wrap .ribs button', R[f])
  const N = { 58: 'M', 60: 'Mu', 62: 'Mum' }; const Y = { 65: 'C', 66: 'Ch', 67: 'Chr', 68: 'Chri', 69: 'Chris' }; const M = 'Thank you for everything.'; if (N[f]) await type(p, '#wrap [data-k=n]', N[f]); if (Y[f]) await type(p, '#wrap [data-k=f]', Y[f]); if (f >= 70 && f <= 79) await type(p, '#wrap [data-k=m]', M.slice(0, Math.ceil((f - 69) * 2.5))); if (f === 82) await click(p, '#wrap .copy')
} })
// the other end of the link, on a phone
const PHONE = { w: 390, h: 844, dpr: 2, mobile: true }
S.open = { ...PHONE, scenes: [], live: true, rate: 1.45, n: 32, pre: 5, wait: 1500, setup: async p => { await p.evaluate(() => { const G = window.bitten.gift; G.tap(); G.tap(); G.tap() }) }, gift: { n: 'Mum', f: 'Chris', m: 'Thank you for everything.', p: 0, r: 0 } }
S.cheese = sc('cheese', 5, [[0, .6], [13, 1.46, 'out2'], [30, 1.62, 'lin']], { n: 32, dpr: 1.5 })
// 1050-1139 who are you
const WHO = { 'scenes/who.js': [['next = state.t + 0.42', 'next = state.t + 0.06'], ['next = t + (hops.length ? 0.36 : 0.62)', 'next = t + (hops.length ? 0.1 : 0.27)'], ['const K = 62; const C = 10.5;', 'const K = 190; const C = 19;']] }
S.who = live('who', [[0, .55], [26, 1.62, 'out2'], [90, 1.66, 'lin']], { n: 92, dpr: 2, patch: WHO, css: '#who .verdict,#who .verdict *{transition-duration:.12s!important}', each: async (p, f) => { const N = { 20: 'C', 22: 'Ch', 25: 'Chr', 27: 'Chri', 30: 'Chris' }; if (N[f]) await type(p, '#who input', N[f]); if (f === 36) await p.evaluate(() => document.querySelector('#who form').requestSubmit()) } })
// 1140-1259 five lights on five quavers, out on the bar, slow motion, over the line on the last one
const RACE = { 'scenes/race.js': [["const s0 = seg(u, 0.5, 0.95)", "const s0 = window.__s0 ?? seg(u, 0.5, 0.95)"]] }; const NOW = Date.parse('2026-12-25T13:30:00Z')
S.race = { scenes: ['race'], n: 122, dpr: 2, patch: RACE, date: NOW, at: F => ({ id: 'race', u: keys(F, [[0, .5], [9, .95, 'out2'], [29, .969, 'lin'], [36, 1.16, 'lin'], [58, 1.72, 's'], [62, 1.765, 'lin'], [90, 1.872, 'lin'], [104, 2.0, 'out2'], [122, 2.1, 'lin']]), t: 5 + keys(F, [[0, 0], [60, 2, 'lin'], [90, 2.3, 'lin'], [122, 3.37, 'lin']]) }), vars: F => ({ __s0: F < 0 ? 0 : (Math.min(5, Math.floor(F / 5) + 1) + .1) / 5.6 }) }
// 1260-1319 four clinks
const TOG = { 'scenes/together.js': [["const hop = t - hit < 0.7 ?", "const hop = window.__hop !== undefined ? window.__hop : t - hit < 0.7 ?"], ["const k = seg(u, 1.18 + i * 0.045, 1.36 + i * 0.045)", "const k = window.__row ? window.__row[i] : seg(u, 1.18 + i * 0.045, 1.36 + i * 0.045)"]] }
S.together = sc('together', 5, [[0, .5], [12, 1.42, 'out2'], [60, 2.0, 'lin']], { n: 62, dpr: 2, patch: TOG, vars: F => { const q = F % 15; return { __hop: F < 14 ? 0 : Math.sin(clamp(q / 11) * Math.PI) * Math.exp(-q / 11), __row: [5, 14, 15, 29, 30, 44, 45].map(f => clamp((F - f + 1) / 5)) } } })
// 1320-1409 it wears off. Then he presses the button
S.dawn = live('dawn', [[0, .42], [12, 1.12, 'out2'], [22, 1.5, 'lin'], [48, 2.16, 'lin'], [90, 2.2, 'lin']], { n: 92, dpr: 2, patch: { 'scenes/dawn.js': [['boost = 1; off -= 5;', 'boost = 1; off -= 60;']] }, css: '#dawn .safe{--x:0}', each: async (p, f) => { if (f === 60) await click(p, '#dawn .btn') } })
S.wall = sc('wall', 5, [[0, 1.0], [14, 1.72, 'out2'], [30, 1.78, 'lin']], { n: 32, dpr: 1.25 })
S.take = sc('take', 5, [[0, .95], [10, 1.55, 'out2'], [30, 1.65, 'lin']], { n: 32, dpr: 1.25 })
// the stage: Norm and the bauble alone, on nothing
const STAGE = { html: require('fs').readFileSync(__dirname + '/stage.html', 'utf8'), stage: true, alpha: true, wait: 200 }
S.seat = { ...STAGE, n: 30, dpr: 1.5 }; S.end = { ...STAGE, n: 137, dpr: 1.5 }; S.leap = { ...STAGE, n: 140, sub: 48, shutter: 1, act: 'end' }; S.kick = { ...STAGE, n: 60, dpr: 1.25 }
S.slow = { ...S.race, n: 106, dpr: 2.5 }

// the story in a pocket: one flick, one picture
const TOP = { hero: 0, drop: 2.5, bite: 5.5, suits: 9.2, fog: 11.55, roof: 14.65, pull: 17.55, wrap: 22.3, cheese: 25, who: 27.4, race: 29.8, together: 32.8, dawn: 35.5, wall: 37.75, take: 40.25 }
const tour = (from, L) => { const at = L.map(([f, id, u]) => [f, TOP[id] + u]); return { w: 390, h: 844, dpr: 1.5, mobile: true, scenes: [...new Set(L.map(l => l[1]))], n: 90, date: NOW, at: F => { let p = at[0][1]; for (let i = 1; i < at.length; i++) p = lerp(p, at[i][1], E.out(seg(F, at[i][0], at[i][0] + 11))); const id = Object.keys(TOP).filter(k => TOP[k] <= p + .001).pop(); return { id, u: p - TOP[id], t: 6 + F / 30 } } } }
S.p0 = tour(0, [[0, 'hero', 0], [15, 'drop', 1.2], [31, 'bite', 1.1], [46, 'suits', 1.3], [61, 'fog', 2.4], [76, 'roof', 1.6]])
S.p1 = tour(30, [[0, 'pull', 1.2], [46, 'pull', 2.42], [61, 'pull', 4.7], [76, 'wrap', 1.75]])
S.p2 = tour(30, [[0, 'roof', 1.6], [46, 'pull', 1.2], [61, 'pull', 2.42], [76, 'pull', 4.7]])
S.p3 = tour(60, [[0, 'who', 1.6], [76, 'race', 2.1]])
S.p4 = tour(60, [[0, 'dawn', 1.4], [76, 'wall', 1.75]])
S.roofx = { ...S.roof, css: S.roof.css + '#roof .big,#roof .count,#roof .done{visibility:hidden!important}' }
S.suitsx = { ...S.suits, css: '#suits .big,#suits .t1,#suits .t2{visibility:hidden!important}' }
