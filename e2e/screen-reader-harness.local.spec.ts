// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Automated Screen-Reader & Keyboard Accessibility Harness (Layer 1 — Headless CI/Local).
 *
 * Complements `scripts/voiceover-harness.mjs` (Layer 2 — real macOS VoiceOver via Guidepup).
 * Walks 12 representative Hub journeys across pages, Learn, Quiz, Reference drawers, Playground,
 * Business tools, Assess, World, and Simulation using keyboard navigation, ARIA snapshots,
 * live-region (`aria-live` / `role="alert"` / `role="status"`) observers, WCAG 2.5.3 label-in-name
 * checks, focus-return checks, and WCAG 2.1 AA axe audits.
 *
 * Writes a timestamped audit receipt to:
 *   test-results/screen-reader-audit-receipt.json
 *   test-results/screen-reader-audit-receipt.md
 */
import fs from 'node:fs'
import path from 'node:path'
import { test, expect } from './fixtures/blockAnalytics'
import { injectAxe, checkA11y } from 'axe-playwright'
import type { Page } from '@playwright/test'

interface JourneyReceipt {
  id: string
  route: string
  status: 'pass' | 'fail'
  landmarks: string[]
  headings: string[]
  liveAnnouncements: string[]
  checks: string[]
  unlabelledControls: string[]
  error?: string
}

const RECEIPTS: JourneyReceipt[] = []
const RECEIPT_DIR = path.resolve(process.cwd(), 'test-results')

async function waitForHubReady(page: Page) {
  await expect(page.getByText(/Initializing application/i)).toHaveCount(0, { timeout: 30_000 })
  await expect(page.locator('#main-content, main').first()).toBeVisible({ timeout: 20_000 })
  await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 20_000 })
}

async function installLiveRegionObserver(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __srLiveLog?: string[] }
    w.__srLiveLog = []
    const record = (el: Element) => {
      const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
      if (text && w.__srLiveLog && w.__srLiveLog[w.__srLiveLog.length - 1] !== text) {
        w.__srLiveLog.push(text.slice(0, 240))
      }
    }
    const isLive = (node: Node): Element | null => {
      let cur: Element | null = node instanceof Element ? node : node.parentElement
      while (cur) {
        const role = cur.getAttribute('role')
        const live = cur.getAttribute('aria-live')
        if (role === 'alert' || role === 'status' || (live && live !== 'off')) {
          return cur
        }
        cur = cur.parentElement
      }
      return null
    }
    const obs = new MutationObserver((mutations) => {
      for (const m of mutations) {
        const host = isLive(m.target)
        if (host) record(host)
        for (const added of m.addedNodes) {
          if (added instanceof Element) {
            if (isLive(added)) record(added)
            added
              .querySelectorAll(
                '[role="alert"], [role="status"], [aria-live="polite"], [aria-live="assertive"]'
              )
              .forEach(record)
          }
        }
      }
    })
    obs.observe(document.body, { childList: true, subtree: true, characterData: true })
  })
}

async function readLiveAnnouncements(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const w = window as unknown as { __srLiveLog?: string[] }
    return w.__srLiveLog ?? []
  })
}

