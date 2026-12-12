import fs from 'node:fs'
import path from 'node:path'
import { chromium, type FullConfig } from '@playwright/test'

function newestMtimeInDir(dir: string, skipSubdir?: string): { mtimeMs: number; file: string } {
  let newest = { mtimeMs: 0, file: '' }
  if (!fs.existsSync(dir)) return newest

  const stack = [dir]
  while (stack.length > 0) {
    const current = stack.pop()!
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === '.git') continue
        if (skipSubdir && full === skipSubdir) continue
        stack.push(full)
      } else if (entry.isFile()) {
        const { mtimeMs } = fs.statSync(full)
        if (mtimeMs > newest.mtimeMs) {
          newest = { mtimeMs, file: full }
        }
      }
    }
  }
  return newest
}

/**
 * Checks whether `dist/` is missing or older than `public/data/*` or `src/`.
 * Returns a human-readable error message when stale, or `null` when fresh.
 */
export function findStaleBuildReason(repoRoot: string): string | null {
  const distIndex = path.join(repoRoot, 'dist', 'index.html')
  if (!fs.existsSync(distIndex)) {
    return 'dist/index.html is missing — rebuild or set E2E_SERVER=dev'
  }
  const distMtime = fs.statSync(distIndex).mtimeMs
  const roots = [
    { dir: path.join(repoRoot, 'public', 'data') },
    { dir: path.join(repoRoot, 'src'), skip: path.join(repoRoot, 'src', 'data', 'archive') },
  ]
  for (const { dir, skip } of roots) {
    const newest = newestMtimeInDir(dir, skip)
    if (newest.mtimeMs > distMtime) {
      const rel = path.relative(repoRoot, newest.file)
      return `dist/ is older than ${rel} — rebuild or set E2E_SERVER=dev`
    }
  }
  return null
}

/**
 * Warm Vite's dependency optimizer before the e2e run.
 *
 * The Playground routes (e.g. /playground/cacp) lazy-load the WASM engine shims
 * (kmip / softhsmrustv3). On a cold dev server — or the first run after the WASM
 * bundles change — Vite discovers those deps late and re-optimizes, serving a
 * transient `504 (Outdated Optimize Dep)` that the browser only recovers from on
 * reload. A test that just `goto`s once then asserts can miss that window and
 * fail spuriously ("heading not found"), even though the page is fine.
 *
 * Loading the heaviest lazy route here (reloading until it renders) forces that
 * re-optimization to complete up front, so the actual specs run against an
 * already-warm server. No-op once the optimizer cache is warm.
 */
async function globalSetup(config: FullConfig): Promise<void> {
  if (process.env.E2E_SERVER !== 'dev' && !process.env.CI) {
    const staleReason = findStaleBuildReason(process.cwd())
    if (staleReason) {
      throw new Error(staleReason)
    }
  }

  const baseURL = config.projects[0]?.use?.baseURL
  if (!baseURL) return

  // Reuse the config's launch options (analytics-host blocking flag) so this
  // warm-up browser cannot reach Google Analytics either.
  const browser = await chromium.launch(config.projects[0]?.use?.launchOptions)
  const page = await browser.newPage()
  try {
    for (let attempt = 0; attempt < 6; attempt++) {
      try {
        await page.goto(`${baseURL}/playground/cacp`, { waitUntil: 'domcontentloaded' })
        await page
          .getByRole('heading', { name: /KMIP Control Plane/i })
          .waitFor({ state: 'visible', timeout: 15000 })
        break // optimizer warm — page renders
      } catch {
        // Vite is (re)optimizing; give it a moment and reload to pick up the
        // freshly-bundled deps instead of the stale 504.
        await page.waitForTimeout(1500)
      }
    }
  } finally {
    await browser.close()
  }
}

export default globalSetup
