// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Link } from 'react-router'
import clsx from 'clsx'
import type { CategoryScore, QuizCategory } from '../types'
import { QUIZ_CATEGORIES } from '@/data/quizData'
import { resolveQuizCategoryLearnPath } from '@/data/quizDataLoader'

interface ScoreBreakdownProps {
  scores: Partial<Record<QuizCategory, CategoryScore>>
  title?: string
}

function getScoreColor(percentage: number): string {
  if (percentage >= 80) return 'text-success'
  if (percentage >= 60) return 'text-warning'
  return 'text-destructive'
}

function getBarColor(percentage: number): string {
  if (percentage >= 80) return 'bg-success'
  if (percentage >= 60) return 'bg-warning'
  return 'bg-destructive'
}

export const ScoreBreakdown: React.FC<ScoreBreakdownProps> = ({
  scores,
  title = 'Score by Category',
}) => {
  const entries = Object.entries(scores) as [QuizCategory, CategoryScore][]
  if (entries.length === 0) return null

  return (
    <div className="space-y-4">
      <h4 className="type-eyebrow">{title}</h4>
      <div className="space-y-3">
        {entries.map(([categoryId, score]) => {
          const meta = QUIZ_CATEGORIES.find((c) => c.id === categoryId)
          const label = meta?.label ?? categoryId
          const learnPath = resolveQuizCategoryLearnPath(categoryId)

          return (
            <div key={categoryId}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  {learnPath && (
                    <Link
                      to={learnPath}
                      aria-label={`Review lesson: ${label}`}
                      className="text-xs font-medium text-primary underline underline-offset-2 hover:text-primary-hover"
                    >
                      Review lesson
                    </Link>
                  )}
                </div>
                <span className={clsx('text-sm font-bold', getScoreColor(score.percentage))}>
                  {score.correct}/{score.total} ({score.percentage}%)
                </span>
              </div>
              <div className="h-2.5 bg-border rounded-full overflow-hidden">
                <div
                  className={clsx(
                    'h-full rounded-full transition-all duration-500',
                    getBarColor(score.percentage)
                  )}
                  style={{ width: `${score.percentage}%` }}
                  role="progressbar"
                  aria-valuenow={score.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${label}: ${score.percentage}%`}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
