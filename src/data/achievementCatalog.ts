// SPDX-License-Identifier: AGPL-3.0-only
import type { AchievementDefinition, ActivitySnapshot } from '@/types/AchievementTypes'
import type { PersonaId } from './learningPersonas'

/** Recorded by HsmPlayground (/playground/hsm), which is not a WORKSHOP_TOOLS entry. */
export const HSM_PLAYGROUND_TOOL_ID = 'hsm'

export const ACHIEVEMENT_CATALOG: AchievementDefinition[] = [
  // ═══════════════════════════════════════════════════════════════
  // CONSISTENCY
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'streak-3',
    title: 'Getting Started',
    description: 'Maintained a 3-day learning streak',
    category: 'consistency',
    rarity: 'common',
    icon: 'Flame',
    condition: (s: ActivitySnapshot) => s.currentStreak >= 3 || s.longestStreak >= 3,
  },
  {
    id: 'streak-7',
    title: 'Dedicated Learner',
    description: 'Maintained a 7-day learning streak',
    category: 'consistency',
    rarity: 'uncommon',
    icon: 'Flame',
    condition: (s) => s.currentStreak >= 7 || s.longestStreak >= 7,
  },
  {
    id: 'streak-14',
    title: 'Two-Week Warrior',
    description: 'Maintained a 14-day learning streak',
    category: 'consistency',
    rarity: 'rare',
    icon: 'Flame',
    condition: (s) => s.currentStreak >= 14 || s.longestStreak >= 14,
  },
  {
    id: 'streak-30',
    title: 'Monthly Master',
    description: 'Maintained a 30-day learning streak',
    category: 'consistency',
    rarity: 'epic',
    icon: 'Crown',
    condition: (s) => s.currentStreak >= 30 || s.longestStreak >= 30,
  },
  {
    id: 'sessions-10',
    title: 'Regular Visitor',
    description: 'Visited on 10 separate days',
    category: 'consistency',
    rarity: 'common',
    icon: 'Calendar',
    condition: (s) => s.totalSessions >= 10,
  },
  {
    id: 'sessions-25',
    title: 'Loyal User',
    description: 'Visited on 25 separate days',
    category: 'consistency',
    rarity: 'uncommon',
    icon: 'CalendarCheck',
    condition: (s) => s.totalSessions >= 25,
  },
  {
    id: 'sessions-50',
    title: 'Power User',
    description: 'Visited on 50 separate days',
    category: 'consistency',
    rarity: 'rare',
    icon: 'CalendarCheck',
    condition: (s) => s.totalSessions >= 50,
  },
  {
    id: 'sessions-100',
    title: 'Centurion',
    description: 'Visited on 100 separate days',
    category: 'consistency',
    rarity: 'epic',
    icon: 'Trophy',
    condition: (s) => s.totalSessions >= 100,
  },
  {
    id: 'comeback',
    title: 'Welcome Back',
    description: 'Returned after a 3+ day absence',
    category: 'consistency',
    rarity: 'common',
    icon: 'RotateCcw',
    secret: true,
    condition: (s) => s.lastGapDays >= 3 && s.totalSessions > 1,
  },

  // ═══════════════════════════════════════════════════════════════
  // WORKSHOP DEPTH
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'first-step',
    title: 'First Steps',
    description: 'Completed your first workshop step',
    category: 'workshop-depth',
    rarity: 'common',
    icon: 'Footprints',
    condition: (s) => s.totalCompletedSteps >= 1,
  },
  {
    id: 'first-module',
    title: 'Module Complete',
    description: 'Completed all steps in a module',
    category: 'workshop-depth',
    rarity: 'common',
    icon: 'CheckCircle',
    condition: (s) => s.completedModuleIds.length >= 1,
  },
  {
    id: 'track-complete',
    title: 'Track Specialist',
    description: 'Completed every module in a learning track',
    category: 'workshop-depth',
    rarity: 'rare',
    icon: 'Route',
    condition: (s) => s.completedTrackIds.length >= 1,
  },
  {
    id: 'first-key',
    title: 'Key Maker',
    description: 'Generated your first cryptographic key',
    category: 'workshop-depth',
    rarity: 'common',
    icon: 'Key',
    condition: (s) => s.totalArtifactKeys >= 1,
  },
  {
    id: 'five-keys',
    title: 'Key Collection',
    description: 'Generated 5 cryptographic keys',
    category: 'workshop-depth',
    rarity: 'uncommon',
    icon: 'KeyRound',
    condition: (s) => s.totalArtifactKeys >= 5,
  },
  {
    id: 'first-cert',
    title: 'Certificate Authority',
    description: 'Generated your first certificate',
    category: 'workshop-depth',
    rarity: 'uncommon',
    icon: 'BadgeCheck',
    condition: (s) => s.totalArtifactCerts >= 1,
  },
  {
    id: 'first-exec-doc',
    title: 'Executive Producer',
    description: 'Created your first executive document',
    category: 'workshop-depth',
    rarity: 'uncommon',
    icon: 'FileText',
    condition: (s) => s.totalArtifactExecDocs >= 1,
  },
  {
    id: 'deep-diver',
    title: 'Deep Diver',
    description: 'Spent 30+ minutes in a single module',
    category: 'workshop-depth',
    rarity: 'uncommon',
    icon: 'Timer',
    condition: (s) => s.deepDiveModuleIds.length >= 1,
  },
  {
    id: 'completionist',
    title: 'Completionist',
    description: 'Checked every learn section in a module',
    category: 'workshop-depth',
    rarity: 'uncommon',
    icon: 'ListChecks',
    condition: (s) => s.modulesWithAllLearnSections.length >= 1,
  },
  {
    id: 'quiz-first-ten',
    title: 'Quiz Starter',
    description: 'Correctly answered 10 quiz questions',
    category: 'workshop-depth',
    rarity: 'common',
    icon: 'HelpCircle',
    condition: (s) => s.quizQuestionsCorrect >= 10,
  },
  {
    id: 'modules-5',
    title: 'Five Down',
    description: 'Completed 5 learning modules',
    category: 'workshop-depth',
    rarity: 'uncommon',
    icon: 'BookOpen',
    condition: (s) => s.completedModuleIds.length >= 5,
  },
  {
    id: 'modules-10',
    title: 'Double Digits',
    description: 'Completed 10 learning modules',
    category: 'workshop-depth',
    rarity: 'rare',
    icon: 'GraduationCap',
    condition: (s) => s.completedModuleIds.length >= 10,
  },
  {
    id: 'modules-25',
    title: 'Quarter Century',
    description: 'Completed 25 learning modules',
    category: 'workshop-depth',
    rarity: 'epic',
    icon: 'Award',
    condition: (s) => s.completedModuleIds.length >= 25,
  },
  {
    id: 'tracks-3',
    title: 'Triple Tracker',
    description: 'Completed 3 learning tracks',
    category: 'workshop-depth',
    rarity: 'rare',
    icon: 'Route',
    condition: (s) => s.completedTrackIds.length >= 3,
  },
  {
    id: 'quiz-hundred',
    title: 'Quiz Legend',
    description: 'Correctly answered 100 quiz questions',
    category: 'workshop-depth',
    rarity: 'epic',
    icon: 'Crown',
    condition: (s) => s.quizQuestionsCorrect >= 100,
  },

  // ═══════════════════════════════════════════════════════════════
  // CROSS-FEATURE EXPLORATION
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'playground-first',
    title: 'Lab Rat',
    description: 'Performed your first playground operation',
    category: 'cross-feature',
    rarity: 'common',
    icon: 'FlaskConical',
    condition: (s) => s.playgroundOperationCount >= 1,
  },
  {
    id: 'playground-breadth-3',
    title: 'Lab Explorer',
    description: 'Used 3+ different Playground tools',
    category: 'cross-feature',
    rarity: 'common',
    icon: 'Microscope',
    condition: (s) => s.playgroundToolsUsed.length >= 3,
  },
  {
    id: 'playground-breadth-10',
    title: 'Tool Collector',
    description: 'Used 10+ different Playground tools',
    category: 'cross-feature',
    rarity: 'uncommon',
    icon: 'Wrench',
    condition: (s) => s.playgroundToolsUsed.length >= 10,
  },
  {
    id: 'playground-hsm',
    title: 'HSM Operator',
    description: 'Opened the HSM Playground (PKCS#11)',
    category: 'cross-feature',
    rarity: 'uncommon',
    icon: 'ShieldCheck',
    // The PKCS#11 Walkthrough tool ('pkcs11-sim') was removed in v2.94.2 and
    // its successor, /playground/hsm, is a dedicated route outside
    // WORKSHOP_TOOLS that recorded nothing — so this rung had been unreachable
    // since. HsmPlayground now records HSM_PLAYGROUND_TOOL_ID on open; the
    // legacy id stays accepted so a badge earned before the removal still counts.
    condition: (s) =>
      s.playgroundToolsUsed.includes(HSM_PLAYGROUND_TOOL_ID) ||
      s.playgroundToolsUsed.includes('pkcs11-sim'),
  },
  {
    id: 'playground-hybrid',
    title: 'Hybrid Pioneer',
    description: 'Used the Hybrid KEM + ECDH tool',
    category: 'cross-feature',
    rarity: 'uncommon',
    icon: 'Lock',
    condition: (s) => s.playgroundToolsUsed.includes('hybrid-encrypt'),
  },
  {
    id: 'chat-engaged',
    title: 'Conversation Starter',
    description: 'Asked the PQC Assistant 10 or more questions',
    category: 'cross-feature',
    rarity: 'common',
    icon: 'MessageCircle',
    condition: (s) => s.chatMessageCount >= 10,
  },
  {
    id: 'assessment-done',
    title: 'Self-Assessed',
    description: 'Completed the risk assessment wizard',
    category: 'cross-feature',
    rarity: 'uncommon',
    icon: 'ClipboardCheck',
    condition: (s) => s.assessmentCompleted,
  },
  {
    id: 'compliance-explorer',
    title: 'Compliance Explorer',
    description: 'Selected 3+ compliance frameworks',
    category: 'cross-feature',
    rarity: 'uncommon',
    icon: 'ShieldCheck',
    condition: (s) => s.complianceFrameworkCount >= 3,
  },
  {
    id: 'migrate-planner',
    title: 'Migration Planner',
    description: 'Selected 5+ products in Migrate',
    category: 'cross-feature',
    rarity: 'uncommon',
    icon: 'ArrowRightLeft',
    condition: (s) => s.migrateProductCount >= 5,
  },
  {
    id: 'section-explorer',
    title: 'Explorer',
    description: 'Visited 5+ different app sections',
    category: 'cross-feature',
    rarity: 'common',
    icon: 'Compass',
    condition: (s) => s.sectionsVisited.length >= 5,
  },
  {
    id: 'city-questions-10',
    title: 'City Learner',
    description: 'Answered 10 check questions in the World’s City',
    category: 'cross-feature',
    rarity: 'common',
    icon: 'Compass',
    condition: (s) => s.cityQuestionsAnswered >= 10,
  },
  {
    id: 'full-journey',
    title: 'Full Journey',
    description: 'Used Learn, Assess, Migrate, Playground, Simulation, and the Assistant',
    category: 'cross-feature',
    rarity: 'epic',
    icon: 'Sparkles',
    secret: true,
    condition: (s) => {
      const required = ['learn', 'assess', 'migrate', 'playground', 'simulation']
      return required.every((r) => s.sectionsVisited.includes(r)) && s.chatMessageCount >= 1
    },
  },
  {
    id: 'quiz-fifty',
    title: 'Quiz Master',
    description: 'Correctly answered 50 quiz questions',
    category: 'cross-feature',
    rarity: 'rare',
    icon: 'Trophy',
    condition: (s) => s.quizQuestionsCorrect >= 50,
  },
  {
    id: 'first-endorsement',
    title: 'Community Voice',
    description: 'Endorsed your first resource',
    category: 'cross-feature',
    rarity: 'common',
    icon: 'ThumbsUp',
    condition: (s: ActivitySnapshot) => s.endorsementCount >= 1,
  },

  // ═══════════════════════════════════════════════════════════════
  // RESEARCH LADDER (B+ remediation 2.3, 2026-08-10)
  //
  // Researcher was the one persona with neither a named belt ladder nor a
  // capstone — "a ladder with no rungs demotivates more than no ladder at
  // all". The handoff offered a choice between a research ladder and a clean
  // exemption; this is the ladder, shaped as the review specified:
  // cite → reproduce → counter-claim.
  //
  // Every condition below reads a field that is ACTUALLY WRITTEN today —
  // `sectionsVisited` via AchievementSectionTracker, `playgroundToolsUsed`
  // via PlaygroundToolRoute/TryToolModalHost/WorkshopToolsTab, and
  // `endorsementCount` derived from the endorsement records store. No new
  // tracking was invented for these, deliberately: an achievement whose
  // signal nothing records is exactly the missing rung this item exists to
  // remove. Category is 'cross-feature' rather than a new 'research' one so
  // the existing category filters/badges keep working unchanged.
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'research-sourced',
    title: 'Visited the References',
    description: 'Visited the Library and Timeline to explore their references',
    category: 'cross-feature',
    rarity: 'common',
    icon: 'BookOpen',
    condition: (s: ActivitySnapshot) =>
      s.sectionsVisited.includes('library') && s.sectionsVisited.includes('timeline'),
  },
  {
    id: 'research-reproduced',
    title: 'Explored a Tool',
    description: 'Opened a Playground tool; run its sample checks to inspect the results',
    category: 'cross-feature',
    rarity: 'uncommon',
    icon: 'Microscope',
    // Existing tracking records tool visits, not execution or successful verification.
    // Keep the stable award ID for saved progress; describe only that participation.
    condition: (s: ActivitySnapshot) => s.playgroundToolsUsed.length >= 1,
  },
  {
    id: 'research-counter-claim',
    title: 'Put It on the Record',
    description: 'Endorsed or challenged three sources — the hub’s counter-claim mechanism',
    category: 'cross-feature',
    rarity: 'rare',
    icon: 'Scale',
    condition: (s: ActivitySnapshot) => s.endorsementCount >= 3,
  },

  // ═══════════════════════════════════════════════════════════════
  // SIMULATION (Wave 4, WP4.5) — condition fields sourced from
  // useSimulationStore's lifetime counters (useAchievementChecker.ts).
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'sim-run-complete',
    title: 'Migration Complete',
    description: 'Completed a full Simulation run — every phase cleared',
    category: 'cross-feature',
    rarity: 'uncommon',
    icon: 'Rocket',
    condition: (s) => s.simRunsCompleted >= 1,
  },
  {
    id: 'sim-clean-run',
    title: 'Clean Run',
    description: 'Completed a Simulation run without falling for a single common failure',
    category: 'cross-feature',
    rarity: 'rare',
    icon: 'ShieldCheck',
    condition: (s) => s.simZeroTrapPhases >= 1,
  },
  {
    id: 'sim-hard-win',
    title: 'Under Pressure',
    description: 'Completed a Simulation run on Hard difficulty',
    category: 'cross-feature',
    rarity: 'rare',
    icon: 'Crown',
    condition: (s) => s.simHardWin,
  },
  {
    id: 'sim-on-time',
    title: 'Perfect Timing',
    description: 'Landed every transformation objective on schedule in one run',
    category: 'cross-feature',
    rarity: 'epic',
    icon: 'Timer',
    condition: (s) => s.simOnTimeObjectives >= 3,
  },
  {
    id: 'sim-jurisdictions',
    title: 'Globe-Trotter',
    description: 'Played the Simulation across 3+ country jurisdictions',
    category: 'cross-feature',
    rarity: 'uncommon',
    icon: 'Globe',
    condition: (s) => s.simJurisdictionsPlayed.length >= 3,
  },

  // ═══════════════════════════════════════════════════════════════
  // BUSINESS
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'business-first',
    title: 'Business Minded',
    description: 'Opened your first Command Center tool',
    category: 'business',
    rarity: 'common',
    icon: 'Briefcase',
    condition: (s: ActivitySnapshot) => s.businessToolsUsed.length >= 1,
  },
  {
    id: 'business-strategist',
    title: 'Strategist',
    description: 'Opened 5 distinct Command Center tool pages',
    category: 'business',
    rarity: 'uncommon',
    icon: 'BarChart3',
    condition: (s) => s.businessToolsUsed.length >= 5,
  },
  {
    id: 'business-complete',
    title: 'Viewed 14 Tools',
    description: 'Opened 14 distinct Command Center tool pages',
    category: 'business',
    rarity: 'rare',
    icon: 'Building2',
    condition: (s) => s.businessToolsUsed.length >= 14,
  },

  // ═══════════════════════════════════════════════════════════════
  // CURIOUS-ONLY (CC-15) — exposed only to the curious persona via
  // PERSONA_EXCLUDED_ACHIEVEMENTS in personaConfig.ts. Conditions read
  // sectionsVisited entries seeded by Glossary / LibraryView / CuriousOrientationView.
  // ═══════════════════════════════════════════════════════════════
  {
    id: 'first-jargon-decoded',
    title: 'First Jargon Decoded',
    description: 'Opened the glossary to look up a term',
    category: 'cross-feature',
    rarity: 'common',
    icon: 'BookOpen',
    condition: (s) => s.sectionsVisited.includes('curious:glossary-opened'),
  },
  {
    id: 'first-standard-read',
    title: 'First Standard Read',
    description: 'Opened your first standard or RFC from the library',
    category: 'cross-feature',
    rarity: 'common',
    icon: 'FileText',
    condition: (s) => s.sectionsVisited.includes('curious:library-read'),
  },
  {
    id: 'met-the-quantum-threat',
    title: 'Met the Quantum Threat',
    description: 'Read the plain-language compliance orientation',
    category: 'cross-feature',
    rarity: 'common',
    icon: 'ShieldAlert',
    condition: (s) => s.sectionsVisited.includes('curious:threats-orientation'),
  },
]

