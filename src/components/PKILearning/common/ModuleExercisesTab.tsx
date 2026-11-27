// SPDX-License-Identifier: AGPL-3.0-only
import { Suspense, lazy, type ReactNode } from 'react'

const ModuleCheckYourself = lazy(() => import('./ModuleCheckYourself'))

/**
 * The Exercises tab (UX grammar v2.1, section 6.2): the lesson's own exercises, then its questions
 * one at a time in Check yourself. The exercises are each lesson's own content; the questions come
 * from the lesson's quiz topic and are left out when it has none.
 */
export function ModuleExercisesTab({
  moduleId,
  children,
}: {
  moduleId: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-6">
      {children}
      <Suspense fallback={null}>
        <ModuleCheckYourself moduleId={moduleId} />
      </Suspense>
    </div>
  )
}
