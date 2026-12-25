import { $, $$, view, layer, seg, io, out, into, back, lerp, clamp, words, rise, img, rand, track, TAU, hump } from '../lib.js'
import * as Norm from '../norm.js'
import * as Itsy from '../itsy.js'
import { line, strip, jute } from '../rope.js'

const P = Norm.POSES
function build (pin) {
  const safe = $('.safe', pin); const L = layer(pin, 'cast', 2, safe); const signs = $$('.sign', pin); const xmas = $('.xmas', pin); const pic = n => { const i = img(n); i.load(); return i }
  const dogs = pic('huskies.webp'); const pile = pic('gifts.webp'); const wool = pic('wool.webp'); const robin = pic('robin.webp'); const man = pic('ginger.webp'); const gifts = [1, 2, 3, 4, 5].map(i => pic(`gift${i}.webp`)); jute.load()
  const wall = $('.wall', pin)
  function update (u, t) {
    const W = view.w; const H = view.h; const tall = view.tall; const g = L.clear()
    // the camera walks along the rope
    const cam = track([[0, 0], [1.72, 0], [2.02, -0.92], [2.42, -0.92], [3.55, 3], [9, 3]].map(k => [k[0], k[1]]), u, lerp) * W
    const floor = H * (tall ? 0.8 : 0.865); const ropeY = H * (tall ? 0.565 : 0.6); const work = seg(u, 0.75, 1.1); const arrive = seg(u, 3.05, 3.85)
    const tugT = t * 2.6; const tug = Math.pow(Math.max(0, Math.sin(tugT)), 2) // one heave after the other
    const moving = seg(u, 2.05, 2.3) * (1 - seg(u, 3.8, 3.92)); const run = u * W * 1.5 * seg(u, 2.0, 2.4)
    const X = x => x * W - cam
    // the painted words
    const at = tall ? [0, 1, 1.9, 3.02] : [0, 1.02, 2.04, 3.02]; signs.forEach((s, i) => { const x = X(at[i]); const on = x > -W * 1.1 && x < W * 1.05 && (i < 3 || arrive > 0.55); const j = i === 0 ? tug * work * (1 - moving) * 5 : 0; s.style.visibility = on ? 'inherit' : 'hidden'; const z = i === 3 ? back(seg(u, 3.72, 3.86)) : 1; s.style.transform = `translate3d(${x + Math.sin(t * 50) * j}px,${Math.cos(t * 44) * j}px,0) skewX(-9deg) scale(${z})`; if (i === 3) s.style.opacity = seg(u, 3.72, 3.78) * (1 - seg(u, 4, 4.1)) })
    wall.style.transform = `translate3d(${-(cam * 0.12 % (W * 0.4))}px,0,0)`
    const shadow = (x, y, w, a = 0.42) => { g.save(); g.translate(x, y); g.scale(1, 0.13); const s = g.createRadialGradient(0, 0, 0, 0, 0, w); s.addColorStop(0, `rgba(2,30,20,${a})`); s.addColorStop(0.55, `rgba(2,30,20,${a * 0.5})`); s.addColorStop(1, 'rgba(2,30,20,0)'); g.fillStyle = s; g.fillRect(-w, -w, w * 2, w * 2); g.restore() }
    const put = (i, x, y, w, rot = 0, dark = 0) => { if (!i.ok) return; const h = w * i.height / i.width; g.save(); g.translate(x, y - h / 2); g.rotate(rot); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore() }
    // Norm
    const nh = tall ? Math.min(H * 0.4, W * 0.92) : H * 0.62; const nx = X(tall ? 0.4 : 0.34); const w1 = moving > 0 ? 0.5 + 0.5 * Math.sin(t * 6) : tug * work
    let pose = Norm.mix(P.pull1, P.pull2, w1); const call = hump(u, 1.45, 1.55, 1.72, 1.86); if (call > 0) pose = Norm.mix(pose, { ...P.look, aN: [96, 150], hN: 'open', aF: [64, 88], hF: 'fist', mouth: 'yell', headA: -10 }, call)
    const no = { x: nx - w1 * nh * 0.02, y: floor, h: nh, face: 1, time: t, suit: 1, skin: '#fdeee0', feat: '#3a141a', red: '#d3141f' }
    const hF = Norm.at(pose, 'hF', no); const hN = Norm.at(pose, 'hN', no); const rw = Math.max(9, nh * 0.036)
    // the mountain on the far end
    const pw = tall ? W * 1.36 : Math.min(H * 1.16, W * 0.72); const ph = pw * 1143 / 1700; const stop = tall ? 3.5 : 3.71; const px = X(lerp(5.1, stop, out(arrive))); const over = arrive >= 1 ? Math.exp(-(u - 3.85) * 9) * Math.sin((u - 3.85) * 34) : 0; const sink = io(seg(u, 3.9, 4.35)); const pb = floor + H * 0.03 + sink * H * (tall ? 0.035 : 0.115)
    const left = px - pw * 0.46
    if (nx > -W * 0.7) { shadow(nx - nh * 0.02, floor, nh * 0.42); shadow(X(-0.5), floor, W * 0.4 * seg(u, 1.5, 1.8)) }
    // floor things that fell off on the way
    const s0 = H * (tall ? 0.1 : 0.15)
    const drop = (i, x, w, r, b = 0) => { const q = X(x); if (q < -W * 0.3 || q > W * 1.3) return; shadow(q, floor + H * 0.045 + b, w * 0.62); put(i, q, floor + H * 0.055 + b, w, r) }
    drop(wool, 1.86, s0 * 1.15, (cam / s0) * 0.4); drop(gifts[1], 1.12, s0 * 1.1, -0.04, H * 0.03); drop(man, 2.16, s0 * 0.9, -1.45, H * 0.02); drop(gifts[3], 2.9, s0 * 1.05, 0.03, H * 0.02)
    // rope from the huskies through his hands to the horizon
    const shiver = moving > 0 ? 3 : 1 + tug * work * 5; const end = Math.min(left + pw * 0.04, W + 60)
    const dw = tall ? W * 0.98 : Math.min(W * 0.52, H * 0.95); const dh = dw * 870 / 1400; const dx = X(tall ? -0.53 : -0.5); const come = out(seg(u, 1.62, 2.0)); const bob = Math.abs(Math.sin(t * 8.4)); const dy = floor + H * 0.01 - bob * dh * 0.035
    if (nx > -W * 1.2 && dogs.ok && u > 1.55) {
      const x = dx - (1 - come) * W * 1.1; const hx = x + dw * 0.475; const hy = dy - dh * 0.735
      strip(g, jute, line(hx, hy, hF[0], hF[1], lerp(H * 0.12, 5, come), t, 1.5), rw * 0.8, run)
      for (let i = 0; i < 16; i++) { const q = (rand(i) + t * (0.9 + rand(i + 4) * 0.5)) % 1; g.globalAlpha = (1 - q) * 0.75 * seg(u, 1.95, 2.1); g.fillStyle = '#e9fff5'; g.beginPath(); g.arc(x + dw * lerp(-0.36, 0.46, rand(i + 8)) + q * W * 0.11, floor - q * (0.3 + rand(i + 2)) * H * 0.09, (1 + rand(i + 5) * 3.4) * (1 - q * 0.4), 0, TAU); g.fill() } g.globalAlpha = 1
      g.save(); g.translate(x, dy); g.rotate(Math.sin(t * 8.4) * 0.022); g.drawImage(dogs, -dw / 2, -dh, dw, dh); g.restore()
    }
    if (end > -40) {
      const sag = moving ? 2 : lerp(H * 0.16, 2, work); const sx = Math.max(hF[0], -40)
      strip(g, jute, line(sx, hF[0] > -40 ? hF[1] : ropeY, end, ropeY + (pb - floor - H * 0.03), sag, t, shiver), rw, -run - (moving ? 0 : tug * 6))
      if (nx > -W * 0.5) strip(g, jute, [[hF[0], hF[1]], [hN[0], hN[1]], [hN[0] - nh * 0.11, hN[1] + nh * 0.1], [hN[0] - nh * 0.17, hN[1] + nh * 0.24], [hN[0] - nh * 0.3, floor - 2], [hN[0] - nh * 0.46, floor + 5]], rw, -run)
      // a robin came along for the ride
      const bx = X(1.42); if (bx > -W * 0.3 && bx < W * 1.3) { const rs = H * (tall ? 0.115 : 0.17); put(robin, bx, ropeY - rw * 0.4 + Math.sin(t * 9) * 3, rs * 0.87, Math.sin(t * 5.2) * 0.07) }
    }
    if (nx > -W * 0.7) Norm.draw(g, pose, no)
    // he is on top before it has stopped
    const wait = tall ? 0.13 : 0; const up = seg(u, 3.88 + wait, 4.18 + wait); const mh = tall ? Math.min(H * 0.27, W * 0.6) : H * 0.4; const topY = pb - ph * 0.92; const fly = seg(u, 3.86 + wait, 4.3 + wait)
    if (px < W * 1.8) {
      shadow(px, pb - ph * 0.02, pw * 0.56, 0.6)
      if (up > 0) { const sp = { ...P.selfie, headA: P.selfie.headA + Math.sin(t * 2) * 2 }; Norm.draw(g, sp, { x: px + pw * 0.05, y: topY + ph * 0.13 + (1 - back(up, 1.2)) * mh * 1.1, h: mh, stand: false, time: t, suit: 1, skin: '#fdeee0', feat: '#3a141a', red: '#d3141f', screen: 'rgba(210,240,255,.95)' }) }
      g.save(); g.translate(px, pb); g.rotate(over * 0.03 + (moving ? Math.sin(t * 17) * 0.004 : 0)); g.scale(1 + Math.abs(over) * 0.02, 1 - Math.abs(over) * 0.03); if (pile.ok) g.drawImage(pile, -pw / 2, -ph, pw, ph); g.restore()
      // the rope goes round it
      const ry = ropeY + over * 8 + (pb - floor - H * 0.03); const p = []; for (let i = 0; i <= 30; i++) { const q = i / 30; p.push([left + pw * (0.035 + 0.9 * q), ry + Math.sin(q * Math.PI) * ph * 0.1 + Math.sin(q * 11) * 2]) } strip(g, jute, p, rw * 0.92, 90)
      const k = [left + pw * 0.045, ry]; for (const r of [0.9, -0.6]) { const q = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU; q.push([k[0] + Math.cos(a + r) * rw * 1.05 + r * rw, k[1] + Math.sin(a + r) * rw * 0.95 + r * 2]) } strip(g, jute, q, rw * 0.7, 30) }
      // presents jump when it stops
      if (fly > 0) gifts.forEach((q, i) => { const e = clamp(fly * 1.25 - i * 0.05); const a = [-0.98, -0.62, 0.42, 0.7, 0.98][i]; const hop = Math.sin(e * Math.PI * 0.62) * (tall ? H * 0.23 : H * 0.36) * (0.75 + rand(i + 1) * 0.45); const w = pw * (tall ? 0.15 : 0.115); const fx = px + pw * a * (0.28 + 0.24 * e); const fy = topY + ph * 0.3 - hop + Math.sin(t * 1.4 + i * 1.9) * 9; g.globalAlpha = clamp(e * 7); put(q, fx, fy, w, Math.sin(i * 7) * 0.5 + Math.sin(t * 0.8 + i) * 0.14 + e * 0.6); g.globalAlpha = 1 })
    }
    // gold lettering, delivered by Itsy
    const x1 = seg(u, 4.1, 4.62); xmas.style.visibility = x1 > 0 ? 'inherit' : 'hidden'; xmas.style.clipPath = `inset(-20% ${(1 - io(x1)) * 104}% -30% -4%)`
    if (x1 > 0) { const r = xmas._r || (xmas._r = {}); if (r.w !== W || r.h !== H) { const q = xmas.getBoundingClientRect(); Object.assign(r, { w: W, h: H, x: q.left, y: q.top, W: q.width, H: q.height }) } const q = io(x1); const rr = Math.min(W, H) * 0.036; const rest = io(seg(x1, 0.8, 1)); Itsy.draw(g, { x: lerp(r.x + r.W * q + rr * 1.5, tall ? W * 0.855 : r.x + r.W * 1.02 + rr * 1.6, rest), y: lerp(r.y + r.H * (0.42 + 0.2 * Math.sin(q * 16)), r.y + r.H * (tall ? 0.2 : 0.3), rest) + Math.sin(t * 2.2) * 5, r: rr, t, legs: 1, eyes: 1, look: [-0.8, 0.2], wing: 1, flap: Math.sin(t * 14) * 0.6, span: 1.35, fly: true }) }
  }
  return { update, size () { xmas._r = null } }
}
/* he drags the green page in by its rope */
const reveal = (s, r) => { s.pin.style.transform = r >= 1 ? '' : `translate3d(${((1 - io(r)) * 100).toFixed(3)}%,0,0)` }
export default { id: 'pull', hold: 1.7, leaves: [1.3, 2.7, 3.6, 4.65], name: 'pull', color: '#2fbf83', bar: '#0e6446', span: 4.75, stop: 1.2, reveal, build }
