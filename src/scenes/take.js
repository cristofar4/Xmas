/* Take him home. The wall shrinks into a phone, and every wallpaper is painted for the screen it will live on. */
import { $, view, layer, seg, io, out, back, lerp, clamp, words, rise, mouse } from '../lib.js'
import { state } from '../engine.js'
import { PAPERS, load, paint } from '../papers.js'
import { save } from '../save.js'
import { sfx } from '../audio.js'

/* the phone and the tablet on the page */
export const phone = { x: 0, y: 0, w: 100, h: 200, r: 14 }
export const tablet = { x: 0, y: 0, w: 100, h: 75, r: 10 }
/* the window the last scene is seen through: the whole screen at k = 0, the phone at k = 1 */
export const hole = k => { const e = io(k); return { x: lerp(0, phone.x, e), y: lerp(0, phone.y, e), w: lerp(view.w, phone.w, e), h: lerp(view.h, phone.h, e), r: lerp(0, phone.r, Math.min(1, e * 2.4)) } }
const round = h => { const { x, y, w, r } = h; const b = y + h.h; const c = x + w; return `M${x + r} ${y}H${c - r}A${r} ${r} 0 0 1 ${c} ${y + r}V${b - r}A${r} ${r} 0 0 1 ${c - r} ${b}H${x + r}A${r} ${r} 0 0 1 ${x} ${b - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z` }

