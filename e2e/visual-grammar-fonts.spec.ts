// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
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

test('visual grammar draws expected computed px sizes on desktop and phone', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Explicitly tests desktop and phone viewports')

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/threats')
  await expect(page.getByText(/Initializing application/i)).toHaveCount(0, { timeout: 30_000 })
  await expect(page.locator('#main-content h1').first()).toBeVisible({ timeout: 20_000 })

  const desktop = await page.evaluate(() => {
    const htmlSize = parseFloat(getComputedStyle(document.documentElement).fontSize)
    const bodyStyle = getComputedStyle(document.body)
    const measure = (className: string) => {
      const el = document.createElement('span')
      el.className = className
      el.textContent = 'Sample'
      document.body.appendChild(el)
      const size = parseFloat(getComputedStyle(el).fontSize)
      el.remove()
      return size
    }
    return {
      htmlSize,
      bodySize: parseFloat(bodyStyle.fontSize),
      bodyFont: bodyStyle.fontFamily,
      typeBody: measure('type-body'),
      typeSmall: measure('type-small'),
      typeField: measure('type-field'),
      typeHero: measure('type-hero'),
      textXs: measure('text-xs'),
      textSm: measure('text-sm'),
      pageTitle: measure('page-title'),
    }
  })

  expect(desktop.htmlSize).toBeCloseTo(14, 1)
  expect(desktop.bodySize).toBeCloseTo(14, 1)
  expect(desktop.bodyFont.toLowerCase()).toContain('inter')
  expect(desktop.typeBody).toBeCloseTo(14, 1)
  expect(desktop.typeSmall).toBeCloseTo(12, 1)
  expect(desktop.typeField).toBeCloseTo(14, 1)
  expect(desktop.typeHero).toBeCloseTo(28, 1)
  expect(desktop.textXs).toBeCloseTo(12, 1)
  expect(desktop.textSm).toBeCloseTo(14, 1)
  expect(desktop.pageTitle).toBeCloseTo(26, 1)

  // Check visible prose on Threats meets the 12px floor (excluding intentional 11px eyebrow/chip chrome).
  const underFloorDesktop = await page.evaluate(() => {
    const bad: Array<{ tag: string; size: number; text: string }> = []
    const root = document.querySelector('#main-content')
    if (!root) return bad
    for (const el of root.querySelectorAll('p, li, td, th, a, button, input, label')) {
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      const cls = typeof el.className === 'string' ? el.className : ''
      if (/\b(type-eyebrow|type-chip|sr-only)\b/.test(cls)) continue
      const text = (el.textContent ?? '').trim()
      if (!text) continue
      const size = parseFloat(getComputedStyle(el).fontSize)
      if (size < 11.9) {
        bad.push({ tag: el.tagName, size: Number(size.toFixed(2)), text: text.slice(0, 40) })
      }
    }
    return bad
  })
  expect(underFloorDesktop).toEqual([])

  // Phone viewport: form fields must draw at >= 16px to prevent iOS Safari auto-zoom.
  await page.setViewportSize({ width: 390, height: 844 })
  const phone = await page.evaluate(() => {
    const measure = (className: string) => {
      const el = document.createElement('span')
      el.className = className
      el.textContent = 'Sample'
      document.body.appendChild(el)
      const size = parseFloat(getComputedStyle(el).fontSize)
      el.remove()
      return size
    }
    return {
      typeField: measure('type-field'),
      typeSmall: measure('type-small'),
      pageTitle: measure('page-title'),
    }
  })

  expect(phone.typeField).toBeCloseTo(16, 1)
  expect(phone.typeSmall).toBeCloseTo(12, 1)
  expect(phone.pageTitle).toBeCloseTo(20, 1)
})
