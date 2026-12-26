// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Typed route and `?tab=` registry for PQCToday Hub.
 *
 * Single source of truth used by `useValidatedTab` and the CI internal-link
 * crawler (`src/routes/routeIntegrity.test.ts`) to ensure internal links and
 * tab deep-links never silently drift into dead targets.
 */

export interface RouteSpec {
  /** Canonical path (leading slash, no trailing slash except '/'). */
  readonly path: string
  /** Canonical `?tab=` slugs accepted by this route. */
  readonly tabs?: readonly string[]
  /** Legacy `?tab=` keys that still resolve to a canonical tab slug. */
  readonly tabAliases?: Readonly<Record<string, string>>
  /** Default canonical tab when `?tab=` is omitted or invalid. */
  readonly defaultTab?: string
  /** True when nested dynamic segments are valid (e.g. `/learn/:slug`). */
  readonly hasDynamicChildren?: boolean
  /** Canonical path if this route is a redirect alias. */
  readonly redirectTo?: string
}

/**
 * Tabs accepted by individual Learn module pages (`/learn/:slug`).
 * Mirrors `MODULE_TAB_ORDER` / `moduleTabSlug` in
 * `src/components/PKILearning/manifest/moduleTabs.ts`.
 */
export const LEARN_MODULE_TABS = [
  'learn',
  'visual',
  'q-a',
  'workshop',
  'exercises',
  'references',
  'tools-products',
] as const

export const LEARN_MODULE_TAB_ALIASES: Readonly<Record<string, string>> = {
  tools: 'tools-products',
  qa: 'q-a',
  'downgrade-attack': 'workshop',
}

/**
 * Legacy/short `/learn/:slug` aliases defined in `PKILearningView.tsx`.
 */
export const LEARN_ROUTE_ALIASES: Readonly<Record<string, string>> = {
  mls: 'mls-group-messaging',
}

/**
 * Non-manifest static child paths under `/learn/`.
 */
export const LEARN_STATIC_CHILDREN: readonly string[] = ['common-ground', 'legacy']

/**
 * Full playground child routes declared directly under `<Route path="playground">`
 * in `src/App.tsx`.
 */
export const PLAYGROUND_STATIC_CHILDREN: readonly string[] = [
  'interactive',
  'hsm',
  'cacp',
  'cacp-kmip',
  'docker',
]

