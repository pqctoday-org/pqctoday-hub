// SPDX-License-Identifier: AGPL-3.0-only
import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import {
  Trophy,
  RotateCcw,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScoreBreakdown } from './components/ScoreBreakdown'
import { CheckYourself } from '@/components/grammar'
import { toCheckQuestion } from '../../common/quizCheckQuestion'
import type { QuizScoreSummary, QuizQuestion, CategoryScore } from './types'
import { CHECKPOINT_PASS_THRESHOLD } from '@/components/PKILearning/redesign/learnRedesign.helpers'
import clsx from 'clsx'

interface QuizResultsProps {
  summary: QuizScoreSummary
  questions: QuizQuestion[]
  answers: Record<string, string | string[]>
  onRetake: () => void
  onChangeTopics: () => void
}

function getTierMessage(percentage: number): { message: string; color: string } {
  if (percentage >= 90)
    return { message: 'Excellent! You have a strong grasp of PQC concepts.', color: 'text-success' }
  if (percentage >= 70)
    return {
      message: 'Good work! Review the topics below for areas to improve.',
      color: 'text-primary',
    }
  if (percentage >= 50)
    return {
      message: 'Getting there. Focus on the categories where you scored lowest.',
      color: 'text-warning',
    }
  return {
    message: 'Consider reviewing the learning modules to strengthen your PQC knowledge.',
    color: 'text-destructive',
  }
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
}

export const QuizResults: React.FC<QuizResultsProps> = ({
  summary,
  questions,
  answers,
  onRetake,
  onChangeTopics,
}) => {
  const [showReview, setShowReview] = useState(false)
  // Review All Answers: every question, one at a time, with its answer already checked.
  const [reviewIndex, setReviewIndex] = useState(0)
  const reviewQuestions = useMemo(() => questions.map(toCheckQuestion), [questions])
  const reviewPicked = useMemo(() => {
    const out: Record<string, string[]> = {}
    for (const q of questions) {
      const a = answers[q.id]
      out[q.id] = a === undefined ? [] : Array.isArray(a) ? a : [a]
    }
    return out
  }, [questions, answers])
  const reviewChecked = useMemo(
    () => Object.fromEntries(questions.map((q) => [q.id, true])) as Record<string, boolean>,
    [questions]
  )
  const tier = getTierMessage(summary.overall.percentage)
  const reduced = usePrefersReducedMotion()

  const scoreColor =
    summary.overall.percentage >= CHECKPOINT_PASS_THRESHOLD
      ? 'text-success'
      : summary.overall.percentage >= 60
        ? 'text-warning'
        : 'text-destructive'

  return (
    <div className="space-y-8">
      {/* Overall score */}
      <motion.div
        initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0 : 0.3 }}
        className="glass-panel p-6 md:p-8 text-center"
      >
        <div className="inline-flex items-center justify-center p-4 rounded-full bg-primary/10 mb-4">
          <Trophy className="text-primary" size={32} />
        </div>
        <h1 className="page-title mb-2">Quiz Complete</h1>
        <div className={clsx('text-3xl md:text-5xl lg:text-6xl font-bold my-4', scoreColor)}>
          {summary.overall.percentage}%
        </div>

        {/* Pass / Fail badge — CHECKPOINT_PASS_THRESHOLD% passing grade */}
        {summary.overall.percentage >= CHECKPOINT_PASS_THRESHOLD ? (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-success/15 border border-status-success/30 mb-3">
            <CheckCircle size={14} className="text-status-success" />
            <span className="text-sm font-bold text-status-success">PASSED</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-error/15 border border-status-error/30 mb-3">
            <XCircle size={14} className="text-status-error" />
            <span className="text-sm font-bold text-status-error">NOT PASSED</span>
          </div>
        )}
        <p className="text-[11px] text-muted-foreground mb-3">
          Passing grade: {CHECKPOINT_PASS_THRESHOLD}%
        </p>

        <p className="text-lg text-muted-foreground mb-1">
          {summary.overall.correct} of {summary.overall.total} correct
        </p>
        <p className="text-sm text-muted-foreground mb-4">
          Time: {formatTime(summary.timeSpentSeconds)}
        </p>
        <p className={clsx('text-sm font-medium', tier.color)}>{tier.message}</p>
      </motion.div>

      {/* Category breakdown */}
      <motion.div
        initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : 0.1 }}
        className="glass-panel p-6"
      >
        <ScoreBreakdown scores={summary.byCategory} />
      </motion.div>

      {/* Difficulty breakdown */}
      {Object.keys(summary.byDifficulty).length > 0 && (
        <motion.div
          initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : 0.2 }}
          className="glass-panel p-6"
        >
          <ScoreBreakdown
            scores={summary.byDifficulty as Record<string, CategoryScore>}
            title="Score by Difficulty"
          />
        </motion.div>
      )}

      {/* Review toggle */}
      <motion.div
        initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : 0.3 }}
      >
        <Button
          variant="ghost"
          onClick={() => setShowReview((prev) => !prev)}
          className="flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors w-full justify-center"
        >
          {showReview ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          {showReview ? 'Hide Review' : 'Review All Answers'}
        </Button>

        {showReview && (
          <div className="mt-6">
            <CheckYourself
              questions={reviewQuestions}
              controller={{
                index: reviewIndex,
                onIndexChange: setReviewIndex,
                picked: reviewPicked,
                onPick: () => {},
                checked: reviewChecked,
                onCheck: () => {},
              }}
            />
          </div>
        )}
      </motion.div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Button variant="gradient" onClick={onRetake} className="gap-2">
          <RotateCcw size={16} />
          Retake Quiz
        </Button>
        <Button variant="outline" onClick={onChangeTopics} className="gap-2">
          <ArrowLeft size={16} />
          Try Different Topics
        </Button>
      </div>
    </div>
  )
}
