// SPDX-License-Identifier: AGPL-3.0-only
import React, { useEffect, useRef, useState } from 'react'
import { Building2 } from 'lucide-react'
import {
  CardGrid,
  Chip,
  FacetPill,
  NoticeLine,
  PageHeader,
  RoleButton,
  WizardStep,
  verbLabel,
  type GridCard,
} from '@/components/grammar'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { QUIZ_ICON_MAP } from '../../common/quizTopicIcons'
import { OTHER_ROLES_SCORE_NOTE } from './roleScope'
import type { QuizCategory, QuizMode, QuizCategoryMeta } from './types'

const SECONDS_PER_QUESTION = 45
const QUICK_POOL_THRESHOLD_MIN = 15
/** The three lengths a quiz offers, in minutes. */
const TIME_CHOICES = [5, 15, 45] as const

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
  categories: QuizCategoryMeta[]
  /** Pre-selected categories based on the active learning persona */
  initialCategories?: QuizCategory[]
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
  categories,
  initialCategories,
  personaLabel,
  roleLabel,
  allRoles = false,
  onAllRolesChange,
  allRolesRadioRef,
  industryFilter,
  onClearIndustryFilter,
  selectedDifficulties,
  onToggleDifficulty,
}) => {
  const [selectedCategories, setSelectedCategories] = useState<QuizCategory[]>(
    initialCategories ?? []
  )
  // A link or a checkpoint that names topics asks for those topics whole: start at the longest run.
  const [timeMinutes, setTimeMinutes] = useState<number>(initialCategories?.length ? 45 : 15)
  // Set when the reader goes back to "My role": the topics only other roles have leave the list, so
  // the ticks on them must leave too, or Start would count topics the reader cannot see.
  const dropHiddenTopicsAfterScopeChange = useRef(false)
  // Set while the reader changes the role scope here, so a change made elsewhere (the notice's
  // button) can be told apart: that one brings the reader back to the step that shows it.
  const scopeChangedHere = useRef(false)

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
  }
  const forYou = usePersonaForYou('/learn/quiz')
  const phoneGutter = usePhoneGutter()
  const topicsRef = useRef<HTMLDivElement>(null)

  const questionCount = questionsFor(timeMinutes)
  const isQuickPool = timeMinutes <= QUICK_POOL_THRESHOLD_MIN
  const activePoolSize = isQuickPool ? quickPoolSize || 0 : totalPoolSize || 0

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
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to a change made outside this panel
    setStepIndex(0)
    // The switch mounts with the step; focus it once it has.
    const frame = requestAnimationFrame(() => allRolesRadioRef?.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [allRoles, allRolesRadioRef])

  const toggleCategory = (id: QuizCategory) =>
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )

  const handleStart = () => {
    // Topics chosen: those topics, as many questions as the length allows. None chosen: every topic.
    if (selectedCategories.length > 0) {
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
          <Chip family="category" word={`${category.questionCount} questions`} />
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
      options: TIME_CHOICES.map((m) => ({
        value: String(m),
        label: `${m} min · ${questionsFor(m)} questions`,
      })),
      value: String(timeMinutes),
      onChange: (v) => setTimeMinutes(Number(v)),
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
        <div data-workshop-target="quiz-topic-grid" className="flex flex-col items-start gap-2">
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
          <RoleButton
            emphasis="secondary"
            dense
            onClick={() =>
              topicsRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
            }
          >
            Choose topics ›
          </RoleButton>
        </div>
      ),
    },
  }

  return (
    <div className={cn('flex flex-col gap-4', phoneGutter)}>
      <PageHeader
        breadcrumb={[{ label: 'Learn', href: '/learn' }]}
        eyebrow="Learn"
        title="PQC Knowledge Quiz"
        titleClassName="page-title"
        summary={`Test your understanding of post-quantum cryptography across ${categories.length} topic areas.`}
        count={totalPoolSize ? { value: totalPoolSize, unit: 'questions in the pool' } : undefined}
        forYou={forYou}
      />
      {quizMetadata && (
        <NoticeLine
          text={`About this content: questions from ${quizMetadata.filename.replace(/_?\d{8}.*$/, '')} · updated ${quizMetadata.lastUpdate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}.`}
        />
      )}

      {/* Industry filter banner */}
      {industryFilter && (
        <div className="glass-panel flex items-center justify-between gap-3 border-primary/30 bg-primary/5 p-3">
          <span className="flex items-center gap-2 type-body">
            <Building2 size={16} className="text-primary" aria-hidden="true" />
            Quiz filtered for: <span className="font-semibold">{industryFilter}</span>
          </span>
          <RoleButton emphasis="quiet" dense onClick={onClearIndustryFilter}>
            Clear
          </RoleButton>
        </div>
      )}

      <WizardStep
        title="Set up your quiz"
        panel
        progress={{
          answered: Math.min(reached, steps.length),
          total: steps.length,
        }}
        stepChips={steps.map((id, i) => ({ id: String(i), label: STEP_CHIP[id] }))}
        currentChipId={String(stepIndex)}
        onChipSelect={(id) => goTo(Number(id))}
        step={stepIndex + 1}
        total={steps.length}
        question={STEP_QUESTION[step]}
        columns={step === 'time' ? 3 : undefined}
        last={last}
        finishLabel={verbLabel('start')}
        onBack={() => goTo(stepIndex - 1)}
        onContinue={() => (last ? handleStart() : goTo(stepIndex + 1))}
        {...stepBody[step]}
      />

      <div ref={topicsRef} className="scroll-mt-4">
        <CardGrid
          title="Topics"
          aside={personaLabel ? `filtered for ${personaLabel}` : undefined}
          cards={cards}
        />
      </div>
    </div>
  )
}