function build (pin) {
  const bg = $('.bg', pin); const h2 = $('.big', pin); const w = words(h2); const line = $('.line', pin); const D = { p: $('.dev.p', pin), t: $('.dev.t', pin) }; const cv = { p: $('canvas', D.p), t: $('canvas', D.t) }; const pick = $('.pick', pin); const name = $('.name', pin); const note = $('.note', pin); const go = $('.go', pin); const mine = $('.mine', pin); void layer
  let on = 0; let since = 0; let frame = -1; let busy = false
  const thumbs = PAPERS.map((p, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', `Wallpaper ${i + 1}: ${p.name}`); b.innerHTML = `<img alt="" src="./img/${p.thumb}">`; b.onclick = () => set(i); pick.append(b); return b })
  const set = i => {
    on = (i + PAPERS.length) % PAPERS.length; const p = PAPERS[on]; load(p).then(() => { frame = -1 }); load(PAPERS[(on + 1) % PAPERS.length]); name.textContent = p.name; $('b', note).textContent = p.from; $('span', note).textContent = p.says; thumbs.forEach((b, n) => b.setAttribute('aria-pressed', n === on)); for (const d of [D.p, D.t]) { d.classList.toggle('dark', !!p.dark); d.classList.remove('in'); void d.offsetWidth; d.classList.add('in') } since = state.t; frame = -1
  }
  D.p.addEventListener('click', () => { set(on + 1); sfx('shutter') }); D.t.addEventListener('click', () => { set(on + 1); sfx('shutter') })
  const own = () => { const k = Math.min(3.5, devicePixelRatio || 1); const s = [Math.round(screen.width * k), Math.round(screen.height * k)]; if (view.tall !== s[1] > s[0]) s.reverse(); const f = Math.min(1, 3000 / Math.max(...s)); return s.map(v => Math.round(v * f)) }
  go.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || busy) return; busy = true; const [W, H] = b.dataset.size ? b.dataset.size.split('x').map(Number) : own(); const t = b.textContent; b.textContent = 'Painting…'
    await new Promise(resolve => setTimeout(resolve, 30)); const p = PAPERS[on]; const c = await paint(p, W, H); save(c, `norm-${p.id}-${W}x${H}.jpg`); b.textContent = 'He’s yours.'; sfx('chime', on); setTimeout(() => { b.textContent = t; busy = false }, 1600)
  })
  const clock = () => { const n = new Date(); const d = n.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }); const h = n.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }); pin.querySelectorAll('.lock small').forEach(e => { e.textContent = d }); pin.querySelectorAll('.lock b').forEach(e => { e.textContent = h }) }
  const size = () => {
    const W = view.w; const H = view.sh; const tall = view.tall
    const s = own(); mine.textContent = tall ? 'Save for this phone' : 'Save for this screen'; mine.title = `${s[0]} × ${s[1]}`; $('i', line).textContent = `${s[0]} × ${s[1]}`; pin.classList.toggle('self', tall)
    if (tall) { const y = Math.max(H * 0.18, line.offsetTop + line.offsetHeight + 14 * view.k); const h = Math.min(H * 0.5, W * 1.12, name.offsetTop - 14 * view.k - y); const pw = h * 0.462; Object.assign(phone, { w: pw, h, x: W * 0.085, y, r: pw * 0.14 }); const th = h * 0.6; Object.assign(tablet, { w: th * 4 / 3, h: th, x: W * 0.085 + pw * 0.62, y: y + h * 0.2, r: th * 0.06 }) } else {
      const g = W * 0.018; let h = Math.min(H * 0.665, W * 0.4); const all = h * 0.462 + g + h * 4 / 3; const room = W * 0.655; if (all > room) h *= room / all; const pw = h * 0.462; const tw = h * 4 / 3; const x = W - W * 0.044 - tw - g - pw; const y = (H - h) * 0.46; Object.assign(phone, { w: pw, h, x, y, r: pw * 0.13 }); Object.assign(tablet, { w: tw, h, x: x + pw + g, y, r: h * 0.05 })
    }
    for (const [d, q, c] of [[D.p, phone, cv.p], [D.t, tablet, cv.t]]) { d.style.cssText += `;left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px;border-radius:${q.r}px;--u:${(q.w / 100).toFixed(3)}px`; const k = Math.min(2, view.dpr); c.width = Math.round(q.w * k); c.height = Math.round(q.h * k) } frame = -1
  }
  set(0)
  function update (u, t, dt, r) {
    const H = view.h; const tall = view.tall; const mx = mouse.sx - 0.5
    bg.style.clipPath = r >= 1 ? 'none' : `path(evenodd,"M0 0H${view.w + 2}V${H + 2}H0Z${round(hole(seg(r, 0.04, 0.9)))}")`
    const f = Math.floor(t * 8); if (f !== frame && u > 0.5) { frame = f; if (f % 40 === 0 || since === 0) clock(); since = since || t; for (const c of [cv.p, cv.t]) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); PAPERS[on].draw(g, c.width, c.height, t, false) } }
    // the screen goes dark, and wakes up as a phone
    const off = r >= 1 ? 0 : Math.min(seg(r, 0.8, 0.88), 1 - seg(r, 0.9, 0.99)); D.p.style.setProperty('--off', off.toFixed(3)); D.p.style.visibility = r > 0.8 ? 'inherit' : 'hidden'; D.p.classList.toggle('woke', r > 0.89); const ti = back(seg(u, 0.78, 1.16), 1.15); D.t.style.visibility = u > 0.78 ? 'inherit' : 'hidden'; D.t.style.transform = tall ? `translate3d(${(1 - ti) * view.w * 0.7}px,0,0) rotate(${3 - (1 - ti) * 8}deg)` : `translate3d(${(1 - ti) * view.w * 0.6 + mx * 8}px,0,0)`
    rise(w, seg(u, 0.72, 1.1)); for (const [e, a] of [[line, 1.0], [pick, 1.1], [go, 1.16], [name, 1.08]]) { const k = seg(u, a, a + 0.22); e.style.opacity = k; e.style.visibility = k > 0 ? 'inherit' : 'hidden' }
    D.p.classList.toggle('ping', u > 1.25); void clamp; void out; void dt
  }
  clock(); return { size, update }
}
export default { id: 'take', hold: 3.4, name: 'take him home', color: '#cfc2b0', bar: '#ebe4d9', span: 2.2, stop: 1.6, build }
