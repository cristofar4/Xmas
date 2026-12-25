// A film camera for the website: a clock that only moves when I say so, then one picture per frame.
// node shoot.js shot[,shot] [from:to:step] [scale]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path')
const OUT = path.join(__dirname, 'cap'); const SHOTS = require('./shots.js')
const CLOCK = () => {
  const R = { raf: requestAnimationFrame.bind(window), caf: cancelAnimationFrame.bind(window), st: setTimeout.bind(window), ct: clearTimeout.bind(window), now: performance.now.bind(performance), date: Date.now }
  let on = false; let T = 0; let D = 0; let id = 1e6; const rafs = new Map(); const timers = new Map(); const seen = new WeakMap()
  performance.now = () => on ? T : R.now(); Date.now = () => on ? D + T : R.date()
  window.requestAnimationFrame = f => { if (on) { rafs.set(++id, f); return id } return R.raf(t => on ? rafs.set(++id, f) : f(t)) }
  window.cancelAnimationFrame = i => { rafs.delete(i); R.caf(i) }
  window.setTimeout = (f, ms = 0, ...a) => { if (!on) return R.st(f, ms, ...a); timers.set(++id, [T + ms, f, a]); return id }
  window.clearTimeout = i => { timers.delete(i); R.ct(i) }
  window.__freeze = d => { on = true; T = R.now(); D = (d || R.date()) - T }
  window.__css = () => { for (const a of document.getAnimations()) { let s = seen.get(a); if (s === undefined) { a.pause(); s = T; seen.set(a, s); a.currentTime = 0 } else { const end = a.effect ? a.effect.getComputedTiming().endTime : 1e9; const c = T - s; if (c >= end && end < 1e8) { try { a.finish() } catch {} } else a.currentTime = c } } }
  window.__tick = (ms, live) => { T += ms; for (const [i, [at, f, a]] of [...timers].sort((x, y) => x[1][0] - y[1][0])) if (at <= T) { timers.delete(i); f(...a) } const l = [...rafs.values()]; if (live) { rafs.clear(); l.forEach(f => f(T)) } window.__css() }
}
async function shoot (b, name, range, scale) {
  const S = SHOTS[name]; if (!S) throw new Error('no shot ' + name); const w = S.w || 1920; const h = S.h || 1080; const dpr = (S.dpr || 1) * scale; const dir = path.join(OUT, name); fs.mkdirSync(scale === 1 ? dir : dir + '_t', { recursive: true })
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: !!S.mobile, hasTouch: !!S.mobile, locale: 'en-GB', timezoneId: 'Europe/London', permissions: ['clipboard-read', 'clipboard-write'] }); const p = await c.newPage(); p.on('pageerror', e => console.log(name, 'ERR', String(e).slice(0, 200)))
  for (const [file, pairs] of Object.entries(S.patch || {})) await p.route(u => u.pathname.endsWith('/src/' + file), async r => { const res = await r.fetch(); let t = await res.text(); for (const [x, y] of pairs) { if (!t.includes(x)) { console.log('PATCH MISSED', name, x.slice(0, 60)); continue } t = t.replace(x, y) } await r.fulfill({ response: res, body: t }) })
  if (S.html) await p.route('**/__stage', r => r.fulfill({ contentType: 'text/html', body: S.html }))
  await p.addInitScript(CLOCK); await p.goto('http://localhost:5173/' + (S.html ? '__stage' : S.hash || '#test')); await p.waitForFunction(() => document.documentElement.classList.contains('ready'), null, { timeout: 60000 })
  await p.addStyleTag({ content: (S.chrome ? '' : '#lights,.mute,#sound,#tip,.scroll,.hint{display:none!important}') + 'html{scrollbar-width:none}*{caret-color:transparent}' + (S.css || '') })
  await p.evaluate(ids => { for (const i of ids) window.bitten.seek(i, 1.5, 3) }, S.html ? [] : S.scenes || []); await p.waitForTimeout(S.wait || 900); if (S.gift) await p.evaluate(async g => { const m = await import('/src/open.js'); m.openGift(g) }, S.gift)
  if (S.setup) await S.setup(p); await p.waitForTimeout(250); await p.evaluate(d => window.__freeze(d), S.date)
  const cdp = await c.newCDPSession(p); if (S.alpha) await cdp.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })
  const [a, z, st] = range || [0, S.n, 1]; const sub = S.sub || 1; const t0 = Date.now(); let count = 0
  if (S.pre) for (let i = 0; i < S.pre; i++) await p.evaluate(([ms, live]) => window.__tick(ms, live), [1000 / 30 * (S.rate || 1), !!S.live])
  for (let f = 0; f < z; f++) for (let k = 0; k < sub; k++) {
    const F = f + k * (S.shutter || 0.5) / sub; const shootIt = f >= a && (f - a) % st === 0; if (!S.live && !S.each && !shootIt) continue
    const q = S.at ? S.at(F) : null; const file = path.join(scale === 1 ? dir : dir + '_t', String(f).padStart(4, '0') + (sub > 1 ? '_' + k : '') + (S.alpha ? '.png' : '.jpg'))
    if (S.each && k === 0) await S.each(p, f)
    await p.evaluate(([q, ms, live, stage, vars]) => { Object.assign(window, vars); if (q && live) window.bitten.seek(q.id, q.u); window.__tick(ms, live); if (q && !live) window.bitten.seek(q.id, q.u, q.t); if (stage) window.stage(stage) }, [q, 1000 / 30 / sub * (S.rate || 1), !!S.live, S.stage ? { f: F, name: S.act || name } : null, S.vars ? S.vars(F) : {}])
    if (!shootIt) continue
    const r = await cdp.send('Page.captureScreenshot', { ...(S.alpha ? { format: 'png' } : { format: 'jpeg', quality: 95 }), optimizeForSpeed: true, clip: { x: (S.clip || [0])[0], y: (S.clip || [0, 0])[1], width: (S.clip || [0, 0, w])[2], height: (S.clip || [0, 0, 0, h])[3], scale: dpr } }); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); count++
  }
  console.log(name, count, 'pictures', ((Date.now() - t0) / 1000 / Math.max(1, count)).toFixed(2), 's each'); await c.close()
}
;(async () => {
  const [,, names, range, scale = '1'] = process.argv; const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--hide-scrollbars', '--font-render-hinting=none', '--disable-lcd-text'] })
  for (const n of names.split(',')) await shoot(b, n, range && range !== '-' ? range.split(':').map(Number) : null, +scale); await b.close()
})().catch(e => { console.error('FAILED', e); process.exit(1) })
