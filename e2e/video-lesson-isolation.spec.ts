// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Tools that need SharedArrayBuffer must still work after a reader has watched a
 * lesson video and come back, without a manual reload.
 *
 * A video lesson is loaded without cross-origin isolation so the player can
 * mount; the next tool page has to become isolated again by itself. Chrome gives
 * the new document an older copy of sessionStorage, which jsdom does not model,
 * so only a real browser shows this. `vite preview` sends the isolation headers
 * itself and would hide it too: this spec serves the build the way the live site
 * does, without those headers, so isolation comes from the service worker alone.
 */
import { test, expect, type Page } from '@playwright/test'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import type { AddressInfo } from 'node:net'

const DIST = path.resolve(process.cwd(), 'dist')
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
}

let server: http.Server
let origin = ''

test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    const pathname = decodeURIComponent((req.url ?? '/').split(/[?#]/)[0])
    const wanted = path.join(DIST, pathname)
    const isFile =
      wanted.startsWith(DIST + path.sep) && fs.existsSync(wanted) && fs.statSync(wanted).isFile()
    if (!isFile && path.extname(pathname)) {
      res.writeHead(404).end()
      return
    }
    const file = isFile ? wanted : path.join(DIST, 'index.html')
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream',
    })
    fs.createReadStream(file).pipe(res)
  })
  await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve))
  origin = `http://localhost:${(server.address() as AddressInfo).port}`
})

test.afterAll(async () => {
  server.closeAllConnections()
  await new Promise((resolve) => server.close(resolve))
})

/** Client-side navigation, as a click on an in-app link does it. */
async function goInApp(page: Page, url: string) {
  await page.evaluate((to) => {
    window.history.pushState({}, '', to)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, url)
}

const isolated = (page: Page) => page.evaluate(() => window.crossOriginIsolated).catch(() => null) // mid-navigation

/** The app has started on this isolated page: it clears its reload mark once it
 *  runs. Before that nothing listens for an in-app navigation, and a reader has
 *  no in-app link to click either. */
async function appStarted(page: Page) {
  await expect
    .poll(
      () => page.evaluate(() => window.sessionStorage.getItem('coi-reload')).catch(() => 'loading'),
      { message: 'app started', timeout: 20_000 }
    )
    .toBeNull()
}

test('a tool page is isolated again after a lesson video, every time', async ({ page }) => {
  test.setTimeout(120_000)
  await page.route('**://www.youtube-nocookie.com/**', (route) => route.abort())
  await page.goto(`${origin}/playground/vpn-sim`)
  await expect.poll(() => isolated(page), { timeout: 45_000 }).toBe(true)

  for (const round of [1, 2]) {
    await appStarted(page)
    await goInApp(page, '/learn/cbom?tab=visual&view=video')
    await expect
      .poll(() => isolated(page), { message: `round ${round}: video lesson`, timeout: 20_000 })
      .toBe(false)
    await expect(page.getByRole('button', { name: /play/i }).first()).toBeVisible()

    await goInApp(page, '/playground/vpn-sim')
    await expect
      .poll(() => isolated(page), { message: `round ${round}: tool page`, timeout: 20_000 })
      .toBe(true)
    expect(await page.evaluate(() => typeof SharedArrayBuffer)).toBe('function')
  }
})
