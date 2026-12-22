// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ReleaseNotesSection } from './sections/ReleaseNotesSection'
import { VisionSection } from './sections/VisionSection'
import { PersonalizationSection } from './sections/PersonalizationSection'
import { TransparencySection } from './sections/TransparencySection'
import { RevisionAuditSection, TrustEngineSection } from './sections/TrustEngineSection'
import { CloudSyncPrivacySection } from './sections/CloudSyncPrivacySection'
import { CommunitySection } from './sections/CommunitySection'
import { DataFoundationSection } from './sections/DataFoundationSection'
import { SbomSection } from './sections/SbomSection'
import { SecurityAuditSection } from './sections/SecurityAuditSection'
import { DataPrivacySection } from './sections/DataPrivacySection'
import { EnterpriseSection } from './sections/EnterpriseSection'
import { LicenseSection } from './sections/LicenseSection'
import { RagAiSection } from './sections/RagAiSection'
import { CryptoBuffSection } from './sections/CryptoBuffSection'
import { AppearanceSection } from './sections/AppearanceSection'
import { AboutNextStepCTA } from './AboutNextStepCTA'
import { ExecutiveAboutSummary } from './ExecutiveAboutSummary'
import { useIsEmbedded } from '../../embed/EmbedProvider'
import { usePersonaStore } from '@/store/usePersonaStore'
import { logAboutOutboundLink } from '@/utils/analytics'
import { useScrollToHash } from '@/hooks/useScrollToHash'
import { cn } from '@/lib/utils'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { CardGrid, PageHeader, ProseBlock, ReadingPage, StatTiles } from '@/components/grammar'
import { PILOT_SITE_PAGES } from '@/data/pilotGrammarCopy'
import { SOURCE_COUNT, LIBRARY_COUNT, ALGORITHM_COUNT, VENDOR_COUNT } from './aboutCounts'

