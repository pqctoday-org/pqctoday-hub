// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Native web Visual Brief + optional zero-cookie YouTube companion video view.
 *
 * Replaces static/downloadable raster poster images with a theme-aware native web schematic
 * (Interference v4.0) paired with the lesson's five structured explainer parts in fixed order:
 * In simple terms, What this is about, Why it matters, The key takeaway, What's happening.
 * Includes reader-triggered Replay / Skip to end stepping on the vector diagram (static final
 * state by default and under prefers-reduced-motion, VG-70) while preserving `MODULE_VIDEOS`
 * zero-cookie YouTube playback and chapter navigation.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import { useInRouterContext, useLocation, useNavigate } from 'react-router'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { isNativeApp } from '@/embed/platform'
import { COI_VIDEO_DROP_KEY } from '@/utils/crossOriginIsolation'
import {
  ChoiceChips,
  ChoiceRows,
  EmptyState,
  ProvenanceLine,
  RoleButton,
  type ChoiceChipOption,
} from '@/components/grammar'
import {
  PQCTODAY_YOUTUBE_CHANNEL_URL,
  formatVideoTimestamp,
  getModuleVideo,
  youtubeEmbedUrl,
  youtubeWatchUrl,
} from '@/data/moduleVideos'
import { cn } from '@/lib/utils'
import { applyGlossaryToChildren } from '@/utils/parseGlossary'
import { usePersonaStore } from '../../../store/usePersonaStore'
import {
  INFOGRAPHIC_SAMPLE_ASSUMPTIONS,
  type PosterVariant,
  curiousSummaryText,
  hasNonTechInfographic,
  infographicAltText,
  readExplainer,
} from './curiousSummaryData'

const IN_SIMPLE_TERMS = 'In simple terms'

export type VisualViewMode = PosterVariant | 'video'

const mdComponents = {
  p: ({ children, ...props }: React.ComponentProps<'p'>) => (
    <p {...props}>{applyGlossaryToChildren(children)}</p>
  ),
  li: ({ children, ...props }: React.ComponentProps<'li'>) => (
    <li {...props}>{applyGlossaryToChildren(children)}</li>
  ),
}

function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-sm max-w-none text-muted-foreground prose-p:text-sm prose-p:leading-relaxed prose-strong:text-foreground prose-ul:text-sm prose-li:text-sm">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
        {children}
      </ReactMarkdown>
    </div>
  )
}

type SchematicArchetype = 'hybrid' | 'signature' | 'kem' | 'migration' | 'quantum'

function classifyModuleSchematic(moduleId: string): SchematicArchetype {
  const id = moduleId.toLowerCase()
  if (id.includes('hybrid') || id.includes('tls') || id.includes('ssh') || id.includes('vpn')) {
    return 'hybrid'
  }
  if (
    id.includes('dsa') ||
    id.includes('sign') ||
    id.includes('pki') ||
    id.includes('cert') ||
    id.includes('merkle')
  ) {
    return 'signature'
  }
  if (id.includes('kem') || id.includes('key') || id.includes('hsm') || id.includes('kms')) {
    return 'kem'
  }
  if (
    id.includes('quantum') ||
    id.includes('101') ||
    id.includes('qkd') ||
    id.includes('lattice') ||
    id.includes('threat')
  ) {
    return 'quantum'
  }
  return 'migration'
}

