/* lay a strip of real rope along any line */
import { img } from './lib.js'
export const thread = img('thread.webp'); export const jute = img('jute.webp')

export function strip (g, tex, pts, w, phase = 0, alpha = 1) {
  if (!tex.ok || pts.length < 2) return
  const k = tex.height / w; const TW = tex.width; let acc = ((phase * k) % TW + TW) % TW; const base = g.getTransform(); g.globalAlpha = alpha
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i]; const d = Math.hypot(x1 - x0, y1 - y0); if (d < 0.01) continue
    const c = (x1 - x0) / d; const s = (y1 - y0) / d; const sw = d * k; const ww = Array.isArray(pts[i][2]) ? w : w * (pts[i][2] ?? 1)
    g.setTransform(base); g.transform(c, s, -s, c, x0, y0)
    let left = sw; let at = 0
    while (left > 0.5) { const n = Math.min(left, TW - acc); g.drawImage(tex, acc, 0, n, tex.height, at / k - 0.6, -ww / 2, n / k + 1.4, ww); acc = (acc + n) % TW; at += n; left -= n }
  }
  g.setTransform(base); g.globalAlpha = 1
}
/* a rope between two points that sags and shivers */
export function line (x0, y0, x1, y1, sag, t, shake = 0, n = 26) {
  const p = []; for (let i = 0; i <= n; i++) { const q = i / n; p.push([x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + Math.sin(q * Math.PI) * sag + Math.sin(q * Math.PI * 3 + t * 34) * shake * Math.sin(q * Math.PI)]) } return p
}
