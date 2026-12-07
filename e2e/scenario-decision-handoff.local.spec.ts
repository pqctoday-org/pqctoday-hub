// SPDX-License-Identifier: AGPL-3.0-only
import { text } from 'node:stream/consumers'
import type { Page } from '@playwright/test'
import { test, expect } from './fixtures/blockAnalytics'
import { choosePicker } from './helpers/artifactDownload'
import { reveal } from './helpers/reveal'

interface Case {
  tool: string
  preview?: boolean
  changedRow?: string
  setUp(page: Page): Promise<void>
  revise(page: Page): Promise<void>
  before: string
  after: string
  decision: string
}

const cases: Case[] = [
  {
    tool: 'program-charter',
    async setUp(page) {
      await page.getByLabel('Sponsor name').fill('Fictional approval owner')
      await page.getByLabel('In scope', { exact: true }).fill('Sample gateway migration')
      await page.getByLabel('Success criteria').fill('Record ten expected hybrid negotiations.')
      await page.getByLabel('Reported approval date').fill('2026-07-01')
      await page.getByLabel('Approval reference').fill('Training decision 12')
    },
    revise: (page) => page.getByLabel('Success criteria').fill(''),
    before: 'Approval reference recorded',
    after: 'Draft. Record success criteria.',
    decision: 'Ask the sponsor to approve the measurable success criterion after it is restored.',
  },
  {
    tool: 'migration-verification',
    setUp: (page) =>
      page
        .getByRole('group', { name: 'Public web TLS (edge)', exact: true })
        .getByLabel('Evidence in dossier', { exact: true })
        .fill('Training trace for Gateway A'),
    revise: (page) =>
      page
        .getByRole('group', { name: 'Public web TLS (edge)', exact: true })
        .getByLabel('Evidence in dossier', { exact: true })
        .fill('Training trace for Gateway B'),
    before: 'Training trace for Gateway A',
    after: 'Training trace for Gateway B',
    decision:
      'Retain the scope distinction. Confirm the peer and configuration before closing Gateway B.',
  },
  {
    tool: 'stakeholder-comms',
    preview: true,
    setUp: (page) =>
      page.getByLabel('Initiative for the decision request').fill('the fictional gateway pilot'),
    revise: (page) => choosePicker(page, 'Recipient for the decision request', 'External partners'),
    before: 'Approve the funding and name the accountable sponsor',
    after: 'Confirm supported profiles, the test endpoint and a joint interoperability test date',
    decision:
      'Ask the partner engineering contact to agree the supported profile before the joint test.',
  },
  {
    tool: 'audit-checklist',
    preview: true,
    async setUp(page) {
      await page.getByRole('button', { name: '+ Add evidence row' }).click()
      await page
        .getByPlaceholder('Product / asset', { exact: true })
        .first()
        .fill('Sample signing appliance v1')
    },
    revise: (page) =>
      page
        .getByPlaceholder('Product / asset', { exact: true })
        .first()
        .fill('Sample signing appliance v2'),
    before: 'Sample signing appliance v1',
    after: 'Sample signing appliance v2',
    decision:
      'Check that the validation record covers the new appliance firmware, configuration and mode.',
  },
  {
    tool: 'compliance-checklist',
    preview: true,
    async setUp(page) {
      await page.getByRole('button', { name: 'Load sample frameworks' }).click()
      const owner = page.getByLabel('Compliance owner', { exact: true }).first()
      await reveal(page, owner)
      await owner.fill('Training owner for archive services')
    },
    async revise(page) {
      const owner = page.getByLabel('Compliance owner', { exact: true }).first()
      await reveal(page, owner)
      await owner.fill('Training owner for gateway services')
    },
    before: 'Training owner for archive services',
    after: 'Training owner for gateway services',
    decision: 'The new owner should document applicability to the gateway service before sign-off.',
  },
  {
    tool: 'infra-modernization-planner',
    async setUp(page) {
      // The planner opens one group at a time; the two dates are in the HSM and KMS group.
      await reveal(page, page.getByLabel('Planned HSM readiness date'))
      await page.getByLabel('Planned HSM readiness date').fill('2027-11-01')
      await page.getByLabel('Planned PKI cutover date').fill('2027-11-05')
    },
    async revise(page) {
      await reveal(page, page.getByLabel('Planned HSM readiness date'))
      await page.getByLabel('Planned HSM readiness date').fill('2027-11-06')
    },
    before: 'readiness date precedes the PKI cutover',
    after: 'Schedule conflict. The PKI cutover precedes its HSM readiness date.',
    decision: 'Pause the PKI cutover until the HSM owner confirms readiness for a new date.',
  },
  {
    tool: 'management-tools-audit',
    async setUp(page) {
      const scanner = page.getByRole('group', { name: 'Crypto Scanners', exact: true })
      await scanner.getByRole('button', { name: 'Automated' }).click()
      await scanner.getByRole('button', { name: 'Enter inventory counts' }).click()
      await scanner.getByLabel('Systems in scope', { exact: true }).fill('64')
      await scanner.getByLabel('Observed covered systems', { exact: true }).fill('32')
    },
    revise: (page) => page.getByLabel('Observed covered systems', { exact: true }).fill('31'),
    before: '50% | 32 of 64 systems',
    after: '48.44% | 31 of 64 systems',
    decision:
      'Leave the gap open and ask the scanner owner to reconcile the missing inventory observation.',
  },
  {
    tool: 'kpi-tracker',
    async setUp(page) {
      const row = page.getByTestId('kpi-dim-systems-inventoried')
      await row.getByText('Sample measure notes', { exact: true }).click()
      await row.getByLabel('Systems Inventoried Numerator').fill('12')
      await row.getByLabel('Systems Inventoried Denominator').fill('20')
    },
    revise: (page) => page.getByLabel('Systems Inventoried Denominator').fill('24'),
    before: '12 of 20 systems inventoried (60%)',
    after: '12 of 24 systems inventoried (50%)',
    decision:
      'Report a scope expansion. Review the evidence for the four new systems before changing the numerator.',
  },
  {
    tool: 'crypto-vulnerability-watch',
    async setUp(page) {
      await page.getByRole('button', { name: 'Load sample', exact: true }).click()
      await expect(
        page.getByRole('heading', { name: 'Vulnerability snapshot results' })
      ).toBeVisible()
    },
    revise: (page) => page.getByRole('button', { name: 'High', exact: true }).click(),
    before: 'Selected severities: CRITICAL, HIGH, MEDIUM, LOW',
    after: 'Selected severities: CRITICAL, MEDIUM, LOW',
    decision:
      'Verify the deployed version with its vendor advisory before assigning a remediation action.',
  },
  {
    tool: 'cloud-responsibility-matrix',
    preview: true,
    async setUp(page) {
      // The planner shows one step at a time: the service models and the asset classes are on different steps.
      const faas = page
        .getByRole('group', { name: 'Service-model mix', exact: true })
        .getByRole('checkbox', { name: /FaaS/ })
      await reveal(page, faas)
      await faas.check()
      const payloads = page
        .getByRole('group', { name: 'Asset classes in scope' })
        .getByRole('checkbox', { name: /FaaS function payloads/ })
      await reveal(page, payloads)
      await payloads.check()
    },
    async revise(page) {
      const faas = page
        .getByRole('group', { name: 'Service-model mix', exact: true })
        .getByRole('checkbox', { name: /FaaS/ })
      await reveal(page, faas)
      await faas.uncheck()
    },
    before: '| FaaS function payloads | FaaS |',
    // With FaaS unchecked no service model is left, and the planner's blank state says so.
    after: '(No matrix cells - pick at least one asset class and one service model in Steps 1-2.)',
    decision:
      'The exercise now excludes FaaS. Record who owns FaaS review if those workloads return to scope.',
  },
  {
    tool: 'raci-builder',
    changedRow: '| Crypto Inventory |',
    setUp: async () => {},
    revise: (page) =>
      page.getByRole('button', { name: /Crypto Inventory — CTO:/ }).click({ clickCount: 2 }),
    before: 'One accountable role (CISO)',
    after: 'Conflicting accountable roles (CISO, CTO)',
    decision:
      'The governance lead should confirm who is accountable for the inventory before assigning the second role.',
  },
  {
    tool: 'mti-negotiator',
    preview: true,
    async setUp(page) {
      await page
        .getByRole('checkbox', { name: 'Client supports X25519MLKEM768', exact: true })
        .check()
      await page
        .getByRole('checkbox', { name: 'Server supports X25519MLKEM768', exact: true })
        .check()
    },
    async revise(page) {
      await page
        .getByRole('checkbox', { name: 'Server supports X25519MLKEM768', exact: true })
        .uncheck()
      await page
        .getByRole('checkbox', { name: 'Server supports SecP256r1MLKEM768', exact: true })
        .check()
    },
    before: 'Common groups allowed by policy: X25519MLKEM768',
    after: 'No mutually supported group meets the worksheet policy.',
    decision:
      'Have the protocol engineer confirm the exact server group in a staging handshake before approving rollout.',
  },
  {
    tool: 'hybrid-transition-planner',
    preview: true,
    async setUp(page) {
      await choosePicker(page, 'Sample TLS peer capability', 'Supports selected hybrid group')
    },
    async revise(page) {
      await choosePicker(page, 'Sample TLS peer capability', 'Classical group only')
    },
    before: 'Shared hybrid group is eligible for the modeled exchange.',
    after: 'Connection blocked by the sample policy.',
    decision:
      'Keep the high-sensitivity path closed until both tested peers offer the selected hybrid group.',
  },
  {
    tool: 'accelerated-execution-profile',
    async setUp(page) {
      await page.getByRole('spinbutton', { name: 'Target from activation (days)' }).fill('90')
      await page.getByRole('spinbutton', { name: 'Prerequisite and checks (days)' }).fill('40')
      await page.getByRole('spinbutton', { name: 'Rollout after prerequisite (days)' }).fill('30')
    },
    revise: (page) =>
      page.getByRole('spinbutton', { name: 'Target from activation (days)' }).fill('60'),
    before: 'day 70, with 20 days of margin',
    after: 'day 70, 10 days after the target',
    decision:
      'The programme sponsor should accept a later date or fund a shorter prerequisite after validating workload capacity.',
  },
]

