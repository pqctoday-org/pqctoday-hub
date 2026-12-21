// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import '@testing-library/jest-dom'
import { MigrationWorkbench } from './MigrationWorkbench'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import { productsForDomain, productsForVendor } from './workbenchCatalog'
import { Button } from '../../ui/button'
import { retiredProductSuccessors, softwareData } from '@/data/migrateData'
import { REPLACE_ASSETS } from '@/data/migrationAssets'
import { roadmapByVendorId } from '@/data/vendorRoadmapData'
import { usePageActionsStore } from '@/store/usePageActionsStore'

const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({
  useIsMobileShell: mockUseIsMobileShell,
}))

// Revision data is unrelated to workbench navigation. Keep this integration
// suite deterministic and avoid late async hook updates after assertions.
vi.mock('@/hooks/useRevisions', () => ({
  useRevisions: () => ({ revisions: [], isLoading: false, error: null }),
  byRecord: () => [],
}))

function renderWorkbench() {
  return render(
    <MemoryRouter>
      <MigrationWorkbench embedded />
    </MemoryRouter>
  )
}

/** Standalone (non-embedded) render at a given path — the ?product= deep
 *  link only hydrates when standalone (embedded skips it deliberately). */
function LinkButton({ to }: { to: string }) {
  const navigate = useNavigate()
  return (
    <Button type="button" onClick={() => navigate(to)}>
      follow link
    </Button>
  )
}

function BackButton() {
  const navigate = useNavigate()
  return (
    <Button type="button" onClick={() => navigate(-1)}>
      go back
    </Button>
  )
}

function LocationProbe() {
  const loc = useLocation()
  return <output data-testid="location-search">{loc.search}</output>
}

function renderStandaloneAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <MigrationWorkbench />
      <LocationProbe />
    </MemoryRouter>
  )
}

/** A product's row in the list. */
const tableRow = (id: string) =>
  document.querySelector(`[data-page-part="F"][data-record-tag="${id}"]`)!
const productRows = () => document.querySelectorAll('[data-page-part="F"][data-record-tag]')
/** Open an area from the cards (the page starts on the areas, with none open). */
const openArea = (label: string) =>
  fireEvent.click(screen.getByRole('button', { name: `Open area ${label}` }))
