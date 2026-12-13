// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createElement, type ReactNode } from 'react'
import { act, render, renderHook, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import '@testing-library/jest-dom'

import {
  ROUTE_BY_PATH,
  resolveRouteTab,
  validateInternalLink,
  type DynamicRouteSets,
} from './registry'
import { useValidatedTab } from '@/hooks/useValidatedTab'
import { MANIFESTS } from '@/components/PKILearning/manifest/registry'
import { SPLIT_MODULE_REDIRECTS } from '@/components/PKILearning/manifest/moduleRedirects'
import { WORKSHOP_TOOLS } from '@/components/Playground/workshopRegistry'
import { BUSINESS_TOOLS } from '@/components/BusinessCenter/businessToolsRegistry'
import { PKILearningView } from '@/components/PKILearning/PKILearningView'
import { LearnModuleNotFound } from '@/components/PKILearning/LearnModuleNotFound'

const SRC_ROOT = join(process.cwd(), 'src')

/** Static public/asset prefixes that are not SPA routes. */
const STATIC_ASSET_PREFIXES = [
  '/data/',
  '/licenses/',
  '/images/',
  '/img/',
  '/assets/',
  '/audio/',
  '/video/',
  '/docs/',
  '/wasm/',
  '/fonts/',
  '/icons/',
  '/posters/',
  '/infographics/',
  '/favicon',
  '/manifest',
  '/robots.txt',
  '/sitemap',
]

function isStaticAssetPath(url: string): boolean {
  const path = url.split(/[?#]/)[0]
  if (STATIC_ASSET_PREFIXES.some((prefix) => path.startsWith(prefix))) return true
  if (/\.(json|csv|pdf|png|jpg|jpeg|svg|webp|ico|wasm|txt|xml|html|zip|md|mp4|mp3)$/i.test(path)) {
    return true
  }
  return false
}

function collectSourceFiles(dir: string): string[] {
  const results: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const st = statSync(full)
    if (st.isDirectory()) {
      if (entry === '__golden__' || entry === '__snapshots__' || entry === '__mocks__') continue
      results.push(...collectSourceFiles(full))
    } else if (
      (entry.endsWith('.ts') || entry.endsWith('.tsx')) &&
      !entry.includes('.test.') &&
      !entry.includes('.spec.') &&
      !entry.endsWith('.d.ts')
    ) {
      results.push(full)
    }
  }
  return results
}

/**
 * Matches internal link property assignments & JSX attributes like:
 *   href="/compliance?tab=rules-standards"
 *   to: '/migrate?tab=plan-sequence'
 *   route: '/learn/pqc-101'
 *   deepLink: '/algorithms?tab=protocol-support'
 */
const INTERNAL_LINK_RE =
  /\b(?:href|to|link|route|deepLink|moduleLink|ctaPrimaryHref|ctaSecondaryHref)\s*[:=]\s*['"](\/[^'"\s${}]*)['"]/g

function buildDynamicRouteSets(): DynamicRouteSets {
  const learnModules = new Set<string>([
    ...MANIFESTS.map((m) => m.id),
    ...SPLIT_MODULE_REDIRECTS.keys(),
  ])
  const playgroundTools = new Set<string>(WORKSHOP_TOOLS.map((t) => t.id))
  const businessTools = new Set<string>(BUSINESS_TOOLS.map((t) => t.id))
  return { learnModules, playgroundTools, businessTools }
}

describe('Route & ?tab= Registry', () => {
  it('includes every top-level route declared in src/App.tsx', () => {
    const appSrc = readFileSync(join(SRC_ROOT, 'App.tsx'), 'utf8')
    const missing: string[] = []
    for (const m of appSrc.matchAll(/<Route[\s\S]*?path="([^"]+)"/g)) {
      const raw = m[1]
      if (raw === '*' || raw.startsWith(':') || raw.startsWith('dev-gate/')) continue
      // Normalize wildcard suffixes like "learn/*" -> "/learn", "go/*" -> "/go"
      const normalized = '/' + raw.replace(/^\//, '').replace(/\/\*$/, '')
      // Skip nested child routes that are already checked under their parent
      if (
        normalized === '/interactive' ||
        normalized === '/hsm' ||
        normalized === '/cacp' ||
        normalized === '/cacp-kmip' ||
        normalized === '/docker' ||
        normalized === '/tools' ||
        normalized === '/tools/:toolId'
      ) {
        continue
      }
      if (!ROUTE_BY_PATH.has(normalized)) {
        missing.push(normalized)
      }
    }
    expect(missing).toEqual([])
  })

  it('resolves canonical tabs, legacy aliases, and invalid tabs cleanly', () => {
    expect(resolveRouteTab('/compliance', 'rules-standards')).toEqual({
      status: 'canonical',
      canonicalTab: 'rules-standards',
      rawTab: 'rules-standards',
    })
    expect(resolveRouteTab('/compliance', 'obligations')).toEqual({
      status: 'alias',
      canonicalTab: 'rules-standards',
      rawTab: 'obligations',
    })
    expect(resolveRouteTab('/compliance', 'does-not-exist')).toEqual({
      status: 'invalid',
      canonicalTab: 'rules-standards',
      rawTab: 'does-not-exist',
    })
    expect(resolveRouteTab('/migrate', 'plan-sequence').status).toBe('canonical')
    expect(resolveRouteTab('/migrate', 'plan')).toMatchObject({
      status: 'alias',
      canonicalTab: 'plan-sequence',
    })
    expect(resolveRouteTab('/algorithms', 'protocol-support').status).toBe('canonical')
    expect(resolveRouteTab('/patents', 'explore').status).toBe('canonical')
    expect(resolveRouteTab('/learn/pqc-101', 'workshop').status).toBe('canonical')
    expect(resolveRouteTab('/learn/pqc-101', 'bogus-tab').status).toBe('invalid')
  })

  it('rejects unregistered routes, unknown learn slugs, and invalid ?tab= params', () => {
    const dynamicSets = buildDynamicRouteSets()
    expect(validateInternalLink('/compliance?tab=rules-standards', dynamicSets).valid).toBe(true)
    expect(validateInternalLink('/compliance?tab=nonexistent', dynamicSets).valid).toBe(false)
    expect(validateInternalLink('/learn/no-such-module-slug', dynamicSets).valid).toBe(false)
    expect(validateInternalLink('/does-not-exist', dynamicSets).valid).toBe(false)
  })
})

describe('CI Internal-Link Crawler', () => {
  it('validates all internal href/to/link strings across src/data/** and src/components/**', () => {
    const dynamicSets = buildDynamicRouteSets()
    const files = [
      ...collectSourceFiles(join(SRC_ROOT, 'data')),
      ...collectSourceFiles(join(SRC_ROOT, 'components')),
    ]

    const violations: string[] = []
    let scannedCount = 0

    for (const file of files) {
      const src = readFileSync(file, 'utf8')
      const rel = relative(SRC_ROOT, file)
      for (const match of src.matchAll(INTERNAL_LINK_RE)) {
        const url = match[1]
        if (!url || url === '//' || url.startsWith('//') || isStaticAssetPath(url)) continue
        // Skip regex or pattern strings (e.g. "/learn/:slug")
        if (url.includes(':') || url.includes('*')) continue
        scannedCount++
        const res = validateInternalLink(url, dynamicSets)
        if (!res.valid) {
          violations.push(`${rel}: ${res.reason}`)
        }
      }
    }

    expect(scannedCount).toBeGreaterThan(50)
    expect(violations).toEqual([])
  })

  it('has zero hand-written ?tab=obligations links remaining outside generated CSV outputs', () => {
    const files = [
      ...collectSourceFiles(join(SRC_ROOT, 'data')),
      ...collectSourceFiles(join(SRC_ROOT, 'components')),
    ]
    const offenders: string[] = []
    for (const file of files) {
      const rel = relative(SRC_ROOT, file)
      if (rel.startsWith('data/generated/')) continue
      const src = readFileSync(file, 'utf8')
      for (const match of src.matchAll(INTERNAL_LINK_RE)) {
        if (match[1].includes('tab=obligations')) {
          offenders.push(`${rel}: ${match[1]}`)
        }
      }
    }
    expect(offenders).toEqual([])
  })
})

describe('useValidatedTab hook', () => {
  function mountHook(initialUrl: string) {
    return renderHook(
      () => ({
        tab: useValidatedTab<string>({
          routePath: '/compliance',
          defaultTab: 'rules-standards',
        }),
        location: useLocation(),
      }),
      {
        wrapper: ({ children }: { children: ReactNode }) =>
          createElement(MemoryRouter, { initialEntries: [initialUrl] }, children),
      }
    )
  }

  it('maps legacy ?tab=obligations alias cleanly to rules-standards without fallback notice', () => {
    const { result } = mountHook('/compliance?tab=obligations')
    expect(result.current.tab.activeTab).toBe('rules-standards')
    expect(result.current.tab.resolution).toBe('alias')
    expect(result.current.tab.invalidTab).toBeNull()
    expect(result.current.tab.fallbackNotice).toBeNull()
  })

  it('falls back to defaultTab with a dismissible inline notice for unknown ?tab= values', () => {
    const { result } = mountHook('/compliance?tab=mystery-tab')
    expect(result.current.tab.activeTab).toBe('rules-standards')
    expect(result.current.tab.resolution).toBe('invalid')
    expect(result.current.tab.invalidTab).toBe('mystery-tab')
    expect(result.current.tab.fallbackNotice).toContain('mystery-tab')

    act(() => result.current.tab.dismissNotice())
    expect(result.current.tab.fallbackNotice).toBeNull()

    act(() => result.current.tab.setTab('for-you'))
    expect(new URLSearchParams(result.current.location.search).get('tab')).toBe('for-you')
  })
})

describe('Unknown /learn/<slug> 404 fallback', () => {
  it('renders a grammar-compliant Module not found state with a link back to /learn', () => {
    render(
      createElement(
        MemoryRouter,
        { initialEntries: ['/learn/unknown-module-slug'] },
        createElement(LearnModuleNotFound, { slug: 'unknown-module-slug' })
      )
    )
    expect(screen.getByTestId('learn-module-not-found')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Module not found' })).toBeInTheDocument()
    expect(screen.getByText('/learn/unknown-module-slug')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to Learn' })).toHaveAttribute('href', '/learn')
  })

  it('routes unknown /learn/<slug> paths in PKILearningView to LearnModuleNotFound instead of an empty shell', () => {
    render(
      createElement(
        MemoryRouter,
        { initialEntries: ['/learn/definitely-not-a-module'] },
        createElement(
          Routes,
          null,
          createElement(Route, { path: '/learn/*', element: createElement(PKILearningView) })
        )
      )
    )
    expect(screen.getByTestId('learn-module-not-found')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Module not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to Learn' })).toHaveAttribute('href', '/learn')
  })
})
