// SPDX-License-Identifier: AGPL-3.0-only
import { useNavigate } from 'react-router'
import { NoticeLine } from '@/components/grammar'
import { moduleNoticeFor } from './moduleNotice'

/** Page part B for a lesson: the one notice line under the header. Draws nothing for a lesson with no notice. */
export function ModuleNoticeLine({
  moduleId,
  className,
}: {
  moduleId: string
  className?: string
}) {
  const navigate = useNavigate()
  const notice = moduleNoticeFor(moduleId)
  if (!notice) return null
  return (
    <NoticeLine notA={notice.notA} onMore={() => navigate(notice.moreHref)} className={className} />
  )
}
