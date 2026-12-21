// SPDX-License-Identifier: AGPL-3.0-only
import { formatDate } from '@/lib/format'
import { QUIZ_GRAMMAR_COPY } from '@/data/lessonGrammarCopy'
import React, { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import {
  CardGrid,
  Chip,
  FacetPill,
  NoticeLine,
  PageHeader,
  RoleButton,
  StepPage,
  WizardStep,
  verbLabel,
  type GridCard,
  type ShapeSection,
} from '@/components/grammar'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { QUIZ_ICON_MAP } from '../../common/quizTopicIcons'
import { OTHER_ROLES_SCORE_NOTE } from './roleScope'
import type { QuizCategory, QuizMode, QuizCategoryMeta } from './types'

const SECONDS_PER_QUESTION = 45
const QUICK_POOL_THRESHOLD_MIN = 15
const QUICK_PICK_QUESTIONS = 20
/** The three lengths a quiz offers, in minutes. */
const TIME_CHOICES = [5, 15, 45] as const

const aboutMinutes = (questions: number) =>
  Math.max(1, Math.round((questions * SECONDS_PER_QUESTION) / 60))

const DIFFICULTY_OPTIONS = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
] as const

type SetupStep = 'who' | 'time' | 'difficulty' | 'topics'

/** The pill of each step, and the question the step asks. */
const STEP_CHIP: Record<SetupStep, string> = {
  who: 'Who for',
  time: 'Time',
  difficulty: 'Difficulty',
  topics: 'Topics',
}
const STEP_QUESTION: Record<SetupStep, string> = {
  who: 'Who for',
  time: 'How much time do you have?',
  difficulty: 'Difficulty',
  topics: 'Topics',
}

const questionsFor = (minutes: number) => Math.round((minutes * 60) / SECONDS_PER_QUESTION)

interface QuizIntroProps {
  previousScores?: Record<string, number>
  /** `limit` caps the questions of a run on chosen topics at the length the learner picked. */
  onStart: (
    mode: QuizMode,
    categories: QuizCategory[],
    timeMinutes?: number,
    limit?: number
  ) => void
  quizMetadata?: { filename: string; lastUpdate: Date } | null
  totalPoolSize?: number
  quickPoolSize?: number
  initialTimeMinutes?: number
  categories: QuizCategoryMeta[]
  /** Full metadata for all categories so scoped views can still name topics even when filtered to 0 questions. */
  allCategories?: QuizCategoryMeta[]
  /** Pre-selected categories based on the active learning persona */
  initialCategories?: QuizCategory[]
  /** Categories explicitly requested via URL (?category=) or checkpoint state; renders a focused start card. */
  scopedCategories?: QuizCategory[]
  /** Label of a checkpoint when launched from a learning path phase */
  checkpointLabel?: string
  /** Open the full multi-step setup immediately (e.g. after clicking "Change Topics" on results). */
  initialCustomizing?: boolean
  /** Label of the active persona for the suggestion banner */
  personaLabel?: string
  /** The site-wide role, when one is set; the My role / All roles step is shown only then. */
  roleLabel?: string
  /** This quiz shows every role's questions (never the site-wide role). */
  allRoles?: boolean
  onAllRolesChange?: (allRoles: boolean) => void
  /** Lets the page hand focus to the All roles control after a notice button widens the quiz. */
  allRolesRadioRef?: React.RefObject<HTMLInputElement | null>
  /** Active industry filter from persona store (null = no filter) */
  industryFilter: string | null
  onClearIndustryFilter: () => void
  selectedDifficulties: string[]
  onToggleDifficulty: (difficulty: string) => void
  /** A note about the link or the filters (no question matches them): it sits in the notice slot, wrapped by the caller. */
  noticeNote?: React.ReactNode
}

/**
 * The quiz setup (UX grammar v2.1, section 6.3): one panel, one question at a time, in block 9.
 * Who for, Time, Difficulty, Topics; the last step starts the quiz. Focus layout: a prompt and its
 * control are all that is on screen.
 */
