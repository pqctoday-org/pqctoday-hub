// SPDX-License-Identifier: AGPL-3.0-only
//
// First-paint skeleton for /library. Deliberately lives OUTSIDE
// LibraryViewRedesign.tsx: the view is a lazy route chunk, so a skeleton
// defined inside it could not render until the very chunk it is meant to
// cover has already downloaded. This file is imported eagerly by App.tsx and
// used as the route's Suspense fallback, which is the window a visitor on a
// slow connection actually spends waiting (WS18 defect class 7).
//
// It draws the page's Loading state from the design: the header and the lens and type rows in
// place (their words are fixed; the counts and document types are data, so those are bars),
// then the two blocks as loading skeletons. It imports no data, so the chunk stays small.
import { useInRouterContext, useLocation } from 'react-router'
import { BlockFrame, BlockSkeleton } from '@/components/grammar/BlockFrame'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { cn } from '@/lib/utils'

const LENS_WORDS = ['NICE area', 'Role', 'Industry', 'Geography', 'Proficiency']

interface SkeletonCopy {
  eyebrow: string
  title: string
  summary: string
  ariaLabel: string
  srText: string
}

function copyForPath(pathname: string): SkeletonCopy {
  const lower = pathname.toLowerCase()
  if (lower === '/ai' || lower.startsWith('/ai/')) {
    return {
      eyebrow: 'AI',
      title: 'AI in cybersecurity',
      summary: 'Threats, detection, remediation, protecting AI and governance, newest first.',
      ariaLabel: 'Loading AI in cybersecurity',
      srText: 'Loading AI in cybersecurity…',
    }
  }
  if (lower === '/quantum' || lower.startsWith('/quantum/')) {
    return {
      eyebrow: 'Quantum',
      title: 'Quantum computing and quantum cryptography',
      summary:
        "Progress and limits of quantum computing as a threat to today's cryptography, and of quantum technology that protects infrastructure.",
      ariaLabel: 'Loading Quantum computing and quantum cryptography',
      srText: 'Loading Quantum computing and quantum cryptography…',
    }
  }
  return {
    eyebrow: 'Library',
    title: 'PQC Library',
    summary: 'The standards, drafts and guidance that define post-quantum cryptography.',
    ariaLabel: 'Loading the PQC Library',
    srText: 'Loading the PQC Library…',
  }
}

function LibraryViewSkeletonBody({ pathname }: { pathname: string }) {
  const phoneGutter = usePhoneGutter(false)
  const copy = copyForPath(pathname)
  return (
    <div
      aria-busy="true"
      aria-label={copy.ariaLabel}
      className={cn('flex flex-col gap-2 pb-24', phoneGutter)}
    >
      <header className="flex flex-col gap-2">
        <p className="type-eyebrow text-heading -mb-1">{copy.eyebrow}</p>
        <h1 className="page-title">{copy.title}</h1>
        <p className="type-body text-muted-foreground">{copy.summary}</p>
      </header>

      <div className="mt-1 flex items-center gap-1.5 md:hidden" aria-hidden="true">
        <span className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-border bg-card px-3.5 type-small font-semibold">
          <span>⚙</span>
          <span>Filters</span>
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 max-md:hidden" aria-hidden="true">
        <span className="type-eyebrow mr-1 text-muted-foreground">Lens</span>
        {LENS_WORDS.map((w) => (
          <span
            key={w}
            className="inline-flex min-h-[32px] items-center rounded-[6px] border border-border bg-card px-3.5 type-small font-semibold"
          >
            {w} ▾
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 max-md:hidden" aria-hidden="true">
        <span className="type-eyebrow mr-1 text-muted-foreground">Type</span>
        <span className="inline-flex min-h-[32px] items-center rounded-full border-2 border-highlight-border bg-highlight px-3.5 type-small font-bold">
          All
        </span>
        {[96, 112, 72, 132, 168].map((w) => (
          <span
            key={w}
            style={{ width: w }}
            className="h-8 rounded-full bg-muted motion-safe:animate-pulse"
          />
        ))}
        <span className="flex-1" />
        <span className="h-8 w-[160px] rounded-full bg-muted motion-safe:animate-pulse" />
      </div>

      <BlockFrame
        title="At a glance"
        status="loading"
        className="mt-3"
        skeleton={<BlockSkeleton rows={2} height={84} />}
      />
      <div className="mt-3 grid gap-4 lg:grid-cols-[224px_minmax(0,1fr)]">
        {/* The left column's place: its three open groups as bars, so the page does not shift. */}
        <div className="flex flex-col gap-3 max-lg:hidden" aria-hidden="true">
          {['Quick views', 'Categories', 'Lifecycle status'].map((g, i) => (
            <div key={g} className="flex flex-col gap-1.5">
              <span className="type-eyebrow flex min-h-[32px] items-center">{g}</span>
              {Array.from({ length: i === 1 ? 6 : 4 }, (_, n) => (
                <span key={n} className="h-8 rounded-full bg-muted motion-safe:animate-pulse" />
              ))}
            </div>
          ))}
        </div>
        <BlockFrame title="Documents" status="loading" />
      </div>
      <span className="sr-only">{copy.srText}</span>
    </div>
  )
}

function LibraryViewSkeletonWithRouter() {
  const { pathname } = useLocation()
  return <LibraryViewSkeletonBody pathname={pathname} />
}

export function LibraryViewSkeleton() {
  const inRouter = useInRouterContext()
  if (inRouter) return <LibraryViewSkeletonWithRouter />
  const pathname = typeof window !== 'undefined' ? window.location.pathname : ''
  return <LibraryViewSkeletonBody pathname={pathname} />
}
