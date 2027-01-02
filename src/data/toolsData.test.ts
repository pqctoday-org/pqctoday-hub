// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The tools data file (`src/data/tools_*.csv`, read through
 * `tools.generated.ts`) is the one place every organising field of a tool
 * lives. These tests keep it that way:
 *  - one row per tool and one tool per row, sandbox scenarios included;
 *  - no registry or sandbox table still carries a field that now lives in the file;
 *  - the generated records match the newest dated file;
 *  - a lesson link in code agrees with the `module` column;
 *  - every page-visible fact is identical to what the app showed before the move.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import Papa from 'papaparse'
import { describe, it, expect } from 'vitest'
import {
  BUSINESS_TOOL_RECORDS,
  PLAYGROUND_TOOL_RECORDS,
  SANDBOX_TOOL_RECORDS,
  TOOL_RECORDS,
  TOOL_RECORD_BY_ID,
} from './generated/tools.generated'
import {
  BUSINESS_CATEGORIES,
  BUSINESS_TOOLS,
} from '@/components/BusinessCenter/businessToolsRegistry'
import {
  CATEGORIES,
  SANDBOX_TOOL_PREFIX,
  WORKSHOP_TOOLS,
} from '@/components/Playground/workshopRegistry'
import { SANDBOX_SCENARIOS } from './sandboxScenarios'
import { LEARN_MODULES, LEARN_MODULE_BY_ID } from './generated/learnModules.generated'
import { getToolNiceMapping, getToolsForCompetencyArea } from './toolNiceMapping'
import { moduleIdFromToolLink } from './moduleToolLinks'
import golden from './__golden__/toolFacts.beforeMove.golden.json'
import { captureToolFacts } from './__fixtures__/toolSnapshot'

/** Sort key of a dated file name: date, then revision. */
const key = (file: string) => {
  const m = file.match(/^tools_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/)!
  return `${m[3]}${m[1]}${m[2]}${(m[4] ?? '0').padStart(3, '0')}`
}

const sources = import.meta.glob<string>(
  [
    '../components/Playground/workshopRegistry.tsx',
    '../components/BusinessCenter/businessToolsRegistry.tsx',
    './sandboxNiceMapping.ts',
    './toolNiceMapping.ts',
    './moduleToolLinks.ts',
  ],
  { eager: true, query: '?raw', import: 'default' }
)
const source = (suffix: string) => {
  const hit = Object.entries(sources).find(([path]) => path.endsWith(suffix))
  if (!hit) throw new Error(`no source for ${suffix}`)
  return hit[1]
}

/** The lines of a registry's content array (between its declaration and the closing bracket). */
function arrayLines(src: string, name: string): string[] {
  const lines = src.split('\n')
  const start = lines.findIndex((line) =>
    new RegExp(`^(export )?const ${name}\\b.*=\\s*\\[$`).test(line)
  )
  expect(start, `${name} not found`).toBeGreaterThanOrEqual(0)
  const end = lines.indexOf(']', start)
  return lines.slice(start + 1, end)
}

describe('tools data file: one row per tool', () => {
  it('has unique ids, and the ids of the three kinds never collide', () => {
    const ids = TOOL_RECORDS.map((row) => row.toolId)
    expect(new Set(ids).size).toBe(ids.length)
    expect(TOOL_RECORDS).toHaveLength(95)
  })

  it('has exactly one row for every browser tool and one tool for every row', () => {
    const rows = PLAYGROUND_TOOL_RECORDS.map((row) => row.toolId).sort()
    const tools = WORKSHOP_TOOLS.filter((t) => !t.sandbox)
      .map((t) => t.id)
      .sort()
    expect(rows).toEqual(tools)
  })

  it('has exactly one row for every sandbox scenario and no row without a scenario', () => {
    const rows = SANDBOX_TOOL_RECORDS.map((row) => row.toolId).sort()
    const scenarios = SANDBOX_SCENARIOS.map((s) => `${SANDBOX_TOOL_PREFIX}${s.id}`).sort()
    expect(rows).toEqual(scenarios)
    expect(
      WORKSHOP_TOOLS.filter((t) => t.sandbox)
        .map((t) => t.id)
        .sort()
    ).toEqual(scenarios)
  })

  it('has exactly one row for every business tool and one tool for every row', () => {
    expect(BUSINESS_TOOL_RECORDS.map((row) => row.toolId).sort()).toEqual(
      BUSINESS_TOOLS.map((t) => t.id).sort()
    )
  })

  it('lists the browser tools and the scenarios in one run 1..58 and the business tools 1..37', () => {
    const run = [...PLAYGROUND_TOOL_RECORDS, ...SANDBOX_TOOL_RECORDS]
      .map((row) => row.order)
      .sort((a, b) => a - b)
    expect(run).toEqual(Array.from({ length: 58 }, (_, i) => i + 1))
    expect(BUSINESS_TOOL_RECORDS.map((row) => row.order)).toEqual(
      Array.from({ length: 37 }, (_, i) => i + 1)
    )
  })

  it('serves the registries in the order of the file', () => {
    expect(WORKSHOP_TOOLS.map((t) => t.id)).toEqual(
      [...PLAYGROUND_TOOL_RECORDS, ...SANDBOX_TOOL_RECORDS]
        .sort((a, b) => a.order - b.order)
        .map((row) => row.toolId)
    )
    expect(BUSINESS_TOOLS.map((t) => t.id)).toEqual(BUSINESS_TOOL_RECORDS.map((row) => row.toolId))
  })

  it('only uses categories the pages know', () => {
    for (const row of [...PLAYGROUND_TOOL_RECORDS, ...SANDBOX_TOOL_RECORDS]) {
      expect(CATEGORIES, row.toolId).toContain(row.category)
    }
    for (const row of BUSINESS_TOOL_RECORDS) {
      expect(BUSINESS_CATEGORIES, row.toolId).toContain(row.category)
    }
  })

  it('gives every Playground and sandbox tool at least one recommended role', () => {
    for (const row of [...PLAYGROUND_TOOL_RECORDS, ...SANDBOX_TOOL_RECORDS]) {
      expect(row.recommendedPersonas.length, row.toolId).toBeGreaterThan(0)
    }
  })
})

