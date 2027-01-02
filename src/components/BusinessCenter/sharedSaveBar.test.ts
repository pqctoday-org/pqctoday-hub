// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Every tool that saves a document to the Command Center does it through the shared Save bar, so
 * Save looks the same everywhere, stays in reach on a phone, and says when it worked. A tool that
 * draws its own Save button loses all three.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOT = join(process.cwd(), 'src', 'components')

/** The shared bar itself, or a wrapper that renders it. */
const SHARED_SAVE =
  /\b(RecordExportBar|ExportableArtifact|ArtifactBuilder|OpsChecklist)\b|\bexportSave=/

/** Saves a document, but is not a tool page: the Simulation files the run's own roadmap. */
const NOT_A_TOOL = new Set(['Simulation/SimulationView.tsx'])

/** "Save" here confirms a reading choice inside the Simulation; no document is written. */
const CONFIRMS_A_CHOICE = new Set([
  'shared/widgets/AlgorithmTransitionEmbed.tsx',
  'shared/widgets/AlgorithmDetailedEmbed.tsx',
])

function componentFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return componentFiles(path)
    return /\.tsx$/.test(name) && !/\.(test|stories)\.tsx$/.test(name) ? [path] : []
  })
}

const files = componentFiles(ROOT).map((path) => ({
  name: relative(ROOT, path).split('\\').join('/'),
  source: readFileSync(path, 'utf8'),
}))

describe('one Save bar for every tool', () => {
  it('finds the tools that save documents', () => {
    expect(files.filter((f) => f.source.includes('addExecutiveDocument(')).length).toBeGreaterThan(
      30
    )
  })

  it('every tool that saves a document uses the shared Save bar', () => {
    const own = files
      .filter((f) => f.source.includes('addExecutiveDocument(') && !NOT_A_TOOL.has(f.name))
      .filter((f) => !SHARED_SAVE.test(f.source))
      .map((f) => f.name)
    expect(own, 'these save a document without the shared Save bar').toEqual([])
  })

  it('no tool draws its own Save button for a document', () => {
    const own = files
      .filter((f) => f.name !== 'PKILearning/common/CompleteStepAction.tsx')
      .filter((f) => !CONFIRMS_A_CHOICE.has(f.name))
      .filter((f) => {
        const uses = f.source.match(/<CompleteStepAction\b[^>]*>/g) ?? []
        return uses.some((use) => !use.includes('recordsArtifact={false}'))
      })
      .map((f) => f.name)
    expect(own, 'these render a document Save outside the shared Save bar').toEqual([])
  })
})
