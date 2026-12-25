import { defineConfig } from 'vite'

/* The picture people see when the link is shared has to have a full address.
   On Vercel it fills itself in. Anywhere else: SITE_URL=https://example.com npm run build */
const host = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL) || '.'
const site = host.replace(/\/+$/, '')
const meta = (key, name, content) => ({ tag: 'meta', attrs: { [key]: name, content }, injectTo: 'head' })
const share = {
  name: 'share-picture',
  transformIndexHtml: { order: 'post', handler: () => [
    meta('property', 'og:image', site + '/og.jpg'), meta('property', 'og:image:width', '1200'), meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', 'The word bitten in a living room at Christmas. A line drawing of a man sits on it, and a red bauble with two eyes dots the i.'),
    ...(site === '.' ? [] : [meta('property', 'og:url', site + '/')])
  ] }
}

export default defineConfig({
  base: './', plugins: [share],
  build: { target: 'es2021', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  server: { port: 5173, host: true }
})
