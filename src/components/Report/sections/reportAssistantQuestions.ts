// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The questions the Readiness Report's "Ask Assistant" buttons ask. Each one follows the shape of one of the Assistant's
 * intent examples (the rule in `src/services/assistant/askFromPage.ts`), so the Assistant reads it the way it was built to:
 * a list, dates, a risk, planning or a name. Their tests ask the real engine from `/report`
 * (`src/services/assistant/reportQuestion.test.ts`).
 */
import { CRITICAL_INFRASTRUCTURE_SECTOR } from '@/data/threatRowRules'
import { FRAMEWORK_PHASES, type PhaseId } from '@/data/frameworkPhases'

/**
 * The Assistant's industry for each assessment industry whose own name is not one. The others (Finance & Banking,
 * Healthcare, Automotive, ...) are read as the Assistant's industry of the same or the longer name.
 */
const ASSISTANT_INDUSTRY: Record<string, string> = {
  Technology: 'IT Industry / Software',
  'Energy & Utilities': CRITICAL_INFRASTRUCTURE_SECTOR,
  Manufacturing: 'Cross-Industry',
  Other: 'Cross-Industry',
}

/** The industry name the Assistant knows for an assessment industry ('' when none was chosen). */
export function assistantIndustry(industry: string): string {
  const name = industry.trim()
  return Object.hasOwn(ASSISTANT_INDUSTRY, name) ? ASSISTANT_INDUSTRY[name] : name // eslint-disable-line security/detect-object-injection
}

/** Candidate algorithm transitions: a list, about the reader's industry. */
export function algorithmMigrationQuestion(industry: string): string {
  const name = assistantIndustry(industry)
  return name ? `List quantum-safe algorithms for ${name}.` : 'List quantum-safe algorithms.'
}

/** Compliance impact: the deadlines of the reader's country (or industry when no country was chosen). */
export function complianceImpactQuestion(industry: string, country: string): string {
  const place = country.trim()
  if (place) return `Which deadlines apply in ${place}?`
  const name = assistantIndustry(industry)
  return name ? `Which deadlines apply to ${name}?` : 'What are the PQC deadlines?'
}

/** The HNDL and HNFL risk windows: the threat itself. */
export function hndlQuestion(): string {
  return 'What is harvest now, decrypt later?'
}

/** Recommended actions: how an organisation in the reader's industry starts its migration. */
export function recommendedActionsQuestion(industry: string): string {
  const name = industry.trim()
  return name
    ? `How should an organisation in ${name} start its PQC migration?`
    : 'How should an organisation start its PQC migration?'
}

/** The priority index: the Risk Assessment that builds it (its card says what the index is and what it is not). */
export function priorityIndexQuestion(): string {
  return 'Risk Assessment'
}

/** Phase names the Assistant reads as something else ("Vendor & Supply Chain" reads as a products question). */
const PHASE_WORDS: Partial<Record<PhaseId, string>> = {
  p7: 'supply chain',
}

/** An open backlog action of the quantum readiness worksheet: the roadmap step it advances. */
export function qraActionQuestion(phase: PhaseId): string {
  const words = PHASE_WORDS[phase] ?? FRAMEWORK_PHASES[phase]?.name // eslint-disable-line security/detect-object-injection
  return words
    ? `What is the ${words} step of a migration roadmap?`
    : 'What is the first step of a migration roadmap?'
}
