// SPDX-License-Identifier: AGPL-3.0-only
import { ChartBlockBoundary } from '@/components/grammar/ChartBlockBoundary'
import { useState, useMemo, useEffect, type ReactNode } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { ExternalLink } from 'lucide-react'
import { FAQ_DATA, personaLeadItems, type FAQCategory, type FAQItem } from './faqData'
import { PERSONAS } from '@/data/learningPersonas'
import { logFaqSearch, logFaqExpand } from '@/utils/analytics'
import { usePersonaStore } from '@/store/usePersonaStore'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { AskAssistantButton } from '@/components/ui/AskAssistantButton'
import { cn } from '@/lib/utils'
import { useUrlBackedText } from '@/hooks/useUrlBackedText'
import { matchesAllWords } from '@/utils/searchMatch'
import { UnresolvedEstimatesNotice } from '@/components/common/UnresolvedEstimatesNotice'
import {
  AccordionGroup,
  Chip,
  FilterRow,
  NoticeLine,
  PageHeader,
  ReadingPage,
  RoleButton,
  slugify,
  useGrammarUrl,
  verbLabel,
} from '@/components/grammar'
import { PILOT_SITE_PAGES } from '@/data/pilotGrammarCopy'

/** Answers that quote a CRQC year or a qubit count; each carries the open-estimates notice. */
export const FAQ_ESTIMATE_QUESTIONS: readonly string[] = [
  'What is a CRQC and when might one exist?',
  "What is Mosca's Theorem?",
  'What is the difference between physical and logical qubits?',
  'How does PQC affect healthcare data?',
]

/** The question's address: the slug of its words (?q=<slug>, handoff 3.2). */
export const faqSlug = (item: FAQItem): string => slugify(item.question)

const ALL_ITEMS: FAQItem[] = FAQ_DATA.flatMap((category) => category.items)

