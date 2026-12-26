// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Drift guard — no module can silently end up with an empty (or duplicated)
 * "Related modules" panel, and no module can silently lose its reverse tool
 * link.
 *
 * This is the guard for WS22 Stage 3's whole point. The panel is computed, so
 * the failure mode is not a crash: a module whose track shrank, or whose tags
 * were edited, would simply render a heading with nothing under it — which the
 * work order calls out explicitly as a failure, not a pass. Equally, a module
 * added to AUTHORED_INLINE_RELATED's list without an inline block (or one that
 * grew a block without being listed) would show two competing related panels.
 *
 * Follows the house pattern of toolSearchEntries.driftguard.test.ts and
 * workshopRequirements.driftguard.test.ts: assert against the real registry,
 * and re-derive the source-coupled facts from source rather than trusting a
 * hand-maintained list.
 */
import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import { MANIFESTS, MANIFEST_BY_ID } from '@/components/PKILearning/manifest/registry'
import type { ResolvedModuleManifest } from '@/components/PKILearning/manifest/types'
import {
  AUTHORED_INLINE_RELATED,
  RELATED_MODULES_CAP,
  authoredRelations,
  moduleRelations,
  pathRelations,
  relatedModules,
} from './moduleRelations'
import { PERSONAS } from './learningPersonas'
import {
  TOOL_BY_MODULE_ID,
  TOOLS_BY_MODULE_ID,
  TOOL_TITLE_BY_ID,
  moduleIdFromToolLink,
  resolveModuleTool,
  resolveModuleTools,
} from './moduleToolLinks'
import { WORKSHOP_TOOLS } from '@/components/Playground/workshopRegistry'

/** Real, non-synthetic modules — the population the panel renders for. */
const realModules = MANIFESTS.filter((m) => !m.custom && m.track)

/** The minimum every module is guaranteed: the smallest track holds 4. */
const MIN_RELATED = 3

describe('module relations — the tags this engine derives from are populated', () => {
  it('every manifest carries frameworkPhase', () => {
    const missing = MANIFESTS.filter((m) => !m.frameworkPhase).map((m) => m.id)
    expect(missing, `manifests with no frameworkPhase: ${missing.join(', ')}`).toEqual([])
    expect(MANIFESTS.length).toBeGreaterThanOrEqual(65)
  })

  it('every manifest except the synthetic quiz entry carries a track', () => {
    const missing = MANIFESTS.filter((m) => !m.track && !m.custom).map((m) => m.id)
    expect(missing, `non-custom manifests with no track: ${missing.join(', ')}`).toEqual([])
  })

  it('no track is small enough to starve its members of candidates', () => {
    const sizes = new Map<string, number>()
    for (const m of realModules) sizes.set(m.track!, (sizes.get(m.track!) ?? 0) + 1)
    const starved = [...sizes.entries()].filter(([, n]) => n < MIN_RELATED + 1)
    expect(
      starved,
      `tracks too small to guarantee ${MIN_RELATED} same-track relations: ${starved
        .map(([t, n]) => `${t}=${n}`)
        .join(', ')}`
    ).toEqual([])
  })
})

describe('module relations — no module renders an empty panel', () => {
  it.each(realModules.map((m) => m.id))('%s resolves related modules', (id) => {
    const { origin, entries } = moduleRelations(id, MANIFESTS)
    if (origin === 'authored-inline') {
      // Suppressed on purpose: this module renders its own authored block.
      expect(entries).toEqual([])
      return
    }
    expect(
      entries.length,
      `${id} would render an empty "Related modules" panel (origin=${origin})`
    ).toBeGreaterThanOrEqual(MIN_RELATED)
    expect(entries.length).toBeLessThanOrEqual(RELATED_MODULES_CAP)
  })

  it('never links a module to itself and never to an unknown id', () => {
    for (const m of realModules) {
      const { entries } = moduleRelations(m.id, MANIFESTS)
      for (const e of entries) {
        expect(e.id, `${m.id} relates to itself`).not.toBe(m.id)
        expect(MANIFEST_BY_ID[e.id], `${m.id} → unknown module ${e.id}`).toBeDefined()
      }
      expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length)
    }
  })

  it('never proposes the synthetic quiz entry as a relation', () => {
    for (const m of realModules) {
      const ids = moduleRelations(m.id, MANIFESTS).entries.map((e) => e.id)
      expect(ids).not.toContain('quiz')
    }
  })

  it('gives every entry a stated reason', () => {
    for (const m of realModules) {
      for (const e of moduleRelations(m.id, MANIFESTS).entries) {
        expect(e.reason, `${m.id} → ${e.id} has no reason`).not.toBe('')
      }
    }
  })
})

