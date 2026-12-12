// SPDX-License-Identifier: AGPL-3.0-only
// Owner while the lesson is built: quiz. The shell renders one line until the exercises land.
import type { FC } from 'react'

interface WebCryptoPQCExercisesProps {
  onNavigateToWorkshop: (step?: number) => void
}

export const WebCryptoPQCExercises: FC<WebCryptoPQCExercisesProps> = () => (
  <div className="glass-panel p-6">
    <p className="text-muted-foreground">The exercises for this lesson are being written.</p>
  </div>
)
