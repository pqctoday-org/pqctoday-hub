// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Visual tab (UX grammar v2.1, section 6.2): block 6, one figure per idea. The figure carries
 * the same explainer parts in the same order: In simple terms, What this is about, Why it matters,
 * The key takeaway, What's happening. A part the lesson's summary does not have is left out, never
 * shown empty. Clicking the figure opens the picture dialog: focus stays inside it, Escape closes
 * it, the picture has its alt text, and focus returns to the control that opened it.
 */
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  CardGrid,
  ChoiceChips,
  EmptyState,
  ImageLightbox,
  ProvenanceLine,
  verbLabel,
} from '@/components/grammar'
import { applyGlossaryToChildren } from '@/utils/parseGlossary'
import { usePersonaStore } from '../../../store/usePersonaStore'
import { MODULE_CATALOG } from '../moduleData'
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

interface ModuleVisualTabProps {
  moduleId: string
}

const POSTER_VARIANT_OPTIONS = [
  { value: 'technical', label: 'Technical' },
  { value: 'plain-language', label: 'Plain-Language' },
]

export const ModuleVisualTab = ({ moduleId }: ModuleVisualTabProps) => {
  const experienceLevel = usePersonaStore((s) => s.experienceLevel)
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const curious = experienceLevel === 'curious' || selectedPersona === 'curious'
  const defaultPlainLanguage =
    curious || selectedPersona === 'executive' || selectedPersona === 'grc'
  const defaultVariant: PosterVariant = defaultPlainLanguage ? 'plain-language' : 'technical'
  const [override, setOverride] = useState<{ moduleId: string; variant: PosterVariant } | null>(
    null
  )
  const hasDualPoster = hasNonTechInfographic(moduleId)
  const activeVariant: PosterVariant = hasDualPoster
    ? override && override.moduleId === moduleId
      ? override.variant
      : defaultVariant
    : 'technical'
  const [open, setOpen] = useState(false)
  // A picture that does not load is left out: the explainer stays, the figure does not show broken.
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  const src = infographicSrc(moduleId, activeVariant)
  const text = curiousSummaryText(moduleId, curious)
  if (!text) {
    return <EmptyState thing="visual summary" reason="not-recorded" />
  }
  const explainer = readExplainer(text)
  const alt = infographicAltText(moduleId)
  const sampleNote = INFOGRAPHIC_SAMPLE_ASSUMPTIONS[moduleId] // eslint-disable-line security/detect-object-injection
  const figureShown = failedSrc !== src
  const title = MODULE_CATALOG[moduleId]?.title ?? moduleId // eslint-disable-line security/detect-object-injection

  const body = (
    <div
      className={
        figureShown ? 'grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,4fr)]' : ''
      }
    >
      {figureShown && (
        <figure className="m-0 self-start rounded-lg border border-border bg-muted/30 p-2 sm:p-3">
          {hasDualPoster && (
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <ChoiceChips
                label="Poster style"
                testId="poster-variant-switch"
                options={POSTER_VARIANT_OPTIONS}
                value={activeVariant}
                onChange={(value) => setOverride({ moduleId, variant: value as PosterVariant })}
              />
            </div>
          )}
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

  return (
    <>
      <CardGrid
        title="Visual"
        hideTitle
        columns={1}
        cards={[
          {
            id: moduleId,
            title,
            body,
            action: {
              label: verbLabel('open'),
              ariaLabel: 'Open infographic full size',
              onClick: () => setOpen(true),
            },
          },
        ]}
      />
      {figureShown && (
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