describe('module relations — the output is topically plausible', () => {
  // WS12's own named example: same track, same framework phase.
  it('crypto-registry and cbom rank each other', () => {
    expect(relatedModules('crypto-registry', MANIFESTS).map((e) => e.id)).toContain('cbom')
    expect(relatedModules('cbom', MANIFESTS).map((e) => e.id)).toContain('crypto-registry')
  })

  it('scores a same-track + same-phase pair above a same-track-only pair', () => {
    const scored = relatedModules('crypto-registry', MANIFESTS)
    const cbom = scored.find((e) => e.id === 'cbom')!
    const sbom = scored.find((e) => e.id === 'sbom')!
    expect(cbom.score).toBeGreaterThan(sbom.score)
  })

  it('is ordered by descending score', () => {
    for (const m of realModules) {
      const scores = relatedModules(m.id, MANIFESTS).map((e) => e.score)
      expect([...scores].sort((a, b) => b - a)).toEqual(scores)
    }
  })
})

describe('module relations — the authored override replaces, never stacks', () => {
  const fixtures: ResolvedModuleManifest[] = [
    {
      id: 'a',
      title: 'A',
      description: '',
      duration: '1',
      frameworkPhase: 'p1',
      track: 'T',
      trackOrder: 1,
    },
    {
      id: 'b',
      title: 'B',
      description: '',
      duration: '1',
      frameworkPhase: 'p1',
      track: 'T',
      trackOrder: 2,
    },
    {
      id: 'c',
      title: 'C',
      description: '',
      duration: '1',
      frameworkPhase: 'p1',
      track: 'T',
      trackOrder: 3,
    },
    {
      id: 'z',
      title: 'Z',
      description: '',
      duration: '1',
      frameworkPhase: 'p7',
      track: 'OTHER',
      trackOrder: 1,
    },
  ]

  it('falls back to the computed set while no module authors a graph (all 65 today)', () => {
    const authored = MANIFESTS.filter(
      (m) => (m.prerequisiteIds?.length ?? 0) > 0 || (m.followOnIds?.length ?? 0) > 0
    )
    expect(authored.map((m) => m.id)).toEqual([])
    expect(moduleRelations('a', fixtures).origin).toBe('computed')
  })

  it('returns ONLY the authored set once a manifest declares one', () => {
    const withGraph = fixtures.map((m) =>
      m.id === 'a' ? { ...m, prerequisiteIds: ['z'], followOnIds: ['c'] } : m
    )
    const result = moduleRelations('a', withGraph)
    expect(result.origin).toBe('authored')
    // 'b' is the strongest computed candidate (same track, adjacent order) and
    // must NOT appear: authored overrides, it does not stack.
    expect(result.entries.map((e) => e.id)).toEqual(['z', 'c'])
    expect(result.entries.map((e) => e.reason)).toEqual(['Prerequisite', 'Continue with'])
  })

  it('drops authored ids that do not resolve to a real module', () => {
    const withGraph = fixtures.map((m) =>
      m.id === 'a' ? { ...m, followOnIds: ['does-not-exist', 'c'] } : m
    )
    expect(moduleRelations('a', withGraph).entries.map((e) => e.id)).toEqual(['c'])
  })

  it('authoredRelations returns null when neither array is populated', () => {
    expect(authoredRelations(fixtures[0]!, {})).toBeNull()
  })
})

