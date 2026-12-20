// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import { openSection } from './fixtures/learnSection'

for (const width of [1280, 390]) {
  test(`the PQC introduction distinguishes signatures and key establishment at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
    })
    await page.goto('/learn/pqc-101?tab=learn')
    // The operation chooser is in the section on the algorithms.
    await openSection(page, 'PQC Algorithms')
    const lesson = page.getByRole('region', { name: 'Choose the cryptographic operation' })
    await expect(lesson).toBeVisible()
    const mlkem = lesson.getByRole('radio', { name: /ML-KEM/ })
    const mldsa = lesson.getByRole('radio', { name: /ML-DSA/ })
    const run = lesson.getByRole('button', { name: 'Run the sample operation' })
    const result = lesson.getByRole('status', { name: 'Operation result' })
    await expect(run).toBeDisabled()
    await mldsa.check()
    await run.click()
    await expect(result).toContainText('verified the signature on the sample bytes')
    await expect(result).toContainText('Choose a different operation.')
    await expect(result).toContainText('does not give the two services a shared encryption secret')

    await mlkem.check()
    await run.click()
    await expect(result).toContainText('obtained the same shared secret')
    await expect(result).toContainText('Fits this task.')

    await lesson.getByRole('button', { name: 'Authenticate an update' }).click()
    await expect(result).toBeEmpty()
    await mlkem.check()
    await run.click()
    await expect(result).toContainText('does not identify the publisher')
    await mldsa.check()
    await run.click()
    await expect(result).toContainText('Fits this task.')
  })

  test(`the PQC reading only marks sections the learner confirms at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width, height: 900 })
    await page.addInitScript(() => {
      localStorage.setItem(
        'pqc-disclaimer-storage',
        JSON.stringify({ state: { acknowledgedMajorVersion: 99 }, version: 0 })
      )
    })
    await page.goto('/learn/pqc-101?tab=learn')
    // A section's own heading reads "(read)" once ticked; on a wide screen the contents list
    // numbers the steps and says the same after the name. Below 860 px the contents are a
    // "Section" picker that names only the current section.
    const reading = page.locator('[data-learn-reader]')
    const wide = width >= 1280
    const step = (n: number, title: string) =>
      reading.getByRole('button', { name: new RegExp(`^${n}\\. ${title}$`) })
    const heading = (n: number, title: string, read: boolean) =>
      reading.getByRole('button', {
        name: new RegExp(`^Section 0${n} ${title}${read ? '\\(read\\)' : ''}( |$)`),
      })
    await openSection(page, 'Where to Start')
    await expect(heading(1, 'Quantum Threat', false)).toBeVisible()
    if (wide) await expect(step(1, 'Quantum Threat')).toBeVisible()
    await page.getByRole('checkbox', { name: 'Mark section as read: Where to Start' }).check()
    await expect(heading(7, 'Where to Start', true)).toBeVisible()
    if (wide) await expect(step(7, 'Where to Start\\s*\\(read\\)')).toBeVisible()
    await expect(heading(5, 'Global Migration Timeline', false)).toBeVisible()
    await page.reload()
    await expect(heading(7, 'Where to Start', true)).toBeVisible()
    if (wide) await expect(step(7, 'Where to Start\\s*\\(read\\)')).toBeVisible()
    await expect(heading(1, 'Quantum Threat', false)).toBeVisible()
    await expect(heading(5, 'Global Migration Timeline', false)).toBeVisible()
  })
}
