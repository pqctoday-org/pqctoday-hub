// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router'
import { ReleaseNotesSection } from './sections/ReleaseNotesSection'
import { VisionSection } from './sections/VisionSection'
import { PersonalizationSection } from './sections/PersonalizationSection'
import { TransparencySection } from './sections/TransparencySection'
import { TrustEngineSection } from './sections/TrustEngineSection'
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
import { useIsMobileShell } from '@/hooks/useIsMobileShell'
import { useScrollToHash } from '@/hooks/useScrollToHash'
import { MobileAboutView } from '@/components/Mobile/screens/MobileAboutView'
import { PersonaPageNote } from '@/components/shared/PersonaPageNote'
import { PageHeader, ProseBlock, StatTiles, roleButtonClass } from '@/components/grammar'
import { MODULE_COUNT, TOOL_COUNT, CATALOG_COUNT, PATENT_COUNT } from './aboutCounts'

export function AboutView() {
  const { hash } = useLocation()
  const isMobileShell = useIsMobileShell()
  const isEmbedded = useIsEmbedded()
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

  // Placed after every hook above (React rules; the desktop-only ones just
  // run and are discarded) but before the desktop JSX — a pure early return
  // with zero risk to the flag-off path (Rule 1). AboutView is never
  // simulation-embedded (no widget under shared/widgets imports it), so
  // unlike Threats/Library this needs no simEmbed-equivalent guard.
  if (isMobileShell) {
    return <MobileAboutView />
  }

  const sections: { slug: string; heading: string; node: React.ReactNode; show?: boolean }[] = [
    {
      slug: 'vision',
      heading: 'About PQC Today',
      node: <VisionSection defaultExpanded={isExecutive} />,
    },
    // B+ remediation 1.1 (2026-08-10): placed second, directly under Vision
    // and above everything else, because the review traced relevance
    // penalties on other pages back to this one unexplained mechanic —
    // it has to be read early to do its job.
    {
      slug: 'personalization',
      heading: 'How this hub adapts to you',
      node: <PersonalizationSection />,
    },
    { slug: 'release-notes', heading: 'Release Notes', node: <ReleaseNotesSection /> },
    { slug: 'transparency', heading: 'Transparency & Disclaimer', node: <TransparencySection /> },
    { slug: 'trust-engine', heading: 'Content Audit Trail', node: <TrustEngineSection /> },
    // Cloud sync, community, embedding docs, and appearance are standalone-only
    {
      slug: 'cloud-sync',
      heading: 'Google Drive Sync — Privacy Terms',
      node: <CloudSyncPrivacySection />,
      show: !isEmbedded,
    },
    { slug: 'community', heading: 'Community', node: <CommunitySection />, show: !isEmbedded },
    { slug: 'data-foundation', heading: 'Platform Data', node: <DataFoundationSection /> },
    {
      slug: 'sbom',
      heading: 'Software Bill of Materials (SBOM)',
      node: <SbomSection openFromLink={hash === '#about-sbom'} />,
    },
    { slug: 'security-audit', heading: 'Recorded Security Review', node: <SecurityAuditSection /> },
    { slug: 'data-privacy', heading: 'Data Privacy', node: <DataPrivacySection /> },
    { slug: 'enterprise', heading: 'Enterprise', node: <EnterpriseSection />, show: !isEmbedded },
    { slug: 'license', heading: 'Open Source License', node: <LicenseSection /> },
    { slug: 'rag-ai', heading: 'PQC Assistant', node: <RagAiSection /> },
    {
      slug: 'cryptobuff',
      heading: 'Cryptography Buff',
      node: <CryptoBuffSection />,
      show: !isEmbedded,
    },
    { slug: 'appearance', heading: 'Appearance', node: <AppearanceSection />, show: !isEmbedded },
  ]

  return (
    <div ref={containerRef} className="mx-auto flex max-w-6xl flex-col gap-6 md:gap-8">
      <PageHeader
        title="About PQC Today"
        titleClassName="page-title"
        summary="Preparing the world for the quantum cryptographic transition"
      />
      <PersonaPageNote route="/about" />
      <nav aria-label="Project sources and policies" className="flex flex-wrap gap-3">
        <Link to="#about-sbom" className={roleButtonClass('quiet')}>
          Find a software component
        </Link>
        <Link to="/editorial-independence" className={roleButtonClass('quiet')}>
          Editorial independence
        </Link>
        <Link to="/terms" className={roleButtonClass('quiet')}>
          Terms of service
        </Link>
        <Link to="/sponsor" className={roleButtonClass('quiet')}>
          Sponsorship
        </Link>
      </nav>
      <StatTiles
        title="The Hub in numbers"
        tiles={[
          { id: 'modules', label: 'learning modules', value: MODULE_COUNT.toLocaleString('en-GB') },
          {
            id: 'tools',
            label: 'business planning tools',
            value: TOOL_COUNT.toLocaleString('en-GB'),
          },
          {
            id: 'catalog',
            label: 'migration catalog products',
            value: CATALOG_COUNT.toLocaleString('en-GB'),
          },
          { id: 'patents', label: 'PQC patents', value: PATENT_COUNT.toLocaleString('en-GB') },
        ]}
      />
      {isExecutive && !isEmbedded && <ExecutiveAboutSummary />}
      <ProseBlock
        title="About this site"
        hideTitle
        wide
        sections={sections
          .filter((section) => section.show !== false)
          .map((section) => ({
            id: `about-${section.slug}`,
            heading: section.heading,
            hideHeading: true,
            dataAttrs: { 'data-workshop-target': `section-${section.slug}` },
            body: section.node,
          }))}
      />

      <AboutNextStepCTA />
    </div>
  )
}
