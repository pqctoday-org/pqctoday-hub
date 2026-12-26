// SPDX-License-Identifier: AGPL-3.0-only
import { expect, test } from './fixtures/blockAnalytics'
import {
  ask,
  answerOf,
  openDrawer,
  seedHub,
  trackForeignRequests,
} from './fixtures/assistantDrawer'

/**
 * The Assistant answers from the Hub's own records, on the device. With every request to another
 * host refused, a supported question still gets its answer with the Hub's own sources and links, a
 * follow-up gets its own answer, and a question the records do not cover says so in plain words
 * instead of inventing one. No language model and no model provider are involved at any step.
 */
test.describe('Assistant answers from the Hub records, with no network beyond the Hub', () => {
  test.setTimeout(60_000)

  test('answers a supported question with a source and a link, and is honest about one it cannot answer', async ({
    page,
    baseURL,
  }) => {
    const origin = new URL(baseURL!).origin
    // Anything that is not the Hub itself is refused: an answer that arrives anyway came from the Hub.
    await page.context().route(
      (url) => url.origin !== origin && url.protocol.startsWith('http'),
      (route) => route.abort()
    )
    const foreign = trackForeignRequests(page, baseURL!)
    await seedHub(page)
    await page.goto('/timeline')
    const drawer = await openDrawer(page)

    const supported = await ask(page, drawer, 'What is ML-KEM?')
    // the glossary defines it, so the source line names where the answer is from ("Closest:" is only for an answer with no direct one)
    await expect(supported.getByText(/^From: Glossary term: ML-KEM/)).toBeVisible()
    // The resource shown names its kind and its place in the Hub, and links to a Hub page.
    const shown = supported.getByRole('tabpanel')
    await expect(shown).toBeVisible()
    await expect(shown.locator('[data-citation-tag]')).toHaveAttribute(
      'data-citation-tag',
      /^(LM-|GL:|LIB:|ALG:|TOOL:|PAGE:|CMP:)/
    )
    await expect(
      supported
        .getByRole('button', {
          name: /^(Read here|Go to module|Go to page|Try it here|Go to section):/,
        })
        .first()
    ).toBeVisible()

    // A follow-up gets its own answer, and the first keeps its own resources.
    const followUp = await ask(page, drawer, 'What is ML-DSA?')
    await expect(followUp).not.toHaveText(await supported.innerText())
    // The first answer folds to one line and keeps its resources: opening it shows them again.
    const earlier = answerOf(drawer, 'What is ML-KEM?')
    await earlier.getByRole('button', { name: /^Earlier answer/ }).click()
    await expect(earlier.getByRole('tabpanel')).toBeVisible()

    // Words the records do not know get a plain notice that the Hub does not hold an answer: no claim, and no loosely
    // matched resources in place of one.
    const unknown = await ask(page, drawer, 'zxqvjwkpfrx zjqblwmvrqp zkvfhtjg')
    await expect(
      unknown.getByText('The Hub does not hold an answer to this question.', { exact: true })
    ).toBeVisible()
    await expect(unknown.getByRole('group', { name: 'Direct answer' })).toHaveCount(0)
    await expect(unknown.getByRole('tabpanel')).toHaveCount(0)
    await expect(
      unknown.getByRole('button', { name: /^(Read here|Go to \w+|Try it here):/ })
    ).toHaveCount(0)

    expect(foreign, 'no request left the Hub').toEqual([])
    // The page offers no way to reach the old test hooks of the model chat.
    expect(
      await page.evaluate(() =>
        ['__e2e_chat_send', '__e2e_chat_store'].filter((key) => Reflect.has(window, key))
      )
    ).toEqual([])
  })
})
