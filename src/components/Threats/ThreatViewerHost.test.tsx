// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { useBookmarkStore } from '@/store/useBookmarkStore'
import { threatsData, type ThreatItem } from '@/data/threatsData'
import { threatSourceRecord } from '@/data/threatSourceRecord'
import { MANIFESTS } from '@/components/PKILearning/manifest/registry'
import { SOC_LEARN_MODULE_HREF, SOC_LEARN_MODULE_ID } from '@/data/socQuantumPlaybook'
import { ThreatViewerHost } from './ThreatViewerHost'
import { buildEndorsementUrl, buildFlagUrl } from '@/utils/endorsement'

// Claim-ledger fixture: CAV-UND undeterminable, CAV-CON contradicted, CAV-SUP supported;
// LIN-1 a confirmed source with 2 of 3 claims supported.
vi.mock('@/data/threatClaimStatus', async () => {
  const actual = await vi.importActual<typeof import('@/data/threatClaimStatus')>(
    '@/data/threatClaimStatus'
  )
  const fixture = {
    rows: {
      'CAV-UND': {
        claims: { threat_description: { verdict: 'undeterminable', decidedAt: '2026-09-16' } },
      },
      'CAV-CON': {
        claims: { threat_description: { verdict: 'contradicted', decidedAt: '2026-09-16' } },
      },
      'CAV-SUP': {
        claims: { threat_description: { verdict: 'supported', decidedAt: '2026-09-16' } },
      },
      'LIN-1': {
        claims: {
          main_source: { verdict: 'MATCH' },
          threat_description: { verdict: 'supported' },
          crypto_at_risk: { verdict: 'supported' },
          pqc_replacement: { verdict: 'undeterminable' },
        },
      },
    },
  }
  return {
    ...actual,
    getSourceCaveat: (id: string) => actual.sourceCaveatFor(id, fixture),
    getThreatLineage: (id: string) => actual.lineageFor(id, fixture),
  }
})

vi.mock('@/utils/endorsement', async () => {
  const actual = await vi.importActual<typeof import('@/utils/endorsement')>('@/utils/endorsement')
  return {
    ...actual,
    buildEndorsementUrl: vi.fn(actual.buildEndorsementUrl),
    buildFlagUrl: vi.fn(actual.buildFlagUrl),
  }
})

function threat(partial: Partial<ThreatItem>): ThreatItem {
  return {
    industry: 'Finance & Banking',
    threatId: 'TEST-001',
    description: 'A test threat.',
    criticality: 'High',
    cryptoAtRisk: 'TLS key exchange, encrypted archives',
    pqcReplacement: 'ML-KEM-768',
    mainSource: 'Test Source',
    sourceUrl: '',
    relatedModules: [],
    threatClass: 'hndl',
    ...partial,
  }
}

function renderDialog(t: ThreatItem, onClose = vi.fn(), onJumpToHorizon = vi.fn()) {
  return render(
    <MemoryRouter>
      <ThreatViewerHost threat={t} onClose={onClose} onJumpToHorizon={onJumpToHorizon} />
    </MemoryRouter>
  )
}

