// SPDX-License-Identifier: AGPL-3.0-only
import { createHash } from 'node:crypto'
import { test, expect } from './fixtures/blockAnalytics'
import { PYTHON_WORKBENCH_PATH } from '../src/data/pythonWorkbench'

for (const width of [1280, 390]) {
  test(`Python API lesson states its browser TLS limit at ${width}px`, async ({ page }) => {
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
    await page.goto('/learn/crypto-dev-apis?section=languages')
    const scope = page.getByText(/Browser limit: this Python workbench runs crypto examples/)
    await expect(scope).toBeVisible()
    await expect(scope).toContainText('cannot open TLS sockets or validate certificates')
    await expect(scope.getByRole('link', { name: 'Pyodide’s documented limits' })).toHaveAttribute(
      'href',
      'https://pyodide.org/en/314.0.8/usage/wasm-constraints.html'
    )
  })

  test(`search for Python at ${width}px and run editable code in the actual browser workbench`, async ({
    page,
  }) => {
    test.setTimeout(100_000)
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
    await page.goto('/faq')
    await expect(
      page.getByRole('heading', { level: 1, name: /frequently asked questions/i })
    ).toBeVisible()
    if (width === 390) await page.keyboard.press('Meta+k')
    else
      await page
        .getByRole('button', { name: /Search \(⌘K\)/ })
        .first()
        .click()
    const dialog = page.getByRole('dialog', { name: 'Search PQC Today' })
    await dialog.getByRole('combobox', { name: 'Search' }).fill('Python Workbench')
    const result = dialog.getByRole('option', { name: /^Python Workbench\b/i })
    await expect(result).toBeVisible({ timeout: 55_000 })
    await result.click()
    await expect(page).toHaveURL((url) => url.pathname + url.search === PYTHON_WORKBENCH_PATH)

    const editor = page.locator('.monaco-editor')
    await expect(editor).toBeVisible({ timeout: 25_000 })
    const unlock = page.getByRole('button', { name: 'Edit as custom script' })
    if (await unlock.isVisible()) await unlock.click()
    const run = page.getByRole('button', { name: /^Run$/ })
    async function replaceCode(source: string) {
      // Select the whole buffer, then paste the source over it as one edit.
      // Control+A selects the whole buffer in Monaco on Linux and on macOS alike;
      // Cmd+A does not in the macOS headless browser, and Ctrl+Shift+End and
      // Cmd+Shift+End differ (on macOS the latter left generated pipeline code behind).
      // Typing key by key is not reliable either: every key re-renders the editor's
      // controlled value, so keys were dropped on a slow runner (a nightly run executed
      // "imshlib" instead of "import hashlib"), and the editor closes brackets and quotes
      // as they are typed.
      const input = page.getByRole('textbox', { name: 'Editor content' })
      await input.focus()
      await input.press('Control+a')
      await input.evaluate((el, text) => {
        const data = new DataTransfer()
        data.setData('text/plain', text)
        el.dispatchEvent(
          new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })
        )
      }, source)
      // Check that the editor holds exactly the source before anything runs it, so a bad
      // entry fails here and not as a missing result 40 seconds later.
      // (Each editor line is its own element, so the text reads back without newlines.)
      await expect(page.locator('.monaco-editor .view-lines')).toHaveText(
        source.split('\n').filter(Boolean).join('')
      )
    }

    await replaceCode('raise ValueError("training input was rejected")\n')
    await run.click()
    await expect(page.getByText(/ValueError: training input was rejected/).first()).toBeVisible({
      timeout: 40_000,
    })

    // Reset the run session after the intentional exception; this case checks
    // error reporting and successful execution in independent clean sessions.
    await page.reload()
    await expect(editor).toBeVisible({ timeout: 25_000 })
    if (await unlock.isVisible()) await unlock.click()

    await replaceCode('import hashlib\nprint(hashlib.sha256(b"grade A exercise").hexdigest())\n')
    await run.click()
    const expected = createHash('sha256').update('grade A exercise').digest('hex')
    // The Python output is a live <pre> inside the recorded-attempt region. Assert on it
    // directly: the generic "Scrollable content" region only exists when the output
    // happens to overflow its box, which a one-line hash does not.
    await expect(
      page
        .getByRole('region', { name: 'Recorded sample attempt' })
        .locator('pre[aria-live="polite"]')
    ).toContainText(expected, { timeout: 40_000 })
  })
}
