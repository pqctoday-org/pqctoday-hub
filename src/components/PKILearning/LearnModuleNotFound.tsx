// SPDX-License-Identifier: AGPL-3.0-only
import { useLayoutEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { BlockFrame, ListPage, PageHeader, roleButtonClass } from '@/components/grammar'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { markNotFound } from '@/seo/notFoundState'

export interface LearnModuleNotFoundProps {
  /** The unrecognized slug after `/learn/`. */
  slug?: string
}

/**
 * Grammar-compliant 404 state for unknown `/learn/<slug>` paths.
 * Marks the page `noindex` via `markNotFound` and provides a direct path back
 * to `/learn` instead of rendering an empty module shell.
 */
export function LearnModuleNotFound({ slug }: LearnModuleNotFoundProps) {
  const { pathname } = useLocation()
  const phoneGutter = usePhoneGutter()
  const displayTarget = slug ? `/learn/${slug}` : pathname

  useLayoutEffect(() => {
    markNotFound(pathname)
  }, [pathname])

  return (
    <div className={cn(phoneGutter)} data-testid="learn-module-not-found">
      <ListPage
        header={
          <PageHeader
            eyebrow="Learn"
            title="Module not found"
            titleClassName="page-title"
            summary={
              <>
                We could not find a learning module at{' '}
                <code className="break-all rounded-lg bg-chip px-1.5 py-0.5 text-chip-foreground">
                  {displayTarget}
                </code>
                . It may have been renamed, split into newer modules, or mistyped.
              </>
            }
          />
        }
        main={
          <BlockFrame title="Where to go next">
            <nav aria-label="Learn recovery links" className="flex flex-wrap gap-2">
              <Link to="/learn" className={roleButtonClass('primary')}>
                Back to Learn
              </Link>
              <Link to="/learn?mode=browse" className={roleButtonClass('secondary')}>
                Browse all modules
              </Link>
            </nav>
          </BlockFrame>
        }
      />
    </div>
  )
}
