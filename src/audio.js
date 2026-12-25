/* A music box made of sine waves. Scrolling winds it up. Leave it alone and it runs down.
   The tune is Shchedryk by Mykola Leontovych, 1916, which the rest of the world calls Carol of the Bells. */
import { state } from './engine.js'
import { clamp, lerp } from './lib.js'

let A = null; let on = false; let wind = 0; let step = 0; let next = 0; let tempo = 1; let want = 1
const hz = m => 440 * 2 ** ((m - 69) / 12)
/* how fast each chapter turns the handle */
const PACE = { hero: 0.92, fog: 0.74, suits: 1.08, roof: 1.05, pull: 0.96, race: 1.3, together: 0.92, dawn: 0.6, wall: 0.9, take: 0.92, fin: 0.84 }
document.addEventListener('scene', e => { want = (e.detail && PACE[e.detail.id]) || 1 })

/* one bar is six quavers */
const O = [82, 0, 81, 82, 79, 0]; const T = [86, 0, 84, 86, 82, 0]; const X = [0, 0, 0, 0, 0, 0]
const bar = (top, low = 0, mid = X) => ({ top, low, mid })
const SCORE = [
  bar(O), bar(O), bar(O), bar(O),
  bar(O, 67), bar(O, 65), bar(O, 63), bar(O, 62),
  bar(T, 55, O), bar(T, 53, O), bar(T, 51, O), bar(T, 50, O),
  bar([91, 0, 91, 89, 87, 0], 60, [79, 0, 0, 0, 75, 0]), bar([86, 0, 86, 84, 82, 0], 55, [79, 0, 0, 0, 74, 0]), bar([84, 0, 84, 86, 84, 0], 53, [77, 0, 0, 0, 72, 0]), bar([79, 0, 79, 81, 82, 0], 55, [74, 0, 0, 0, 70, 0]),
  bar([91, 0, 91, 89, 87, 0], 60, [79, 0, 75, 0, 72, 0]), bar([86, 0, 86, 84, 82, 0], 55, [79, 0, 74, 0, 70, 0]), bar([84, 0, 84, 86, 84, 0], 51, [75, 0, 72, 0, 67, 0]), bar([81, 0, 81, 82, 81, 0], 50, [78, 0, 74, 0, 69, 0]),
  bar([74, 0, 76, 0, 78, 0], 50), bar([79, 0, 81, 0, 82, 0], 50), bar([84, 0, 82, 0, 81, 0], 50), bar([79, 0, 78, 0, 81, 0], 50),
  bar(O, 55, [74, 0, 0, 0, 0, 0]), bar(O, 53, [72, 0, 0, 0, 0, 0]), bar(O, 51, [70, 0, 0, 0, 0, 0]), bar(O, 50, [69, 0, 0, 0, 0, 0]),
  bar(O, 67), bar(O), bar(O, 62), bar([82, 0, 81, 82, 79, 0], 55, [67, 0, 0, 0, 0, 0])
]

function make () {
  const c = new (window.AudioContext || window.webkitAudioContext)(); const out = c.createGain(); out.gain.value = 0; const press = c.createDynamicsCompressor(); press.threshold.value = -16; press.ratio.value = 4; out.connect(press); press.connect(c.destination)
  const len = c.sampleRate * 2.6; const ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.4) }
  const room = c.createConvolver(); room.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.34; room.connect(wet); wet.connect(out); const box = c.createGain(); box.gain.value = 0.9; box.connect(out); box.connect(room)
  const hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1
  return { c, out, box, hiss }
}
/* one steel tooth of the comb */
function tine (m, at, v = 1, long = 1) {
  const f = hz(m); const d0 = long * lerp(2.2, 0.95, clamp((m - 50) / 42))
  for (const [k, a, d] of [[1, 1, 1], [2, 0.3, 0.55], [3.01, 0.13, 0.32], [5.43, 0.11, 0.1], [8.9, 0.05, 0.05]]) {
    if (f * k > 13000) continue; const o = A.c.createOscillator(); const e = A.c.createGain(); o.frequency.value = f * k; o.detune.value = (Math.random() - 0.5) * 5; e.gain.setValueAtTime(0.0001, at); e.gain.linearRampToValueAtTime(v * a * 0.17, at + 0.003); e.gain.exponentialRampToValueAtTime(0.0001, at + d0 * d); o.connect(e); e.connect(A.box); o.start(at); o.stop(at + d0 * d + 0.02)
  }
}
function noise (at, d, v, type, f0, f1 = f0, q = 1) { const s = A.c.createBufferSource(); s.buffer = A.hiss; const f = A.c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + d); const e = A.c.createGain(); e.gain.setValueAtTime(0.0001, at); e.gain.linearRampToValueAtTime(v, at + Math.min(0.02, d * 0.2)); e.gain.exponentialRampToValueAtTime(0.0001, at + d); s.connect(f); f.connect(e); e.connect(A.box); s.start(at, Math.random() * 0.5, d + 0.05) }
function thud (at, f, d, v) { const o = A.c.createOscillator(); const e = A.c.createGain(); o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * 0.4, at + d); e.gain.setValueAtTime(v, at); e.gain.exponentialRampToValueAtTime(0.0001, at + d); o.connect(e); e.connect(A.box); o.start(at); o.stop(at + d + 0.02) }

