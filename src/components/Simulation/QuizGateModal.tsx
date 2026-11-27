// SPDX-License-Identifier: AGPL-3.0-only
/**
 * QuizGateModal (WP2.5) — the comprehension check gating a Learn module's
 * "Mark complete" in the embed header. It is the grammar's Check yourself (the same
 * component the Learn quiz uses) on the real quiz bank's own question — no new
 * question-rendering UI, matching how quizSelection.ts reuses the real
 * question bank rather than authoring new questions.
 *
 * Closes the audit's self-attestation finding: the free one-click "Mark
 * complete" toggle let a player complete a module — which gates program
 * maturity — with zero comprehension check, contradicting the sim's own
 * "no manual bypass" invariant everywhere else. A wrong answer here costs
 * nothing but a retry (this is a comprehension check, not a trap — the
 * trap economy is a different, deliberately costly mechanic); the question
 * itself never changes mid-attempt (picked once per module per run).
 *
 * role="dialog" (not "alertdialog") — matches SimRunComplete: informational
 * flow with a primary action, not a destructive-action interrupt.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { CheckCircle2, X } from 'lucide-react'
import { CheckYourself, RoleButton, type CheckYourselfController } from '@/components/grammar'
import { toCompletionCheckQuestion } from '@/components/PKILearning/common/quizCheckQuestion'
import type { QuizQuestion } from '@/components/PKILearning/modules/Quiz/types'

const asList = (answer: string | string[]): string[] => (Array.isArray(answer) ? answer : [answer])

function isCorrect(question: QuizQuestion, picked: string[]): boolean {
  const right = asList(question.correctAnswer)
  return (
    picked.length === right.length && [...picked].sort().join('|') === [...right].sort().join('|')
  )
}

export interface QuizGateModalProps {
  question: QuizQuestion
  moduleTitle: string
  onPass: () => void
  onCancel: () => void
}

export function QuizGateModal({ question, moduleTitle, onPass, onCancel }: QuizGateModalProps) {
  const reduce = useReducedMotion()
  const cancelRef = useRef<HTMLButtonElement>(null)
  const trapRef = useFocusTrap(true)
  const [picked, setPicked] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const correct = checked && isCorrect(question, picked)
  // The question never changes mid-attempt; a wrong answer here offers no follow-up check, only a retry.
  const checkQuestion = useMemo(() => toCompletionCheckQuestion(question), [question])

  useEffect(() => {
    cancelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const retry = () => {
    setChecked(false)
    setPicked([])
  }

  const controller: CheckYourselfController = {
    index: 0,
    onIndexChange: () => {},
    picked: { [question.id]: picked },
    onPick: (_q, next) => setPicked(next),
    checked: { [question.id]: checked },
    onCheck: () => setChecked(true),
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[80] flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
      >
        <motion.div
          ref={trapRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-gate-title"
          onClick={(e) => e.stopPropagation()}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
          transition={{ duration: reduce ? 0 : 0.16, ease: 'easeOut' }}
          // mobile fix (sim-mobile-full-play WS-0): a question grows once its answer is
          // checked (the feedback), and a 4-option question can exceed an iPhone-13
          // viewport BEFORE checking — with no max-height/overflow here the action
          // button (Mark complete / Try again) was pushed off-screen with no way to
          // scroll to it (measured: 390x664 viewport, button y=847-1154, unreachable).
          // max-h + overflow-y-auto lets the body scroll; the button row below
          // is `sticky bottom-0` INSIDE this same scroll container so it never
          // depends on total content height.
          className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-y-auto rounded-2xl border-2 border-primary/30 bg-card shadow-2xl"
        >
          <div className="p-5 pb-0">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="type-eyebrow">One quick check before this counts as done</p>
                <h2 id="quiz-gate-title" className="type-block-title">
                  {moduleTitle}
                </h2>
              </div>
              <RoleButton
                ref={cancelRef}
                emphasis="quiet"
                dense
                onClick={onCancel}
                aria-label="Cancel"
                className="shrink-0"
              >
                <X size={16} aria-hidden="true" />
              </RoleButton>
            </div>

            <CheckYourself questions={[checkQuestion]} controller={controller} />
          </div>

          <div className="sticky bottom-0 mt-4 flex shrink-0 justify-end gap-2 border-t border-border bg-card p-5 pt-3">
            {checked && correct && (
              <RoleButton emphasis="primary" onClick={onPass} className="gap-1.5">
                <CheckCircle2 size={14} aria-hidden="true" />
                Mark complete
              </RoleButton>
            )}
            {checked && !correct && (
              <RoleButton emphasis="secondary" onClick={retry}>
                Try again
              </RoleButton>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
