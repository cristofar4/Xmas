import { $, view, layer, cover, place, seg, hump, io, out, into, back, elastic, lerp, clamp, mouse, words, rise } from '../lib.js'
import * as Norm from '../norm.js'

const P = Norm.POSES
function build (pin) {
  const photo = $('.photo', pin); const safe = $('.safe', pin); const L = layer(pin, 'cast', 2, $('.dog', pin)); const a = $('.t1', pin); const b = $('.t2', pin); const wa = words(a); const wb = words(b); const dog = $('.dog', pin); const line = $('.big', pin); const wl = words(line); let box
  const size = () => { box = cover(2000, 1333, 0.42, 0.7, 1.12); place(photo, box) }
  function update (u, t) {
    const W = view.w; const H = view.h; const tall = view.tall; const g = L.clear(); const mx = mouse.sx - 0.5; const z = seg(u, 0, 3)
    photo.style.transform = `translate3d(${box.x - mx * 14}px,${Math.min(0, box.y + 18 - z * 24)}px,0) scale(${1 + 0.05 * z})`
    const h = tall ? Math.min(H * 0.46, W * 0.98) : H * 0.62; const land = seg(u, 0.55, 0.95); const x = W * (tall ? 0.5 : lerp(0.516, 0.5, seg(u, 1.6, 1.9))); const y = H * (tall ? 0.79 : 0.9)
    const fall = (1 - into(land)) * -H * 1.1; const squash = land >= 1 ? Math.exp(-(u - 0.95) * 14) * Math.sin((u - 0.95) * 60) * 0.06 : 0
    // he turns round when the dog sits down
    const turn = seg(u, 1.62, 1.86); const flip = Math.abs(Math.cos(turn * Math.PI)); const side = turn > 0.5
    const s = 0.5 + 0.5 * land
    g.save(); g.translate(x, y); g.scale(1, 0.13); const sh = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.42); sh.addColorStop(0, `rgba(50,0,6,${0.62 * s})`); sh.addColorStop(1, 'rgba(50,0,6,0)'); g.fillStyle = sh; g.fillRect(-h, -h, h * 2, h * 2); g.restore()
    g.save(); g.translate(x, y + fall); g.scale(Math.max(0.03, turn > 0 && turn < 1 ? flip : 1) * (1 + squash), 1 - squash)
    const idle = Math.sin(t * 1.4) * 1.2
    const pose = side ? { ...P.stand, headA: 16 + idle, lookY: 0.6, lookX: 0.4, mouth: 'smile', brow: 0.5, aN: [-6, 10], aF: [12, 26] } : { ...P.back, headA: idle, aF: [-17 - idle, -9], aN: [17 + idle, 9] }
    Norm.draw(g, pose, { x: 0, y: 0, h, time: t, suit: 1, red: '#c50f1a', skin: '#fdeee0', feat: '#3a141a' }); g.restore()
    // the sentence stands on both sides of him
    ;[[a, wa, -1], [b, wb, 1]].forEach(([el, w, d], i) => { rise(w, seg(u, 0.86 + i * 0.1, 1.16 + i * 0.1)); const o = 1 - seg(u, 1.5, 1.68); el.style.opacity = o; el.style.visibility = o > 0 && u > 0.8 ? 'inherit' : 'hidden' })
    const k = seg(u, 1.45, 1.75); const hop = back(out(k), 1.4); dog.style.visibility = k > 0 ? 'inherit' : 'hidden'
    const dh = h * (tall ? 0.5 : 0.52); dog.style.height = dh + 'px'; dog.style.transform = `translate3d(${x + h * (tall ? 0.2 : 0.24)}px,${y - dh * 0.965 + (1 - hop) * dh * 1.5}px,0) rotate(${Math.sin(t * 2.2) * 1.4}deg)`
    line.style.opacity = 1; line.style.visibility = u > 1.6 ? 'inherit' : 'hidden'; rise(wl, seg(u, 1.66, 2.02))
  }
  return { size, update }
}
const reveal = (s, r) => { const R = Math.hypot(view.w, view.h) * 0.52; s.pin.style.clipPath = r >= 0.72 ? 'none' : `circle(${(Math.pow(seg(r, 0.18, 0.7), 2.2) * R).toFixed(1)}px at 50% 50%)` }
export default { id: 'suits', hold: 2, leaves: [1.3, 2.3], name: 'suits him', color: '#ff2d2d', bar: '#ed2b24', span: 2.35, stop: 1.3, reveal, build }
