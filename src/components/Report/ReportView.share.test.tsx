// SPDX-License-Identifier: AGPL-3.0-only
//
// ACCURACY-0708-2: a shared/example /report link must render an EPHEMERAL,
// read-only view — it must never write into the recipient's own persisted
// assessment or persona store, regardless of what the recipient's own state
// already is. (Supersedes the older ACCURACY-0705 fix, which only blocked
// the overwrite when the recipient already had an assessment — leaving the
// no-prior-assessment case still mutating their store on every open.)
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Link } from 'react-router'
import '@testing-library/jest-dom'
import { ReportView } from './ReportView'
import { useAssessmentStore } from '../../store/useAssessmentStore'
import { useAssessmentFormStore } from '../../store/useAssessmentFormStore'
import { useAssessmentResultStore } from '../../store/useAssessmentResultStore'
import { usePersonaStore } from '../../store/usePersonaStore'
import { encodeShareToken, decodeShareToken } from '@/utils/reportShareToken'
import { computeAssessment } from '@/hooks/assessment/orchestrator'
import type { AssessmentInput } from '@/hooks/assessmentTypes'
import { EXAMPLE_REPORT_RESULT } from '@/data/exampleReport'
import { usePageActionsStore } from '@/store/usePageActionsStore'

vi.mock(
  'framer-motion',
  async () => (await import('../../test/mocks/framer-motion')).framerMotionMock
)
const reportContentSpy = vi.fn()
vi.mock('./ReportContent', () => ({
  ReportContent: (props: unknown) => {
    reportContentSpy(props)
    return <div data-testid="report-content" />
  },
}))
vi.mock('./ReportToc', () => ({ ReportToc: () => <div data-testid="report-toc" /> }))
vi.mock('./ReportNextSteps', () => ({
  ReportNextSteps: () => <div data-testid="report-next-steps" />,
}))
vi.mock('@/components/Assess/PersonaSuggestionCard', () => ({
  PersonaSuggestionCard: () => <div data-testid="persona-suggestion-card" />,
}))
vi.mock('@/hooks/useAwarenessScore', () => ({
  useAwarenessScore: () => ({ score: 0, tier: 'novice' }),
}))
vi.mock('@/hooks/useWorkflowPhaseTracker', () => ({ useWorkflowPhaseTracker: () => {} }))

const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({
  useIsMobileShell: mockUseIsMobileShell,
}))

const SAMPLE_INPUT: AssessmentInput = {
  industry: 'Finance & Banking',
  currentCrypto: ['RSA-2048'],
  dataSensitivity: ['high'],
  complianceRequirements: ['PCI DSS'],
  migrationStatus: 'planning',
}
const SAMPLE_RESULT = computeAssessment(SAMPLE_INPUT)

function renderReport(shareToken: string) {
  return render(
    <MemoryRouter initialEntries={[`/report?share=${shareToken}`]}>
      <ReportView />
    </MemoryRouter>
  )
}

/** The report is in the closed section "The full report": open it, then find the report. */
async function reportContent() {
  // Headless inside the simulation: the report is in the page, no section around it.
  const row = await screen
    .findByRole('button', { name: /The full report/ }, { timeout: 600 })
    .catch(() => null)
  if (row && row.getAttribute('aria-expanded') !== 'true') fireEvent.click(row)
  return screen.findByTestId('report-content')
}

