// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { pageManuals, type PageId } from './userManualData'
import { ROUTE_PAGE_ID, pageIdForNestedRoute } from './routePageMeta'
import { INDEX_CATEGORIES } from '@/components/Playground/cryptoLabMeta'
import { STEP_META, TRACK_INFO } from '@/components/Assess/redesign/assessFlowModel'
import { DOMAIN_META } from '@/components/Assess/redesign/tones'
import { REPORT_SECTION_LABELS } from './reportSectionToCswp39'
import { CSWP39_ZONE_DETAILS, CSWP39_ZONE_ORDER } from './cswp39ZoneData'
import { MODULE_TRACKS } from '@/components/PKILearning/moduleData'
import {
  TOTAL_MODULE_COUNT,
  TRACK_COUNT,
} from '@/components/PKILearning/redesign/learnRedesign.helpers'

// The text of one guide: its summary, every section and every tip.
function guideText(id: PageId): string {
  // eslint-disable-next-line security/detect-object-injection -- id is a closed PageId union
  const m = pageManuals[id]
  return [m.summary, ...m.sections.flatMap((s) => [s.heading, s.body]), ...(m.tips ?? [])].join(
    '\n'
  )
}

const NUMBER_WORDS: Record<number, string> = {
  6: 'six',
  7: 'seven',
  8: 'eight',
  9: 'nine',
  10: 'ten',
  11: 'eleven',
  12: 'twelve',
}

describe('the Risk Assessment guide matches the questions the wizard asks', () => {
  const text = guideText('assess')

  it('names every question the wizard asks', () => {
    for (const meta of Object.values(STEP_META)) {
      expect(text, `question "${meta.label}"`).toContain(meta.label)
    }
  })

  it('names the question groups the step rail shows', () => {
    for (const domain of Object.values(DOMAIN_META)) {
      expect(text, `group "${domain.label}"`).toContain(domain.label)
    }
  })

  it('states the real question count and length of each track', () => {
    expect(text).toContain(
      `${TRACK_INFO.quick.label} (${TRACK_INFO.quick.count} questions, about ${TRACK_INFO.quick.minutes} minutes)`
    )
    expect(text).toContain(
      `${TRACK_INFO.comprehensive.label} (${TRACK_INFO.comprehensive.count} questions, about ${TRACK_INFO.comprehensive.minutes} minutes)`
    )
  })

  it('describes the index as a modelled priority aid, not a measurement', () => {
    expect(text).toMatch(/not a measured risk probability/)
  })
})

describe('the Readiness Report guide matches the report', () => {
  const text = guideText('report')

  it('names every report section', () => {
    for (const label of Object.values(REPORT_SECTION_LABELS)) {
      expect(text, `section "${label}"`).toContain(label)
    }
  })

  it('names the four index categories', () => {
    for (const category of [
      'Quantum Exposure',
      'Migration Complexity',
      'Regulatory Pressure',
      'Organizational Readiness',
    ]) {
      expect(text).toContain(category)
    }
  })

  it('shares reports by token and calls the old per-parameter links approximate', () => {
    expect(text).toContain('?share=')
    expect(text).toMatch(/approximate/)
  })
})

describe('the Command Center guide matches the page', () => {
  const text = guideText('business-center')

  it('names every zone of the plan', () => {
    for (const zone of CSWP39_ZONE_ORDER) {
      // eslint-disable-next-line security/detect-object-injection -- zone is a closed union
      expect(text, `zone ${zone}`).toContain(CSWP39_ZONE_DETAILS[zone].title)
    }
  })

  it('says the plan has as many zones as the page shows', () => {
    const word = NUMBER_WORDS[CSWP39_ZONE_ORDER.length]
    expect(word).toBeDefined()
    expect(text).toContain(`${word} zones`)
  })

  it('no longer promises the earlier five sections or a rich-text editor', () => {
    expect(text).not.toMatch(/five sections/i)
    expect(text).not.toMatch(/rich text/i)
    expect(text).not.toContain('Vendor/Supply Chain')
  })
})

describe('the Learning Center guide matches the module inventory', () => {
  const text = guideText('learn')

  it('states the number of modules the Learn page counts', () => {
    expect(text).toContain(`${TOTAL_MODULE_COUNT} modules`)
  })

  it('states the number of tracks and names every one', () => {
    // eslint-disable-next-line security/detect-object-injection -- a small numeric count
    const word = NUMBER_WORDS[TRACK_COUNT]
    expect(word).toBeDefined()
    expect(text).toContain(`${word} tracks`)
    for (const { track } of MODULE_TRACKS) {
      expect(text, `track "${track}"`).toContain(track)
    }
  })

  it('names the four views of the Learn page', () => {
    for (const view of ['Your journey', 'Recommended order', 'All modules', 'Guided routing']) {
      expect(text).toContain(view)
    }
  })
})

