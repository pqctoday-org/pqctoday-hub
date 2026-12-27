// SPDX-License-Identifier: AGPL-3.0-only
import { test, expect } from './fixtures/blockAnalytics'
import { WIDE, ask, openDrawer, seedHub } from './fixtures/assistantDrawer'

/**
 * Two things about what the Assistant loads and lists: a question that asks for a list of products gets the list from the
 * Migrate catalogue, and the PQC City and World Globe records are fetched only when a question can be about them.
 */
test.describe('Assistant: product lists and the on-demand World records', () => {
  test.use({ viewport: WIDE })

  test.beforeEach(async ({ page }) => {
    await seedHub(page)
    await page.goto('/learn')
  })

  test('which libraries support PQC is answered with a list from the Migrate catalogue', async ({
    page,
  }) => {
    const drawer = await openDrawer(page)
    const answer = await ask(page, drawer, 'Which cryptographic libraries support PQC?')
    const direct = answer.getByRole('group', { name: 'Direct answer' })
    await expect(direct).toContainText('are recorded with post-quantum support')
    await expect(answer.getByTestId('assistant-comparison').first()).toBeVisible()
    await expect(answer.getByRole('columnheader', { name: 'Product' }).first()).toBeVisible()
  })

  test('choosing a library is not answered with the list', async ({ page }) => {
    const drawer = await openDrawer(page)
    const answer = await ask(page, drawer, 'Which library should I choose?')
    await expect(answer.getByRole('tabpanel')).toBeVisible()
    await expect(answer.getByText(/recorded with post-quantum support/)).toHaveCount(0)
  })

  test('the City and Globe records load for a Globe question, and not before', async ({ page }) => {
    const world: string[] = []
    page.on('request', (r) => {
      if (/worldCityData-|worldSourcesData-/.test(r.url())) world.push(r.url())
    })
    const drawer = await openDrawer(page)
    const first = await ask(page, drawer, 'When is the CNSA 2.0 deadline?')
    await expect(first.getByRole('group', { name: 'Direct answer' })).toContainText('2031')
    expect(world, 'no World records for a question about something else').toEqual([])
    const second = await ask(page, drawer, 'What is World Globe site WS-0001?')
    await expect(second.getByRole('group', { name: 'Direct answer' })).toContainText('WS-0001')
    expect(world.length, 'the World records load for a Globe question').toBeGreaterThan(0)
  })
})
