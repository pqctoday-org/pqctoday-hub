#!/usr/bin/env tsx
// SPDX-License-Identifier: AGPL-3.0-only
/**
 * site-size.ts — warns before the published site outgrows its host.
 *
 * GitHub Pages publishes sites of up to 1 GB. The deploy also keeps the previous release's hashed
 * files beside the new ones, so the limits below leave room under 1,000 MB.
 *
 * Runs at the end of `npm run build`, on the folder that is about to be published.
 *
 * Exit codes: 0 within the limit (a warning may be printed), 1 over it, 2 no build output.
 */
import { readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const WARN_MB = 850
export const FAIL_MB = 950

export interface FolderSize {
  name: string
  bytes: number
}

/** Bytes under `dir`, largest top-level entry first. Symbolic links are not followed. */
export function measure(dir: string): { total: number; parts: FolderSize[] } {
  const sizeOf = (target: string): number => {
    const entries = readdirSync(target, { withFileTypes: true })
    return entries.reduce((sum, entry) => {
      const full = path.join(target, entry.name)
      if (entry.isDirectory()) return sum + sizeOf(full)
      return entry.isFile() ? sum + statSync(full).size : sum
    }, 0)
  }
  const parts = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() || entry.isFile())
    .map((entry) => {
      const full = path.join(dir, entry.name)
      return { name: entry.name, bytes: entry.isDirectory() ? sizeOf(full) : statSync(full).size }
    })
    .sort((a, b) => b.bytes - a.bytes)
  return { total: parts.reduce((sum, part) => sum + part.bytes, 0), parts }
}

export type Verdict = 'ok' | 'warn' | 'fail'

export function judge(bytes: number): Verdict {
  const mb = bytes / 1_000_000
  if (mb > FAIL_MB) return 'fail'
  return mb > WARN_MB ? 'warn' : 'ok'
}

function main(): number {
  const dist = path.resolve(process.cwd(), process.argv[2] ?? 'dist')
  let result
  try {
    result = measure(dist)
  } catch {
    console.error(`✖ site size: cannot read ${dist} — run \`npm run build\` first`)
    return 2
  }
  const mb = (bytes: number) => `${Math.round(bytes / 1_000_000)} MB`
  const verdict = judge(result.total)
  const mark = { ok: '✓', warn: '⚠', fail: '✖' }[verdict]
  console.log(`${mark} site size: ${mb(result.total)} (warns at ${WARN_MB}, stops at ${FAIL_MB})`)
  for (const part of result.parts.slice(0, 5)) console.log(`    ${mb(part.bytes)}  ${part.name}`)
  return verdict === 'fail' ? 1 : 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(main())
}
