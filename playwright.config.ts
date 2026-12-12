import { defineConfig, devices } from '@playwright/test'
import { chromiumHostResolverRules } from './e2e/fixtures/analyticsHosts'

// Port can be overridden via PLAYWRIGHT_DEV_PORT for parallel worktrees that
// can't all bind the default (see CLAUDE.md "Parallel sessions: use git worktrees").
// Default 4173 = vite preview's default port.
const PORT = parseInt(process.env.PLAYWRIGHT_DEV_PORT ?? '4173', 10)
const BASE_URL = `http://localhost:${PORT}`

// Automated browsers must never call Google Analytics / Tag Manager. The site
// loads react-ga4 when VITE_GA_MEASUREMENT_ID is set at build time, so headless
// runs against a production build (or the live site) would inflate analytics and
// contribute to Google captchas. The host list lives in ONE place,
// e2e/fixtures/analyticsHosts.ts, and is enforced in two layers:
//   1. Chromium resolver flag (below): `~NOTFOUND` fails the lookup immediately
//      (net::ERR_NAME_NOT_RESOLVED) with no packet sent. Applied to the
//      chromium / smoke / local projects (Desktop Chrome) and, via globalSetup,
//      to its warm-up browser. `playwright.config.ts` cannot register routes,
//      and WebKit ignores Chromium flags (verified 2026-09-30: the WebKit
//      project reached the analytics hosts), so this layer alone is Chromium-only.
//   2. Context route (e2e/fixtures/blockAnalytics.ts): an auto fixture that
//      aborts matching requests in any engine. This closes the `mobile-smoke`
//      (WebKit, iPhone 14) gap, but only for specs that import `test` from that
//      fixture. Every spec that `mobile-smoke` runs (MOBILE_SMOKE_SPECS) does.
//      Any NEW spec added to MOBILE_SMOKE_SPECS, and any ad-hoc probe script
//      that launches WebKit/Firefox directly (`webkit.launch()`, or a spec that
//      imports plain '@playwright/test'), must import the fixture or call
//      `installAnalyticsBlock(context)` before navigating. None exist in this
//      repo today outside e2e/ specs.
// Only the listed hosts are touched, so localhost and every other host behave
// as usual.
const CHROMIUM_LAUNCH_OPTIONS = {
  args: [`--host-resolver-rules=${chromiumHostResolverRules()}`],
}

