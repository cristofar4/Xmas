/* a wrapped present travels inside its own link: nothing is stored anywhere.
   Letters, digits and hyphens only, so no chat app or address bar can bend it */
const enc = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-0').replace(/\//g, '-1').replace(/=+$/, '')
const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-0/g, '+').replace(/-1/g, '/')), c => c.charCodeAt(0)))
// when the page is shown inside another page, <meta name="home"> says where its links should point
const home = () => document.querySelector('meta[name=home]')?.content || location.href.split(/[?#]/)[0]
export const link = w => home() + '#gift-' + enc(JSON.stringify([w.n.slice(0, 24), w.f.slice(0, 24), w.m.slice(0, 140), w.p, w.r]))
export function read (hash) {
  const m = /^#gift-([\w-]+)/.exec(hash || ''); if (!m) return null
  try { const [n, f, t, p, r] = JSON.parse(dec(m[1])); return { n: String(n || '').slice(0, 24), f: String(f || '').slice(0, 24), m: String(t || '').slice(0, 140), p: Math.abs(p | 0), r: Math.abs(r | 0) } } catch { return null }
}