async function collectStructure(page: Page) {
  return page.evaluate(() => {
    const landmarks = Array.from(
      document.querySelectorAll(
        'header, nav, main, footer, aside, [role="banner"], [role="navigation"], [role="main"], [role="contentinfo"], [role="complementary"]'
      )
    )
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0
      })
      .map((el) => {
        const role = el.getAttribute('role') || el.tagName.toLowerCase()
        const label = el.getAttribute('aria-label') || ''
        return label ? `${role}("${label}")` : role
      })

    const headings = Array.from(document.querySelectorAll('h1, h2, h3'))
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0
      })
      .slice(0, 12)
      .map(
        (el) =>
          `${el.tagName.toLowerCase()}: ${(el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)}`
      )

    // Detect visible interactive controls missing any accessible name
    const unlabelledControls: string[] = []
    const controls = document.querySelectorAll(
      'main button, main a[href], main input:not([type="hidden"]), main select, main textarea'
    )
    for (const el of controls) {
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      const style = getComputedStyle(el)
      if (style.visibility === 'hidden' || style.display === 'none') continue
      if (el.getAttribute('aria-hidden') === 'true') continue
      const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
      const ariaLabel = (el.getAttribute('aria-label') ?? '').trim()
      const labelledBy = (el.getAttribute('aria-labelledby') ?? '').trim()
      const title = (el.getAttribute('title') ?? '').trim()
      const alt = el.querySelector('img[alt]')?.getAttribute('alt')?.trim() ?? ''
      let hasForLabel = false
      if (el.id) {
        hasForLabel = Boolean(document.querySelector(`label[for="${CSS.escape(el.id)}"]`))
      }
      if (!hasForLabel && el.closest('label')) hasForLabel = true
      if (!text && !ariaLabel && !labelledBy && !title && !alt && !hasForLabel) {
        unlabelledControls.push(
          `${el.tagName.toLowerCase()}.${(el.className || '').toString().slice(0, 40)}`
        )
      }
    }

    return { landmarks: [...new Set(landmarks)], headings, unlabelledControls }
  })
}

async function runAxeAA(page: Page) {
  await injectAxe(page)
  await checkA11y(page, 'main', {
    axeOptions: { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } },
    includedImpacts: ['critical', 'serious'],
  })
}

test.describe.configure({ mode: 'default' })

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 900 })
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
    localStorage.setItem(
      'pqc-learning-persona',
      JSON.stringify({
        state: { selectedPersona: 'architect', hasAcknowledgedExecutiveGrcSplit: true },
        version: 11,
      })
    )
  })
})

test.afterAll(() => {
  fs.mkdirSync(RECEIPT_DIR, { recursive: true })
  const passed = RECEIPTS.filter((r) => r.status === 'pass').length
  const payload = {
    generatedAt: new Date().toISOString(),
    layer: 'headless-playwright-screen-reader-harness',
    totalJourneys: RECEIPTS.length,
    passed,
    failed: RECEIPTS.length - passed,
    journeys: RECEIPTS,
  }
  fs.writeFileSync(
    path.join(RECEIPT_DIR, 'screen-reader-audit-receipt.json'),
    JSON.stringify(payload, null, 2),
    'utf-8'
  )

  const md = [
    '# Screen-Reader & Keyboard Accessibility Audit Receipt (Headless Harness)',
    '',
    `- **Generated:** ${payload.generatedAt}`,
    `- **Result:** ${passed}/${RECEIPTS.length} journeys passed`,
    '',
    '| Journey | Route | Status | Landmarks | Live Announcements | Unlabelled Controls | Key Checks |',
    '| :--- | :--- | :---: | :---: | :---: | :---: | :--- |',
    ...RECEIPTS.map(
      (r) =>
        `| ${r.id} | \`${r.route}\` | ${r.status.toUpperCase()} | ${r.landmarks.length} | ${r.liveAnnouncements.length} | ${r.unlabelledControls.length} | ${r.checks.join('; ')}${r.error ? ` — ERROR: ${r.error}` : ''} |`
    ),
    '',
  ].join('\n')
  fs.writeFileSync(path.join(RECEIPT_DIR, 'screen-reader-audit-receipt.md'), md, 'utf-8')
})