describe('ReportView share-link hydration (ACCURACY-0708-2)', () => {
  beforeEach(() => {
    useAssessmentStore.getState().reset()
    usePersonaStore.getState().clearPersona()
    reportContentSpy.mockClear()
  })

  it("renders the sender's exact snapshot, not a recomputed score", async () => {
    const token = encodeShareToken({ result: SAMPLE_RESULT, persona: 'executive' })
    renderReport(token)

    await reportContent()
    const props = reportContentSpy.mock.calls.at(-1)?.[0] as { result: typeof SAMPLE_RESULT }
    expect(props.result).toEqual(SAMPLE_RESULT)
    expect(props.result.riskScore).toBe(SAMPLE_RESULT.riskScore)
  })

  it('never mutates the store when the recipient has no assessment of their own', async () => {
    const token = encodeShareToken({ result: SAMPLE_RESULT, persona: 'executive' })
    renderReport(token)

    await reportContent()
    // The recipient's own store stays exactly as it started — untouched.
    expect(useAssessmentStore.getState().assessmentStatus).toBe('not-started')
    expect(useAssessmentStore.getState().industry).toBe('')
    expect(usePersonaStore.getState().selectedPersona).toBeNull()
  })

  it('never mutates an existing in-progress assessment', async () => {
    const store = useAssessmentStore.getState()
    store.setIndustry('Healthcare')
    store.setCountry('Germany')
    useAssessmentFormStore.getState().setAssessmentStatus('in-progress')

    const token = encodeShareToken({ result: SAMPLE_RESULT, persona: 'executive' })
    renderReport(token)

    await reportContent()
    const after = useAssessmentStore.getState()
    expect(after.industry).toBe('Healthcare')
    expect(after.country).toBe('Germany')
    expect(after.assessmentStatus).toBe('in-progress')
  })

  it('never mutates an already-completed assessment', async () => {
    const store = useAssessmentStore.getState()
    store.setIndustry('Government')
    store.markComplete()
    expect(useAssessmentStore.getState().assessmentStatus).toBe('complete')

    const token = encodeShareToken({ result: SAMPLE_RESULT, persona: 'executive' })
    renderReport(token)

    await reportContent()
    expect(useAssessmentStore.getState().industry).toBe('Government')
  })

  it("never writes the sender's persona into the recipient's persona store", async () => {
    const token = encodeShareToken({ result: SAMPLE_RESULT, persona: 'executive' })
    renderReport(token)

    await reportContent()
    expect(usePersonaStore.getState().selectedPersona).toBeNull()
    // The ephemeral view still gates sections as the sender's persona would.
    const props = reportContentSpy.mock.calls.at(-1)?.[0] as {
      sharedView?: { persona: string | null }
    }
    expect(props.sharedView?.persona).toBe('executive')
  })

  it('shows the read-only snapshot banner and no in-progress banner for a shared view', async () => {
    // Recipient has their own in-progress assessment — the shared view must
    // render on top of it without surfacing the recipient's OWN in-progress
    // banner (that banner is about the recipient's own answers, not the
    // report they're currently looking at).
    useAssessmentFormStore.getState().setAssessmentStatus('in-progress')
    const token = encodeShareToken({ result: SAMPLE_RESULT, persona: 'executive' })
    renderReport(token)

    await screen.findByText(/read-only snapshot/i)
    expect(screen.queryByText(/Assessment in progress/i)).not.toBeInTheDocument()
  })

  it('flags a v1 (pre-snapshot) token as an approximate view', async () => {
    // Simulate an old, already-circulating v1 token by encoding its shape
    // directly (the current encodeShareToken only produces v2 tokens).
    const legacyPayload = {
      v: 1,
      industry: 'Finance & Banking',
      migrationStatus: 'planning',
    }
    const token = btoa(unescape(encodeURIComponent(JSON.stringify(legacyPayload))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
    renderReport(token)

    await screen.findByText(/older share link/i)
    expect(useAssessmentStore.getState().assessmentStatus).toBe('not-started')
  })
})

// BUG FIX (Grade-A remediation Phase 2, top-bar Share correctness —
// pqctoday-priv/grade-a-remediation/PLAN-00-TOP-CONNECTING-PLAN.md §6,
// PLAN-02-CORE-FUNNEL.md): the global top-bar Share button used to pass no
// `url`, so it fell back to `window.location.href` — the bare `/report`
// path when a report is only in local store, not the URL — while the
// SENDER still got a success toast implying the share worked. A recipient
// opening that bare link landed on "No Report Yet". ReportView must
// register the real, token-minting mechanism (`buildReportShareUrl`) with
// `usePageActionsStore`, so the top bar produces a self-contained, fully
// decodable link. (2026-08-27: the report page's own in-page Share button
// was removed in favor of this top-bar-only registration — these tests now
// assert on the registration directly rather than on parity between two
// affordances.)
//
// Renders the RECIPIENT's own live/completed report (not a `?share=` link) —
// `buildReportShareUrl`'s non-shared branch mints a brand-new token from
// `window.location.origin` + `window.location.pathname` (never reads
// `window.location.search`), so, unlike the already-shared case, it doesn't
// depend on MemoryRouter syncing the real `window.location` object (it
// doesn't, in jsdom) — this is also the primary real-world case: a sender
// minting a fresh link for their own report.
function renderOwnReport() {
  useAssessmentResultStore.getState().setResult(SAMPLE_RESULT)
  useAssessmentFormStore.getState().setAssessmentStatus('complete')
  return render(
    <MemoryRouter initialEntries={['/report']}>
      <ReportView />
    </MemoryRouter>
  )
}

describe('ReportView registers the top-bar Share URL (Grade-A remediation Phase 2)', () => {
  beforeEach(() => {
    useAssessmentStore.getState().reset()
    usePersonaStore.getState().clearPersona()
    usePageActionsStore.getState().clearPageActions()
  })

  it('registers a `?share=` token URL (not a bare path) once the report has rendered', async () => {
    renderOwnReport()

    await reportContent()
    const registeredUrl = usePageActionsStore.getState().current?.url
    expect(registeredUrl).toBeDefined()
    expect(registeredUrl).toContain('?share=')
  })

  it('registers a URL that decodes back to the exact rendered result — a fresh visitor would NOT hit "No Report Yet"', async () => {
    renderOwnReport()

    await reportContent()
    const registeredUrl = usePageActionsStore.getState().current?.url
    const tokenParam = new URL(registeredUrl!).searchParams.get('share')
    expect(tokenParam).toBeTruthy()

    // Decoding is exactly what a fresh recipient's browser does on load (see
    // ReportView's hydration effect above) — round-tripping here proves the
    // top-bar link is genuinely loadable, not just URL-shaped. Compared
    // against a JSON round-trip of SAMPLE_RESULT (not SAMPLE_RESULT itself):
    // the token is JSON under the hood, so explicit-`undefined`-valued keys
    // computeAssessment sets (e.g. unset optional fields) never survive
    // encoding either way — that's expected, real behavior, not a bug.
    const decoded = decodeShareToken(tokenParam!)
    expect(decoded).not.toBeNull()
    expect(decoded).toEqual({ v: 2, result: JSON.parse(JSON.stringify(SAMPLE_RESULT)) })
  })

  it("embeds the sender's exact result, matching encodeShareToken's own output shape", async () => {
    renderOwnReport()

    await reportContent()
    const registeredUrl = usePageActionsStore.getState().current?.url
    const registeredToken = new URL(registeredUrl!).searchParams.get('share')!

    const expectedToken = encodeShareToken({ result: SAMPLE_RESULT, persona: null })
    expect(decodeShareToken(registeredToken)).toEqual(decodeShareToken(expectedToken))
  })

  it('clears the registered Share URL on unmount so a later route keeps the generic fallback', async () => {
    const { unmount } = renderOwnReport()

    await reportContent()
    expect(usePageActionsStore.getState().current?.url).toBeDefined()

    unmount()
    expect(usePageActionsStore.getState().current).toBeNull()
  })
})

// The phone shows this same report; the simulation embed (simEmbed) stays headless at any width.
describe('phone shell', () => {
  beforeEach(() => {
    useAssessmentStore.getState().reset()
    usePersonaStore.getState().clearPersona()
    useAssessmentFormStore.setState({
      industry: SAMPLE_INPUT.industry,
      dataSensitivity: SAMPLE_INPUT.dataSensitivity,
      migrationStatus: SAMPLE_INPUT.migrationStatus,
      assessmentStatus: 'complete',
    })
  })

  afterEach(() => {
    mockUseIsMobileShell.mockReturnValue(false)
  })

  it('renders the full report when the phone shell is on and the page is not sim-embedded', async () => {
    mockUseIsMobileShell.mockReturnValue(true)
    render(
      <MemoryRouter initialEntries={['/report']}>
        <ReportView />
      </MemoryRouter>
    )
    expect(await reportContent()).toBeInTheDocument()
  })

  it('still renders the headless embed when simEmbed is true, even if the phone shell is on', async () => {
    mockUseIsMobileShell.mockReturnValue(true)
    render(
      <MemoryRouter initialEntries={['/report']}>
        <ReportView simEmbed />
      </MemoryRouter>
    )
    expect(await reportContent()).toBeInTheDocument()
  })
})

// 2026-09-07 fix: the phone report previously had NO shared/example
// resolution at all — it only ever read the viewer's own live assessment
// store, so a `?share=`/`?example=1` link opened on a phone always landed on
// "No Report Yet" regardless of what the link promised. Flagged by the
// Executive/GRC split plan's mobile acceptance criteria ("fix shared/example
// mobile report resolution... before claiming GRC report parity") but not
// persona-specific — this affects every persona's shared/example links.
describe('mobile shared/example report parity (2026-09-07)', () => {
  beforeEach(() => {
    useAssessmentStore.getState().reset()
    usePersonaStore.getState().clearPersona()
    reportContentSpy.mockClear()
    mockUseIsMobileShell.mockReturnValue(true)
  })

  afterEach(() => {
    mockUseIsMobileShell.mockReturnValue(false)
  })

  it('renders the worked example report on mobile for ?example=1, not "No Report Yet"', async () => {
    render(
      <MemoryRouter initialEntries={['/report?example=1']}>
        <ReportView />
      </MemoryRouter>
    )
    expect(screen.queryByText('No Report Yet')).not.toBeInTheDocument()
    // The example's own result is what the report is drawn from — proof the resolved shared view,
    // not the (empty) live store, drove this screen.
    await reportContent()
    const props = reportContentSpy.mock.calls.at(-1)?.[0] as { result: { riskScore: number } }
    expect(props.result.riskScore).toBe(EXAMPLE_REPORT_RESULT.riskScore)
  })

  it("renders the sender's exact snapshot on mobile for a ?share= token, not the viewer's own empty state", async () => {
    const token = encodeShareToken({ result: SAMPLE_RESULT, persona: 'grc' })
    render(
      <MemoryRouter initialEntries={[`/report?share=${token}`]}>
        <ReportView />
      </MemoryRouter>
    )
    expect(screen.queryByText('No Report Yet')).not.toBeInTheDocument()
    await reportContent()
    const props = reportContentSpy.mock.calls.at(-1)?.[0] as { result: { riskScore: number } }
    expect(props.result.riskScore).toBe(SAMPLE_RESULT.riskScore)
  })

  it('never writes a shared link into the recipient’s own persisted store on mobile either', async () => {
    const token = encodeShareToken({ result: SAMPLE_RESULT, persona: 'grc' })
    render(
      <MemoryRouter initialEntries={[`/report?share=${token}`]}>
        <ReportView />
      </MemoryRouter>
    )
    await reportContent()
    expect(useAssessmentStore.getState().assessmentStatus).toBe('not-started')
    expect(usePersonaStore.getState().selectedPersona).toBeNull()
  })
})

// The old hydration guard ran its decode effect exactly once per mount
// (`hydratedRef`), so tapping a second shared link while ALREADY on /report
// — the common case for a board's "See a finished example" + a teammate's
// direct share link, or simply re-sharing — left the FIRST link's content on
// screen. `useResolvedSharedReport` re-resolves on every distinct
// `searchParams` value instead.
describe('ReportView re-resolves a shared link on a same-route query change', () => {
  beforeEach(() => {
    useAssessmentStore.getState().reset()
    usePersonaStore.getState().clearPersona()
    reportContentSpy.mockClear()
  })

  it('updates from one ?share= token to a different one without remounting', async () => {
    const firstResult = computeAssessment({
      industry: 'Healthcare',
      currentCrypto: ['RSA-2048'],
      dataSensitivity: ['medium'],
      complianceRequirements: [],
      migrationStatus: 'not-started',
    })
    const firstToken = encodeShareToken({ result: firstResult, persona: 'curious' })
    const secondToken = encodeShareToken({ result: SAMPLE_RESULT, persona: 'grc' })

    // A real react-router `<Link>`, clicked via fireEvent — this triggers
    // genuine client-side navigation on the SAME mounted MemoryRouter/history
    // (ReportView itself never unmounts), unlike re-rendering a new
    // <MemoryRouter> element, which would just reset `initialEntries` rather
    // than reproducing an in-app navigation.
    function Harness() {
      return (
        <>
          <Link to={`/report?share=${secondToken}`}>switch</Link>
          <ReportView />
        </>
      )
    }

    render(
      <MemoryRouter initialEntries={[`/report?share=${firstToken}`]}>
        <Harness />
      </MemoryRouter>
    )
    await reportContent()
    const firstProps = reportContentSpy.mock.calls.at(-1)?.[0] as {
      result: { riskScore: number }
    }
    expect(firstProps.result.riskScore).toBe(firstResult.riskScore)

    fireEvent.click(screen.getByText('switch'))

    // A mount-only guard would leave the FIRST token's props in place here —
    // ReportView never unmounts across this navigation, so this only passes
    // if the resolution hook re-ran on the new searchParams value.
    await vi.waitFor(() => {
      const latest = reportContentSpy.mock.calls.at(-1)?.[0] as { result: { riskScore: number } }
      expect(latest.result.riskScore).toBe(SAMPLE_RESULT.riskScore)
    })
  })
})

// Bare /report with no assessment used to be an empty "No Report Yet" page,
// which search engines reported as a soft 404. It now shows the worked
// example under a "sample" banner — to visitors and crawlers alike.
describe('bare /report with no assessment shows the sample report', () => {
  beforeEach(() => {
    useAssessmentStore.getState().reset()
    usePersonaStore.getState().clearPersona()
    reportContentSpy.mockClear()
  })

  afterEach(() => {
    mockUseIsMobileShell.mockReturnValue(false)
  })

  function renderBare(embed = false) {
    return render(
      <MemoryRouter initialEntries={['/report']}>
        <ReportView simEmbed={embed} />
      </MemoryRouter>
    )
  }

  it('renders the worked example with the sample banner, not "No Report Yet"', async () => {
    renderBare()
    await reportContent()
    const props = reportContentSpy.mock.calls.at(-1)?.[0] as {
      result: typeof SAMPLE_RESULT
      sharedView?: { sample?: boolean }
    }
    expect(props.result.riskScore).toBe(EXAMPLE_REPORT_RESULT.riskScore)
    expect(props.result.narrative).not.toMatch(/\b(Your answers|You reported)\b/)
    expect(props.sharedView?.sample).toBe(true)
    expect(screen.getByText(/a sample report for a fictional US bank/)).toBeInTheDocument()
    expect(screen.queryByText('No Report Yet')).not.toBeInTheDocument()
  })

  it('never writes the sample into the visitor’s own store', async () => {
    renderBare()
    await reportContent()
    expect(useAssessmentFormStore.getState().assessmentStatus).toBe('not-started')
    expect(useAssessmentResultStore.getState().lastResult).toBeNull()
  })

  it('keeps the empty state once the visitor has started their own assessment', () => {
    useAssessmentFormStore.getState().setAssessmentStatus('in-progress')
    renderBare()
    expect(screen.queryByText(/a sample report for a fictional US bank/)).not.toBeInTheDocument()
  })

  it('keeps the empty state inside the simulation', () => {
    renderBare(true)
    expect(screen.getByText('No Report Yet')).toBeInTheDocument()
    expect(screen.queryByText(/a sample report for a fictional US bank/)).not.toBeInTheDocument()
  })

  it('shows the same sample, with its banner, on mobile', async () => {
    mockUseIsMobileShell.mockReturnValue(true)
    renderBare()
    expect(await screen.findByText(/a sample report for a fictional US bank/)).toBeInTheDocument()
    expect(screen.queryByText('No Report Yet')).not.toBeInTheDocument()
  })

  it('shows the user own assessment banner (not the fictional US bank sample) once /assess answers are submitted', async () => {
    const form = useAssessmentFormStore.getState()
    form.setIndustry('Healthcare')
    form.setCountry('United States')
    form.toggleCrypto('RSA-2048')
    form.toggleDataSensitivity('high')
    form.setMigrationStatus('planning')
    await useAssessmentStore.getState().markComplete()

    renderBare()
    await reportContent()

    expect(screen.queryByText(/a sample report for a fictional US bank/)).not.toBeInTheDocument()
    expect(
      screen.getByText(/your (fast-track|assessment) report from \d+ of \d+ answers/i)
    ).toBeInTheDocument()
    const props = reportContentSpy.mock.calls.at(-1)?.[0] as {
      sharedView?: { sample?: boolean }
    }
    expect(props.sharedView).toBeUndefined()
  })

  it('uses /report?example=1 (no hardcoded curious persona) for the worked-example link in the empty state', () => {
    usePersonaStore.getState().setPersona('executive')
    useAssessmentFormStore.getState().setAssessmentStatus('in-progress')
    renderBare()

    const link = screen.getByRole('link', { name: /See an example report/i })
    expect(link.getAttribute('href')).toBe('/report?example=1')
    expect(link.getAttribute('href')).not.toContain('share=')
    expect(link.getAttribute('href')).not.toContain('curious')
  })

  it('renders the worked example under the viewer persona when visiting /report?example=1 while in-progress', async () => {
    usePersonaStore.getState().setPersona('executive')
    useAssessmentFormStore.getState().setAssessmentStatus('in-progress')

    render(
      <MemoryRouter initialEntries={['/report?example=1']}>
        <ReportView />
      </MemoryRouter>
    )

    await reportContent()
    const props = reportContentSpy.mock.calls.at(-1)?.[0] as {
      result: { riskScore: number }
      sharedView?: { persona: string | null; sample?: boolean }
    }
    expect(props.result.riskScore).toBe(EXAMPLE_REPORT_RESULT.riskScore)
    expect(props.sharedView?.persona).toBe('executive')
    expect(props.sharedView?.sample).toBe(true)
    expect(screen.queryByText(/Assessment in progress/i)).not.toBeInTheDocument()
  })

  it('shows the sample report (never stale lastResult or in-progress notice) when status is not-started', async () => {
    // Simulate a stale persisted lastResult after status returned to not-started
    useAssessmentResultStore.getState().setResult(SAMPLE_RESULT)
    useAssessmentFormStore.getState().setAssessmentStatus('not-started')

    renderBare()
    await reportContent()

    const props = reportContentSpy.mock.calls.at(-1)?.[0] as {
      result: typeof SAMPLE_RESULT
      sharedView?: { sample?: boolean }
    }
    expect(props.result.riskScore).toBe(EXAMPLE_REPORT_RESULT.riskScore)
    expect(props.result.narrative).not.toMatch(/\b(Your answers|You reported)\b/)
    expect(props.sharedView?.sample).toBe(true)
    expect(screen.queryByText(/Assessment in progress/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/from your answers/i)).not.toBeInTheDocument()
  })

  it('suppresses the fictional US bank sample banner when user has CBOM-derived or pre-filled answers (even if status is not-started)', () => {
    usePersonaStore.getState().setPersona('ops')
    useAssessmentFormStore.setState({
      assessmentStatus: 'not-started',
      currentCrypto: ['RSA-2048'],
      currentCryptoCategories: ['Key Exchange'],
    })

    renderBare()

    expect(screen.queryByText(/a sample report for a fictional US bank/)).not.toBeInTheDocument()
    expect(screen.getByText(/Assessment in progress/i)).toBeInTheDocument()
  })

  it('computes the user own report and suppresses the sample banner when IT Ops pre-filled answers are complete even if status is not-started', async () => {
    usePersonaStore.getState().setPersona('ops')
    useAssessmentFormStore.setState({
      assessmentStatus: 'not-started',
      industry: 'Technology',
      country: 'United States',
      currentCrypto: ['RSA-2048'],
      currentCryptoCategories: ['Key Exchange'],
      dataSensitivity: ['high'],
      migrationStatus: 'planning',
    })

    renderBare()
    await reportContent()

    expect(screen.queryByText(/a sample report for a fictional US bank/)).not.toBeInTheDocument()
    expect(
      screen.getByText(/your (fast-track|assessment) report from \d+ of \d+ answers/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/from your answers/i)).toBeInTheDocument()
  })
})
