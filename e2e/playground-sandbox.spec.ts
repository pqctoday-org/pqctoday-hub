// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from '@playwright/test'

const SANDBOX_ORIGIN = 'http://localhost:4000'

// Stub the sandbox so the E2E does not require docker-compose to be running.
//  - /api/status → empty 200 (satisfies the reachability probe → "online")
//  - /embed/scenarios/* → tiny HTML that posts pqc:ready immediately
async function stubSandbox(page: import('@playwright/test').Page) {
  await page.route(`${SANDBOX_ORIGIN}/api/status`, (route) =>
    route.fulfill({ status: 200, body: '{}', contentType: 'application/json' })
  )
  await page.route(`${SANDBOX_ORIGIN}/embed/scenarios/**`, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: `<!doctype html><html><body>
        <h1>Stub Sandbox Scenario</h1>
        <script>
          window.parent.postMessage({ type: 'pqc:ready' }, '*');
          window.parent.postMessage({ type: 'pqc:resize', height: 900 }, '*');
        </script>
      </body></html>`,
    })
  )
}

// A sandbox scenario re-homed into the Protocol Simulations domain category.
const SANDBOX_TILE = 'OpenSSL TLS 1.3 + Composite Cert'
const PROTOCOL_SIMS_URL = '/playground?cat=Protocol%20Simulations'
// A Crypto Lab card is one card with one Open link and a small Save toggle (a locked sandbox
// scenario also has its Start button), so the specs below find it by its data-tool-card marker.

// bplus-programme WS9 test triage (2026-08-07): the Crypto Lab grid now
// defaults to `runFilter: 'browser'` (WS6a-bis, shipped before this file was
// last touched), which hides every Docker/sandbox scenario — including
// SANDBOX_TILE — behind a "Show them" affordance. Without switching the
// filter first, every locator below waits forever for a card that is
// deliberately not rendered. Press the Runs facet's "Sandbox" row (found by its
// stable facet id — unlike the count-dependent "Show it"/"Show them" copy) to reveal
// it. Since 4.229 the filter column also has a "Sandbox" group heading (the group
// holding the runtime toggle), so the button's name alone no longer picks the row.
async function showSandboxScenarios(page: import('@playwright/test').Page) {
  const row = page.locator('[data-facet-item="run-sandbox"]').getByRole('button')
  await row.click()
  await expect(row).toHaveAttribute('aria-pressed', 'true')
}

// Opening the Playground no longer probes the local sandbox (0ccbde22f, 2026-10-18,
// CHANGELOG "Opening the Playground no longer probes a local Sandbox"): the runtime
// stays idle until the learner presses the "Sandbox runtime" toggle. So a spec that
// needs the runtime online asks for it the way a learner does, then waits for the
// stubbed probe to settle online.
async function connectSandboxRuntime(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: 'Sandbox runtime', exact: true }).click()
  await expect(page.getByText(/Runtime active/i)).toBeVisible({ timeout: 10000 })
}

test.describe('Crypto Lab Workbench — Sandbox facet', () => {
  // The probe now runs on a click, after the PWA service worker has taken control
  // of the page. The worker's catch-all handler re-issues cross-origin requests
  // itself, so `page.route` never sees them: the stub above was bypassed, the real
  // localhost:4000 was unreachable, and the worker answered 503 ("offline"). The
  // old on-mount probe ran before the worker claimed the page, which hid this.
  // Same remedy as rag-pipeline.spec.ts: keep requests on the page.
  test.use({ serviceWorkers: 'block' })

  test.beforeEach(async ({ page }) => {
    // Suppress the blocking overlays that intercept pointer events.
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
      localStorage.setItem(
        'pqc-version-storage',
        JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
      )
      localStorage.setItem('pqc-tour-completed', 'true')
    })
    await stubSandbox(page)
  })

  test('sandbox scenarios live inside a domain category, carrying a Sandbox badge', async ({
    page,
  }) => {
    // Count probe requests: an ordinary visit must not contact the local sandbox.
    let probes = 0
    page.on('request', (req) => {
      if (req.url() === `${SANDBOX_ORIGIN}/api/status`) probes += 1
    })
    await page.goto(PROTOCOL_SIMS_URL)
    await expect(page.getByText(/Docker scenarios locked/i)).toBeVisible({ timeout: 10000 })
    expect(probes).toBe(0)

    await connectSandboxRuntime(page)
    expect(probes).toBe(1)
    await showSandboxScenarios(page)

    const card = page.locator('[data-tool-card]', { hasText: SANDBOX_TILE }).first()
    await expect(card).toBeVisible({ timeout: 10000 })
    await expect(card.getByText(/Sandbox only/)).toBeVisible()
    // Online → not locked.
    await expect(card.getByText('Needs runtime')).toHaveCount(0)
  })

  test('when the probe fails, sandbox scenarios dim/lock in place rather than disappearing (Phase 9.4)', async ({
    page,
  }) => {
    // Override the stub: make /api/status fail so the probe lands 'offline'.
    await page.route(`${SANDBOX_ORIGIN}/api/status`, (route) => route.abort('failed'))
    await page.goto(PROTOCOL_SIMS_URL)

    // Fix (playground.md Phase 9.4): sandbox tools stay in the grid, shown with
    // a Sandbox badge, dimmed/locked — never stripped out entirely.
    await expect(page.getByText(/Docker scenarios locked/i)).toBeVisible({ timeout: 10000 })
    await showSandboxScenarios(page)

    // The scenario card stays in the grid, dimmed.
    const card = page.locator('[data-tool-card]', { hasText: SANDBOX_TILE }).first()
    await expect(card).toBeVisible({ timeout: 10000 })
    await expect(card.getByText(/Sandbox only/)).toBeVisible()
    await expect(card.getByText('Needs runtime')).toBeVisible()
    await expect(card).toHaveAttribute('data-locked', 'true')

    // The locked card keeps its Start button; there is no preview dialog to open first.
    await expect(card.getByRole('button', { name: /Start sandbox runtime/i })).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)

    // The runtime toggle is present and reports the off state.
    await expect(
      page.getByRole('button', { name: 'Sandbox runtime', exact: true })
    ).toHaveAttribute('aria-pressed', 'false')
  })

  test('opening an unlocked sandbox scenario routes to its embedded iframe', async ({ page }) => {
    await page.goto(PROTOCOL_SIMS_URL)
    await connectSandboxRuntime(page)
    await showSandboxScenarios(page)

    const card = page.locator('[data-tool-card]', { hasText: SANDBOX_TILE }).first()
    // An unlocked card offers the tool itself, not a runtime prompt.
    await expect(card.getByRole('button', { name: /Start sandbox runtime/i })).toHaveCount(0)
    await card.getByRole('link', { name: /^Open / }).click()

    await expect(page).toHaveURL(/\/playground\/sbx-tls$/)
    const iframe = page.locator('iframe[data-scenario-id]')
    await expect(iframe).toBeVisible()
    await expect(iframe).toHaveAttribute(
      'src',
      new RegExp(`${SANDBOX_ORIGIN.replace(/[/.]/g, '\\$&')}/embed/scenarios/`)
    )
  })
})
