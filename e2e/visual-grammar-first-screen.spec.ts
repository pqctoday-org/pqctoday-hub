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
  { name: 'AI in Cybersecurity', path: '/ai', persona: 'architect' },
  { name: 'Quantum Computing & Cryptography', path: '/quantum', persona: 'architect' },
  { name: 'Compliance', path: '/compliance', persona: 'architect' },
  { name: 'Algorithms', path: '/algorithms', persona: 'architect' },
  { name: 'Playground', path: '/playground', persona: 'architect' },
  {
    name: 'Playground: Hybrid KEM + ECDH',
    path: '/playground/hybrid-encrypt',
    persona: 'developer',
  },
  { name: 'Playground: TLS Simulator', path: '/playground/tls-simulator', persona: 'developer' },
  { name: 'Playground: PKCS#11 HSM', path: '/playground/hsm', persona: 'ops' },
  { name: 'Playground: PKI Workshop', path: '/playground/pki-workshop', persona: 'architect' },
  { name: 'Playground: SLH-DSA', path: '/playground/slh-dsa', persona: 'researcher' },
  { name: 'OpenSSL Studio', path: '/openssl', persona: 'developer' },
  { name: 'Business Tools', path: '/business/tools', persona: 'architect' },
  {
    name: 'Business Tool: ROI Calculator',
    path: '/business/tools/roi-calculator',
    persona: 'executive',
  },
  { name: 'Business Tool: Board Pitch', path: '/business/tools/board-pitch', persona: 'executive' },
  { name: 'Business Tool: RACI Builder', path: '/business/tools/raci-builder', persona: 'grc' },
  {
    name: 'Business Tool: Vendor Scorecard',
    path: '/business/tools/vendor-scorecard',
    persona: 'grc',
  },
  { name: 'Assess', path: '/assess', persona: 'architect' },
  { name: 'Learn: PQC 101', path: '/learn/pqc-101', persona: 'architect' },
  { name: 'Threats', path: '/threats', persona: 'architect' },
  { name: 'Timeline', path: '/timeline', persona: 'architect' },
  { name: 'Migrate', path: '/migrate', persona: 'architect' },
  { name: 'Patents', path: '/patents', persona: 'architect' },
  { name: 'Community', path: '/leaders', persona: 'architect' },
  { name: 'Report', path: '/report', persona: 'architect' },
  { name: 'Command Center', path: '/business', persona: 'architect' },
  { name: 'Explore', path: '/explore', persona: 'curious' },
  { name: 'Changelog', path: '/changelog', persona: 'architect' },
  { name: 'Revisions', path: '/revisions', persona: 'researcher' },
  { name: 'About', path: '/about', persona: 'architect' },
  { name: 'FAQ', path: '/faq', persona: 'architect' },
  { name: 'Terms', path: '/terms', persona: 'architect' },
  { name: 'Editorial Independence', path: '/editorial-independence', persona: 'architect' },
  { name: 'Sponsor', path: '/sponsor', persona: 'executive' },
  { name: 'Learn: TLS Basics', path: '/learn/tls-basics', persona: 'developer' },
  { name: 'Learn: HSM & PQC Operations', path: '/learn/hsm-pqc', persona: 'ops' },
  { name: 'Learn: Compliance Strategy', path: '/learn/compliance-strategy', persona: 'grc' },
  { name: 'Learn: Payments PQC', path: '/learn/emv-payment-pqc', persona: 'architect' },
  { name: 'Learn: CBOM', path: '/learn/cbom', persona: 'architect' },
  { name: 'Role board: Executive', path: '/', persona: 'executive' },
  { name: 'Role board: GRC', path: '/', persona: 'grc' },
  { name: 'Role board: Developer', path: '/', persona: 'developer' },
  { name: 'Role board: Architect', path: '/', persona: 'architect' },
  { name: 'Role board: Researcher', path: '/', persona: 'researcher' },
  { name: 'Role board: Cert Engineer', path: '/', persona: 'cert-engineer' },
  { name: 'Role board: IT Ops', path: '/', persona: 'ops' },
  { name: 'Role board: Curious', path: '/', persona: 'curious' },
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

      await expect(decision).toBeVisible({ timeout: 25000 })
      await expect(takeaway).toBeVisible({ timeout: 25000 })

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
