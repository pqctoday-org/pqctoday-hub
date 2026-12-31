// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Visual tab: inline lesson infographic poster (Plain-Language first, Technical one click away,
 * click-to-zoom full view, zero download chrome), paired with the 1px-ruled five-part explainer and
 * an optional zero-cookie companion YouTube video view for lessons registered in `MODULE_VIDEOS`.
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
  ImageLightbox,
  ProvenanceLine,
  RoleButton,
  type ChoiceChipOption,
  verbLabel,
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
import { isCuriousReader } from '@/utils/curiousReader'
import { useLearnDepthStore } from '../../../store/useLearnDepthStore'
import { firstCheckQuestionForCategory } from '@/data/quizDataLoader'
import { resolveModuleQuizCategory } from '@/data/moduleQuizCategory'
import {
  INFOGRAPHIC_SAMPLE_ASSUMPTIONS,
  type PosterVariant,
  curiousSummaryText,
  hasNonTechInfographic,
  infographicAltText,
  infographicSrc,
  readExplainer,
} from './curiousSummaryData'

/** The first of the five parts: the label the whole explainer sits under. */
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

export interface ModuleVisualTabProps {
  moduleId: string
  /** Optional interactive diagram rendered below the poster and simple-terms explainer. */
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
  const persistedDepth = useLearnDepthStore((s) => s.override)
  const setPersistedDepth = useLearnDepthStore((s) => s.setOverride)
  const resetPersistedDepth = useLearnDepthStore((s) => s.resetOverride)
  const curious = isCuriousReader(selectedPersona, experienceLevel)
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
  const [open, setOpen] = useState(false)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const [quickCheckChoice, setQuickCheckChoice] = useState<{
    moduleId: string
    optionId: string
  } | null>(() => {
    try {
      const saved = sessionStorage.getItem(`pqc-visual-qc:${moduleId}`)
      return saved ? { moduleId, optionId: saved } : null
    } catch {
      return null
    }
  })

  const activeView: VisualViewMode = (() => {
    if (override && override.moduleId === moduleId) {
      if (override.view === 'video' && !video) return defaultPosterVariant
      if (override.view === 'plain-language' && !hasDualPoster) return 'technical'
      return override.view
    }
    if (urlRequestsVideo && video) return 'video'
    if (persistedDepth) {
      return persistedDepth === 'plain-language' && !hasDualPoster ? 'technical' : persistedDepth
    }
    return defaultPosterVariant
  })()

  const activePosterVariant: PosterVariant =
    activeView === 'video' ? defaultPosterVariant : activeView
  const quickCheck = useMemo(() => {
    if (moduleId === 'pqc-101' && activePosterVariant === 'plain-language') {
      return {
        id: 'pqc-101-plain-hndl',
        question:
          'Why does "Harvest Now, Decrypt Later" matter before a large quantum computer exists?',
        options: [
          {
            id: 'a',
            text: 'Encrypted traffic stolen today can be stored and unlocked later if the data still needs to stay secret.',
          },
          {
            id: 'b',
            text: 'Current quantum computers already decrypt all HTTPS traffic in real time.',
          },
          {
            id: 'c',
            text: 'Symmetric encryption like AES-256 is completely broken by quantum computers.',
          },
        ],
        correctAnswer: 'a',
        explanation:
          'Adversaries can record RSA/ECC-protected traffic today and decrypt it once a cryptographically relevant quantum computer arrives — so long-lived secrets need post-quantum protection well ahead of that date.',
      }
    }
    return firstCheckQuestionForCategory(resolveModuleQuizCategory(moduleId))
  }, [moduleId, activePosterVariant])
  const chosenOptionId = quickCheckChoice?.moduleId === moduleId ? quickCheckChoice.optionId : null
  const showingVideo = activeView === 'video' && Boolean(video)
  const opensOnYouTube = Boolean(video?.opensOnYouTube)

