// SPDX-License-Identifier: AGPL-3.0-only
/**
 * R-Header & Q12 automated first-screen check:
 * Every migrated page must display its decision line (`data-page-part="decision"`) and takeaway
 * (`data-page-part="takeaway"`) inside the initial viewport with zero clicks or scrolling.
 * Exempt pages (R-Exempt: Simulation, Navigate, printable board brief) are excluded by name.
 */
import { test, expect } from '@playwright/test'
import { seedHub } from './fixtures/assistantDrawer'

const MIGRATED_ROUTES: Array<{ name: string; path: string; persona: string | null }> = [
  { name: 'Home (role picker)', path: '/', persona: null },
  { name: 'Learn', path: '/learn', persona: 'architect' },
  { name: 'Library', path: '/library', persona: 'architect' },
  { name: 'Compliance', path: '/compliance', persona: 'architect' },
  { name: 'Algorithms', path: '/algorithms', persona: 'architect' },
  { name: 'Playground', path: '/playground', persona: 'architect' },
  {
    name: 'Playground: Hybrid KEM + ECDH',
    path: '/playground/hybrid-encrypt',
    persona: 'developer',
  },
  { name: 'Business Tools', path: '/business/tools', persona: 'architect' },
  { name: 'Assess', path: '/assess', persona: 'architect' },
  { name: 'Learn: PQC 101', path: '/learn/pqc-101', persona: 'architect' },
  { name: 'Role board: Executive', path: '/', persona: 'executive' },
  { name: 'Role board: GRC', path: '/', persona: 'grc' },
  { name: 'Role board: Developer', path: '/', persona: 'developer' },
  { name: 'Role board: Architect', path: '/', persona: 'architect' },
]

test.describe('Visual grammar first-screen check (R-Header / Q12)', () => {
  for (const route of MIGRATED_ROUTES) {
    test(`${route.name} shows decision and takeaway above the fold with no click`, async ({
      page,
    }) => {
      await seedHub(page, { persona: route.persona, theme: 'light' })
      await page.goto(route.path, { waitUntil: 'domcontentloaded' })

      const decision = page.locator('[data-page-part="decision"]').first()
      const takeaway = page.locator('[data-page-part="takeaway"]').first()

      await expect(decision).toBeVisible({ timeout: 15000 })
      await expect(takeaway).toBeVisible({ timeout: 15000 })

      const vh = page.viewportSize()?.height ?? 900
      const dBox = await decision.boundingBox()
      const tBox = await takeaway.boundingBox()
      expect(dBox, `${route.name} decision box`).not.toBeNull()
      expect(tBox, `${route.name} takeaway box`).not.toBeNull()
      expect(dBox!.y + dBox!.height).toBeLessThanOrEqual(vh)
      expect(tBox!.y + tBox!.height).toBeLessThanOrEqual(vh)
    })
  }
})
