// SPDX-License-Identifier: AGPL-3.0-only
/**
 * "Back to record": the one return control inside the Assistant after Ask Assistant replaced a
 * record viewer (handoff 3.1). It closes the Assistant, goes back to the page that held the record
 * when the learner has moved on, and the viewer is in place again.
 */
import { ArrowLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { RoleButton } from './RoleButton'
import { useRecordReturnStore } from './recordReturn'
import { verbLabel } from './verbs'

export function RecordReturnBar() {
  const target = useRecordReturnStore((s) => s.target)
  const clear = useRecordReturnStore((s) => s.clear)
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  if (!target) return null

  const goBack = () => {
    const destination = target.path
    clear()
    useRightPanelStore.getState().close()
    if (`${pathname}${search}` !== destination) navigate(destination)
  }

  return (
    <div
      role="navigation"
      aria-label="Return to record"
      data-record-return
      className="flex items-center gap-2 border-b border-border bg-highlight px-4 py-1 print:hidden"
    >
      <RoleButton emphasis="quiet" dense onClick={goBack} title={target.title}>
        <ArrowLeft size={14} aria-hidden="true" />
        {verbLabel('backToRecord')}
      </RoleButton>
    </div>
  )
}