function extractEditorialLead(intro: string | undefined, takeaway: string | undefined): string {
  const raw = (takeaway || intro || '').replace(/\*\*/g, '').replace(/`/g, '').trim()
  if (!raw) return 'One clear cryptographic decision, step by step.'
  const firstSentence = raw.split(/(?<=[.!?])\s+/)[0] ?? raw
  return firstSentence.length <= 125 ? firstSentence : `${firstSentence.slice(0, 122).trimEnd()}…`
}

function NativeLessonSchematic({
  moduleId,
  alt,
  variant,
}: {
  moduleId: string
  alt: string
  variant: PosterVariant
}) {
  const archetype = classifyModuleSchematic(moduleId)
  // Step 3 = complete final state on initial render (zero autoplay motion).
  const [step, setStep] = useState<1 | 2 | 3>(3)

  useEffect(() => {
    if (step === 3) return
    const timer = window.setTimeout(() => {
      setStep((s) => (s === 1 ? 2 : 3))
    }, 550)
    return () => window.clearTimeout(timer)
  }, [step])

  const teal = 'hsl(var(--primary))'
  const violet = 'hsl(var(--secondary))'
  const ink = 'hsl(var(--foreground))'
  const mutedInk = 'hsl(var(--muted-foreground))'
  const cardFill = 'hsl(var(--card))'
  const border = 'hsl(var(--border))'
  const technical = variant === 'technical'

  return (
    <div className="flex flex-col gap-2.5" data-testid="native-visual-schematic">
      <div className="rounded-[4px] bg-muted/65 p-4 sm:p-6">
        <svg
          role="img"
          aria-label={alt}
          viewBox="0 0 472 210"
          className="h-auto w-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {archetype === 'hybrid' && (
            <>
              <text
                x="86"
                y="34"
                textAnchor="middle"
                fill={ink}
                fontSize="13"
                fontFamily="monospace"
              >
                {technical ? 'X25519 / ECDHE' : 'Classical'}
              </text>
              <text
                x="334"
                y="34"
                textAnchor="middle"
                fill={ink}
                fontSize="13"
                fontFamily="monospace"
              >
                {technical ? 'ML-KEM-768 (FIPS 203)' : 'Post-quantum'}
              </text>
              <path
                d="M 86 48 V 96 H 210"
                stroke={teal}
                strokeWidth="2"
                opacity={step >= 1 ? 1 : 0.25}
              />
              <path
                d="M 334 48 V 96 H 210"
                stroke={violet}
                strokeWidth="2"
                opacity={step >= 1 ? 1 : 0.25}
              />
              <line
                x1="210"
                y1="96"
                x2="210"
                y2="116"
                stroke={violet}
                strokeWidth="2"
                opacity={step >= 2 ? 1 : 0.2}
              />
              <rect
                x="148"
                y="116"
                width="124"
                height="28"
                rx="4"
                fill={cardFill}
                stroke={border}
                opacity={step >= 2 ? 1 : 0.35}
              />
              <text
                x="210"
                y="134"
                textAnchor="middle"
                fill={ink}
                fontSize="13"
                fontWeight="700"
                opacity={step >= 2 ? 1 : 0.35}
              >
                {technical ? 'KDF Combiner' : 'Combine'}
              </text>
              <path
                d="M 210 144 V 176 M 204 170 L 210 177 L 216 170"
                stroke={teal}
                strokeWidth="2"
                opacity={step >= 3 ? 1 : 0.2}
              />
              <text
                x="210"
                y="196"
                textAnchor="middle"
                fill={ink}
                fontSize="13"
                fontFamily="monospace"
                opacity={step >= 3 ? 1 : 0.25}
              >
                {technical ? 'Derived shared secret (256-bit)' : 'Shared secret'}
              </text>
            </>
          )}

          {archetype === 'signature' && (
            <>
              <rect x="24" y="64" width="104" height="58" rx="4" fill={cardFill} stroke={border} />
              <text x="76" y="88" textAnchor="middle" fill={ink} fontSize="12" fontWeight="700">
                {technical ? 'ML-DSA / SLH-DSA' : 'Private key'}
              </text>
              <text
                x="76"
                y="106"
                textAnchor="middle"
                fill={mutedInk}
                fontSize="11"
                fontFamily="monospace"
              >
                {technical ? 'FIPS 204 / 205' : 'Signs message'}
              </text>
              <path
                d="M 128 93 H 184 M 178 88 L 185 93 L 178 98"
                stroke={violet}
                strokeWidth="2"
                opacity={step >= 1 ? 1 : 0.25}
              />
              <rect
                x="186"
                y="64"
                width="108"
                height="58"
                rx="4"
                fill={cardFill}
                stroke={violet}
                opacity={step >= 2 ? 1 : 0.3}
              />
              <text x="240" y="88" textAnchor="middle" fill={ink} fontSize="12" fontWeight="700">
                {technical ? 'Signature + Cert' : 'Signed proof'}
              </text>
              <text
                x="240"
                y="106"
                textAnchor="middle"
                fill={mutedInk}
                fontSize="11"
                fontFamily="monospace"
              >
                {technical ? 'Public key verify' : 'Tamper-evident'}
              </text>
              <path
                d="M 294 93 H 344 M 338 88 L 345 93 L 338 98"
                stroke={teal}
                strokeWidth="2"
                opacity={step >= 3 ? 1 : 0.2}
              />
              <circle
                cx="372"
                cy="93"
                r="20"
                fill={cardFill}
                stroke={teal}
                strokeWidth="2"
                opacity={step >= 3 ? 1 : 0.25}
              />
              <polyline
                points="364,93 370,99 381,87"
                stroke={teal}
                strokeWidth="2"
                opacity={step >= 3 ? 1 : 0.25}
              />
              <text
                x="210"
                y="172"
                textAnchor="middle"
                fill={mutedInk}
                fontSize="12"
                fontFamily="monospace"
              >
                {technical
                  ? 'Authenticity & non-repudiation under quantum adversaries'
                  : 'Anyone with the public key can verify; nobody can forge'}
              </text>
            </>
          )}

          {archetype === 'kem' && (
            <>
              <rect x="26" y="56" width="110" height="62" rx="4" fill={cardFill} stroke={border} />
              <text x="81" y="82" textAnchor="middle" fill={ink} fontSize="12" fontWeight="700">
                {technical ? 'Recipient KeyGen' : 'Public encapsulation'}
              </text>
              <text
                x="81"
                y="100"
                textAnchor="middle"
                fill={teal}
                fontSize="11"
                fontFamily="monospace"
              >
                {technical ? 'ek (1,184 B)' : 'Can be shared'}
              </text>
              <path
                d="M 136 76 H 282 M 276 71 L 283 76 L 276 81"
                stroke={teal}
                strokeWidth="2"
                opacity={step >= 1 ? 1 : 0.25}
              />
              <rect x="284" y="56" width="110" height="62" rx="4" fill={cardFill} stroke={border} />
              <text x="339" y="82" textAnchor="middle" fill={ink} fontSize="12" fontWeight="700">
                {technical ? 'Encaps(ek)' : 'Sender'}
              </text>
              <text
                x="339"
                y="100"
                textAnchor="middle"
                fill={violet}
                fontSize="11"
                fontFamily="monospace"
              >
                {technical ? 'ct (1,088 B)' : 'Wraps secret'}
              </text>
              <path
                d="M 284 102 H 138 M 144 97 L 137 102 L 144 107"
                stroke={violet}
                strokeWidth="2"
                opacity={step >= 2 ? 1 : 0.25}
              />
              <text
                x="210"
                y="168"
                textAnchor="middle"
                fill={ink}
                fontSize="12.5"
                fontFamily="monospace"
                opacity={step >= 3 ? 1 : 0.25}
              >
                {technical
                  ? 'Decaps(dk, ct) → matching 32-byte shared secret K'
                  : 'Both sides derive the exact same secret key'}
              </text>
            </>
          )}

          {archetype === 'quantum' && (
            <>
              <text x="28" y="42" fill={mutedInk} fontSize="11" fontFamily="monospace">
                {technical ? 'ASYMMETRIC EXPOSURE (SHOR)' : 'TODAY’S PUBLIC-KEY CRYPTO'}
              </text>
              <line
                x1="28"
                y1="62"
                x2="236"
                y2="62"
                stroke={violet}
                strokeWidth="2"
                strokeDasharray="6 4"
                opacity={step >= 1 ? 1 : 0.25}
              />
              <text x="252" y="66" fill={violet} fontSize="12" fontFamily="monospace">
                {technical ? 'RSA / ECC → broken by CRQC' : 'RSA & ECC exposed'}
              </text>

              <text x="28" y="120" fill={mutedInk} fontSize="11" fontFamily="monospace">
                {technical
                  ? 'POST-QUANTUM REPLACEMENT (FIPS 203–205)'
                  : 'QUANTUM-RESISTANT STANDARDS'}
              </text>
              <path
                d="M 28 144 Q 58 126 88 144 T 148 144 T 208 144 L 236 144"
                stroke={teal}
                strokeWidth="2.2"
                opacity={step >= 2 ? 1 : 0.25}
              />
              <text
                x="252"
                y="148"
                fill={teal}
                fontSize="12"
                fontWeight="700"
                fontFamily="monospace"
                opacity={step >= 3 ? 1 : 0.25}
              >
                {technical ? 'ML-KEM · ML-DSA · SLH-DSA' : 'Lattice & hash protection'}
              </text>
            </>
          )}

          {archetype === 'migration' && (
            <>
              {[
                {
                  x: 24,
                  stepNum: 1,
                  title: technical ? '01 Inventory' : '01 Find',
                  sub: technical ? 'CBOM & endpoints' : 'Where keys live',
                  color: teal,
                },
                {
                  x: 156,
                  stepNum: 2,
                  title: technical ? '02 Prioritise' : '02 Rank',
                  sub: technical ? 'HNDL & deadlines' : 'Long-lived data first',
                  color: violet,
                },
                {
                  x: 288,
                  stepNum: 3,
                  title: technical ? '03 Transition' : '03 Upgrade',
                  sub: technical ? 'Agile hybrid rollout' : 'Test & verify',
                  color: teal,
                },
              ].map((node, idx) => (
                <g key={node.title} opacity={step >= node.stepNum ? 1 : 0.25}>
                  <rect
                    x={node.x}
                    y="68"
                    width="108"
                    height="68"
                    rx="4"
                    fill={cardFill}
                    stroke={node.color}
                    strokeWidth="1.6"
                  />
                  <text x={node.x + 12} y="94" fill={ink} fontSize="13" fontWeight="700">
                    {node.title}
                  </text>
                  <text
                    x={node.x + 12}
                    y="116"
                    fill={mutedInk}
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    {node.sub}
                  </text>
                  {idx < 2 && (
                    <path
                      d={`M ${node.x + 110} 102 H ${node.x + 130} M ${node.x + 125} 97 L ${node.x + 131} 102 L ${node.x + 125} 107`}
                      stroke={node.color}
                      strokeWidth="1.8"
                    />
                  )}
                </g>
              ))}
            </>
          )}
        </svg>
      </div>

      {/* Reader-triggered instructional controls (static until clicked) */}
      <div className="flex items-center justify-between px-0.5">
        <RoleButton
          emphasis="quiet"
          dense
          onClick={() => {
            if (
              typeof window !== 'undefined' &&
              window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
            ) {
              setStep(3)
              return
            }
            setStep(1)
          }}
        >
          <span aria-hidden="true">▷</span>
          <span>Replay</span>
        </RoleButton>
        <RoleButton emphasis="quiet" dense onClick={() => setStep(3)} disabled={step === 3}>
          Skip to end
        </RoleButton>
      </div>
    </div>
  )
}

export interface ModuleVisualTabProps {
  moduleId: string
  /** Optional interactive diagram rendered below the visual brief and simple-terms explainer. */
  diagram?: ReactNode
  /** Optional callback from ModuleShell to jump straight to the module's Workshop tab. */
  onOpenWorkshop?: () => void
  /** Injectable full-page navigation for dropping COEP before YouTube playback (for tests). */
  navigateTo?: (url: string) => void
}

const defaultFullPageNavigate = (url: string) => window.location.assign(url)

interface InternalVisualTabProps extends ModuleVisualTabProps {
  urlRequestsVideo: boolean
  onClearVideoUrlParam?: () => void
}

function ModuleVisualTabRouterBridge(props: ModuleVisualTabProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const urlRequestsVideo = useMemo(() => {
    const params = new URLSearchParams(location.search)
    return params.get('view') === 'video'
  }, [location.search])

  const clearVideoParam = () => {
    const params = new URLSearchParams(location.search)
    if (!params.has('view')) return
    params.delete('view')
    const nextSearch = params.toString()
    navigate({ search: nextSearch ? `?${nextSearch}` : '' }, { replace: true })
  }

  return (
    <ModuleVisualTabBody
      {...props}
      urlRequestsVideo={urlRequestsVideo}
      onClearVideoUrlParam={clearVideoParam}
    />
  )
}

function ModuleVisualTabBody({
  moduleId,
  diagram,
  onOpenWorkshop,
  navigateTo = defaultFullPageNavigate,
  urlRequestsVideo,
  onClearVideoUrlParam,
}: InternalVisualTabProps) {
  const experienceLevel = usePersonaStore((s) => s.experienceLevel)
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const curious = experienceLevel === 'curious' || selectedPersona === 'curious'
  const defaultVariant: PosterVariant = 'plain-language'
  const hasDualPoster = hasNonTechInfographic(moduleId)
  const defaultPosterVariant: PosterVariant = hasDualPoster ? defaultVariant : 'technical'
  const video = getModuleVideo(moduleId)

  const [override, setOverride] = useState<{ moduleId: string; view: VisualViewMode } | null>(null)
  const [videoPlayback, setVideoPlayback] = useState<{
    moduleId: string
    playing: boolean
    chapterIndex: number
    nonce: number
  } | null>(null)

  const activeView: VisualViewMode = (() => {
    if (override && override.moduleId === moduleId) {
      if (override.view === 'video' && !video) return defaultPosterVariant
      if (override.view === 'plain-language' && !hasDualPoster) return 'technical'
      return override.view
    }
    if (urlRequestsVideo && video) return 'video'
    return defaultPosterVariant
  })()

  const activePosterVariant: PosterVariant =
    activeView === 'video' ? defaultPosterVariant : activeView
  const showingVideo = activeView === 'video' && Boolean(video)

  useEffect(() => {
    if (!showingVideo || typeof window === 'undefined' || isNativeApp()) return
    const dropKey = `${COI_VIDEO_DROP_KEY}:${moduleId}`
    if (window.crossOriginIsolated === true) {
      try {
        if (sessionStorage.getItem(dropKey)) return
        sessionStorage.setItem(dropKey, '1')
      } catch {
        return
      }
      navigateTo(`/learn/${encodeURIComponent(moduleId)}?tab=visual&view=video`)
      return
    }
    try {
      sessionStorage.removeItem(dropKey)
    } catch {
      // storage blocked: ignore
    }
  }, [showingVideo, moduleId, navigateTo])

  const viewOptions: ChoiceChipOption[] = useMemo(
    () => [
      ...(hasDualPoster ? [{ value: 'plain-language', label: 'Plain-Language' }] : []),
      { value: 'technical', label: 'Technical' },
      ...(video
        ? [
            {
              value: 'video',
              label: 'Video',
              icon: <Play className="size-3.5 fill-current" />,
              suffix:
                video.durationSeconds !== undefined
                  ? `(${formatVideoTimestamp(video.durationSeconds)})`
                  : undefined,
              testId: 'visual-video-option',
            },
          ]
        : []),
    ],
    [hasDualPoster, video]
  )
  const showViewSwitcher = viewOptions.length > 1

  const handleViewChange = (next: string) => {
    const view = next as VisualViewMode
    setOverride({ moduleId, view })
    if (view !== 'video') {
      setVideoPlayback(null)
      if (urlRequestsVideo) onClearVideoUrlParam?.()
    }
  }

  const text = curiousSummaryText(moduleId, curious)
  if (!text) {
    return <EmptyState thing="visual summary" reason="not-recorded" />
  }
  const explainer = readExplainer(text)
  const alt = infographicAltText(moduleId)
  const sampleNote = INFOGRAPHIC_SAMPLE_ASSUMPTIONS[moduleId] // eslint-disable-line security/detect-object-injection
  const takeawayPart = explainer.parts.find((p) => p.key === 'takeaway')
  const editorialLead = extractEditorialLead(explainer.intro, takeawayPart?.body)

  const currentVideoState =
    videoPlayback && videoPlayback.moduleId === moduleId
      ? videoPlayback
      : { moduleId, playing: false, chapterIndex: 0, nonce: 0 }
  const chapters = video?.chapters ?? []
  const safeChapterIndex =
    chapters.length > 0 ? Math.min(currentVideoState.chapterIndex, chapters.length - 1) : 0
  const activeStartSeconds = chapters.at(safeChapterIndex)?.startSeconds ?? 0

  const startVideoPlayback = (chapterIndex = safeChapterIndex) => {
    setVideoPlayback((prev) => ({
      moduleId,
      playing: true,
      chapterIndex,
      nonce: (prev?.nonce ?? 0) + 1,
    }))
  }

  const switcher = showViewSwitcher ? (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <ChoiceChips
        label={video ? 'Visual view' : 'Visual depth'}
        testId="poster-variant-switch"
        options={viewOptions}
        value={activeView}
        onChange={handleViewChange}
      />
      {onOpenWorkshop && !showingVideo && (
        <RoleButton emphasis="primary" dense onClick={onOpenWorkshop}>
          Try in Workshop →
        </RoleButton>
      )}
    </div>
  ) : null

  const nativeBriefBody = (
    <div className="flex flex-col gap-6">
      {switcher}

      {/* Editorial italic focal takeaway */}
      <p className="type-editorial max-w-3xl text-foreground">{editorialLead}</p>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,5.5fr)_minmax(0,4.5fr)] lg:items-start">
        <figure className="m-0 flex flex-col gap-3">
          <NativeLessonSchematic
            key={`${moduleId}-${activePosterVariant}`}
            moduleId={moduleId}
            alt={alt}
            variant={activePosterVariant}
          />
          {sampleNote && (
            <figcaption
              data-testid="infographic-sample-assumptions"
              className="border-l-2 border-primary pl-3 text-left type-small text-muted-foreground"
            >
              <p className="font-semibold text-foreground">{sampleNote.title}</p>
              <p className="mt-0.5 leading-relaxed">{sampleNote.assumptions}</p>
            </figcaption>
          )}
        </figure>

        <div
          className="flex min-w-0 flex-col divide-y divide-border border-t border-border"
          data-testid="visual-explainer"
        >
          <section aria-labelledby={`${moduleId}-visual-simple`} className="py-3.5">
            <h5 id={`${moduleId}-visual-simple`} className="type-eyebrow mb-1">
              {IN_SIMPLE_TERMS}
            </h5>
            {explainer.intro && <Markdown>{explainer.intro}</Markdown>}
          </section>
          {explainer.parts.map((part) => (
            <section key={part.key} data-explainer-part={part.key} className="py-3.5">
              <h5 className="type-eyebrow mb-1">{part.label}</h5>
              <Markdown>{part.body}</Markdown>
            </section>
          ))}
          {explainer.extras.map((extra) => (
            <section key={extra.heading} data-explainer-part="extra" className="py-3.5">
              <h5 className="type-eyebrow mb-1">{extra.heading}</h5>
              <Markdown>{extra.body}</Markdown>
            </section>
          ))}
          <div className="pt-3">
            <ProvenanceLine reviewed draftedByAi dateless />
          </div>
        </div>
      </div>
    </div>
  )

  const videoBody = video ? (
    <div className="flex min-w-0 flex-col gap-4" data-testid="module-video-view">
      {switcher}
      <div
        className={cn(
          'grid grid-cols-1 gap-6 items-start',
          chapters.length > 0 && 'lg:grid-cols-12'
        )}
      >
        <div
          className={cn(
            'overflow-hidden rounded-[6px] bg-muted/40 p-2 sm:p-3',
            chapters.length > 0 && 'lg:col-span-7'
          )}
        >
          <div className="relative aspect-video w-full overflow-hidden rounded-[4px] border border-border bg-card">
            {currentVideoState.playing ? (
              <iframe
                key={`${video.youtubeId}-${currentVideoState.nonce}-${activeStartSeconds}`}
                data-testid="module-video-iframe"
                src={youtubeEmbedUrl(video.youtubeId, {
                  autoplay: true,
                  startSeconds: activeStartSeconds,
                })}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="h-full w-full border-0"
                {...({ credentialless: '' } as Record<string, string>)}
              />
            ) : (
              <div className="flex h-full w-full flex-col justify-between p-3 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="type-eyebrow text-primary-legible">
                    PQC Today · Video explainer
                  </span>
                  <span className="rounded-[4px] bg-muted px-2 py-0.5 font-mono type-small text-muted-foreground">
                    youtube-nocookie · loads on play
                  </span>
                </div>

                <div className="my-auto flex flex-col items-center px-2 text-center">
                  <RoleButton
                    emphasis="primary"
                    data-testid="module-video-play"
                    aria-label={`Play video: ${video.title}`}
                    onClick={() => startVideoPlayback(safeChapterIndex)}
                  >
                    <Play className="mr-1.5 size-4 fill-current" aria-hidden="true" />
                    Play video
                    {video.durationSeconds !== undefined
                      ? ` (${formatVideoTimestamp(video.durationSeconds)})`
                      : ''}
                  </RoleButton>
                  <p className="mt-3 type-block-title text-foreground">{video.title}</p>
                  {video.summary && (
                    <p className="mt-1 max-w-xl type-small text-muted-foreground">
                      {video.summary}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 font-mono type-small text-muted-foreground">
                  <span>
                    {formatVideoTimestamp(activeStartSeconds)}
                    {video.durationSeconds !== undefined
                      ? ` / ${formatVideoTimestamp(video.durationSeconds)}`
                      : ''}
                    {chapters.length > 0 ? ` · ${chapters.length} chapters` : ''}
                  </span>
                  <span>No third-party requests before Play</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={cn('flex min-w-0 flex-col gap-3', chapters.length > 0 && 'lg:col-span-5')}>
          {chapters.length > 0 && (
            <section aria-labelledby={`${moduleId}-video-chapters`} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h5 id={`${moduleId}-video-chapters`} className="type-eyebrow">
                  Jump to chapter
                </h5>
                <span className="type-small text-muted-foreground">{chapters.length} chapters</span>
              </div>
              <ChoiceRows
                label="Video chapters"
                value={String(safeChapterIndex)}
                onChange={(val) => startVideoPlayback(Number(val))}
                className="lg:max-h-[21rem] lg:overflow-y-auto lg:pr-1"
                options={chapters.map((chapter, index) => ({
                  value: String(index),
                  testId: `module-video-chapter-${index}`,
                  ariaLabel: `${formatVideoTimestamp(chapter.startSeconds)} ${chapter.title}`,
                  label: (
                    <span className="flex w-full min-w-0 items-center justify-between gap-2">
                      <span className="min-w-0">
                        <span className="mr-2 font-mono text-primary-legible">
                          {formatVideoTimestamp(chapter.startSeconds)}
                        </span>
                        <span className="font-normal">{chapter.title}</span>
                      </span>
                      {index === safeChapterIndex && currentVideoState.playing && (
                        <Play
                          className="size-3.5 shrink-0 fill-current text-primary-legible"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  ),
                }))}
              />
            </section>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={youtubeWatchUrl(video.youtubeId, activeStartSeconds)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${video.title} on YouTube`}
                className="inline-flex items-center gap-1 type-small font-semibold text-primary-legible underline underline-offset-2 max-md:min-h-touch"
              >
                Open on YouTube
                <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={PQCTODAY_YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 type-small text-muted-foreground hover:text-foreground underline underline-offset-2 max-md:min-h-touch"
              >
                PQC Today YouTube channel
                <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
            {onOpenWorkshop && (
              <RoleButton emphasis="primary" dense onClick={onOpenWorkshop}>
                Try in Workshop
              </RoleButton>
            )}
          </div>
        </div>
      </div>

      <ProvenanceLine reviewed draftedByAi dateless />
    </div>
  ) : null

  return (
    <div className="py-2">
      {showingVideo ? videoBody : nativeBriefBody}
      {diagram && <div className="mt-8 border-t border-border pt-6">{diagram}</div>}
    </div>
  )
}

export const ModuleVisualTab = (props: ModuleVisualTabProps) => {
  const inRouter = useInRouterContext()
  if (inRouter) {
    return <ModuleVisualTabRouterBridge {...props} />
  }
  return <ModuleVisualTabBody {...props} urlRequestsVideo={false} />
}
