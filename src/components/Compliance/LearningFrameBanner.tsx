// SPDX-License-Identifier: AGPL-3.0-only
/**
 * LearningFrameBanner — Compliance copy.
 *
 * Same component shape as the Command Center version. Renders a small,
 * top-of-page banner that names what kind of page this is so visitors don't
 * mistake the catalog for a workspace.
 *
 * Density derives from the persona store (see `BusinessCenter/lib/density`).
 */
import { NoticeLine, TagChip } from '@/components/grammar'
import { usePersonaStore } from '@/store/usePersonaStore'
import { deriveDensity } from '@/components/BusinessCenter/lib/density'
import { complianceFrameworks } from '@/data/complianceData'
import { summarizeComplianceDataQuality } from './complianceDataQuality'

const DATA_QUALITY = summarizeComplianceDataQuality(complianceFrameworks)

const DENSITY_LABEL: Record<ReturnType<typeof deriveDensity>, string> = {
  basic: 'Basic',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

/**
 * The page's notice band (decision 40): one slim line, with the Educational reference text, the
 * density label and the catalogue coverage folded behind its More ›.
 */
export function LearningFrameBanner() {
  const persona = usePersonaStore((s) => s.selectedPersona)
  const experienceLevel = usePersonaStore((s) => s.experienceLevel)
  const density = deriveDensity(persona, experienceLevel)

  return (
    <div data-testid="compliance-learning-frame-banner">
      <NoticeLine
        text={`Educational reference, not legal advice. ${DATA_QUALITY.sourceCheckRecorded} of ${DATA_QUALITY.total} active entries have a source check from the past year.`}
        actions={
          <span data-testid="compliance-density" className="shrink-0 max-md:hidden">
            <TagChip>Density: {DENSITY_LABEL[density]}</TagChip>
          </span>
        }
        more={
          <div className="flex flex-col gap-2">
            <p>
              <span className="type-eyebrow mr-2">Educational reference</span>
              Learn how standards, certification evidence, and regulatory sources relate to PQC.
              This is not a GRC system, legal advice, an applicability decision, or proof of
              compliance.
            </p>
            <p className="md:hidden">
              Density: <span className="font-semibold">{DENSITY_LABEL[density]}</span>
            </p>
            <p data-testid="catalogue-coverage">
              <span className="font-semibold">Catalogue coverage:</span>{' '}
              {DATA_QUALITY.sourceCheckRecorded.toLocaleString()} of{' '}
              {DATA_QUALITY.total.toLocaleString()} active entries have a source check recorded
              within the last 12 months; {DATA_QUALITY.sourceCheckOlderThanYear.toLocaleString()}{' '}
              have an older check and {DATA_QUALITY.sourceCheckMissing.toLocaleString()} have no
              recorded check date. Missing freshness means “not tracked,” not “obsolete.”{' '}
              {DATA_QUALITY.bindingRows - DATA_QUALITY.bindingRowsMissingBasis} of{' '}
              {DATA_QUALITY.bindingRows} binding-classified entries include a stated basis.
            </p>
          </div>
        }
      />
    </div>
  )
}
