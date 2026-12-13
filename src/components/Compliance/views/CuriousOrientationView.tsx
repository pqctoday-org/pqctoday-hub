// SPDX-License-Identifier: AGPL-3.0-only
/**
 * CuriousOrientationView — persona-specific For You body for the curious
 * persona on /compliance. Closes the post-2026-05-21 audit finding: curious
 * fell through to the generic ApplicabilityPanel and had no plain-language
 * entry point into the compliance page.
 *
 * 2026-08-02 simplification (design_handoff_2026_pages/
 * IMPLEMENTATION-PLAN-COMPLIANCE-2026-08-01.md §3.3, user decision "go for
 * simpler"): the previous version's 3-step explainer + profile editor/summary
 * + top-5 applicable-frameworks list was a deliberately-built, working page —
 * just busier than a first-time, low-context visitor needs. Cut down to one
 * "does this affect me?" card and one link to the full Landscape, per the
 * original design intent.
 */
import { ruleMakerBodies, type RuleMakerBody } from './forYouSelection'
import { Link } from 'react-router'
import { useEffect, useMemo, type FC } from 'react'
import { ArrowRight } from 'lucide-react'
import { CardGrid, DataTable, roleButtonClass, type DataColumn } from '@/components/grammar'
import type { UserProfile } from '../../../utils/applicabilityEngine'
import type { ComplianceFramework } from '../../../data/complianceData'
import type { LibraryItem } from '../../../data/libraryData'
import type { ThreatData } from '../../../data/threatsData'
import type { TimelineEvent } from '../../../types/timeline'
import { useAchievementStore } from '@/store/useAchievementStore'

// ComplianceView spreads one shared `callbacks` object (profileOverride,
// onSelectLibrary/Threat/Timeline/Framework) across every For You persona
// view for interface consistency — kept in the type for that, but the
// simplified card has nothing to select into, so nothing is destructured.
interface CuriousOrientationViewProps {
  profileOverride?: Partial<UserProfile>
  onSelectLibrary?: (item: LibraryItem) => void
  onSelectThreat?: (item: ThreatData) => void
  onSelectTimeline?: (item: TimelineEvent) => void
  onSelectFramework?: (item: ComplianceFramework) => void
}

export const CuriousOrientationView: FC<CuriousOrientationViewProps> = () => {
  // CC-15: drive the met-the-quantum-threat achievement for curious users.
  useEffect(() => {
    useAchievementStore.getState().recordSectionVisit('curious:threats-orientation')
  }, [])

  /**
   * "Who makes the rules, and when do they start" — B+ remediation 4.6
   * (2026-08-10). The card above explains what compliance rules ARE; the
   * review's ask was to name the bodies, because "a grid of twenty framework
   * acronyms" is the thing a newcomer cannot parse and a short list of named
   * institutions is the thing they can.
   *
   * DERIVED from the live framework set: the bodies that actually require
   * post-quantum algorithms, ordered by their earliest recorded deadline, so
   * this cannot drift from the landscape it summarises. A body whose earliest
   * date is unrecorded sorts last and says so rather than being dropped —
   * "no date yet" is information for this reader too.
   */
  const ruleMakers = useMemo(() => ruleMakerBodies(), [])

  const columns: DataColumn<RuleMakerBody>[] = [
    { key: 'body', header: 'Rule maker', phone: 'title' },
    {
      key: 'when',
      header: 'When they start',
      phone: 'meta',
      render: (r) =>
        r.earliest !== null
          ? `first deadline ${r.earliest}${r.count > 1 ? `, across ${r.count} rules` : ''}`
          : `${r.count > 1 ? `${r.count} rules, ` : ''}no date set yet`,
    },
  ]

  return (
    <div className="space-y-4">
      <CardGrid
        title="Does this affect me?"
        description="Rules about cryptography come in different kinds, and only some of them name an algorithm. Which ones apply to you depends on your country, sector and systems, so check each rule's scope. The full Landscape below lists them, filterable by country and industry."
        dataAttrs={{ 'data-section-id': 'curious-explainer' }}
        className="scroll-mt-20"
        cards={[
          {
            id: 'risk-obligations',
            title: 'Risk obligations',
            body: (
              <p className="type-small text-muted-foreground">
                A legal duty to manage risk that names no algorithm. For example, the EU's NIS2
                Directive has Member States require essential and important entities to take
                risk-management measures, which include policies on the use of cryptography and,
                where appropriate, encryption (Article 21).
              </p>
            ),
          },
          {
            id: 'technical-standards',
            title: 'Technical standards',
            body: (
              <p className="type-small text-muted-foreground">
                Define how cryptography is built or tested. For example, FIPS 140-3 sets security
                requirements for cryptographic modules; it applies to US federal agencies and others
                may choose to adopt it.
              </p>
            ),
          },
          {
            id: 'guidance',
            title: 'Guidance',
            body: (
              <p className="type-small text-muted-foreground">
                Recommendations an authority publishes. For example, Germany's BSI TR-02102
                technical guidelines assess cryptographic mechanisms and give longer-term guidance
                on choosing them.
              </p>
            ),
          },
          {
            id: 'scoped-algorithm-mandates',
            title: 'Scoped algorithm mandates',
            body: (
              <p className="type-small text-muted-foreground">
                A rule that names algorithms for a defined scope. For example, CNSA 2.0 requires
                specific post-quantum algorithms (ML-KEM-1024 and ML-DSA-87, among others) in US
                national security systems; NSA does not mandate it outside them.
              </p>
            ),
          },
        ]}
      />
      {ruleMakers.length > 0 && (
        <DataTable
          title="Who makes the rules, and when they start"
          columns={columns}
          rows={ruleMakers}
          getTag={(r) => r.body}
          emptyThing="rule makers"
        />
      )}
      <Link
        to="/compliance?tab=progress-landscape&pillar=comply"
        className={roleButtonClass('secondary')}
      >
        See the full Compliance Landscape <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </div>
  )
}
