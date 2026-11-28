// SPDX-License-Identifier: AGPL-3.0-only
import { useState, type ReactNode } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { BlockFrame } from './BlockFrame'

interface ChartBlockBoundaryProps {
  title: string
  errorThing: string
  hideTitle?: boolean
  reportUrl: string
  children: ReactNode
}

/** A chart can fail and retry independently of the rest of its page. */
export function ChartBlockBoundary({
  title,
  errorThing,
  hideTitle,
  reportUrl,
  children,
}: ChartBlockBoundaryProps) {
  const [attempt, setAttempt] = useState(0)
  return (
    <ErrorBoundary
      key={attempt}
      fallback={
        <BlockFrame
          title={title}
          hideTitle={hideTitle}
          status="error"
          errorThing={errorThing}
          onRetry={() => setAttempt((previous) => previous + 1)}
          onReport={() => window.open(reportUrl, '_blank', 'noopener,noreferrer')}
        />
      }
    >
      {children}
    </ErrorBoundary>
  )
}
