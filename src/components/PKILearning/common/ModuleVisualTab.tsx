// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Visual tab: one figure per idea, plus an optional companion video view for lessons
 * registered in `MODULE_VIDEOS`. The figure carries the same explainer parts in the same
 * order: In simple terms, What this is about, Why it matters, The key takeaway, What's happening.
 * A part the lesson's summary does not have is left out, never shown empty. Clicking the figure
 * opens the picture dialog: focus stays inside it, Escape closes it, the picture has its alt text,
 * and focus returns to the control that opened it.
 *
 * When a lesson has an entry in `MODULE_VIDEOS`, the view switcher adds a `Video` option that
 * renders a zero-cookie click-to-play facade before mounting `youtube-nocookie.com`, paired with
 * keyboard-accessible chapter jump controls and a direct Workshop handoff.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import { useInRouterContext, useLocation, useNavigate } from 'react-router'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { isNativeApp } from '@/embed/platform'
import { COI_VIDEO_DROP_KEY } from '@/utils/crossOriginIsolation'
import {
  CardGrid,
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

const markdownParts = {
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
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownParts}>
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

  // If the reader arrived via client-side SPA navigation from an isolated page
  // (e.g. /playground or /learn under COEP), do a one-time full load of the
  // video deep-link so the document drops COEP before mounting youtube-nocookie
  // across Safari, Firefox, and Chrome.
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

  const [open, setOpen] = useState(false)
  // A picture that does not load is left out: the explainer stays, the figure does not show broken.
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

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

  const src = infographicSrc(moduleId, activePosterVariant)
  const text = curiousSummaryText(moduleId, curious)
  if (!text) {
    return <EmptyState thing="visual summary" reason="not-recorded" />
  }
  const explainer = readExplainer(text)
  const alt = infographicAltText(moduleId)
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
      playing: true,
      chapterIndex,
      nonce: (prev?.nonce ?? 0) + 1,
    }))
  }

  const switcher = showViewSwitcher ? (
    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
      <ChoiceChips
        label={video ? 'Visual view' : 'Poster style'}
        testId="poster-variant-switch"
        options={viewOptions}
        value={activeView}
        onChange={handleViewChange}
      />
    </div>
  ) : null

  const posterBody = (
    <div
      className={
        figureShown ? 'grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,4fr)]' : ''
      }
    >
      {figureShown && (
        <figure className="m-0 self-start rounded-lg border border-border bg-muted/30 p-2 sm:p-3">
          {switcher}
          {/* A mouse shortcut to the Open action below: keyboard and assistive technology use that
              button, so the picture is not a second control. Its alt text is read as the figure. */}
          {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
          <img
            src={src}
            alt={alt}
            loading="lazy"
            onClick={() => setOpen(true)}
            onError={() => setFailedSrc(src)}
            className="h-auto w-full cursor-zoom-in rounded-md object-contain shadow-md"
          />
          {sampleNote && (
            <figcaption
              data-testid="infographic-sample-assumptions"
              className="mt-2.5 w-full rounded-md border border-primary/25 bg-card/80 p-2.5 text-left type-small text-muted-foreground"
            >
              <p className="font-semibold text-foreground">{sampleNote.title}</p>
              <p className="mt-0.5 leading-relaxed">{sampleNote.assumptions}</p>
            </figcaption>
          )}
        </figure>
      )}
      <div className="flex min-w-0 flex-col gap-4" data-testid="visual-explainer">
        <section aria-labelledby={`${moduleId}-visual-simple`}>
          <h5 id={`${moduleId}-visual-simple`} className="type-eyebrow">
            {IN_SIMPLE_TERMS}
          </h5>
          {explainer.intro && <Markdown>{explainer.intro}</Markdown>}
        </section>
        {explainer.parts.map((part) => (
          <section key={part.key} data-explainer-part={part.key}>
            <h5 className="type-eyebrow">{part.label}</h5>
            <Markdown>{part.body}</Markdown>
          </section>
        ))}
        {explainer.extras.map((extra) => (
          <section key={extra.heading} data-explainer-part="extra">
            <h5 className="type-eyebrow">{extra.heading}</h5>
            <Markdown>{extra.body}</Markdown>
          </section>
        ))}
        {/* The summary is reviewed text; the line says so in the grammar's words (owner decision 5). */}
        <ProvenanceLine reviewed draftedByAi dateless />
      </div>
    </div>
  )

  const videoBody = video ? (
    <div className="flex min-w-0 flex-col gap-4" data-testid="module-video-view">
      {switcher}
      <div
        className={cn(
          'grid grid-cols-1 gap-4 items-start',
          chapters.length > 0 && 'lg:grid-cols-12'
        )}
      >
        <div
          className={cn(
            'overflow-hidden rounded-lg border border-border bg-muted/30 p-2 sm:p-3',
            chapters.length > 0 && 'lg:col-span-7'
          )}
        >
          <div className="relative aspect-video w-full overflow-hidden rounded-md border border-border bg-card">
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
                  <span className="rounded border border-border bg-muted px-2 py-0.5 font-mono type-small text-muted-foreground">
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
            <a
              href={PQCTODAY_YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 type-small font-semibold text-primary-legible underline underline-offset-2 max-md:min-h-touch"
            >
              PQC Today YouTube channel
              <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
            </a>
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
    <>
      <CardGrid
        title="Visual"
        hideTitle
        columns={1}
        cards={[
          {
            id: moduleId,
            title: 'Visual overview',
            body: showingVideo ? videoBody : posterBody,
            action:
              showingVideo && video
                ? {
                    label: 'Open on YouTube',
                    ariaLabel: `Open ${video.title} on YouTube`,
                    href: youtubeWatchUrl(video.youtubeId, activeStartSeconds),
                    external: true,
                  }
                : {
                    label: verbLabel('open'),
                    ariaLabel: 'Open infographic full size',
                    onClick: () => setOpen(true),
                  },
          },
        ]}
      />
      {diagram && <div className="mt-6">{diagram}</div>}
      {!showingVideo && figureShown && (
        <ImageLightbox
          open={open}
          onClose={() => setOpen(false)}
          src={src}
          alt={alt}
          label="Infographic full view"
        />
      )}
    </>
  )
}

export const ModuleVisualTab = (props: ModuleVisualTabProps) => {
  const inRouter = useInRouterContext()
  if (inRouter) {
    return <ModuleVisualTabRouterBridge {...props} />
  }
  return <ModuleVisualTabBody {...props} urlRequestsVideo={false} />
}