export const ROUTE_REGISTRY: readonly RouteSpec[] = [
  { path: '/' },
  { path: '/timeline' },
  {
    path: '/algorithms',
    tabs: [
      'transition-guide',
      'detailed-comparison',
      'protocol-support',
      'industry-landscape',
      'validation',
    ],
    tabAliases: {
      transition: 'transition-guide',
      detailed: 'detailed-comparison',
      support: 'protocol-support',
      landscape: 'industry-landscape',
    },
    defaultTab: 'transition-guide',
  },
  { path: '/ai' },
  { path: '/quantum' },
  { path: '/library' },
  {
    path: '/learn',
    tabs: ['path', 'role-map', 'browse', 'my-work', 'updates'],
    defaultTab: 'path',
    hasDynamicChildren: true,
  },
  {
    path: '/playground',
    hasDynamicChildren: true,
  },
  {
    path: '/playground/interactive',
    tabs: ['kem_ops', 'sign_verify', 'workshop', 'keystore', 'data', 'symmetric', 'hashing'],
    defaultTab: 'kem_ops',
  },
  {
    path: '/playground/hsm',
    tabs: ['learn', 'operate', 'build', 'inspect'],
    defaultTab: 'learn',
  },
  {
    path: '/playground/cacp',
    tabs: ['learn', 'policy', 'operate', 'inspect', 'dev', 'migration'],
    defaultTab: 'learn',
  },
  {
    path: '/playground/cacp-kmip',
    redirectTo: '/playground/cacp',
    tabs: ['learn', 'policy', 'operate', 'inspect', 'dev', 'migration'],
    defaultTab: 'learn',
  },
  { path: '/playground/docker' },
  {
    path: '/playground/openssl-studio',
    tabs: ['learn', 'explore', 'workbench'],
    defaultTab: 'learn',
  },
  {
    path: '/openssl',
    tabs: ['learn', 'explore', 'workbench'],
    defaultTab: 'learn',
  },
  { path: '/threats' },
  { path: '/leaders' },
  {
    path: '/compliance',
    tabs: [
      'rules-standards',
      'sources-practices',
      'certified-products',
      'progress-landscape',
      'for-you',
      'cswp-39-agility',
    ],
    tabAliases: {
      obligations: 'rules-standards',
      requirements: 'sources-practices',
      products: 'certified-products',
      records: 'certified-products',
      progress: 'progress-landscape',
      standards: 'progress-landscape',
      technical: 'progress-landscape',
      certification: 'progress-landscape',
      compliance: 'progress-landscape',
      landscape: 'progress-landscape',
      frameworks: 'progress-landscape',
      foryou: 'for-you',
      cswp39: 'cswp-39-agility',
    },
    defaultTab: 'rules-standards',
  },
  { path: '/changelog' },
  {
    path: '/migrate',
    tabs: [
      'replace-what-you-own',
      'plan-sequence',
      'vendor-roadmaps',
      'migration-services',
      'evidence-gaps',
      'vulnerabilities',
    ],
    tabAliases: {
      replace: 'replace-what-you-own',
      plan: 'plan-sequence',
      roadmaps: 'vendor-roadmaps',
      services: 'migration-services',
      vendorrisk: 'evidence-gaps',
      vulns: 'vulnerabilities',
    },
    defaultTab: 'replace-what-you-own',
  },
  {
    path: '/migrate/workbench',
    redirectTo: '/migrate',
  },
  { path: '/about' },
  { path: '/assess' },
  { path: '/report' },
  { path: '/my-work' },
  { path: '/business' },
  {
    path: '/business/tools',
    hasDynamicChildren: true,
  },
  { path: '/faq' },
  { path: '/terms' },
  { path: '/editorial-independence' },
  { path: '/sponsor' },
  { path: '/explore' },
  {
    path: '/patents',
    tabs: ['insights', 'explore', 'search'],
    tabAliases: {
      patents: 'explore',
    },
    defaultTab: 'insights',
  },
  { path: '/world' },
  { path: '/navigate' },
  {
    path: '/go',
    hasDynamicChildren: true,
  },
  { path: '/revisions' },
  {
    path: '/simulation',
    tabs: ['decide', 'progress', 'resources', 'signals'],
    defaultTab: 'decide',
  },
  {
    path: '/embed',
    hasDynamicChildren: true,
  },
] as const

export const ROUTE_BY_PATH: ReadonlyMap<string, RouteSpec> = new Map(
  ROUTE_REGISTRY.map((spec) => [spec.path, spec])
)

