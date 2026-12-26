import { readFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve('dist')
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp4': 'audio/mp4', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.woff2': 'font/woff2', '.pdf': 'application/pdf' }

export async function openPortfolio(page) {
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    // Project metadata and icons are the only external fixtures.
    if (url.hostname === 'api.github.com') return route.fulfill({json: {}})
    if (url.hostname === 'cdn.jsdelivr.net') return route.fulfill({contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"/>'})
    if (url.hostname !== 'portfolio.test') return route.abort()
    const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname))
    if (!file.startsWith(root + path.sep)) return route.abort()
    await route.fulfill({contentType: mime[path.extname(file)] || 'application/octet-stream', body: await readFile(file)})
  })
  // The app plays detached Audio elements. Observe native playback without simulating it.
  await page.addInitScript(() => {
    window.introPlays = []
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      const result = play.call(this)
      result.then(() => window.introPlays.push(this), () => {})
      return result
    }
  })
  await page.goto('http://portfolio.test/')
}
