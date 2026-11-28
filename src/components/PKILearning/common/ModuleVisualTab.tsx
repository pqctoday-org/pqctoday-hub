// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Visual tab (UX grammar v2.1, section 6.2): block 6, one figure per idea. The figure carries
 * the same explainer parts in the same order: In simple terms, What this is about, Why it matters,
 * The key takeaway, What's happening. A part the lesson's summary does not have is left out, never
 * shown empty. Clicking the figure opens the picture dialog: focus stays inside it, Escape closes
 * it, the picture has its alt text, and focus returns to the control that opened it.
 */
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import FocusLock from 'react-focus-lock'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { X } from 'lucide-react'
import { CardGrid, EmptyState, ProvenanceLine, RoleButton, verbLabel } from '@/components/grammar'
import { useOverlayEscape } from '@/hooks/useOverlayEscape'
import { applyGlossaryToChildren } from '@/utils/parseGlossary'
import { usePersonaStore } from '../../../store/usePersonaStore'
import { MODULE_CATALOG } from '../moduleData'
import {
  INFOGRAPHIC_SAMPLE_ASSUMPTIONS,
  curiousSummaryText,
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

/** The picture dialog: the infographic at full size. Focus is trapped, Escape and the backdrop close it. */
function PictureDialog({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useOverlayEscape(true, onClose, { rootRef: ref })
  return createPortal(
    <FocusLock returnFocus className="contents">
      <div
        ref={ref}
        className="fixed inset-0 embed-backdrop z-dialog bg-card/95 backdrop-blur-sm flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Infographic full view"
      >
        {/* Invisible backdrop: clicking outside the picture closes the dialog. */}
        <RoleButton
          emphasis="quiet"
          className="absolute inset-0 h-full w-full rounded-none border-0 bg-transparent p-0 hover:bg-transparent cursor-default"
          onClick={onClose}
          aria-label="Close infographic"
          tabIndex={-1}
        />
        <img
          src={src}
          alt={alt}
          className="relative z-10 max-w-full max-h-[90vh] object-contain rounded-md select-none"
          style={{ touchAction: 'pinch-zoom' }}
        />
        <RoleButton
          emphasis="quiet"
          className="absolute top-4 right-4 z-10"
          onClick={onClose}
          aria-label="Close infographic"
        >
          <X size={24} aria-hidden="true" />
        </RoleButton>
      </div>
    </FocusLock>,
    document.body
  )
}

interface ModuleVisualTabProps {
  moduleId: string
}

export const ModuleVisualTab = ({ moduleId }: ModuleVisualTabProps) => {
  const experienceLevel = usePersonaStore((s) => s.experienceLevel)
  const selectedPersona = usePersonaStore((s) => s.selectedPersona)
  const curious = experienceLevel === 'curious' || selectedPersona === 'curious'
  const [open, setOpen] = useState(false)
  // A picture that does not load is left out: the explainer stays, the figure does not show broken.
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  const src = infographicSrc(moduleId)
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
      {open && figureShown && <PictureDialog src={src} alt={alt} onClose={() => setOpen(false)} />}
    </>
  )
}
