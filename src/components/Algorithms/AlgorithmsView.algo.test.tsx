// SPDX-License-Identifier: AGPL-3.0-only
/**
 * PR 2 deep links on /algorithms: the `?algo=<algorithm_id>` detail drawer,
 * tabs implied by `?usecase` / `?attack`, `tab` pinned whenever a tab-bound
 * param is set, and the phone routes for `?section=coverage` / `?algo`.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import '@testing-library/jest-dom'
import { AlgorithmsView } from './AlgorithmsView'
import { Button } from '@/components/ui/button'
import { usePersonaStore } from '@/store/usePersonaStore'
import { logAlgorithmView } from '@/utils/analytics'

const { algo, mobile } = vi.hoisted(() => ({
  mobile: { value: false },
  algo: (name: string, fipsStandard: string, statusTier: string) => ({
    id: name.toLowerCase(),
    name,
    fipsStandard,
    status: 'Standardized',
    statusTier,
    family: 'KEM',
    cryptoFamily: 'Lattice',
    region: 'USA',
    securityLevel: 3,
    hasResearchGap: false,
    aesEquivalent: 'AES-192',
    publicKeySize: 1184,
    privateKeySize: 2400,
    signatureCiphertextSize: 1088,
    sharedSecretSize: 32,
    keyGenCycles: '1x',
    signEncapsCycles: '1x',
    verifyDecapsCycles: '1x',
    stackRAM: 6000,
    optimizationTarget: 'Balanced',
    useCaseNotes: 'Recommended general use',
    sizesUnknown: false,
    perfUnknown: false,
  }),
}))

vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => mobile.value }))
vi.mock('@/utils/analytics', async (orig) => ({
  ...(await orig<typeof import('@/utils/analytics')>()),
  logAlgorithmView: vi.fn(),
}))
vi.mock('@/services/search/useSemanticSearch', () => ({
  useSemanticSearch: () => ({ hits: [], mode: 'idle' as const, loading: false }),
}))
vi.mock('./AlgorithmComparison', () => ({
  AlgorithmComparison: () => <div data-testid="transition-body" />,
}))
vi.mock('./AlgorithmDetailedComparison', () => ({
  AlgorithmDetailedComparison: ({
    filteredAlgorithms,
    onOpenAlgorithm,
  }: {
    filteredAlgorithms: { name: string }[]
    onOpenAlgorithm?: (a: { name: string }) => void
  }) => (
    <ul data-testid="detailed-body">
      {filteredAlgorithms.map((a) => (
        <li key={a.name}>
          <Button type="button" onClick={() => onOpenAlgorithm?.(a)}>
            open {a.name}
          </Button>
        </li>
      ))}
    </ul>
  ),
}))
vi.mock('./PQCProtocolMatrix', async () => {
  const { AlgorithmsTabFrame } = await import('./AlgorithmsTabFrame')
  return {
    PQCProtocolMatrix: ({ shell }: { shell?: import('./AlgorithmsTabFrame').AlgorithmsShell }) => (
      <AlgorithmsTabFrame shell={shell} main={<div data-testid="protocol-matrix" />} />
    ),
  }
})
vi.mock('./IndustryLandscapeView', async () => {
  const { AlgorithmsTabFrame } = await import('./AlgorithmsTabFrame')
  return {
    IndustryLandscapeView: ({
      shell,
    }: {
      shell?: import('./AlgorithmsTabFrame').AlgorithmsShell
    }) => <AlgorithmsTabFrame shell={shell} main={<div data-testid="landscape-body" />} />,
  }
})
vi.mock('./AlgorithmValidationView', async () => {
  const { AlgorithmsTabFrame } = await import('./AlgorithmsTabFrame')
  return {
    AlgorithmValidationView: ({
      shell,
      sectionParam,
      attackParam,
    }: {
      shell?: import('./AlgorithmsTabFrame').AlgorithmsShell
      sectionParam?: string | null
      attackParam?: string | null
    }) => (
      <AlgorithmsTabFrame
        shell={shell}
        main={
          <div data-testid="validation-body" data-attack={attackParam ?? ''}>
            {sectionParam}
          </div>
        }
      />
    ),
  }
})
vi.mock('../../data/pqcAlgorithmsData', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../data/pqcAlgorithmsData')>()),
  loadPQCAlgorithmsData: vi
    .fn()
    .mockResolvedValue([
      algo('ML-KEM-768', 'FIPS 203', 'final'),
      algo('HQC-128', 'FIPS 207 (in development)', 'fips-draft'),
    ]),
  loadedFileMetadata: { filename: 'x.csv', date: null },
}))
vi.mock('../../data/algorithmsData', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../data/algorithmsData')>()),
  loadAlgorithmsData: vi.fn().mockResolvedValue([]),
  loadedTransitionMetadata: { filename: 'x.csv', date: null },
  getCryptoFamilyFromPQCName: () => 'Lattice',
  getTransitionFunctionGroup: () => 'KEM',
}))

function Probe() {
  const navigate = useNavigate()
  return (
    <>
      <span data-testid="url-search">{useLocation().search}</span>
      <Button type="button" onClick={() => navigate(-1)}>
        history-back
      </Button>
    </>
  )
}
const urlSearch = () => screen.getByTestId('url-search').textContent ?? ''
const renderAt = (entry: string) =>
  render(
    <MemoryRouter initialEntries={['/algorithms', entry]} initialIndex={1}>
      <AlgorithmsView />
      <Probe />
    </MemoryRouter>
  )

vi.mock('@/services/knowledge/knowledgeReader', async () =>
  (await import('@/test/fixtures/fakeKnowledgeReader')).fakeKnowledgeReaderModule()
)

describe('AlgorithmsView — ?algo detail drawer', () => {
  beforeEach(() => {
    mobile.value = false
    usePersonaStore.setState({
      selectedPersona: 'developer',
      viewAccess: 'unlocked',
      hasSeenPersonaPicker: true,
      experienceLevel: null,
    })
  })

  it('opens the drawer for an algorithm_id on the Detailed tab', async () => {
    renderAt('/algorithms?algo=ml-kem-768')
    const drawer = await screen.findByRole('complementary', { name: /^Record:/ })
    expect(drawer).toHaveTextContent('ml-kem-768')
    expect(screen.getByTestId('detailed-body')).toBeInTheDocument()
  })

  it('logs one view when an algorithm detail opens, and not again on re-render', async () => {
    vi.mocked(logAlgorithmView).mockClear()
    renderAt('/algorithms?algo=ml-kem-768')
    await screen.findByRole('complementary', { name: /^Record:/ })
    expect(logAlgorithmView).toHaveBeenCalledTimes(1)
    expect(logAlgorithmView).toHaveBeenCalledWith('ML-KEM-768')
  })

  it('accepts an exact, case-insensitive algorithm name from older links', async () => {
    renderAt('/algorithms?algo=ml-KEM-768')
    expect(await screen.findByRole('complementary', { name: /^Record:/ })).toBeInTheDocument()
  })

  it('widens the NIST-picks quick view when the algorithm is hidden', async () => {
    renderAt('/algorithms?algo=hqc-128&quickview=nist-picks')
    expect(await screen.findByRole('complementary', { name: /^Record:/ })).toBeInTheDocument()
    expect(await screen.findByTestId('deeplink-notice-widened')).toHaveTextContent('HQC-128')
    await waitFor(() => expect(urlSearch()).toContain('quickview=none'))
  })

  it('says "not found" for an unknown id and strips it on dismiss', async () => {
    renderAt('/algorithms?algo=falcon-512')
    expect(await screen.findByTestId('deeplink-notice-not-found')).toHaveTextContent('falcon-512')
    expect(screen.queryByRole('complementary', { name: /^Record:/ })).not.toBeInTheDocument()
    fireEvent.click(
      within(screen.getByTestId('deeplink-notice-not-found')).getByRole('button', {
        name: /dismiss notice/i,
      })
    )
    await waitFor(() => expect(urlSearch()).not.toContain('algo='))
  })

  it('clicking a row name pushes ?algo (with tab) and Back closes it', async () => {
    renderAt('/algorithms?tab=detailed')
    fireEvent.click(await screen.findByRole('button', { name: 'open ML-KEM-768' }))
    expect(await screen.findByRole('complementary', { name: /^Record:/ })).toBeInTheDocument()
    expect(urlSearch()).toContain('algo=ml-kem-768')
    expect(urlSearch()).toContain('tab=detailed')
    fireEvent.click(screen.getByRole('button', { name: 'history-back' }))
    await waitFor(() =>
      expect(screen.queryByRole('complementary', { name: /^Record:/ })).not.toBeInTheDocument()
    )
    expect(urlSearch()).toBe('?tab=detailed')
  })

  it('closing the drawer replaces ?algo away', async () => {
    renderAt('/algorithms?tab=detailed&algo=ml-kem-768')
    await screen.findByRole('complementary', { name: /^Record:/ })
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() =>
      expect(screen.queryByRole('complementary', { name: /^Record:/ })).not.toBeInTheDocument()
    )
    expect(urlSearch()).toBe('?tab=detailed')
  })
})

describe('AlgorithmsView — tab written for tab-bound params', () => {
  beforeEach(() => {
    mobile.value = false
    usePersonaStore.setState({ selectedPersona: 'developer', viewAccess: 'unlocked' })
  })

  it('the first tab has no key in the address when it is where the reader lands, even with ?compare set', async () => {
    renderAt('/algorithms?tab=detailed&compare=ML-KEM-768')
    fireEvent.click(await screen.findByText('Transition Guide'))
    await waitFor(() => expect(urlSearch()).not.toContain('tab='))
    expect(urlSearch()).toContain('compare=ML-KEM-768')
  })

  it('a researcher who goes back to the Transition Guide drops the tab key: a plain link opens it for every role', async () => {
    usePersonaStore.setState({ selectedPersona: 'researcher', viewAccess: 'unlocked' })
    renderAt('/algorithms?tab=detailed-comparison')
    fireEvent.click(await screen.findByText('Transition Guide'))
    await waitFor(() => expect(urlSearch()).not.toContain('tab='))
  })

  it('a plain /algorithms opens the Transition Guide for a researcher and for a cert engineer', async () => {
    for (const persona of ['researcher', 'cert-engineer'] as const) {
      usePersonaStore.setState({ selectedPersona: persona, viewAccess: 'unlocked' })
      const { unmount } = renderAt('/algorithms')
      expect(await screen.findByRole('tab', { name: 'Transition Guide' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      unmount()
    }
  })

  it('a link that names the role tab opens it', async () => {
    usePersonaStore.setState({ selectedPersona: 'cert-engineer', viewAccess: 'unlocked' })
    renderAt('/algorithms?tab=validation')
    expect(await screen.findByRole('tab', { name: 'Validation' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })

  it('still drops a persona-default tab when no tab-bound param is set', async () => {
    renderAt('/algorithms?tab=detailed')
    fireEvent.click(await screen.findByText('Transition Guide'))
    await waitFor(() => expect(urlSearch()).not.toContain('tab='))
  })

  it('?usecase without tab lands on (and pins) Industry Landscape', async () => {
    renderAt('/algorithms?usecase=cross-web-tls')
    expect(await screen.findByTestId('landscape-body')).toBeInTheDocument()
    await waitFor(() => expect(urlSearch()).toContain('tab=industry-landscape'))
  })

  it('?attack without tab lands on (and pins) Validation', async () => {
    renderAt('/algorithms?attack=ML-KEM-768')
    expect(await screen.findByTestId('validation-body')).toBeInTheDocument()
    await waitFor(() => expect(urlSearch()).toContain('tab=validation'))
  })
})

describe('AlgorithmsView — phone routes', () => {
  beforeEach(() => {
    mobile.value = true
    usePersonaStore.setState({ selectedPersona: 'developer', viewAccess: 'unlocked' })
  })

  it('Validation on a phone is the page tab content under the page header and tab bar', async () => {
    renderAt('/algorithms?tab=validation&section=coverage')
    expect(await screen.findByTestId('validation-body')).toHaveTextContent('coverage')
    expect(
      screen.getByRole('heading', { level: 1, name: /Post-Quantum Algorithms/ })
    ).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Validation' })).toHaveAttribute('aria-selected', 'true')
  })

  it('a Validation link with ?attack on a phone hands the attack to the page view', async () => {
    renderAt('/algorithms?tab=validation&attack=ml-kem-768')
    expect(await screen.findByTestId('validation-body')).toHaveAttribute(
      'data-attack',
      'ml-kem-768'
    )
  })

  it('Protocol Support on a phone is the page matrix under the page header and tab bar', async () => {
    renderAt('/algorithms?tab=support')
    expect(await screen.findByTestId('protocol-matrix')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: /Post-Quantum Algorithms/ })
    ).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Protocol Support' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })

  it('?protocol without ?tab on a phone lands on Protocol Support and pins the tab', async () => {
    renderAt('/algorithms?protocol=tls-1-3')
    expect(await screen.findByTestId('protocol-matrix')).toBeInTheDocument()
    await waitFor(() => expect(urlSearch()).toContain('tab=protocol-support'))
  })

  it('?algo alone shows the page itself on a phone (header and tab bar), with no tab pinned first', async () => {
    renderAt('/algorithms?algo=ml-kem-768')
    // The page behind the loading frame is the one that must keep the header and the tab bar.
    expect(await screen.findByTestId('detailed-body')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: /Post-Quantum Algorithms/ })
    ).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Detailed Comparison' })).toBeInTheDocument()
  })

  it('opens a non-default algorithm on a phone as it does on a wide screen', async () => {
    vi.mocked(logAlgorithmView).mockClear()
    renderAt('/algorithms?algo=hqc-128')
    await waitFor(() => expect(logAlgorithmView).toHaveBeenCalledWith('HQC-128'))
  })
})
