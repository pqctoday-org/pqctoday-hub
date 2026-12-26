// SPDX-License-Identifier: AGPL-3.0-only
import { normName } from '@/services/knowledge/knowledgeReader'
import type { KnowledgeCore, KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'
import type { KnowledgeTextEntry, KnowledgeTextFile } from '@/services/knowledge/knowledgeText'
import {
  decodeCodes,
  STRUCTURE,
  type Catalogue,
  type Passage,
  type Resource,
} from './engine/answerer'
import type { Model, Rec } from './engine/strict'

/**
 * Builds what the answer engine reads from the Hub's two knowledge files: the records, names and links the strict reader
 * runs on (`Model`), and the resources, passages, dimensions and curriculum the finders run on (`Catalogue`).
 * Pure: no fetch, no state. The engine itself is the unchanged TypeScript engine; this file is the only place that knows
 * the shape of the knowledge files.
 *
 * The knowledge text keeps the character codes of the pages it was read from ("&quot;", "&mdash;"). They are decoded here,
 * in every title, extract and passage the learner may be shown, and nowhere else.
 */

const ACTIVE = (r: KnowledgeRecord) => (r.status ?? 'active') === 'active' && r.active !== false
const OMITTED_TYPES = new Set([
  'release',
  'question',
  'quizcategory',
  'path',
  'stage',
  'track',
  'nicearea',
  'workrole',
  'roleboard',
  'persona',
])
const OMITTED_IDS = new Set(['PAGE:changelog', 'PAGE:revisions', 'PAGE:quiz', 'LM:quiz'])
const OMITTED_PREFIXES = [
  'CHG:',
  'QZ:',
  'QC:',
  'PATH:',
  'STG:',
  'TRK:',
  'NICE:',
  'workrole:',
  'roleboard:',
  'persona:',
]
const OMITTED_PATH = /^\/(?:changelog|revisions|learn\/quiz)(?:$|[/?#])/

/** Release notes, the Content Revisions log, standalone quizzes and generic curriculum overview wrappers are omitted from Assistant answers. */
export function isOmittedFromAssistant(r: Pick<KnowledgeRecord, 'id' | 'type' | 'link'>): boolean {
  return (
    OMITTED_TYPES.has(r.type) ||
    OMITTED_IDS.has(r.id) ||
    OMITTED_PREFIXES.some((p) => r.id.startsWith(p)) ||
    OMITTED_PATH.test(r.link ?? '')
  )
}

const TOOL_PATHS = ['/playground', '/business', '/assess', '/report', '/openssl', '/simulation']
const HEADER =
  /^(?:Module|Component|Term|Reference|Title|Learning Module|Document|Section|Category):\s*/i
/** A passage keeps this many characters of a record's text, as the search index always has. */
const PASSAGE_CHARS = 8000
/** A lesson's text is cut into passages of this many characters. */
const LESSON_PIECE = 3000
/** The kinds of text a record keeps, in order, and the name each passage carries (`null`: the record's own kind). */
const TEXT_KINDS: [keyof KnowledgeTextEntry, string | null][] = [
  ['full', null],
  ['summary', 'module-summaries'],
  ['topic', 'module-topic-summaries'],
  ['curious', 'module-curious'],
  ['analysis', 'document-enrichment'],
  ['manual', 'user-manual'],
]

/**
 * The newest dated data file of each family: a record whose family has one counts as checked against a source document in the
 * evidence line. The file name itself is never shown.
 * Family of the record -> the file name prefix in `src/data/`. A test checks every prefix against the file's own inputs.
 */
export const FAMILY_FILE_PREFIX: Record<string, string> = {
  library: 'library',
  compliance: 'compliance',
  timeline: 'timeline',
  product: 'pqc_product_catalog',
  algorithm: 'pqc_complete_algorithm_reference',
  algorithmfamily: 'pqc_complete_algorithm_reference',
  country: 'jurisdictions',
  usecase: 'industry_landscape',
  vendor: 'vendors',
  cert: 'migrate_certification_xref',
  leader: 'leaders',
  threat: 'quantum_threats_hsm_industries',
  lesson: 'playground_content',
  assessment: 'pqcassessment',
  patent: 'patents',
  source: 'trusted_sources',
  standard_row: 'industry_standards',
  mission: 'sim_missions',
  sector: 'sector_vocabulary',
  algorithms_transitions: 'algorithms_transitions',
  business_tools_content: 'business_tools_content',
  pqc_implementation_attacks: 'pqc_implementation_attacks',
  pqc_maturity_governance_requirements: 'pqc_maturity_governance_requirements',
  role_board_variants: 'role_board_variants',
}

/**
 * Which record names an address that several records share: lower comes first. A page is what its address opens, then a
 * lesson; a known-answer test comes last. Every other kind keeps the order of the file.
 */
const ADDRESS_OWNER_RANK: Record<string, number> = { page: 0, module: 1, tool: 1, kat: 3 }
const ADDRESS_OWNER_DEFAULT = 2

const RECORD_KEY_MARKER = '#rec='

/**
 * Unique resource key for `Catalogue.resources` / `Catalogue.passages`.
 * The address owner keeps its canonical route so `Answerer` lookups by route (`pin`, `page_words`,
 * `learnForConcept`, `resByLink`) continue resolving to the page or module. Every other active record
 * sharing that route receives a deterministic `#rec=<id>` suffix so its own title, type, extract and
 * passages are preserved individually and deduplicated only at final card assembly.
 */
export function resourceKeyFor(link: string, id: string, isOwner: boolean): string {
  if (isOwner) return link
  return `${link}${RECORD_KEY_MARKER}${encodeURIComponent(id)}`
}

/** Strips any synthetic `#rec=<id>` suffix added by `resourceKeyFor`. */
export function stripRecordKey(link: string): string {
  const idx = link.indexOf(RECORD_KEY_MARKER)
  return idx >= 0 ? link.slice(0, idx) : link
}

/** Families whose records of one label may be the same thing under two ids (their one value is then not a clash). */
const SAME_LABEL_SAME_THING = ['standard_row']

/** Which of the four groups a link belongs to. */
export function groupOf(link: string, type = ''): string {
  const path = link.split('?')[0]
  if (link.startsWith('/learn?glossary=') || type === 'term') return 'References'
  if (type === 'step' || type === 'exercise') return 'Tools' // a lesson's workshop step or practice exercises are hands-on: they sit with the tools, not the lessons
  if (path.startsWith('/learn')) return 'Learn'
  if (TOOL_PATHS.some((p) => path.startsWith(p))) return 'Tools'
  if (
    path.startsWith('/library') ||
    ((path === '/ai' || path === '/quantum') && type !== 'page') ||
    link.startsWith('http')
  )
    return 'References'
  return 'Data pages'
}

/** The passages of a known-answer test are searched; they never stand for the words of the page the test runs on. */
const TEST_SOURCE = 'known-answer test'

const JS_EXPR = /\$\{[^}\r\n]+\}/g
const BARE_WORD = /^[A-Za-z-]+$/

/**
 * The Hub's own words of a record, one line, at most `limit` characters, cut at a word. Lines that only place the
 * record in the Hub's lists ("Index: 0", "List: workshop_steps") are left out.
 */
export function extractOf(text: string, limit = 240): string {
  const decoded = decodeCodes(text)
  const cleaned = decoded.includes('${') ? decoded.replace(JS_EXPR, '') : decoded
  const lines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !STRUCTURE.test(l))
  const body = lines.filter((l) => !HEADER.test(l))
  const out = (body.length ? body : lines.map((l) => l.replace(HEADER, '')))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (out.length <= limit) return out
  const cut = out.slice(0, limit)
  const i = cut.lastIndexOf(' ')
  return (i >= 0 ? cut.slice(0, i) : cut) + '…'
}

function recordExtract(r: KnowledgeRecord, rawExtract: string): string {
  if (
    (r.type !== 'vendor' && r.type !== 'industrystandard') ||
    (rawExtract && !BARE_WORD.test(rawExtract))
  ) {
    return rawExtract
  }
  const f = r.fields ?? {}
  const strOf = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v.join('; ').trim() : String(v ?? '').trim()
  if (r.type === 'vendor') {
    const vtype = strOf(f.vendor_type)
    const hq = strOf(f.hq_country)
    if (!vtype && !hq) return rawExtract
    return [vtype, hq ? `Headquarters: ${hq}` : '', rawExtract ? `PQC status: ${rawExtract}` : '']
      .filter(Boolean)
      .join(' · ')
  }
  const body = strOf(f.standards_body)
  const ind = strOf(f.industry)
  const rdy = strOf(f.pqc_readiness)
  if (!body && !ind && !rdy) return rawExtract
  const lead = body ? `${body} ${rawExtract || 'standard'}`.trim() : rawExtract
  return [lead, ind ? `Industry: ${ind}` : '', rdy ? `PQC readiness: ${rdy}` : '']
    .filter(Boolean)
    .join(' · ')
}

const normKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')

/** The natural key of a record: the part of its tag after the kind, in the label's own spelling when they agree. */
function keyOf(r: KnowledgeRecord): string {
  if (r.type === 'module') return r.link.replace(/^\/learn\//, '').split(/[?#]/)[0]
  const tail = r.id.includes(':') ? r.id.slice(r.id.indexOf(':') + 1) : r.id
  return normKey(tail) === normKey(r.label) ? r.label : tail
}

const asList = (v: string | string[] | undefined): string[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v]

/**
 * The record's definition: the core file keeps a short extract; the text file keeps the whole lead text, then one
 * "Label: value" line per field. The definition is the lead text without the field lines. When the extract is whole
 * (it does not end with an ellipsis) it is the definition.
 */
function definitionOf(r: KnowledgeRecord, full: string | undefined): string {
  const extract = r.extract ?? ''
  if (!extract.endsWith('…') || !full) return extract
  const lead = extract.slice(0, -1).trimEnd()
  if (!full.startsWith(lead.slice(0, Math.min(lead.length, 60)))) return extract
  const kept: string[] = []
  for (const line of full.split(/\r?\n/)) {
    if (kept.length && /^[A-Z][A-Za-z0-9 /&()'-]{0,40}: /.test(line)) break
    kept.push(line)
  }
  const whole = kept.join('\n').trim()
  return whole.length >= lead.length ? whole : extract
}

export interface BuiltEngineInput {
  model: Model
  catalogue: Catalogue
  /** The checked passages that say one document replaces another, as the strict reader reads them. */
  statements: Record<string, unknown>
}

/** Everything the engine reads, from the core file and the text file. */
export function buildEngineInput(core: KnowledgeCore, text: KnowledgeTextFile): BuiltEngineInput {
  const entries = text.entries ?? {}
  const keptRecords = core.records.filter((r) => !isOmittedFromAssistant(r))
  const byId = new Map<string, KnowledgeRecord>()
  for (const r of keptRecords) byId.set(r.id, r)

  // ---------------------------------------------------------------- the strict reader's model
  const fieldsByFamily = new Map<string, Set<string>>()
  const records: Rec[] = keptRecords.map((r) => {
    const fields = r.fields ?? {}
    const known = fieldsByFamily.get(r.family) ?? new Set<string>()
    for (const k of Object.keys(fields)) known.add(k)
    fieldsByFamily.set(r.family, known)
    return {
      id: r.id,
      type: r.type,
      family: r.family,
      key: keyOf(r),
      label: decodeCodes(r.label),
      definition: definitionOf(r, entries[r.id]?.full),
      status: r.status,
      active: ACTIVE(r),
      last_verified: r.verified ?? '',
      link: r.link,
      fields,
    }
  })
  // Count how often each normalized 1-, 2-, or 3-word phrase appears in active record labels so
  // domain-generic phrases ("migration", "post quantum", "post quantum cryptography") never let a
  // narrow vendor/toolitem/industry/book hijack unrelated queries.
  const labelPhraseFreq = new Map<string, number>()
  const activeTermLabels = new Set<string>()
  for (const r of keptRecords) {
    if (!ACTIVE(r)) continue
    const nl = normName(r.label)
    if (!nl) continue
    if (r.type === 'term') activeTermLabels.add(nl)
    const toks = nl.split(' ').filter(Boolean)
    const seen = new Set<string>()
    for (let i = 0; i < toks.length; i++) {
      seen.add(toks[i])
      if (i + 1 < toks.length) seen.add(`${toks[i]} ${toks[i + 1]}`)
      if (i + 2 < toks.length) seen.add(`${toks[i]} ${toks[i + 1]} ${toks[i + 2]}`)
    }
    for (const p of seen) labelPhraseFreq.set(p, (labelPhraseFreq.get(p) ?? 0) + 1)
  }
  const aliases: Model['aliases'] = Object.create(null)
  for (const [name, list] of Object.entries(core.aliases)) {
    const freq = labelPhraseFreq.get(name) ?? 0
    const wordCount = name.split(' ').filter(Boolean).length
    const hasDigits = /\d/.test(name)
    const isGenericToolitem = (wordCount <= 2 && freq >= 25) || (wordCount === 1 && freq >= 15)
    // Vendors can legitimately appear in 15–50 product titles (e.g. Cloudflare, Thales, IBM),
    // so only suppress vendor aliases that collide with ultra-high-frequency domain phrases
    // (e.g. "post quantum" appearing in hundreds of record titles).
    const isGenericVendor = wordCount <= 2 && freq >= 80
    const kept = list
      .filter(([id]) => {
        const rec = byId.get(id)
        if (!rec) return false
        if (rec.type === 'toolitem' && isGenericToolitem) return false
        if (rec.type === 'vendor' && isGenericVendor) return false
        // A library document/book whose title is literally a generic non-numbered glossary concept
        // (e.g. a book titled "Post-Quantum Cryptography") should not shadow the glossary concept
        // across every query containing that phrase.
        if (rec.family === 'library' && !hasDigits && activeTermLabels.has(name) && freq >= 15) {
          return false
        }
        return true
      })
      .map(([id, kind]) => ({ id, kind }))
    if (kept.length) aliases[name] = kept
  }
  // A glossary term and an algorithm family can share one name ("ML-KEM"). The core file's name table maps that name to the
  // family only, so a question that names it would never meet the term, which is the best first answer to "What is ML-KEM?".
  // A term is always named by its own label.
  for (const r of keptRecords) {
    if (r.type !== 'term') continue
    const key = normName(r.label)
    if (!key) continue
    const list = (aliases[key] ??= [])
    if (!list.some((e) => e.id === r.id)) list.push({ id: r.id, kind: 'label' })
  }
  // Forward-compatibility bridge for Greek/Cyrillic/CJK record labels when running against an older
  // ASCII-folded `knowledge-core.json` snapshot prior to a knowledge-map refresh.
  for (const r of keptRecords) {
    if (!ACTIVE(r)) continue
    const key = normName(decodeCodes(r.label))
    if (!key || !/[\u0370-\u052f\u4e00-\u9fff]/.test(key)) continue
    const list = (aliases[key] ??= [])
    if (!list.some((e) => e.id === r.id)) list.push({ id: r.id, kind: 'label' })
  }
  // Products whose labels carry a platform/qualifier suffix ("BitLocker (Windows)", "FileVault (macOS)",
  // "Linux LUKS / dm-crypt") should also resolve by their distinctive base name or uppercase acronym
  // when unclaimed and non-generic.
  for (const r of keptRecords) {
    if (r.type !== 'product' || !ACTIVE(r)) continue
    const raw = decodeCodes(r.label).trim()
    const head = raw
      .replace(/\s*\([^)]*\)\s*$/, '')
      .split(/\s*\/\s*/)[0]
      .trim()
    if (!head || head === raw) continue
    const candidates: string[] = []
    const headKey = normName(head)
    if (headKey && headKey.length >= 4 && headKey.split(' ').length <= 2) candidates.push(headKey)
    for (const m of head.matchAll(/\b([A-Z][A-Z0-9]{3,})\b/g)) {
      candidates.push(m[1].toLowerCase())
    }
    for (const key of candidates) {
      if ((labelPhraseFreq.get(key) ?? 0) >= 10) continue
      if (aliases[key]) continue
      aliases[key] = [{ id: r.id, kind: 'label' }]
    }
  }
  const model: Model = {
    records,
    aliases,
    links: core.links
      .filter(([from, , to]) => byId.has(from) && byId.has(to))
      .map(([from, rel, to, basis]) => ({ from, rel, to, basis })),
    qa: [],
    meta: {
      fields_by_family: Object.fromEntries([...fieldsByFamily].map(([f, s]) => [f, [...s].sort()])),
      same_label_same_thing: SAME_LABEL_SAME_THING,
    },
  }

  // ---------------------------------------------------------------- resources: one per active record
  // Every active non-omitted record with a link keeps its own Resource entry keyed by `r.id`.
  // When several records share one route, the address owner (page, else module, else first record;
  // known-answer tests last) keeps the canonical `r.link` so `Answerer` route lookups resolve to it,
  // while non-owner records get a deterministic `#rec=<id>` key stripped back at card assembly.
  const resources = new Map<string, Resource>()
  const rankOf = (r: KnowledgeRecord) => ADDRESS_OWNER_RANK[r.type] ?? ADDRESS_OWNER_DEFAULT
  const owner = new Map<string, KnowledgeRecord>()
  for (const r of keptRecords) {
    if (!r.link || !ACTIVE(r)) continue
    const cur = owner.get(r.link)
    if (!cur || rankOf(r) < rankOf(cur)) owner.set(r.link, r)
  }
  for (const r of keptRecords) {
    if (!r.link || !ACTIVE(r)) continue
    const isOwner = owner.get(r.link) === r
    const resKey = resourceKeyFor(r.link, r.id, isOwner)
    const extract =
      r.type === 'kat' ? '' : recordExtract(r, extractOf(definitionOf(r, entries[r.id]?.full)))
    resources.set(r.id, {
      link: resKey,
      title: decodeCodes(r.label),
      type: r.type,
      group: groupOf(r.link, r.type),
      extract,
      record_ids: [r.id],
      passages: [],
    })
  }

  // ---------------------------------------------------------------- passages: each active record's own text
  const passages: Passage[] = []
  const addPassage = (r: KnowledgeRecord, rawTitle: string, rawContent: string, source: string) => {
    const title = decodeCodes(rawTitle)
    const content = decodeCodes(rawContent)
    let res = resources.get(r.id)
    if (!res) {
      const isOwner = owner.get(r.link) === r
      res = {
        link: resourceKeyFor(r.link, r.id, isOwner),
        title: decodeCodes(r.label),
        type: r.kind,
        group: groupOf(r.link, r.type),
        extract: '',
        record_ids: [r.id],
        passages: [],
      }
      resources.set(r.id, res)
    }
    res.passages.push(passages.length)
    if (!res.extract && source !== TEST_SOURCE) res.extract = extractOf(content)
    passages.push({ link: res.link, title, text: content, source })
  }
  for (const [id, entry] of Object.entries(entries)) {
    const r = byId.get(id)
    if (!r || !r.link || !ACTIVE(r)) continue
    // one passage per kind of text, named by what it is, so the finder weighs each kind as it should
    for (const [key, source] of TEXT_KINDS) {
      const text = key === 'full' ? entry.full : (entry[key] as string | undefined)
      if (text)
        addPassage(
          r,
          r.label,
          String(text).slice(0, PASSAGE_CHARS),
          source ?? (r.type === 'module' ? 'modules' : r.kind)
        )
    }
    if (entry.passages?.length)
      addPassage(r, r.label, entry.passages.join('\n').slice(0, PASSAGE_CHARS), 'library')
    // a lesson's own text, a file at a time, in pieces the size of a search passage
    for (const [, text] of entry.lesson ?? []) {
      for (let i = 0; i < text.length; i += LESSON_PIECE)
        addPassage(r, r.label, text.slice(i, i + LESSON_PIECE), 'module-content')
    }
    for (const qa of entry.qa ?? [])
      addPassage(r, qa.question, `${qa.question}\n${qa.answer}`, 'module-qa')
  }

  // ---------------------------------------------------------------- dimensions, curriculum, file revisions
  const dims: Catalogue['dims'] = {}
  for (const r of keptRecords) {
    const industry = asList(r.d?.ind).sort()
    const place = asList(r.d?.geo).sort()
    const nice = asList(r.d?.nice).sort()
    const role = asList(r.d?.role).sort()
    const prof = asList(r.d?.prof).sort()
    if (industry.length || place.length || nice.length || role.length || prof.length) {
      dims[r.id] = {
        industry,
        place,
        ...(nice.length ? { nice } : {}),
        ...(role.length ? { role } : {}),
        ...(prof.length ? { prof } : {}),
      }
    }
  }
  // the learning journey: only the lessons the core's curriculum names, each with its stage (the stage record it belongs
  // to), its track, how general it is and the topics it explains
  const coreById = new Map(core.records.map((r) => [r.id, r]))
  const stages: Record<string, string> = {}
  for (const r of core.records) {
    if (r.id.startsWith('STG:')) stages[r.id.slice(4)] = r.label
  }
  const modules: Record<string, Record<string, unknown>> = {}
  for (const [tag, extra] of Object.entries(core.curriculum ?? {})) {
    const r = byId.get(tag)
    if (!r || !r.link.startsWith('/learn/') || !(r.parent ?? '').startsWith('STG:')) continue
    const track = coreById.get(r.facets?.track ?? '')?.label ?? ''
    modules[r.link.slice('/learn/'.length)] = { stage: Number(r.parent?.slice(4)), track, ...extra }
  }
  // each role path record: the lessons of the path, and those under "more for this role"
  const rolePaths: Record<string, { first: string[]; rest: string[] }> = {}
  for (const r of core.records) {
    if (r.kind === 'role path' && r.parts?.length)
      rolePaths[r.id.slice(r.id.indexOf(':') + 1)] = {
        first: [...r.parts],
        rest: [...(r.more ?? [])],
      }
  }

  // A workshop step with no body lines of its own keeps its Hub title as its extract so it remains directly discoverable.
  for (const [, r] of resources) {
    if (r.type === 'step' && !r.extract) {
      r.extract = r.title
    }
  }

  const catalogue: Catalogue = {
    resources: [...resources.values()],
    passages,
    curriculum: { modules, stages },
    paid: keptRecords.filter((r) => r.paid).map((r) => r.id),
    rolePaths,
    dims,
    inputs: core.meta.inputs.map((i) => i[0]),
    filePrefix: FAMILY_FILE_PREFIX,
  }
  return { model, catalogue, statements: core.successors ?? {} }
}
