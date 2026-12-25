import { $, view, layer, cover, place, seg, hump, io, out, back, lerp, clamp, track, mouse, show, words, rise } from '../lib.js'
import { roll } from '../engine.js'
import * as Norm from '../norm.js'
import * as Itsy from '../itsy.js'

export const dot = { x: 0, y: 0, r: 10, k: 1 } // the dot of the i: the next scene opens inside it
const P = Norm.POSES

function build (pin) {
  const cam = $('.cam', pin); const photos = [...pin.querySelectorAll('.photo')]; const h1 = $('h1', pin); const l1 = $('.l1', h1); const l2 = $('.l2', h1); const i = $('i', h1)
  const L = layer(pin, 'cast', 2, $('.safe', pin)); const sub = $('.sub', pin); const hint = $('.scroll', pin); const say = [$('.say.a', pin), $('.say.b', pin)]
  const lines = say.map(s => words(s.firstElementChild)); const m = document.createElement('canvas').getContext('2d')
  let seat = { x: 0, y: 0, h: 300 }; let born = null; $('.roll', hint).onclick = () => roll(true)
  function size () {
    const W = view.w; const H = view.sh; const tall = view.tall
    m.font = '800 100px "Parkinsans Variable"'; m.letterSpacing = '-4px'
    const xh = m.measureText('x').actualBoundingBoxAscent / 100; const wide = m.measureText(tall ? 'ten' : 'bıtten').width / 100
    const fs = Math.min(W * (tall ? 0.86 : 0.755) / wide, H * (tall ? 0.29 : 0.52)); h1.style.fontSize = fs + 'px'
    const box = tall ? cover(2400, 1602, 0.574, 0.42, 1.04, W, view.h) : cover(2400, 1602, 0, 0.42, 1.2, W, view.h); photos.forEach(p => place(p, box))
    const put = (el, x, base) => { el.style.transform = 'none'; const b = el.lastElementChild.getBoundingClientRect().bottom - el.getBoundingClientRect().top; el.style.transform = `translate(${x}px,${base - b}px)` }
    const x0 = tall ? W * 0.065 : W * 0.055; const b1 = tall ? H * 0.315 : H * 0.665
    cam.style.transform = 'none'
    put(l1, x0, b1); let seatX; let b2 = b1
    if (tall) { b2 = b1 + fs * xh + Math.min(H * 0.19, W * 0.4); put(l2, x0, b2) } else put(l2, l1.getBoundingClientRect().right - fs * 0.0, b1)
    const r2 = l2.getBoundingClientRect(); const tw = m.measureText('t').width / 100 * fs
    seatX = r2.left + tw; seat = { x: seatX, y: b2 - fs * xh, h: Math.min(tall ? W * 0.72 : fs * 0.92, H * 0.42), fs }
    const ir = i.getBoundingClientRect(); dot.x = ir.left + (ir.width - fs * 0.06) / 2; dot.r = fs * (tall ? 0.142 : 0.122); dot.y = b1 - fs * xh - dot.r * 1.12
    sub.style.left = x0 + fs * 0.05 + 'px'; sub.style.top = (tall ? b2 + H * 0.035 : b1 + H * 0.06) + 'px'
    say.forEach(s => { s.style.left = x0 + fs * 0.05 + 'px'; s.style.top = (tall ? b2 + H * 0.045 : b1 + H * 0.055) + 'px' })
    cam.style.transformOrigin = `${dot.x}px ${dot.y}px`
  }
  function update (u, t) {
    if (born === null) born = t
    const drop = out(clamp((t - born - 0.2) / 1.5)); const sw = Math.exp(-(t - born) * 0.55) * Math.sin((t - born) * 3.2)
    const z = seg(u, 2.5, 3.5); dot.k = Math.pow(26, Math.pow(z, 1.35))
    cam.style.transform = `scale(${dot.k})`
    const dx = (mouse.sx - 0.5) * 14; const dy = (mouse.sy - 0.5) * 9; const b = photos[1]._b || (photos[1]._b = 1)
    h1.style.transform = `translate3d(${(-dx * 0.25 * b).toFixed(2)}px,0,0)`
    photos[1].firstElementChild.style.transform = `translate3d(${dx * 0.7}px,${dy * 0.7}px,0)`
    show(sub, 1 - seg(u, 0.12, 0.42), -40 * seg(u, 0.1, 0.45)); show(hint, (1 - seg(u, 0.05, 0.3)) * drop)
    ;[[0.45, 1.25], [1.45, 2.45]].forEach(([a, z2], n) => { say[n].style.opacity = 1 - seg(u, z2 - 0.05, z2 + 0.18); say[n].style.visibility = u > a - 0.1 && u < z2 + 0.2 ? 'inherit' : 'hidden'; rise(lines[n], seg(u, a, a + 0.4)) })
    const g = L.clear(); g.translate(dot.x, dot.y); g.scale(dot.k, dot.k); g.translate(-dot.x, -dot.y)
    const wake = seg(u, 0.75, 1.0); const legs = seg(u, 1.35, 2.15); const twitch = hump(u, 0.55, 0.62, 0.95, 1.05) * Math.sin(t * 34) * 0.05
    const bx = dot.x + Math.sin(t * 0.9) * dot.r * 0.03 + sw * dot.r * 0.55 + dx * 0.05; const by = lerp(-dot.r * 3, dot.y, drop < 1 ? back(drop, 0.9) : 1)
    const near = clamp(1 - Math.hypot(mouse.x * view.w - bx, mouse.y * view.h - by) / (dot.r * 5)) * (mouse.seen ? 1 : 0)
    const lx = clamp((seat.x + 80 - bx) / view.w * 2, -1, 1); const look = near > 0.1 && u < 1 ? [(mouse.x * view.w - bx) / dot.r / 4, (mouse.y * view.h - by) / dot.r / 4].map(v => clamp(v, -1, 1)) : [lx, 0.45]
    Itsy.draw(g, { x: bx, y: by, r: dot.r, t, legs, eyes: Math.max(wake, near > 0.35 && u < 0.6 ? 0.75 : 0), look, tilt: sw * 0.12 + twitch + Math.sin(t * 0.9) * 0.02, thread: [dot.x + dx * 0.02, -10, 0] })
    if (dot.k > 3.4) return
    const pose = track([[0, P.lounge], [1.75, P.lounge], [2.05, P.loungeLook], [9, P.loungeLook]], u, Norm.mix)
    const typing = u < 1.75 ? Math.max(0, Math.sin(t * 13)) * 1.6 * (Math.sin(t * 0.7) > -0.2 ? 1 : 0) : 0
    Norm.draw(g, { ...pose, aN: [pose.aN[0], pose.aN[1] + typing], lN: [pose.lN[0], pose.lN[1], pose.lN[2] + Math.sin(t * 2.1) * 7] }, { x: seat.x + seat.h * 0.175, y: seat.y - seat.h * 0.045, h: seat.h, stand: false, time: t, alpha: 1 - seg(dot.k, 2, 3.3), screen: 'rgba(190,225,255,.9)' })
  }
  return { size, update }
}
export default { id: 'hero', hold: 2.2, leaves: [0, 0.95, 2.3], name: 'bitten', color: '#e0202a', bar: '#4b3222', span: 2.5, stop: 0, build }
