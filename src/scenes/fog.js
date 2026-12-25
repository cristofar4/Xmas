import { $, $$, view, layer, cover, seg, hump, io, out, lerp, clamp, mouse, words, rise, img, rand, track } from '../lib.js'
import * as Norm from '../norm.js'

const P = Norm.POSES
/* who steps out of the fog: [x, y of the middle, height] on wide and on tall screens, depth, when */
const CAST = {
  santa: { d: [0.5, 0.36, 0.86], m: [0.5, 0.388, 0.475], z: 0.3, at: 1.02 },
  snowman: { d: [0.165, 0.46, 0.6], m: [0.12, 0.525, 0.255], z: 0.62, at: 1.3 },
  teddy: { d: [0.835, 0.47, 0.58], m: [0.88, 0.53, 0.245], z: 0.62, at: 1.48 },
  ginger: { d: [0.315, 0.665, 0.33], m: [0.2, 0.7, 0.165], z: 1, at: 1.68 },
  robin: { d: [0.69, 0.67, 0.31], m: [0.8, 0.7, 0.155], z: 1, at: 1.82 }
}
function build (pin) {
  const safe = $('.safe', pin); const giants = $$('.giant', pin).map(el => ({ el, k: CAST[el.dataset.who], pic: $('img', el), said: 0, o: 0 }))
  const L = layer(pin, 'cast', 2, safe); const fog = img('fog.webp'); fog.load(); const line = $('.big', pin); const wl = words(line); const say = $('.said', pin)
  giants.forEach(q => {
    const on = () => { giants.forEach(z => z.el.classList.toggle('awake', z === q)); say.textContent = q.el.dataset.says; say.classList.add('on'); q.hit = performance.now(); clearTimeout(say.timer); say.timer = setTimeout(() => { q.el.classList.remove('awake'); say.classList.remove('on') }, 3200) }
    q.el.addEventListener('click', on); q.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') on() }); q.el.addEventListener('focus', on)
  })
  const size = () => giants.forEach(q => { const v = view.tall ? q.k.m : q.k.d; q.x = v[0] * view.w; q.y = v[1] * view.h; q.h = v[2] * view.h; q.el.style.height = q.h + 'px'; q.w = q.h * q.pic.width / q.pic.height || q.h; q.el.style.width = q.h * (+q.pic.getAttribute('width') / +q.pic.getAttribute('height')) + 'px'; q.w = parseFloat(q.el.style.width) })
  function update (u, t) {
    const W = view.w; const H = view.h; const tall = view.tall; const mx = mouse.sx - 0.5; const my = mouse.sy - 0.5; const g = L.clear()
    giants.forEach((q, i) => {
      const k = seg(u, q.k.at, q.k.at + 0.62); const e = out(k); const sway = Math.sin(t * (0.5 + i * 0.07) + i * 2); const beat = q.hit ? Math.max(0, 1 - (performance.now() - q.hit) / 900) : 0
      q.el.style.opacity = Math.min(1, k * 1.5); q.el.style.visibility = k > 0 ? 'inherit' : 'hidden'
      q.el.style.transform = `translate3d(${q.x - q.w / 2 - mx * 46 * q.k.z + sway * 5}px,${q.y - q.h / 2 + (1 - e) * H * 0.1 - my * 18 * q.k.z}px,0) scale(${lerp(0.86, 1, e) + 0.03 * seg(u, 1.2, 3) * q.k.z + beat * Math.sin(beat * 12) * 0.03}) rotate(${sway * 0.8 + beat * Math.sin(beat * 16) * 3}deg)`
    })
    const drift = (w, y, h, sp, al, off = 0) => { if (!fog.ok || al <= 0) return; g.globalAlpha = al; const x = -((t * sp + off) % w); for (let i = 0; i < 3; i++) g.drawImage(fog, x + i * w, y, w + 1, h); g.globalAlpha = 1 }
    drift(W * 1.5, H * 0.3, H * 0.55, 22, 0.55 * lerp(1.6, 1, seg(u, 0.6, 1.6)) > 1 ? 1 : 0.55 * lerp(1.6, 1, seg(u, 0.6, 1.6))); drift(W * 1.9, H * 0.5, H * 0.55, 38, 0.85, 400)
    const f = g.createLinearGradient(0, H * 0.56, 0, H * 0.86); f.addColorStop(0, 'rgba(238,243,246,0)'); f.addColorStop(1, 'rgba(238,243,246,.96)'); g.fillStyle = f; g.fillRect(0, H * 0.5, W, H * 0.5)
    // Norm is still standing where the red left him. Then he turns round.
    const h0 = tall ? Math.min(H * 0.46, W * 0.98) : H * 0.62; const y0 = H * (tall ? 0.79 : 0.9); const mv = io(seg(u, 0.82, 1.2)); const turn = seg(u, 0.86, 1.12); const behind = turn > 0.5
    const h = lerp(h0, tall ? Math.min(H * 0.25, W * 0.6) : H * 0.42, mv); const x = W * 0.5; const y = lerp(y0, tall ? Math.min(H * 0.935, view.sh * 0.975) : H * 0.965, mv); const i = Math.sin(t * 1.3)
    const jump = Math.max(0, Math.sin(seg(u, 1.3, 1.44) * Math.PI)) * h * 0.06; const flip = turn > 0 && turn < 1 ? Math.max(0.03, Math.abs(Math.cos(turn * Math.PI))) : 1
    g.save(); g.translate(x, y); g.scale(1, 0.12); const s = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.4); s.addColorStop(0, 'rgba(70,92,106,.5)'); s.addColorStop(1, 'rgba(70,92,106,0)'); g.fillStyle = s; g.fillRect(-h, -h, h * 2, h * 2); g.restore()
    const pose = behind ? { ...P.back, headA: i, aF: [-17 - i, -9 - i], aN: [17 + i, 9 + i] } : { ...P.stand, headA: 16 + i, lookY: 0.6, lookX: 0.4, mouth: 'smile', brow: 0.5, aN: [-6, 10], aF: [12, 26] }
    g.save(); g.translate(x, y - jump); g.scale(flip, 1); Norm.draw(g, pose, { x: 0, y: 0, h, time: t, suit: 1, line: '#40151a', furLine: '#cbb9a4', skin: '#fdeee0', feat: '#3a141a', weight: lerp(0.95, 0.72, mv), amp: 0.26 }); g.restore()
    rise(wl, seg(u, 1.95, 2.4)); line.style.visibility = u > 1.9 ? 'inherit' : 'hidden'
  }
  return { size, update }
}
/* fog rolls up over the red */
const reveal = (s, r) => {
  const m = r >= 1 ? 'none' : `linear-gradient(to top,#000 ${(r * 150 - 50).toFixed(1)}%,transparent ${(r * 150).toFixed(1)}%)`; s.pin.style.webkitMaskImage = m; s.pin.style.maskImage = m
}
export default { id: 'fog', hold: 2.8, leaves: [1.25, 2.5], name: 'the fog', color: '#dfeaf2', bar: '#b9cbd6', span: 3.1, stop: 2.4, reveal, build }