/** O(1) lookup map derived from catalog */
export const ACHIEVEMENT_MAP: Record<string, AchievementDefinition> = Object.fromEntries(
  ACHIEVEMENT_CATALOG.map((a) => [a.id, a])
)

export const ACHIEVEMENT_COUNT = ACHIEVEMENT_CATALOG.length

/**
 * The ladder a role can actually climb — B+ remediation 2.3 (2026-08-10,
 * rebuild per user decision).
 *
 * The previous model was a DENY-LIST (`PERSONA_EXCLUDED_ACHIEVEMENTS`) applied
 * only to the badge grid's rendering, while the denominator stayed at the full
 * catalog and the checker awarded from it. So an executive saw "4/51" against a
 * scoreboard eleven of whose rungs they could never reach, and could be awarded
 * one of those eleven anyway. That is the "ladder with missing rungs" the
 * review said demotivates more than no ladder at all.
 *
 * This inverts it: `personaLadder` is the list, and it is what both the grid and
 * the checker read. The exclusion data survives as the SOURCE of the decision —
 * it encodes real, documented calls (an executive is not being sent to generate
 * five keys) — but nothing downstream applies it ad hoc any more.
 *
 * ONE DELIBERATE ASYMMETRY. Anything a reader has ALREADY unlocked stays
 * visible and stays counted, even if their current role would not offer it.
 * Roles are switchable and progress is real; retroactively deleting somebody's
 * badge because they changed hats would be a worse bug than the one this fixes.
 * `personaLadderFor` therefore takes the unlocked ids and unions them in.
 */
export function personaLadder(
  personaId: PersonaId | null,
  excludedIds: readonly string[] = []
): AchievementDefinition[] {
  if (!personaId) return ACHIEVEMENT_CATALOG
  const excluded = new Set(excludedIds)
  return ACHIEVEMENT_CATALOG.filter((a) => !excluded.has(a.id))
}

/**
 * The ladder as displayed: what this role can reach, plus anything already
 * earned under a previous role. See the asymmetry note above.
 */
export function personaLadderFor(
  personaId: PersonaId | null,
  excludedIds: readonly string[],
  unlockedIds: ReadonlySet<string>
): AchievementDefinition[] {
  if (!personaId) return ACHIEVEMENT_CATALOG
  const excluded = new Set(excludedIds)
  return ACHIEVEMENT_CATALOG.filter((a) => !excluded.has(a.id) || unlockedIds.has(a.id))
}