describe('the FAQ guide describes search as the page does', () => {
  it('says a question must contain every typed word, not any of them', () => {
    const text = guideText('faq')
    expect(text).toMatch(/every word you type/)
    expect(text).not.toMatch(/match any word/i)
  })
})

describe('the Migration Workbench guide describes the catalogue without a product count', () => {
  const text = guideText('migrate')

  it('does not call the whole catalogue PQC-ready or quote a fixed product count', () => {
    expect(text).not.toMatch(/\d+\+\s*PQC-ready/)
    expect(text).not.toMatch(/PQC-ready software products/)
    expect(text).toContain('each with its own PQC status')
  })
})

describe('Page Guide route coverage and completeness', () => {
  it('maps every PageId in pageManuals to at least one route in ROUTE_PAGE_ID', () => {
    const mapped = new Set(Object.values(ROUTE_PAGE_ID))
    for (const id of Object.keys(pageManuals) as PageId[]) {
      expect(mapped.has(id), `orphaned manual "${id}"`).toBe(true)
    }
  })

  it('resolves nested Learn, Playground, and Business Tools routes to their parent guide', () => {
    expect(pageIdForNestedRoute('/learn/pqc-101')).toBe('learn')
    expect(pageIdForNestedRoute('/playground/hsm')).toBe('playground')
    expect(pageIdForNestedRoute('/playground/docker')).toBe('playground')
    expect(pageIdForNestedRoute('/business/tools/roi')).toBe('business-center')
  })

  it('gives every guide at least one related Hub link', () => {
    for (const [id, manual] of Object.entries(pageManuals)) {
      expect(manual.relatedLinks?.length ?? 0, `relatedLinks for "${id}"`).toBeGreaterThan(0)
    }
  })
})

describe('Page Guide accuracy guards across redesigned pages', () => {
  it('Compliance describes the six current views and drops Eight Views', () => {
    const text = guideText('compliance')
    expect(text).toMatch(/six views/i)
    expect(text).not.toMatch(/eight views/i)
    for (const label of [
      'Rules & standards',
      'Sources & practices',
      'Certified products',
      'Progress & landscape',
      'For you',
      'CSWP.39 agility',
    ]) {
      expect(text, `Compliance tab "${label}"`).toContain(label)
    }
  })

  it('Playground matches the live index category count and includes Developer Sandbox', () => {
    const text = guideText('playground')
    expect(text).toContain(`${INDEX_CATEGORIES.length} index categories`)
    expect(text).toContain('/playground/docker')
    expect(text).not.toMatch(/7 categories/i)
  })

  it('OpenSSL Studio covers Learn, Explore, and Workbench tabs', () => {
    const text = guideText('openssl-studio')
    for (const tab of ['Learn', 'Explore', 'Workbench']) {
      expect(text, `OpenSSL tab "${tab}"`).toContain(tab)
    }
  })

  it('Library describes Rows, Cards, and Table views without stale Tree Table copy', () => {
    const text = guideText('library')
    expect(text).toContain('Rows')
    expect(text).toContain('Cards')
    expect(text).toContain('Table')
    expect(text).not.toContain('Tree Table')
    expect(text).not.toContain('Show all documents')
  })

  it('Community (Leaders) describes all four views', () => {
    const text = guideText('leaders')
    for (const view of ['Rows', 'Cards', 'Table', 'By sector']) {
      expect(text, `Leaders view "${view}"`).toContain(view)
    }
  })

  it('Threats describes the Record Viewer and canonical params', () => {
    const text = guideText('threats')
    expect(text).toContain('Record Viewer')
    expect(text).toContain('?severity=')
    expect(text).toContain('?open=')
    expect(text).not.toMatch(/Click any threat card to expand/i)
  })

  it('Learn no longer promises pop-up achievement toasts (R-Restraint)', () => {
    expect(guideText('learn')).not.toMatch(/toast appears when you unlock/i)
  })

  it('Command Center guide also documents Business Tools (/business/tools)', () => {
    expect(guideText('business-center')).toContain('/business/tools')
  })
})