for (const c of cases) {
  for (const width of [1280, 390]) {
    test(`${c.tool} exports the exact scenario pair and decision at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 })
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
      await page.goto(`/business/tools/${c.tool}`)
      await c.setUp(page)
      const preview = page.getByRole('radio', { name: 'Preview', exact: true })
      if (c.preview) await preview.click()
      const panel = page
        .locator('[data-fixed-line="expander"]')
        .filter({ has: page.getByRole('button', { name: 'Compare scenario outputs' }) })
        .last()
      const summary = panel.getByRole('button', { name: 'Compare scenario outputs' }).first()
      const ensureOpen = async () => {
        if ((await summary.getAttribute('aria-expanded')) !== 'true') await summary.click()
      }
      const note = panel.getByRole('textbox', { name: 'Decision and next evidence' })
      const exportComparison = panel.getByRole('button', { name: 'Download scenario comparison' })
      await ensureOpen()
      await expect(exportComparison).toHaveCount(0)
      await panel.getByRole('button', { name: 'Keep this baseline' }).click()
      await expect(panel.getByRole('status')).toHaveText(
        'The current report matches your baseline.'
      )

      if (c.preview) await page.getByRole('radio', { name: 'Edit', exact: true }).click()
      await c.revise(page)
      if (c.preview) await preview.click()
      await ensureOpen()
      await expect(panel.getByRole('status')).toContainText('The report changed')
      await note.fill(c.decision)
      if (c.preview) {
        await page.getByRole('radio', { name: 'Edit', exact: true }).click()
        await preview.click()
        await ensureOpen()
        await expect(note).toHaveValue(c.decision)
      }
      const pending = page.waitForEvent('download')
      await exportComparison.click()
      const file = await pending
      expect(file.suggestedFilename()).toBe(`${c.tool}-comparison.md`)
      const markdown = await text(await file.createReadStream())
      expect(markdown).toContain(c.decision)
      const [before, after] = markdown.split('## Baseline report\n')[1].split('## Current report\n')
      const changedRow = c.changedRow
      const beforeScope = changedRow
        ? before.split('\n').find((line) => line.includes(changedRow))
        : before
      const afterScope = changedRow
        ? after.split('\n').find((line) => line.includes(changedRow))
        : after
      expect(beforeScope).toContain(c.before)
      expect(afterScope).toContain(c.after)
      expect(afterScope).not.toContain(c.before)

      await page.reload()
      const saved = page
        .locator('[data-fixed-line="expander"]')
        .filter({ has: page.getByRole('button', { name: 'Saved scenario comparisons' }) })
      await saved.getByRole('button', { name: 'Saved scenario comparisons' }).click()
      await expect(saved.getByText(c.decision, { exact: true })).toBeVisible()
      const [savedFile] = await Promise.all([
        page.waitForEvent('download'),
        saved.getByRole('button', { name: 'Download saved comparison', exact: true }).click(),
      ])
      expect(await text(await savedFile.createReadStream())).toBe(markdown)
      await saved.getByRole('button', { name: 'Clear saved comparison', exact: true }).click()
      await page.reload()
      await expect(saved).toHaveCount(0)
    })
  }
}