describe('module relations — no lesson carries its own hand-written related block', () => {
  const MODULES_DIR = path.join(process.cwd(), 'src', 'components', 'PKILearning', 'modules')

  /** A "Related modules" or "Related resources" heading, label or comment (prose that mentions them is fine). */
  const HAND_BLOCK =
    /(>\s*Related (modules|resources)\b|\{\/\*[\s\S]{0,12}Related (modules|resources)\b|Related (modules|resources)\s*<\/(h\d|span|div|p))/i

  /**
   * Lesson source files (tests excluded) that draw a hand-typed "Related Resources" or "Related Modules"
   * block, in any capitalisation: the computed panel and the generated "Related resources" box are the only
   * ones allowed. The kept links live in src/data/lessonRelatedLinks.ts.
   */
  function handWrittenBlocks(): string[] {
    const hits: string[] = []
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) walk(full)
        else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
          if (HAND_BLOCK.test(fs.readFileSync(full, 'utf-8'))) {
            hits.push(path.relative(MODULES_DIR, full))
          }
        }
      }
    }
    walk(MODULES_DIR)
    return hits.sort()
  }

  it('the guard catches both spellings of a typed block and ignores prose', () => {
    expect(HAND_BLOCK.test('<h3 className="x">Related modules</h3>')).toBe(true)
    expect(HAND_BLOCK.test('<h3>Related Resources</h3>')).toBe(true)
    expect(HAND_BLOCK.test('{/* Related Modules */}')).toBe(true)
    expect(HAND_BLOCK.test('<BarChart3 /> Related Resources\n        </h2>')).toBe(true)
    expect(HAND_BLOCK.test('shows the computed "Related modules" list in the panel')).toBe(false)
  })

  it('finds no hand-written "Related Modules" or "Related Resources" block in any lesson', () => {
    expect(
      handWrittenBlocks(),
      'a lesson draws its own related block next to the computed panel and the generated box; ' +
        'remove it (and list the lesson in AUTHORED_INLINE_RELATED only if it must replace the panel)'
    ).toEqual([])
  })

  it('lists no lesson as inline-authored, so every lesson shows the computed panel', () => {
    expect(AUTHORED_INLINE_RELATED).toEqual([])
    for (const m of realModules) {
      expect(moduleRelations(m.id, MANIFESTS).origin, m.id).toBe('computed')
    }
  })
})

describe('module → tool reverse links', () => {
  it('parses a module id out of a tool moduleLink, query string and all', () => {
    expect(moduleIdFromToolLink('/learn/iam-pqc')).toBe('iam-pqc')
    expect(moduleIdFromToolLink('/learn/entropy-randomness?tab=workshop&step=3')).toBe(
      'entropy-randomness'
    )
    expect(moduleIdFromToolLink('/playground/tpm-playground')).toBeNull()
    expect(moduleIdFromToolLink('')).toBeNull()
  })

  it('closes the three modules that had an inbound tool link and rendered nothing', () => {
    // WS12 gap 3, confirmed 2026-08-21 by diffing the 19 modules tool
    // moduleLinks point at against the 17 that hand-declare playgroundTool.
    // 4.250.0: lesson-table corrections now name the tool on all three lessons directly
    // (tee-channel, token-migration, firmware-signing), so each declares one and also resolves.
    const declared: Record<string, string> = {
      'confidential-computing': 'tee-channel',
      'iam-pqc': 'token-migration',
      'secure-boot-pqc': 'firmware-signing',
    }
    for (const [id, tool] of Object.entries(declared)) {
      const manifest = MANIFEST_BY_ID[id]!
      expect(manifest.playgroundTool, `${id} declares a different tool — update this guard`).toBe(
        tool
      )
      expect(resolveModuleTool(manifest), `${id} has no derived tool link`).toBeTruthy()
    }
  })

  it('every derived link points at a real, browser-runnable tool', () => {
    const byId = new Map(WORKSHOP_TOOLS.map((t) => [t.id, t]))
    for (const [moduleId, toolId] of TOOL_BY_MODULE_ID) {
      const tool = byId.get(toolId)
      expect(tool, `${moduleId} → unknown tool ${toolId}`).toBeDefined()
      expect(tool!.sandbox, `${moduleId} → container-only tool ${toolId}`).toBeFalsy()
      expect(
        MANIFEST_BY_ID[moduleId],
        `unknown module ${moduleId} in tool moduleLink`
      ).toBeDefined()
    }
  })

  it('TOOLS_BY_MODULE_ID is exactly what the registry implies', () => {
    // The map is derived from the tools data file because a live import of
    // WORKSHOP_TOOLS from ModuleShell costs 2.11 MB of eager JS (see
    // moduleToolLinks.ts). This is the guard that keeps the file's `module`
    // column honest: it re-derives the same map from each tool's moduleLink in
    // the real registry, so a new, renamed or re-ordered tool moduleLink fails
    // here instead of silently leaving a module without its tool links.
    const derived = new Map<string, string[]>()
    for (const tool of WORKSHOP_TOOLS) {
      if (tool.sandbox) continue
      const moduleId = moduleIdFromToolLink(tool.moduleLink)
      if (!moduleId) continue
      if (!derived.has(moduleId)) derived.set(moduleId, [])
      derived.get(moduleId)!.push(tool.id)
    }
    const fmt = (m: ReadonlyMap<string, readonly string[]>) =>
      [...m.entries()].map(([k, v]) => `['${k}', [${v.map((x) => `'${x}'`).join(', ')}]],`).sort()
    expect(
      fmt(TOOLS_BY_MODULE_ID),
      'TOOLS_BY_MODULE_ID drifted from workshopRegistry — fix the `module` column of ' +
        'the tools data file (src/data/tools_*.csv) and run `npm run gen:tools`.'
    ).toEqual(fmt(derived))
    for (const [moduleId, tools] of TOOLS_BY_MODULE_ID) {
      expect(TOOL_BY_MODULE_ID.get(moduleId)).toBe(tools[0])
    }
  })

  it('TOOL_TITLE_BY_ID names every browser-runnable tool exactly as the registry does', () => {
    const derived = new Map(WORKSHOP_TOOLS.filter((t) => !t.sandbox).map((t) => [t.id, t.name]))
    expect(
      [...TOOL_TITLE_BY_ID.entries()].sort(),
      'TOOL_TITLE_BY_ID drifted from workshopRegistry — run `npm run gen:tools`'
    ).toEqual([...derived.entries()].sort())
  })

  it('resolveModuleTools offers every linking tool once, own declaration first', () => {
    for (const m of MANIFESTS) {
      const all = resolveModuleTools(m)
      expect(new Set(all).size).toBe(all.length)
      if (m.playgroundTool) expect(all[0]).toBe(m.playgroundTool)
      for (const t of TOOLS_BY_MODULE_ID.get(m.id) ?? []) expect(all).toContain(t)
    }
    // Wave B (2026-09-18): the module with the most linking tools offers them all.
    expect(resolveModuleTools(MANIFEST_BY_ID['entropy-randomness']!).length).toBeGreaterThanOrEqual(
      5
    )
  })

  it("a module's own declaration always wins over the derived one", () => {
    const declared = MANIFESTS.filter((m) => m.playgroundTool)
    expect(declared.length).toBeGreaterThan(0)
    for (const m of declared) expect(resolveModuleTool(m)).toBe(m.playgroundTool)
  })

  it('raises module→tool coverage above the 17 that self-declare', () => {
    const declared = MANIFESTS.filter((m) => m.playgroundTool).length
    const covered = MANIFESTS.filter((m) => resolveModuleTool(m)).length
    expect(covered).toBeGreaterThan(declared)
  })
})