/** Normalise a pathname by removing trailing slashes (except root `/`). */
export function normalizeRoutePath(pathname: string): string {
  const clean = pathname.split(/[?#]/)[0] || '/'
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.replace(/\/+$/, '') || '/'
  }
  return clean
}

export type TabResolutionStatus = 'default' | 'canonical' | 'alias' | 'invalid'

export interface TabResolution {
  status: TabResolutionStatus
  /** Resolved canonical tab slug, or null if the route defines no tabs. */
  canonicalTab: string | null
  /** The raw `?tab=` parameter that was supplied (or null if omitted). */
  rawTab: string | null
}

/**
 * Resolve a `?tab=` value against a route's canonical tab list and aliases.
 * Supports `/learn/:slug` module tabs as well as registered top-level routes.
 */
export function resolveRouteTab(pathname: string, rawTab: string | null): TabResolution {
  const normalized = normalizeRoutePath(pathname)

  // Individual Learn module route: `/learn/<slug>`
  if (normalized.startsWith('/learn/') && normalized.length > '/learn/'.length) {
    if (!rawTab) {
      return { status: 'default', canonicalTab: 'learn', rawTab: null }
    }
    if ((LEARN_MODULE_TABS as readonly string[]).includes(rawTab)) {
      return { status: 'canonical', canonicalTab: rawTab, rawTab }
    }
    const aliased = new Map(Object.entries(LEARN_MODULE_TAB_ALIASES)).get(rawTab)
    if (aliased) {
      return { status: 'alias', canonicalTab: aliased, rawTab }
    }
    return { status: 'invalid', canonicalTab: 'learn', rawTab }
  }

  const spec = ROUTE_BY_PATH.get(normalized)
  if (!spec?.tabs || spec.tabs.length === 0) {
    return {
      status: rawTab ? 'invalid' : 'default',
      canonicalTab: null,
      rawTab,
    }
  }

  const defaultTab = spec.defaultTab ?? spec.tabs[0]
  if (!rawTab) {
    return { status: 'default', canonicalTab: defaultTab, rawTab: null }
  }
  if (spec.tabs.includes(rawTab)) {
    return { status: 'canonical', canonicalTab: rawTab, rawTab }
  }
  const aliased = spec.tabAliases ? new Map(Object.entries(spec.tabAliases)).get(rawTab) : undefined
  if (aliased) {
    return { status: 'alias', canonicalTab: aliased, rawTab }
  }
  return { status: 'invalid', canonicalTab: defaultTab, rawTab }
}

export interface DynamicRouteSets {
  learnModules?: ReadonlySet<string>
  playgroundTools?: ReadonlySet<string>
  businessTools?: ReadonlySet<string>
}

export interface LinkValidationResult {
  valid: boolean
  reason?: string
  isLegacyTabAlias?: boolean
  canonicalTab?: string | null
}

/**
 * Validate an internal Hub URL (path + optional `?tab=`) against the route
 * registry and optional dynamic entity registries.
 */
export function validateInternalLink(
  url: string,
  dynamicSets?: DynamicRouteSets
): LinkValidationResult {
  if (!url.startsWith('/')) {
    return { valid: false, reason: `Expected leading slash in internal URL "${url}"` }
  }

  const [pathPart, rest = ''] = url.split('?')
  const queryPart = rest.split('#')[0]
  const normalizedPath = normalizeRoutePath(pathPart)
  const segments = normalizedPath.split('/').filter(Boolean)

  // Check path validity
  if (!ROUTE_BY_PATH.has(normalizedPath)) {
    const [top, second, third] = segments
    if (top === 'learn' && second && !third) {
      const validLearn =
        LEARN_STATIC_CHILDREN.includes(second) ||
        Object.prototype.hasOwnProperty.call(LEARN_ROUTE_ALIASES, second) ||
        (dynamicSets?.learnModules ? dynamicSets.learnModules.has(second) : true)
      if (!validLearn) {
        return { valid: false, reason: `Unknown learn module slug "${second}" in "${url}"` }
      }
    } else if (top === 'playground' && second && !third) {
      const validPlayground =
        PLAYGROUND_STATIC_CHILDREN.includes(second) ||
        (dynamicSets?.playgroundTools ? dynamicSets.playgroundTools.has(second) : true)
      if (!validPlayground) {
        return { valid: false, reason: `Unknown playground tool "${second}" in "${url}"` }
      }
    } else if (top === 'business' && second === 'tools' && third) {
      const validTool = dynamicSets?.businessTools ? dynamicSets.businessTools.has(third) : true
      if (!validTool) {
        return { valid: false, reason: `Unknown business tool "${third}" in "${url}"` }
      }
    } else if (top === 'go' && second) {
      // `/go/*` redirect routes are resolved dynamically by GoRedirect
    } else if (top === 'embed') {
      // `/embed/*` mirrors commonRoutes; validate the inner path recursively
      const innerPath = '/' + segments.slice(1).join('/')
      const innerUrl = queryPart ? `${innerPath}?${queryPart}` : innerPath
      return validateInternalLink(innerUrl, dynamicSets)
    } else {
      return { valid: false, reason: `Unregistered route path "${normalizedPath}" in "${url}"` }
    }
  }

  // Validate `?tab=` when present
  if (queryPart) {
    const params = new URLSearchParams(queryPart)
    const rawTab = params.get('tab')
    if (rawTab !== null && rawTab !== '') {
      // Individual dynamic playground tools (other than registered ones) manage
      // their own internal tool tabs via `toolAddress.ts`.
      const isDynamicPlaygroundTool =
        segments[0] === 'playground' && segments.length === 2 && !ROUTE_BY_PATH.has(normalizedPath)
      if (!isDynamicPlaygroundTool) {
        const tabRes = resolveRouteTab(normalizedPath, rawTab)
        if (tabRes.status === 'invalid') {
          return {
            valid: false,
            reason: `Invalid ?tab=${rawTab} for route "${normalizedPath}" in "${url}"`,
          }
        }
        return {
          valid: true,
          isLegacyTabAlias: tabRes.status === 'alias',
          canonicalTab: tabRes.canonicalTab,
        }
      }
    }
  }

  return { valid: true }
}
