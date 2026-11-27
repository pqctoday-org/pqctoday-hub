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
import { NoticeLine } from '@/components/grammar'
import { usePersonaStore } from '@/store/usePersonaStore'
import { deriveDensity } from '@/components/BusinessCenter/lib/density'

const DENSITY_LABEL: Record<ReturnType<typeof deriveDensity>, string> = {
  basic: 'Basic',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

/**
 * The page's notice band (decision 40): one slim line, with the Educational reference text and the
 * density label folded behind its More ›.
 */
export function LearningFrameBanner() {
  const persona = usePersonaStore((s) => s.selectedPersona)
  const experienceLevel = usePersonaStore((s) => s.experienceLevel)
  const density = deriveDensity(persona, experienceLevel)

  return (
    <div data-testid="compliance-learning-frame-banner">
      <NoticeLine
        notA="a GRC system, legal advice, an applicability decision, or proof of compliance"
        more={
          <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
            <p className="min-w-0 flex-1">
              <span className="type-eyebrow mr-2">Educational reference</span>
              Learn how standards, certification evidence, and regulatory sources relate to PQC.
              This is not a GRC system, legal advice, an applicability decision, or proof of
              compliance.
            </p>
            <span className="shrink-0 whitespace-nowrap text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
              Density:{' '}
              <span className="font-semibold text-foreground">{DENSITY_LABEL[density]}</span>
            </span>
          </div>
        }
      />
    </div>
  )
}
