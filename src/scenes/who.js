/* The dog keeps the list. Norm fishes for your name with a magnifying glass, a thread and a candy cane. */
import { $, view, layer, seg, io, out, back, lerp, clamp, mouse, img, rand, TAU, RAD } from '../lib.js'
import { state, scenes } from '../engine.js'
import * as Norm from '../norm.js'
import * as Itsy from '../itsy.js'
import { sfx } from '../audio.js'

const P = Norm.POSES
const LIST = 'Ada:nice|The cat:no regrets|Norm:see spider|Grandma:untouchable|Tunde:nice, barely|Itsy:bit a man|Mei:nice|Luca:ate the star|Dad:resting his eyes|Zainab:nice|Sofia:shook the box|Kofi:nice|Uncle Ray:asleep by two|Priya:nice|Jonas:peeked|The dog:wrote this|Hana:nice|Mateo:hid the sprouts|Amara:nice|Auntie Bo:six puddings|Noor:nice|Fred:regifted|Yuki:nice|Emeka:sang too loud|Leila:nice|Theo:opened it early|Ngozi:nice|Paul:still untangling|Aisha:nice|Bea:blamed the dog|Omar:nice|Femi:took the big slice|Ines:nice|Tom:wore shorts|Raj:nice|Viktor:unplugged the lights|Lola:nice|Snowman:leaking|Kai:nice|Robin:early bird|Wanjiru:nice|Leo:under review|Halima:nice|Greta:kept the receipt|Bongani:nice|Hugo:licked it, put it back|Rosa:nice|Nils:ate the door off the house|Fatou:nice|Gran:cheats at cards|Diego:nice|Olga:won, gloated|Sefa:nice|Teddy:needs hugs|Ada B.:a different Ada|Ravi:nice|Marta:hid the last one|Kwame:nice|Ivo:batteries not included|Lin:nice|Otis:played it in October|Esi:nice|Gus:sat on the cake|Maya:nice'.split('|').map(s => s.split(':'))
const NICE = ['You let someone else have the last slice.', 'You laughed at the cracker joke. It was not funny.', 'You said you loved the socks.', 'You did the washing up before anyone asked.', 'You rang your mum.', 'You acted surprised. Very convincing.', 'You let the small one win.', 'You turned the big light off.', 'You waved back at a baby on the bus.', 'You held the door, and then the next door.', 'You folded the wrapping paper. All of it.', 'You asked if there was anything you could do.']
const BAD = ['You know exactly where the last mince pie went.', 'You shook a present. It was a snow globe.', 'You unplugged the lights to charge your phone.', 'You said “no gifts this year” and meant it.', 'You blamed the dog. The dog writes this list.', 'You peeked. March, top of the wardrobe.', 'You put the empty box back.']
const ODD = { norm: ['Pending.', 'He was bitten. It might not count.', 'see spider'], itsy: ['Naughty.', 'She bit a man. She would do it again.', 'bit a man'], santa: ['Nice try.', 'You cannot be on your own list.', 'nice try'], dog: ['Nice.', 'Such a good boy.', 'good boy'], chris: ['Nice.', 'Built this. Be kind.', 'nice'] }
const hash = s => [...s.toLowerCase()].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7)
const judge = n => { const k = n.toLowerCase(); if (ODD[k]) return { v: ODD[k][0], why: ODD[k][1], note: ODD[k][2] }; const h = hash(k); const ok = h % 10 < 7; const l = ok ? NICE : BAD; return { v: ok ? 'Nice.' : 'Naughty.', why: l[(h >>> 5) % l.length], note: ok ? 'nice' : 'naughty', ok } }
/* inside the dog picture: both lenses, the crown of the head, the point it tilts around */
const IW = 1130; const IH = 1229; const GL = [[322, 447, 56], [480, 424, 56]]; const CROWN = [286, 297]; const FEET = [640, 1229]
export const eye = { x: 0, y: 0, r: 0 }