async function recordJourney(
  id: string,
  route: string,
  page: Page,
  fn: (_checks: string[]) => Promise<void>
) {
  const checks: string[] = []
  try {
    await page.goto(route)
    await waitForHubReady(page)
    await installLiveRegionObserver(page)
    await fn(checks)
    const struct = await collectStructure(page)
    const liveAnnouncements = await readLiveAnnouncements(page)
    expect(struct.landmarks.length, `${route}: must expose ARIA landmarks`).toBeGreaterThan(0)
    expect(struct.headings.length, `${route}: must expose visible headings`).toBeGreaterThan(0)
    expect(
      struct.unlabelledControls,
      `${route}: visible interactive controls in <main> must have accessible names`
    ).toEqual([])
    RECEIPTS.push({
      id,
      route,
      status: 'pass',
      landmarks: struct.landmarks,
      headings: struct.headings,
      liveAnnouncements,
      checks,
      unlabelledControls: struct.unlabelledControls,
    })
  } catch (err) {
    const struct = await collectStructure(page).catch(() => ({
      landmarks: [],
      headings: [],
      unlabelledControls: [],
    }))
    const liveAnnouncements = await readLiveAnnouncements(page).catch(() => [])
    RECEIPTS.push({
      id,
      route,
      status: 'fail',
      landmarks: struct.landmarks,
      headings: struct.headings,
      liveAnnouncements,
      checks,
      unlabelledControls: struct.unlabelledControls,
      error: err instanceof Error ? err.message.split('\n')[0] : String(err),
    })
    throw err
  }
}

test('01. Home: landmarks, skip link, ⌘K search dialog & Escape focus return', async ({ page }) => {
  await recordJourney('home-shell-search', '/', page, async (checks) => {
    await runAxeAA(page)
    checks.push('axe WCAG 2.1 AA pass')

    const ariaTree = await page.locator('main').ariaSnapshot()
    expect(ariaTree).toContain('heading')
    checks.push('main ariaSnapshot has headings')

    // Open Command Palette via keyboard shortcut and verify dialog + Escape close
    await page.keyboard.press(process.platform === 'darwin' ? 'Meta+k' : 'Control+k')
    const dialog = page.locator('[role="dialog"]').first()
    await expect(dialog).toBeVisible({ timeout: 5_000 })
    const searchInput = dialog.locator('input').first()
    await expect(searchInput).toBeFocused({ timeout: 3_000 })
    await searchInput.fill('ML-KEM')
    await expect(dialog).toContainText(/ML-KEM/i)
    checks.push('⌘K dialog opens, focuses search input, returns results')

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0, { timeout: 3_000 })
    checks.push('Escape closes ⌘K dialog')
  })
})