describe('tools data file: sandbox rows against the scenario file', () => {
  // The sandbox scenario file is written by an external sync and still carries a
  // title, a level and a track for each scenario. The Hub reads the data file;
  // these tests keep the two from drifting apart unnoticed.
  it.each(SANDBOX_SCENARIOS.map((s) => [s.id, s] as const))(
    'scenario %s agrees with its row',
    (_id, scenario) => {
      const row = TOOL_RECORD_BY_ID[`${SANDBOX_TOOL_PREFIX}${scenario.id}`]
      expect(row.kind).toBe('sandbox')
      if (row.kind !== 'sandbox') return
      expect(row.name).toBe(scenario.title)
      expect(row.level).toBe(scenario.difficulty)
      expect(row.sandboxTrack).toBe(scenario.trackId)
    }
  )

  it('numbers the sandbox tracking ids by the position of the scenario in the scenario file', () => {
    SANDBOX_SCENARIOS.forEach((scenario, index) => {
      const row = TOOL_RECORD_BY_ID[`${SANDBOX_TOOL_PREFIX}${scenario.id}`]
      expect(row.kind === 'sandbox' && row.ptId).toBe(
        `PT-SBX-${String(index + 1).padStart(3, '0')}`
      )
    })
  })
})

describe('tools data file: no organising field is left in code', () => {
  it('leaves no moved field in an entry of the Playground registry', () => {
    const offenders = arrayLines(source('workshopRegistry.tsx'), 'WORKSHOP_TOOL_CONTENT').filter(
      (line) =>
        /^ {4}(pt_id|version|name|category|difficulty|recommendedPersonas|sandbox|wip):/.test(line)
    )
    expect(offenders).toEqual([])
  })

  it('leaves no moved field in an entry of the business registry', () => {
    const offenders = arrayLines(
      source('businessToolsRegistry.tsx'),
      'BUSINESS_TOOL_CONTENT'
    ).filter((line) =>
      /^ {4}(name|category|audience|cswp39Zone|cswp39ZoneSubElement|cswp39SectionRef|cswp39SubSection|frameworkPhase):/.test(
        line
      )
    )
    expect(offenders).toEqual([])
  })

  it('has no sandbox table of categories or roles in the Playground registry', () => {
    const src = source('workshopRegistry.tsx')
    for (const name of [
      'SANDBOX_TRACK_PERSONAS',
      'SANDBOX_TRACK_CATEGORY',
      'SANDBOX_SCENARIO_CATEGORY',
      'sandboxDomainCategory',
    ]) {
      expect(src, name).not.toContain(name)
    }
  })

  it('has no sandbox NICE table left', () => {
    const src = source('sandboxNiceMapping.ts')
    for (const name of [
      'TIER_FROM_DIFFICULTY',
      'TRACK_DEFAULT_CAS',
      'TRACK_DEFAULT_WORK_ROLES',
      'SCENARIO_CA_OVERRIDES',
      'SCENARIO_WORK_ROLE_OVERRIDES',
    ]) {
      expect(src, name).not.toContain(name)
    }
  })

  it('has no hand-typed tool-to-lesson or tool title list left', () => {
    const src = source('moduleToolLinks.ts')
    expect(src).not.toMatch(/\['(hsm-capacity|slh-dsa|rng-demo)'/)
  })
})

describe('tools data file: generated records', () => {
  it('are current against the newest dated CSV', () => {
    const script = join(process.cwd(), 'scripts', 'ci', 'gen-tools.mjs')
    expect(() =>
      execFileSync(process.execPath, [script, '--check'], { stdio: 'pipe' })
    ).not.toThrow()
  })
})

describe('tools data file: NICE statements', () => {
  const STATEMENT = /^[KST]\d{4}$/

  it('lists only well-formed statement ids, each once, never as both taught and practised (the generator checks them against the NICE components)', () => {
    for (const row of TOOL_RECORDS) {
      const taught = row.niceStatementsTaught ?? []
      const practised = row.niceStatementsPractised ?? []
      for (const id of [...taught, ...practised]) {
        expect(id, `${row.toolId}: ${id}`).toMatch(STATEMENT)
      }
      expect(new Set(taught).size, `${row.toolId}: repeated taught id`).toBe(taught.length)
      expect(new Set(practised).size, `${row.toolId}: repeated practised id`).toBe(practised.length)
      expect(
        taught.filter((id) => practised.includes(id)),
        `${row.toolId}: taught and practised`
      ).toEqual([])
    }
  })

  it('has the two statement columns in the newest dated file, empty or filled', () => {
    const header = readFileSync(
      join(
        process.cwd(),
        'src',
        'data',
        readdirSync(join(process.cwd(), 'src', 'data'))
          .filter((f) => /^tools_\d{8}(_r\d+)?\.csv$/.test(f))
          .sort((a, b) => key(a).localeCompare(key(b)))
          .pop()!
      ),
      'utf8'
    ).split('\n')[0]
    expect(header.split(',')).toEqual(
      expect.arrayContaining(['nice_statements_taught', 'nice_statements_practised'])
    )
  })
})

describe('tools data file: lesson links', () => {
  it('names the lesson a tool opens, and only that lesson', () => {
    for (const tool of WORKSHOP_TOOLS.filter((t) => !t.sandbox)) {
      const row = TOOL_RECORD_BY_ID[tool.id]
      expect(row.kind).toBe('playground')
      if (row.kind !== 'playground') continue
      expect(row.module ?? null, `${tool.id}: moduleLink ${tool.moduleLink}`).toBe(
        moduleIdFromToolLink(tool.moduleLink)
      )
    }
  })

  it('points every module cell at a real lesson', () => {
    for (const row of TOOL_RECORDS) {
      if (row.module) expect(LEARN_MODULE_BY_ID[row.module], row.toolId).toBeDefined()
    }
  })

  it("repeats none of its lesson's NICE values in its own row", () => {
    // One copy: a Playground tool with a lesson reads its NICE tier, areas and roles from that lesson
    // (the generator does it); the tool's own cells stay blank. Sandbox scenarios keep their own.
    const dir = join(process.cwd(), 'src', 'data')
    const file = readdirSync(dir)
      .filter((f) => /^tools_\d{8}(_r\d+)?\.csv$/.test(f))
      .sort((a, b) => key(a).localeCompare(key(b)))
      .pop()!
    const rows = Papa.parse<Record<string, string>>(readFileSync(join(dir, file), 'utf8'), {
      header: true,
      skipEmptyLines: true,
    }).data
    const withLesson = rows.filter((row) => row.kind === 'playground' && row.module)
    expect(withLesson.length).toBeGreaterThan(30)
    for (const row of withLesson) {
      expect(
        [row.nice_tier, row.nice_competency_areas, row.nice_work_roles].filter(Boolean),
        `${row.tool_id} repeats its lesson's NICE values`
      ).toEqual([])
    }
  })

  it("gives a tool with a lesson that lesson's NICE values, in the NICE view too", () => {
    const tools = WORKSHOP_TOOLS.filter((tool) => !tool.sandbox)
    for (const row of PLAYGROUND_TOOL_RECORDS) {
      if (!row.module) continue
      const lesson = LEARN_MODULE_BY_ID[row.module]
      expect(row.niceTier, row.toolId).toBe(lesson.niceTier)
      expect(row.niceCompetencyAreas, row.toolId).toEqual(lesson.niceCompetencyAreas)
      expect(row.niceWorkRoles, row.toolId).toEqual(lesson.niceWorkRoles)
      const tool = tools.find((t) => t.id === row.toolId)!
      const ref = getToolNiceMapping(tool)
      expect(ref?.tier, `${row.toolId} in the NICE view`).toBe(lesson.niceTier)
      for (const area of lesson.niceCompetencyAreas) {
        expect(
          getToolsForCompetencyArea(area, tools).some((entry) => entry.tool.id === row.toolId),
          `${row.toolId} is listed under ${area}`
        ).toBe(true)
      }
    }
    // the two that had no NICE values before they were linked to a lesson
    for (const id of ['cacp-kmip', 'openssl-studio']) {
      expect(getToolNiceMapping(tools.find((t) => t.id === id)!), id).toBeDefined()
    }
  })

  it('agrees with the lessons file about which tool a lesson offers, except for one lesson', () => {
    // A lesson's `playground_tool` (lessons file) and the tool's own `module`
    // (this file) are two sides of one link. They agree for every lesson but one:
    // the code-signing lesson offers the firmware signing tool, whose own link
    // opens the secure-boot lesson. Visitors see both today; the owner decides
    // which side is right.
    const disagreements = LEARN_MODULES.filter((lesson) => lesson.playgroundTool).flatMap(
      (lesson) => {
        const row = TOOL_RECORD_BY_ID[lesson.playgroundTool!]
        const module = row?.kind === 'playground' ? row.module : undefined
        return module === lesson.id ? [] : [`${lesson.id} -> ${lesson.playgroundTool} (${module})`]
      }
    )
    expect(disagreements).toEqual(['code-signing -> firmware-signing (secure-boot-pqc)'])
  })
})

// The eight Playground tools that took a patch revision in release 4.229.0.
const PATCHED_4229 = [
  'envelope-encrypt',
  'firmware-signing',
  'slh-dsa',
  'hybrid-sigs',
  'tls-simulator',
  'vpn-sim',
  'pqc-ssh-sim',
  'api-security-jwt',
]
// 18 Dec 2026 (release 4.250.0): five Playground tools changed with the new engines and the
// VPN and SSH workshops; each took a patch revision, recorded in the revision log.
const PATCHED_4250 = [
  'vpn-sim',
  'pqc-ssh-sim',
  'openssl-studio',
  'pki-enrollment',
  'email-signing',
  'hsm-capacity',
  'api-security-jwt',
]

// Simulators changed in release 4.251.0 (AES-256-GCM tunnel, OpenSSH 10.6p2), one patch revision each.
const PATCHED_4251 = ['vpn-sim', 'pqc-ssh-sim']
const PATCHED_4252 = ['vpn-sim', 'pqc-ssh-sim']

// Sandbox scenarios whose text was reworded on purpose in release 4.229.0 (owner-approved): the JWT
// scenario states its sizes in KiB and says it compares the token size against the header limits.
const REWORDED_4229 = ['api-security-jwt']

// The search-description rule of scripts/ci/gen-tool-route-meta.ts (cleanDescription), restated
// here because that script writes its file when imported.
function seoDescription(value: string): string {
  const text = value.replace(/\s+/g, ' ').trim()
  if (text.length <= 160) return text
  const candidate = text.slice(0, 157)
  const sentence = candidate.lastIndexOf('. ')
  if (sentence >= 80) return candidate.slice(0, sentence + 1)
  const word = candidate.lastIndexOf(' ')
  return `${candidate.slice(0, word > 80 ? word : 157).replace(/[,:;\s]+$/, '')}…`
}

describe('the move changed nothing a page shows', () => {
  const now = captureToolFacts()
  const before = golden as unknown as Record<string, unknown>

  // The module-to-tools map is keyed by module; only the order of its keys differs now
  // (they follow the tools file, not a hand-typed list), so compare it by key.
  const byKey = (entries: unknown) =>
    [...(entries as [string, unknown][])].sort(([a], [b]) => a.localeCompare(b))

  // Changes made on purpose since the move, each one the owner's decision. They are applied to the
  // snapshot below, so everything else must still be identical to what pages showed before the move.
  //  - 25 Nov 2026 ("Link it to Crypto Agility"): the KMIP control plane tool opens the Crypto Agility
  //    lesson from its card (its own page stays /playground/cacp), so that lesson now offers it back.
  //  - 25 Nov 2026 ("Crypto Developer APIs"): OpenSSL Studio likewise opens the Crypto Developer APIs lesson.
  //  - 26 Nov 2026 (release 4.229.0, the UX grammar): every Business tool record gains its output kind
  //    and its layout, and the KPI worked examples take their numbers from the live calculation (a
  //    token filled when the page is drawn) instead of typed digits.
  //  - 27 Nov 2026 (release 4.229.0, Playground index): a sandbox card shows the whole scenario
  //    description instead of a 120-character cut ending in "...". The snapshot's cut text must be
  //    exactly the start of the scenario's own text, so only the cut is lifted, never a rewrite.
  const intended = (key: string): unknown => {
    const snapshot = structuredClone(before[key])
    if (key === 'workshopTools') {
      for (const tool of snapshot as {
        id: string
        description: string
        sandbox?: boolean
        category: string
        moduleLink: string
        version: string
      }[]) {
        if (tool.sandbox) {
          const scenario = SANDBOX_SCENARIOS.find(
            (s) => `${SANDBOX_TOOL_PREFIX}${s.id}` === tool.id
          )
          const full = scenario!.useCase
          const cut = full.length > 120 ? `${full.slice(0, 117)}...` : full
          if (!REWORDED_4229.includes(scenario!.id))
            expect(
              tool.description,
              `${tool.id}: snapshot is the old cut of the scenario text`
            ).toBe(cut)
          tool.description = full
        }
        // a changed lesson link is a change to the tool: its version goes up by a patch
        if (tool.id === 'cacp-kmip') {
          tool.moduleLink = '/learn/crypto-agility'
          tool.version = '1.0.10'
        }
        if (tool.id === 'openssl-studio') {
          tool.moduleLink = '/learn/crypto-dev-apis'
          tool.version = '1.0.8'
        }
        // 28 Nov 2026 (release 4.229.0): eight Playground tools changed and each took a patch
        // revision, recorded in the revision log.
        if (PATCHED_4229.includes(tool.id)) {
          const [major, minor, patch] = tool.version.split('.').map(Number)
          tool.version = `${major}.${minor}.${patch + 1}`
        }
        // 18 Dec 2026: the JWT tool and its sandbox twin move to the Tokens & APIs group.
        if (tool.id === 'api-security-jwt' || tool.id === 'sbx-api-security-jwt')
          tool.category = 'Tokens & APIs'
        // 20 Dec 2026: the VPN/IPsec & SSH lesson became two lessons, so each simulator opens its own.
        if (tool.id === 'vpn-sim') {
          tool.moduleLink = '/learn/vpn-pqc'
        }
        if (tool.id === 'pqc-ssh-sim') {
          tool.moduleLink = '/learn/ssh-pqc'
        }
        // 18 Dec 2026: the HSM capacity tool's home lesson is the HSM lesson.
        if (tool.id === 'hsm-capacity') tool.moduleLink = '/learn/hsm-pqc'
        if (PATCHED_4250.includes(tool.id)) {
          const [major, minor, patch] = tool.version.split('.').map(Number)
          tool.version = `${major}.${minor}.${patch + 1}`
        }
        if (PATCHED_4251.includes(tool.id)) {
          const [major, minor, patch] = tool.version.split('.').map(Number)
          tool.version = `${major}.${minor}.${patch + 1}`
        }
        if (PATCHED_4252.includes(tool.id)) {
          const [major, minor, patch] = tool.version.split('.').map(Number)
          tool.version = `${major}.${minor}.${patch + 1}`
        }
        // 12 Dec 2026 (Playground audit W1): sandbox scenarios now populate moduleLink from
        // their tools_*.csv module column instead of an empty string.
        if (tool.id.startsWith(SANDBOX_TOOL_PREFIX)) {
          const rec = TOOL_RECORD_BY_ID[tool.id]
          if (rec?.module) tool.moduleLink = `/learn/${rec.module}`
        }
      }
    }
    if (key === 'workshopTools') {
      for (const tool of snapshot as { id: string; category: string; moduleLink: string }[]) {
        // 4.242.0: sandbox scenarios wire moduleLink from tools_*.csv (`record.module`), and
        // sbx-hsm-perf-bench moves from Protocol Simulations to HSM / PKCS#11.
        if (tool.id.startsWith(SANDBOX_TOOL_PREFIX)) {
          const rec = TOOL_RECORD_BY_ID[tool.id]
          if (rec?.module) tool.moduleLink = `/learn/${rec.module}`
        }
        if (tool.id === 'sbx-hsm-perf-bench') tool.category = 'HSM / PKCS#11'
        // 4.251.0: the Sandbox runs OpenSSH 10.6p2, so its SSH scenario names 10.6 instead of 10.5.
        if (tool.id === 'sbx-ssh') {
          const lists = tool as unknown as { algorithms: string[]; keywords: string[] }
          lists.algorithms = lists.algorithms.map((a) => a.replace('OpenSSH 10.5', 'OpenSSH 10.6'))
          lists.keywords = lists.keywords.map((k) => k.replace('openssh 10.5', 'openssh 10.6'))
        }
      }
    }
    if (key === 'businessTools') {
      const live = new Map(
        (now.businessTools as { id: string; outputKind: string; archetype: string }[]).map(
          (tool) => [tool.id, tool]
        )
      )
      for (const tool of snapshot as {
        id: string
        outputKind?: string
        archetype?: string
        workedExample?: string
      }[]) {
        tool.outputKind = live.get(tool.id)?.outputKind
        tool.archetype = live.get(tool.id)?.archetype
        if (tool.id === 'kpi-dashboard' && tool.workedExample)
          tool.workedExample = tool.workedExample
            .replace('(48/100 under', '({{kpi-score:executive}}/100 under')
            .replace('re-weight to 37/100.', 're-weight to {{kpi-score:architect}}/100.')
            .replace('needs 70% scored', 'needs {{kpi-min-coverage}}% scored')
        if (tool.id === 'kpi-tracker' && tool.workedExample)
          tool.workedExample = tool.workedExample.replace(
            'requires 70% scored',
            'requires {{kpi-min-coverage}}% scored'
          )
      }
    }
    if (key === 'toolNice') {
      // the two tools linked to a lesson take that lesson's NICE values (the tool's entry in the snapshot was null)
      const ids = (before.workshopTools as { id: string }[]).map((tool) => tool.id)
      for (const [id, lessonId] of [
        ['cacp-kmip', 'crypto-agility'],
        ['openssl-studio', 'crypto-dev-apis'],
        ['hsm-capacity', 'hsm-pqc'],
      ]) {
        const lesson = LEARN_MODULE_BY_ID[lessonId]
        ;(snapshot as unknown[])[ids.indexOf(id)] = {
          toolId: id,
          competencyAreas: [...lesson.niceCompetencyAreas],
          tier: lesson.niceTier,
          workRoles: [...lesson.niceWorkRoles],
        }
      }
    }
    // 4.229.0: the two KPI tools carry the owner-approved "What this is for" briefs. The search and
    // sharing description is the brief's first sentence (the generator keeps whole sentences within 160 characters).
    const kpiBriefs: Record<string, { brief: string; seo: string }> = {
      'kpi-dashboard': {
        brief:
          'Build a PQC governance scorecard with a catalog readiness benchmark, crown-jewel coverage, HNDL window coverage, and training completion. Choose this over KPI Tracker Template when you want board-level KPIs and dated browser snapshots to compare progress over time.',
        seo: 'Build a PQC governance scorecard with a catalog readiness benchmark, crown-jewel coverage, HNDL window coverage, and training completion.',
      },
      'kpi-tracker': {
        brief:
          'Track PQC migration KPIs with a program start year, a Risk Posture measure from your assessment, and framework mappings in exports. Choose this over KPI Dashboard Builder when you want roadmap start-year context and your assessment planning index alongside your scores.',
        seo: 'Track PQC migration KPIs with a program start year, a Risk Posture measure from your assessment, and framework mappings in exports.',
      },
      // 4.245.0: Cost Model Explorer clarifies five costing methods against a Cost-of-Inaction reference line.
      'cost-model-explorer': {
        brief:
          'Compare five PQC migration costing methods against a Cost-of-Inaction reference line on one scenario, with a live Monte Carlo run',
        seo: 'Compare five PQC migration costing methods against a Cost-of-Inaction reference line on one scenario, with a live Monte Carlo run',
      },
    }
    if (key === 'workshopTools') {
      for (const tool of snapshot as { id: string; category: string; moduleLink: string }[]) {
        // 4.242.0: sandbox scenarios wire moduleLink from tools_*.csv (`record.module`), and
        // sbx-hsm-perf-bench moves from Protocol Simulations to HSM / PKCS#11.
        if (tool.id.startsWith(SANDBOX_TOOL_PREFIX)) {
          const rec = TOOL_RECORD_BY_ID[tool.id]
          if (rec?.module) tool.moduleLink = `/learn/${rec.module}`
        }
        if (tool.id === 'sbx-hsm-perf-bench') tool.category = 'HSM / PKCS#11'
        // 26 Dec 2026: the composite certificate label names the published standard, on the card and in its keywords.
        const labels = tool as unknown as Record<string, unknown>
        for (const [field, value] of Object.entries(labels))
          if (Array.isArray(value))
            // eslint-disable-next-line security/detect-object-injection
            labels[field] = value.map((v) =>
              v === 'LAMPS Composite cert'
                ? 'Composite cert (RFC 10073)'
                : v === 'lamps composite cert'
                  ? 'composite cert (rfc 10073)'
                  : v
            )
        // Dec 2026: the SSH simulator lists the NTRU Prime and hybrid-key choices it offers, and
        // no longer asks for shared memory, which its OpenSSH build never used.
        if (tool.id === 'pqc-ssh-sim') {
          const ssh = tool as unknown as {
            algorithms: string[]
            requires: string[]
            intro: { whatYouWillDo: string }
          }
          ssh.algorithms.splice(
            ssh.algorithms.indexOf('PKCS#11'),
            0,
            'SLH-DSA-SHA2-128s',
            'ssh-mldsa44-ed25519',
            'sntrup761x25519-sha512'
          )
          // 19 Dec 2026: the SSH tool runs in Firefox and Safari as well, so it declares nothing.
          ssh.requires = []
          ssh.intro.whatYouWillDo =
            'Pick a PQC KEX (an ML-KEM or NTRU Prime hybrid, or ML-KEM alone) and a host key (ML-DSA, SLH-DSA, the hybrid ssh-mldsa44-ed25519 of OpenSSH 10.6, or a classical key), or use the CNSA 2.0 profile button. Press Run comparison, then compare the classical curve25519 baseline with the PQC run in the Run Log, Wire Packets and Config tabs, or open Show PKCS#11 calls.'
        }
      }
    }
    if (key === 'businessTools') {
      for (const tool of snapshot as { id: string; description: string; category: string }[]) {
        // Owner decision 33 files both KPI tools under Governance & Policy.
        if (tool.id === 'kpi-tracker') tool.category = 'Governance & Policy'
        if (kpiBriefs[tool.id]) tool.description = kpiBriefs[tool.id].brief
      }
    }
    if (key === 'toolRouteMeta') {
      for (const route of snapshot as { path: string; description: string }[]) {
        const id = route.path.replace('/business/tools/', '')
        if (route.path.startsWith('/business/tools/') && kpiBriefs[id]) {
          route.description = kpiBriefs[id].seo // eslint-disable-line security/detect-object-injection
        }
        // 27 Nov 2026 (see the Playground index note above): a sandbox route's search description is
        // drawn from the whole scenario text, not from the old 120-character cut.
        const scenario = SANDBOX_SCENARIOS.find(
          (s) => route.path === `/playground/${SANDBOX_TOOL_PREFIX}${s.id}`
        )
        if (scenario) {
          const full = scenario.useCase
          const cut = full.length > 120 ? `${full.slice(0, 117)}...` : full
          if (!REWORDED_4229.includes(scenario.id))
            expect(route.description, `${route.path}: snapshot is the old cut`).toBe(
              seoDescription(cut)
            )
          route.description = seoDescription(full)
        }
      }
    }
    if (key === 'categories') {
      const list = snapshot as string[]
      list.splice(list.indexOf('OpenSSL Studio') + 1, 0, 'Tokens & APIs')
    }
    if (key === 'toolsByModuleId' || key === 'toolByModuleId') {
      // 20 Dec 2026: the two simulators of the former VPN/IPsec & SSH lesson, one for each new lesson.
      const entries = snapshot as [string, unknown][]
      const at = entries.findIndex(([id]) => id === 'vpn-ssh-pqc')
      const one = (id: string) => (key === 'toolsByModuleId' ? [id] : id)
      entries.splice(at, 1, ['vpn-pqc', one('vpn-sim')], ['ssh-pqc', one('pqc-ssh-sim')])
    }
    // The planner's CSWP 39 reference pointed at a section about something else; corrected 24 December 2026.
    // 2 January 2027 (Business Tools audit W4): align 10 Business Tool CSWP 39-upd1 section/sub-element
    // citations with the publication's §5 strategic-plan activities, §6.1 resource considerations and
    // Fig. 3 Stakeholders label, and remove the absent term 'CBOM' from crypto-cbom-builder's sub-section.
    const cswp39AuditW4: Record<
      string,
      { cswp39ZoneSubElement?: string; cswp39SectionRef?: string; cswp39SubSection?: string }
    > = {
      'crqc-scenario': {
        cswp39SectionRef: '§2.3',
        cswp39SubSection: 'Constant Needs of Transition',
      },
      'breach-simulator': {
        cswp39SectionRef: '§5',
        cswp39SubSection: 'Strategic plan — threat & breach exposure',
      },
      'risk-register': {
        cswp39SectionRef: '§5',
        cswp39SubSection: 'Strategic plan — risk analysis & prioritization',
      },
      'risk-treatment-plan': {
        cswp39SectionRef: '§5',
        cswp39SubSection: 'Strategic plan — risk analysis & prioritization',
      },
      'stakeholder-comms': {
        cswp39ZoneSubElement: 'Stakeholders',
        cswp39SubSection: 'Strategic plan — stakeholder communication',
      },
      'crypto-cbom-builder': {
        cswp39SubSection: 'Technology supply chains & cryptographic asset inventory',
      },
      'crypto-vulnerability-watch': {
        cswp39SectionRef: '§5',
        cswp39SubSection:
          'Identify Gaps — vulnerability management (CVE feeds, library EoL tracking)',
      },
      'skills-team-plan': {
        cswp39SectionRef: '§5',
        cswp39SubSection: 'Strategic plan — workforce & roles',
      },
      'infra-modernization-planner': {
        cswp39SectionRef: '§6.1',
        cswp39SubSection: 'Resource considerations — infrastructure & capacity',
      },
      'refresh-cycle-alignment': {
        cswp39SectionRef: '§5',
        cswp39SubSection: 'Strategic plan — refresh-cycle alignment',
      },
      'accelerated-execution-profile': {
        cswp39SectionRef: '§5',
        cswp39SubSection: 'Strategic plan — contingency & accelerated execution',
      },
    }
    if (key === 'businessTools')
      for (const tool of snapshot as {
        id: string
        cswp39ZoneSubElement?: string
        cswp39SectionRef: string
        cswp39SubSection: string
        goodAnswer?: string
        workedExample?: string
      }[]) {
        const patch = cswp39AuditW4[tool.id]
        if (patch) Object.assign(tool, patch)
        if (tool.id === 'vendor-scorecard') {
          tool.workedExample =
            'Score two cryptographic library vendors on the same six criteria — PQC Algorithm Support, FIPS 140-3 Validation, Hybrid Mode Support, Crypto Agility, Published PQC Roadmap, SBOM/CBOM Delivery — and compare the totals, with the migrate catalog as the evidence for each score.'
        }
        if (tool.id === 'mti-negotiator') {
          tool.goodAnswer =
            'A per-role MTI floor (Signature, KEM/KEX, Hash) that honors your regulatory regime (CNSA 2.0 pure Cat-5 vs ANSSI/BSI mandatory hybrid) and matches the groups both peers actually enable. Confirm the result with a real handshake before deploying.'
          tool.workedExample =
            'Select TLS 1.3 with EU regulated (ANSSI / BSI) or US NSS (CNSA 2.0), compare the recommended Signature, KEM and Hash MTI rows against your standards posture, then test shared client/server TLS 1.3 groups (including X25519MLKEM768 or pure MLKEM1024) under your peer fallback rule.'
        }
      }
    if (key === 'toolsByModuleId')
      for (const entry of snapshot as [string, string[]][])
        if (entry[0] === 'pki-workshop') entry[1] = entry[1].filter((id) => id !== 'hsm-capacity')
    if (key === 'toolByModuleId')
      for (const entry of snapshot as [string, string][])
        if (entry[0] === 'pki-workshop' && entry[1] === 'hsm-capacity') entry[1] = 'pki-workshop'
    if (key === 'toolsByModuleId')
      (snapshot as [string, string[]][]).push(
        ['crypto-agility', ['cacp-kmip']],
        ['crypto-dev-apis', ['openssl-studio']],
        ['hsm-pqc', ['hsm-capacity']]
      )
    if (key === 'toolByModuleId')
      (snapshot as [string, string][]).push(
        ['crypto-agility', 'cacp-kmip'],
        ['crypto-dev-apis', 'openssl-studio'],
        ['hsm-pqc', 'hsm-capacity']
      )
    return snapshot
  }

  it.each(Object.keys(before))('%s is identical to the pre-move snapshot', (key) => {
    if (key === 'toolsByModuleId' || key === 'toolByModuleId') {
      expect(byKey(now[key])).toEqual(byKey(intended(key)))
    } else {
      expect(now[key]).toEqual(intended(key))
    }
  })
  describe('what a learner can keep from a tool', () => {
    const artifactTypes = JSON.parse(
      readFileSync(join(process.cwd(), 'src', 'data', 'toolArtifactTypes.json'), 'utf8')
    ).types as { id: string; meaning: string }[]

    it('has the two output columns in the newest dated file, empty or filled', () => {
      const file = readdirSync(join(process.cwd(), 'src', 'data'))
        .filter((f) => /^tools_\d{8}(_r\d+)?\.csv$/.test(f))
        .sort((a, b) => key(a).localeCompare(key(b)))
        .pop()!
      const header = readFileSync(join(process.cwd(), 'src', 'data', file), 'utf8').split('\n')[0]
      expect(header.split(',')).toEqual(
        expect.arrayContaining(['produces_artifact', 'artifact_type'])
      )
    })

    it('lists each kind once, each with a meaning', () => {
      expect(artifactTypes.map((t) => t.id)).toEqual([
        'document',
        'certificate',
        'key',
        'tls-run',
        'run-record',
        'data-file',
      ])
      for (const t of artifactTypes) expect(t.meaning.length, t.id).toBeGreaterThan(10)
    })

    it('every record carries a kind only when it says it produces one', () => {
      const ids = artifactTypes.map((t) => t.id)
      for (const record of TOOL_RECORDS) {
        if (record.producesArtifact === true) {
          expect(ids, `${record.toolId}: artifactType`).toContain(record.artifactType)
        } else {
          expect(record.artifactType, `${record.toolId}: artifactType`).toBeUndefined()
        }
      }
    })
  })
})
