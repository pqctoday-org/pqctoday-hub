// SPDX-License-Identifier: AGPL-3.0-only
// The About page's sections set no heading size of their own: section titles use the grammar's
// section-title style and the headings inside them its block-title style.
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { headingSizeFindings, sourceFiles } from '../grammar/grammarGuards'

describe('About headings follow the grammar type styles', () => {
  const files = [
    ...sourceFiles(path.join(__dirname, 'sections')),
    path.join(__dirname, 'AboutNextStepCTA.tsx'),
    path.join(__dirname, 'ExecutiveAboutSummary.tsx'),
  ]
  it.each(files.map((f) => [path.basename(f), f]))('%s sets no heading size', (_name, file) => {
    expect(headingSizeFindings(file)).toEqual([])
  })
})
