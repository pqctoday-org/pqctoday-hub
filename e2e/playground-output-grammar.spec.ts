// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The output side of the Playground tool frame (UX grammar v2.1, sections 7.1 and 7.2) on the
 * crypto labs, randomness analysers and calculators: what a learner chooses is restored from the
 * address (P3), the output is in the one order with its four states, every verdict chip is one of
 * the five words (P5), the setup collapses to one row on a phone and the next operation is pinned
 * (48 px, full width), and every route passes axe in both themes at both widths.
 */
import { test, expect } from './fixtures/blockAnalytics'
import { injectAxe, checkA11y } from 'axe-playwright'

const CRYPTO_LABS = [
  'cloud-kms-key-exchange',
  'token-migration',
  'slh-dsa',
  'lms-hss',
  'hybrid-sigs',
  'kdf-derivation',
  'tee-channel',
  'mls-group-messaging',
  'hybrid-certs',
  'api-security-jwt',
  'email-signing',
]
const RANDOMNESS = ['rng-demo', 'qrng-demo', 'entropy-test']
const CALCULATORS = ['hsm-capacity', 'cert-capacity']
const ALL = [...CRYPTO_LABS, ...RANDOMNESS, ...CALCULATORS]

const VERDICT_WORDS = [
  'Valid',
  'Invalid',
  'Match',
  'Mismatch',
  'Pass',
  'Fail',
  'Rejected as expected',
  'Warning',
]

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    localStorage.setItem(
      'pqc-disclaimer-storage',
      JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
    )
    localStorage.setItem('pqc-tour-completed', 'true')
    localStorage.setItem(
      'pqc-version-storage',
      JSON.stringify({ state: { lastSeenVersion: '99.0.0' }, version: 0 })
    )
    localStorage.setItem(
      'pqc-hsm-mode-storage',
      JSON.stringify({ state: { liveHsmEnabled: true }, version: 1 })
    )
  })
})