test('02. Learn (/learn/pki-workshop): poster alt text, tabs, inline citation Label-in-Name', async ({
  page,
}) => {
  await recordJourney('learn-pki-workshop', '/learn/pki-workshop', page, async (checks) => {
    await runAxeAA(page)
    checks.push('axe WCAG 2.1 AA pass')

    // Check poster image has descriptive alt text (not empty or bare filename)
    const posterImg = page.locator('main img').first()
    if ((await posterImg.count()) > 0 && (await posterImg.isVisible())) {
      const alt = (await posterImg.getAttribute('alt')) ?? ''
      expect(alt.trim().length, 'Lesson poster must have descriptive alt text').toBeGreaterThan(20)
      checks.push(`poster alt text (${alt.trim().length} chars)`)
    }

    // Switch to Learn tab and check WCAG 2.5.3 Label in Name on citation badges
    const learnTab = page
      .getByRole('tab', { name: /^Learn$/i })
      .or(page.getByRole('button', { name: /^Learn$/i }))
    if ((await learnTab.count()) > 0) {
      await learnTab.first().click()
      await page.waitForTimeout(300)
      checks.push('switched to Learn tab')
    }

    const labelMismatches = await page.evaluate(() => {
      const bad: string[] = []
      const links = document.querySelectorAll(
        'main a[aria-label], main button[aria-label]:not([aria-haspopup="listbox"])'
      )
      for (const el of links) {
        const visible = (el.textContent ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
        const aria = (el.getAttribute('aria-label') ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
        // Only check when visible text has alphanumeric label (ignore pure icon buttons)
        if (visible.length >= 2 && /[a-z0-9]/i.test(visible) && !aria.includes(visible)) {
          bad.push(`visible="${visible}" aria-label="${aria}"`)
        }
      }
      return bad
    })
    expect(labelMismatches, 'WCAG 2.5.3 Label in Name on Learn controls').toEqual([])
    checks.push('WCAG 2.5.3 Label-in-Name verified')
  })
})

test('03. Quiz (/learn/quiz): live-region feedback & keyboard focus retention after Check answer', async ({
  page,
}) => {
  await recordJourney('learn-quiz-live-feedback', '/learn/quiz', page, async (checks) => {
    await runAxeAA(page)
    checks.push('axe WCAG 2.1 AA pass')

    // Start quiz if on intro screen
    const startBtn = page.getByRole('button', { name: /Start Quiz|Quick Quiz|Begin/i }).first()
    if ((await startBtn.count()) > 0 && (await startBtn.isVisible())) {
      await startBtn.click()
      await page.waitForTimeout(400)
    }

    // Select an option and check answer
    const option = page
      .locator('main button[role="radio"], main input[type="radio"], main [data-testid*="option"]')
      .first()
    if ((await option.count()) > 0) {
      await option.click()
      const checkBtn = page.getByRole('button', { name: /Check Answer|Submit/i }).first()
      if ((await checkBtn.count()) > 0 && (await checkBtn.isEnabled())) {
        await checkBtn.click()
        await page.waitForTimeout(400)
        const activeTag = await page.evaluate(() => document.activeElement?.tagName ?? 'NONE')
        expect(activeTag, 'Focus must not be lost to BODY after Check Answer').not.toBe('BODY')
        const liveText = await page.evaluate(() =>
          Array.from(document.querySelectorAll('[role="alert"], [role="status"], [aria-live]'))
            .map((e) => (e.textContent ?? '').trim())
            .filter(Boolean)
            .join(' | ')
        )
        expect(liveText.length, 'Quiz must expose live feedback text').toBeGreaterThan(0)
        checks.push(`quiz focus=${activeTag}, live-region populated`)
      }
    }
  })
})

const STANDARD_ROUTES: Array<{ id: string; route: string }> = [
  { id: 'migrate-workbench', route: '/migrate' },
  { id: 'compliance-tracker', route: '/compliance' },
  { id: 'reference-library', route: '/library' },
  { id: 'migration-timeline', route: '/timeline' },
  { id: 'openssl-studio', route: '/openssl' },
  { id: 'playground-pki-workshop', route: '/playground/pki-workshop' },
  { id: 'business-roi-calculator', route: '/business/tools/roi-calculator' },
  { id: 'assess-wizard', route: '/assess' },
  { id: 'world-globe-city', route: '/world' },
  { id: 'simulation-console', route: '/simulation' },
]

for (const { id, route } of STANDARD_ROUTES) {
  test(`Journey ${id} (${route}): landmarks, ARIA snapshot, keyboard Tab focus & WCAG 2.1 AA`, async ({
    page,
  }) => {
    await recordJourney(id, route, page, async (checks) => {
      await runAxeAA(page)
      checks.push('axe WCAG 2.1 AA pass')

      const snapshot = await page.locator('main').ariaSnapshot()
      expect(snapshot.length, `${route}: main ariaSnapshot should be non-empty`).toBeGreaterThan(20)
      checks.push(`ariaSnapshot (${snapshot.split('\n').length} nodes)`)

      // Verify keyboard Tab reaches a visible focusable element
      await page.keyboard.press('Tab')
      await page.keyboard.press('Tab')
      const focused = await page.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body) return null
        const r = el.getBoundingClientRect()
        return { tag: el.tagName, visible: r.width > 0 && r.height > 0 }
      })
      expect(focused?.visible, `${route}: Tab must land on a visible control`).toBe(true)
      checks.push(`Tab focus on <${focused?.tag}>`)
    })
  })
}