// By DEFAULT the e2e suite runs against the PRODUCTION BUILD (`vite preview`):
// prerendered <title>s and build-generated data (OSCAL/CBOM/sitemap) match what
// actually ships, so specs are reliable. The old dev-server default produced
// false failures (empty document-title a11y violations, missing generated data).
//
// For fast local iteration on a single spec, set E2E_SERVER=dev to use the dev
// server (HMR, no build) — at the cost of those dev-only artifacts. CI always
// uses the build. A build must exist first (`npm run build`); the npm
// `test:e2e*` scripts do that via a pretest hook.
// SMOKE allowlist — critical-path specs verified green against the production
// build (2026-06-25). Fast, no heavy WASM/crypto (those run in the nightly full
// suite). Keep this list short and reliable; it is the PR gate.
const SMOKE_SPECS = [
  'basic.spec.ts', // routing + document title
  'accessibility.spec.ts', // every top-level page renders + no serious a11y violations
  'timeline-freshness-badge.spec.ts', // timeline page + data freshness
  'trust-tier-filter.spec.ts', // data filtering across views (library/migrate/compliance/threats/timeline)
  'compliance-foryou-executive.spec.ts', // compliance persona deep-link
  'library-education.spec.ts', // role scope truth + starter-card responsive layout
  // ACVP Validation Suite (real WASM/liboqs crypto, all ~34 test categories
  // asserted zero-fail — see the spec's own comment on that assertion). Promoted
  // 2026-08-23: it was previously nightly-only, so a regression anywhere
  // outside the 2 categories the old narrow assertion checked could ship on
  // a PR undetected. Measured cost of promoting it is small — ~21s test
  // time that mostly overlaps idle worker time under CI's workers:2 (smoke
  // alone: 55.5s wall; smoke + this spec: 58.4s wall, workers=2, local
  // measurement 2026-08-23). Remove from this list only if it stops being
  // reliably fast/green in CI, and prefer fixing the flake first.
  'acvp-validator.spec.ts',
  // The ML-DSA path shown live at FIPS 'n' CHIPS (26 Oct 2026): ML-DSA-65
  // tg3/tc43 and tg3/tc35 on both engines, the HashML-DSA skip row, and the
  // ACVP-format prompt import of the public ML-DSA sigVer sample. ~8 s together.
  'acvp-mldsa-evidence.spec.ts',
  'acvp-io-prototype.spec.ts',
  // VPN Simulator idle state in plain headless Chromium (owner decision
  // 2026-10-16): the badge must not show a loading timer before anything is
  // clicked, and Start Daemon must be enabled for a "HeadlessChrome/" UA.
  // Never starts the daemon or loads the strongSwan WASM, so it is a few
  // seconds. The nightly vpn-*.spec.ts specs cover the real handshakes.
  'vpn-sim-ready.spec.ts',
  // The core of the Assistant drawer (owner decision, 25 Nov 2026): ask and get an answer, save it,
  // go to its page and come back with a real click, and the old model chat is not reachable. Four short
  // tests; the whole drawer runs in assistant-drawer.spec.ts in the full suite.
  'assistant-core.spec.ts',
]
// Deliberately EXCLUDED from smoke (verified slow / load-sensitive — they hit the
// 45s timeout on a saturated machine, so they'd make the gate flaky): onboarding,
// resume-banner, sim-start-over, sim-assess-return, learn-pqc-candidates. They run
// in the nightly full suite. Promote one into smoke only after it proves reliably
// fast in CI.

// mobile-smoke-only exclusions (2026-08-24, Phase 10 hardening): both specs
// below test content/routing that is desktop-only by design, not a mobile
// regression. `useIsMobileShell()` gates a pure early return to a distilled
// mobile screen before either spec's own deep-link mechanism ever runs:
//   - timeline-freshness-badge.spec.ts: its `?country=` param drives a
//     desktop-only Gantt→DocumentTable selection (TimelineView.tsx);
//     MobileTimelineView.tsx has no URL-driven country selection at all
//     (region comes from the persona store) and shows a plain "Sources checked {date}"
//     text (Phase 8.4), not the desktop evidence badge this spec checks for.
//   - compliance-foryou-executive.spec.ts: tests the desktop "For You" tab
//     (ExecutiveTimelineView / ApplicabilityPanel via ?tab=foryou).
//     MobileComplianceView.tsx explicitly drops Progress/Products/For You
//     from its real 5-of-8-tab scope — confirmed with the user 2026-08-23,
//     named in the component's own doc comment and on-screen cut notice.
// Verified via a real mobile-smoke run (2026-08-24): 23 passed / 5 failed
// before this exclusion, all 5 failures from these 2 specs.
const MOBILE_SMOKE_EXCLUDE = new Set([
  'timeline-freshness-badge.spec.ts',
  'compliance-foryou-executive.spec.ts',
  // Chromium-only by design: it pins a desktop headless-Chromium UA and the
  // live VPN controls are disabled on iOS/WebKit (the spec skips there).
  'vpn-sim-ready.spec.ts',
  // Desktop drawer (a region beside the page); the phone sheet is covered in assistant-drawer.spec.ts.
  'assistant-core.spec.ts',
  // Desktop workbench only: below 1024 px AcvpSuiteWorkbench (useIsBelowLgViewport) shows the
  // "Compact validation runner" instead, which has no "Cryptographic Validation Workbench" heading
  // and no `acvp-result-row` table rows, so these two specs cannot pass on a phone. The compact
  // runner itself was checked by hand at 390 px (WebKit and Chromium): an ML-DSA run on both
  // engines completes with 516 passed, 0 failed.
  'acvp-validator.spec.ts',
  'acvp-mldsa-evidence.spec.ts',
])
// sim-mobile-full-play WS-7: the phone Simulation play-through spec. Added
// directly to MOBILE_SMOKE_SPECS (not SMOKE_SPECS) so it runs ONLY under
// `--project=mobile-smoke`, never under desktop `smoke` — and mobile-smoke
// itself stays local-only per the comment above (not wired into ci.yml).
// It's slow (drives ~10-25 real decisions incl. quiz interactions) and not
// meant as a fast PR gate; run it explicitly via
// `npx playwright test --project=mobile-smoke e2e/sim-mobile.spec.ts`.
const MOBILE_SMOKE_SPECS = [
  ...SMOKE_SPECS.filter((f) => !MOBILE_SMOKE_EXCLUDE.has(f)),
  'sim-mobile.spec.ts',
]

