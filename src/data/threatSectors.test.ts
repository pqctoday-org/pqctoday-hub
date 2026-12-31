// SPDX-License-Identifier: AGPL-3.0-only
/**
 * One list of sectors (`THREAT_SECTORS`) for the threats of both sides, the datasets that share its
 * names, and every link to a sector of the Threats page. A new sector is added to the list on purpose:
 * these tests fail when data or a link uses a name outside it.
 */
import fs from 'node:fs'
import path from 'node:path'
import Papa from 'papaparse'
import { describe, expect, it } from 'vitest'
import { buildingThreats, threatsUrl } from '@/components/World/cityThreats'
import { CITY_BUILDINGS } from '@/components/World/cityBuildings'
import { loadIndustryLandscape } from './industryLandscapeData'
import { threatsIndustryHref } from '@/components/Threats/threatsUrlParams'
import { sectorsFromLink } from '@/components/Threats/threatSectorLink'
import { buildThreatsUrl } from '@/hooks/assessment/generators'
import { BREACH_INDUSTRIES } from '@/components/BusinessCenter/lib/breachIndustries'
import { AVAILABLE_INDUSTRIES } from '@/hooks/assessmentData'
import { INDUSTRY_ICONS } from './regionIndustryOptions'
import { AI_ATTACK_RECORDS } from './aiAttackRecords'
import { INDUSTRY_TO_THREATS_MAP } from './assessmentReferenceData'
import { threatsData } from './threatsData'
import {
  canonicalThreatIndustry,
  CRITICAL_INFRASTRUCTURE_SECTOR,
  isRetiredThreatStatus,
  isThreatSector,
  THREAT_INDUSTRY_ALIASES,
  THREAT_SECTORS,
} from './threatRowRules'

const industryUseCases = loadIndustryLandscape().useCases
const ROOT = path.resolve(__dirname, '../..')
const DATA = path.join(ROOT, 'src/data')

/** The newest file of a dated dataset: the date in its name, then its revision. */
function latestRows(dataset: string): Record<string, string>[] {
  const files = fs
    .readdirSync(DATA)
    .flatMap((name) => {
      const m = /^(.+)_(\d{4})(\d{4})(?:_r(\d+))?\.csv$/.exec(name)
      return m && m[1] === dataset
        ? [{ name, key: Number(m[3] + m[2]) * 1000 + Number(m[4] ?? 0) }]
        : []
    })
    .sort((a, b) => b.key - a.key)
  expect(files.length, dataset).toBeGreaterThan(0)
  return Papa.parse<Record<string, string>>(
    fs.readFileSync(path.join(DATA, files[0].name), 'utf8').trim(),
    { header: true, skipEmptyLines: true }
  ).data
}

const names = (rows: Record<string, string>[], column: string): string[] => [
  ...new Set(
    rows
      // eslint-disable-next-line security/detect-object-injection -- column names of this test
      .flatMap((r) => (r[column] ?? '').split(';'))
      .map((s) => s.trim())
      .filter(Boolean)
  ),
]

describe('the shared sector list', () => {
  it('names each sector once, and every older name leads to one of them', () => {
    expect(new Set(THREAT_SECTORS).size).toBe(THREAT_SECTORS.length)
    for (const [old, now] of Object.entries(THREAT_INDUSTRY_ALIASES)) {
      expect(isThreatSector(old), old).toBe(false)
      expect(isThreatSector(now), old).toBe(true)
    }
    for (const mapped of Object.values(INDUSTRY_TO_THREATS_MAP).flat())
      expect(isThreatSector(mapped), mapped).toBe(true)
  })

  it('holds the sector of every quantum and AI record exactly as the data writes it', () => {
    const quantum = latestRows('quantum_threats_hsm_industries').filter(
      (r) => !isRetiredThreatStatus(r.status)
    )
    expect(quantum.length).toBeGreaterThan(0)
    expect(names(quantum, 'industry').filter((n) => !isThreatSector(n))).toEqual([])
    expect(AI_ATTACK_RECORDS.map((r) => r.industry).filter((n) => !isThreatSector(n))).toEqual([])
  })

  // These datasets use the same names, some of them in the older wording the aliases cover.
  // The product catalog also uses two compliance sectors that no threat record and no sector of the
  // list covers. They are written here so that a third one, or a decision to add these, shows up.
  it.each<[string, string, string[]?]>([
    ['industry_landscape', 'industry'],
    ['industry_market_size', 'industry'],
    ['industry_standards', 'industry'],
    ['leaders', 'industries'],
    ['patents', 'industries'],
    ['timeline', 'industries'],
    ['pqcassessment', 'threat_industries'],
    ['pqc_product_catalog', 'industries', ['Critical Manufacturing', 'Transportation Systems']],
  ])('holds the sectors of %s (%s)', (dataset, column, others = []) => {
    const outside = names(latestRows(dataset), column).filter(
      (n) =>
        !isThreatSector(canonicalThreatIndustry(n)) &&
        !Object.prototype.hasOwnProperty.call(INDUSTRY_TO_THREATS_MAP, n)
    )
    expect(outside.sort()).toEqual(others)
  })
})

