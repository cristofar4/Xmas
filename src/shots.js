/* the photographs he ends up in. Each one is a real picture with a line man inside it */
import { img, TAU, clamp } from './lib.js'
import * as Norm from './norm.js'
import * as Itsy from './itsy.js'

const P = Norm.POSES; const S = 900
const base = { suit: 1, line: '#fff', furLine: '#d9c7ae', red: '#cf1420', skin: '#fbeee2', weight: 0.9 }
const soft = (g, x, y, w, h, a = 0.35) => { g.save(); g.translate(x, y); g.scale(1, h / w); const s = g.createRadialGradient(0, 0, 0, 0, 0, w); s.addColorStop(0, `rgba(10,8,14,${a})`); s.addColorStop(1, 'rgba(10,8,14,0)'); g.fillStyle = s; g.fillRect(-w, -w, w * 2, w * 2); g.restore() }
export const SHOTS = [
  { bg: 'shot-cup', cap: 'Two sugars and a towel.', draw (g, t) {
    const cx = 459; const cy = 470; const rx = 176; const ry = 100
    g.save(); g.beginPath(); g.moveTo(0, -200); g.lineTo(S, -200); g.lineTo(S, cy); g.lineTo(cx + rx, cy); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); g.lineTo(0, cy); g.closePath(); g.clip()
    const p = { ...P.front, lean: 0, headA: -7, eyes: 'shut', mouth: 'smile', brow: 0.6, aF: [-58, -104], aN: [58, 104], hF: 'relax', hN: 'relax' }; Norm.draw(g, p, { ...base, x: cx, y: cy + 452, h: 620, time: t }); g.restore()
    g.save(); g.lineWidth = 3.5; g.strokeStyle = 'rgba(255,240,214,.75)'; for (const k of [0.62, 0.8]) { g.beginPath(); g.ellipse(cx, cy + 34, rx * k, ry * k * 0.62, 0, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke() } g.restore()
  } },
  { bg: 'shot-pug', cap: 'New hat, said the pug.', draw (g, t) { Norm.draw(g, { ...P.sit, lean: -12, headA: 4, aN: [-32, -10], aF: [40, 86], mouth: 'grin', lF: [78, 16, 4], lN: [88, 34, 0] }, { ...base, x: 470, y: 292, h: 430, face: 1, stand: false, time: t }) } },
  { bg: 'shot-stars', cap: 'He ate the landing gear.', draw (g, t) { Norm.draw(g, { ...P.front, rot: 7, aF: [-176, -180], aN: [176, 180], hF: 'fist', hN: 'fist', headA: -6, lookY: -1, mouth: 'grin', brow: 0.8, lF: [-10, 14, -10], lN: [16, 26, 6] }, { ...base, x: 272, y: 862, h: 292, time: t }) } },
  { bg: 'shot-park', cap: 'Walkies.', draw (g, t) {
    const o = { ...base, line: '#3b1417', x: 420, y: 838, h: 470, face: 1, time: t }; const p = { ...P.stand, lean: -7, bend: 2, headA: 6, aF: [54, 74], hF: 'fist', aN: [-26, 8], lF: [26, 4, -6], lN: [-20, -30, 16], mouth: 'smile', brow: 0.5 }
    soft(g, 420, 842, 170, 20); soft(g, 735, 835, 120, 16); const h = Norm.at(p, 'hF', o); Itsy.silk(g, h[0], h[1], 716, 706, t, 0.12, 'rgba(60,20,24,.85)', 3.4); Norm.draw(g, p, o); Itsy.draw(g, { x: 735, y: 742, r: 52, t, legs: 1, eyes: 1, look: [0.7, 0.1], wing: 0 })
  } },
  { bg: 'shot-nap', cap: 'Nobody move.', draw (g, t) { soft(g, 470, 800, 380, 34, 0.4); g.save(); g.translate(130, 716); g.rotate(-Math.PI / 2 + 0.03); Norm.draw(g, { ...P.sleep, headA: 9 }, { ...base, x: 0, y: 640, h: 640, time: t }); g.restore() } }
]
export const you = { cap: 'Norm and friend.', draw (g, t) {
  Itsy.silk(g, 170, 0, 170, 150, t, 0, 'rgba(255,255,255,.9)', 3); Itsy.draw(g, { x: 170, y: 196, r: 44, t, legs: 1, eyes: 1, look: [0.6, 0.3], wing: 0 })
  Norm.draw(g, { ...P.wave, headA: -9, aN: [118, 164], mouth: 'grin' }, { ...base, x: 690, y: 1240, h: 900, face: -1, time: t })
} }
export const preload = () => SHOTS.forEach(s => img(s.bg + '.webp').load())
export async function develop (c, shot, t, photo) {
  c.width = 1000; c.height = 1200; const g = c.getContext('2d'); g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, 1000, 1200); let b = photo
  if (!b) { b = img(shot.bg + '.webp'); await b.load() }
  g.save(); g.translate(50, 50); g.beginPath(); g.rect(0, 0, S, S); g.clip(); g.fillStyle = '#1b1a18'; g.fillRect(0, 0, S, S)
  const w = b.width; const h = b.height; const k = Math.max(S / w, S / h); g.drawImage(b, (S - w * k) / 2, (S - h * k) * (h > w ? 0.32 : 0.5), w * k, h * k); shot.draw(g, t)
  const v = g.createRadialGradient(S / 2, S / 2, S * 0.42, S / 2, S / 2, S * 0.78); v.addColorStop(0, 'rgba(30,10,0,0)'); v.addColorStop(1, 'rgba(30,10,0,.32)'); g.fillStyle = v; g.fillRect(0, 0, S, S); g.restore()
  g.fillStyle = '#2f1b16'; g.font = '64px "Gochi Hand"'; g.textBaseline = 'middle'; g.fillText(shot.cap, 54, 1050); g.font = '40px "Gochi Hand"'; g.globalAlpha = 0.6; g.fillText(new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }), 56, 1122); g.textAlign = 'right'; g.fillText('bitten', 946, 1122); g.globalAlpha = 1; g.textAlign = 'left'
}
export function save (c, name) {
  c.toBlob(async blob => {
    const file = new File([blob], name, { type: 'image/jpeg' }); const touch = matchMedia('(pointer:coarse)').matches
    if (touch && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return } catch (e) { if (e.name === 'AbortError') return } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000)
  }, 'image/jpeg', 0.92)
}
