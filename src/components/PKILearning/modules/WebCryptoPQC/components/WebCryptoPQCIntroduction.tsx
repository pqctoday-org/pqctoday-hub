// SPDX-License-Identifier: AGPL-3.0-only
// Owner while the lesson is built: prose. The shell renders one line until the sections land.
import type { FC } from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props {
  onNavigateToWorkshop: () => void
}

export const WebCryptoPQCIntroduction: FC<Props> = ({ onNavigateToWorkshop }) => (
  <div className="glass-panel p-6 space-y-4">
    <p className="text-muted-foreground">This lesson is being written.</p>
    <Button variant="outline" onClick={onNavigateToWorkshop}>
      <Play size={16} className="mr-2" />
      Open the workshop
    </Button>
  </div>
)