describe('links to a sector of the Threats page', () => {
  const LINK = /\/threats\?[^"'`\s\\<>]*?industry=([^"'`&\s\\<>,]*)/g

  function* textFiles(dir: string): Generator<string> {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) yield* textFiles(full)
      else if (/\.(tsx?|jsonl?|csv|md|txt)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name))
        yield full
    }
  }

  const written: { file: string; value: string }[] = []
  const builders = new Set<string>()
  for (const dir of ['src', 'public/data'])
    for (const file of textFiles(path.join(ROOT, dir))) {
      const text = fs.readFileSync(file, 'utf8')
      if (!text.includes('/threats?')) continue
      for (const [, raw] of text.matchAll(LINK)) {
        const rel = path.relative(ROOT, file)
        if (raw.startsWith('$')) builders.add(rel)
        // A Markdown link's own closing bracket is not part of the address; "(IoT)" is.
        else if (raw && raw !== '…')
          written.push({
            file: rel,
            value: decodeURIComponent(
              raw.split(')').length > raw.split('(').length ? raw.replace(/\).*$/, '') : raw
            ),
          })
      }
    }

  const known = (href: string | null | undefined): boolean => {
    const value = new URL(href ?? '', 'https://x.test').searchParams.get('industry')
    const { sectors, unknown } = sectorsFromLink(value)
    return sectors.length > 0 && unknown.length === 0
  }

  it('written in the code or the data all name a sector of the list', () => {
    expect(new Set(written.map((w) => w.value)).size).toBeGreaterThan(20)
    const bad = written.filter(({ value }) => {
      const { sectors, unknown } = sectorsFromLink(value)
      return sectors.length === 0 || unknown.length > 0
    })
    expect(bad).toEqual([])
  })

  it('are built in code only by the functions tested below', () => {
    expect([...builders].sort()).toEqual([
      'src/components/Threats/threatsUrlParams.ts',
      'src/components/World/cityThreats.ts',
      'src/hooks/assessment/generators.ts',
    ])
  })

  it('built from a sector name all name a sector of the list', () => {
    const landscape = [...new Set(industryUseCases.map((u) => u.industry))]
    expect(landscape.length).toBeGreaterThan(0)
    for (const industry of landscape) {
      const href = threatsIndustryHref(industry, threatsData)
      if (href) expect(known(href), industry).toBe(true)
    }
    for (const industry of [...THREAT_SECTORS, ...Object.keys(INDUSTRY_TO_THREATS_MAP)]) {
      const href = buildThreatsUrl(industry)
      if (href !== '/threats') expect(known(href), industry).toBe(true)
    }
    expect(buildThreatsUrl('No such sector')).toBe('/threats')
    for (const b of CITY_BUILDINGS) {
      const cases = industryUseCases.filter((u) => b.useCaseIds.includes(u.useCaseId))
      for (const { industry } of buildingThreats(b, cases).industries)
        expect(known(threatsUrl(industry)), `${b.id}: ${industry}`).toBe(true)
    }
  })

  // Assess and the visitor profile store a shorter list. A name of it covers one or more sectors:
  // Technology, Manufacturing and Energy & Utilities each open several. "Other" covers no sector.
  it('from every name of the shorter Assess and profile list open its sectors', () => {
    expect(AVAILABLE_INDUSTRIES).toContain('Energy & Utilities')
    for (const industry of [
      ...AVAILABLE_INDUSTRIES,
      ...BREACH_INDUSTRIES,
      ...Object.keys(INDUSTRY_ICONS),
    ]) {
      const { sectors, unknown } = sectorsFromLink(industry)
      if (industry === 'Other') {
        expect(buildThreatsUrl(industry)).toBe('/threats')
        continue
      }
      expect(unknown, industry).toEqual([])
      expect(sectors.length, industry).toBeGreaterThan(0)
      expect(known(buildThreatsUrl(industry)), industry).toBe(true)
    }
    const energy = new URL(buildThreatsUrl('Energy & Utilities'), 'https://x.test')
    expect(energy.searchParams.get('industry')?.split(',')[0]).toBe(CRITICAL_INFRASTRUCTURE_SECTOR)
  })

  it('in an older name, a slug or the Assess page name open the sector of today', () => {
    expect(sectorsFromLink('Aerospace / Aviation').sectors).toEqual([
      'Aerospace / Aviation / Space',
    ])
    expect(sectorsFromLink('Critical Infrastructure / Energy').sectors).toEqual([
      CRITICAL_INFRASTRUCTURE_SECTOR,
    ])
    expect(sectorsFromLink('energy-critical-infrastructure').sectors).toEqual([
      CRITICAL_INFRASTRUCTURE_SECTOR,
    ])
    expect(sectorsFromLink('Critical Infrastructure / OT').sectors).toEqual([
      CRITICAL_INFRASTRUCTURE_SECTOR,
    ])
    expect(sectorsFromLink('Cross-Industry / HSM').sectors).toEqual(['Hardware Security Modules'])
    expect(sectorsFromLink('Healthcare').sectors).toContain('Healthcare / Pharmaceutical')
    expect(sectorsFromLink('Nonsense')).toEqual({ sectors: [], unknown: ['Nonsense'] })
  })
})
