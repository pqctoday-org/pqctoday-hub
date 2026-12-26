// SPDX-License-Identifier: AGPL-3.0-only
/**
 * ReportVerdictBlock — the redesign's persona-aware "verdict": the same assessed
 * risk re-led for the active role. Sits above the existing "Do this first" hero so
 * the user gets a one-paragraph read of what their result MEANS for them before the
 * full report scroll. Persona comes from the global lens (usePersonaStore).
 */
import { Chip } from '@/components/grammar'
import { reportVerdict } from '@/data/reportVerdicts'
import type { PersonaId } from '@/data/learningPersonas'
import type { AssessmentResult } from '@/hooks/assessmentTypes'

interface ReportVerdictBlockProps {
  persona: PersonaId | null
  result: AssessmentResult
  sample?: boolean
}

export function ReportVerdictBlock({ persona, result, sample = false }: ReportVerdictBlockProps) {
  const verdict = reportVerdict(persona, result, sample)
  return (
    <div className="rounded-2xl border border-border bg-card p-4 print:border-0 print:p-0">
      <div className="mb-1.5 flex items-center gap-2">
        <span className="type-eyebrow font-extrabold text-heading">
          {sample ? 'Sample verdict' : 'Verdict'}
        </span>
        <span className="print:hidden">
          <Chip family="category" word={verdict.tag} />
        </span>
      </div>
      <p className="type-body leading-relaxed text-foreground">{verdict.narrative}</p>
    </div>
  )
}
