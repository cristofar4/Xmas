/* a wrapped present travels inside its own link: nothing is stored anywhere */
const enc = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))
export const link = w => location.href.split('#')[0] + '#gift=' + enc(JSON.stringify([w.n.slice(0, 24), w.f.slice(0, 24), w.m.slice(0, 140), w.p, w.r]))
export function read (hash) {
  const m = /gift=([\w-]+)/.exec(hash || ''); if (!m) return null
  try { const [n, f, t, p, r] = JSON.parse(dec(m[1])); return { n: String(n || '').slice(0, 24), f: String(f || '').slice(0, 24), m: String(t || '').slice(0, 140), p: Math.abs(p | 0), r: Math.abs(r | 0) } } catch { return null }
}
