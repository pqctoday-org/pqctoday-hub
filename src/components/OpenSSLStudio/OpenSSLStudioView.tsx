// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useCallback, useEffect } from 'react'
import { useLocation, useSearchParams, Link } from 'react-router'
import { Workbench } from './Workbench'
import { WorkbenchFileManager } from './components/WorkbenchFileManager'
import { OpenSSLDigestPractice } from './components/OpenSSLDigestPractice'
import { TerminalOutput } from './TerminalOutput'
import { FileEditor } from './FileEditor'
import { FileViewer } from './components/FileViewer'
import { Terminal, FileText, History, Lightbulb, BookOpen, ArrowRight, Wrench } from 'lucide-react'
import clsx from 'clsx'
import { LogsTab } from './LogsTab'
import {
  BlockFrame,
  Expander,
  FramePanel,
  FramePanels,
  LearningFrame,
  NextAction,
  NoticeLine,
  PageHeader,
  PageTabBar,
  RoleButton,
  type PageTab,
} from '@/components/grammar'
import { getPlaygroundCapabilityChecklist } from '@/data/playgroundCapabilityChecklists'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { PreviewBanner } from '../common/PreviewBanner'
import { ExecutiveRedirectBanner } from '../common/ExecutiveRedirectBanner'
import { Button } from '../ui/button'
import { CopyButton } from '@/components/ui/CopyButton'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useIsBelowLgViewport } from '@/hooks/useIsBelowLgViewport'
import { MobileSheet } from '@/components/Mobile/primitives/Sheet'
import { GlossaryRail } from '../Playground/learnkit/GlossaryRail'
import { GlossaryProvider } from '../Playground/learnkit/GlossaryProvider'
import { OPENSSL_GLOSSARY_DATA } from './learn/opensslGlossary'
import { OpenSslLearnView } from './learn/OpenSslLearnView'
import { AlgorithmExplorerPanel } from './learn/AlgorithmExplorerPanel'

import { useOpenSSLStore } from './store'
import { useToolSession, useSyncToolOperations } from '../Playground/toolFrame/toolSession'
import { useOpenSSL } from './hooks/useOpenSSL'
import { OPENSSL_READY_LOG } from './readyLog'
import { OPENSSL_CATEGORIES, type OpenSSLCategory } from './categories'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { worldToolHref } from '@/components/World/worldHref'

type QuickCmd = { label: string; cmd: OpenSSLCategory; hint: string }
const DEV_CHEATSHEET: QuickCmd[] = [
  { label: 'genpkey', cmd: 'genpkey', hint: 'Generate PQC or classical private keys' },
  { label: 'req', cmd: 'req', hint: 'Create / inspect certificate signing requests' },
  { label: 'x509', cmd: 'x509', hint: 'Self-sign, view or convert certificates' },
  { label: 'dgst', cmd: 'dgst', hint: 'Hash files + produce digital signatures' },
  { label: 'kem', cmd: 'kem', hint: 'ML-KEM encapsulate / decapsulate' },
  { label: 'enc', cmd: 'enc', hint: 'Symmetric encryption / decryption' },
]
/**
 * Ops strip — B+ remediation 4.6 (2026-08-10). The review: "Four role-specific
 * strips exist inside the page and not one says what a recipe proves. Ops has
 * no strip at all."
 *
 * Rotation and inspection, because those are the two things an operator does to
 * a live estate: replace a key that is about to expire, and find out what is
 * actually deployed. Same shape as the developer strip so the page keeps one
 * pattern.
 */
const OPS_CHEATSHEET: QuickCmd[] = [
  { label: 'genpkey', cmd: 'genpkey', hint: 'Mint the replacement key before you rotate to it' },
  { label: 'x509', cmd: 'x509', hint: 'Inspect a deployed certificate: issuer, expiry, algorithm' },
  { label: 'req', cmd: 'req', hint: 'Produce the CSR your CA needs for the new key' },
  // 'pkcs12' rather than a 'verify' command: the category union in
  // categories.ts has no 'verify', and a quick-jump that resolves to nothing
  // would be a dead button on a strip whose whole promise is that these run.
  {
    label: 'pkcs12',
    cmd: 'pkcs12',
    hint: 'Bundle key + chain the way a server or appliance wants it',
  },
]

