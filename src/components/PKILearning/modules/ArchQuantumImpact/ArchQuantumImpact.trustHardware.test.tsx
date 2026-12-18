// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection, security/detect-non-literal-fs-filename, testing-library/no-node-access */
/**
 * Trust Hardware Selector (Architect Quantum Impact, Step 6): citation, wording and render checks.
 *
 * - Every card sentence, grid cell, scenario answer and combine case carries at least one source id,
 *   and each id resolves in the newest Library CSV (the one the app's loader reads). The one
 *   exception is a grid cell of kind 'not-published', which says so and cites nothing.
 * - Tessera text never uses product words, and CMVP certificate 5485 is not linked to either chip.
 */
import { describe, it, expect } from 'vitest'
import { render, screen, within, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import Papa from 'papaparse'
import '@testing-library/jest-dom'
import { hasStandard } from '@/data/standardsRegistry'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { TrustHardwareSelector } from './components/TrustHardwareSelector'
import { SHORT_TITLE_MAX, sourceLabel } from './data/sourceLabel'
import { VENN } from './data/trustHardwareVenn'
import {
  CATEGORY_IDS,
  CATEGORY_NAMES,
  COMBINE_CASES,
  GRID_ROWS,
  SCENARIOS,
  TRUST_CARDS,
  allSourcedUnits,
} from './data/trustHardware'

/**
 * The Library rows for Tessera, Caliptra, the DPUs, the cloud services and the key-release
 * documents are admitted in the same release. Until they are in the newest Library CSV in this
 * checkout, set TRUSTHW_EXTRA_LIBRARY_CSV to a CSV that has them (a newer library_*.csv) to
 * check the ids without copying the file.
 */
function extraLibraryIds(): Set<string> {
  const path = process.env.TRUSTHW_EXTRA_LIBRARY_CSV
  if (!path) return new Set()
  const rows = Papa.parse<Record<string, string>>(readFileSync(path, 'utf8'), { header: true })
  return new Set(rows.data.map((r) => r.reference_id).filter(Boolean))
}

const units = allSourcedUnits()

describe('Trust Hardware Selector data', () => {
  it('has eight cards and a 10-row by 8-column grid', () => {
    expect(TRUST_CARDS).toHaveLength(8)
    expect(CATEGORY_IDS).toEqual([
      'tpm',
      'caliptra',
      'tessera',
      'hardware-hsm',
      'cloud-hsm',
      'confidential-computing',
      'dpu-bought',
      'dpu-cloud',
    ])
    expect(GRID_ROWS).toHaveLength(10)
    for (const row of GRID_ROWS) {
      expect(Object.keys(row.cells).sort()).toEqual([...CATEGORY_IDS].sort())
    }
  })

  it('gives every card, cell, answer and case at least one source id', () => {
    const missing = units.filter((u) => !u.optional && u.sources.length === 0).map((u) => u.where)
    expect(missing).toEqual([])
  })

  it('lets only a "not published" grid cell go without a source', () => {
    for (const row of GRID_ROWS) {
      for (const id of CATEGORY_IDS) {
        const cell = row.cells[id]
        if (cell.sources.length === 0) {
          expect(cell.kind, `${row.id}/${id}`).toBe('not-published')
          expect(cell.text).toMatch(/^Not published/)
        }
        if (cell.kind === 'not-published') {
          expect(cell.text, `${row.id}/${id}`).toMatch(/^Not published/)
        }
      }
    }
  })

  it('resolves every source id in the newest Library CSV', () => {
    const extra = extraLibraryIds()
    const ids = [...new Set(units.flatMap((u) => u.sources))]
    const unresolved = ids.filter((id) => !hasStandard(id) && !extra.has(id))
    expect(
      unresolved,
      `Library ids missing from the newest Library CSV: ${unresolved.join(' | ')}. ` +
        'Rows admitted for this release resolve once the Library data is assembled.'
    ).toEqual([])
  })

  it('keeps every grid cell to a short answer', () => {
    for (const row of GRID_ROWS) {
      for (const id of CATEGORY_IDS) {
        expect(row.cells[id].text.length, `${row.id}/${id}`).toBeLessThan(260)
      }
    }
  })
})

describe('Tessera wording', () => {
  const PRODUCT_WORDS = /\b(ships|shipping|shipped|available|certified|in every server)\b/i
  const tesseraUnits = units.filter(
    (u) =>
      !u.where.includes('ancestor') &&
      (u.where.startsWith('card tessera') ||
        u.where.endsWith('/tessera') ||
        /tessera/i.test(u.text))
  )

  it('collects the Tessera text', () => {
    expect(tesseraUnits.length).toBeGreaterThan(10)
  })

  it('uses no product words in Tessera text', () => {
    const offenders = tesseraUnits.filter((u) => PRODUCT_WORDS.test(u.text)).map((u) => u.where)
    expect(offenders).toEqual([])
  })

  it('describes Tessera as specification and code with no product or certificate yet', () => {
    const card = TRUST_CARDS.find((c) => c.id === 'tessera')!
    expect(card.status).toBe('Specification and code, no product or certificate yet')
    expect(card.sentences.map((s) => s.text).join(' ')).toContain(
      'specification and code, no product or certificate yet'
    )
  })

  it('uses Microsoft’s word "evolution" and keeps ancestor facts in a labelled box', () => {
    const card = TRUST_CARDS.find((c) => c.id === 'tessera')!
    expect(card.sentences.map((s) => s.text)).toContain(
      'Microsoft describes Tessera as an evolution of the Azure Integrated HSM.'
    )
    expect(card.ancestorBox?.title).toBe('About the earlier Azure Integrated HSM')
    const outsideBox = [
      ...card.sentences
        .map((s) => s.text)
        .filter(
          (t) => t !== 'Microsoft describes Tessera as an evolution of the Azure Integrated HSM.'
        ),
      ...GRID_ROWS.map((r) => r.cells.tessera.text),
    ].join(' ')
    expect(outsideBox).not.toMatch(/Azure Integrated/)
  })

  it('labels Tessera targets as requirements or specification, never as measurements', () => {
    for (const row of GRID_ROWS) {
      const cell = row.cells.tessera
      expect(['specified', 'not-published'], row.id).toContain(cell.kind)
    }
  })

  it('does not link CMVP certificate 5485 to either chip', () => {
    expect(units.map((u) => u.text).join(' ')).not.toMatch(/\b5485\b/)
  })
})

describe('Exercises data', () => {
  it('has about eight scenarios, each with one or two accepted kinds and a sourced answer', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(8)
    for (const s of SCENARIOS) {
      expect(s.best.length, s.id).toBeGreaterThanOrEqual(1)
      expect(s.best.length, s.id).toBeLessThanOrEqual(2)
      expect(s.why.sources.length, s.id).toBeGreaterThan(0)
      for (const l of s.lessWell)
        expect(l.sources.length, `${s.id}/${l.category}`).toBeGreaterThan(0)
    }
  })

  it('marks scenarios written for this step as authored, and covers the kinds the Landscape lacks', () => {
    const authored = SCENARIOS.filter((s) => s.origin === 'authored')
    expect(authored.length).toBeGreaterThanOrEqual(3)
    const covered = new Set(
      authored.flatMap((s) => [...s.best, ...s.lessWell.map((l) => l.category)])
    )
    for (const kind of ['confidential-computing', 'tessera', 'caliptra'] as const) {
      expect(covered.has(kind), kind).toBe(true)
    }
    for (const s of SCENARIOS.filter((x) => x.origin === 'landscape')) {
      expect(s.landscapeUseCaseId, s.id).toBeTruthy()
    }
  })

  it('points each Landscape scenario at a real, non-PCI Industry Landscape use case', () => {
    const rows = loadIndustryLandscape().useCases
    for (const s of SCENARIOS.filter((x) => x.origin === 'landscape')) {
      const row = rows.find((r) => r.useCaseId === s.landscapeUseCaseId)
      expect(row, s.id).toBeDefined()
      expect(`${row?.useCaseLabel} ${row?.useCaseId}`, s.id).not.toMatch(/PCI/i)
    }
  })

  it('has the four documented combine cases', () => {
    expect(COMBINE_CASES.map((c) => c.id)).toEqual([
      'caliptra-in-tessera',
      'tpm-and-confidential-vm',
      'key-release',
      'dpu-keys',
    ])
  })

  it('names the key-release services and teaches the DPU limit without claiming an HSM-to-DPU flow', () => {
    const kr = COMBINE_CASES.find((c) => c.id === 'key-release')!
    const text = kr.steps.map((s) => s.text).join(' ')
    expect(text).toMatch(/Azure Key Vault/)
    expect(text).toMatch(/AWS KMS/)
    expect(kr.takeaway.text).toMatch(/not for any cloud HSM or KMS/)
    const dpu = COMBINE_CASES.find((c) => c.id === 'dpu-keys')!
    const dpuText = [...dpu.steps, dpu.takeaway].map((s) => s.text).join(' ')
    expect(dpuText).toMatch(/no standard way to load a wrapped key/)
    expect(dpuText).toMatch(/Do not assume one exists/)
  })
})

