import { $, $$, view, layer, seg, io, out, back, lerp, clamp, mouse, words, rise, img, rand, TAU } from '../lib.js'
import * as Norm from '../norm.js'
import { makeBox, PAPERS, RIBBONS } from '../box.js'
import { link } from '../gift.js'
import { sfx } from '../audio.js'

const P = Norm.POSES
export const wish = { n: '', f: '', m: '', p: 0, r: 0 }
function build (pin, scene) {
  const card = $('.card', pin); const L = layer(pin, 'cast', 2); L.c.style.zIndex = 3; const box = makeBox($('.boxat', pin)); const h = $('.big', pin); const wh = words(h); const form = $('form', pin); const papers = $('.papers', pin); const ribs = $('.ribs', pin); const note = $('.note', pin)
  const choose = (root, list, key, make) => list.forEach((v, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', v[1]); make(b, v); root.append(b)
    b.addEventListener('click', () => { wish[key] = i; paint(); box.shake = 0.8; sfx('paper') })
  })
  choose(papers, PAPERS, 'p', (b, v) => { b.style.backgroundImage = `url(./img/paper-${v[0]}.webp)` })
  choose(ribs, RIBBONS, 'r', (b, v) => { b.style.setProperty('--c', v[0]) })
  const paint = () => { box.set({ paper: wish.p, ribbon: wish.r, name: wish.n }); $$('button', papers).forEach((b, i) => { b.setAttribute('aria-checked', i === wish.p); b.tabIndex = i === wish.p ? 0 : -1 }); $$('button', ribs).forEach((b, i) => { b.setAttribute('aria-checked', i === wish.r); b.tabIndex = i === wish.r ? 0 : -1 }) }
  for (const g of [papers, ribs]) g.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const all = $$('button', g); const i = (all.indexOf(document.activeElement) + d + all.length) % all.length; all[i].click(); all[i].focus() })
  form.addEventListener('submit', e => e.preventDefault())
  $$('[data-k]', pin).forEach(i => i.addEventListener('input', () => { wish[i.dataset.k] = i.value.trim(); box.set({ name: wish.n }) }))
  let timer; const say = t => { note.textContent = t; clearTimeout(timer); timer = setTimeout(() => { note.textContent = '' }, 4200) }
  $('.copy', pin).addEventListener('click', async () => {
    const url = link(wish); let ok = false
    try { await navigator.clipboard.writeText(url); ok = true } catch { const a = document.createElement('textarea'); a.value = url; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy') } catch {} a.remove() }
    say(ok ? `Copied. Now paste it to ${wish.n || 'them'}.` : url); box.shake = 1; sfx(ok ? 'chime' : 'paper', 4)
  })
  const wa = $('.wa', pin); const hrefWa = () => { wa.href = 'https://wa.me/?text=' + encodeURIComponent(`${wish.n ? wish.n + ', I' : 'I'} wrapped you something. No shaking it first: ${link(wish)}`) }; ['pointerdown', 'focus', 'mouseenter', 'click'].forEach(n => wa.addEventListener(n, hrefWa)); hrefWa()
  paint()
  const base = $('.boxat', pin)
  function update (u, t, dt) {
    const W = view.w; const H = view.h; const tall = view.tall; const g = L.clear(); const inn = seg(u, 0.55, 1.25)
    card.style.transform = `translate3d(0,${(1 - out(inn)) * 16}vh,0) rotate(${(1 - out(inn)) * (tall ? 3 : 2)}deg)`
    rise(wh, seg(u, 0.95, 1.35)); box.update(t, dt)
    // he shoves the box into place, then leans on it
    const go = seg(u, 0.75, 1.5); const k = io(go); const bw = base.offsetWidth; const b = base.getBoundingClientRect(); const cx = parseFloat(base.dataset.x || 0)
    const dx = (1 - k) * -W * (tall ? 0.75 : 0.5); base.style.transform = `translate3d(${dx}px,0,0)`
    const nh = tall ? Math.min(H * 0.27, W * 0.6) : H * 0.6; const bx = base.offsetLeft + bw / 2 + dx; const by = base.offsetTop + base.offsetHeight
    L.c.style.zIndex = tall ? 5 : 3
    if (tall) {
      // on a phone he sits on the corner of the card and lets his legs hang out of it
      const sx = W * 0.8; const sy = card.offsetTop + 2 + (1 - out(inn)) * H * 0.16; const sp = { ...P.sit, headA: 10 + Math.sin(t * 1.1) * 3, lookY: 0.7, lF: [84, 6 + Math.sin(t * 2.1) * 13, 4], lN: [80, -4 + Math.sin(t * 2.1 + 1.6) * 13, 0], aN: [-20, 4], aF: [30, 60], mouth: 'smile' }
      Norm.draw(g, sp, { x: sx, y: sy + nh * 0.035, h: nh, face: -1, time: t, suit: 1, stand: false, line: '#fff', furLine: '#d9c7ae', red: '#b30d17', skin: '#fdeee0', feat: '#3a141a' })
    } else {
      const step = Math.sin(t * 7); const w = go > 0 && go < 1 ? 1 : 0; const walk = { ...P.push, lF: [34 + step * 26, -18 + step * 14, -6], lN: [-34 - step * 26, -48 - step * 10, 40] }
      const lean = { ...P.push, lean: 20, bend: 0, eyes: 'open', mouth: 'smile', brow: 0.4, headA: 2, lF: [16, 4, 0], lN: [-20, -34, 20], lookX: 0.6, aN: [70, 96], aF: [86, 100] }
      const rest = seg(u, 1.5, 1.72); const pose = Norm.mix(w ? walk : P.push, lean, io(rest)); const y = card.offsetTop + card.offsetHeight + H * 0.028 + (1 - out(inn)) * H * 0.16; const o = { x: 0, y, h: nh, face: 1, time: t, suit: 1, line: '#fff', furLine: '#d9c7ae', red: '#a90c15', skin: '#fdeee0', feat: '#3a141a' }
      const hand = Norm.at(pose, 'hF', o); o.x = bx - bw * 0.44 - hand[0]
      g.save(); g.translate(o.x - nh * 0.05, y + 2); g.scale(1, 0.1); const s = g.createRadialGradient(0, 0, 0, 0, 0, nh * 0.42); s.addColorStop(0, 'rgba(60,0,4,.5)'); s.addColorStop(1, 'rgba(60,0,4,0)'); g.fillStyle = s; g.fillRect(-nh, -nh, nh * 2, nh * 2); g.restore()
      Norm.draw(g, pose, o)
    }
  }
  return { update }
}

