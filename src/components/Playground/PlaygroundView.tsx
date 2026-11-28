// SPDX-License-Identifier: AGPL-3.0-only
import { useLocation } from 'react-router'
import { algorithmLaunchError } from '@/data/algorithmLaunch'
import { InteractivePlayground } from './InteractivePlayground'
import { MobilePlaygroundOps } from './MobilePlaygroundOps'
import { EducationNotice } from '@/components/shared/EducationNotice'
import { useIsBelowMdViewport } from '@/hooks/useIsBelowMdViewport'

export const PlaygroundView = () => {
  const isPhone = useIsBelowMdViewport()
  const location = useLocation()
  const launchError = algorithmLaunchError('interactive', location.search)
  if (launchError) return <p role="alert">{launchError}</p>
  return (
    <div>
      {/* Unconditional, on both widths and above the tool itself: until now the
          status was stated only in MobilePlaygroundView's "Powered By" footer,
          so a desktop visitor met the playground with no statement of what it
          is (education-notice remediation 2026-09-26). */}
      <EducationNotice tone="strong" className="mb-3" />
      {/* One of the two, not both hidden with CSS. The page title is the tool frame's. */}
      {isPhone ? <MobilePlaygroundOps /> : <InteractivePlayground />}
    </div>
  )
}
