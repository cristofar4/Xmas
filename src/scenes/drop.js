import { $, view, layer, cover, place, seg, hump, io, out, into, lerp, clamp, track, mouse, words, rise, img } from '../lib.js'
import * as Norm from '../norm.js'
import * as Itsy from '../itsy.js'
import { dot } from './hero.js'

const P = Norm.POSES
export const dive = { x: 0.5, y: 0.5, r: 10 }

function build (pin) {
  const photo = $('.photo', pin); const L = layer(pin, 'cast', 2, $('.safe', pin)); const a = $('.big.a', pin); const b = $('.big.b', pin); const fact = $('.fact', pin); const wa = words(a); const wb = words(b)
  const fog = img('fog.webp'); fog.load(); let box
  const size = () => { box = cover(2400, 1600, 0.6, 0.86, 1.2); place(photo, box) }
  function update (u, t) {
    const W = view.w; const H = view.h; const tall = view.tall; const g = L.clear()
    const open = io(seg(u, 0.45, 1.55)); const dv = seg(u, 3.0, 4.0)
    const mx = (mouse.sx - 0.5); photo.style.transform = `translate3d(${box.x - mx * 16}px,${Math.min(0, box.y + (1 - seg(u, 0, 3)) * H * 0.07)}px,0)`
    // fog behind her
    const drift = (w, y, h, sp, al) => { if (!fog.ok) return; g.globalAlpha = al; const x = -((t * sp) % w); for (let i = 0; i < 3; i++) g.drawImage(fog, x + i * w, y, w + 1, h); g.globalAlpha = 1 }
    drift(W * 1.4, H * 0.42, H * 0.5, 14, 0.75)
    const r0 = tall ? Math.min(W * 0.084, H * 0.05) : Math.min(W * 0.042, H * 0.068); const hy = H * (tall ? 0.335 : 0.27)
    const flap = Math.sin(t * 1.55) * 0.22 * open + (1 - open) * Math.sin(t * 5) * 0.1 - Math.sin(seg(u, 2.75, 3.05) * Math.PI) * 0.9
    const x = W / 2 + Math.sin(t * 0.5) * W * 0.006 - mx * 26; const y = lerp(hy, H * 0.5, into(dv)) + Math.sin(t * 1.55 - 1) * r0 * 0.22 - Math.sin(seg(u, 2.75, 3.08) * Math.PI) * H * 0.05
    const r = r0 * Math.pow(Math.hypot(W, H) * 0.62 / r0, Math.pow(dv, 1.5)); dive.x = x / W; dive.y = y / H; dive.r = r
    // Norm, very small, under all that
    const nh = H * (tall ? 0.15 : 0.19); const ny = tall ? Math.min(H * 0.955, view.sh * 0.985) : H * 0.985
    const pose = track([[0, P.phone], [1.0, P.phone], [1.35, P.look], [2.75, P.look], [3.0, P.startle]], u, Norm.mix)
    Norm.draw(g, pose, { x: W / 2 - nh * 0.05, y: ny, h: nh, time: t, weight: 1.35, amp: 0.36 })
    g.strokeStyle = '#fff'; g.lineWidth = nh * 0.0125; g.lineCap = 'round'; g.beginPath(); const j = Math.floor(t * 8) % 4; g.moveTo(W / 2 - nh * 0.95, ny + nh * 0.02 + j * 0.3); g.quadraticCurveTo(W / 2, ny - nh * 0.006 - j * 0.4, W / 2 + nh * 0.9, ny + nh * 0.024); g.stroke()
    drift(W * 1.7, H * 0.66, H * 0.42, 26, tall ? 0.5 : 0.3)
    Itsy.draw(g, { x, y, r, t, legs: 1, eyes: 1, look: [0, 0.8], wing: open, flap, span: (tall ? 2.35 : 2.75) * lerp(0.6, 1, open), raise: tall ? 26 : 0, thread: u < 3 ? [W / 2, -10, 0] : null, silk: 'rgba(30,50,48,.55)', tilt: Math.sin(t * 0.8) * 0.03, wire: ['#1d1408', '#8a6327', '#f7dfa6'] })
    // the front of the fog, over the wing tips
    if (dv < 0.9) { const f = g.createLinearGradient(0, 0, 0, H * 0.24); f.addColorStop(0, 'rgba(236,240,243,.72)'); f.addColorStop(1, 'rgba(236,240,243,0)'); g.globalAlpha = 1 - dv; g.fillStyle = f; g.fillRect(0, 0, W, H * 0.24); drift(W * 1.2, -H * 0.1, H * 0.42, 34, 0.5 * (1 - dv)) }
    const line = (el, ws, s, e) => { el.style.visibility = u > s - 0.05 && u < e + 0.2 ? 'inherit' : 'hidden'; el.style.opacity = 1 - seg(u, e, e + 0.16); rise(ws, seg(u, s, s + 0.38)) }
    line(a, wa, 0.72, 1.35); line(b, wb, 1.55, 2.1)
    const k = hump(u, 2.28, 2.5, 2.9, 3.05); fact.style.opacity = k; fact.style.visibility = k > 0 ? 'inherit' : 'hidden'; fact.style.transform = `translateY(${(1 - out(seg(u, 2.28, 2.55))) * 26}px)`
  }
  return { size, update }
}
/* a world opens inside the bauble */
const reveal = (s, r) => {
  if (r >= 1) { s.pin.style.clipPath = 'none'; return }
  const far = Math.hypot(Math.max(dot.x, view.w - dot.x), Math.max(dot.y, view.h - dot.y)); const R = Math.min(dot.r * 0.93 * dot.k, far) * (r > 0.9 ? lerp(1, 4, seg(r, 0.9, 1)) : 1)
  s.pin.style.clipPath = `circle(${(R * seg(r, 0.04, 0.2)).toFixed(1)}px at ${dot.x.toFixed(1)}px ${dot.y.toFixed(1)}px)`
}
export default { id: 'drop', hold: 2.4, leaves: [1.25, 2.0, 2.7], name: 'the drop', color: '#1f8f5f', bar: '#f1f2f5', span: 3.0, stop: 1.2, reveal, build }
