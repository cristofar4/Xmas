/* saving a picture, wherever the page happens to be open */
const ua = navigator.userAgent
const ios = /iP(hone|ad|od)/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1)
// apps that open links inside themselves swallow downloads without a word, and so do pages shown inside another page
const inApp = /; wv\)|FBA[NV]|Instagram|WhatsApp|Line\/|Snapchat|TikTok|musical_ly|Bytedance|LinkedInApp|Pinterest|Twitter/i.test(ua) || (ios && !/Safari\//.test(ua))
const framed = window.self !== window.top

function hold (blob) {
  document.querySelector('#hold')?.remove(); const root = document.documentElement; const mouse = matchMedia('(hover:hover)').matches
  const d = document.createElement('dialog'); d.id = 'hold'; d.setAttribute('aria-label', 'Your picture'); const url = URL.createObjectURL(blob)
  d.innerHTML = '<img alt="Your picture, finished"><p class="hand"></p><button type="button" class="btn">Done</button>'
  d.querySelector('img').src = url; d.querySelector('p').textContent = (mouse ? 'Right-click it, then save it.' : 'Press and hold it, then save it.') + (inApp ? ' If nothing happens, open this page in your browser.' : '')
  d.querySelector('button').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close() })
  d.addEventListener('close', () => { root.classList.remove('held'); d.remove(); URL.revokeObjectURL(url) })
  document.body.append(d); root.classList.add('held'); d.showModal()
}

export function save (canvas, name) {
  canvas.toBlob(async blob => {
    // the page that shows this one may bring its own way to save: window.saveFile(blob, name) answers true when it did
    if (window.saveFile && await window.saveFile(blob, name).catch(() => false)) return
    // on an iPhone the share sheet is the only road to Photos. Everywhere else a download is what people expect
    const file = new File([blob], name, { type: 'image/jpeg' })
    if (ios && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return } catch (e) { if (e.name === 'AbortError') return } }
    if (inApp || framed) return hold(blob)
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000)
  }, 'image/jpeg', 0.92)
}
