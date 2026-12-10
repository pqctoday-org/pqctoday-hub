// SPDX-License-Identifier: AGPL-3.0-only
/** The AI and Quantum references: the address names the open document, and the Library leads there. */
import { test, expect } from './fixtures/blockAnalytics'
import { seedHub } from './fixtures/assistantDrawer'

test.use({ serviceWorkers: 'block' })

test.beforeEach(({ page }) => seedHub(page))

for (const [path, prefix] of [
  ['/ai', 'AI:'],
  ['/quantum', 'QT:'],
] as const) {
  test(`${path}: opening sets ?id, Copy link copies it, closing clears it`, async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto(path)
    const idOf = () => new URL(page.url()).searchParams.get('id')
    expect(idOf()).toBeNull()

    await page
      .getByRole('button', { name: /^Open / })
      .first()
      .click()
    await expect.poll(idOf).toContain(prefix)
    const opened = idOf()!
    await page.getByRole('button', { name: /Copy link/ }).click()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      `${new URL(page.url()).origin}${path}?id=${encodeURIComponent(opened)}`
    )

    await page
      .getByRole('button', { name: /^Close/ })
      .first()
      .click()
    await expect.poll(idOf).toBeNull()

    // The copied address opens the same document.
    await page.goto(`${path}?id=${encodeURIComponent(opened)}`)
    await expect(page.getByRole('button', { name: /Copy link/ })).toBeVisible()
    await page.getByRole('button', { name: /Ask Assistant/ }).click()
    await expect(page.getByRole('textbox', { name: 'Your question' })).toBeVisible()
  })
}

test('/library: a moved document opens on its own page', async ({ page }) => {
  await page.goto('/library?ref=ETSI-GS-QKD-002')
  await expect(page).toHaveURL(/\/quantum\?id=QT%3AETSI-GS-QKD-002/)
  await expect(page.getByRole('button', { name: /Copy link/ })).toBeVisible()
  await expect(page.getByText(/Something went wrong|No library document matches/)).toHaveCount(0)
})

test.describe('touch screen on the desktop rail', () => {
  test.use({ viewport: { width: 1180, height: 820 }, hasTouch: true })

  test('the first tap on Library opens its menu; Quantum is one tap further', async ({ page }) => {
    await page.goto('/learn')
    await page.getByRole('link', { name: 'Library view' }).tap()
    await expect(page).toHaveURL(/\/learn/)
    await page.getByRole('link', { name: 'Quantum library' }).tap()
    await expect(page).toHaveURL(/\/quantum/)
  })
})