/**
 * What each strip PROVES — the outcome line the review asked for. "The outcome
 * line is what turns a command into a lesson"; a quick-jump bar without one is
 * a menu of verbs.
 */
const STRIP_OUTCOMES: Record<string, string> = {
  developer:
    'Run any of these and you have done the real operation, not read about it — the same binary, the same flags you would put in a script.',
  ops: 'Together these are a rotation rehearsal: mint, request, verify, inspect. Nothing here touches your estate, so it is safe to get wrong first.',
  researcher:
    'Each link lands on the specification behind what the tool just did, so a result can be traced to the document that defines it.',
}

const RESEARCHER_LINKS = [
  { label: 'ML-KEM', to: '/algorithms?highlight=ML-KEM-768&tab=detailed' },
  { label: 'ML-DSA', to: '/algorithms?highlight=ML-DSA-65&tab=detailed' },
  {
    label: 'TLS 1.3',
    to: '/library?ref=RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1',
  },
  { label: 'PKCS#12', to: '/library?q=PKCS12' },
  { label: 'X.509', to: '/library?ref=RFC%205280' },
]

/** Alias map for user-friendly ?cmd= values */
const CMD_ALIASES: Record<string, OpenSSLCategory> = {
  keygen: 'genpkey',
  sign: 'dgst',
  cert: 'x509',
  csr: 'req',
  encrypt: 'enc',
  decrypt: 'enc',
  digest: 'dgst',
  random: 'rand',
  certificate: 'x509',
  key: 'genpkey',
}

const VALID_CATEGORIES = new Set<string>(OPENSSL_CATEGORIES)

function resolveCmd(param: string | null): OpenSSLCategory {
  if (!param) return 'genpkey'
  const lower = param.toLowerCase()
  if (VALID_CATEGORIES.has(lower)) return lower as OpenSSLCategory
  return CMD_ALIASES[lower] ?? 'genpkey'
}

interface OpenSSLStudioViewProps {
  /** When true, hides PageHeader and desktop banner; uses local state instead of URL params. */
  embedded?: boolean
}

/** The FIPS caveat behind the notice's More: what the 3.5.4 submission does and does not cover. */
const FIPS_CAVEAT =
  'The pending FIPS 140-3 validation submission covers the OpenSSL 3.5.4 provider (2025), not the 3.6.x line.'

/** Every entry of the Studio's glossary: commands and flags, concepts, post-quantum transition. */
const GLOSSARY_ENTRY_COUNT =
  Object.keys(OPENSSL_GLOSSARY_DATA.tagGlossary).length + OPENSSL_GLOSSARY_DATA.terms.length

const STUDIO_TAB_LABELS: PageTab[] = [
  { slug: 'learn', label: 'Learn' },
  { slug: 'explore', label: 'Explore' },
  { slug: 'workbench', label: 'Workbench' },
]

const STUDIO_TABS = ['learn', 'explore', 'workbench'] as const
type StudioTab = (typeof STUDIO_TABS)[number]
const isStudioTab = (v: string | null): v is StudioTab =>
  v !== null && (STUDIO_TABS as readonly string[]).includes(v)