describe('module relations — a learner on a persona path sees the path neighbours first', () => {
  const path = PERSONAS['cert-engineer'].recommendedPath

  it('puts the previous and next modules on the path first, then the two beyond them', () => {
    const { origin, entries } = moduleRelations('acvp-lab-workflow', MANIFESTS, path)
    expect(origin).toBe('computed')
    expect(entries.map((e) => e.id)).toEqual([
      'fips-140-3-certification',
      'entropy-randomness',
      'crypto-product-certification',
      'cbom',
    ])
    expect(entries.map((e) => e.reason)).toEqual([
      'Previous on your path',
      'Next on your path',
      'Earlier on your path',
      'Later on your path',
    ])
  })

  it('leaves the tag-derived list alone when there is no path or the module is not on it', () => {
    const plain = moduleRelations('acvp-lab-workflow', MANIFESTS).entries
    expect(moduleRelations('acvp-lab-workflow', MANIFESTS, undefined).entries).toEqual(plain)
    expect(moduleRelations('acvp-lab-workflow', MANIFESTS, ['hsm-pqc']).entries).toEqual(plain)
    expect(pathRelations('acvp-lab-workflow', ['hsm-pqc'], MANIFESTS)).toEqual([])
  })

  it('fills the rest with tag-derived modules at the ends of a path, without repeating one', () => {
    const { entries } = moduleRelations('standards-bodies', MANIFESTS, path)
    expect(entries).toHaveLength(RELATED_MODULES_CAP)
    expect(entries.slice(0, 2).map((e) => e.id)).toEqual([
      'cert-quantum-impact',
      'ai-crypto-attacks',
    ])
    expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length)
  })

  it('never offers the quiz, which is not a module with a track', () => {
    const last = path.at(-2)!
    const ids = moduleRelations(last, MANIFESTS, path).entries.map((e) => e.id)
    expect(ids).not.toContain('quiz')
  })
})
