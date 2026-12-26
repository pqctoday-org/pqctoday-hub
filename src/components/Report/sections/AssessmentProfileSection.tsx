// SPDX-License-Identifier: AGPL-3.0-only
// /report's "Assessment Profile" section (REPORT_SECTION_ORDER: 'assessmentProfile').
// Extracted from ReportContent.tsx — see reportSectionToCswp39.ts.
import { Chip } from '@/components/grammar'
import { Briefcase } from 'lucide-react'
import type { AssessmentProfile } from '../../../hooks/assessmentTypes'
import { timelineAnswerLabel } from '../../../utils/timelineMilestone'
import {
  CollapsibleSection,
  ProfileField,
  MIGRATION_STATUS_LABELS,
  CREDENTIAL_LIFETIME_LABELS,
  SCALE_LABELS,
  AGILITY_LABELS,
  TIMELINE_LABELS,
} from './reportContentShared'

export const AssessmentProfileSummary = ({
  profile,
  defaultOpen = false,
}: {
  profile: AssessmentProfile
  defaultOpen?: boolean
}) => {
  return (
    <CollapsibleSection
      title="Assessment Profile"
      icon={<Briefcase className="text-primary" size={20} />}
      defaultOpen={defaultOpen}
      infoTip="assessmentProfile"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <ProfileField label="Industry" value={profile.industry} />
        <ProfileField label="Country" value={profile.country || 'Not specified'} />
        {!!profile.additionalCountries?.length && (
          <ProfileField label="Also regulated in" value={profile.additionalCountries.join(', ')} />
        )}
        <ProfileField
          label="Algorithms"
          value={
            profile.algorithmUnknown
              ? 'Unknown (conservative defaults)'
              : profile.algorithmsSelected.length > 0
                ? profile.algorithmsImplied?.length
                  ? `${profile.algorithmsSelected.length} selected (+ ${profile.algorithmsImplied.length} from categories)`
                  : `${profile.algorithmsSelected.length} selected`
                : profile.algorithmCategories?.length
                  ? `${profile.algorithmCategories.join(', ')} (all algorithms assumed)`
                  : 'None'
          }
        />
        <ProfileField
          label="Sensitivity"
          value={
            profile.sensitivityUnknown
              ? 'Unknown (assumed high)'
              : profile.sensitivityLevels.join(', ') || 'None'
          }
        />
        <ProfileField
          label="Compliance"
          value={
            profile.complianceUnknown
              ? 'Unknown'
              : profile.complianceFrameworks.length > 0
                ? `${profile.complianceFrameworks.length} framework${profile.complianceFrameworks.length !== 1 ? 's' : ''}`
                : 'None'
          }
        />
        <ProfileField
          label="Migration Status"
          value={MIGRATION_STATUS_LABELS[profile.migrationStatus] ?? profile.migrationStatus}
        />
        {profile.mode === 'comprehensive' && (
          <>
            <ProfileField
              label="Use Cases"
              value={
                profile.useCasesUnknown
                  ? 'Unknown'
                  : profile.useCases?.length
                    ? profile.useCases.join(', ')
                    : 'None'
              }
            />
            <ProfileField
              label="Data Retention"
              value={
                profile.retentionUnknown
                  ? 'Unknown (industry default)'
                  : profile.retentionPeriods?.join(', ') || 'None'
              }
            />
            <ProfileField
              label="Credential Lifetime"
              value={
                profile.credentialLifetimeUnknown
                  ? 'Unknown (conservative 10y)'
                  : profile.credentialLifetimes?.length
                    ? profile.credentialLifetimes
                        .map((v) => CREDENTIAL_LIFETIME_LABELS[v] ?? v)
                        .join(', ')
                    : 'None'
              }
            />
            <ProfileField
              label="Org Scale"
              value={
                profile.scaleUnknown
                  ? 'Unknown (industry default)'
                  : profile.systemScale
                    ? profile.teamSize
                      ? `${SCALE_LABELS[profile.systemScale] ?? profile.systemScale} systems, ${SCALE_LABELS[profile.teamSize] ?? profile.teamSize} engineers`
                      : `${SCALE_LABELS[profile.systemScale] ?? profile.systemScale} systems`
                    : undefined
              }
            />
            <ProfileField
              label="Crypto Agility"
              value={profile.cryptoAgility ? AGILITY_LABELS[profile.cryptoAgility] : undefined}
            />
            <ProfileField
              label="Infrastructure"
              value={
                profile.infrastructureUnknown
                  ? 'Unknown'
                  : profile.infrastructure?.length
                    ? `${profile.infrastructure.length} layer${profile.infrastructure.length !== 1 ? 's' : ''}`
                    : 'None'
              }
            />
            <ProfileField
              label="Crypto Libraries"
              value={
                profile.cryptoLibraries?.length ? profile.cryptoLibraries.join(', ') : undefined
              }
            />
            <ProfileField
              label="Automation"
              value={
                profile.infraAutomation?.length ? profile.infraAutomation.join(', ') : undefined
              }
            />
            <ProfileField
              label="Vendor Model"
              value={
                profile.vendorUnknown
                  ? 'Unknown'
                  : profile.vendorDependency?.replace('-', ' ') || undefined
              }
            />
            <ProfileField
              label="Timeline Pressure"
              value={timelineAnswerLabel(
                profile.timelinePressure,
                profile.timelineMilestone,
                profile.timelinePressure ? TIMELINE_LABELS[profile.timelinePressure] : undefined
              )}
            />
          </>
        )}
      </div>
      <div className="mt-2">
        <Chip
          family="category"
          word={profile.mode === 'comprehensive' ? 'Comprehensive Assessment' : 'Quick Assessment'}
        />
      </div>
    </CollapsibleSection>
  )
}
