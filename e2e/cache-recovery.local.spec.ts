// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Recovery from files saved by an older release. Needs the production build
 * (`npm run build`, then `npx playwright test --project=local
 * e2e/cache-recovery.local.spec.ts`): the service worker only exists there.
 *
 *  - An engine under a fixed name (/wasm/openssl.wasm) comes from the network
 *    first, so a copy saved by an older release is never served while online,
 *    and the saved copy still serves offline. A content-hashed engine name stays
 *    cache-first.
 *  - `?reset-cache=1` removes the worker and Cache Storage, keeps localStorage,
 *    and lands on the same address without the parameter.
 *  - When the entry script cannot load, index.html's banner offers Reload and Reset.
 */
import { test, expect, type Page } from '@playwright/test'
import { LMS_ARTIFACT } from '../src/wasm/lmsArtifact.generated'

test.describe.configure({ mode: 'serial' })

const WASM_MAGIC = [0x00, 0x61, 0x73, 0x6d]

async function activateServiceWorker(page: Page, url: string) {
  await page.goto(url, { waitUntil: 'load' })
  for (let attempt = 0; attempt < 15; attempt++) {
    if (await page.evaluate(() => !!navigator.serviceWorker.controller)) return true
    await page.waitForTimeout(1_000)
    await page.goto(url, { waitUntil: 'load' })
  }
  return page.evaluate(() => !!navigator.serviceWorker.controller)
}

/** First four bytes of a fetch made by the page (so through the service worker). */
function firstBytes(page: Page, url: string) {
  return page.evaluate(async (u) => {
    const res = await fetch(u)
    return { ok: res.ok, head: Array.from(new Uint8Array(await res.arrayBuffer()).slice(0, 4)) }
  }, url)
}

test('a fixed-name engine is fetched fresh, never from an older saved copy', async ({
  page,
  context,
}) => {
  expect(await activateServiceWorker(page, '/about'), 'service worker never took control').toBe(
    true
  )

  // What a visitor has after an older release: a different openssl.wasm saved in
  // both the old cache-first cache and the new network-first one.
  await page.evaluate(async () => {
    for (const name of ['wasm-cache', 'wasm-latest']) {
      const c = await caches.open(name)
      await c.put(
        '/wasm/openssl.wasm',
        new Response('stale engine', { headers: { 'content-type': 'application/wasm' } })
      )
    }
  })

  const online = await firstBytes(page, '/wasm/openssl.wasm')
  expect(online.ok).toBe(true)
  expect(online.head, 'served the saved copy instead of the current engine').toEqual(WASM_MAGIC)

  // The fresh copy replaced the saved one and is what serves offline.
  await context.setOffline(true)
  try {
    const offline = await firstBytes(page, '/wasm/openssl.wasm')
    expect(offline.ok).toBe(true)
    expect(offline.head).toEqual(WASM_MAGIC)
  } finally {
    await context.setOffline(false)
  }
})

test('a content-hashed engine stays cache-first', async ({ page }) => {
  expect(await activateServiceWorker(page, '/about')).toBe(true)
  // The LMS engine's served name carries its SHA-256 (src/wasm/lmsArtifact.generated.ts).
  const lms = LMS_ARTIFACT.wasmUrl
  const got = await firstBytes(page, lms)
  expect(got.ok, `${lms} is not in this build`).toBe(true)
  expect(got.head).toEqual(WASM_MAGIC)
  // The service worker answers first and saves the copy just after, so wait for the save.
  const where = () =>
    page.evaluate(async (u) => {
      const inCacheFirst = !!(await (await caches.open('wasm-cache')).match(u))
      const inNetworkFirst = !!(await (await caches.open('wasm-latest')).match(u))
      return { inCacheFirst, inNetworkFirst }
    }, lms)
  await expect
    .poll(where, { timeout: 10_000 })
    .toEqual({ inCacheFirst: true, inNetworkFirst: false })
})

test('?reset-cache=1 removes saved files, keeps progress and returns to the same page', async ({
  page,
}) => {
  expect(await activateServiceWorker(page, '/about')).toBe(true)
  await page.evaluate(async () => {
    localStorage.setItem('cache-recovery-e2e', 'kept')
    await (await caches.open('cache-recovery-e2e-marker')).put('/marker', new Response('x'))
  })

  await page.goto('/about?tab=x&reset-cache=1#top')
  await page.waitForURL((u) => !u.searchParams.has('reset-cache'), { timeout: 20_000 })
  await page.waitForLoadState('load')
  expect(new URL(page.url()).pathname).toBe('/about')
  expect(new URL(page.url()).search).toBe('?tab=x')
  expect(new URL(page.url()).hash).toBe('#top')

  const after = await page.evaluate(async () => ({
    marker: (await caches.keys()).includes('cache-recovery-e2e-marker'),
    kept: localStorage.getItem('cache-recovery-e2e'),
  }))
  expect(after).toEqual({ marker: false, kept: 'kept' })
  await expect(page.getByRole('heading').first()).toBeVisible()
})

test('when the entry script cannot load, the page offers Reload and Reset', async ({ browser }) => {
  // No service worker, so the route below sees the request.
  const context = await browser.newContext({ serviceWorkers: 'block' })
  const page = await context.newPage()
  const entry = await (await page.request.get('/')).text()
  const src = entry.match(/<script type="module"[^>]*src="([^"]+)"/)?.[1]
  expect(src, 'entry script not found in index.html').toBeTruthy()
  await page.route(`**${src}`, (route) =>
    route.fulfill({ status: 404, contentType: 'text/html', body: 'Not found' })
  )
  await page.goto('/about')
  const banner = page.locator('#hub-boot-fallback')
  await expect(banner).toBeVisible()
  await expect(banner.getByRole('button', { name: 'Reload' })).toBeVisible()
  await expect(banner.getByRole('link', { name: 'Reset saved files and reload' })).toHaveAttribute(
    'href',
    '/about?reset-cache=1'
  )
  await context.close()
})
