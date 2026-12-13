// SPDX-License-Identifier: AGPL-3.0-only
/**
 * CertEngineerSchemesView — the For You body for the cert-engineer persona on
 * /compliance (added 2026-09-29 with the persona). The reader produces or
 * judges certificates, so the view leads with the records and the schemes
 * rather than with obligations:
 *
 *   - Module certification landscape: the existing records summary
 *     (ModuleCertificationStatus), with a closing note for this reader.
 *   - Certification schemes: every certification-body framework, the ones
 *     that expect post-quantum cryptography first — derived from the live
 *     framework set, never a typed list.
 *   - Test before you submit: the ACVP suite, the Validation tab and the
 *     Product Records filtered by record type.
 *
 * Stage language follows the 2026-09-26 rule: a CAVP algorithm validation is
 * the prerequisite for a FIPS 140-3 certificate, never the certificate.
 */
import { certSchemesByExpectation } from './forYouSelection'
import { useMemo, type FC } from 'react'
import { Link } from 'react-router'
import { CardGrid, Chip, roleButtonClass, verbLabel } from '@/components/grammar'
import { useComplianceRefresh } from '../services'
import { ModuleCertificationStatus } from './parts/ModuleCertificationStatus'
import type { ComplianceFramework } from '../../../data/complianceData'
import type { UserProfile } from '../../../utils/applicabilityEngine'
import { useApplicabilityWithPaths } from '../../../hooks/useApplicabilityWithPaths'
import { ProfileEditor } from '../../applicability/parts/ProfileEditor'
import { ProfileSummary } from '../../applicability/parts/ProfileSummary'
import { FrameworkList } from '../../applicability/parts/ApplicabilityList'
import type { LibraryItem } from '../../../data/libraryData'
import type { ThreatData } from '../../../data/threatsData'
import type { TimelineEvent } from '../../../types/timeline'

// Same shared callback shape every For You view receives from ComplianceView.
interface CertEngineerSchemesViewProps {
  profileOverride?: Partial<UserProfile>
  onSelectLibrary?: (item: LibraryItem) => void
  onSelectThreat?: (item: ThreatData) => void
  onSelectTimeline?: (item: TimelineEvent) => void
  onSelectFramework?: (item: ComplianceFramework) => void
}

const TEST_LINKS = [
  {
    to: '/playground/hsm?tab=build&dtab=acvp',
    label: 'Run the ACVP vectors',
    desc: 'Selected NIST ACVP-Server reference samples and KATs, each result tagged with its evidence class',
  },
  {
    to: '/algorithms?tab=validation&section=kat',
    label: 'Validation tab',
    desc: 'Known-answer tests and implementation-attack notes per algorithm family',
  },
  {
    to: '/compliance?tab=records&rtab=fips',
    label: 'FIPS 140-3 records',
    desc: 'Module certificates, with the algorithms each lists as approved',
  },
  {
    to: '/compliance?tab=records&rtab=acvp',
    label: 'CAVP records',
    desc: 'Algorithm validations — the prerequisite stage, not a module certificate',
  },
  {
    to: '/compliance?tab=records&rtab=cc',
    label: 'Common Criteria records',
    desc: 'Certified products and the algorithms named in their Security Targets',
  },
  {
    to: '/compliance?tab=records&rtab=esv',
    label: 'Entropy (ESV) records',
    desc: 'SP 800-90B entropy source validations: the noise sources a module may rely on',
  },
] as const

const READINESS_ITEMS = [
  'Can you identify the module boundary and approved mode?',
  'Can you distinguish the software, firmware, hardware and operational environments?',
  'Can you trace each claimed approved algorithm to the relevant ACVP/CAVP evidence?',
  'Can you explain the entropy-source and ESV evidence boundary?',
  'Can you compare the security policy, caveats and evidence with the target configuration?',
  'Can you identify which questions require a laboratory, vendor or CMVP interpretation?',
] as const