export function AboutView() {
  const { hash } = useLocation()
  const isEmbedded = useIsEmbedded()
  const phoneGutter = usePhoneGutter()
  const navigate = useNavigate()
  const forYou = usePersonaForYou('/about')
  const isExecutive = usePersonaStore((s) => s.selectedPersona) === 'executive'
  const containerRef = useRef<HTMLDivElement>(null)
  // /about#about-<slug> links: scroll the section into view once it renders.
  useScrollToHash()

  /**
   * Event-delegated outbound-link logger — closes audit task P18-P1-01.
   * Attached at the DOM level (not a synthetic onClick on a non-interactive
   * div, which jsx-a11y blocks) so a single capture-phase listener handles
   * every outbound `<a>` in the 15 About sub-sections without per-link edits.
   */
  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    const handler = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a') as HTMLAnchorElement | null
      if (!target || !target.href) return
      try {
        const url = new URL(target.href, window.location.href)
        if (url.origin !== window.location.origin) {
          logAboutOutboundLink(url.href)
        }
      } catch {
        // Malformed href — skip silently
      }
    }
    node.addEventListener('click', handler)
    return () => node.removeEventListener('click', handler)
  }, [])

  const sections: {
    slug: string
    heading: string
    group: string
    node: React.ReactNode
    show?: boolean
  }[] = [
    {
      slug: 'vision',
      group: 'Vision & how it adapts',
      heading: 'About PQC Today',
      node: <VisionSection defaultExpanded={isExecutive} />,
    },
    // B+ remediation 1.1 (2026-08-10): placed second, directly under Vision
    // and above everything else, because the review traced relevance
    // penalties on other pages back to this one unexplained mechanic —
    // it has to be read early to do its job.
    {
      slug: 'personalization',
      group: 'Vision & how it adapts',
      heading: 'How this hub adapts to you',
      node: <PersonalizationSection />,
    },
    {
      slug: 'release-notes',
      group: 'Vision & how it adapts',
      heading: 'Release Notes',
      node: <ReleaseNotesSection />,
    },
    {
      slug: 'transparency',
      group: 'Trust & verification',
      heading: 'Transparency & Disclaimer',
      node: <TransparencySection />,
    },
    {
      slug: 'trust-engine',
      group: 'Trust & verification',
      heading: 'Trust Engine',
      node: <TrustEngineSection openFromLink={hash === '#about-trust-engine'} />,
    },
    {
      slug: 'revision-audit',
      group: 'Trust & verification',
      heading: 'Content Audit Trail',
      node: <RevisionAuditSection />,
    },
    // Cloud sync, community, embedding docs, and appearance are standalone-only
    {
      slug: 'cloud-sync',
      group: 'Data & privacy',
      heading: 'Google Drive Sync — Privacy Terms',
      node: <CloudSyncPrivacySection />,
      show: !isEmbedded,
    },
    {
      slug: 'community',
      group: 'Assistant, community & preferences',
      heading: 'Community',
      node: <CommunitySection />,
      show: !isEmbedded,
    },
    {
      slug: 'data-foundation',
      group: 'Data & privacy',
      heading: 'Platform Data',
      node: <DataFoundationSection />,
    },
    {
      slug: 'sbom',
      group: 'Open source & enterprise',
      heading: 'Software Bill of Materials (SBOM)',
      node: <SbomSection openFromLink={hash === '#about-sbom'} />,
    },
    {
      slug: 'security-audit',
      group: 'Trust & verification',
      heading: 'Recorded Security Review',
      node: <SecurityAuditSection />,
    },
    {
      slug: 'data-privacy',
      group: 'Data & privacy',
      heading: 'Data Privacy',
      node: <DataPrivacySection />,
    },
    {
      slug: 'enterprise',
      group: 'Open source & enterprise',
      heading: 'Enterprise',
      node: <EnterpriseSection openFromLink={hash === '#about-enterprise'} />,
      show: !isEmbedded,
    },
    {
      slug: 'license',
      group: 'Open source & enterprise',
      heading: 'Open Source License',
      node: <LicenseSection />,
    },
    {
      slug: 'rag-ai',
      group: 'Assistant, community & preferences',
      heading: 'PQC Assistant',
      node: <RagAiSection />,
    },
    {
      slug: 'cryptobuff',
      group: 'Assistant, community & preferences',
      heading: 'Cryptography Buff',
      node: <CryptoBuffSection />,
      show: !isEmbedded,
    },
    {
      slug: 'appearance',
      group: 'Assistant, community & preferences',
      heading: 'Appearance',
      node: <AppearanceSection />,
      show: !isEmbedded,
    },
  ]

  // The contents rail lists the five groups, each once, in the order below (decision 103).
  const GROUP_ORDER = [
    'Vision & how it adapts',
    'Trust & verification',
    'Data & privacy',
    'Open source & enterprise',
    'Assistant, community & preferences',
  ]
  const visible = sections
    .filter((section) => section.show !== false)
    .sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group))
  const goTo = (to: string) => () => navigate(to)

  return (
    // The phone shell gives a page no side margin of its own, so the page brings its gutter.
    <div ref={containerRef} className={phoneGutter}>
      <ReadingPage
        className={cn('gap-6 md:gap-8')}
        header={
          <PageHeader
            title="About PQC Today"
            titleClassName="page-title"
            decision={PILOT_SITE_PAGES.about.decision}
            takeaway={PILOT_SITE_PAGES.about.takeaway}
            count={{ value: visible.length, unit: 'sections' }}
            forYou={forYou}
          />
        }
        body={
          <div className="flex flex-col gap-6 md:gap-8">
            {isExecutive && !isEmbedded && <ExecutiveAboutSummary />}
            <StatTiles
              title="What the hub holds"
              aside="from the Hub catalogs"
              phoneLayout="two-column-actions"
              hideTitle={false}
              dataAttrs={{ 'data-about-tiles': 'true' }}
              tiles={[
                {
                  id: 'sources',
                  label: 'sources',
                  value: SOURCE_COUNT.toLocaleString('en-GB'),
                  action: 'See the list ›',
                  onSelect: goTo('#about-data-foundation'),
                },
                {
                  id: 'library',
                  label: 'library records',
                  value: LIBRARY_COUNT.toLocaleString('en-GB'),
                  action: 'See the list ›',
                  onSelect: goTo('/library'),
                },
                {
                  id: 'algorithms',
                  label: 'algorithms',
                  value: ALGORITHM_COUNT.toLocaleString('en-GB'),
                  action: 'See the list ›',
                  onSelect: goTo('/algorithms'),
                },
                {
                  id: 'vendors',
                  label: 'vendors',
                  value: VENDOR_COUNT.toLocaleString('en-GB'),
                  action: 'See the list ›',
                  onSelect: goTo('/migrate'),
                },
              ]}
            />
            <ProseBlock
              title="About"
              aside={`${visible.length} sections`}
              wide
              sections={visible.map((section) => ({
                id: `about-${section.slug}`,
                heading: section.heading,
                group: section.group,
                hideHeading: true,
                dataAttrs: { 'data-workshop-target': `section-${section.slug}` },
                body: section.node,
              }))}
            />
          </div>
        }
        related={
          <div className="flex flex-col gap-6 md:gap-8">
            {/* Each card's Open names its card, so the five links are told apart out of context. */}
            <CardGrid
              title="Project sources and policies"
              cards={[
                {
                  id: 'sbom',
                  title: 'Find a software component',
                  action: {
                    label: 'Open',
                    href: '#about-sbom',
                    ariaLabel: 'Open Find a software component',
                  },
                },
                {
                  id: 'editorial',
                  title: 'Editorial independence',
                  action: {
                    label: 'Open',
                    href: '/editorial-independence',
                    ariaLabel: 'Open Editorial independence',
                  },
                },
                {
                  id: 'terms',
                  title: 'Terms of service',
                  action: { label: 'Open', href: '/terms', ariaLabel: 'Open Terms of service' },
                },
                {
                  id: 'sponsor',
                  title: 'Sponsorship',
                  action: { label: 'Open', href: '/sponsor', ariaLabel: 'Open Sponsorship' },
                },
                {
                  id: 'faq',
                  title: 'Frequently asked questions',
                  action: {
                    label: 'Open',
                    href: '/faq',
                    ariaLabel: 'Open Frequently asked questions',
                  },
                },
              ]}
            />
            <AboutNextStepCTA />
          </div>
        }
      />
    </div>
  )
}