function renderStep() {
  return render(
    <MemoryRouter>
      <TrustHardwareSelector />
    </MemoryRouter>
  )
}

describe('TrustHardwareSelector render', () => {
  it('shows the eight cards with their labelled questions and a source line per sentence', () => {
    renderStep()
    for (const card of TRUST_CARDS) {
      const el = screen.getByTestId(`trust-card-${card.id}`)
      expect(within(el).getByRole('heading', { level: 3, name: card.name })).toBeInTheDocument()
    }
    const tessera = screen.getByTestId('trust-card-tessera')
    expect(
      within(tessera).getByText('Specification and code, no product or certificate yet')
    ).toBeInTheDocument()
    expect(within(tessera).getByText('About the earlier Azure Integrated HSM')).toBeInTheDocument()
  })

  it('shows the grid in its own horizontal-scroll container with 10 rows and 8 kinds', () => {
    renderStep()
    fireEvent.click(screen.getByRole('button', { name: 'Side-by-side grid' }))
    const scroller = screen.getByTestId('trust-grid-scroll')
    expect(scroller.className).toContain('overflow-x-auto')
    expect(scroller.querySelectorAll('tbody tr')).toHaveLength(10)
    expect(within(scroller).getAllByRole('columnheader')).toHaveLength(9)
    for (const row of GRID_ROWS) {
      for (const id of CATEGORY_IDS) {
        expect(screen.getByTestId(`grid-cell-${row.id}-${id}`)).toBeInTheDocument()
      }
    }
  })

  it('lists the sources of each grid question in a fold-out under the table', () => {
    renderStep()
    fireEvent.click(screen.getByRole('button', { name: 'Side-by-side grid' }))
    const scroller = screen.getByTestId('trust-grid-scroll')
    expect(within(scroller).queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Sources for “/ })).toHaveLength(GRID_ROWS.length)
    for (const row of GRID_ROWS) {
      const item = screen.getByRole('button', { name: `Sources for “${row.label}”` })
      // Under the table, not above it.
      expect(scroller.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      fireEvent.click(item)
      expect(item).toHaveAttribute('aria-expanded', 'true')
      const panel = document.getElementById(item.getAttribute('aria-controls')!)!
      for (const id of CATEGORY_IDS) {
        const { sources } = row.cells[id]
        if (sources.length === 0) {
          expect(within(panel).getByText(`${CATEGORY_NAMES[id]}: none to cite`)).toBeInTheDocument()
        } else {
          const hrefs = within(panel)
            .getAllByRole('link')
            .map((a) => a.getAttribute('href'))
          for (const src of sources) {
            expect(hrefs).toContain(`/library?ref=${encodeURIComponent(src)}`)
          }
        }
      }
    }
  })

  it('runs "Pick the right one": check, explain, and move on', () => {
    renderStep()
    fireEvent.click(screen.getByRole('button', { name: 'Pick the right one' }))
    const first = SCENARIOS[0]
    expect(screen.getByText(first.title)).toBeInTheDocument()
    const check = screen.getByRole('button', { name: 'Check my answer' })
    expect(check).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Cloud HSM' }))
    fireEvent.click(check)
    const answer = screen.getByTestId('trust-pick-answer')
    expect(within(answer).getByText(/Matches the documented answer/)).toBeInTheDocument()
    expect(within(answer).getByText(/Why the others fit less well/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Next scenario' }))
    expect(screen.getByText(SCENARIOS[1].title)).toBeInTheDocument()
  })

  it('marks a wrong pick as not the documented answer and still explains', () => {
    renderStep()
    fireEvent.click(screen.getByRole('button', { name: 'Pick the right one' }))
    fireEvent.click(screen.getByRole('button', { name: 'Caliptra' }))
    fireEvent.click(screen.getByRole('button', { name: 'Check my answer' }))
    expect(screen.getByText(/Not the documented answer/)).toBeInTheDocument()
  })

  it('runs "How they combine" and reveals what each case teaches', () => {
    renderStep()
    fireEvent.click(screen.getByRole('button', { name: 'How they combine' }))
    fireEvent.click(screen.getByRole('button', { name: 'Case 4' }))
    expect(screen.getByText(/where its keys come from/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'What does this case teach?' }))
    expect(screen.getByText(/Do not assume one exists/)).toBeInTheDocument()
  })

  it('shows the overlap picture by URL, with alt text, lazy loading and a text version', () => {
    renderStep()
    const figure = screen.getByTestId('trust-venn')
    const img = within(figure).getAllByRole('img')[0]
    expect(img).toHaveAttribute('src', VENN.src)
    expect(img.getAttribute('src')).not.toMatch(/^data:/)
    expect(img).toHaveAttribute('alt', VENN.alt)
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('decoding', 'async')
    expect(img).toHaveAttribute('width', String(VENN.width))
    expect(img).toHaveAttribute('height', String(VENN.height))
    expect(within(figure).getByText(VENN.caption)).toBeInTheDocument()
    expect(within(figure).getByText('Read the diagram as text')).toBeInTheDocument()
    expect(within(figure).getByText(VENN.regions[0])).toBeInTheDocument()
  })

  it('opens the picture full size and closes it again', () => {
    renderStep()
    fireEvent.click(screen.getByRole('button', { name: 'View the overlap diagram full size' }))
    const dialog = screen.getByRole('dialog', { name: 'Overlap diagram full view' })
    expect(within(dialog).getByRole('img')).toHaveAttribute('src', VENN.src)
    expect(dialog.querySelector('[data-slot="image-frame"]')).toHaveStyle({
      touchAction: 'pan-x pan-y pinch-zoom',
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

const tableText = () =>
  VENN.tableRows.flatMap((r) => VENN.tableColumns.flatMap((c) => [...r.cells[c.id].lines]))

describe('Overlap picture', () => {
  const file = join(process.cwd(), 'public', VENN.src)

  it('exists as a WebP file served from public/ and is small enough to lazy-load', () => {
    expect(existsSync(file)).toBe(true)
    const bytes = readFileSync(file)
    expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF')
    expect(bytes.subarray(8, 12).toString('ascii')).toBe('WEBP')
    expect(bytes.length).toBeLessThan(400 * 1024)
  })

  it('has width and height attributes that match the file', () => {
    const b = readFileSync(file)
    const kind = b.subarray(12, 16).toString('ascii')
    let w = 0
    let h = 0
    if (kind === 'VP8 ') {
      w = b.readUInt16LE(26) & 0x3fff
      h = b.readUInt16LE(28) & 0x3fff
    } else if (kind === 'VP8X') {
      w = b.readUIntLE(24, 3) + 1
      h = b.readUIntLE(27, 3) + 1
    } else if (kind === 'VP8L') {
      const bits = b.readUInt32LE(21)
      w = (bits & 0x3fff) + 1
      h = ((bits >> 14) & 0x3fff) + 1
    }
    expect({ w, h }).toEqual({ w: VENN.width, h: VENN.height })
  })

  it('shows the post-quantum and PKCS#11 comparison as a table of eight sourced cells', () => {
    const cells = VENN.tableRows.flatMap((r) => VENN.tableColumns.map((c) => r.cells[c.id]))
    expect(cells).toHaveLength(8)
    const extra = extraLibraryIds()
    for (const cell of cells) {
      expect(cell.sources.length).toBeGreaterThan(0)
      for (const id of cell.sources) expect(hasStandard(id) || extra.has(id), id).toBe(true)
    }
    const text = tableText().join(' ')
    expect(text).toContain('AWS CloudHSM: ML-DSA.')
    expect(text).toContain('Azure Managed HSM: no post-quantum public-key types.')
    expect(text).toContain(
      'The SDK README names a Rust SDK, a simulator and an OpenSSL provider; no PKCS#11 interface is described in it'
    )
    expect(text).toContain(
      'Chip requirements list ML-KEM and ML-DSA operations; the SDK is under development and not yet ready for deployment'
    )
    expect(text).toContain(
      'Google: quantum-safe key import into Cloud KMS, supported only for the SOFTWARE protection level'
    )
    expect(text).toContain('Azure Managed HSM: same API as Key Vault')
    expect(text).toContain('Thales, Utimaco and Securosys document it')
    expect(text).toContain('No PKCS#11 found in the TPM documents checked')
  })

  it('keeps unsourced clauses out of the table', () => {
    const text = tableText().join(' ')
    expect(text).not.toMatch(/through an add-on library/i)
    expect(text).not.toMatch(/offered by every vendor listed/i)
    expect(text).not.toMatch(/uses the Key Vault API/i)
    expect(text).not.toMatch(/device commands/i)
    expect(text).not.toMatch(/no PQC key types/i)
    expect(text).not.toMatch(/in the repositories/i)
    expect(text).not.toMatch(/PQC in software only/i)
    const pq = VENN.tableRows.find((r) => r.id === 'pq')!
    expect(pq.cells.traditional.lines.join(' ')).not.toMatch(/Entrust|Utimaco/)
  })

  it('renders the table in its own horizontal-scroll container, with source links', () => {
    renderStep()
    const scroller = screen.getByTestId('trust-venn-table')
    expect(scroller.className).toContain('overflow-x-auto')
    expect(scroller.getAttribute('aria-label')).not.toMatch(/sideways/i)
    expect(
      screen.getByText('Scroll the table sideways to see all four columns.').className
    ).toContain('md:hidden')
    for (const r of VENN.tableRows)
      for (const c of VENN.tableColumns) {
        const cell = within(scroller).getByTestId(`venn-cell-${r.id}-${c.id}`)
        expect(within(cell).getAllByRole('link').length).toBeGreaterThan(0)
        for (const l of r.cells[c.id].lines) expect(within(cell).getByText(l)).toBeInTheDocument()
      }
  })

  it('keeps the table out of the text version of the diagram', () => {
    renderStep()
    const figure = screen.getByTestId('trust-venn')
    const details = within(figure)
      .getByRole('button', { name: /Read the diagram as text/ })
      .closest('[data-fixed-line="expander"]')! as HTMLElement
    expect(within(details).queryByText(/PKCS#11/)).not.toBeInTheDocument()
  })

  it('keeps the text version in step with the picture, with notes and cited sources', () => {
    expect(VENN.caption).toMatch(/Caliptra 2\.2 is the version the Tessera specification requires/)
    expect(VENN.caption).toMatch(/scheduled for release in December 2026/)
    expect(VENN.caption).toMatch(/released it on 15 December 2026/)
    expect(VENN.caption).toMatch(/covers four of the eight kinds/)
    expect(VENN.caption).not.toMatch(/bring-your-own-key/)
    expect(VENN.regions.find((r) => r.startsWith('Traditional and cloud HSMs'))).toMatch(
      /bring your own key/
    )
    expect(VENN.regions.find((r) => r.startsWith('Cloud HSMs only'))).not.toMatch(
      /bring your own key/
    )
    const extra = extraLibraryIds()
    const unresolved = VENN.sources.filter((id) => !hasStandard(id) && !extra.has(id))
    expect(unresolved, `Library ids missing: ${unresolved.join(' | ')}`).toEqual([])
  })

  it('has alt text that says the picture is the diagram only, and a caption that names no tools', () => {
    expect(VENN.alt.length).toBeGreaterThan(40)
    expect(VENN.alt).toMatch(/shows the overlap diagram only/)
    expect(VENN.alt).toMatch(/follows as a table below/)
    expect(VENN.caption).toMatch(/desk comparison of published documents \(November 2026\)/)
    const text = [VENN.alt, VENN.caption, ...VENN.regions, ...tableText()].join(' ')
    expect(text).not.toMatch(/\b(gemini|codex|claude|chatgpt|gpt|midjourney|generated|ai-)\b/i)
    expect(text).not.toMatch(/\b(ships|shipped|shipping|available|certified|in every server)\b/i)
  })
})

describe('sourceLabel', () => {
  it('shows a Library row by its document title, keeping the id as the full label source', () => {
    const l = sourceLabel('RFC 9334')
    expect(l.short).toBe('Remote ATtestation procedureS (RATS) Architecture')
    expect(l.full).toBe(l.short)
  })

  it('drops site-name suffixes and cuts long titles at a word boundary', () => {
    const g = sourceLabel('Cloud-HSM-architecture-Security-Google-Cloud-Documentation')
    expect(g.short).toBe('Cloud HSM architecture')
    const long = sourceLabel('CSA-PQC-Guide-2025')
    expect(long.short.length).toBeLessThanOrEqual(SHORT_TITLE_MAX + 1)
  })

  it('falls back to the id for a row that is not in the Library', () => {
    expect(sourceLabel('No-Such-Row').short).toBe('No-Such-Row')
  })
})