export const QuizIntro: React.FC<QuizIntroProps> = ({
  previousScores,
  onStart,
  quizMetadata,
  totalPoolSize,
  quickPoolSize,
  initialTimeMinutes = 15,
  categories,
  allCategories,
  initialCategories,
  scopedCategories,
  checkpointLabel,
  initialCustomizing = false,
  personaLabel,
  roleLabel,
  allRoles = false,
  onAllRolesChange,
  allRolesRadioRef,
  industryFilter,
  onClearIndustryFilter,
  selectedDifficulties,
  onToggleDifficulty,
  noticeNote,
}) => {
  const [selectedCategories, setSelectedCategories] = useState<QuizCategory[]>(
    initialCategories ?? []
  )
  const [customizing, setCustomizing] = useState(initialCustomizing)
  const [scopedQuickPick, setScopedQuickPick] = useState(false)
  const [timeMinutes, setTimeMinutes] = useState(initialTimeMinutes)
  const [fullQuiz, setFullQuiz] = useState(false)
  // Set when the reader goes back to "My role": the topics only other roles have leave the list, so
  // the ticks on them must leave too, or Start would count topics the reader cannot see.
  const dropHiddenTopicsAfterScopeChange = useRef(false)
  // Set while the reader changes the role scope here, so a change made elsewhere (the notice's
  // button) can be told apart: that one brings the reader back to the step that shows it.
  const scopeChangedHere = useRef(false)
  // Set when widening to all roles from outside this panel expands the full setup so focus moves
  // to the All roles radio as soon as it mounts.
  const focusAllRolesOnExpand = useRef(false)

  const isScoped = Boolean(scopedCategories && scopedCategories.length > 0 && !customizing)

  const showWho = Boolean(roleLabel && onAllRolesChange)
  const steps: SetupStep[] = [
    ...(showWho ? (['who'] as const) : []),
    'time',
    'difficulty',
    'topics',
  ]
  const [stepIndex, setStepIndex] = useState(0)
  const step = steps[Math.min(stepIndex, steps.length - 1)]
  // The steps the reader has been through; a pill can go to any step, so this counts them, not the position.
  const [reached, setReached] = useState(0)
  const goTo = (i: number) => {
    const next = Math.min(Math.max(0, i), steps.length - 1)
    setStepIndex(next)
    setReached((r) => Math.max(r, next))
    if (steps[next] === 'topics') setTopicsOpen(true)
  }
  const forYou = usePersonaForYou('/learn/quiz')
  const phoneGutter = usePhoneGutter()
  // The topics are a named section after the step, open on arrival (decision 88: the card grid sits
  // under the panel); the Topics step and its Choose topics button open it again if it was closed.
  const [topicsOpen, setTopicsOpen] = useState(true)

  const questionCount = questionsFor(timeMinutes)
  const runCategories = categories.filter(
    (category) => !selectedCategories.length || selectedCategories.includes(category.id)
  )
  const availableCount = runCategories.reduce(
    (total, category) => total + category.questionCount,
    0
  )
  const isQuickPool = timeMinutes <= QUICK_POOL_THRESHOLD_MIN
  const activePoolSize = selectedCategories.length
    ? availableCount
    : isQuickPool
      ? quickPoolSize || 0
      : totalPoolSize || 0

  useEffect(() => {
    if (!dropHiddenTopicsAfterScopeChange.current) return
    dropHiddenTopicsAfterScopeChange.current = false
    const offered = new Set<string>(categories.map((c) => c.id))
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time clean-up after the reader switched the role scope; it cannot run in the click handler because the topic list changes only after the parent re-renders
    setSelectedCategories((prev) =>
      prev.some((id) => !offered.has(id)) ? prev.filter((id) => offered.has(id)) : prev
    )
  }, [categories])

  // The notice's "Show questions for all roles" widens the quiz from outside this panel: show the
  // step that holds the switch, so the reader can see it and undo it.
  useEffect(() => {
    if (!allRoles) {
      scopeChangedHere.current = false
      return
    }
    if (scopeChangedHere.current) {
      scopeChangedHere.current = false
      return
    }
    focusAllRolesOnExpand.current = true
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to a change made outside this panel
    setCustomizing(true)
    setStepIndex(0)
  }, [allRoles])

  useEffect(() => {
    if (focusAllRolesOnExpand.current && !isScoped && allRolesRadioRef?.current) {
      focusAllRolesOnExpand.current = false
      allRolesRadioRef.current.focus()
    }
  }, [isScoped, stepIndex, allRolesRadioRef])

  const toggleCategory = (id: QuizCategory) =>
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )

  const handleStart = () => {
    // Topics chosen: those topics, as many questions as the length allows. None chosen: every topic.
    if (isScoped && scopedCategories) {
      if (scopedQuickPick && availableCount > QUICK_PICK_QUESTIONS) {
        onStart('category', selectedCategories, undefined, QUICK_PICK_QUESTIONS)
      } else {
        onStart('category', selectedCategories)
      }
      return
    }
    if (fullQuiz) {
      onStart(
        'category',
        runCategories.map((category) => category.id)
      )
    } else if (selectedCategories.length > 0) {
      onStart('category', selectedCategories, timeMinutes, questionCount)
    } else {
      onStart('timed', [], timeMinutes)
    }
  }

  const cards: GridCard[] = categories.map((category) => {
    const Icon = QUIZ_ICON_MAP[category.icon]
    const best = previousScores?.[category.id]
    const picked = selectedCategories.includes(category.id)
    return {
      id: category.id,
      title: category.label,
      chips: (
        <div className="flex flex-wrap items-center gap-1.5">
          {Icon && <Icon size={16} aria-hidden="true" />}
          <Chip
            family="category"
            word={`${category.questionCount} ${category.questionCount === 1 ? 'question' : 'questions'}`}
          />
          {best !== undefined && <Chip family="category" word={`Best ${best}%`} />}
        </div>
      ),
      body: <span className="type-small text-muted-foreground">{category.description}</span>,
      action: {
        label: 'Include ›',
        ariaLabel: `${verbLabel('add', 'topic')}: ${category.label}`,
        pressed: picked,
        targetId: `quiz-category-${category.id}`,
        onClick: () => toggleCategory(category.id),
      },
    }
  })

  // Save link: the chosen topics as an address (?category=, which starts the quiz on them), or the bare page.
  const saveLink = () => {
    const url = new URL('/learn/quiz', window.location.origin)
    if (selectedCategories.length > 0)
      url.searchParams.set('category', selectedCategories.join(','))
    void navigator.clipboard
      ?.writeText(url.toString())
      .then(() => toast.success('Link copied'))
      .catch(() => undefined)
  }

  const last = stepIndex >= steps.length - 1
  const stepBody: Record<SetupStep, Partial<React.ComponentProps<typeof WizardStep>>> = {
    who: {
      options: [
        { value: 'role', label: `My role (${roleLabel})` },
        {
          value: 'all',
          label: 'All roles',
          describedBy: 'quiz-role-scope-hint',
          inputRef: allRolesRadioRef,
        },
      ],
      value: allRoles ? 'all' : 'role',
      onChange: (v) => {
        scopeChangedHere.current = true
        if (v === 'role') dropHiddenTopicsAfterScopeChange.current = true
        onAllRolesChange?.(v === 'all')
      },
      body: (
        <>
          {/* Always shown, so the reader reads what All roles does before choosing it. */}
          <p
            id="quiz-role-scope-hint"
            data-testid="quiz-role-scope-hint"
            className="type-small text-muted-foreground"
          >
            All roles changes this quiz only, not your role on the rest of the site.{' '}
            {OTHER_ROLES_SCORE_NOTE}
          </p>
          <p
            role="status"
            data-testid="quiz-role-scope-status"
            className="type-small font-semibold empty:hidden"
          >
            {allRoles && 'Showing questions for all roles.'}
          </p>
        </>
      ),
    },
    time: {
      questionTarget: 'quiz-time-options',
      options: TIME_CHOICES.map((m) => ({
        value: String(m),
        label: `${m} min · ${questionsFor(m)} questions`,
      })),
      value: String(timeMinutes),
      onChange: (v) => {
        setTimeMinutes(Number(v))
        setFullQuiz(false)
      },
      body: (
        <p className="type-small text-muted-foreground" data-workshop-target="quiz-duration">
          {questionCount} questions from {activePoolSize > 0 ? activePoolSize : '...'} pool
        </p>
      ),
    },
    difficulty: {
      canContinue: true,
      body: (
        <div data-workshop-target="quiz-difficulty-row" className="flex flex-wrap gap-2">
          {DIFFICULTY_OPTIONS.map((opt) => (
            <FacetPill
              key={opt.id}
              label={opt.label}
              pressed={selectedDifficulties.includes(opt.id)}
              onToggle={() => onToggleDifficulty(opt.id)}
            />
          ))}
        </div>
      ),
    },
    topics: {
      canContinue: true,
      continueTarget: 'quiz-start',
      body: (
        <div className="flex flex-col items-start gap-2">
          {personaLabel && initialCategories && initialCategories.length > 0 && (
            <p className="type-small text-muted-foreground">
              {allRoles ? 'Preselected for' : 'Filtered for'} {personaLabel}
            </p>
          )}
          <p role="status" className="type-small text-muted-foreground">
            {selectedCategories.length > 0
              ? `${selectedCategories.length} topic${selectedCategories.length > 1 ? 's' : ''} selected`
              : 'No topic chosen: every topic.'}
          </p>
          {availableCount > 0 && (
            <FacetPill
              label={`Full quiz (${availableCount} ${availableCount === 1 ? 'question' : 'questions'})`}
              pressed={fullQuiz}
              onToggle={() => setFullQuiz((picked) => !picked)}
            />
          )}
          <RoleButton
            data-workshop-target="quiz-choose-topics"
            emphasis="secondary"
            dense
            onClick={() => {
              setTopicsOpen(true)
              requestAnimationFrame(() =>
                document
                  .getElementById('quiz-topics')
                  ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
              )
            }}
          >
            Choose topics ›
          </RoleButton>
        </div>
      ),
    },
  }

  const sections: ShapeSection[] = [
    {
      id: 'quiz-topics',
      title: 'Topics',
      summary: personaLabel
        ? `${allRoles ? 'Preselected for' : 'Filtered for'} ${personaLabel}; none chosen means every topic`
        : 'Choose the topics to quiz; none chosen means every topic',
      count: `${categories.length} topics`,
      open: topicsOpen,
      onOpenChange: setTopicsOpen,
      content: (
        <>
          <div data-workshop-target="quiz-topic-grid">
            <CardGrid title="Topics" hideTitle cards={cards} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="type-small text-muted-foreground">
              {selectedCategories.length
                ? `${selectedCategories.length} topics selected`
                : 'All topics'}
            </span>
            <RoleButton
              emphasis="quiet"
              data-workshop-target="quiz-review-topics"
              onClick={() => {
                goTo(steps.length - 1)
                requestAnimationFrame(() => {
                  document
                    .querySelector<HTMLButtonElement>('[data-workshop-target="quiz-start"]')
                    ?.focus()
                })
              }}
            >
              Review and start
            </RoleButton>
          </div>
        </>
      ),
    },
  ]

  const metaLookup = new Map((allCategories ?? categories).map((c) => [c.id, c]))
  const scopedMetas = (scopedCategories ?? []).map((id) => ({
    id,
    label: metaLookup.get(id)?.label ?? id,
    description: metaLookup.get(id)?.description,
    questionCount: categories.find((c) => c.id === id)?.questionCount ?? 0,
  }))
  const scopedTitle =
    checkpointLabel ??
    (scopedMetas.length === 1
      ? scopedMetas[0].label
      : scopedMetas.length > 1
        ? `${scopedMetas.length} selected topics`
        : 'PQC Knowledge Quiz')
  const scopedRunCount =
    scopedQuickPick && availableCount > QUICK_PICK_QUESTIONS ? QUICK_PICK_QUESTIONS : availableCount
  const activeScopeFilters = [
    ...(roleLabel && !allRoles ? [`role: ${roleLabel}`] : []),
    ...(selectedDifficulties.length < DIFFICULTY_OPTIONS.length
      ? [
          `difficulty: ${selectedDifficulties
            .map((d) => DIFFICULTY_OPTIONS.find((o) => o.id === d)?.label ?? d)
            .join(', ')}`,
        ]
      : []),
    ...(industryFilter ? [`industry: ${industryFilter}`] : []),
  ]

  return (
    <StepPage
      className={phoneGutter}
      header={
        <PageHeader
          breadcrumb={[{ label: 'Learn', href: '/learn' }]}
          eyebrow="Learn"
          title="PQC Knowledge Quiz"
          titleClassName="page-title"
          decision={QUIZ_GRAMMAR_COPY.decision}
          takeaway={(() => {
            const lower =
              QUIZ_GRAMMAR_COPY.takeaway[0].toLowerCase() + QUIZ_GRAMMAR_COPY.takeaway.slice(1)
            return isScoped
              ? `Scoped to ${scopedTitle} — ${lower}`
              : `Pick your focus across ${categories.length} topic areas — ${lower}`
          })()}
          count={
            isScoped
              ? availableCount > 0
                ? {
                    value: availableCount,
                    unit: availableCount === 1 ? 'matching question' : 'matching questions',
                  }
                : undefined
              : totalPoolSize
                ? { value: totalPoolSize, unit: 'questions in the pool' }
                : undefined
          }
          forYou={forYou}
        />
      }
      notice={
        quizMetadata || industryFilter || noticeNote ? (
          <>
            {quizMetadata && (
              <NoticeLine
                compact
                more={`Source file: ${quizMetadata.filename}`}
                text={`About this content: questions from PQC Today Quiz Bank · updated ${formatDate(quizMetadata.lastUpdate, 'day')}.`}
              />
            )}
            {industryFilter && (
              <NoticeLine
                text={
                  <>
                    Quiz filtered for: <strong>{industryFilter}</strong>
                  </>
                }
                actions={
                  <RoleButton emphasis="quiet" dense onClick={onClearIndustryFilter}>
                    Clear
                  </RoleButton>
                }
              />
            )}
            {noticeNote && <div data-notice>{noticeNote}</div>}
          </>
        ) : undefined
      }
      step={
        isScoped ? (
          <WizardStep
            title={scopedMetas.length === 1 ? 'Module quiz' : 'Scoped quiz'}
            panel
            hideStepCount
            step={1}
            total={1}
            question={scopedTitle}
            last
            canContinue
            continueTarget="quiz-start"
            finishLabel={verbLabel('start')}
            onContinue={handleStart}
            endActions={
              <RoleButton
                emphasis="quiet"
                data-workshop-target="quiz-customize"
                onClick={() => setCustomizing(true)}
              >
                Customize quiz options
              </RoleButton>
            }
            body={
              <div className="flex flex-col items-start gap-2.5" data-testid="quiz-scoped-summary">
                {scopedMetas.length === 1 && scopedMetas[0].description && (
                  <p className="type-small text-muted-foreground">{scopedMetas[0].description}</p>
                )}
                <div className="flex flex-wrap items-center gap-1.5">
                  <Chip
                    family="category"
                    word={`${scopedRunCount} ${scopedRunCount === 1 ? 'question' : 'questions'}`}
                  />
                  {scopedRunCount > 0 && (
                    <Chip family="category" word={`~${aboutMinutes(scopedRunCount)} min`} />
                  )}
                  {scopedMetas.length === 1 &&
                    previousScores?.[scopedMetas[0].id] !== undefined && (
                      <Chip family="category" word={`Best ${previousScores[scopedMetas[0].id]}%`} />
                    )}
                </div>
                {scopedMetas.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {scopedMetas.map((m) => (
                      <Chip key={m.id} family="category" word={`${m.label} (${m.questionCount})`} />
                    ))}
                  </div>
                )}
                {activeScopeFilters.length > 0 && (
                  <p className="type-small text-muted-foreground">
                    Active filters: {activeScopeFilters.join(' · ')}
                  </p>
                )}
                {availableCount > QUICK_PICK_QUESTIONS && (
                  <FacetPill
                    label={`Quick pick (${QUICK_PICK_QUESTIONS} questions)`}
                    pressed={scopedQuickPick}
                    onToggle={() => setScopedQuickPick((picked) => !picked)}
                  />
                )}
              </div>
            }
          />
        ) : (
          <WizardStep
            title="Set up your quiz"
            panel
            progress={{
              answered: Math.min(reached, steps.length),
              total: steps.length,
            }}
            stepChips={steps.map((id) => ({
              id,
              label: STEP_CHIP[id],
              targetId: `quiz-step-${id}`,
            }))}
            currentChipId={step}
            onChipSelect={(id) => goTo(steps.findIndex((item) => item === id))}
            step={stepIndex + 1}
            total={steps.length}
            question={STEP_QUESTION[step]}
            columns={step === 'time' ? 3 : undefined}
            last={last}
            finishLabel={verbLabel('start')}
            onBack={() => goTo(stepIndex - 1)}
            endActions={
              <RoleButton emphasis="quiet" onClick={saveLink}>
                {verbLabel('saveLink')}
              </RoleButton>
            }
            onContinue={() => (last ? handleStart() : goTo(stepIndex + 1))}
            {...stepBody[step]}
          />
        )
      }
      sections={isScoped ? undefined : sections}
    />
  )
}
