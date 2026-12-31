// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The visible way from a Transition Guide row to what explains it: the Library record of the
 * successor's specification and the lesson that teaches it. Only links the catalog already holds.
 */
import { Link } from 'react-router'
import { getAlgoCtasWithFallback, librarySpecHref } from '@/data/algorithmCtaMap'
import { MANIFEST_BY_ID } from '@/components/PKILearning/manifest/registry'

const linkClass = 'font-semibold text-primary-legible underline underline-offset-2'

/** The distinct Library records and lessons of a row's leading successors, in row order. */
export function rowResources(names: readonly string[]) {
  const specs = new Set<string>()
  const lessons = new Map<string, string>()
  for (const name of names) {
    const ctas = getAlgoCtasWithFallback(name)
    if (ctas.specRef) specs.add(ctas.specRef)
    const module = MANIFEST_BY_ID[ctas.why.replace(/^\/learn\//, '')]
    if (module) lessons.set(ctas.why, module.title)
  }
  return {
    specs: [...specs].map((ref) => ({ label: ref, href: librarySpecHref(ref) })),
    lessons: [...lessons].map(([href, label]) => ({ label, href })),
  }
}

export function RowResourceLinks({ names }: { names: readonly string[] }) {
  const { specs, lessons } = rowResources(names)
  if (names.length === 0 || specs.length + lessons.length === 0) return null
  return (
    <span className="flex flex-col gap-0.5 type-small" data-testid="row-resources">
      {specs.length > 0 && (
        <span>
          Library:{' '}
          {specs.map((s, i) => (
            <span key={s.href}>
              {i > 0 && ', '}
              <Link to={s.href} className={linkClass}>
                {s.label}
              </Link>
            </span>
          ))}
        </span>
      )}
      {lessons.length > 0 && (
        <span>
          Learn:{' '}
          {lessons.map((l, i) => (
            <span key={l.href}>
              {i > 0 && ', '}
              <Link to={l.href} className={linkClass}>
                {l.label}
              </Link>
            </span>
          ))}
        </span>
      )}
    </span>
  )
}
