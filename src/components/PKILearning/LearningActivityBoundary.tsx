// SPDX-License-Identifier: AGPL-3.0-only
import { Suspense, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import {
  BlockFrame,
  BlockSkeleton,
  NoticeLine,
  PageHeader,
  ReadingPage,
  StepPage,
} from '@/components/grammar'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'

interface ActivityProps {
  activity?: 'assessment' | 'quiz' | 'lesson'
  title: string
  summary?: string
  count?: { value: number; unit: string }
  children: ReactNode
}

export function LearningActivityBoundary({
  activity,
  title,
  summary,
  count,
  children,
}: ActivityProps) {
  const [attempt, setAttempt] = useState(0)
  const gutter = usePhoneGutter()
  const { pathname } = useLocation()
  const forYou = usePersonaForYou(pathname)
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
      summary={summary}
      count={count}
      forYou={forYou}
      titleClassName="page-title"
    />
  )
  const state = (status: 'loading' | 'error') => {
    const content = (
      <BlockFrame
        title={block}
        status={status}
        skeleton={<BlockSkeleton rows={1} height={100} />}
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
      <StepPage
        className={gutter}
        header={header}
        notice={
          activity === 'assessment' ? (
            <NoticeLine notA="a scan, audit, or compliance determination" />
          ) : undefined
        }
        step={
          <>
            {content}
            {activity === 'quiz' && status === 'loading' && (
              <BlockFrame
                title="Topics"
                status="loading"
                skeleton={<BlockSkeleton rows={1} height={100} />}
              />
            )}
          </>
        }
      />
    )
  }
  return (
    <ErrorBoundary key={attempt} fallback={state('error')}>
      <Suspense fallback={state('loading')}>{children}</Suspense>
    </ErrorBoundary>
  )
}