/** The body of one answer: the answer, the open-estimates notice, its links, and Copy link. */
function FAQAnswer({ item, onCopyLink }: { item: FAQItem; onCopyLink: () => void }) {
  return (
    <div className="pl-1">
      <p className="type-body text-muted-foreground">{item.answer}</p>
      {FAQ_ESTIMATE_QUESTIONS.includes(item.question) && (
        <UnresolvedEstimatesNotice detail="faq" className="mt-3" />
      )}
      <Link
        to={item.deepLink}
        className="mt-2 inline-flex min-h-touch items-center gap-1 type-body font-semibold text-primary-legible hover:underline"
      >
        {item.deepLinkLabel ?? 'Learn more'}
      </Link>
      {item.sources && (
        <ul className="mt-2 space-y-1 type-body">
          {item.sources.map((source) => (
            <li key={source.href}>
              <a
                href={source.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-touch items-center gap-1 text-primary-legible underline"
              >
                {source.label}
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <RoleButton emphasis="quiet" onClick={onCopyLink}>
          {verbLabel('copyLink')}
        </RoleButton>
        <AskAssistantButton variant="text" question={item.question} />
      </div>
    </div>
  )
}

/** A persona-matching question rises to the top of its category and says so; nothing is hidden. */
const questionTitle = (item: FAQItem, recommended: boolean): ReactNode =>
  recommended ? (
    <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
      <span className="min-w-0">{item.question}</span>
      <Chip family="category" word="For you" />
    </span>
  ) : (
    item.question
  )

/** Build FAQPage JSON-LD from the FAQ data for structured data injection */
function buildFAQPageSchema(data: FAQCategory[]) {
  const questions = data.flatMap((cat) =>
    cat.items.map((item) => ({
      '@type': 'Question' as const,
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer' as const,
        text: item.answer,
      },
    }))
  )

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions,
  }
}

function copyQuestionLink(slug: string) {
  const url = `${window.location.origin}/faq?q=${encodeURIComponent(slug)}`
  void navigator.clipboard?.writeText(url).catch(() => undefined)
}

export function FAQPage({ inDrawer = false }: { inDrawer?: boolean } = {}) {
  const [params, setParams] = useSearchParams()
  const phoneGutter = usePhoneGutter(inDrawer)
  const forYou = usePersonaForYou('/faq')
  const url = useGrammarUrl('category')
  // In the drawer the page is not an address: its choices stay in the drawer.
  const [drawer, setDrawer] = useState<{
    q: string | null
    category: string | null
    search: string
  }>({ q: null, category: null, search: '' })

  const questionParam = inDrawer ? drawer.q : url.question
  const category = inDrawer ? drawer.category : url.facet
  const openItem = questionParam
    ? ALL_ITEMS.find((item) => faqSlug(item) === questionParam)
    : undefined
  // ?q= used to hold the search text; text that is not a question's address still searches.
  const legacySearch = !inDrawer && questionParam && !openItem ? questionParam : ''

  // The old address held the search text in ?q=; move it to ?search= so the question can use ?q=.
  useEffect(() => {
    if (!legacySearch) return
    setParams(
      (prev) => {
        const updated = new URLSearchParams(prev)
        if (!updated.get('search')) updated.set('search', legacySearch)
        updated.delete('q')
        return updated
      },
      { replace: true }
    )
  }, [legacySearch, setParams])

  // Raised by Clear filters (below) to move focus to the search box.
  const [searchFocus, setSearchFocus] = useState(0)
  const routeSearch = useUrlBackedText(
    inDrawer ? '' : (params.get('search') ?? legacySearch),
    (next) => {
      setParams(
        (prev) => {
          const updated = new URLSearchParams(prev)
          if (next) updated.set('search', next)
          else updated.delete('search')
          updated.delete('q')
          return updated
        },
        { replace: true }
      )
    }
  )
  const search = inDrawer ? drawer.search : routeSearch.text
  const setSearch = inDrawer
    ? (next: string) => setDrawer((d) => ({ ...d, search: next }))
    : routeSearch.update
  const setQuestion = (slug: string | null) => {
    if (inDrawer) setDrawer((d) => ({ ...d, q: slug }))
    else url.change({ kind: 'question', slug })
  }
  const setCategory = (value: string | null) => {
    if (inDrawer) setDrawer((d) => ({ ...d, category: value }))
    else url.setFacet(value)
  }

  const { selectedPersona } = usePersonaStore()
  // Hidden while searching: a lead block pinned above filtered results would
  // show three questions that do not match the query, which reads as a bug.
  const leadItems = useMemo(
    () => (search.trim() ? [] : personaLeadItems(selectedPersona)),
    [selectedPersona, search]
  )

  useEffect(() => {
    if (!search.trim()) return
    const t = window.setTimeout(() => logFaqSearch(search), 600)
    return () => window.clearTimeout(t)
  }, [search])

  const filteredData = useMemo(() => {
    const searched = !search.trim()
      ? FAQ_DATA
      : FAQ_DATA.map((cat) => ({
          ...cat,
          items: cat.items.filter((item) => matchesAllWords([item.question, item.answer], search)),
        })).filter((cat) => cat.items.length > 0)
    return category ? searched.filter((cat) => cat.id === category) : searched
  }, [search, category])

  const answerKey = inDrawer ? null : params.get('answer')
  const directAnswer = answerKey ? ALL_ITEMS.find((item) => item.id === answerKey) : undefined

  const totalQuestions = ALL_ITEMS.length
  const schema = useMemo(() => buildFAQPageSchema(FAQ_DATA), [])

  // A question reached by its address opens and takes focus, so a shared link lands on it.
  const openSlug = openItem ? faqSlug(openItem) : null
  useEffect(() => {
    if (!openSlug || inDrawer) return
    const button = document.querySelector<HTMLButtonElement>(
      '[data-faq-category] button[aria-expanded="true"]'
    )
    button?.scrollIntoView?.({ block: 'center' })
    button?.focus({ preventScroll: true })
  }, [openSlug, inDrawer])

  // The old single-answer address is an alias of ?q=.
  if (directAnswer) {
    return <Navigate to={`/faq?q=${faqSlug(directAnswer)}`} replace />
  }

  const onOpenChange = (item: FAQItem | undefined) => {
    if (item) logFaqExpand(item.question)
  }

  // Clear filters removes the empty list (and its button), so focus moves to the search box.
  const clearFilters = () => {
    setSearch('')
    setCategory(null)
    setSearchFocus((n) => n + 1)
  }
  const activeFilter = [
    search.trim() ? `Search: “${search.trim()}”` : null,
    category ? `Category: ${FAQ_DATA.find((c) => c.id === category)?.title}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <ReadingPage
      className={cn('gap-5', inDrawer ? 'px-4 py-8' : phoneGutter)}
      header={
        <PageHeader
          title="PQC Frequently Asked Questions"
          titleClassName={inDrawer ? 'type-section-title text-heading' : 'page-title'}
          headingLevel={inDrawer ? 2 : 1}
          decision={inDrawer ? undefined : PILOT_SITE_PAGES.faq.decision}
          takeaway={inDrawer ? undefined : PILOT_SITE_PAGES.faq.takeaway}
          summary={
            inDrawer
              ? `Answers about post-quantum cryptography — algorithms, NIST standards, migration timelines, compliance, ${Object.keys(PERSONAS).length} role learning paths, interactive labs, and governance tools.`
              : undefined
          }
          count={{ value: totalQuestions, unit: 'questions' }}
          forYou={inDrawer ? undefined : forYou}
        />
      }
      notice={
        <>
          <NoticeLine
            compact
            text="Have a question not listed here? Ask the PQC Assistant for real-time answers."
            action={{ label: 'Learn about the PQC Assistant', href: '/about' }}
          />
          {answerKey && (
            <div data-notice>
              <p role="status" className="type-body">
                This answer link could not be found. Browse or search the questions below.
              </p>
            </div>
          )}
        </>
      }
      body={
        <div className="flex flex-col gap-5">
          {/* JSON-LD structured data — always use full FAQ_DATA, not filtered */}
          <script type="application/ld+json">{JSON.stringify(schema)}</script>

          {/* B+ remediation 4.1 (2026-08-10): lead with this role's own three
          questions. Below this block the page is unchanged — the same twelve
          categories, in the same order, still floating persona-matched items
          within each. This is a reordering of what exists, not a second FAQ:
          every question here is resolved out of FAQ_DATA by exact match, and a
          test fails the build if one stops resolving. */}
          {leadItems.length > 0 && selectedPersona && (
            <section data-faq-lead>
              <ChartBlockBoundary
                title={`Start here as ${PERSONAS[selectedPersona].label}`}
                errorThing={`questions for ${PERSONAS[selectedPersona].label}`}
                reportUrl="https://github.com/pqctoday-org/pqctoday-hub/issues/new?template=bug_report.yml"
              >
                <AccordionGroup
                  title={`Start here as ${PERSONAS[selectedPersona].label}`}
                  description="The three questions this role asks first. Everything below is the full list."
                  aside={`${leadItems.length} questions shown`}
                  mountClosed={false}
                  items={leadItems.map((item) => ({
                    id: faqSlug(item),
                    title: questionTitle(item, true),
                    content: (
                      <FAQAnswer item={item} onCopyLink={() => copyQuestionLink(faqSlug(item))} />
                    ),
                  }))}
                />
              </ChartBlockBoundary>
            </section>
          )}

          {/* One row of topic chips with their counts, then the search (decision 108). */}
          <FilterRow
            facetKey="category"
            scroll
            facets={FAQ_DATA.map((cat) => ({
              slug: cat.id,
              label: cat.title,
              count: cat.items.length,
            }))}
            value={category}
            onFacetChange={setCategory}
            search={{
              value: search,
              onChange: setSearch,
              label: 'Search questions',
              focusToken: searchFocus,
            }}
          />

          {filteredData.length > 0 ? (
            filteredData.map((cat) => {
              // "Float, don't filter" (same pattern as /explore's tile sort): a persona-matching
              // Q&A rises to the top of its category and gets a chip, but nothing is hidden.
              const ordered = selectedPersona
                ? [...cat.items].sort(
                    (a, b) =>
                      Number(b.persona === selectedPersona) - Number(a.persona === selectedPersona)
                  )
                : cat.items
              const inThisCategory = openItem ? cat.items.includes(openItem) : false
              return (
                <section key={cat.id} id={cat.id} data-faq-category>
                  <AccordionGroup
                    title={cat.title}
                    aside={`${ordered.length} questions shown`}
                    mountClosed={false}
                    openId={inThisCategory ? openSlug : null}
                    onOpenChange={(id) => {
                      setQuestion(id)
                      onOpenChange(id ? ordered.find((item) => faqSlug(item) === id) : undefined)
                    }}
                    items={ordered.map((item) => ({
                      id: faqSlug(item),
                      title: questionTitle(item, item.persona === selectedPersona),
                      content: (
                        <FAQAnswer item={item} onCopyLink={() => copyQuestionLink(faqSlug(item))} />
                      ),
                    }))}
                  />
                </section>
              )
            })
          ) : (
            <AccordionGroup
              title="Questions"
              items={[]}
              status="empty"
              emptyThing="questions"
              activeFilter={activeFilter}
              onClearFilters={clearFilters}
            />
          )}
        </div>
      }
    />
  )
}
