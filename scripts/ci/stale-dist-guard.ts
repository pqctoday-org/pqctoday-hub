// SPDX-License-Identifier: AGPL-3.0-only

import fs from 'node:fs'
import path from 'node:path'

const SKIP_DIRS = new Set(['node_modules', '.git', '__tests__', 'tests'])

function isTestFile(name: string): boolean {
  return /\.(test|spec)\.[a-z]+$/i.test(name)
}

function newestMtimeInDir(
  dir: string,
  options: { skipSubdir?: string; ignoreTests?: boolean } = {}
): { mtimeMs: number; file: string } {
  let newest = { mtimeMs: 0, file: '' }
  if (!fs.existsSync(dir)) return newest

  const stack = [dir]
  while (stack.length > 0) {
    const current = stack.pop()!
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue
        if (options.skipSubdir && full === options.skipSubdir) continue
        stack.push(full)
      } else if (entry.isFile()) {
        if (options.ignoreTests && isTestFile(entry.name)) continue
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
 * Checks whether `dist/` is missing or older than `public/data/*` or production `src/` files.
 * Returns a human-readable error message when stale, or `null` when fresh.
 */
export function findStaleBuildReason(repoRoot: string): string | null {
  const distIndex = path.join(repoRoot, 'dist', 'index.html')
  if (!fs.existsSync(distIndex)) {
    return 'dist/index.html is missing — rebuild or set E2E_SERVER=dev'
  }
  const distMtime = fs.statSync(distIndex).mtimeMs
  const roots = [
    { dir: path.join(repoRoot, 'public', 'data'), ignoreTests: false },
    {
      dir: path.join(repoRoot, 'src'),
      skipSubdir: path.join(repoRoot, 'src', 'data', 'archive'),
      ignoreTests: true,
    },
  ]
  for (const { dir, skipSubdir, ignoreTests } of roots) {
    const newest = newestMtimeInDir(dir, { skipSubdir, ignoreTests })
    if (newest.mtimeMs > distMtime) {
      const rel = path.relative(repoRoot, newest.file)
      return `dist/ is older than ${rel} — rebuild or set E2E_SERVER=dev`
    }
  }
  return null
}