function CertRecordsSummary() {
  const { data } = useComplianceRefresh()
  return (
    <ModuleCertificationStatus
      records={data ?? []}
      closingNote={
        <>
          — a CAVP validation counts here as an algorithm validation, never as a module certificate.
          Open the Records tab for a specific module and the algorithms its certificate lists as
          approved.
        </>
      }
    />
  )
}

export const CertEngineerSchemesView: FC<CertEngineerSchemesViewProps> = ({
  profileOverride,
  onSelectFramework,
}) => {
  const { profile, isEmpty, frameworks } = useApplicabilityWithPaths(profileOverride)
  const { expecting, others } = useMemo(
    () => certSchemesByExpectation(frameworks.map((result) => result.item)),
    [frameworks]
  )
  // Each scheme keeps the engine's result, so the row can say why it was listed.
  const expectingResults = useMemo(() => {
    const byId = new Map(frameworks.map((r) => [r.item.id, r]))
    return expecting.flatMap((fw) => byId.get(fw.id) ?? [])
  }, [frameworks, expecting])

  if (isEmpty) {
    return (
      <ProfileEditor
        profile={profile}
        message="Set your industry and country to scope certification schemes and submission evidence."
      />
    )
  }

  return (
    <div className="space-y-4">
      <ProfileSummary profile={profile} editable />
      <CertRecordsSummary />

      <div className="space-y-3" data-section-id="cert-engineer-readiness">
        <CardGrid
          title="Learn the submission evidence chain"
          description="Guided questions — not a readiness assessment or submission tracker"
          columns={1}
          cards={READINESS_ITEMS.map((item) => ({
            id: item,
            title: item,
            chips: <Chip family="category" word="Verify" />,
          }))}
        />
        <p className="type-small text-muted-foreground flex flex-wrap items-center gap-x-1">
          Use the current{' '}
          <a
            href="https://csrc.nist.gov/projects/cryptographic-module-validation-program/cmvp-fips-140-3-management-manual"
            target="_blank"
            rel="noopener noreferrer"
            className={roleButtonClass('quiet', true)}
          >
            CMVP Management Manual
          </a>{' '}
          and{' '}
          <a
            href="https://csrc.nist.gov/Projects/cryptographic-module-validation-program/fips-140-3-ig-announcements"
            target="_blank"
            rel="noopener noreferrer"
            className={roleButtonClass('quiet', true)}
          >
            FIPS 140-3 Implementation Guidance
          </a>
          ; do not rely on a cached checklist alone.
        </p>
      </div>

      <div data-section-id="cert-engineer-schemes" className="space-y-3 scroll-mt-20">
        <FrameworkList
          title="Certification schemes"
          description={
            expecting.length === 0
              ? 'No certification-body framework matched this profile. Broaden the profile or review the complete Landscape without treating it as applicable by default.'
              : 'In-scope schemes with recorded PQC requirements or guidance, first'
          }
          results={expectingResults}
          detail="scheme"
          emptyThing="certification schemes"
          onSelect={onSelectFramework}
        />
        {others.length > 0 && (
          <p className="type-small text-muted-foreground flex flex-wrap items-center gap-x-1">
            {others.length} more certification schemes record no PQC requirement yet.{' '}
            <Link
              to="/compliance?tab=progress-landscape&pillar=comply"
              className={roleButtonClass('quiet', true)}
            >
              See them in the Compliance Landscape
            </Link>
          </p>
        )}
      </div>

      <CardGrid
        title="Test before you submit"
        dataAttrs={{ 'data-section-id': 'cert-engineer-test-links' }}
        className="scroll-mt-20"
        cards={TEST_LINKS.map(({ to, label, desc }) => ({
          id: to,
          title: label,
          body: <p className="type-small text-muted-foreground">{desc}</p>,
          action: {
            label: verbLabel('open'),
            ariaLabel: `${verbLabel('open')} ${label}`,
            href: to,
          },
        }))}
      />
    </div>
  )
}