export function sound () {
  if (!A) A = make(); on = !on; const c = A.c; A.out.gain.cancelScheduledValues(c.currentTime); A.out.gain.setTargetAtTime(on ? 0.85 : 0, c.currentTime, on ? 0.08 : 0.12)
  if (on) { c.resume(); wind = 1; step = 0; next = c.currentTime + 0.12 } else setTimeout(() => { if (!on) c.suspend() }, 900); return on
}
export const playing = () => ({ on, wind, step, state: A && A.c.state })
export function music (t, dt) {
  if (!on || !A || A.c.state !== 'running') return
  wind = clamp(wind + Math.min(4, Math.abs(state.vel)) * dt * 0.3 - dt / 34); tempo += (want - tempo) * Math.min(1, dt * 0.9); const w = clamp(wind / 0.35); const speed = tempo * (0.36 + 0.64 * w * w * (3 - 2 * w)); const now = A.c.currentTime
  if (wind <= 0.004) { next = now + 0.1; return } if (next < now) next = now + 0.03
  while (next < now + 0.14) { const b = SCORE[Math.floor(step / 6) % SCORE.length]; const i = step % 6; const soft = 0.72 + 0.28 * w; if (b.top[i]) tine(b.top[i], next, (i ? 0.62 : 0.86) * soft); if (b.mid[i]) tine(b.mid[i], next + 0.006, 0.42 * soft); if (i === 0 && b.low) tine(b.low, next, 0.8 * soft, 1.25); if (b.top[i]) noise(next, 0.012, 0.018, 'highpass', 5200); next += 60 / 176 / 2 / speed; step++ }
}
document.addEventListener('visibilitychange', () => { if (A && on) document.hidden ? A.c.suspend() : A.c.resume() })

const PENTA = [79, 82, 84, 86, 89, 91, 94, 96]
export function sfx (name, n = 0) {
  if (!on || !A) return; const t = A.c.currentTime + 0.01
  if (name === 'throw') noise(t, 0.24, 0.22, 'bandpass', 500, 2600, 1.4)
  else if (name === 'chime') { tine(PENTA[((n % 8) + 8) % 8], t, 0.95, 1.2); tine(PENTA[((n % 8) + 8) % 8] - 12, t, 0.4) } else if (name === 'win') [79, 82, 86, 91, 94].forEach((m, i) => tine(m, t + i * 0.085, 0.9, 1.4))
  else if (name === 'paper') { for (let i = 0; i < 7; i++) noise(t + i * 0.022 + Math.random() * 0.02, 0.03 + Math.random() * 0.04, 0.07 + Math.random() * 0.1, 'highpass', 2200 + Math.random() * 3000) } else if (name === 'shake') { thud(t, 190, 0.12, 0.5); for (let i = 0; i < 5; i++) noise(t + 0.05 + i * 0.05, 0.03, 0.08, 'bandpass', 1800 + i * 300, 1500, 3); tine(67 + n * 3, t + 0.08, 0.35, 0.4) } else if (name === 'shutter') { noise(t, 0.022, 0.3, 'highpass', 3000); noise(t + 0.075, 0.03, 0.22, 'highpass', 2100) } else if (name === 'bite') { thud(t, 120, 0.5, 0.9); noise(t, 0.16, 0.25, 'highpass', 1800, 6500); [82, 81, 78].forEach((m, i) => tine(m, t + 0.02 + i * 0.05, 0.9)) } else if (name === 'thud') thud(t, 92, 0.34, 0.8)
}