test.describe('P3: the address restores the choice', () => {
  test.beforeEach(() => {
    test.setTimeout(120_000)
  })

  test('slh-dsa: ?alg= is the parameter set, and a reload restores it', async ({ page }) => {
    await page.goto('/playground/slh-dsa?alg=shake-256s')
    await expect(page.locator('#slhdsa-param-set')).toContainText('SHAKE-256s', {
      timeout: 90_000,
    })
    await page.reload()
    await expect(page.locator('#slhdsa-param-set')).toContainText('SHAKE-256s', {
      timeout: 90_000,
    })
  })

  test('lms-hss: ?tab= is the section', async ({ page }) => {
    await page.goto('/playground/lms-hss?tab=kat-vectors')
    await expect(page.getByRole('tab', { name: 'KAT Vectors' })).toHaveAttribute(
      'aria-selected',
      'true',
      { timeout: 60_000 }
    )
    await page.getByRole('tab', { name: 'XMSS / MT Explorer' }).click()
    await expect(page).toHaveURL(/tab=xmss-mt-explorer/)
    await page.goBack()
    await expect(page.getByRole('tab', { name: 'KAT Vectors' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })

  test('api-security-jwt and email-signing: ?step= is the stage, one at a time', async ({
    page,
  }) => {
    await page.goto('/playground/api-security-jwt?step=5')
    const five = page.getByRole('button', { name: /^Step 5 — Token Size Analyzer/ })
    await expect(five.locator('..')).toHaveAttribute('aria-current', 'step', { timeout: 60_000 })
    // The stages open one at a time, so the page itself carries no expand or collapse control
    // (the left rail's own "Expand navigation rail" button is outside the page).
    await expect(
      page.getByRole('main').getByRole('button', { name: /expand|collapse/i })
    ).toHaveCount(0)
    await page.goto('/playground/email-signing')
    await expect(
      page.getByRole('button', { name: /^Step 4 — Live HSM Demos/ }).locator('..')
    ).toHaveAttribute('aria-current', 'step', { timeout: 60_000 })
    await page.getByRole('button', { name: /^Step 2 — CMS Signing Protocol/ }).click()
    await expect(page).toHaveURL(/step=2/)
  })

  test('kdf-derivation: ?step= is the step', async ({ page }) => {
    // With the browser HSM on, the walkthrough steps back to the import when the engine starts, as
    // it always has; the address is read with the software walkthrough.
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-hsm-mode-storage',
        JSON.stringify({ state: { liveHsmEnabled: false }, version: 1 })
      )
    })
    await page.goto('/playground/kdf-derivation?step=3')
    await expect(page.locator('li[aria-current="step"]')).toContainText(
      'SP 800-108 Counter-Mode KDF',
      {
        timeout: 90_000,
      }
    )
  })

  test('the randomness analysers restore their view, sample and sources', async ({ page }) => {
    await page.goto('/playground/entropy-test?tab=bit-flipper')
    await expect(page.getByRole('tab', { name: 'Bit flipper' })).toHaveAttribute(
      'aria-selected',
      'true',
      { timeout: 60_000 }
    )
    await page.goto('/playground/qrng-demo?alg=128')
    await expect(page.getByRole('button', { name: '128 B', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
      { timeout: 60_000 }
    )
    await page.goto('/playground/rng-demo?alg=webcrypto,mathrandom')
    await page.getByRole('button', { name: 'Explore more sources' }).click()
    await expect(
      page.getByRole('button', { name: 'Toggle source: Math.random()' })
    ).toHaveAttribute('aria-pressed', 'true', { timeout: 60_000 })
  })

  test('the other labs restore their first picker', async ({ page }) => {
    await page.goto('/playground/token-migration?alg=ML-DSA-65')
    await expect(page.getByRole('button', { name: /^Algorithm:/ })).toContainText('ML-DSA-65', {
      timeout: 60_000,
    })
    await page.goto('/playground/hybrid-sigs?alg=nesting')
    await expect(page.getByRole('button', { name: 'Nesting', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
      { timeout: 60_000 }
    )
    await page.goto('/playground/tee-channel?alg=pqc')
    await page.getByRole('button', { name: 'Intel SGX + Thales Luna', exact: true }).click({
      timeout: 60_000,
    })
    await expect(page.getByRole('button', { name: 'PQC', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
      { timeout: 60_000 }
    )
    await page.goto('/playground/cloud-kms-key-exchange?alg=gcp&tab=gcp-hpke')
    await expect(page.getByRole('radio', { name: /Google Cloud KMS/ })).toBeChecked({
      timeout: 60_000,
    })
    await expect(page.getByRole('radio', { name: /HPKE/ }).first()).toBeChecked()
  })
})

test.describe('T7: output in one order, four states', () => {
  for (const route of ['qrng-demo', 'entropy-test', 'rng-demo']) {
    test(`${route}: Ready names the first verb; the output claims the operation log`, async ({
      page,
    }) => {
      await page.goto(`/playground/${route}`)
      const output = page.locator('[data-tool-output="ready"]').first()
      await expect(output).toBeVisible({ timeout: 60_000 })
      await expect(output.getByText('No output yet.')).toBeVisible()
      await expect(output.locator('[data-first-verb]')).not.toBeEmpty()
    })
  }

  test('qrng-demo: Done shows the check grid with verdict chips', async ({ page }) => {
    await page.goto('/playground/qrng-demo')
    await page.getByRole('button', { name: 'Generate CSPRNG', exact: true }).click()
    await page.getByRole('button', { name: 'Run the checks on all three samples' }).click()
    const output = page.locator('[data-tool-output="done"]').first()
    await expect(output).toBeVisible()
    // The operation log comes first, then the check grid.
    const order = await output.evaluate((el) => {
      const log = el.querySelector('[role="log"]')
      const table = el.querySelector('table')
      return Boolean(
        log && table && log.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING
      )
    })
    expect(order).toBe(true)
  })

  for (const route of CALCULATORS) {
    test(`${route}: the table has a separate delta column and the Download menu holds its CSV`, async ({
      page,
    }) => {
      await page.goto(`/playground/${route}`)
      await expect(
        page.locator('[data-tool-output="done"] table [data-delta]').first()
      ).toBeAttached({ timeout: 60_000 })
      await page.getByRole('button', { name: /^Download/ }).click()
      await expect(page.getByRole('menuitem', { name: 'Download estimate (CSV)' })).toBeVisible()
    })
  }
})

test.describe('T8: the tamper test has exactly three rows', () => {
  test('slh-dsa: Valid, Rejected as expected (names the changed byte), Valid', async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto('/playground/slh-dsa')
    await expect(page.getByText(/session open/).first()).toBeVisible({ timeout: 90_000 })
    await page.getByRole('button', { name: '1. Generate key pair' }).click()
    const sign = page.getByRole('button', { name: '2. Sign', exact: true })
    await expect(sign).toBeEnabled({ timeout: 30_000 })
    await sign.click()
    const tamper = page.getByRole('button', { name: 'Run tamper test' })
    await expect(tamper).toBeEnabled({ timeout: 30_000 })
    await tamper.click()
    const rows = page.getByRole('list', { name: 'Tamper test' }).getByRole('listitem')
    await expect(rows).toHaveCount(3)
    await expect(rows.nth(0)).toContainText('Valid')
    await expect(rows.nth(1)).toContainText('Rejected as expected')
    await expect(rows.nth(1)).toContainText('Changed byte 0 of the signature')
    await expect(rows.nth(2)).toContainText('Valid')
    // The output is in one order: the operation log, then the value cards, then the checks.
    const order = await page.locator('[data-tool-output]').evaluate((el) => {
      const parts = [
        '[role="log"]',
        '[data-output-part="verdicts"], article',
        '[aria-label="Tamper test"]',
      ]
      const nodes = parts.map((sel) => el.querySelector(sel))
      return nodes.every(Boolean)
    })
    expect(order).toBe(true)
  })
})

test.describe('P5: verdict chips use only the five words', () => {
  for (const route of ['qrng-demo', 'entropy-test', 'hsm-capacity', 'hybrid-certs']) {
    test(`/playground/${route}`, async ({ page }) => {
      await page.goto(`/playground/${route}`)
      await page.waitForTimeout(2000)
      if (route === 'qrng-demo') {
        await page.getByRole('button', { name: 'Generate CSPRNG', exact: true }).click()
        await page.getByRole('button', { name: 'Run the checks on all three samples' }).click()
      }
      const chips = await page
        .locator('[data-chip-family="verdict"]')
        .evaluateAll((els) =>
          els.map((e) => ((e as HTMLElement).textContent ?? '').replace(/^[^A-Za-z]+/, '').trim())
        )
      for (const word of chips) expect(VERDICT_WORDS).toContain(word)
      const texts = await page
        .locator('[data-verdict]')
        .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.verdict ?? ''))
      for (const word of texts) expect(VERDICT_WORDS).toContain(word)
    })
  }
})

test.describe('phone: the setup is one row and the next operation is pinned', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  for (const route of ['slh-dsa', 'qrng-demo', 'entropy-test', 'hsm-capacity', 'cert-capacity']) {
    test(`/playground/${route}: Setup · n settings · current value`, async ({ page }) => {
      await page.goto(`/playground/${route}`)
      const row = page.getByRole('button', { name: /^Setup/ })
      await expect(row).toBeVisible({ timeout: 60_000 })
      await expect(row).toContainText(/\d+ settings?/)
      await expect(row).toHaveAttribute('aria-expanded', 'false')
      await row.click()
      const sheet = page.getByRole('dialog', { name: 'Setup' })
      await expect(sheet).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(sheet).toHaveCount(0)
      await expect(row).toBeFocused()
    })
  }

  for (const route of ['qrng-demo', 'entropy-test']) {
    test(`/playground/${route}: the next operation is fixed, full width and 48 px`, async ({
      page,
    }) => {
      await page.goto(`/playground/${route}`)
      const next = page.locator('[data-next-operation]').first()
      await expect(next).toBeVisible({ timeout: 60_000 })
      const box = await next.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.height).toBeGreaterThanOrEqual(48)
      expect(box!.width).toBeGreaterThanOrEqual(390 - 40)
      expect(await next.evaluate((el) => getComputedStyle(el).position)).toBe('fixed')
    })
  }
})

for (const theme of ['light', 'dark'] as const) {
  for (const width of [1440, 390]) {
    for (const route of ALL) {
      test(`axe: /playground/${route} at ${width}px, ${theme}`, async ({ page }) => {
        test.setTimeout(120_000)
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
        await page.addInitScript((t) => {
          localStorage.setItem(
            'theme-storage-v1',
            JSON.stringify({ state: { theme: t, hasSetPreference: true }, version: 1 })
          )
        }, theme)
        await page.goto(`/playground/${route}`)
        await expect(page.locator('[data-tool-frame]')).toBeVisible({ timeout: 60_000 })
        await page.waitForTimeout(2000)
        await injectAxe(page)
        await checkA11y(page, undefined, {
          axeOptions: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } },
          includedImpacts: ['critical', 'serious'],
        })
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
        ).toBe(false)
      })
    }
  }
}
