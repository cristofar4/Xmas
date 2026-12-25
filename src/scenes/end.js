/* The living room again. Everything is as it was. Nearly. */
import { $, view, layer, cover, place, seg, io, out, back, lerp, clamp, mouse, words, rise } from '../lib.js'
import { goto } from '../engine.js'
import * as Norm from '../norm.js'
import * as Itsy from '../itsy.js'
import { phone } from './take.js'
import { FLICKR, UNSPLASH, REST } from '../credits.js'

const P = Norm.POSES
function build (pin) {
  const cam = $('.cam', pin); const photos = [...pin.querySelectorAll('.photo')]; const h = $('h2', pin); const a = $('.l1', h); const b = $('.l2', h); const dotEl = $('i', b); const L = layer(cam, 'cast', 2); const kept = $('.kept', pin); const foot = $('.foot', pin); const m = document.createElement('canvas').getContext('2d'); const list = $('.credits', pin); void words; void rise
  let fs = 100; let seat = { x: 0, y: 0, h: 200 }; let dot = { x: 0, y: 0, r: 10, top: 0 }; let since = null
  const size = () => {
    const W = view.w; const H = view.sh; const tall = view.tall; m.font = '800 100px "Parkinsans Variable"'; m.letterSpacing = '-4px'; const M = s => m.measureText(s).width / 100; const xh = m.measureText('x').actualBoundingBoxAscent / 100; const cap = m.measureText('M').actualBoundingBoxAscent / 100
    const box = tall ? cover(2400, 1602, 0.574, 0.42, 1.04, W, view.h) : cover(2400, 1602, 0, 0.42, 1.2, W, view.h); photos.forEach(p => place(p, box))
    fs = Math.min(W * (tall ? 0.89 : 0.62) / M('Chrıstmas'), H * (tall ? 0.15 : H < 500 ? 0.245 : 0.285)); h.style.fontSize = fs + 'px'; const x0 = tall ? W * 0.05 : W * 0.055; const b1 = tall ? H * 0.32 : H * 0.385; const b2 = b1 + fs * (tall ? 1.16 : 1.04)
    const put = (e, x, y) => { e.style.transform = 'none'; const q = e.lastElementChild.getBoundingClientRect().bottom - e.getBoundingClientRect().top; e.style.transform = `translate(${x}px,${y - q}px)` }; cam.style.transform = 'none'; pin.style.clipPath = 'none'; put(a, x0, b1); put(b, x0, b2)
    const iw = M('ı') * fs; dot = { x: x0 + (M('Chr') + M('ı') / 2) * fs - fs * 0.018, r: fs * 0.125, y: b2 - fs * xh - fs * 0.15, top: b1 - fs * xh * 0.02 }; void dotEl; void iw; void cap
    const sh = tall ? Math.min(W * 0.47, H * 0.25) : Math.min(fs * 1.42, H * 0.34); seat = { x: x0 + (tall ? M('Chrıst') + 0.2 : M('Chrıstm') + 0.18) * fs, y: b2 - fs * xh, h: sh }
    kept.style.left = (tall ? seat.x + sh * 0.2 : seat.x + sh * 0.56) + 'px'; kept.style.top = (tall ? seat.y - sh * 1.02 : b1 - fs * 0.62) + 'px'
  }
  const ul = (rows, note) => `<ul>${rows.map(([what, who, url]) => `<li><span>${what}</span><a href="${url}" target="_blank" rel="noopener">${who}</a></li>`).join('')}</ul>${note ? `<p>${note}</p>` : ''}`
  $('.list', list).innerHTML = `<h3>From Flickr, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a></h3>${ul(FLICKR, 'All of these were cut out of their backgrounds and some were recoloured.')}<h3>From Unsplash</h3>${ul(UNSPLASH, REST)}<h3>The tune</h3><p>Shchedryk by Mykola Leontovych, 1916. You know it as Carol of the Bells.</p>`
  const open = on => { on ? list.showModal() : list.close(); document.documentElement.classList.toggle('held', on) }; list.addEventListener('close', () => document.documentElement.classList.remove('held')); $('.who', pin).addEventListener('click', () => open(true)); $('.shut', list).addEventListener('click', () => open(false)); list.addEventListener('click', e => { if (e.target === list) open(false) })
  $('.again', pin).addEventListener('click', () => goto('hero', false)); $('.one', pin).addEventListener('click', () => goto('wrap'))
  function update (u, t, dt, r) {
    const W = view.w; const H = view.h; const tall = view.tall; const g = L.clear(); const dx = (mouse.sx - 0.5) * 14; const dy = (mouse.sy - 0.5) * 9
    // it comes out of the phone
    if (r < 1) { const e = io(seg(r, 0.1, 1)); const q = { x: lerp(phone.x, 0, e), y: lerp(phone.y, 0, e), w: lerp(phone.w, W, e), h: lerp(phone.h, H, e), r: lerp(phone.r, 0, e) }; pin.style.clipPath = `inset(${q.y.toFixed(1)}px ${(W - q.x - q.w).toFixed(1)}px ${(H - q.y - q.h).toFixed(1)}px ${q.x.toFixed(1)}px round ${q.r.toFixed(1)}px)`; pin.style.opacity = seg(r, 0, 0.12); const s = Math.max(q.w / W, q.h / H); const fx = lerp(tall ? 0.5 : 0.42, 0.5, e); cam.style.transform = `translate3d(${(q.x + q.w / 2 - W * fx * s).toFixed(1)}px,${(q.y + q.h / 2 - H * 0.5 * s).toFixed(1)}px,0) scale(${s.toFixed(4)})` } else { pin.style.clipPath = 'none'; pin.style.opacity = 1; cam.style.transform = 'none' }
    photos[1].firstElementChild.style.transform = `translate3d(${dx * 0.7}px,${dy * 0.7}px,0)`
    if (r >= 0.98 && since === null) since = t; if (r < 0.7) since = null; const s = since === null ? 0 : t - since
    // she is a bauble. she is. then you look away
    const peek = s > 5 ? clamp(Math.sin((s - 5) * 0.62) * 9 - 5.2) : 0; const sw = Math.sin(t * 0.9) * 0.03
    Itsy.draw(g, { x: dot.x + sw * dot.r, y: dot.y, r: dot.r, t: t * 0 + 1.2, eyes: peek, look: [Math.sin(t * 0.8), -0.2], tilt: sw, thread: [dot.x, dot.top, 0], silk: 'rgba(60,30,16,.75)' })
    const typing = Math.max(0, Math.sin(t * 13)) * 1.6 * (Math.sin(t * 0.7) > -0.2 ? 1 : 0); const look = seg(peek, 0.3, 1); const p = Norm.mix({ ...P.lounge, hat: 1, hatSway: Math.sin(t * 1.3) * 1.2 }, { ...P.lounge, headA: 8, eyes: 'open', hat: 1, brow: 0.4 }, look)
    Norm.draw(g, { ...p, hat: 1, aN: [p.aN[0], p.aN[1] + typing], lN: [p.lN[0], p.lN[1], p.lN[2] + Math.sin(t * 2.1) * 7] }, { x: seat.x + seat.h * 0.12, y: seat.y - seat.h * 0.045, h: seat.h, stand: false, time: t, screen: 'rgba(190,225,255,.9)', red: '#d3141f', furLine: '#d9c7ae' })
    const k = seg(u, 0.96, 1.1); kept.style.opacity = k; kept.style.transform = `rotate(-5deg) scale(${0.8 + 0.2 * back(k)})`; foot.style.opacity = seg(u, 0.9, 1.05); foot.style.visibility = u > 0.9 ? 'inherit' : 'hidden'; void out; void dt
  }
  return { size, update }
}
export default { id: 'fin', name: 'the end', color: '#ffd88a', bar: '#4b3222', span: 1.15, stop: 1.1, build }