/** Open a foundation from its facet pill in the left column. */
const openFoundation = (label: string) =>
  fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${label}`) }))
/** The record viewer of a record, by its title. */
const viewerOf = (title: string) => screen.queryByLabelText(`Record: ${title}`)
const closeViewer = (title: string) =>
  fireEvent.click(within(viewerOf(title)!).getByRole('button', { name: 'Close' }))

describe('MigrationWorkbench (integration)', () => {
  beforeEach(() => {
    useMigrateSelectionStore.setState({ plan: [], choice: {}, tab: 'replace' })
  })

  it('has a Vulnerabilities tab that opens the CVE watch for the selected products', async () => {
    renderStandaloneAt('/migrate?tab=vulns')
    expect(screen.getByRole('tab', { name: /Vulnerabilities/ })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    // Nothing selected yet: the empty state points back at the Replace tab.
    expect(
      // The default 1 s wait is too tight when the whole suite is running in parallel.
      await screen.findByText('Pick the products you run in the Replace tab first.', undefined, {
        timeout: 5000,
      })
    ).toBeInTheDocument()
  })

  it('renders the asset list; posture shows an empty-state invitation until something is planned', () => {
    renderWorkbench()
    expect(screen.getByRole('heading', { name: 'Pick an area' })).toBeInTheDocument()
    // The planning banner is gone from the top (decision 74): the call to action lives on the
    // Plan tab, and an empty plan is an unstarted task, not a bad "0%" score.
    expect(screen.queryByText('Build your migration plan')).not.toBeInTheDocument()
    expect(screen.queryByText('Your readiness')).not.toBeInTheDocument()
  })

  it('adding an asset updates plan count without claiming readiness', () => {
    renderWorkbench()
    // Opening an area shows its header with "Add to plan"
    openArea('TLS key exchange')
    fireEvent.click(screen.getByRole('button', { name: /Add area only: TLS key exchange/i }))
    // The plan's summary is on the Plan tab
    fireEvent.click(screen.getByRole('tab', { name: /Plan & sequence/i }))
    expect(screen.getByText(/Planning coverage, not readiness/)).toBeInTheDocument()
    expect(
      screen.getByText(/0 of 1 planned assets have a catalog example selected \(0%/)
    ).toBeInTheDocument()
    expect(screen.getByText(`1 / ${REPLACE_ASSETS.length}`)).toBeInTheDocument()
    expect(useMigrateSelectionStore.getState().plan).toContain('tls')
  })

  it('selecting a different asset swaps the contextual catalog', () => {
    renderWorkbench()
    openArea('IPsec / IKEv2 VPN')
    // the VPN asset detail card heading appears
    expect(screen.getByRole('heading', { level: 2, name: 'IPsec / IKEv2 VPN' })).toBeInTheDocument()
  })

  it('email asset explains that interim controls need review', () => {
    renderWorkbench()
    openArea('Secure email (S/MIME, PGP)')
    expect(screen.getByText(/Use an interim-control discussion/i)).toBeInTheDocument()
  })

  it('foundation domains are reachable (catalog not orphaned)', () => {
    renderWorkbench()
    // the Foundations section lists the crypto-libraries bucket
    expect(
      screen.getByRole('button', { name: /^Crypto libraries & frameworks/ })
    ).toBeInTheDocument()
  })

  it('Choose records a product in foundation/infrastructure domains (regression)', () => {
    // Regression: these domains have no ReplaceAsset, so the Choose button used
    // to be gated on a null `asset` and did nothing. It must now record the
    // choice keyed on the domain id.
    renderWorkbench()
    openFoundation('Crypto libraries & frameworks')
    const chooseButtons = screen.getAllByRole('button', { name: /^Add product / })
    expect(chooseButtons.length).toBeGreaterThan(0)
    fireEvent.click(chooseButtons[0])
    expect(useMigrateSelectionStore.getState().choice.foundations).toBeTruthy()
  })

  it('a chosen foundation product shows in the Plan tab under its own section', () => {
    renderWorkbench()
    openFoundation('Crypto libraries & frameworks')
    fireEvent.click(screen.getAllByRole('button', { name: /^Add product / })[0])
    // switch to the Plan tab — the foundation choice must surface (it was
    // previously dropped because the plan only understood replace-assets)
    fireEvent.click(screen.getByRole('tab', { name: /Plan & sequence/i }))
    expect(screen.getAllByText('Foundations & infrastructure').length).toBeGreaterThan(0)
    // category shown as the row caption, with a per-product remove button
    expect(screen.getByText(/^Crypto libraries & frameworks/)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Remove .* from plan/i }).length).toBeGreaterThan(
      0
    )
  })

  // Regression: migrate-process remediation Phase 5 (U4, scoped) — a chosen
  // product whose name no longer matches the catalog (renamed/deprecated
  // since it was chosen) used to render with no explanation at all, just a
  // missing expander. Simulates the orphan by planting a name that was
  // never real, same effect as a rename.
  it('an orphaned plan entry (name no longer in the catalog) shows an honest notice', () => {
    useMigrateSelectionStore.setState({
      plan: ['foundations'],
      choice: { foundations: ['A Product That No Longer Exists'] },
      nameToProductId: {},
      tab: 'plan',
    })
    renderWorkbench()
    fireEvent.click(screen.getByRole('tab', { name: /Plan & sequence/i }))
    expect(screen.getByText('A Product That No Longer Exists')).toBeInTheDocument()
    expect(screen.getByText('No longer in catalog')).toBeInTheDocument()
  })

  // U4, extended further: when the renamed name IS in the resolution cache
  // (captured back when it was originally chosen), full detail is restored
  // instead of the bare notice — the row becomes expandable again.
  it('a renamed plan entry resolves via the nameToProductId cache and stays fully expandable', () => {
    const [real] = productsForDomain('foundations' as never)
    expect(real).toBeDefined()
    useMigrateSelectionStore.setState({
      plan: ['foundations'],
      choice: { foundations: ['A Renamed Product'] },
      nameToProductId: { 'A Renamed Product': real.productId },
      tab: 'plan',
    })
    renderWorkbench()
    fireEvent.click(screen.getByRole('tab', { name: /Plan & sequence/i }))
    expect(screen.getByText('A Renamed Product')).toBeInTheDocument()
    expect(screen.queryByText('No longer in catalog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open A Renamed Product' })).toBeInTheDocument()
  })

  it('keeps multiple chosen products in a category, each as its own plan row', () => {
    renderWorkbench()
    openFoundation('Crypto libraries & frameworks')
    const chooseButtons = screen.getAllByRole('button', { name: /^Add product / })
    fireEvent.click(chooseButtons[0])
    // the first pick must NOT revert when a second product is chosen
    fireEvent.click(screen.getAllByRole('button', { name: /^Add product / })[0])
    const inPlan = useMigrateSelectionStore.getState().choice.foundations ?? []
    expect(inPlan.length).toBe(2)
    fireEvent.click(screen.getByRole('tab', { name: /Plan & sequence/i }))
    // two distinct product rows, each removable
    expect(
      screen.getAllByRole('button', { name: /Remove .* from plan/i }).length
    ).toBeGreaterThanOrEqual(2)
  })

  it('plan tab shows waves once an asset is planned', () => {
    useMigrateSelectionStore.setState({ plan: ['tls'], tab: 'plan' })
    renderWorkbench()
    fireEvent.click(screen.getByRole('tab', { name: /Plan & sequence/i }))
    // The plan is an accordion of stages; the first stage is open and shows its group.
    expect(
      screen.getByRole('button', { name: /External-facing live traffic/, expanded: true })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Export planning draft/i })).toBeInTheDocument()
  })

  it('vendor roadmaps tab lists vendors with roadmaps', () => {
    renderWorkbench()
    fireEvent.click(screen.getByRole('tab', { name: /Vendor roadmaps/i }))
    expect(screen.getByText(/vendors with a published\s+PQC roadmap/i)).toBeInTheDocument()
    expect(screen.getByLabelText('Filter vendor roadmaps')).toBeInTheDocument()
    // The vendors are rows that open the record viewer, 25 at a time with the true total.
    expect(screen.getAllByRole('button', { name: /^Open / }).length).toBeGreaterThan(0)
    expect(screen.getByText(/^Showing 1–25 of /)).toBeInTheDocument()
    // The support facet is a row of pills; Planned narrows the list.
    expect(screen.getByRole('button', { name: /^Available/ })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
  })

  it('empty plan tab prompts to add assets', () => {
    useMigrateSelectionStore.setState({ plan: [], tab: 'plan' })
    renderWorkbench()
    fireEvent.click(screen.getByRole('tab', { name: /Plan & sequence/i }))
    expect(screen.getByText('Nothing in your plan yet.')).toBeInTheDocument()
  })

  it('contextual catalog renders product rows for the selected asset', () => {
    renderWorkbench()
    openArea('TLS key exchange')
    // an open area → "Products that replace this" list + at least one Choose button
    expect(screen.getByRole('heading', { name: /Products that replace this/i })).toBeInTheDocument()
    const chooseButtons = screen.getAllByRole('button', { name: /^Add product / })
    expect(chooseButtons.length).toBeGreaterThan(0)
    // choosing records the choice + plans the asset
    fireEvent.click(chooseButtons[0])
    expect(useMigrateSelectionStore.getState().plan).toContain('tls')
  })

  // Regression: migrate-process remediation Phase 5 (U8) — ProductDetail's
  // Endorse/Flag buttons emit /migrate?product=<name>, which used to land
  // nowhere (the workbench only read ?share= and ?tab=). Deep-link
  // remediation PR 1: it now filters by EXACT id (not a substring name
  // filter), auto-expands the row and keeps the param in the URL.
  describe('product deep links', () => {
    const [sample] = productsForDomain('tls')
    const search = () => screen.getByTestId('location-search').textContent ?? ''

    it('?product=<name> switches to Replace, shows only that product, in the viewer', () => {
      renderStandaloneAt(`/migrate?product=${encodeURIComponent(sample.softwareName)}`)
      // filter box stays empty — exact-id filtering, not a substring pre-fill
      expect(screen.getByLabelText(/Search migrate/i)).toHaveValue('')
      expect(productRows()).toHaveLength(1)
      expect(viewerOf(sample.softwareName)).toBeInTheDocument()
      // The old key becomes ?open=<tag>; the first tab has no ?tab=.
      expect(search()).toContain(`open=${encodeURIComponent(sample.productId)}`)
      expect(search()).not.toContain('product=')
      expect(search()).not.toContain('tab=')
    })

    it('?product=<product_id> resolves the same product', () => {
      renderStandaloneAt(`/migrate?product=${encodeURIComponent(sample.productId)}`)
      expect(viewerOf(sample.softwareName)).toBeInTheDocument()
    })

    it('closing the viewer drops ?open= from the URL', () => {
      renderStandaloneAt(`/migrate?product=${encodeURIComponent(sample.productId)}`)
      closeViewer(sample.softwareName)
      expect(search()).not.toContain('open=')
      expect(search()).not.toContain('product=')
      expect(viewerOf(sample.softwareName)).toBeNull()
    })

    it('an unknown product shows a not-found notice', () => {
      renderStandaloneAt('/migrate?product=no-such-product-xyz')
      expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent(
        'no-such-product-xyz'
      )
    })

    it('?productIds=a,b filters to exactly those ids with nothing opened', () => {
      const [a, b] = productsForDomain('tls')
      renderStandaloneAt(`/migrate?productIds=${a.productId},${b.productId}`)
      expect(productRows()).toHaveLength(2)
      expect(viewerOf(a.softwareName)).toBeNull()
      expect(search()).toContain('productIds=')
    })

    it('a listed product shows its Merkle Tree Certificate support behind the row expand', () => {
      const [a, b] = productsForDomain('tls')
      const before = a.mtcSupport
      a.mtcSupport = ['verify-experimental']
      try {
        renderStandaloneAt(`/migrate?productIds=${a.productId},${b.productId}`)
        // One badge: the second product has not been assessed, so it says nothing.
        const badge = screen.getByText(/MTC/)
        expect(badge).toHaveTextContent('Accepts MTCs (experimental)')
        expect(badge).not.toBeVisible()
        fireEvent.click(screen.getByRole('button', { name: `Show details of ${a.softwareName}` }))
        expect(badge).toBeVisible()
      } finally {
        a.mtcSupport = before
      }
    })

    it('a second link while mounted re-hydrates, widening facets that hide it (with Undo)', () => {
      const target = productsForDomain('tls').find(
        (p) => (p.pqcStatusCanonical || '').toLowerCase() !== 'available'
      )!
      expect(target).toBeDefined()
      render(
        <MemoryRouter initialEntries={['/migrate']}>
          <MigrationWorkbench />
          <LinkButton to={`/migrate?product=${encodeURIComponent(target.productId)}`} />
          <LocationProbe />
        </MemoryRouter>
      )
      fireEvent.click(screen.getByRole('button', { name: /^Available/ }))
      expect(tableRow(target.productId)).toBeNull()

      fireEvent.click(screen.getByRole('button', { name: 'follow link' }))
      expect(screen.getByTestId('deeplink-notice-widened')).toBeInTheDocument()
      expect(viewerOf(target.softwareName)).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
      expect(screen.queryByTestId('deeplink-notice-widened')).not.toBeInTheDocument()
      expect(tableRow(target.productId)).toBeNull()
    })
  })

  describe('deep links (PR 2)', () => {
    const search = () => screen.getByTestId('location-search').textContent ?? ''

    describe('?domain=', () => {
      it('selects the Replace-tab domain on load and pins the Replace tab', () => {
        // A returning reader's stored tab (Plan, Roadmaps…) must not win over
        // an inbound domain link.
        useMigrateSelectionStore.setState({ tab: 'plan' })
        renderStandaloneAt('/migrate?domain=hsm')
        expect(
          screen.getByRole('heading', { level: 2, name: 'HSM-protected keys' })
        ).toBeInTheDocument()
        expect(search()).not.toContain('tab=')
      })

      it('follows a second ?domain= link while mounted', () => {
        render(
          <MemoryRouter initialEntries={['/migrate?domain=hsm']}>
            <MigrationWorkbench />
            <LinkButton to="/migrate?domain=vpn" />
            <LocationProbe />
          </MemoryRouter>
        )
        fireEvent.click(screen.getByRole('button', { name: 'follow link' }))
        expect(
          screen.getByRole('heading', { level: 2, name: 'IPsec / IKEv2 VPN' })
        ).toBeInTheDocument()
      })

      it('is written when the reader picks a domain', () => {
        renderStandaloneAt('/migrate')
        openArea('IPsec / IKEv2 VPN')
        expect(search()).toContain('domain=vpn')
      })

      it('survives a tab switch (Replace remounts on the same domain)', () => {
        renderStandaloneAt('/migrate?domain=hsm')
        fireEvent.click(screen.getByRole('tab', { name: /Plan & sequence/i }))
        expect(search()).toContain('domain=hsm')
        fireEvent.click(screen.getByRole('tab', { name: /Replace what you own/i }))
        expect(
          screen.getByRole('heading', { level: 2, name: 'HSM-protected keys' })
        ).toBeInTheDocument()
      })

      it('an unknown domain shows a not-found notice', () => {
        renderStandaloneAt('/migrate?domain=bogus')
        expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent('bogus')
      })
    })

    describe('emitted aliases (?q=, ?layer=, ?cat=, ?industry=)', () => {
      const [hsmProduct] = productsForDomain('hsm')

      it('?q=<exact product name> opens that product like ?product=', () => {
        renderStandaloneAt(`/migrate?tab=plan&q=${encodeURIComponent(hsmProduct.softwareName)}`)
        expect(viewerOf(hsmProduct.softwareName)).toBeInTheDocument()
        expect(search()).not.toContain('tab=')
      })

      it('?search= / ?highlight= are aliases of ?q=', () => {
        renderStandaloneAt(`/migrate?highlight=${encodeURIComponent(hsmProduct.productId)}`)
        expect(viewerOf(hsmProduct.softwareName)).toBeInTheDocument()
      })

      it('?q=<free text> pre-fills the Replace filter in the best-matching domain', () => {
        renderStandaloneAt('/migrate?q=IBM')
        expect(screen.getByLabelText(/Search migrate/i)).toHaveValue('IBM')
      })

      it('?layer= picks the mapped domain; with ?q= the text becomes the filter', () => {
        renderStandaloneAt('/migrate?layer=Libraries&q=open')
        expect(
          screen.getByRole('heading', { level: 2, name: 'Crypto libraries & frameworks' })
        ).toBeInTheDocument()
        expect(screen.getByLabelText(/Search migrate/i)).toHaveValue('open')
      })

      it('?cat=<category name> picks the mapped domain', () => {
        renderStandaloneAt('/migrate?cat=Hardware%20Security%20Modules')
        expect(
          screen.getByRole('heading', { level: 2, name: 'HSM-protected keys' })
        ).toBeInTheDocument()
      })

      it('?industry= is ignored gracefully and lands on Replace', () => {
        renderStandaloneAt('/migrate?tab=plan&industry=Finance')
        expect(screen.getByRole('tab', { name: /Replace what you own/i })).toHaveAttribute(
          'aria-selected',
          'true'
        )
        expect(screen.queryByTestId('deeplink-notice-not-found')).not.toBeInTheDocument()
      })

      it('an unknown ?q= / ?layer= shows a not-found notice', () => {
        renderStandaloneAt('/migrate?layer=zzz-nope')
        expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent('zzz-nope')
      })

      it('typing in the filter drops the link params but records the domain', () => {
        renderStandaloneAt('/migrate?layer=Libraries')
        fireEvent.change(screen.getByLabelText(/Search migrate/i), { target: { value: 'x' } })
        expect(search()).not.toContain('layer=')
        expect(search()).toContain('domain=foundations')
      })
    })

    describe('Replace filter / facets in the URL (?rq=, ?support=, ?facet=)', () => {
      const filterBox = () => screen.getByLabelText(/Search migrate/i)
      const nonAvailable = productsForDomain('tls').find(
        (p) => (p.pqcStatusCanonical || '').toLowerCase() !== 'available'
      )!

      it('typing writes ?rq= (replace) and a reload restores it', () => {
        const { unmount } = renderStandaloneAt('/migrate')
        fireEvent.change(filterBox(), { target: { value: 'open' } })
        expect(search()).toContain('rq=open')
        const reloaded = `/migrate${search()}`
        unmount()
        renderStandaloneAt(reloaded)
        expect(filterBox()).toHaveValue('open')
      })

      it('a support pick writes ?support= and a reload re-applies it', () => {
        expect(nonAvailable).toBeDefined()
        const { unmount } = renderStandaloneAt('/migrate')
        fireEvent.click(screen.getByRole('button', { name: /^Available/ }))
        expect(search()).toContain('support=available')
        expect(tableRow(nonAvailable.productId)).toBeNull()
        const reloaded = `/migrate${search()}`
        unmount()
        renderStandaloneAt(reloaded)
        expect(screen.getByRole('button', { name: /^Available/ })).toHaveAttribute(
          'aria-pressed',
          'true'
        )
        expect(tableRow(nonAvailable.productId)).toBeNull()
      })

      it('the older ?facet=pqc:available link still applies the support facet', () => {
        renderStandaloneAt('/migrate?facet=pqc:available')
        expect(screen.getByRole('button', { name: /^Available/ })).toHaveAttribute(
          'aria-pressed',
          'true'
        )
      })

      it('the hybrid support filter writes ?facet=hybrid:… and hides products without it', () => {
        const withoutTlsDefault = productsForDomain('tls').find(
          (p) => !(p.hybridKemSupport ?? []).includes('tls-default')
        )!
        expect(withoutTlsDefault).toBeDefined()
        const { unmount } = renderStandaloneAt('/migrate')
        // Hybrid support is a group of the facet column.
        expect(screen.getByRole('button', { name: /^Hybrid KEM API/ })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /^Composite signature API/ })).toBeInTheDocument()
        fireEvent.click(screen.getByRole('button', { name: /^Hybrid TLS by default/ }))
        expect(search()).toContain('facet=hybrid%3Atls-default')
        expect(tableRow(withoutTlsDefault.productId)).toBeNull()
        const reloaded = `/migrate${search()}`
        unmount()
        renderStandaloneAt(reloaded)
        expect(tableRow(withoutTlsDefault.productId)).toBeNull()
      })

      it('a certificate scheme writes ?scheme=, survives a reload and clears again', () => {
        const pill = () => screen.getByRole('button', { name: /^FIPS 140-3/ })
        const { unmount } = renderStandaloneAt('/migrate')
        fireEvent.click(pill())
        expect(search()).toContain('scheme=fips140-3')
        const reloaded = `/migrate${search()}`
        unmount()
        renderStandaloneAt(reloaded)
        expect(pill()).toHaveAttribute('aria-pressed', 'true')
        fireEvent.click(pill())
        expect(search()).not.toContain('scheme=')
        expect(pill()).toHaveAttribute('aria-pressed', 'false')
      })

      it('typing with a link active drops the link params and writes ?rq= in one go', () => {
        renderStandaloneAt('/migrate?layer=Libraries')
        fireEvent.change(filterBox(), { target: { value: 'x' } })
        expect(search()).not.toContain('layer=')
        expect(search()).toContain('domain=foundations')
        expect(search()).toContain('rq=x')
      })

      it('picking another domain clears ?rq= with the filter', () => {
        // The search also narrows the area cards by name, so the text names the area it opens.
        renderStandaloneAt('/migrate?rq=ipsec')
        expect(filterBox()).toHaveValue('ipsec')
        openArea('IPsec / IKEv2 VPN')
        expect(search()).toContain('domain=vpn')
        expect(search()).not.toContain('rq=')
      })

      it('follows a second ?rq= link while mounted', () => {
        render(
          <MemoryRouter initialEntries={['/migrate?rq=open']}>
            <MigrationWorkbench />
            <LinkButton to="/migrate?rq=IBM" />
            <LocationProbe />
          </MemoryRouter>
        )
        fireEvent.click(screen.getByRole('button', { name: 'follow link' }))
        expect(filterBox()).toHaveValue('IBM')
      })

      it('?domain= with ?rq= keeps the reader text (domain alone is a link too)', () => {
        renderStandaloneAt('/migrate?domain=hsm&rq=thales')
        expect(
          screen.getByRole('heading', { level: 2, name: 'HSM-protected keys' })
        ).toBeInTheDocument()
        expect(filterBox()).toHaveValue('thales')
      })
    })

    describe('opening a product writes ?open=', () => {
      const [a, b] = productsForDomain('tls')

      it('opening pushes ?open=<id>; closing the viewer clears it', () => {
        renderStandaloneAt('/migrate')
        fireEvent.click(tableRow(a.productId))
        expect(search()).toContain(`open=${encodeURIComponent(a.productId)}`)
        // our own write does not re-hydrate as a link (the list is not narrowed)
        expect(productRows().length).toBeGreaterThan(1)
        closeViewer(a.softwareName)
        expect(search()).not.toContain('open=')
      })

      it('Back closes the viewer that was opened', () => {
        render(
          <MemoryRouter initialEntries={['/migrate']}>
            <MigrationWorkbench />
            <BackButton />
            <LocationProbe />
          </MemoryRouter>
        )
        openArea('TLS key exchange')
        fireEvent.click(tableRow(b.productId))
        expect(viewerOf(b.softwareName)).toBeInTheDocument()
        fireEvent.click(screen.getByRole('button', { name: 'go back' }))
        expect(search()).not.toContain('open=')
        expect(viewerOf(b.softwareName)).toBeNull()
      })

      it('Enter on a focused row opens the viewer', () => {
        renderStandaloneAt('/migrate')
        fireEvent.keyDown(tableRow(a.productId), { key: 'Enter' })
        expect(viewerOf(a.softwareName)).toBeInTheDocument()
      })
    })

    it('a retired product id opens its successor with a "replaced by" notice', () => {
      const [retiredId, successorId] = [...retiredProductSuccessors][0]
      const successor = softwareData.find((p) => p.productId === successorId)!
      renderStandaloneAt(`/migrate?product=${encodeURIComponent(retiredId)}`)
      expect(viewerOf(successor.softwareName)).toBeInTheDocument()
      expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent(
        `replaced by ${successor.softwareName}`
      )
    })

    it('?productIds= spanning domains lists the other domains with links', () => {
      const [tls] = productsForDomain('tls')
      const [hsm] = productsForDomain('hsm')
      renderStandaloneAt(`/migrate?productIds=${tls.productId},${hsm.productId}`)
      expect(productRows()).toHaveLength(1)
      const note = screen.getByTestId('deeplink-elsewhere')
      expect(note).toHaveTextContent(hsm.softwareName)
      expect(within(note).getByRole('link', { name: 'HSM-protected keys' })).toHaveAttribute(
        'href',
        `/migrate?productIds=${hsm.productId}`
      )
    })

    describe('?vendor=', () => {
      const vendorId = [...roadmapByVendorId.keys()].find((id) => productsForVendor(id).length > 0)!
      const vendorName = roadmapByVendorId.get(vendorId)![0].vendorName

      it('opens Roadmaps with that vendor in the record viewer, and ?vendor= becomes ?open=', () => {
        renderStandaloneAt(`/migrate?vendor=${encodeURIComponent(vendorName)}`)
        expect(screen.getByRole('tab', { name: /Vendor roadmaps/i })).toHaveAttribute(
          'aria-selected',
          'true'
        )
        expect(screen.getByLabelText(`Record: ${vendorName}`)).toBeInTheDocument()
        expect(search()).toContain('tab=vendor-roadmaps')
        expect(search()).toContain(`open=${vendorId}`)
        expect(search()).not.toContain('vendor=')
      })

      it('an unknown vendor shows a not-found notice', () => {
        renderStandaloneAt('/migrate?vendor=no-such-vendor-zz')
        expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent(
          'no-such-vendor-zz'
        )
      })

      it('opening a vendor row writes ?open=<vendor id>; closing the viewer clears it', () => {
        renderStandaloneAt('/migrate?tab=vendor-roadmaps')
        fireEvent.click(document.querySelector(`[data-record-tag="${vendorId}"]`)!)
        expect(search()).toContain(`open=${vendorId}`)
        fireEvent.click(
          within(screen.getByLabelText(`Record: ${vendorName}`)).getByRole('button', {
            name: 'Close',
          })
        )
        expect(search()).not.toContain('open=')
      })

      it('the old tab key still opens the tab, and the support facet is written as ?support=', () => {
        renderStandaloneAt('/migrate?tab=roadmaps')
        expect(screen.getByRole('tab', { name: /Vendor roadmaps/i })).toHaveAttribute(
          'aria-selected',
          'true'
        )
        fireEvent.click(screen.getByRole('button', { name: /^Planned/ }))
        expect(search()).toContain('support=planned')
        fireEvent.click(screen.getByRole('button', { name: /^Planned/ }))
        expect(search()).not.toContain('support=')
      })
    })

    describe('?open= on Plan / Vendor risk', () => {
      const [lib] = productsForDomain('foundations')

      it('Plan: opens the planned product in the viewer; closing clears ?open=', () => {
        useMigrateSelectionStore.setState({
          plan: ['foundations'],
          choice: { foundations: [lib.softwareName] },
        })
        renderStandaloneAt(`/migrate?tab=plan&open=${encodeURIComponent(lib.productId)}`)
        expect(viewerOf(lib.softwareName)).toBeInTheDocument()
        closeViewer(lib.softwareName)
        expect(search()).not.toContain('open=')
      })

      it('Plan: opening a row by hand writes ?open=<productId>', () => {
        useMigrateSelectionStore.setState({
          plan: ['foundations'],
          choice: { foundations: [lib.softwareName] },
        })
        renderStandaloneAt('/migrate?tab=plan')
        fireEvent.click(screen.getByRole('button', { name: `Open ${lib.softwareName}` }))
        expect(search()).toContain(`open=${encodeURIComponent(lib.productId)}`)
      })

      it('Plan: a product not in the plan gets a notice', () => {
        renderStandaloneAt(`/migrate?tab=plan&open=${encodeURIComponent(lib.productId)}`)
        expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent(
          'isn’t in your plan'
        )
      })

      it('Vendor risk: an unknown ref gets a notice', () => {
        renderStandaloneAt('/migrate?tab=vendorrisk&open=zz-nope')
        expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent('zz-nope')
      })
    })
  })

  // PR 4 (2026-09-29): with a plan/choice in the store the workbench used to
  // register the plan ?share=<token> URL with the top bar unconditionally —
  // so a reader looking at one product row / vendor card shared their whole
  // plan instead of the item. While an item is open the top bar now shares
  // the current item view (no url override); with nothing open, the plan.
  describe('top-bar share URL vs. an open item', () => {
    const [sample] = productsForDomain('tls')
    const shareUrl = () => usePageActionsStore.getState().current?.url
    beforeEach(() => {
      useMigrateSelectionStore.setState({ plan: ['tls'], choice: {}, tab: 'replace' })
    })
    afterEach(() => {
      mockUseIsMobileShell.mockReturnValue(false)
    })

    it('shares the plan token when no item is open', () => {
      renderStandaloneAt('/migrate?tab=plan')
      expect(shareUrl()).toMatch(/\?share=/)
    })

    it('does not override the share URL while a ?product= row is open', () => {
      renderStandaloneAt(`/migrate?product=${encodeURIComponent(sample.productId)}`)
      expect(usePageActionsStore.getState().current?.title).toBe('PQC Migration Workbench')
      expect(shareUrl()).toBeUndefined()
    })

    it('does not override the share URL while a ?vendor= card is open', () => {
      const [vendorId] = [...roadmapByVendorId.keys()]
      renderStandaloneAt(`/migrate?tab=roadmaps&vendor=${encodeURIComponent(vendorId)}`)
      expect(shareUrl()).toBeUndefined()
    })

    it('restores the plan share once the linked row is collapsed', () => {
      renderStandaloneAt(`/migrate?product=${encodeURIComponent(sample.productId)}`)
      closeViewer(sample.softwareName)
      expect(shareUrl()).toMatch(/\?share=/)
    })

    it('phone shell: an open ?product= sheet is not overridden by the plan token', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      renderStandaloneAt(`/migrate?product=${encodeURIComponent(sample.productId)}`)
      expect(shareUrl()).toBeUndefined()
    })

    it('phone shell: with nothing open the plan token is still shared', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      renderStandaloneAt('/migrate')
      expect(shareUrl()).toMatch(/\?share=/)
    })
  })

  // The phone shows this same page (one composition at every width); the simulation embed
  // (embedded prop) stays headless at any width.
  describe('phone shell', () => {
    afterEach(() => {
      mockUseIsMobileShell.mockReturnValue(false)
    })

    it('shows the same page, with its title, when the phone shell is on', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      render(
        <MemoryRouter>
          <MigrationWorkbench />
        </MemoryRouter>
      )
      expect(
        screen.getByRole('heading', { level: 1, name: 'PQC Migration Workbench' })
      ).toBeInTheDocument()
    })

    it('shows no page header when embedded is true, even if the phone shell is on', () => {
      mockUseIsMobileShell.mockReturnValue(true)
      render(
        <MemoryRouter>
          <MigrationWorkbench embedded />
        </MemoryRouter>
      )
      expect(
        screen.queryByRole('heading', { level: 1, name: 'PQC Migration Workbench' })
      ).not.toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Pick an area' })).toBeInTheDocument()
    })
  })
})
