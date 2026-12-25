import '@fontsource-variable/parkinsans/index.css'
import '@fontsource/gochi-hand/index.css'
import '@fontsource/amatic-sc/700.css'
import '@fontsource/lilita-one/index.css'
import '@fontsource/molle/400-italic.css'
import './style.css'
import { add, start, seek, state, scenes, prepareScene, goto, warm, quality, visit, where, turn, roll } from './engine.js'
import { lights, untangle, sheet } from './lights.js'
import { playing } from './audio.js'
import { $, img, fit } from './lib.js'
import * as Itsy from './itsy.js'
import { read } from './gift.js'
import { openGift } from './open.js'
import hero from './scenes/hero.js'
import drop from './scenes/drop.js'
import bite from './scenes/bite.js'
import suits from './scenes/suits.js'
import fog from './scenes/fog.js'
import roof from './scenes/roof.js'
import pull from './scenes/pull.js'
import wrap from './scenes/wrap.js'
import cheese from './scenes/cheese.js'
import who from './scenes/who.js'
import race from './scenes/race.js'
import together from './scenes/together.js'
import dawn from './scenes/dawn.js'
import wall from './scenes/wall.js'
import take from './scenes/take.js'
import end from './scenes/end.js'

;[hero, drop, bite, suits, fog, roof, pull, wrap, cheese, who, race, together, dawn, wall, take, end].forEach(add)

async function boot () {
  fit(document.documentElement.clientWidth, innerHeight)
  const fonts = ['800 40px "Parkinsans Variable"', '500 40px "Parkinsans Variable"', '400 40px "Gochi Hand"', '700 40px "Amatic SC"', '400 40px "Lilita One"', 'italic 400 40px "Molle"']
  await sheet.load(); const box = untangle($('#loader'))
  const jobs = [...fonts.map(f => document.fonts.load(f).catch(() => 0)), Itsy.load(), ...[...document.querySelectorAll('#hero img')].map(i => i.decode().catch(() => 0)), ...['fogfir.webp', 'red.webp'].map(n => img(n).load())]; let n = 0
  jobs.forEach(j => j.then(() => box.set(++n / jobs.length))); await Promise.all(jobs); await box.done
  start(); prepareScene('hero'); lights(); const sent = read(location.hash); if (sent) openGift(sent)
  $('#loader').classList.add('gone'); document.documentElement.classList.add('ready'); warm()
}
boot()
addEventListener('hashchange', () => { const sent = read(location.hash); if (sent) openGift(sent) })
if (location.hash === '#test' || import.meta.env.DEV) window.bitten = { seek, state, scenes, goto, playing, quality, visit, where, turn, roll }