export const OpenSSLStudioView: React.FC<OpenSSLStudioViewProps> = ({ embedded }) => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showTerminal, setShowTerminal] = useState(true)
  const [historyCollapsed, setHistoryCollapsed] = useState(true)
  // A ?cmd= link names a Workbench command (it is also what the page writes
  // when a reader picks one), so it opens on the Workbench with that command
  // selected. Without it the page opens on Learn.
  // The open tab lives in ?tab= on the studio's own pages (/openssl and the Playground tool
  // page). Embedded in a lesson or a simulation step the address belongs to the host.
  const { pathname } = useLocation()
  const ownsTabUrl = !embedded || pathname === '/playground/openssl-studio'
  const [studioTab, setStudioTabState] = useState<StudioTab>(() => {
    const fromUrl = searchParams.get('tab')
    if (ownsTabUrl && isStudioTab(fromUrl)) return fromUrl
    return ownsTabUrl && searchParams.has('cmd') ? 'workbench' : 'learn'
  })
  const setStudioTab = useCallback(
    (tab: StudioTab) => {
      setStudioTabState(tab)
      if (!ownsTabUrl) return
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (tab === 'learn') next.delete('tab')
          else next.set('tab', tab)
          return next
        },
        { replace: true }
      )
    },
    [ownsTabUrl, setSearchParams]
  )
  const [category, setCategory] = useState<OpenSSLCategory>(() =>
    ownsTabUrl ? resolveCmd(searchParams.get('cmd')) : 'genpkey'
  )
  const {
    editingFile,
    activeTab,
    logs,
    structuredLogs,
    pkcs11Log,
    setActiveTab,
    isReady,
    loadError,
  } = useOpenSSLStore()
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const forYou = usePersonaForYou('/openssl')
  const phoneGutter = usePhoneGutter(embedded)
  const smallViewport = useIsBelowLgViewport()
  const [filesOpen, setFilesOpen] = useState(false)
  // On phones the Workbench command builder can be folded away to reach the output (decision 95).
  const [workbenchCollapsed, setWorkbenchCollapsed] = useState(false)
  // The Studio's PKCS#11 calls (the token lifecycle and HSM key generation that cross the
  // JavaScript boundary) are listed by the frame's PKCS#11 panel (T9); outside a frame this
  // does nothing.
  const toolSession = useToolSession()
  useEffect(() => {
    if (pkcs11Log.length === 0) {
      toolSession?.removeHsm('openssl-studio')
      return
    }
    toolSession?.publishHsm('openssl-studio', {
      log: pkcs11Log,
      keys: [],
      phase: 'session_open',
      engine: 'cpp',
      error: null,
    })
  }, [toolSession, pkcs11Log])
  useEffect(() => () => toolSession?.removeHsm('openssl-studio'), [toolSession])
  const syncedStudioOps = React.useMemo(
    () =>
      structuredLogs.map((entry, idx) => ({
        id: entry.id || `ossl-${idx}`,
        label: entry.command,
        status: 'ok' as const,
        durationMs: entry.executionTime,
        at: idx,
      })),
    [structuredLogs]
  )
  useSyncToolOperations(syncedStudioOps, true)
  // LMS results are plain log lines (no structured row, no PKCS#11 call). Ignore
  // the engine's READY line so an idle LMS session still shows the starters.
  const hasLmsOutput =
    category === 'lms' && logs.some((entry) => entry.message !== OPENSSL_READY_LOG)
  // Hoisted here (not inside WorkbenchPreview) so the Learn tab shares the
  // exact same worker/WASM instance as the Workbench instead of each tab
  // mounting its own useOpenSSL() and reloading the engine on tab switch.
  const { executeCommand, executeSkey, runCommand, retryLoad, hsmKeygen, hsmListObjects } =
    useOpenSSL()

  const handleCategoryChange = useCallback(
    (cat: OpenSSLCategory) => {
      setCategory(cat)
      // Any explicit category choice (cheat-sheet chip, "try it yourself"
      // lesson chip, …) implies the user wants the Workbench now.
      setStudioTab('workbench')
      if (ownsTabUrl) {
        setSearchParams(
          (prev) => {
            const next = new URLSearchParams(prev)
            next.set('cmd', cat)
            return next
          },
          { replace: true }
        )
      }
    },
    [ownsTabUrl, setSearchParams, setStudioTab]
  )

  // "Edit config" on Learn: the config editor lives on the Workbench, so go there and open it.
  const handleEditConfig = useCallback(() => {
    const configFile = useOpenSSLStore.getState().files.find((f) => f.name === 'openssl.cnf')
    if (configFile) useOpenSSLStore.getState().setEditingFile(configFile)
    setStudioTab('workbench')
  }, [setStudioTab])

  return (
    <GlossaryProvider data={OPENSSL_GLOSSARY_DATA}>
      <div className={clsx('h-full flex flex-col', phoneGutter)}>
        {!embedded && (
          <PageHeader
            title="OpenSSL Studio"
            decision="How to run ML-KEM, ML-DSA, SLH-DSA, and X.509 certificate commands with OpenSSL 3.6 before configuring production TLS or PKI."
            takeaway="Commands execute against real OpenSSL v4.1.1 WebAssembly in your browser — useful for syntax, key/cert sizing, and protocol checks, not FIPS-validated production signing."
            count={{ value: GLOSSARY_ENTRY_COUNT, unit: 'glossary entries' }}
            forYou={forYou}
            titleClassName="page-title"
            actions={
              <WorldLinkPill
                to={worldToolHref('openssl-studio')}
                label="See it in the World"
                title="Open the World City at Software company & WebPKI"
                testId="openssl-world-link"
              />
            }
          />
        )}

        {!embedded && (
          <div className="mt-3 mb-3">
            <NoticeLine
              compact
              text="Educational use only — not a FIPS-validated module."
              more={
                <p data-testid="openssl-fips-caveat">
                  {FIPS_CAVEAT}
                  {smallViewport && (
                    <span className="block">
                      On a phone, Workbench shows output below Run. Choose Log for operation history
                      or Files to manage files.
                    </span>
                  )}
                </p>
              }
            />
          </div>
        )}

        {selectedPersona === 'curious' && <PreviewBanner pageContext="Developer, Architect, Ops" />}

        {/* Executive/GRC redirect banner — this is a developer/operator tool, surface higher-level pages */}
        {(selectedPersona === 'executive' || selectedPersona === 'grc') && (
          <ExecutiveRedirectBanner
            className="mb-4"
            title="OpenSSL Studio is a hands-on engineering tool."
            subtitle="You can explore freely below, but for board-level or governance PQC context you may prefer:"
            ctas={[
              { label: 'Compliance landscape →', to: '/compliance' },
              { label: 'Migration framework →', to: '/migrate' },
              { label: 'Algorithm comparison →', to: '/algorithms' },
            ]}
          />
        )}

        {/* Persona strips. NOT gated on `embedded` (fixed 2026-08-10 by a
            rendered-UI probe): `embedded` means "the tool route supplies the
            page header", which is why PageHeader above is gated on it — but
            these strips are CONTENT. Gating them the same way meant no persona
            strip had ever rendered at /playground/openssl-studio, which since
            the 2026-08-01 rail change is the only door to this tool. The
            developer and researcher strips had been dark since then; the ops
            strip added today would have shipped dark too. */}
        {selectedPersona === 'developer' && (
          <div className="mb-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/15 text-xs flex-wrap">
            <Lightbulb size={13} className="shrink-0 text-primary" aria-hidden="true" />
            <span className="text-muted-foreground font-medium shrink-0">Quick jump:</span>
            {DEV_CHEATSHEET.map(({ label, cmd, hint }) => (
              <Button
                key={cmd}
                variant="ghost"
                size="sm"
                title={hint}
                aria-pressed={category === cmd}
                onClick={() => handleCategoryChange(cmd)}
                className={clsx(
                  'h-auto px-2 py-0.5 type-code font-mono rounded border transition-colors',
                  category === cmd
                    ? 'bg-primary/15 border-primary/30 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/20 hover:bg-muted/30'
                )}
              >
                {label}
              </Button>
            ))}
            <p className="w-full type-small leading-snug text-muted-foreground">
              {STRIP_OUTCOMES.developer}
            </p>
          </div>
        )}
        {selectedPersona === 'ops' && (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-primary/15 bg-primary/5 px-3 py-2 text-xs">
            <Wrench size={13} className="shrink-0 text-primary" aria-hidden="true" />
            <span className="shrink-0 font-medium text-muted-foreground">
              Rotation &amp; inspection:
            </span>
            {OPS_CHEATSHEET.map(({ label, cmd, hint }) => (
              <Button
                key={cmd}
                variant="ghost"
                size="sm"
                title={hint}
                aria-pressed={category === cmd}
                onClick={() => handleCategoryChange(cmd)}
                className={clsx(
                  'h-auto rounded border px-2 py-0.5 font-mono type-code transition-colors',
                  category === cmd
                    ? 'border-primary/30 bg-primary/15 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary/20 hover:bg-muted/30 hover:text-foreground'
                )}
              >
                {label}
              </Button>
            ))}
            <p className="w-full type-small leading-snug text-muted-foreground">
              {STRIP_OUTCOMES.ops}
            </p>
          </div>
        )}
        {selectedPersona === 'researcher' && (
          <div className="mb-4 flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/15 text-xs flex-wrap">
            <BookOpen size={13} className="shrink-0 text-primary" aria-hidden="true" />
            <span className="text-muted-foreground font-medium shrink-0">Related specs:</span>
            {RESEARCHER_LINKS.map(({ label, to }) => (
              <Link
                key={label}
                to={to}
                className="h-auto px-2 py-0.5 type-small font-medium rounded border border-border text-muted-foreground hover:text-foreground hover:border-primary/20 hover:bg-muted/30 transition-colors"
              >
                {label} ↗
              </Link>
            ))}
            <p className="w-full type-small leading-snug text-muted-foreground">
              {STRIP_OUTCOMES.researcher}
            </p>
          </div>
        )}

        <div
          className={clsx(
            !embedded &&
              'grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-0 lg:divide-x lg:divide-border'
          )}
        >
          <div className={clsx('min-w-0', !embedded && 'lg:pr-6')}>
            <PageTabBar
              tabs={STUDIO_TAB_LABELS}
              value={studioTab}
              onChange={(slug) => setStudioTab(slug as StudioTab)}
              label="OpenSSL Studio views"
              tabId={(slug) => `openssl-tab-${slug}`}
              panelId={(slug) => `openssl-panel-${slug}`}
            />

            {studioTab === 'learn' && (
              <div
                role="tabpanel"
                id="openssl-panel-learn"
                aria-labelledby="openssl-tab-learn"
                className="mt-4"
              >
                <OpenSslLearnView
                  isReady={isReady}
                  loadError={loadError}
                  retryLoad={retryLoad}
                  runCommand={runCommand}
                  onTryInWorkbench={handleCategoryChange}
                  filesPanel={<WorkbenchFileManager executeCommand={executeCommand} />}
                  onEditConfig={handleEditConfig}
                />
              </div>
            )}

            {studioTab === 'explore' && (
              <div
                role="tabpanel"
                id="openssl-panel-explore"
                aria-labelledby="openssl-tab-explore"
                className="mt-4"
              >
                <AlgorithmExplorerPanel
                  isReady={isReady}
                  loadError={loadError}
                  retryLoad={retryLoad}
                  runCommand={runCommand}
                  hsmKeygen={hsmKeygen}
                  filesPanel={<WorkbenchFileManager executeCommand={executeCommand} />}
                />
              </div>
            )}

            {studioTab === 'workbench' && (
              <div
                role="tabpanel"
                id="openssl-panel-workbench"
                aria-labelledby="openssl-tab-workbench"
                className="mt-4"
              >
                <BlockFrame title="Workbench" aside="controls · run · output stay together">
                  <FramePanels
                    main={
                      <div className="flex min-w-0 flex-col gap-3">
                        <FramePanel label="Command">
                          <OpenSSLDigestPractice runCommand={runCommand} />
                          <Expander
                            open={!workbenchCollapsed}
                            onOpenChange={(open) => setWorkbenchCollapsed(!open)}
                            title={
                              workbenchCollapsed ? 'Show command builder' : 'Hide command builder'
                            }
                            className="border-b-0 [&>button]:md:hidden [&>div]:md:!block"
                            panelProps={{ id: 'openssl-workbench-body' }}
                          >
                            <div className="flex-1 overflow-y-auto custom-scrollbar">
                              <Workbench
                                category={category}
                                setCategory={handleCategoryChange}
                                executeCommand={executeCommand}
                                executeSkey={executeSkey}
                                retryLoad={retryLoad}
                                hsmKeygen={hsmKeygen}
                                hsmListObjects={hsmListObjects}
                              />
                            </div>
                          </Expander>

                          {/* Command History — collapsible strip at the bottom of left pane */}
                          {structuredLogs.length > 0 && (
                            <div className="border-t border-border shrink-0 px-4">
                              <Expander
                                open={!historyCollapsed}
                                onOpenChange={(open) => setHistoryCollapsed(!open)}
                                className="border-b-0"
                                title={
                                  <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                                    <History size={13} />
                                    Recent Commands ({structuredLogs.length})
                                  </span>
                                }
                              >
                                {!historyCollapsed && (
                                  <ul className="-mx-4 max-h-48 overflow-y-auto custom-scrollbar divide-y divide-border/50 bg-muted/20">
                                    {structuredLogs
                                      .slice(-10)
                                      .reverse()
                                      .map((log) => (
                                        <li key={log.id} className="px-4 py-2 space-y-0.5">
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="type-small font-semibold text-primary truncate">
                                              {log.operationType}
                                            </span>
                                            <span className="type-small text-muted-foreground shrink-0 tabular-nums">
                                              {log.executionTime.toFixed(0)} ms
                                            </span>
                                          </div>
                                          <p
                                            className="type-code font-mono text-muted-foreground truncate"
                                            title={log.command}
                                          >
                                            {log.command}
                                          </p>
                                        </li>
                                      ))}
                                  </ul>
                                )}
                              </Expander>
                            </div>
                          )}
                        </FramePanel>

                        {/* File Editor Section (Only visible when editing) */}
                        <FileEditor key={editingFile?.name} />

                        {/* File Viewer Section (Only visible when viewing) */}
                        <FileViewer />

                        <FramePanel label="Output" className="overflow-hidden">
                          <div className={showTerminal ? 'flex-1 min-h-0' : 'shrink-0'}>
                            <div className="h-full flex flex-col overflow-hidden">
                              <div
                                role="group"
                                aria-label="Output view"
                                className="flex items-center gap-1 border-b border-border px-3 py-1.5 bg-muted/20"
                              >
                                <Button
                                  variant="ghost"
                                  aria-pressed={activeTab === 'terminal'}
                                  onClick={() => setActiveTab('terminal')}
                                  className={`h-auto flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium transition-colors ${
                                    activeTab === 'terminal'
                                      ? 'bg-muted text-foreground'
                                      : 'text-muted-foreground hover:text-foreground'
                                  }`}
                                >
                                  <Terminal size={12} />
                                  Terminal
                                </Button>
                                <Button
                                  variant="ghost"
                                  aria-pressed={activeTab === 'logs'}
                                  onClick={() => setActiveTab('logs')}
                                  className={`h-auto flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium transition-colors ${
                                    activeTab === 'logs'
                                      ? 'bg-muted text-foreground'
                                      : 'text-muted-foreground hover:text-foreground'
                                  }`}
                                >
                                  <FileText size={12} />
                                  Log
                                  {structuredLogs.length > 0 && (
                                    <span className="ml-1 type-small bg-primary/20 text-primary rounded px-1">
                                      {structuredLogs.length}
                                    </span>
                                  )}
                                </Button>
                              </div>
                              <Expander
                                open={showTerminal}
                                onOpenChange={setShowTerminal}
                                title={showTerminal ? 'Hide output' : 'Show output'}
                                className="border-b-0 px-3"
                              >
                                {showTerminal && (
                                  <div className="-mx-3 flex-1 overflow-hidden">
                                    {/* `pkcs11Log` is part of this condition because an HSM
                            keygen records PKCS#11 calls without producing a
                            structuredLogs row — gating on structuredLogs alone
                            hid the PKCS#11 trace at exactly the moment it was
                            most useful (right after generating a token key,
                            before running any CLI command). The LMS panel is the
                            one tool whose results are plain log lines only, so for
                            that category plain logs also count, except the engine's
                            own READY line, which every tool gets and which would
                            otherwise remove the starter commands everywhere. */}
                                    {(activeTab === 'terminal' || smallViewport) &&
                                    !hasLmsOutput &&
                                    structuredLogs.length === 0 &&
                                    pkcs11Log.length === 0 ? (
                                      <div className="flex flex-col items-start justify-center h-full p-6 gap-4">
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                          <Terminal size={16} />
                                          <span className="text-sm font-medium">
                                            OpenSSL Studio — ready
                                          </span>
                                        </div>
                                        <p className="text-xs text-muted-foreground max-w-sm">
                                          Choose a category to generate a command, or edit and run
                                          the digest exercise above.
                                        </p>
                                        <div className="flex flex-col gap-2 w-full max-w-sm">
                                          {[
                                            {
                                              cmd: 'openssl version',
                                              label: 'Check OpenSSL version',
                                            },
                                            {
                                              cmd: 'openssl genpkey -algorithm ml-dsa-65 -out ml_dsa.key',
                                              label: 'Generate ML-DSA-65 key',
                                            },
                                            {
                                              cmd: 'openssl genpkey -algorithm ed25519 -out ed25519.key',
                                              label: 'Generate Ed25519 key',
                                            },
                                          ].map(({ cmd, label }) => (
                                            <div
                                              key={cmd}
                                              className="flex flex-col items-start rounded-lg border border-border bg-muted/20 px-3 py-2 text-left relative group"
                                            >
                                              <span className="text-xs font-mono text-primary pr-8">
                                                {cmd}
                                              </span>
                                              <span className="type-small text-muted-foreground mt-0.5">
                                                {label}
                                              </span>
                                              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                                <CopyButton text={cmd} />
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    ) : activeTab === 'terminal' || smallViewport ? (
                                      <TerminalOutput />
                                    ) : (
                                      <LogsTab />
                                    )}
                                  </div>
                                )}
                              </Expander>
                            </div>
                          </div>
                        </FramePanel>
                      </div>
                    }
                    end={
                      <FramePanel label="Side panel">
                        <GlossaryRail
                          variant="panel"
                          extraSections={
                            smallViewport ? (
                              <RoleButton aria-haspopup="dialog" onClick={() => setFilesOpen(true)}>
                                Files
                              </RoleButton>
                            ) : (
                              <Expander title="Files">
                                <WorkbenchFileManager executeCommand={executeCommand} />
                              </Expander>
                            )
                          }
                        />
                        <Link
                          to="/playground/tls-simulator"
                          className="inline-flex items-center gap-1 type-small text-primary-legible underline"
                        >
                          Test a certificate in the TLS Simulator{' '}
                          <ArrowRight size={12} aria-hidden="true" />
                        </Link>
                      </FramePanel>
                    }
                  />
                </BlockFrame>
                {smallViewport && (
                  <>
                    <MobileSheet open={filesOpen} onClose={() => setFilesOpen(false)} title="Files">
                      <WorkbenchFileManager
                        executeCommand={executeCommand}
                        onOpenFile={() => setFilesOpen(false)}
                      />
                    </MobileSheet>
                    <MobileSheet
                      open={activeTab === 'logs'}
                      onClose={() => setActiveTab('terminal')}
                      title="Operation log"
                    >
                      <LogsTab />
                    </MobileSheet>
                  </>
                )}
              </div>
            )}
          </div>
          {!embedded && (
            <aside
              aria-label="Tool guidance and limits"
              className="min-w-0 lg:pl-6 lg:sticky lg:top-20 self-start"
            >
              <LearningFrame
                layout="stack"
                shows={getPlaygroundCapabilityChecklist('openssl-studio').whatCheckEstablishes}
                limits={getPlaygroundCapabilityChecklist('openssl-studio').sandboxLimitation}
                withYourTools={
                  getPlaygroundCapabilityChecklist('openssl-studio').productionToolRequirements[1]
                }
              />
            </aside>
          )}
        </div>
        {!embedded && (
          <div className="mt-6">
            <NextAction
              hubStep={{ label: 'Continue Crypto Dev APIs', href: '/learn/crypto-dev-apis' }}
              ownToolsStep={
                getPlaygroundCapabilityChecklist('openssl-studio').productionToolRequirements[2]
              }
            />
          </div>
        )}
      </div>
    </GlossaryProvider>
  )
}