describe('ThreatViewerHost — Detection & Response (UX-1 / UX-2)', () => {
  it('explains site priority and distinguishes component maturity from deployment maturity', () => {
    renderDialog(threat({}))
    expect(screen.getByText(/Why this site priority:/i)).toBeInTheDocument()
    expect(screen.getByText(/does not measure likelihood/i)).toBeInTheDocument()
    expect(screen.getByText(/standardized components are named/i)).toBeInTheDocument()
    expect(screen.getByText(/deployment pattern is not verified/i)).toBeInTheDocument()
  })

  it('labels the site-mapped material as educational and does not render unproven generated enrichment', () => {
    renderDialog(threat({}))
    expect(screen.getByText(/Educational Detection & Response Examples/i)).toBeInTheDocument()
    expect(screen.getByText(/from the self-published/i)).toBeInTheDocument()
    // The framework it quotes is one click away.
    expect(
      screen.getByRole('link', { name: 'Applied Quantum PQC Migration Framework v3.0' })
    ).toHaveAttribute('href', expect.stringMatching(/^\/library\?/))
    expect(screen.queryByText('Threat Analysis')).not.toBeInTheDocument()
  })
  it('lists the source use cases for a decrypt-later threat, each with its v3.0 page', () => {
    renderDialog(threat({}))
    expect(screen.getByText('Hybrid Downgrade Detection')).toBeInTheDocument()
    expect(screen.getByText('Cryptographic Drift Monitoring')).toBeInTheDocument()
    expect(
      screen.getByText('Exfiltration Detection Weighted by Confidentiality Horizon')
    ).toBeInTheDocument()
    expect(screen.queryByText('Certificate Lifecycle Anomalies')).not.toBeInTheDocument()
    expect(
      screen.getByText(/Applied Quantum PQC Migration Framework v3\.0, p\. 218/)
    ).toBeInTheDocument()
  })

  it('points CRQC tracking at the Horizon section instead of listing it as a use case', () => {
    const onJumpToHorizon = vi.fn()
    renderDialog(threat({}), vi.fn(), onJumpToHorizon)
    const link = screen.getByRole('link', { name: 'CRQC Threat Horizon' })
    expect(link).toHaveAttribute('href', '#crqc-threat-horizon')
    fireEvent.click(link)
    expect(onJumpToHorizon).toHaveBeenCalled()
  })

  it('follows the reviewed class — never "could not be determined" (ruling R1)', () => {
    // Encryption keywords, reviewed forge-later: the forge-later use cases show.
    renderDialog(threat({ threatClass: 'hnfl' }))
    expect(screen.queryByText(/could not be determined/)).not.toBeInTheDocument()
    expect(screen.getByText('Certificate Lifecycle Anomalies')).toBeInTheDocument()
    expect(screen.queryByText('Hybrid Downgrade Detection')).not.toBeInTheDocument()
  })

  it('Response tab shows the source playbooks with pages — no invented playbooks', () => {
    renderDialog(threat({}))
    fireEvent.click(screen.getByRole('tab', { name: /Incident Response/ }))
    const panel = screen.getByRole('tabpanel')
    expect(
      within(panel).getByText('Playbook 2: Confirmed Hybrid Downgrade Attack')
    ).toBeInTheDocument()
    expect(
      within(panel).getByText('Playbook 1: PQC Algorithm Vulnerability Disclosure')
    ).toBeInTheDocument()
    expect(within(panel).getByText(/p\. 226/)).toBeInTheDocument()
    expect(within(panel).queryByText(/Decrypt-Later Exposure Response/)).not.toBeInTheDocument()
    expect(within(panel).queryByText(/Manual Triage/)).not.toBeInTheDocument()
  })

  it('omits the hybrid-downgrade playbook for a forge-later threat', () => {
    renderDialog(
      threat({ cryptoAtRisk: 'ECDSA firmware signing certificate', threatClass: 'hnfl' })
    )
    fireEvent.click(screen.getByRole('tab', { name: /Incident Response/ }))
    expect(screen.queryByText(/Confirmed Hybrid Downgrade Attack/)).not.toBeInTheDocument()
    expect(screen.getByText(/Emergency Algorithm Rotation/)).toBeInTheDocument()
  })

  it('the playbook link opens a registered Learn module route, not the non-existent /business tool', () => {
    renderDialog(threat({}))
    fireEvent.click(screen.getByRole('tab', { name: /Incident Response/ }))
    const link = screen.getByRole('link', { name: /Learn: SOC Implementation for PQC/ })
    expect(link).toHaveAttribute('href', SOC_LEARN_MODULE_HREF)
    expect(link.getAttribute('href')).not.toMatch(/\/business/)
    const routable = MANIFESTS.filter((m) => m.load).map((m) => `/learn/${m.id}`)
    expect(routable).toContain(`/learn/${SOC_LEARN_MODULE_ID}`)
    expect(routable).toContain(link.getAttribute('href'))
  })
})

