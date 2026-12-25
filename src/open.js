/* the other end of the link: a present with your name on it */
import { $, view, layer, clamp, lerp, out, back, io, rand, TAU, img, calm } from './lib.js'
import { state, goto } from './engine.js'
import * as Norm from './norm.js'
import { makeBox, PAPERS } from './box.js'
import { sfx } from './audio.js'

const P = Norm.POSES
export function openGift (w) {
  $('#gift')?.remove(); const root = document.documentElement; root.classList.add('held')
  const el = document.createElement('div'); el.id = 'gift'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'A present for you')
  el.innerHTML = '<img class="bg" alt="" src="./img/bokeh.webp"><div class="veil"></div><p class="big"></p><div class="boxat"><button class="hit" aria-label="Open the present"></button></div><div class="letter" aria-live="polite"><p class="msg"></p><p class="by"></p></div><p class="hand tip"></p><div class="go"><button class="btn back">Wrap one back</button><button class="btn see">See the whole story</button></div>'
  document.body.append(el)
  const L = layer(el, 'cast', 2, $('.letter', el)); const at = $('.boxat', el); const box = makeBox(at); box.set({ paper: w.p, ribbon: w.r, name: w.n }); const tip = $('.tip', el); const title = $('.big', el); const letter = $('.letter', el); const tex = img(`paper-${PAPERS[w.p % PAPERS.length][0]}.webp`); tex.load()
  title.textContent = w.n ? `${w.n}, this one’s yours.` : 'This one’s yours.'; $('.msg', el).textContent = w.m || 'Nothing in here but love. It was cheaper to post.'; $('.by', el).textContent = w.f ? `from ${w.f}` : 'from someone who likes you'; tip.textContent = 'Tap to shake it.'
  let taps = 0; let t0 = 0; let bits = []; const inert = [$('#story'), $('#lights')].filter(Boolean); inert.forEach(n => { n.inert = true })
  const tap = () => {
    if (t0) return; taps++; box.shake = 1; sfx('shake', taps)
    tip.textContent = ['', 'It rattles. That’s a good sign.', 'One more. Mean it.'][taps] || ''
    if (taps >= 3) { t0 = state.t + 0.35; box.sway = 0; title.style.opacity = 0; tip.style.opacity = 0; sfx('win'); bits = Array.from({ length: calm ? 0 : 90 }, (_, i) => ({ a: -Math.PI / 2 + (rand(i) - 0.5) * 2.2, v: 0.55 + rand(i + 7) * 0.95, s: 0.35 + rand(i + 3) * 0.8, r: rand(i + 5) * 9, w: (rand(i + 11) - 0.5) * 9, u: rand(i + 13), q: rand(i + 17) })) }
  }
  box.ontap = tap; const hit = $('.hit', el); hit.addEventListener('click', tap); el.tabIndex = -1; el.focus({ preventScroll: true })
  const close = to => { el.classList.add('gone'); root.classList.remove('held'); inert.forEach(n => { n.inert = false }); history.replaceState(null, '', location.pathname + location.search); setTimeout(() => { el.remove(); state.ticks.splice(state.ticks.indexOf(tick), 1) }, 800); if (to) goto(to, false) }
  $('.back', el).addEventListener('click', () => close('wrap')); $('.see', el).addEventListener('click', () => close(null))
  const tick = (t, dt) => {
    const g = L.clear(); const o = t0 ? clamp((t - t0) / 0.95) : 0; box.open = o
    if (t0) { const near = Math.round(box.ry / 360) * 360; box.ry += (near - box.ry) * Math.min(1, dt * 7); box.rx += (-14 - box.rx) * Math.min(1, dt * 7) }
    box.update(t, dt); if (!t0) return
    const s = at.offsetWidth; const nh = s * 1.3; const need = clamp(letter.offsetHeight + view.sh * 0.035 + nh * 0.6 - at.offsetTop - s * 0.27, 0, view.sh * 0.2); const sink = need * io(clamp((t - t0) / 0.9)); at.style.transform = `translate3d(0,${sink}px,0)`; const b = { left: at.offsetLeft, top: at.offsetTop + sink }
    const rim = b.top + s * (0.5 - 0.209 * 1300 / (1300 - 0.567 * s)); const up = back(clamp((t - t0 - 0.28) / 0.8), 1.25); const arms = Norm.mix(P.cheer, { ...P.cheer, aF: [-128, -176], aN: [128, 176] }, 1)
    // he was in there the whole time
    const o2 = { x: b.left + s / 2, y: rim + nh * 0.52 + (1 - up) * nh * 0.9, h: nh, time: t, suit: 1, line: '#fff', furLine: '#d9c7ae', red: '#c3121d', skin: '#fdeee0', feat: '#3a141a', hatSway: 0 }
    g.save(); g.beginPath(); g.rect(0, 0, view.w, rim); g.clip(); Norm.draw(g, arms, o2); g.restore()
    const hand = Norm.at(arms, 'hN', o2); const f = clamp((t - t0 - 0.3) / 0.8); letter.style.visibility = f > 0 ? 'inherit' : 'hidden'; letter.style.transform = `translate3d(0,${(hand[1] + nh * 0.03 - letter.offsetTop - letter.offsetHeight).toFixed(1)}px,0) rotate(${(Math.sin(t * 1.3) * 0.7).toFixed(2)}deg) scale(${lerp(0.3, 1, out(f)).toFixed(3)})`; letter.style.opacity = f
    const q = (t - t0 - 0.12); if (q > 0 && q < 5) for (const k of bits) { const x = b.left + s / 2 + Math.cos(k.a) * k.v * s * 2.3 * out(clamp(q / 1.5)); const y = b.top + s * 0.3 + Math.sin(k.a) * k.v * s * 2.2 * out(clamp(q / 1.1)) + q * q * s * 0.32; const z = k.s * s * 0.13; g.save(); g.globalAlpha = clamp((5 - q) / 1.2); g.translate(x + Math.sin(q * 2 + k.r) * 14, y); g.rotate(k.r + k.w * q * 0.5); g.scale(1, Math.cos(q * 5 + k.r)); if (tex.ok) g.drawImage(tex, k.u * 480, k.q * 480, 130, 130, -z / 2, -z / 2, z, z * 0.8); g.restore() }
    if (t - t0 > 1.5) el.classList.add('opened')
  }
  state.ticks.push(tick); window.bitten && (window.bitten.gift = { tap, el })
}
