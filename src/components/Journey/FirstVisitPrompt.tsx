// SPDX-License-Identifier: AGPL-3.0-only
/**
 * First visit (UX handoff 6.17, 7.9): no role, no objective, no history. Learn opens on All modules
 * with this prompt in the page's notice band. Nothing is hidden and nothing is required.
 */
import { NoticeLine } from '@/components/grammar'
import { useIsFirstVisit } from '@/hooks/useJourney'

export function FirstVisitPrompt() {
  const first = useIsFirstVisit()
  if (!first) return null
  return (
    <div data-notice data-testid="first-visit-prompt">
      <NoticeLine
        text={
          <strong>
            Want a path? Tell us what you want to be able to do and we build the steps.
          </strong>
        }
        action={{ label: 'Start an objective', href: '/learn?mode=journey&new=1' }}
        more={
          <p>
            Or open any module below. Nothing is hidden. Choose a role, or start an objective, to
            see your path first.
          </p>
        }
      />
    </div>
  )
}