const EDUCATION_TOOL_PR_SPECS = ['playground-pr.spec.ts', 'business-tools-pr.spec.ts']

// Local-tier specs that need the service worker, which only exists in the production build (the dev
// server registers none). They run in the `local-sw` project against `vite preview`; every other
// `*.local.spec.ts` stays on the dev server (`test:e2e:local-tier`).
const LOCAL_SW_SPECS = ['cache-recovery.local.spec.ts', 'world-views.local.spec.ts']

const useDev = process.env.E2E_SERVER === 'dev' && !process.env.CI
const serverCommand = useDev
  ? `npm run dev -- --port ${PORT} --strictPort`
  : `npm run preview -- --port ${PORT} --strictPort`

export default defineConfig({
  testDir: './e2e',
  // Warm Vite's dep optimizer before specs run, so a cold dev server (or the
  // first run after the WASM bundles change) doesn't fail specs with a transient
  // "504 Outdated Optimize Dep" on the lazy-loaded Playground routes.
  globalSetup: './e2e/global-setup.ts',
  // WASM/crypto pages need headroom; individual heavy specs may still raise their own.
  timeout: 45 * 1000,
  expect: { timeout: 7500 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // A retry absorbs first-load WASM-warmup flakes without masking real failures.
  retries: process.env.CI ? 2 : 1,
  // WASM-heavy specs contend badly at high concurrency (the old `undefined` =
  // CPU-count default melted under ~9 workers). Bound the pool.
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    // Bounded so a zero-match interaction fails fast instead of hanging for
    // the full test (was 0 = unbounded). 15s leaves headroom for ~2 stalled
    // actions plus assertion overhead inside the 45s global `timeout` below,
    // while still failing well short of it — chosen relative to `expect.timeout`
    // (7500ms) rather than picked arbitrarily.
    actionTimeout: 15_000,
    trace: 'on-first-retry',
    baseURL: BASE_URL,
  },
  projects: [
    // Full suite — every spec EXCEPT the local-only `*.local.spec.ts` tier
    // (directive 2026-07-01: new suites are local-only). Runs nightly
    // (.github/workflows/e2e-nightly.yml) and locally via `npm run test:e2e`.
    // sim-mobile.spec.ts is also excluded: it has no viewport override of its
    // own (relies entirely on mobile-smoke's `devices['iPhone 14']`), so at
    // this project's Desktop Chrome width `isMobileShell` is structurally
    // false and its whole phone-play UI never mounts — every test in the file
    // failed the nightly run this way, not from a real regression. The
    // spec's own header comment already documented mobile-smoke as its only
    // intended project; the exclusion here was simply missing.
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], launchOptions: CHROMIUM_LAUNCH_OPTIONS },
      testIgnore: ['**/*.local.spec.ts', '**/sim-mobile.spec.ts'],
    },
    // SMOKE tier — a fast, curated, reliably-green subset of critical user
    // journeys, gated on every PR (ci.yml). Membership is an explicit allowlist
    // (verified green against the production build) so the gate stays trustworthy;
    // add a spec here only once it passes reliably. Heavy WASM/crypto specs are
    // deliberately excluded — they run in the nightly full suite instead.
    {
      name: 'smoke',
      use: { ...devices['Desktop Chrome'], launchOptions: CHROMIUM_LAUNCH_OPTIONS },
      testMatch: SMOKE_SPECS.map((f) => `**/${f}`),
    },
    // LOCAL tier — `*.local.spec.ts` only. Never runs in CI (both CI projects
    // above exclude it); run on the local gate via `npm run test:e2e:cacp-visual`
    // or `playwright test --project=local`.
    {
      name: 'local',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: CHROMIUM_LAUNCH_OPTIONS,
        // Same reason as `expect` below: actions such as scrollIntoViewIfNeeded on a
        // heavy page wait for its first render on the dev server.
        actionTimeout: 30_000,
      },
      testMatch: ['**/*.local.spec.ts'],
      testIgnore: LOCAL_SW_SPECS.map((f) => `**/${f}`),
      // The local tier runs on the dev server (`E2E_SERVER=dev`, test:e2e:local-tier),
      // where every page load fetches ~550 unbundled modules: /timeline and
      // /leaders take 6.3–7.6 s to render even warm with one worker (measured
      // 2026-10-28), at or past the 7.5 s default below, and longer with four
      // workers. Give first-render assertions room; what they assert is unchanged.
      expect: { timeout: 30_000 },
    },
    // LOCAL-SW tier: the local specs that need the service worker, so they run against the production
    // build (`vite preview`, not E2E_SERVER=dev). Runs after `local` in test:e2e:local-tier even when
    // `local` fails, so one local failure never hides these results; the tier fails if either fails.
    {
      name: 'local-sw',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: CHROMIUM_LAUNCH_OPTIONS,
        actionTimeout: 30_000,
      },
      testMatch: LOCAL_SW_SPECS.map((f) => `**/${f}`),
      expect: { timeout: 30_000 },
    },
    // MOBILE-SMOKE tier — NEW (2026-08-02), NOT yet CI-gated. Runs the
    // SMOKE_SPECS allowlist minus MOBILE_SMOKE_EXCLUDE (desktop-only specs,
    // see comment above) at an iPhone 14 viewport — this product had
    // literally zero mobile-viewport E2E coverage despite mobile being its
    // worst-scoring UX dimension. Run locally via
    // `npx playwright test --project=mobile-smoke` (build first, e.g.
    // `npm run build`). Deliberately NOT added to `ci.yml`'s PR gate yet —
    // that's a separate decision about CI time/cost budget; wire it in only
    // after that's explicitly decided.
    {
      name: 'mobile-smoke',
      use: { ...devices['iPhone 14'] },
      testMatch: MOBILE_SMOKE_SPECS.map((f) => `**/${f}`),
    },
    // Browser education-tool PR gate: Playground and Business Tool
    // route/role/a11y checks without executing the slow real-WASM suites.
    // Those remain in nightly/release coverage.
    {
      name: 'playground-pr-desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 1000 },
        launchOptions: CHROMIUM_LAUNCH_OPTIONS,
      },
      testMatch: EDUCATION_TOOL_PR_SPECS.map((f) => `**/${f}`),
    },
    {
      name: 'playground-pr-mobile',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 390, height: 844 },
        launchOptions: CHROMIUM_LAUNCH_OPTIONS,
      },
      testMatch: EDUCATION_TOOL_PR_SPECS.map((f) => `**/${f}`),
    },
    // Learn-module tab pattern, phone checklist/strip and axe scans: 39 tests in about 14 s
    // (measured 28 Oct 2026). One desktop-Chrome project, because the spec sets its own desktop
    // and phone viewports. It was nightly-only until a phone test in it passed vacuously there (an
    // absent-element check made before the lesson had rendered), so regressions showed up only
    // after merge. Run by the PR check.
    {
      name: 'a11y-modules-pr',
      use: { ...devices['Desktop Chrome'], launchOptions: CHROMIUM_LAUNCH_OPTIONS },
      testMatch: '**/accessibility-modules.spec.ts',
    },
  ],
  webServer: {
    command: serverCommand,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    // preview serves an existing build instantly; allow room for boot + WASM warmup.
    timeout: 120_000,
  },
})
