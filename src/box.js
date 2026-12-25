/* a present you can turn in your hand: real paper, real satin, six sides */
import { clamp, lerp, out, io } from './lib.js'

export const PAPERS = [['cookies', 'Star cookies'], ['fir', 'Fir branches'], ['knit', 'Cream knit'], ['night', 'Night sky'], ['jumper', 'Red jumper']]
export const RIBBONS = [['#d3141f', 'red'], ['#f6efda', 'cream'], ['#e5ab43', 'gold'], ['#1c7a4e', 'green'], ['#23408f', 'blue']]

export function makeBox (parent) {
  const el = document.createElement('div'); el.className = 'gift3d'
  const side = (cls, i) => `<div class="f ${cls}" style="--i:${i}"><s></s><u></u></div>`
  el.innerHTML = `<div class="spin"><div class="shade"></div><div class="body">${[0, 1, 2, 3].map(i => side('side', i)).join('')}<div class="f in"></div></div><div class="lid">${[0, 1, 2, 3].map(i => side('rim', i)).join('')}<div class="f top"><s></s><s class="x"></s><u></u></div><div class="bow"></div><div class="tag"><i></i><b></b></div></div></div>`
  parent.append(el)
  const spin = el.querySelector('.spin'); const lid = el.querySelector('.lid'); const tag = el.querySelector('.tag b'); const tagEl = el.querySelector('.tag'); const bow = el.querySelector('.bow')
  const B = { el, rx: -16, ry: -24, vy: 0, drag: 0, sway: 1, shake: 0, open: 0, px: 0, py: 0, moved: 0 }
  B.set = ({ paper, ribbon, name }) => {
    if (paper !== undefined) el.style.setProperty('--paper', `url("${new URL(`./img/paper-${PAPERS[paper % PAPERS.length][0]}.webp`, document.baseURI)}")`)
    if (ribbon !== undefined) el.style.setProperty('--rib', RIBBONS[ribbon % RIBBONS.length][0])
    if (name !== undefined) { tag.textContent = name || 'you'; tagEl.classList.toggle('long', (name || '').length > 8) }
  }
  el.addEventListener('pointerdown', e => { B.drag = 1; B.moved = 0; B.px = e.clientX; B.py = e.clientY; el.setPointerCapture(e.pointerId) })
  el.addEventListener('pointermove', e => { if (!B.drag) return; const dx = e.clientX - B.px; const dy = e.clientY - B.py; B.px = e.clientX; B.py = e.clientY; B.moved += Math.abs(dx) + Math.abs(dy); B.ry += dx * 0.55; B.vy = dx * 0.55; if (e.pointerType === 'mouse') B.rx = clamp(B.rx - dy * 0.35, -62, 8) })
  const up = () => { if (!B.drag) return; B.drag = 0; if (B.moved < 7) { B.shake = 1; B.ontap && B.ontap() } }
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { B.drag = 0 })
  B.update = (t, dt) => {
    if (!B.drag) { B.ry += B.vy; B.vy *= 0.94; if (B.sway) { const home = -24 + Math.sin(t * 0.6) * 13; const near = Math.round((B.ry - home) / 360) * 360 + home; B.ry += (near - B.ry) * Math.min(1, dt * 1.1) * (Math.abs(B.vy) < 0.4 ? 1 : 0); B.rx += (-16 - B.rx) * Math.min(1, dt * 1.4) } }
    B.shake = Math.max(0, B.shake - dt * 1.9); const k = B.shake; const j = Math.sin(k * 34) * k
    spin.style.transform = `rotateX(${B.rx.toFixed(2)}deg) rotateY(${B.ry.toFixed(2)}deg) rotateZ(${(j * 5).toFixed(2)}deg) translateY(${(-Math.abs(Math.sin(k * 9)) * k * 5).toFixed(2)}%)`
    const o = B.open; lid.style.transform = o ? `translate3d(${(io(o) * 46).toFixed(1)}%,${(-out(clamp(o * 1.4)) * 150 - o * 40).toFixed(1)}%,0) rotateZ(${(io(o) * 58).toFixed(1)}deg) rotateX(${(io(o) * 40).toFixed(1)}deg)` : ''
    lid.style.opacity = 1 - clamp((o - 0.72) / 0.28); el.classList.toggle('open', o > 0)
    bow.style.transform = `translate(-50%,0) rotateY(${(-B.ry * 0.55 % 360).toFixed(1)}deg)`
  }
  return B
}
