// SPDX-License-Identifier: AGPL-3.0-only
import { useLayoutEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { NOT_FOUND_LINKS, NOT_FOUND_SEARCH } from '@/seo/notFoundContent'
import {
  BlockFrame,
  ListPage,
  PageHeader,
  RoleButton,
  verbLabel,
  roleButtonClass,
} from '@/components/grammar'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { markNotFound } from '@/seo/notFoundState'

/**
 * Shown for an address the app does not have a page for. It used to redirect to the home page, which
 * hid the mistake from the visitor and made every wrong address look like a copy of the home page.
 * PageMeta marks this page noindex without a canonical while it is showing.
 *
 * One list page: the header, the notice band, the one filter row (the search box) and the places to
 * go as the main block.
 */
export function NotFoundView() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const phoneGutter = usePhoneGutter()

  const search = (event: FormEvent) => {
    event.preventDefault()
    const term = query.trim()
    navigate(
      `${NOT_FOUND_SEARCH.action}${term ? `?${NOT_FOUND_SEARCH.param}=${encodeURIComponent(term)}` : ''}`
    )
  }

  useLayoutEffect(() => {
    markNotFound(pathname)
  }, [pathname])

  return (
    <div className={cn(phoneGutter)} data-testid="not-found">
      <ListPage
        header={
          <PageHeader
            eyebrow="Not found"
            title="Page not found"
            titleClassName="page-title"
            count={{ value: NOT_FOUND_LINKS.length, unit: 'places to go' }}
            summary={
              <>
                We could not find{' '}
                <code className="break-all rounded-lg bg-chip px-1.5 py-0.5 text-chip-foreground">
                  {pathname}
                </code>
                . It may have moved, or the address may be mistyped.
              </>
            }
          />
        }
        filters={
          <form
            role="search"
            onSubmit={search}
            data-filter-part
            className="flex flex-wrap items-center gap-2"
          >
            <label htmlFor="not-found-search" className="sr-only">
              {NOT_FOUND_SEARCH.label}
            </label>
            <input
              id="not-found-search"
              type="search"
              name={NOT_FOUND_SEARCH.param}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
              placeholder={NOT_FOUND_SEARCH.label}
              className="min-h-touch min-w-0 flex-1 rounded-[6px] border border-border bg-card px-4 text-base text-foreground"
            />
            <RoleButton type="submit" emphasis="primary">
              {NOT_FOUND_SEARCH.button}
            </RoleButton>
          </form>
        }
        main={
          <BlockFrame title="Where to go next">
            <nav aria-label="Where to go next" className="flex flex-wrap gap-2">
              {NOT_FOUND_LINKS.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  aria-label={`${verbLabel('open')} ${link.label}`}
                  className={roleButtonClass('secondary')}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </BlockFrame>
        }
      />
    </div>
  )
}