function build (pin, scene) {
  const page = $('.page', pin); const safe = $('.safe', pin); const names = layer(page, 'names', 2, safe); const L = layer(page, 'cast', 2, safe); const bloom = layer(pin, 'bloom', 1)
  const dog = img('dog.webp'); dog.load(); const cane = img('cane.webp'); cane.load(); const from = scenes.find(s => s.id === 'cheese')
  const ask = $('.ask', pin); const form = $('form', pin); const input = $('input', pin); const ver = $('.verdict', pin); const V = $('.v', pin); const why = $('.why', pin); const appeal = $('.appeal', pin); const tip = $('.tip', pin)
  const say = ask.textContent; ask.setAttribute('aria-label', say); ask.innerHTML = [...say].map(c => `<span aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join(''); const letters = [...ask.children]
  let cells = []; let near = []; let slot = null; let D = { s: 1, x: 0, y: 0 }; let cw = 120; let ch = 52; let R = 90; let Z = 3; let rot = 0; let nh = 200; let rest = [0, 0]
  const lens = { x: 0, y: 0, vx: 0, vy: 0, on: false }; let goal = null; let hold = -9; let hops = []; let next = 0; let found = -1; let mood = 'open'; let moodT = -9; let seen = null
  const pt = (x, y) => { const c = Math.cos(rot); const s = Math.sin(rot); const dx = (x - FEET[0]) * D.s; const dy = (y - FEET[1]) * D.s; return [D.x + FEET[0] * D.s + dx * c - dy * s + D.ox, D.y + FEET[1] * D.s + dx * s + dy * c + D.oy] }

  /* the page is ruled like a ledger and every box has a tiny name in it */
  const entry = (g, c, big) => {
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `${c.f}px "Gochi Hand"`; g.fillStyle = big ? '#1d1512' : '#a4b0bd'; g.fillText(c.n, c.x, c.y + 1)
    g.font = `${c.f2}px "Gochi Hand"`; g.fillStyle = big ? (c.note.startsWith('nice') ? '#0b7a49' : '#c8141d') : '#bac5cf'; g.fillText(c.note, c.x, c.y + c.f * 0.92)
  }
  const fitText = c => { const g = names.x; const f = (view.tall ? 12.5 : 13.5) * view.k; g.font = '100px "Gochi Hand"'; c.w = g.measureText(c.n).width / 100; const lim = R / Z; c.f = Math.min(f, lim * 1.72 / Math.max(0.1, c.w)); c.f2 = Math.min(f * 0.72, lim * 1.62 / Math.max(0.1, g.measureText(c.note).width / 100)) }
  const rule = (g, x0, y0, x1, y1) => { g.beginPath(); for (let x = Math.floor(x0 / cw) * cw; x <= x1; x += cw) { g.moveTo(x, y0); g.lineTo(x, y1) } for (let y = Math.floor(y0 / ch) * ch; y <= y1; y += ch) { g.moveTo(x0, y); g.lineTo(x1, y) } g.stroke() }
  const ledger = () => { const g = names.clear(); g.strokeStyle = '#e6ecf1'; g.lineWidth = 1; rule(g, 0, 0, view.w, view.h); cells.forEach(c => c.show && entry(g, c, false)) }
  function size () {
    const W = view.w; const H = view.h; const tall = view.tall; page.style.transform = 'none'
    cw = tall ? W / Math.max(2, Math.round(W / 138 / view.k)) : W / Math.round(W / 124 / view.k); ch = (tall ? 46 : 52) * view.k; R = tall ? Math.min(W * 0.17, H * 0.085) : Math.min(H * 0.125, W * 0.075); Z = tall ? 2.9 : 3.1; nh = tall ? Math.min(H * 0.235, W * 0.52) : H * 0.36
    const s = tall ? Math.min(W * 0.00184, H * 0.00086) : Math.min(H * 0.00128, W * 0.00072); D = tall ? { s, x: W * 0.655 - 392 * s, y: H * 0.775 - 435 * s } : { s, x: W * 0.8 - 420 * s, y: H * 0.545 - 435 * s }; D.ox = D.oy = 0
    const rects = [ask, form, ver, tip].map(e => { const b = e.getBoundingClientRect(); return e === ver ? [b.left - 10, b.top - 8, b.left + (tall ? W : Math.min(W * 0.33, 520)), b.top + (tall ? 88 : H * 0.36)] : [b.left - 10, b.top - 8, b.right + 10, b.bottom + 8] })
    let map = null; try { const c = document.createElement('canvas'); c.width = 113; c.height = 123; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(dog, 0, 0, 113, 123); map = x.getImageData(0, 0, 113, 123).data } catch {}
    const under = (x, y) => { const i = Math.floor((x - D.x) / D.s / 10); const j = Math.floor((y - D.y) / D.s / 10); return !!map && i >= 0 && j >= 0 && i < 113 && j < 123 && map[(j * 113 + i) * 4 + 3] > 40 }
    cells = []; for (let y = ch / 2; y < H; y += ch) for (let x = cw / 2; x < W; x += cw) { const c = { x, y, show: !rects.some(r => x + cw / 2 > r[0] && x - cw / 2 < r[2] && y + ch * 0.3 > r[1] && y - ch * 0.3 < r[3]) }; c.free = c.show && !under(x, y) && !under(x + cw * 0.3, y); cells.push(c) }
    rest = tall ? [W * 0.235, H * 0.47] : [D.x + 30 * D.s - R * 0.9, H * 0.62]
    let k = 0; const give = c => { const e = LIST[k++ % LIST.length]; c.n = e[0]; c.note = e[1] }
    const d = c => Math.hypot((c.x - rest[0]), (c.y - rest[1]) * 0.8); const free = cells.filter(c => c.free).sort((a, b) => d(a) - d(b)); const st = pt(...CROWN); const boxes = [[st[0] - nh * 0.34, st[1] - nh * 0.6, st[0] + nh * 0.2, st[1] + nh * 0.2], ...rects.slice(0, 3)]
    // where the glass may rest: off the words, off his face, all of it on the page
    const gap = (c, b) => Math.hypot(c.x - clamp(c.x, b[0], b[2]), c.y - clamp(c.y, b[1], b[3])); const over = (v, m = 1.02) => Math.max(0, R * m - v) * 3; const edge = v => over(v, 1.12) * 2
    const furry = c => { for (let i = 0; i < 10; i++) if (under(c.x + Math.cos(i * 0.628) * R / Z, c.y + Math.sin(i * 0.628) * R / Z)) return true; return false }
    const cost = c => boxes.reduce((n, b) => n + over(gap(c, b)), edge(c.x) + edge(W - c.x) + edge(view.sh - c.y) + edge(c.y - 58 * view.k) + (furry(c) ? R : 0) + d(c) * 0.12)
    const best = free.map(c => [cost(c), c]).sort((a, b) => a[0] - b[0]); near = best.filter(q => q[0] < best[0][0] + R * 0.8).slice(0, tall ? 5 : 11).map(q => q[1]); free.forEach(give); cells.filter(c => !c.free).forEach(give); near.sort((a, b) => d(a) - d(b))
    cells.forEach(c => { if (c.n) fitText(c) }); slot = near[0] || cells[0]; slot.old = [slot.n, slot.note]; if (seen) { slot.n = seen.n; slot.note = seen.note; fitText(slot) }
    if (!lens.on) { lens.x = rest[0]; lens.y = rest[1] } ledger()
  }
  dog.load().then(() => { if (view.ready) size() })

  const type = () => { const n = input.value.trim(); found = -1; mood = 'open'; ver.classList.remove('on'); tip.classList.remove('off'); hops = []; seen = n ? { n, note: '?' } : null; [slot.n, slot.note] = n ? [n, '?'] : slot.old; fitText(slot); ledger(); goal = n ? [slot.x, slot.y] : null; hold = n ? state.t + 60 : -9 }
  input.addEventListener('input', type)
  form.addEventListener('submit', e => {
    e.preventDefault(); const n = input.value.trim(); if (!n) { input.focus(); tip.textContent = 'He needs a name to go on.'; return }
    input.blur(); type(); const j = judge(n); seen = { n, note: j.note, ...j }; hold = state.t + 60; sfx('paper'); tip.classList.add('off')
    const others = near.filter(c => c !== slot); hops = [0, 1, 2, 3].map(i => others[(hash(n) + i * 3) % others.length]).filter(Boolean).map(c => [c.x, c.y]); hops.push([slot.x, slot.y]); goal = hops.shift(); next = state.t + 0.42
  })
  const reveal = () => { slot.note = seen.note; fitText(slot); ledger(); found = state.t; V.textContent = seen.v; why.textContent = seen.why; appeal.textContent = 'Appeal'; appeal.disabled = false; ver.dataset.ok = seen.ok === false || seen.v === 'Naughty.' ? 'no' : 'yes'; ver.classList.add('on'); mood = seen.v === 'Naughty.' ? 'squint' : 'happy'; moodT = state.t; sfx(mood === 'happy' ? 'win' : 'paper') }
  appeal.addEventListener('click', () => { appeal.textContent = 'Appeal denied. Merry Christmas.'; appeal.disabled = true; mood = 'shut'; moodT = state.t; sfx('paper') })
  const point = e => { if (e.target.closest('form,.verdict')) return; if (hops.length) return; goal = [e.clientX, e.clientY]; hold = state.t + (e.pointerType === 'mouse' ? 1.6 : 3.4) }
  pin.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') point(e) }); pin.addEventListener('pointerdown', point)

  const eyes = (g, t, look) => {
    const m = mood !== 'open' && t - moodT < (mood === 'shut' ? 1.1 : 2.8) ? mood : 'open'; const blink = Math.sin(t * 0.83) > 0.988 || seg(state.u, 0.98, 1.1) < 1; const f = Math.floor(t * 8)
    GL.forEach(([x, y, r], k) => {
      g.save(); g.beginPath(); g.arc(x, y, r * 0.95, 0, TAU); g.clip(); g.fillStyle = 'rgba(17,19,27,.5)'; g.fillRect(x - r, y - r, r * 2, r * 2); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = r * 0.085
      const ring = (w, h, a0 = 0, a1 = TAU) => { g.beginPath(); for (let i = 0; i <= 30; i++) { const a = lerp(a0, a1, i / 30); const j = 1 + 0.03 * Math.sin(a * 3 + f * 2.1 + k) + 0.018 * Math.sin(a * 5 - f * 1.3); g.lineTo(x + Math.cos(a) * w * j, y + Math.sin(a) * h * j) } g.stroke() }
      if (m === 'happy') { g.lineWidth = r * 0.11; g.beginPath(); g.arc(x, y + r * 0.26, r * 0.46, Math.PI * 1.12, Math.PI * 1.88); g.stroke() } else if (m === 'shut' || blink) { g.beginPath(); g.arc(x, y - r * 0.3, r * 0.46, Math.PI * 0.16, Math.PI * 0.84); g.stroke() } else {
        ring(r * 0.52, r * 0.62); const px = x + look[0] * r * 0.24; const py = y + look[1] * r * 0.3; g.beginPath(); g.arc(px, py, r * 0.21, 0, TAU); g.fill()
        if (m === 'squint') { g.fillStyle = '#1b1c24'; g.fillRect(x - r, y - r, r * 2, r * 0.86); g.beginPath(); g.moveTo(x - r * 0.62, y - r * 0.12); g.lineTo(x + r * 0.62, y - r * 0.16); g.stroke() }
      }
      g.restore()
    })
  }
  const paint = (g, t, look) => { if (!dog.ok) return; g.save(); const o = pt(...FEET); g.translate(o[0], o[1]); g.rotate(rot); g.scale(D.s, D.s * (1 + Math.sin(t * 1.5) * 0.0035)); g.translate(-FEET[0], -FEET[1]); g.drawImage(dog, 0, 0, IW, IH); eyes(g, t, look); g.restore() }

  function update (u, t, dt, r) {
    const W = view.w; const H = view.h; const tall = view.tall; state.u = u
    // the flash of the camera before it
    if (r < 0.5) { page.style.visibility = 'hidden'; bloom.c.style.display = ''; const g = bloom.clear(); const k = r / 0.5; const at = from && from.lens ? from.lens : [0.5, 0.7]; const x = at[0] * W; const y = at[1] * H; const rr = Math.max(2, Math.pow(k, 2.2) * Math.hypot(W, H) * 2.1); const s = g.createRadialGradient(x, y, 0, x, y, rr); s.addColorStop(0, '#fff'); s.addColorStop(0.5, '#fff'); s.addColorStop(0.68, 'rgba(255,246,226,.8)'); s.addColorStop(1, 'rgba(255,214,150,0)'); g.globalAlpha = clamp(k * 5); g.fillStyle = s; g.fillRect(0, 0, W, H); return }
    page.style.visibility = 'inherit'; bloom.c.style.display = 'none'
    // through the glasses
    const z = seg(u, scene.len, scene.len + 1); const g = L.clear(); const e = out(seg(u, 0.52, 1.08)); D.ox = (1 - e) * W * 0.3; D.oy = (1 - e) * H * 0.75
    const lean = mood !== 'open' && t - moodT < 2.8 ? (mood === 'happy' ? -3.4 : 2.4) * Math.sin(seg(t - moodT, 0, 2.8) * Math.PI) : 0; rot = ((1 - e) * 16 + Math.sin(t * 0.7) * 0.7 + lean) * RAD
    const L1 = pt(GL[0][0], GL[0][1]); const Rl = GL[0][2] * D.s * 0.97; const open = io(seg(z, 0, 0.2)); const zz = Math.exp(io(seg(z, 0.1, 1)) * Math.log(Math.hypot(W, H) * 0.56 / Rl)); const mv = io(seg(z, 0.1, 0.8)); const cx = lerp(L1[0], W / 2, mv); const cy = lerp(L1[1], H / 2, mv)
    eye.x = cx; eye.y = cy; eye.r = Rl * zz * open
    if (z > 0) { page.style.transformOrigin = `${L1[0]}px ${L1[1]}px`; page.style.transform = `translate3d(${cx - L1[0]}px,${cy - L1[1]}px,0) scale(${zz})`; page.style.willChange = 'transform' } else { page.style.transform = 'none'; page.style.willChange = 'auto' }
    safe.style.opacity = 1 - seg(z, 0.02, 0.22); safe.style.visibility = z > 0.22 ? 'hidden' : ''
    names.c.style.opacity = seg(u, 0.6, 0.95)
    // where should the glass be?
    if (hops.length && t > next) { goal = hops.shift(); next = t + (hops.length ? 0.36 : 0.62); sfx('paper') } else if (seen && seen.v && found < 0 && !hops.length && t > next) reveal()
    if (t > hold && !(seen && found < 0 && seen.v)) { const i = Math.floor(t / 2.3); const c = seen && seen.v && t - found < 9 ? slot : near[Math.floor(rand(i * 3.7) * near.length)]; if (c) goal = [c.x, c.y] }
    const G = goal || rest; const K = 62; const C = 10.5; lens.vx += ((G[0] - lens.x) * K - lens.vx * C) * dt; lens.vy += ((G[1] - lens.y) * K - lens.vy * C) * dt; lens.x += lens.vx * dt; lens.y += lens.vy * dt; lens.on = true
    const f = document.activeElement === input ? (b => [b.left + b.width * 0.4, b.top])(form.getBoundingClientRect()) : [lens.x, lens.y]; const ec = pt(400, 435); const q = [f[0] - ec[0], f[1] - ec[1]]; const ql = Math.hypot(q[0], q[1]) || 1; const near1 = clamp(ql / (Math.min(W, H) * 0.3)); const look = found > 0 && t - found > 2.8 && t - found < 5 ? [0, 0.1] : [q[0] / ql * near1, q[1] / ql * near1]
    // the dog, Norm on its head, the cane, the thread
    const hi = seg(u, 0.98, 1.22); const seat = pt(...CROWN); const pop = back(hi, 1.5); const pose = { ...P.sit, lean: -2 + clamp(lens.vx / W * 6, -6, 6), headA: 13 + clamp((lens.y - rest[1]) / H * 30, -10, 10), lookX: 0.4, lookY: 0.5, aN: [66, 106], aF: [84, 118], hN: 'fist', hF: 'fist', lF: [80, 10 + Math.sin(t * 2) * 10, 4], lN: [74, -4 + Math.sin(t * 2 + 1.4) * 10, 0], mouth: found > 0 ? 'grin' : 'flat', brow: found > 0 ? 0.7 : 0.2 }
    const o = { x: seat[0], y: seat[1] + nh * 0.036, h: nh, face: -1, stand: false, suit: 1, time: t, line: '#2c0d10', furLine: '#b9a58d', red: '#d3141f', skin: '#fdeee0', feat: '#3a141a' }; const a = Norm.at(pose, 'hN', o); const b = Norm.at(pose, 'hF', o); const base = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + nh * 0.03]
    const cs = nh * (tall ? 0.98 : 1.04) / 676; const pull = clamp((lens.vy / H) * 14, -6, 8) + clamp((base[0] - lens.x) / W * 10, -4, 6); const ca = -((tall ? 6 : 47) + pull) * RAD; const tx = (-127 * Math.cos(ca) + 440 * Math.sin(ca)) * cs; const ty = (-127 * Math.sin(ca) - 440 * Math.cos(ca)) * cs; const T = [base[0] + tx, base[1] + ty]
    paint(g, t, look)
    const rod = () => { if (!cane.ok) return; g.save(); g.translate(base[0], base[1]); g.rotate(ca); g.drawImage(cane, -167 * cs, -615 * cs, 191 * cs, 676 * cs); g.restore() }
    if (hi > 0) { g.save(); g.translate(seat[0], seat[1]); g.scale(1, clamp(pop, 0, 1.15)); g.translate(-seat[0], -seat[1]); g.globalAlpha = clamp(hi * 4); rod(); Norm.draw(g, pose, o); g.restore() }
    // the glass
    const gl = seg(u, 1.12, 1.36); if (gl > 0) {
      const y = lerp(T[1] + R, lens.y, out(gl)); const x = lerp(T[0], lens.x, out(gl)); const RR = R * lerp(0.4, 1, out(gl)); const d = Math.hypot(x - T[0], y - RR * 1.16 - T[1])
      Itsy.silk(g, T[0], T[1], x, y - RR * 1.16, t, clamp(1 - d / (H * 0.3)) * 0.5, '#8b8f96', 1.4)
      g.save(); g.shadowColor = 'rgba(20,30,50,.3)'; g.shadowBlur = 26; g.shadowOffsetY = 14; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, RR, 0, TAU); g.fill(); g.restore()
      g.save(); g.beginPath(); g.arc(x, y, RR, 0, TAU); g.clip(); g.fillStyle = '#fff'; g.fill(); g.translate(x, y); g.scale(Z, Z); g.translate(-x, -y); const w = RR / Z + 2; g.strokeStyle = '#d3dce4'; g.lineWidth = 0.45; rule(g, x - w, y - w, x + w, y + w)
      for (const c of cells) if (c.show && Math.abs(c.x - x) < w + cw / 2 && Math.abs(c.y - y) < w + ch / 2) entry(g, c, true)
      if (found > 0) { const k = clamp((t - found) * 2.2); const rx = slot.w * slot.f / 2 + 5; g.strokeStyle = '#d0121b'; g.lineWidth = 1.15; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 44 * k; i++) { const A = -2.2 + i / 44 * TAU * 1.9; const e2 = 1 + i / 44 * 0.1; g.lineTo(slot.x + Math.cos(A) * rx * e2, slot.y - 3.4 + Math.sin(A) * slot.f * 0.68 * e2) } g.stroke() }
      if (x + w > D.x) paint(g, t, look); g.restore()
      const s = g.createRadialGradient(x, y, RR * 0.6, x, y, RR); s.addColorStop(0, 'rgba(120,170,205,0)'); s.addColorStop(1, 'rgba(110,160,200,.26)'); g.fillStyle = s; g.beginPath(); g.arc(x, y, RR, 0, TAU); g.fill()
      g.lineCap = 'round'; g.strokeStyle = '#17110f'; g.lineWidth = RR * 0.115; g.beginPath(); g.arc(x, y, RR * 1.03, 0, TAU); g.stroke(); g.lineWidth = RR * 0.05; g.beginPath(); g.arc(x, y - RR * 1.15, RR * 0.075, 0, TAU); g.stroke(); g.strokeStyle = '#f2b233'; g.lineWidth = RR * 0.028; g.beginPath(); g.arc(x, y, RR * 1.03, 0, TAU); g.stroke()
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = RR * 0.05; g.beginPath(); g.arc(x, y, RR * 0.85, Math.PI * 1.1, Math.PI * 1.34); g.stroke(); g.beginPath(); g.arc(x, y, RR * 0.85, Math.PI * 1.4, Math.PI * 1.44); g.stroke()
    }
    const n = seg(u, 0.72, 1.06) * letters.length; letters.forEach((s, i) => { s.style.opacity = n > i ? 1 : 0 }); const c = seg(u, 1.02, 1.24); form.style.opacity = c; form.style.transform = `translate3d(0,${(1 - out(c)) * 24}px,0)`; tip.style.opacity = tip.classList.contains('off') ? 0 : seg(u, 1.16, 1.32)
  }
  return { size, update }
}
export default { id: 'who', hold: 4, name: 'who are you', color: '#ff5d8f', bar: '#ffffff', span: 2.4, stop: 1.6, build }
