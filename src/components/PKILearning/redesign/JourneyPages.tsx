// SPDX-License-Identifier: AGPL-3.0-only
import { ListPage } from '@/components/grammar'
import { RoleMapView } from '@/components/Journey/RoleMapView'
import { MyWorkMount, UpdatesMount } from '@/components/Journey/mountPoints'
import { useFocusedObjective } from '@/hooks/useJourney'
import { LearnReleasesBlock } from './LearnReleasesBlock'
import type { LearnFrame } from './learnFrame'

/** Learn > Role map as a list page under the Learn header and tab bar. */
export function RoleMapPage({ frame }: { frame: LearnFrame }) {
  return <RoleMapView frame={{ header: frame.header, tabs: frame.tabs }} />
}

/** Learn > My work and Updates: the page's one main block under the Learn header and tab bar. */
export function JourneyPanelPage({
  frame,
  view,
}: {
  frame: LearnFrame
  view: 'my-work' | 'updates'
}) {
  const focused = useFocusedObjective()
  return (
    <div data-testid="your-journey">
      <ListPage
        header={frame.header}
        tabs={frame.tabs}
        main={
          view === 'my-work' ? (
            <MyWorkMount objectiveId={focused?.id ?? null} />
          ) : (
            <LearnReleasesBlock />
          )
        }
        sections={
          view === 'updates'
            ? [
                {
                  id: 'personal-updates',
                  title: 'Your updates',
                  summary: 'Changes to your lessons and objectives, kept on this device',
                  content: <UpdatesMount objectiveId={focused?.id ?? null} />,
                  defaultOpen: true,
                },
              ]
            : undefined
        }
      />
    </div>
  )
}
