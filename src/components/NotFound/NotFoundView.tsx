// SPDX-License-Identifier: AGPL-3.0-only
import { useLayoutEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { NOT_FOUND_LINKS, NOT_FOUND_SEARCH } from '@/seo/notFoundContent'
import { PageHeader, PageSection, RoleButton, roleButtonClass } from '@/components/grammar'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'
import { markNotFound } from '@/seo/notFoundState'

/**
 * Shown for an address the app does not have a page for. It used to redirect to the home page, which
 * hid the mistake from the visitor and made every wrong address look like a copy of the home page.
 * PageMeta marks this page noindex without a canonical while it is showing.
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
    <div className={cn('flex flex-col gap-5', phoneGutter)} data-testid="not-found">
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
      <PageSection title="Where to go next">
        <form role="search" onSubmit={search} className="flex flex-wrap items-end gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <label htmlFor="not-found-search" className="type-small font-semibold text-heading">
              {NOT_FOUND_SEARCH.label}
            </label>
            <input
              id="not-found-search"
              type="search"
              name={NOT_FOUND_SEARCH.param}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
              className="min-h-[44px] w-full rounded-full border-2 border-ink bg-card px-4 text-base text-foreground"
            />
          </div>
          <RoleButton type="submit" emphasis="primary">
            {NOT_FOUND_SEARCH.button}
          </RoleButton>
        </form>
        <ul className="flex flex-wrap gap-2">
          {NOT_FOUND_LINKS.map((link) => (
            <li key={link.path}>
              <Link to={link.path} className={roleButtonClass('secondary')}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </PageSection>
    </div>
  )
}
