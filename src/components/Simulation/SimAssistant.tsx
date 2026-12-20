// SPDX-License-Identifier: AGPL-3.0-only
import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RightPanel } from '@/components/RightPanel/RightPanel'
import {
  drawerPaddingStyle,
  useAssistantDockPosition,
  useAssistantDrawerWidth,
  useAssistantLayout,
} from '@/components/Assistant/useAssistantLayout'
import { useDrawerToggle } from '@/components/Assistant/useDrawerToggle'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { useShellChromeStore } from '@/store/useShellChromeStore'
import { cn } from '@/lib/utils'

/**
 * The Assistant inside the Simulation. The console is drawn outside the site's page shell, so it
 * brings its own button and panel: the same Assistant, with the same conversation.
 */
export function SimAssistantButton({ className }: { className?: string }) {
  const toggle = useDrawerToggle()
  const pressed = useRightPanelStore((s) => s.isOpen && s.activeTab === 'chat')
  return (
    <Button
      type="button"
      variant="primary"
      onClick={() => toggle('chat')}
      aria-label="Ask the Assistant"
      aria-pressed={pressed}
      data-drawer-toggle="chat"
      className={cn('min-h-touch h-auto shrink-0 gap-1.5 px-3 text-xs font-semibold', className)}
    >
      <MessageCircle size={14} aria-hidden="true" />
      Assistant
    </Button>
  )
}

/** Keeps the console clear of the open panel: room on the right, or below it. */
export function useSimAssistantPadding() {
  const isOpen = useRightPanelStore((s) => s.isOpen)
  const tab = useRightPanelStore((s) => s.activeTab)
  const layout = useAssistantLayout()
  const width = useAssistantDrawerWidth()
  const dock = useAssistantDockPosition(layout, tab)
  const bottomHeight = useShellChromeStore((s) => s.assistantBottomHeight)
  return drawerPaddingStyle(isOpen, layout, tab, width, dock, bottomHeight)
}

export function SimAssistantPanel() {
  const isOpen = useRightPanelStore((s) => s.isOpen)
  return isOpen ? <RightPanel fullViewport /> : null
}
