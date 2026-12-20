// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The top of a lesson (page mockup, decisions 86 and 87): the eyebrow with the stage, the title, the
 * one-line summary, the section count, the "For you" line, the one-line outside-your-path notice, and
 * one closed "About this lesson" section that holds Take first, the NICE skills, Why this matters,
 * Start here and About this content. The tabs follow it, so they sit near the top of the first screen.
 */
import type { ReactNode } from 'react'
import { Chip, PageHeader, RoleButton, type Crumb, type ShapeSection } from '@/components/grammar'
import { ModuleFitStrip } from '@/components/Journey/ModuleFitStrip'
import { ModuleJourneyHeader } from '@/components/Journey/ModuleJourneyHeader'
import { PersonaBlock } from '@/components/shared/PersonaBlock'
import { PERSONAS } from '@/data/learningPersonas'
import { personaBlocksFor } from '@/data/personaBlocks'
import { LEARN_MODULE_BY_ID } from '@/data/generated/learnModules.generated'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useShellChromeStore } from '@/store/useShellChromeStore'
import { LEARN_SECTIONS, MODULE_TO_TRACK } from '../moduleData'
import { ModuleNoticeLine } from './ModuleNoticeLine'
import { LESSON_GRAMMAR_COPY } from '@/data/lessonGrammarCopy'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { hasWorldModule } from '@/components/World/worldCoverage'
import { worldLearnHref } from '@/components/World/worldHref'

export interface LessonHeaderProps {
  moduleId: string
  title: string
  description?: ReactNode
  /** The chips of the lesson: track, phase, level, time. */
  chips: { word: string; title?: string }[]
  /** Where Learn goes back to: the places the learner came from, as breadcrumb crumbs after Learn. */
  crumbs: Crumb[]
  whyThisMatters?: string
  /** The manifest's "Start here" step, when it is on the learner's path. */
  startHere?: { text: string; stepNumber: number; onOpen?: () => void; unavailableLabel?: string }
  /** Drop the journey's header (resume line, step bar, outside-your-path notice) — not used by an embed. */
  hideJourney?: boolean
}

export interface LessonHeaderParts {
  /** The page header: breadcrumb, eyebrow, title, one line, section count, For you. */
  header: ReactNode
  /** The journey's notes (resume line, step bar, other-role lens): the notice slot. Null when there are none to draw. */
  journey: ReactNode
  /** The closed About this lesson section (decision 86). */
  about: ShapeSection
}

/** The lesson's top as the reading shape's parts: the header, the notice slot and the About section. */
export function useLessonHeader({
  moduleId,
  title,
  description,
  chips,
  crumbs,
  whyThisMatters,
  startHere,
  hideJourney,
}: LessonHeaderProps): LessonHeaderParts {
  const persona = usePersonaStore((s) => s.selectedPersona)
  const lesson = LEARN_MODULE_BY_ID[moduleId] // eslint-disable-line security/detect-object-injection
  const sections = LEARN_SECTIONS[moduleId]?.length // eslint-disable-line security/detect-object-injection
  const stage = lesson?.stageName
  const route = `/learn/${moduleId}`
  const forYou = personaBlocksFor(route)
    ? {
        // eslint-disable-next-line security/detect-object-injection -- PersonaId from the typed union
        role: persona ? PERSONAS[persona].label : 'every role',
        content: <PersonaBlock route={route} bare />,
      }
    : undefined
  const track = MODULE_TO_TRACK[moduleId] // eslint-disable-line security/detect-object-injection

  const about = (
    <div className="flex flex-col gap-3" data-testid="about-this-lesson">
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {chips.map((c) => (
            <Chip key={c.word} family="category" word={c.word} title={c.title} />
          ))}
        </div>
      )}
      <ModuleFitStrip moduleId={moduleId} />
      {whyThisMatters ? (
        <p className="type-body">
          <span className="font-semibold">Why this matters: </span>
          {whyThisMatters}
        </p>
      ) : null}
      {startHere ? (
        <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
          <p className="type-body min-w-0 flex-1">
            <span className="font-semibold">Start here: </span>
            {startHere.text}
          </p>
          {startHere.onOpen ? (
            <RoleButton emphasis="secondary" dense onClick={startHere.onOpen}>
              Open step {startHere.stepNumber}
            </RoleButton>
          ) : startHere.unavailableLabel ? (
            <p className="type-small font-semibold text-muted-foreground">
              {startHere.unavailableLabel}
            </p>
          ) : null}
        </div>
      ) : null}
      <ModuleNoticeLine moduleId={moduleId} />
    </div>
  )

  const grammarCopy = Object.hasOwn(LESSON_GRAMMAR_COPY, moduleId)
    ? // eslint-disable-next-line security/detect-object-injection -- guarded by Object.hasOwn
      LESSON_GRAMMAR_COPY[moduleId]
    : undefined

  return {
    header: (
      <PageHeader
        breadcrumb={crumbs}
        eyebrow={
          grammarCopy
            ? undefined
            : stage
              ? `Learn · ${stage}`
              : track
                ? `Learn · ${track}`
                : undefined
        }
        title={title}
        titleClassName="page-title"
        decision={grammarCopy?.decision}
        takeaway={grammarCopy?.takeaway}
        summary={grammarCopy ? undefined : description}
        count={
          sections ? { value: sections, unit: sections === 1 ? 'section' : 'sections' } : undefined
        }
        actions={
          <div className="flex flex-wrap items-center gap-3">
            {hasWorldModule(moduleId) && (
              <WorldLinkPill
                to={worldLearnHref(moduleId)}
                title="Open the City building that teaches this topic"
                testId="lesson-world-link"
              />
            )}
            <RoleButton
              emphasis="quiet"
              dense
              onClick={() => useShellChromeStore.getState().toggleFocusMode()}
              className="hidden lg:inline-flex"
            >
              Focus
            </RoleButton>
          </div>
        }
        forYou={forYou}
      />
    ),
    journey: hideJourney ? null : <ModuleJourneyHeader moduleId={moduleId} />,
    about: { id: 'about-this-lesson', level: 'limits', title: 'About this lesson', content: about },
  }
}
