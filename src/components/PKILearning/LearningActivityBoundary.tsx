// SPDX-License-Identifier: AGPL-3.0-only
import { Suspense, useState, type ReactNode } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { BlockFrame, BlockSkeleton, PageHeader, ReadingPage, StepPage } from '@/components/grammar'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'

interface ActivityProps {
  activity?: 'assessment' | 'quiz' | 'lesson'
  title: string
  children: ReactNode
}

export function LearningActivityBoundary({ activity, title, children }: ActivityProps) {
  const [attempt, setAttempt] = useState(0)
  const gutter = usePhoneGutter()
  if (!activity) {
    return <Suspense fallback={<BlockFrame title="Learn" status="loading" />}>{children}</Suspense>
  }
  const lesson = activity === 'lesson'
  const block = lesson
    ? 'Learn'
    : activity === 'assessment'
      ? 'Assessment question'
      : 'Set up your quiz'
  const header = (
    <PageHeader
      eyebrow={activity === 'assessment' ? 'Assess' : 'Learn'}
      title={title}
      titleClassName="page-title"
    />
  )
  const state = (status: 'loading' | 'error') => {
    const content = (
      <BlockFrame
        title={block}
        status={status}
        skeleton={<BlockSkeleton rows={5} />}
        onRetry={() => setAttempt((value) => value + 1)}
        onReport={() =>
          window.open(
            'https://github.com/pqctoday-org/pqctoday-hub/issues/new?template=bug_report.yml',
            '_blank',
            'noopener,noreferrer'
          )
        }
      />
    )
    return lesson ? (
      <ReadingPage className={gutter} header={header} body={content} />
    ) : (
      <StepPage className={gutter} header={header} step={content} />
    )
  }
  return (
    <ErrorBoundary key={attempt} fallback={state('error')}>
      <Suspense fallback={state('loading')}>{children}</Suspense>
    </ErrorBoundary>
  )
}
