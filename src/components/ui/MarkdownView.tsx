// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared markdown viewer.
 *
 * Renders Markdown with full GFM support (tables, strikethrough, task lists,
 * autolinks). All elements use semantic Tailwind tokens, so the same component
 * renders correctly in both light and dark mode and in print.
 *
 * Component map ported from pqctoday-admin's RequirementsDashboard so that the
 * Command Center artifact viewer matches the admin tool's polished render.
 *
 * Use this anywhere markdown needs to be displayed — never roll a hand-line
 * renderer; tables and lists will be mangled.
 */
import { useId, useMemo, type HTMLAttributes } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'
import { MermaidDiagram } from '@/components/Simulation/MermaidDiagram'

function CodeRenderer(props: HTMLAttributes<HTMLElement> & { inline?: boolean }) {
  const { inline, className, children, ...rest } = props
  const id = useId()
  if (!inline && className === 'language-mermaid') {
    return <MermaidDiagram source={String(children).replace(/\n$/, '')} id={id} />
  }
  if (inline) {
    return (
      <code
        className="bg-muted px-1 py-0.5 rounded text-[0.85em] font-mono text-foreground"
        {...rest}
      >
        {children}
      </code>
    )
  }
  return (
    <code className={cn('font-mono text-xs text-foreground/90', className)} {...rest}>
      {children}
    </code>
  )
}

const MD_COMPONENTS: Components = {
  h1: ({ children }) => (
    <h1 className="text-xl font-bold mt-6 mb-3 first:mt-0 font-display text-heading">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-lg font-semibold mt-6 mb-2 pb-1 border-b border-border font-display text-heading">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-base font-semibold mt-5 mb-2 font-display text-heading">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="text-sm font-semibold mt-4 mb-1.5 uppercase tracking-wide font-display text-heading">
      {children}
    </h4>
  ),
  p: ({ children }) => (
    <p className="text-sm leading-relaxed text-foreground/90 mb-3">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-5 space-y-1 text-sm text-foreground/90 mb-3 marker:text-muted-foreground">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-5 space-y-1 text-sm text-foreground/90 mb-3 marker:text-muted-foreground">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="text-sm leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  em: ({ children }) => <em className="italic text-foreground/90">{children}</em>,
  a: ({ href, children }) => {
    const external = !!href && /^https?:\/\//.test(href)
    return (
      <a
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        className="text-primary underline underline-offset-2 hover:text-primary/80"
      >
        {children}
      </a>
    )
  },
  table: ({ children }) => (
    <div className="overflow-x-auto my-4 rounded-md border border-border">
      <table className="w-full text-xs border-collapse">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted">{children}</thead>,
  tbody: ({ children }) => (
    <tbody className="divide-y divide-border [&>tr:nth-child(even)]:bg-muted/30">{children}</tbody>
  ),
  tr: ({ children }) => <tr>{children}</tr>,
  th: ({ children }) => (
    <th className="px-3 py-2 text-left font-semibold text-foreground whitespace-nowrap">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2 text-foreground/85 align-top leading-relaxed">{children}</td>
  ),
  hr: () => <hr className="border-border my-6" />,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-primary pl-3 my-3 text-sm text-muted-foreground italic">
      {children}
    </blockquote>
  ),
  code: CodeRenderer,
  pre: ({ children }) => (
    <pre className="bg-muted/60 border border-border rounded-2xl p-3 my-3 text-xs font-mono overflow-x-auto">
      {children}
    </pre>
  ),
}

export interface MarkdownViewProps {
  content: string
  className?: string
  /**
   * Moves every heading of the document down this many levels (a `#` title becomes an H3 with 2),
   * for a document drawn inside a page that already has its own headings. Default 0.
   */
  headingOffset?: number
}

const HEADING_TAGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const
type HeadingTag = (typeof HEADING_TAGS)[number]

/** The look of each heading level, the same as the default map above (H5 and H6 only from a demoted H3 and H4). */
const HEADING_CLASS: Record<HeadingTag, string> = {
  h1: 'text-xl font-bold mt-6 mb-3 first:mt-0 font-display text-heading',
  h2: 'text-lg font-semibold mt-6 mb-2 pb-1 border-b border-border font-display text-heading',
  h3: 'text-base font-semibold mt-5 mb-2 font-display text-heading',
  h4: 'text-sm font-semibold mt-4 mb-1.5 uppercase tracking-wide font-display text-heading',
  h5: 'text-sm font-semibold mt-3 mb-1 font-display text-heading',
  h6: 'text-xs font-semibold mt-3 mb-1 font-display text-heading',
}

/** The component map with each heading demoted by `offset` levels (never past H6); it keeps its look. */
function demotedComponents(offset: number): Components {
  const map: Components = { ...MD_COMPONENTS }
  HEADING_TAGS.forEach((tag, i) => {
    const Tag = HEADING_TAGS[Math.min(i + offset, HEADING_TAGS.length - 1)]
    // eslint-disable-next-line security/detect-object-injection -- both names come from the fixed heading list
    const className = HEADING_CLASS[tag]
    map[tag] = ({ children }) => <Tag className={className}>{children}</Tag>
  })
  return map
}

export function MarkdownView({ content, className, headingOffset = 0 }: MarkdownViewProps) {
  const components = useMemo(
    () => (headingOffset > 0 ? demotedComponents(headingOffset) : MD_COMPONENTS),
    [headingOffset]
  )
  return (
    <div className={cn('max-w-none', className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
