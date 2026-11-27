// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The grammar's consistency sheet (development only, /dev-gate/grammar): every story of the
 * shared parts (grammarStories.tsx), each variant that exists, on one page in the app's own theme.
 * Not product UI: the route exists only under `import.meta.env.DEV`.
 */
import { GRAMMAR_STORIES } from '@/components/grammar/grammarStories'

export default function GrammarGallery() {
  return (
    <div className="flex flex-col gap-8 pb-24">
      <h1 className="page-title">Grammar gallery</h1>
      <nav aria-label="Stories" className="flex flex-wrap gap-2">
        {GRAMMAR_STORIES.map((s) => (
          <a key={s.id} href={`#story-${s.id}`} className="type-small underline">
            {s.id}
          </a>
        ))}
      </nav>
      {GRAMMAR_STORIES.map((s) => (
        <section
          key={s.id}
          id={`story-${s.id}`}
          data-story={s.id}
          aria-label={s.id}
          className="flex flex-col gap-3 rounded-2xl border border-border p-4"
        >
          <p className="type-eyebrow">
            {s.id} · {s.covers.join(', ')}
          </p>
          {s.render()}
        </section>
      ))}
    </div>
  )
}