describe('ThreatViewerHost — blank fields and internal notes (UX-5 / UX-6 / UX-12)', () => {
  it('shows "Not yet specified" for blank at-risk and PQC fields, and Unrated criticality', () => {
    renderDialog(threat({ criticality: 'Unrated', cryptoAtRisk: '', pqcReplacement: '' }))
    expect(screen.getAllByText('Not yet specified')).toHaveLength(2)
    expect(screen.getAllByText('Unrated').length).toBeGreaterThan(0)
  })

  it('never renders the internal data_quality_notes maintenance log', () => {
    renderDialog(
      threat({
        peerReviewed: 'yes',
        dataQualityNotes:
          'Maintenance note: merged from the intake queue; wording revised by the data team.',
      })
    )
    expect(screen.queryByText(/Data quality notes/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Maintenance note/)).not.toBeInTheDocument()
    expect(screen.queryByText(/intake queue/)).not.toBeInTheDocument()
    // The rest of the evidence panel still renders.
    expect(screen.getAllByText('Evidence').length).toBeGreaterThan(0)
  })
})

describe('ThreatViewerHost — shareable links (UX-3)', () => {
  it('Endorse and Flag (in the more-actions menu) link back with ?open=, the parameter the page reads', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null)
    renderDialog(threat({ threatId: 'FIN-007' }))
    fireEvent.click(screen.getByRole('button', { name: 'More actions' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Endorse' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Flag' }))
    expect(open).toHaveBeenCalledTimes(2)
    const pageUrls = [
      ...vi.mocked(buildEndorsementUrl).mock.calls,
      ...vi.mocked(buildFlagUrl).mock.calls,
    ].map(([opts]) => opts.pageUrl)
    expect(pageUrls.length).toBeGreaterThanOrEqual(2)
    for (const url of pageUrls) expect(url).toBe('/threats?open=FIN-007')
    open.mockRestore()
  })

  it('Copy link copies the universal address of the record', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    renderDialog(threat({ threatId: 'FIN-007' }))
    fireEvent.click(screen.getByRole('button', { name: /Copy link/ }))
    await vi.waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/go/FIN-007`)
    )
  })
})

describe('ThreatViewerHost — source caveat (claim ledger)', () => {
  const caveat =
    /doesn't itself state the quantum-specific points above — those are our analysis\. \(checked 16 Sep 2026\)/

  it('shows the caveat with its date when the description verdict is undeterminable', () => {
    renderDialog(threat({ threatId: 'CAV-UND', sourceUrl: 'https://example.org' }))
    expect(screen.getByText(caveat)).toBeInTheDocument()
  })

  it('shows the same caveat for "contradicted" — never that the source disagrees', () => {
    renderDialog(threat({ threatId: 'CAV-CON', sourceUrl: 'https://example.org' }))
    expect(screen.getByText(caveat)).toBeInTheDocument()
    expect(screen.queryByText(/contradict|disagree/i)).not.toBeInTheDocument()
  })

  it('no caveat when supported, or when the row has no verdict', () => {
    renderDialog(threat({ threatId: 'CAV-SUP', sourceUrl: 'https://example.org' }))
    expect(screen.queryByText(/those are our analysis/)).not.toBeInTheDocument()
  })

  it('no caveat for a row absent from the ledger', () => {
    renderDialog(threat({ threatId: 'NOT-IN-LEDGER', sourceUrl: 'https://example.org' }))
    expect(screen.queryByText(/those are our analysis/)).not.toBeInTheDocument()
  })
})

describe('ThreatViewerHost — Evidence panel shows lineage, not scores (ruling R2 / UX-4)', () => {
  it('shows source identity and the claims checked — never confidence or accuracy', () => {
    renderDialog(
      threat({
        threatId: 'LIN-1',
        sourceUrl: 'https://example.org',
        confidenceScore: 87,
        accuracyPct: 92,
        lastVerified: '2026-09-20',
      })
    )
    expect(
      screen.getByText('We confirmed that the link opens the document named here.')
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        '3 claims checked against the source; 2 found there, 1 not found there (our own analysis).'
      )
    ).toBeInTheDocument()
    expect(screen.getByText('Record last checked on 20 Sep 2026')).toBeInTheDocument()
    expect(screen.queryByText(/confidence score|accuracy/i)).not.toBeInTheDocument()
    expect(screen.queryByText('92%')).not.toBeInTheDocument()
    expect(screen.queryByText('87')).not.toBeInTheDocument()
  })

  it('says "not yet confirmed" for a row the ledger has not matched, and omits last verified when absent', () => {
    renderDialog(threat({ threatId: 'NOT-IN-LEDGER', sourceUrl: 'https://example.org' }))
    expect(screen.getByText('The source document is not yet confirmed.')).toBeInTheDocument()
    expect(
      screen.getByText('Its three main claims are not yet checked one by one against the source.')
    ).toBeInTheDocument()
    expect(screen.queryByText(/Record last checked/)).not.toBeInTheDocument()
  })

  it('shows peer review and vetting body as plain facts, only when present', () => {
    renderDialog(
      threat({
        threatId: 'LIN-1',
        sourceUrl: 'https://example.org',
        peerReviewed: 'yes',
        vettingBody: ['IETF', 'NIST'],
      })
    )
    expect(screen.getByText('Peer reviewed: yes')).toBeInTheDocument()
    expect(screen.getByText('Reviewed or issued by: IETF; NIST')).toBeInTheDocument()
  })

  it('omits peer review and vetting body when the row has none', () => {
    renderDialog(threat({ threatId: 'LIN-1', sourceUrl: 'https://example.org' }))
    expect(screen.queryByText(/Peer reviewed:/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Reviewed or issued by:/)).not.toBeInTheDocument()
  })

  it('labels a mirror copy with the original publisher', () => {
    renderDialog(
      threat({
        mainSource: 'PCI DSS v4.0.1',
        sourceUrl: 'https://mirror.example.org/pci.pdf',
        sourceMirrorOf: 'PCI Security Standards Council',
      })
    )
    const link = screen.getByRole('link', { name: /PCI DSS v4\.0\.1/ })
    expect(link).toHaveTextContent('(mirror of PCI Security Standards Council)')
  })
})

describe('ThreatViewerHost — actions and CTA (UX-19)', () => {
  it('Ask Assistant, Copy link and Close carry visible text labels, not icons alone', () => {
    renderDialog(threat({}))
    for (const label of ['Ask Assistant', 'Copy link', 'Close']) {
      expect(screen.getByRole('button', { name: new RegExp(label) })).toHaveTextContent(label)
    }
  })

  it('shows the severity chip with its word, and the title taken from the summary says so', () => {
    renderDialog(threat({ criticality: 'High' }))
    expect(screen.getAllByText('High').length).toBeGreaterThan(0)
    expect(screen.getByText('Title taken from the summary.')).toBeInTheDocument()
  })

  it('uses the title field when the record has one', () => {
    renderDialog(threat({ title: 'Harvested bank archives' }))
    expect(screen.getByRole('heading', { name: 'Harvested bank archives' })).toBeInTheDocument()
    expect(screen.queryByText('Title taken from the summary.')).not.toBeInTheDocument()
  })

  beforeEach(() => {
    useBookmarkStore.setState({ myThreats: [] })
  })

  it('renders NextAction linking to /assess and Evidence inside Source & trust', () => {
    renderDialog(threat({}))
    expect(screen.getByRole('link', { name: /Run the PQC Risk Assessment/i })).toHaveAttribute(
      'href',
      '/assess'
    )
    expect(screen.getByRole('heading', { name: /Source & trust/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Evidence/i })).toBeInTheDocument()
  })

  it('reflects bookmark state on the Save button and still opens a source whose address is under review', () => {
    renderDialog(
      threat({
        threatId: 'FIN-001',
        sourceUrl: 'https://example.org/review',
        sourceUrlQuality: 'url_needs_review',
      })
    )
    expect(screen.getByRole('link', { name: /Open cited source/i })).toHaveAttribute(
      'href',
      'https://example.org/review'
    )
    const saveBtn = screen.getByRole('button', { name: /Save/i })
    expect(saveBtn).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(saveBtn)
    expect(saveBtn).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(saveBtn)
    expect(saveBtn).toHaveAttribute('aria-pressed', 'false')
  })
})

describe('ThreatViewerHost — controlled Detection / Response tab (?threattab=)', () => {
  it('opens on the tab it is given and reports tab clicks', () => {
    const onDetailTabChange = vi.fn()
    render(
      <MemoryRouter>
        <ThreatViewerHost
          threat={threat({})}
          onClose={vi.fn()}
          detailTab="response"
          onDetailTabChange={onDetailTabChange}
        />
      </MemoryRouter>
    )
    expect(screen.getByRole('tab', { name: /Incident Response/ })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.queryByText('Hybrid Downgrade Detection')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: /Detection \/ SOC/ }))
    expect(onDetailTabChange).toHaveBeenCalledWith('detection')
  })

  it('without the prop, keeps its own tab state starting on Detection', () => {
    renderDialog(threat({}))
    expect(screen.getByRole('tab', { name: /Detection \/ SOC/ })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    fireEvent.click(screen.getByRole('tab', { name: /Incident Response/ }))
    expect(screen.getByRole('tab', { name: /Incident Response/ })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })
})

describe('ThreatViewerHost — opening, sources and links', () => {
  it('opens at the top although the tab bar below scrolls its tab into view', () => {
    const own = Element.prototype.scrollIntoView
    // What a browser does with a tab that is below the fold of the viewer.
    Element.prototype.scrollIntoView = function (this: Element) {
      const scroller = this.closest('[data-slot="V6"]')?.parentElement
      if (scroller) scroller.scrollTop = 700
    }
    try {
      renderDialog(threat({}))
      const scroller = document.querySelector('[data-slot="V6"]')?.parentElement
      expect(scroller).toBeTruthy()
      expect(scroller?.scrollTop).toBe(0)
    } finally {
      Element.prototype.scrollIntoView = own
    }
  })

  it('links the Library record of its own source and never says that nothing is linked', () => {
    const aero = threatsData.find((t) => t.threatId === 'AERO-009')!
    renderDialog(aero)
    const own = threatSourceRecord(aero)!.record
    expect(within(screen.getByTestId('threat-source-record')).getByRole('link')).toHaveAttribute(
      'href',
      own.deepLink
    )
    expect(screen.queryByText(/No linked records yet/)).not.toBeInTheDocument()
  })

  it('does not say "not yet confirmed" beside a review date', () => {
    renderDialog(threat({ lastVerified: '2026-12-31', sourceSaved: true }))
    expect(screen.queryByText(/not yet confirmed/)).not.toBeInTheDocument()
    expect(
      screen.getByText(
        'We keep a copy of the source and read the record against it. We have not separately confirmed that the link opens the document named here.'
      )
    ).toBeVisible()
  })

  it('lists no classical algorithm among the pitfalls of the replacement', () => {
    renderDialog(threat({ pqcReplacement: 'Migrate from ECDSA to ML-DSA; keep AES-256.' }))
    expect(screen.getByText('ML-DSA / Dilithium')).toBeInTheDocument()
    expect(screen.queryByText(/\(Classical\)/)).not.toBeInTheDocument()
  })
})
