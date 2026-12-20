// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Link, useInRouterContext } from 'react-router'
import { ArrowUpRight, BookOpen, Database, Lightbulb, MessageCircle } from 'lucide-react'
import { Expander, RoleButton } from '@/components/grammar'
import { useAssistantLayout } from '@/components/Assistant/useAssistantLayout'
import { useDrawerPageStore } from '@/store/useDrawerPageStore'
import { useRightPanelStore } from '@/store/useRightPanelStore'
import { pageManuals, type ManualLink, type PageId } from '../../data/userManualData'

function GuideLink({ link, onNavigate }: { link: ManualLink; onNavigate: () => void }) {
  const inRouter = useInRouterContext()
  const cls =
    'inline-flex items-center gap-1 rounded-[6px] border border-border bg-background px-2.5 py-1.5 type-small font-semibold text-primary-legible hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid max-md:min-h-touch'

  if (inRouter) {
    return (
      <Link to={link.to} onClick={onNavigate} className={cls}>
        {link.label}
        <ArrowUpRight size={13} aria-hidden="true" className="shrink-0" />
      </Link>
    )
  }
  return (
    <a href={link.to} onClick={onNavigate} className={cls}>
      {link.label}
      <ArrowUpRight size={13} aria-hidden="true" className="shrink-0" />
    </a>
  )
}

/**
 * A page's guide: its visible title and takeaway summary, progressive-disclosure sections
 * (`Expander`), tips, and one-click links to related Hub pages and sibling drawer tools.
 */
export const UserManualContent: React.FC<{ pageId: PageId }> = ({ pageId }) => {
  // eslint-disable-next-line security/detect-object-injection -- pageId is a closed PageId union
  const manual = pageManuals[pageId]
  const sourcesViewType = useDrawerPageStore((s) => s.sourcesViewType)
  const openDrawerTab = useRightPanelStore((s) => s.open)
  const closeDrawer = useRightPanelStore((s) => s.close)
  const isSheet = useAssistantLayout() === 'sheet'

  const handleLinkNavigate = () => {
    if (isSheet) closeDrawer()
  }

  return (
    <div
      role="region"
      aria-label={manual.title}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable region with no focusable content is unreachable by keyboard; axe's `scrollable-region-focusable` fires without it (same pattern as ui/ScrollFadeContainer.tsx).
      tabIndex={0}
      className="flex-1 overflow-y-auto p-4 space-y-4"
    >
      {/* Ladder level 1: visible page title + takeaway summary (R-Header / R-Ladder) */}
      <div className="space-y-2">
        <h3 className="type-block-title">{manual.title}</h3>
        <p className="border-l-[3px] border-heading pl-3 type-body text-foreground">
          {manual.summary}
        </p>
      </div>

      {/* Ladder level 2: sections with progressive disclosure (R-Depth / R-Density) */}
      <div className="rounded-2xl border border-border bg-card px-4 py-1">
        {manual.sections.map((section, index) => (
          <Expander
            key={`${pageId}-${section.heading}`}
            title={section.heading}
            defaultOpen={index === 0}
            printOpen
            className={index === manual.sections.length - 1 ? 'border-b-0' : undefined}
          >
            <p className="type-body text-muted-foreground">{section.body}</p>
          </Expander>
        ))}
      </div>

      {/* Ladder level 3: tips */}
      {manual.tips && manual.tips.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
          <h4 className="type-block-title flex items-center gap-2">
            <Lightbulb size={16} aria-hidden="true" className="text-primary shrink-0" />
            Tips
          </h4>
          <ul className="list-disc pl-5 space-y-1.5">
            {manual.tips.map((tip) => (
              <li key={tip} className="type-body text-muted-foreground">
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Hub integration: related pages + sibling drawer tools */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        {manual.relatedLinks && manual.relatedLinks.length > 0 && (
          <div className="space-y-2">
            <h4 className="type-eyebrow">Related in the Hub</h4>
            <div className="flex flex-wrap gap-2">
              {manual.relatedLinks.map((link) => (
                <GuideLink key={link.to} link={link} onNavigate={handleLinkNavigate} />
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <h4 className="type-eyebrow">More for this page</h4>
          <div className="flex flex-wrap gap-2">
            {sourcesViewType && (
              <RoleButton
                emphasis="quiet"
                dense
                onClick={() => openDrawerTab('sources')}
                className="gap-1.5"
              >
                <Database size={14} aria-hidden="true" />
                Sources
              </RoleButton>
            )}
            <RoleButton
              emphasis="quiet"
              dense
              onClick={() => openDrawerTab('glossary')}
              className="gap-1.5"
            >
              <BookOpen size={14} aria-hidden="true" />
              Glossary
            </RoleButton>
            <RoleButton
              emphasis="quiet"
              dense
              onClick={() => openDrawerTab('chat')}
              className="gap-1.5"
            >
              <MessageCircle size={14} aria-hidden="true" />
              Ask Assistant
            </RoleButton>
          </div>
        </div>
      </div>
    </div>
  )
}