  useEffect(() => {
    if (!showingVideo || opensOnYouTube || typeof window === 'undefined' || isNativeApp()) return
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
  }, [showingVideo, opensOnYouTube, moduleId, navigateTo])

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
      setPersistedDepth(view)
      setVideoPlayback(null)
      if (urlRequestsVideo) onClearVideoUrlParam?.()
    }
  }

  const src = infographicSrc(moduleId, activePosterVariant)
  const text = curiousSummaryText(moduleId, curious)
  if (!text) {
    return <EmptyState thing="visual summary" reason="not-recorded" />
  }
  const explainer = readExplainer(text)
  const alt = infographicAltText(moduleId, activePosterVariant)
  const sampleNote = INFOGRAPHIC_SAMPLE_ASSUMPTIONS[moduleId] // eslint-disable-line security/detect-object-injection
  const figureShown = failedSrc !== src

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
      playing: !opensOnYouTube,
      chapterIndex,
      nonce: (prev?.nonce ?? 0) + 1,
    }))
  }

  const switcher = showViewSwitcher ? (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <ChoiceChips
        label={video ? 'Visual view' : 'Poster style'}
        testId="poster-variant-switch"
        options={viewOptions}
        value={activeView}
        onChange={handleViewChange}
      />
      {persistedDepth !== null && !showingVideo && (
        <RoleButton
          emphasis="quiet"
          dense
          onClick={() => {
            resetPersistedDepth()
            setOverride(null)
          }}
        >
          Reset to default
        </RoleButton>
      )}
      {!showingVideo && figureShown && (
        <div className="flex items-center gap-2">
          <RoleButton
            emphasis="quiet"
            dense
            onClick={() => setOpen(true)}
            aria-label="Open infographic full size"
          >
            {verbLabel('open')}
          </RoleButton>
          {onOpenWorkshop && (
            <RoleButton emphasis="primary" dense onClick={onOpenWorkshop}>
              Try in Workshop →
            </RoleButton>
          )}
        </div>
      )}
    </div>
  ) : null

  const posterBody = (
    <div className="@container flex flex-col gap-5">
      {switcher}

      <div
        className={
          figureShown
            ? 'grid grid-cols-1 gap-8 @[820px]:grid-cols-[minmax(0,6fr)_minmax(0,4fr)] @[820px]:items-start'
            : ''
        }
      >
        {figureShown && (
          <figure className="m-0 flex flex-col gap-2.5 rounded-[6px] border border-border bg-card p-2 sm:p-3">
            {/* Mouse shortcut to the Open action above; keyboard and assistive tech use that button. */}
            {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
            <img
              src={src}
              alt={alt}
              loading="lazy"
              onClick={() => setOpen(true)}
              onError={() => setFailedSrc(src)}
              className="mx-auto max-h-[52dvh] w-auto max-w-full cursor-zoom-in rounded-[4px] object-contain"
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
        )}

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
          {quickCheck && (
            <section
              aria-labelledby={`${moduleId}-visual-quick-check`}
              data-testid="visual-quick-check"
              className="py-3.5"
            >
              <h5
                id={`${moduleId}-visual-quick-check`}
                className="type-eyebrow mb-1.5 text-primary-legible"
              >
                Quick check
              </h5>
              <p className="type-small max-w-[68ch] font-semibold text-foreground">
                {quickCheck.question}
              </p>
              <div
                className="mt-2 flex flex-col gap-1.5"
                role="group"
                aria-label="Quick check choices"
              >
                {quickCheck.options.map((opt) => {
                  const picked = chosenOptionId === opt.id
                  const isRight = opt.id === quickCheck.correctAnswer
                  const showState = chosenOptionId !== null
                  return (
                    // eslint-disable-next-line no-restricted-syntax -- interactive retrieval-practice choice row
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={picked}
                      onClick={() => {
                        setQuickCheckChoice({ moduleId, optionId: opt.id })
                        try {
                          sessionStorage.setItem(`pqc-visual-qc:${moduleId}`, opt.id)
                        } catch {
                          // storage blocked
                        }
                      }}
                      className={cn(
                        'min-h-[2.25rem] max-md:min-h-touch w-full rounded-[4px] border px-2.5 py-1.5 text-left type-small transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                        showState && isRight
                          ? 'border-chip-ok-border bg-chip-ok-bg text-chip-ok-fg font-medium'
                          : showState && picked && !isRight
                            ? 'border-chip-critical-border bg-chip-critical-bg text-chip-critical-fg'
                            : 'border-border bg-card text-foreground hover:bg-muted/60'
                      )}
                    >
                      {showState && isRight ? '✓ ' : showState && picked ? '✕ ' : ''}
                      {opt.text}
                    </button>
                  )
                })}
              </div>
              {chosenOptionId !== null && (
                <p
                  className="mt-2 max-w-[68ch] border-l-2 border-primary pl-2.5 type-small text-muted-foreground"
                  role="status"
                >
                  {quickCheck.explanation}
                </p>
              )}
            </section>
          )}
          <div className="pt-3">
            <ProvenanceLine reviewed draftedByAi dateless />
          </div>
        </div>
      </div>
    </div>
  )

  const videoBody = video ? (
    <div className="@container flex flex-col gap-5" data-testid="module-video-view">
      {switcher}

      <div
        className={cn(
          'grid grid-cols-1 gap-6',
          chapters.length > 0 && '@[820px]:grid-cols-12 @[820px]:items-start'
        )}
      >
        <div className={cn('min-w-0', chapters.length > 0 && '@[820px]:col-span-7')}>
          <div className="overflow-hidden rounded-[6px] border border-border bg-card">
            {currentVideoState.playing ? (
              <div className="relative aspect-video w-full bg-background">
                <iframe
                  key={`${video.youtubeId}-${activeStartSeconds}-${currentVideoState.nonce}`}
                  data-testid="module-video-iframe"
                  src={youtubeEmbedUrl(video.youtubeId, {
                    startSeconds: activeStartSeconds,
                    autoplay: true,
                  })}
                  title={video.title}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="flex flex-col gap-3 p-3 sm:p-4" data-testid="module-video-facade">
                <div className="relative aspect-video w-full overflow-hidden rounded-[4px] border border-border bg-muted/40">
                  {figureShown && (
                    <img
                      src={src}
                      alt=""
                      aria-hidden="true"
                      className="h-full w-full object-cover opacity-35"
                    />
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/70 p-4 text-center">
                    {opensOnYouTube ? (
                      <a
                        href={youtubeWatchUrl(video.youtubeId, activeStartSeconds)}
                        data-testid="module-video-watch"
                        aria-label={`Watch ${video.title} on YouTube (opens in a new tab)`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-touch items-center gap-2 rounded-[6px] bg-primary px-4 font-semibold text-primary-foreground"
                      >
                        <Play className="size-4 fill-current" aria-hidden="true" />
                        Watch on YouTube
                        <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <RoleButton
                        emphasis="primary"
                        data-testid="module-video-play"
                        onClick={() => startVideoPlayback(safeChapterIndex)}
                        aria-label={`Play ${video.title}`}
                      >
                        <Play className="size-4 fill-current" aria-hidden="true" />
                        Play video
                      </RoleButton>
                    )}
                    <p className="type-small max-w-md text-foreground">{video.title}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 font-mono type-small text-muted-foreground">
                  <span>
                    {formatVideoTimestamp(activeStartSeconds)}
                    {video.durationSeconds !== undefined
                      ? ` / ${formatVideoTimestamp(video.durationSeconds)}`
                      : ''}
                    {chapters.length > 0 ? ` · ${chapters.length} chapters` : ''}
                  </span>
                  <span>
                    {opensOnYouTube ? 'Opens in a new tab' : 'No third-party requests before Play'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div
          className={cn(
            'flex min-w-0 flex-col gap-3',
            chapters.length > 0 && '@[820px]:col-span-5'
          )}
        >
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
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={youtubeWatchUrl(video.youtubeId, activeStartSeconds)}
                aria-label={`Open ${video.title} on YouTube`}
                target="_blank"
                rel="noopener noreferrer"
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
      {showingVideo ? videoBody : posterBody}
      {diagram && <div className="mt-8 border-t border-border pt-6">{diagram}</div>}
      {!showingVideo && figureShown && (
        <ImageLightbox
          open={open}
          onClose={() => setOpen(false)}
          src={src}
          alt={alt}
          label="Infographic full view"
        />
      )}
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
