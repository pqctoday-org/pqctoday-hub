// SPDX-License-Identifier: AGPL-3.0-only
// The About page's sections set no heading size of their own: section titles use the shared
// section-title style and the headings inside them its block-title style.
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const HEADING_SIZE_RE =
  /<h[1-6]\b[^>]*\bclassName=[^>]*\btext-(?:xs|sm|base|lg|xl|[2-9]xl|\[\d+px\])\b/

describe('About headings use shared type styles', () => {
  const sectionsDir = path.join(__dirname, 'sections')
  const files = [
    ...fs
      .readdirSync(sectionsDir)
      .filter((f) => f.endsWith('.tsx') && !f.includes('.test.'))
      .map((f) => path.join(sectionsDir, f)),
    path.join(__dirname, 'AboutNextStepCTA.tsx'),
    path.join(__dirname, 'ExecutiveAboutSummary.tsx'),
  ]
  it.each(files.map((f) => [path.basename(f), f]))('%s sets no heading size', (_name, file) => {
    const src = fs.readFileSync(file, 'utf8')
    expect(src.match(HEADING_SIZE_RE)).toBeNull()
  })
})