/* the green page is only wrapping paper: it tears down the middle */
const N = 34; const J = Array.from({ length: N + 1 }, (_, i) => [rand(i * 3.1) - 0.5, rand(i * 5.7 + 2) - 0.5, rand(i * 2.3 + 9), rand(i * 9.2 + 4)])
function reveal (s, r) {
  const rip = s.rip || (s.rip = s.pin.querySelector('.rip')); if (r >= 1) { s.pin.style.clipPath = 'none'; rip.style.display = 'none'; return }
  const W = view.w; const H = view.h; const a = []; const b = []; const c = []; const d = []
  for (let i = 0; i <= N; i++) {
    const v = i / N; const y = v * H; const go = clamp((r * 1.5 - v * 0.5) / 1); const w = Math.pow(go, 2.2) * (W * 0.62) * (1 + (1 - v) * 0.12); const m = W * (0.5 + Math.sin(v * 3 + 0.6) * 0.035); const j = go > 0 ? Math.min(1, go * 9) : 0
    a.push([m - w + J[i][0] * 26 * j, y]); b.push([m + w + J[i][1] * 26 * j, y]); c.push([a[i][0] + (5 + J[i][2] * 15) * j, y + J[i][0] * 6]); d.push([b[i][0] - (5 + J[i][3] * 15) * j, y + J[i][1] * 6])
  }
  const f = p => p.map(q => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(','); s.pin.style.clipPath = `polygon(${f(a)},${f(b.slice().reverse())})`
  const l = p => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(''); rip.style.display = ''; rip.firstElementChild.setAttribute('d', l(a.concat(c.slice().reverse())) + 'Z' + l(b.concat(d.slice().reverse())) + 'Z')
}
export default { id: 'wrap', hold: 3.4, name: 'wrap one', color: '#ffd24a', bar: '#c5141e', span: 2.7, stop: 1.75, reveal, build }
