// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Evolution grammar parts (owner decisions, 29 Nov and 4 Dec 2026):
 *  - LearningFrame (R-Frame): full three-row frame for tools/samples, and light closed frame for catalogues.
 *  - NextAction (R-Next): one Hub step + one "with your own tools" step, placed after the answer.
 *  - CompletionLine (R-Restraint): quiet inline completion status replacing pop-up toasts.
 */
import * as React from 'react'
import { Link, useInRouterContext } from 'react-router'
import { cn } from '@/lib/utils'
import { RoleButton, roleButtonClass } from './RoleButton'

/* ------------------------------------------------------------------ LearningFrame */

export interface FullLearningFrameProps {
  variant?: 'full'
  /** What the sample or tool run actually establishes. */
  shows: string
  /** What it does NOT establish (real boundary, never boilerplate). */
  limits: string
  /** Concrete verification or setup step(s) in the learner's own production tools. */
  withYourTools: string
  className?: string
}

export interface LightLearningFrameProps {
  variant: 'light'
  /** What this catalogue/list establishes. */
  establishes: string
  /** What it does not establish. */
  doesNot: string
  /** Toggle label (default "What this list establishes"). */
  label?: string
  defaultOpen?: boolean
  className?: string
}

export type LearningFrameProps = FullLearningFrameProps | LightLearningFrameProps

function FrameRow({ eyebrow, text }: { eyebrow: string; text?: string }) {
  const empty = !(text ?? '').trim()
  return (
    <div className="flex flex-col gap-0.5">
      <span className="type-eyebrow text-heading">{eyebrow}</span>
      {empty ? (
        <span
          data-learning-frame-gap="true"
          className="type-chip inline-flex w-fit rounded-full border-[1.5px] border-chip-warn-border bg-chip-warn-bg px-2 py-0.5 text-chip-warn-fg"
        >
          Needs owner text
        </span>
      ) : (
        <p className="type-body text-foreground">{text}</p>
      )}
    </div>
  )
}

/**
 * R-Frame: educational framing grounded in the real sample/catalogue.
 * Full variant sits directly under a tool's result; light variant sits as one closed line under a catalogue header.
 */
export function LearningFrame(props: LearningFrameProps) {
  const [open, setOpen] = React.useState(
    props.variant === 'light' ? (props.defaultOpen ?? false) : true
  )
  const panelId = React.useId()

  if (props.variant === 'light') {
    const label = props.label ?? 'What this list establishes'
    return (
      <div data-learning-frame="light" className={cn('flex flex-col gap-2', props.className)}>
        {/* eslint-disable-next-line no-restricted-syntax -- inline depth-1 disclosure toggle */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="type-small inline-flex w-fit items-center gap-1 font-bold text-primary-legible underline underline-offset-2 hover:text-heading max-md:min-h-touch focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
        >
          {label} <span aria-hidden="true">{open ? '▾' : '▸'}</span>
        </button>
        {open && (
          <div
            id={panelId}
            className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-3.5 text-card-foreground"
          >
            <FrameRow eyebrow="Establishes" text={props.establishes} />
            <FrameRow eyebrow="Does not" text={props.doesNot} />
          </div>
        )}
      </div>
    )
  }

  return (
    <section
      aria-label="What this shows and its limits"
      data-learning-frame="full"
      className={cn(
        'flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground',
        props.className
      )}
    >
      <FrameRow eyebrow="What this shows" text={props.shows} />
      <FrameRow eyebrow="Its limits" text={props.limits} />
      <FrameRow eyebrow="With your own tools" text={props.withYourTools} />
    </section>
  )
}

/* ------------------------------------------------------------------ NextAction */

export interface NextActionStep {
  label: string
  href?: string
  onClick?: () => void
}

export interface NextActionProps {
  /** Primary next step inside the Hub (lesson, tool or assessment). */
  hubStep: NextActionStep
  /** Optional secondary Hub action. */
  secondaryStep?: NextActionStep
  /** Concrete next step the learner takes in their own production tools. */
  ownToolsStep: string
  className?: string
}

function StepControl({
  step,
  emphasis,
}: {
  step: NextActionStep
  emphasis: 'primary' | 'secondary'
}) {
  const inRouter = useInRouterContext()
  if (step.href) {
    // cn() as <Button> does, so the size's whitespace-normal replaces the base whitespace-nowrap
    // and a long label wraps on a phone instead of running past the row.
    const cls = cn(roleButtonClass(emphasis, true))
    if (inRouter && step.href.startsWith('/') && !step.href.startsWith('//')) {
      return (
        <Link to={step.href} onClick={step.onClick} className={cls}>
          {step.label}
        </Link>
      )
    }
    return (
      <a href={step.href} onClick={step.onClick} className={cls}>
        {step.label}
      </a>
    )
  }
  return (
    <RoleButton emphasis={emphasis} dense onClick={step.onClick}>
      {step.label}
    </RoleButton>
  )
}

/** R-Next (ladder level 3): follows the main answer with one Hub step and one own-tools step. */
export function NextAction({ hubStep, secondaryStep, ownToolsStep, className }: NextActionProps) {
  return (
    <div
      data-next-action
      className={cn(
        'flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-border bg-card px-4 py-3',
        className
      )}
    >
      <span className="type-eyebrow text-heading">Next</span>
      <StepControl step={hubStep} emphasis="primary" />
      {secondaryStep && <StepControl step={secondaryStep} emphasis="secondary" />}
      {/* Basis 18rem, not 0: with flex-1 the text stayed beside the button and shrank to a
          ~60 px column on phones; this way it wraps onto its own line when the row is narrow. */}
      <p className="type-small min-w-0 flex-[1_1_18rem] text-muted-foreground">
        <strong className="font-semibold text-foreground">With your own tools:</strong>{' '}
        {ownToolsStep}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ CompletionLine */

export interface CompletionLineProps {
  /** What just completed ("key exchange run"). */
  text: string
  /** Optional path progress ("3 of 5 in this path"). */
  progress?: string
  className?: string
}

/** R-Restraint: quiet inline status where a step completes, replacing pop-up toasts. */
export function CompletionLine({ text, progress, className }: CompletionLineProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-completion-line
      className={cn(
        'type-small inline-flex w-fit flex-wrap items-center gap-1.5 rounded-full border-[1.5px] border-chip-ok-border bg-chip-ok-bg px-3 py-1 font-bold text-chip-ok-fg',
        className
      )}
    >
      <span aria-hidden="true">✓</span>
      <span>{text}</span>
      {progress && <span className="font-semibold">· {progress}</span>}
    </div>
  )
}
