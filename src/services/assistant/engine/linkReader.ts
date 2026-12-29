// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Answers from the links between the Hub's records: lists ("Which HSMs support ML-DSA?", "Which rules apply to banks in
 * Germany?"), yes or no about one product ("Does nginx support ML-KEM?") and side-by-side tables ("Compare OpenSSL and
 * wolfSSL"). Every name, value and count is read from a record, a field or a link of the knowledge file; the only fixed
 * words are the short frames around them.
 *
 * Two rules keep it honest. A product whose catalogue statement is qualified (planned, experimental, detects only) is never
 * counted as supporting: it is listed apart with the catalogue's own words. And a word of the question this reader does not
 * use ("since which firmware", "by default") is named in the answer; with more than two such words it does not answer.
 */
import type { AssistantComparison } from '../contract'
import type { KnowledgeCore, KnowledgeRecord } from '@/services/knowledge/knowledgeTypes'

export interface LinkHit {
  id: string
  field: string
  value: string
  deepLink: string
  rowTitle: string
  rowExtract: string
  moreRows: Array<{ id: string; extract: string }>
  comparison?: AssistantComparison
  /** One value of one record, not a list or a table. */
  single?: true
}

/** What the question reader found: each name with the records it may stand for. */
export interface NamedPart {
  text: string
  ids: string[]
}

const CAP = 10
const QUOTE = 150
const cut = (t: string, n = QUOTE) => (t.length <= n ? t : `${t.slice(0, t.lastIndexOf(' ', n - 1)).trim()}…`)

// ---------------------------------------------------------------- the graph
interface Graph {
  rec: Map<string, KnowledgeRecord>
  /** record -> [relation, other record, true when the link starts here] */
  near: Map<string, [string, string, boolean][]>
  products: KnowledgeRecord[]
  children: Map<string, string[]>
}
const graphs = new WeakMap<KnowledgeRecord[], Graph>()

function graphOf(core: KnowledgeCore): Graph {
  let g = graphs.get(core.records)
  if (g) return g
  const rec = new Map<string, KnowledgeRecord>()
  const children = new Map<string, string[]>()
  for (const r of core.records) {
    if (r.active === false || (r.status ?? 'active') !== 'active') continue
    rec.set(r.id, r)
    if (r.parent) children.set(r.parent, [...(children.get(r.parent) ?? []), r.id])
  }
  const near: Graph['near'] = new Map()
  const put = (a: string, rel: string, b: string, out: boolean) => {
    const list = near.get(a)
    if (list) list.push([rel, b, out])
    else near.set(a, [[rel, b, out]])
  }
  for (const [from, rel, to] of core.links) {
    if (!rec.has(from) || !rec.has(to)) continue
    put(from, rel, to, true)
    put(to, rel, from, false)
  }
  g = { rec, near, children, products: [...rec.values()].filter((r) => r.type === 'product') }
  graphs.set(core.records, g)
  return g
}

const field = (r: KnowledgeRecord, name: string): string => {
  const v = r.fields?.[name]
  return Array.isArray(v) ? v.join(', ') : String(v ?? '')
}
const dim = (r: KnowledgeRecord, name: string): string[] => {
  const v = r.d?.[name]
  return Array.isArray(v) ? v : v ? [v] : []
}
const byName = (a: KnowledgeRecord, b: KnowledgeRecord) =>
  a.label.localeCompare(b.label, 'en', { sensitivity: 'base' })

// ---------------------------------------------------------------- the kinds a question can ask for
interface Kind {
  one: string
  many: string
  rx: RegExp
  types: string[]
  /** Catalogue categories (products only); absent: every product. */
  categories?: string[]
}

const P = (one: string, many: string, rx: RegExp, ...categories: string[]): Kind => ({
  one, many, rx, types: ['product'], categories,
})
/** Product kinds first (the narrower noun wins), then products in general, then the other records. */
const KINDS: Kind[] = [
  P('HSM product', 'HSM products', /\b(?:cloud )?(?:hsms?|hardware security modules?)(?: (?:products?|vendors?|models?|modules?))?\b/i, 'Hardware Security Module (HSM) Software', 'Cloud Hardware Security Module (HSM)'),
  P('load balancer or application server', 'load balancers and application servers', /\b(?:load[- ]balancers?|application delivery controllers?|adcs|reverse prox(?:y|ies)|web servers?|application servers?)\b/i, 'Application Servers', 'Web Servers & Reverse Proxies', 'CDN & Edge Security', 'Network Security Appliances'),
  P('web browser', 'web browsers', /\b(?:web )?browsers?\b/i, 'Web Browsers'),
  P('VPN product', 'VPN products', /\b(?:vpns?|ipsec)(?: (?:products?|software|gateways?|clients?|solutions?))?\b/i, 'VPN and IPsec Software'),
  P('SSH product', 'SSH products', /\bssh (?:products?|software|clients?|servers?|implementations?)\b/i, 'SSH Implementation Software'),
  P('operating system', 'operating systems', /\b(?:operating systems?|linux distributions?|distros?)\b/i, 'Operating Systems', 'Real-Time Operating Systems', 'Network Operating Systems'),
  P('firewall or network security product', 'firewalls and network security products', /\bfirewalls?\b/i, 'Network Security Software', 'Network Security Appliances'),
  P('PKI product', 'PKI products', /\b(?:pki|certificate authorit(?:y|ies)|ca) (?:products?|software|platforms?|solutions?|vendors?)\b/i, 'Public Key Infrastructure (PKI) Software', 'PKI & Certificate Lifecycle'),
  P('certificate management product', 'certificate management products', /\bcertificate (?:lifecycle )?(?:management|managers?)(?: (?:products?|tools?|platforms?|software|solutions?))?\b|\bclm\b/i, 'Certificate Lifecycle Management', 'PKI & Certificate Lifecycle'),
  P('key management product', 'key management products', /\b(?:key management (?:systems?|products?|software|services?|solutions?)|kms(?:es)?)\b/i, 'Key Management Systems (KMS)', 'Cloud Key Management'),
  P('smart card or secure element', 'smart cards and secure elements', /\b(?:smart ?cards?|secure elements?)\b/i, 'Smart Cards & Secure Elements'),
  P('TPM', 'TPMs', /\b(?:tpms?|trusted platform modules?)\b/i, 'Trusted Platform Module Software'),
  P('messaging product', 'messaging products', /\b(?:messaging|messengers?|chat) (?:apps?|products?|software|services?|platforms?)\b|\bmessengers\b/i, 'Secure Messaging and Communication'),
  P('e-mail product', 'e-mail products', /\be-?mail (?:products?|software|clients?|services?|gateways?|providers?)\b/i, 'Email Encryption & Collaboration'),
  P('discovery tool', 'discovery tools', /\b(?:(?:cryptographic |crypto )?(?:discovery|inventory) (?:tools?|products?|platforms?|software|solutions?))\b/i, 'Cryptographic Discovery Platforms'),
  P('code-signing product', 'code-signing products', /\bcode[- ]signing (?:products?|tools?|software|solutions?|services?)\b/i, 'Code Signing and Software Integrity'),
  P('blockchain', 'blockchains', /\b(?:blockchains?|cryptocurrenc(?:y|ies)|crypto wallets?)\b/i, 'Blockchain & DLT Protocols'),
  P('database product', 'database products', /\bdatabases?(?: (?:products?|software|systems?))?\b/i, 'Database Encryption Software'),
  P('random number generator', 'random number generators', /\b(?:qrngs?|(?:quantum )?random number generators?)\b/i, 'Quantum Random Number Generator (QRNG)'),
  P('chip or hardware product', 'chips and hardware products', /\b(?:chips?|semiconductors?|microcontrollers?|fpgas?|socs?|ip cores?)\b/i, 'Hardware Security & Semiconductors'),
  P('JWT or API security product', 'JWT and API security products', /\b(?:jwt|jose|api security) (?:librar(?:y|ies)|products?)\b/i, 'API Security and JWT Libraries'),
  P('cryptographic library', 'cryptographic libraries', /\b(?:(?:cryptographic|crypto|pqc|open[- ]source|software) )*(?:librar(?:y|ies)|crates?|packages?)\b/i, 'Cryptographic Libraries', 'Post-Quantum Cryptography Libraries'),
  { one: 'product', many: 'products', rx: /\b(?:products?|software|vendors?' products|solutions?|implementations?|tools that|appliances?)\b/i, types: ['product'] },
  { one: 'certificate', many: 'certificates', rx: /\b(?:certifications?|(?:validated |certified )modules?|modules?(?=.*\b(?:validated|certified)\b)|validations?|certificates?(?=.*\b(?:list|lists|cover|covers|include|includes|name|names|for)\b)|(?:fips(?: 140(?:-[23])?)?|cmvp|cavp|acvp|common criteria) certificates?)\b/i, types: ['certification'] },
  { one: 'rule or guideline', many: 'rules and guidelines', rx: /\b(?:regulations?|rules?|mandates?|laws?|frameworks?|compliance (?:requirements?|rules?)|guidelines?|guidance|regulators?|requirements?)\b/i, types: ['guidance', 'framework'] },
  { one: 'dated event', many: 'dated events', rx: /\b(?:deadlines?|milestones?|timelines?|dates|key dates)\b/i, types: ['event', 'guidance', 'framework'] },
  { one: 'conference or meeting', many: 'conferences and meetings', rx: /\b(?:conferences?|events?|workshops? and conferences|meetings?)\b/i, types: ['event'] },
  { one: 'industry use case', many: 'industry use cases', rx: /\b(?:use cases?|industr(?:y|ies)|sectors?|applications)\b/i, types: ['usecase'] },
  { one: 'protocol', many: 'protocols', rx: /\bprotocols?\b/i, types: ['protocol'] },
  { one: 'practice exercise', many: 'practice exercises', rx: /\b(?:exercises?|hands[- ]on (?:exercises?|practice))\b/i, types: ['practice'] },
  { one: 'workshop step', many: 'workshop steps', rx: /\b(?:workshops?|workshop steps?|labs?)\b/i, types: ['step'] },
  { one: 'lesson', many: 'lessons', rx: /\b(?:lessons?|modules?|courses?)\b/i, types: ['module'] },
  { one: 'interactive tool', many: 'interactive tools', rx: /\b(?:tools?|playgrounds?|simulators?|calculators?)\b/i, types: ['tool', 'toolitem'] },
  { one: 'document', many: 'documents', rx: /\b(?:documents?|standards?|rfcs?|drafts?|papers?|publications?|references?|specifications?|specs)\b/i, types: ['standard', 'document', 'guidance', 'framework'] },
  { one: 'person', many: 'people', rx: /\b(?:who|people|researchers?|experts?|authors?|contributors?|cryptographers?)\b/i, types: ['person'] },
  { one: 'organisation', many: 'organisations', rx: /\b(?:vendors?|compan(?:y|ies)|suppliers?|organi[sz]ations?|manufacturers?|providers?)\b/i, types: ['vendor'] },
  { one: 'threat', many: 'threats', rx: /\bthreats?\b/i, types: ['threat'] },
  { one: 'implementation attack record', many: 'implementation attack records', rx: /\b(?:side[- ]channel attacks?|fault attacks?|implementation attacks?|attacks?)\b/i, types: ['implattack'] },
]

const LIST_OPENER =
  /^\s*(?:(?:please\s+)?(?:list|name|show(?:\s+me)?|give\s+me|tell\s+me|find)\b|which\b|what\b|who\b|are\s+there\s+(?:any|other)?\b|is\s+there\s+(?:any|a|an)\b|how\s+many\b|do\s+any\b|any\b)/i
const YES_NO = /^\s*(?:is|are|does|do|did|can|could|has|have|will)\b/i
const COMPARE = /\b(?:compare|comparison|versus|vs\.?|differences?\s+between|differ)\b/i
const NOT_FOR_LINKS =
  /\b(?:why|should|best|better|recommend\w*|how\s+(?:do|does|can|could|to|should|would|much|long|big|large|fast)|cost|price|penalt\w+|fines?|explain|mean(?:s|ing)?|prove|evidence|difference|cves?|vulnerabilit\w+|worst|biggest|strongest|top|latest|news|happen\w*|if\s+we|step\s+by\s+step)\b/i

/** Words that carry no condition: what is left of a question after these, its names and its kind is a condition we do not use. */
const LIGHT = new Set(
  ('a an the of to for in on at by with from and or any all some other are is be been do does did has have had can could will would may that which what who whom whose there ' +
    'this these those it its their our we us my me i you your site hub here today now currently already yet still right current please list name show give tell find about related relevant ' +
    'support supports supporting supported hold holds holding held carry carries carrying offer offers implement implements implementing provide provides ship ships include includes including included have use uses using used work works working ' +
    'apply applies applying applicable cover covers covering covered describe describes both mention mentions name names exist exists available ready safe resistant enabled native natively security secure ' +
    'pqc post quantum postquantum cryptography crypto cryptographic algorithm algorithms encryption signature signatures key keys exchange kem scheme schemes ' +
    'recorded record records many how much teach teaches learn publish publishes published publishing make makes made produce produces makers contribute contributes contributed wrote write ' +
    'country countries national government industry sector sectors company companies organisation organisations require requires requiring required mandate mandates set sets give organizations entities ' +
    'connection connections regarding across migration migrate compare comparison versus vs between differ differences side against terms').split(' ')
)
const words = (t: string) => t.toLowerCase().replace(/[^a-z0-9+.#-]+/g, ' ').split(' ').filter(Boolean)
const stem = (w: string) => w.replace(/(?:ies)$/, 'y').replace(/s$/, '')

/** The conditions of the question this reader does not use, in the question's own words. */
function unused(question: string, used: string[]): string[] {
  let rest = ` ${question.toLowerCase()} `
  for (const u of [...used].filter(Boolean).sort((a, b) => b.length - a.length)) {
    const rx = new RegExp(`(?<![a-z0-9])${words(u).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('[^a-z0-9]+')}(?:s|es)?(?![a-z0-9])`, 'g')
    rest = rest.replace(rx, ' ')
  }
  return [...new Set(words(rest).flatMap((w) => w.split('-')).map((w) => w.replace(/^[.#]+|[.#]+$/g, '')).filter((w) => w.length > 1 && !LIGHT.has(w) && !LIGHT.has(stem(w))))]
}
/** The question with each name blanked out, so its other words keep their place. */
function withoutNames(question: string, names: string[]): string {
  let out = question
  for (const n of [...names].filter(Boolean).sort((a, b) => b.length - a.length)) {
    const rx = new RegExp(
      `(?<![a-z0-9])${words(n)
        .flatMap((w) => w.split('-'))
        .filter(Boolean)
        .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('[^a-z0-9]+')}(?![a-z0-9])`,
      'gi'
    )
    out = out.replace(rx, (m) => ' '.repeat(m.length))
  }
  return out
}
const OWNER = /\b(?:makes?|made|making|publish\w*|wrote|written|authored|issued)\b/i
const caveat = (left: string[]) =>
  left.length ? ` The Hub's records were not filtered by: ${left.map((w) => `"${w}"`).join(', ')}.` : ''

// ---------------------------------------------------------------- products and algorithms
type Support = 'yes' | 'limited' | 'no' | 'unknown' | 'silent'
const isAlgorithm = (r?: KnowledgeRecord) => r?.type === 'algorithm' || r?.type === 'algorithmfamily'

/** Anchor -> the algorithm records it stands for. A family also stands for its parameter sets; a set only for itself. */
function algorithmsOf(g: Graph, ids: string[]): Set<string> {
  const direct = ids.filter((i) => isAlgorithm(g.rec.get(i)))
  const out = new Set(direct)
  const said = ids.map((i) => g.rec.get(i)?.label ?? '').map((l) => /^FIPS 20\d$/.exec(l)?.[0]).find(Boolean)
  if (said && !direct.length) {
    const families = [...g.rec.values()].filter((r) => r.type === 'algorithmfamily' && field(r, 'fips_standard') === said)
    if (families.length) return new Set(families.map((r) => r.id))
  }
  for (const i of ids) {
    const r = g.rec.get(i)
    if (r && ['term', 'standard'].includes(r.type) && !direct.length)
      for (const [rel, b] of g.near.get(i) ?? [])
        if ((rel === 'described_by' || rel === 'implements') && isAlgorithm(g.rec.get(b))) out.add(b)
  }
  return out
}

/** How the catalogue states one product's support, for these algorithms or (none given) for post-quantum cryptography. */
function supportOf(g: Graph, p: KnowledgeRecord, algs: Set<string>): Support {
  const text = field(p, 'pqc_support')
  if (algs.size) {
    const near = g.near.get(p.id) ?? []
    if (near.some(([rel, b, out]) => out && rel === 'supports' && algs.has(b))) return 'yes'
    if (near.some(([rel, b, out]) => out && rel === 'names_algorithm' && algs.has(b))) return 'limited'
    return /^no\b/i.test(text) ? 'no' : /^unknown\b/i.test(text) || !text ? 'unknown' : 'silent'
  }
  if (/^(?:yes|available)\b/i.test(text)) return 'yes'
  if (/^no\b/i.test(text)) return 'no'
  return /^unknown\b/i.test(text) || !text ? 'unknown' : 'limited'
}

const deepProducts = (q: string) => (q ? `/migrate?q=${encodeURIComponent(q)}` : '/migrate')
const LIMITED = 'Planned or limited'

function productList(g: Graph, kind: Kind, parts: NamedPart[], algs: Set<string>[], platforms: string[], what: string, asked: string, left: string[], count: boolean): LinkHit | null {
  const makers = new Set(parts.flatMap((p) => p.ids).filter((i) => g.rec.get(i)?.type === 'vendor'))
  let pool = g.products.filter((p) => !kind.categories || kind.categories.includes(field(p, 'category_name')))
  if (makers.size)
    pool = pool.filter((p) => (g.near.get(p.id) ?? []).some(([rel, b]) => rel === 'made_by' && makers.has(b)))
  if (platforms.length) {
    const rx = platforms.map((x) => new RegExp(`(?<![a-z0-9])${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z0-9])`, 'i'))
    pool = pool.filter((p) => rx.some((x) => x.test(`${p.label} ${p.extract ?? ''} ${field(p, 'pqc_support')} ${field(p, 'purl')}`)))
  }
  if (!pool.length) return null
  // with several algorithms a product is only as good as its weakest statement
  const RANK: Support[] = ['yes', 'limited', 'silent', 'unknown', 'no']
  const state = new Map(pool.map((p) => [p.id, RANK[Math.max(...(algs.length ? algs : [new Set<string>()]).map((a) => RANK.indexOf(supportOf(g, p, a))))]]))
  const pick = (s: Support) => pool.filter((p) => state.get(p.id) === s).sort(byName)
  const yes = pick('yes'), limited = pick('limited')
  const maker = makers.size ? ` from ${g.rec.get([...makers][0])?.label}` : ''
  const total = `${pool.length} ${pool.length === 1 ? kind.one : kind.many}${maker} in the Hub's product catalogue${platforms.length ? ` whose entry names ${platforms.join(' or ')}` : ''}`
  const rows = [
    ...yes.slice(0, CAP).map((p) => ['Yes', p] as const),
    ...limited.slice(0, yes.length > CAP ? 5 : CAP).map((p) => [LIMITED, p] as const),
  ]
  const names = (list: KnowledgeRecord[]) => list.slice(0, CAP).map((p) => p.label).join(', ')
  const rest = (n: number, shown: number) => (n > shown ? ` and ${n - shown} more` : '')
  let value: string
  if (!yes.length && !limited.length)
    value = `None of the ${total} is recorded with ${what}. That is what the catalogue records, not proof that no such product exists.`
  else {
    value = yes.length
      ? `${yes.length} of the ${total} ${yes.length === 1 ? 'is' : 'are'} recorded with ${what}${count ? '' : `: ${names(yes)}${rest(yes.length, CAP)}`}.`
      : `None of the ${total} is recorded with ${what} without a reserve.`
    if (limited.length)
      value += ` ${LIMITED}, in the catalogue's own words below: ${names(limited)}${rest(limited.length, CAP)}.`
  }
  value += caveat(left)
  return {
    id: 'PAGE:migrate', field: 'linked_products', value, deepLink: deepProducts(asked),
    rowTitle: `Product catalogue: ${kind.many} and ${what}`, rowExtract: value,
    moreRows: rows.map(([, p]) => ({ id: p.id, extract: field(p, 'pqc_support') })),
    ...(rows.length
      ? { comparison: { labelHeader: 'Product', columns: ['Recorded', "The catalogue's words"],
          rows: rows.map(([s, p]) => ({ label: p.label, cells: [{ value: s, source: p.id }, { value: cut(field(p, 'pqc_support')), source: p.id }] })) } }
      : {}),
  }
}

function productYesNo(g: Graph, p: KnowledgeRecord, algs: Set<string>, what: string, left: string[]): LinkHit {
  const s = supportOf(g, p, algs), said = field(p, 'pqc_support')
  const lead = {
    yes: `Yes. ${p.label} is recorded with ${what}.`,
    limited: `Only with a reserve. The catalogue entry for ${p.label} names it, but as planned, limited or not its own function.`,
    no: `No. The catalogue records no post-quantum support for ${p.label}.`,
    unknown: `Not recorded. The Hub does not know whether ${p.label} has ${what}.`,
    silent: `Not recorded. The catalogue entry for ${p.label} does not name ${what.replace(/ support$/, '')}.`,
  }[s]
  const value = `${lead}${said ? ` The entry says: "${said}".` : ''}${caveat(left)}`
  const docs = (g.near.get(p.id) ?? []).filter(([rel, , out]) => (rel === 'documents' || rel === 'certifies') && !out).slice(0, 5)
  return {
    id: p.id, field: 'pqc_support', value, deepLink: p.link, rowTitle: p.label, rowExtract: said || p.extract || '',
    moreRows: docs.map(([, b]) => ({ id: b, extract: g.rec.get(b)?.extract ?? '' })),
  }
}

// ---------------------------------------------------------------- side-by-side tables
const TABLE: Record<string, [label: string, read: (g: Graph, r: KnowledgeRecord) => string][]> = {
  product: [
    ['Post-quantum support, as recorded', (_g, r) => field(r, 'pqc_support')],
    ['FIPS validation, as recorded', (_g, r) => field(r, 'fips_validated')],
    ['Latest version recorded', (_g, r) => field(r, 'latest_version')],
    ['Licence', (_g, r) => field(r, 'license_type')],
    ['Category', (_g, r) => field(r, 'category_name')],
  ],
  guidance: [
    ['Asks for post-quantum cryptography', (_g, r) => ASKS[field(r, 'requires_pqc')] ?? ''],
    ['Deadline', (_g, r) => field(r, 'deadline')],
    ['Enforced by', (_g, r) => field(r, 'enforcement_body')],
    ['Where', (_g, r) => dim(r, 'geo').join(', ')],
    ['What it is', (_g, r) => r.extract ?? ''],
  ],
  country: [
    ['Authority', (_g, r) => field(r, 'authority')],
    ['Hybrid', (_g, r) => field(r, 'hybrid')],
    ['End state', (_g, r) => field(r, 'end_state')],
    ['Summary', (_g, r) => r.extract ?? ''],
  ],
  protocol: [
    ['Hybrid key exchange', (_g, r) => field(r, 'hybridKem')],
    ['Pure post-quantum key exchange', (_g, r) => field(r, 'pureKem')],
    ['Hybrid signatures', (_g, r) => field(r, 'hybridSig')],
    ['Pure post-quantum signatures', (_g, r) => field(r, 'pureSig')],
  ],
}
const ASKS: Record<string, string> = {
  yes: 'Yes', no: 'No', guidance: 'Guidance only', expected: 'Expected', partial: 'In part',
}
const tableType = (t: string) => (t === 'framework' ? 'guidance' : t)

function comparisonOf(g: Graph, parts: NamedPart[], left: string[]): LinkHit | null {
  for (const type of ['product', 'guidance', 'country', 'protocol']) {
    const picked: KnowledgeRecord[] = []
    for (const p of parts) {
      const hit = p.ids.map((i) => g.rec.get(i)).find((r) => r && tableType(r.type) === type)
      if (hit && !picked.includes(hit)) picked.push(hit)
    }
    if (picked.length < 2 || picked.length < parts.filter((p) => !p.ids.some((i) => isAlgorithm(g.rec.get(i)))).length) continue
    const cols = picked.slice(0, 4)
    const rows = TABLE[type]
      .map(([label, read]) => ({ label, cells: cols.map((r) => ({ value: cut(read(g, r) || 'Not recorded', 220), source: r.id })) }))
      .filter((row) => row.cells.some((c) => c.value !== 'Not recorded'))
    if (rows.length < 2) continue
    const value = `What the Hub records for ${cols.map((r) => r.label).join(', ')}, side by side.${caveat(left)}`
    return {
      id: cols[0].id, field: 'side_by_side', value, deepLink: cols[0].link, rowTitle: cols[0].label, rowExtract: cols[0].extract ?? '',
      moreRows: cols.slice(1).map((r) => ({ id: r.id, extract: r.extract ?? '' })),
      comparison: { labelHeader: 'Recorded', columns: cols.map((r) => r.label), rows },
    }
  }
  return null
}

// ---------------------------------------------------------------- rules and dates by place and industry
const RULE_ORDER = ['yes', 'expected', 'partial', 'guidance', 'no']
const EU_MEMBERS = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' '))

interface Scope {
  places: { code: string; label: string }[]
  industries: string[]
}
function scopeOf(g: Graph, parts: NamedPart[], filters: { industries: { match: string[] }[]; places: { match: string[] }[] }): Scope {
  const recs = parts.flatMap((p) => p.ids).map((i) => g.rec.get(i)).filter((r): r is KnowledgeRecord => Boolean(r))
  const places = recs.filter((r) => r.type === 'country').map((r) => ({ code: r.id.slice(8).toUpperCase(), label: r.label }))
  const have = new Set(places.map((p) => p.code))
  for (const f of filters.places)
    for (const m of f.match.includes('EU') ? ['EU'] : f.match) {
      const r = g.rec.get(`country:${m.toLowerCase()}`)
      if (r && !have.has(m)) { have.add(m); places.push({ code: m, label: r.label }) }
    }
  return { places, industries: [...new Set([...recs.filter((r) => r.type === 'industry').map((r) => r.label), ...filters.industries.flatMap((f) => f.match)])] }
}

function scopedRules(g: Graph, kind: Kind, scope: Scope, question: string, left: string[]): LinkHit | null {
  const wantsPqc = /\b(?:pqc|post-?quantum|quantum|mandat\w*|require\w*)\b/i.test(question)
  const dates = kind.many === 'dated events'
  const inPlace = (r: KnowledgeRecord) => {
    if (!scope.places.length) return true
    const geo = dim(r, 'geo')
    return scope.places.some((p) => geo.includes(p.code) || (EU_MEMBERS.has(p.code) && geo.includes('EU')))
  }
  const inIndustry = (r: KnowledgeRecord) => {
    if (!scope.industries.length) return true
    const ind = dim(r, 'ind')
    return ind.includes('Cross-Industry') || scope.industries.some((i) => ind.includes(i))
  }
  let found = [...g.rec.values()].filter((r) => kind.types.includes(r.type) && (r.type === 'event' || r.fields?.requires_pqc !== undefined) && inPlace(r) && inIndustry(r))
  if (dates) found = found.filter((r) => r.type === 'event' ? /milestone|phase/i.test(field(r, 'Type')) : /\b20[2-4]\d\b/.test(field(r, 'deadline')) && field(r, 'requires_pqc') !== 'no')
  const silent = found.filter((r) => field(r, 'requires_pqc') === 'no').length
  if (wantsPqc) found = found.filter((r) => r.type === 'event' || field(r, 'requires_pqc') !== 'no')
  const own = (r: KnowledgeRecord) => (scope.places.length && scope.places.some((p) => dim(r, 'geo').includes(p.code)) ? 0 : 1)
  const when = (r: KnowledgeRecord) => (r.type === 'event' ? [field(r, 'StartYear'), field(r, 'EndYear')].filter((y, i, a) => y && a.indexOf(y) === i).join('–') : field(r, 'deadline'))
  const year = (r: KnowledgeRecord) => Number(/\b20\d\d\b/.exec(when(r))?.[0] ?? 9999)
  found.sort((a, b) =>
    dates ? own(a) - own(b) || year(a) - year(b) || byName(a, b)
      : own(a) - own(b) || RULE_ORDER.indexOf(field(a, 'requires_pqc')) - RULE_ORDER.indexOf(field(b, 'requires_pqc')) || byName(a, b))
  if (dates) found = [...found.filter((r) => year(r) >= 2026), ...found.filter((r) => year(r) < 2026)]
  const where = [scope.industries.length ? `for ${scope.industries.slice(0, 2).join(' and ')}` : '', scope.places.length ? `in ${scope.places.map((p) => p.label).join(', ')}` : ''].filter(Boolean).join(' ')
  const noun = dates ? 'dates for post-quantum migration' : wantsPqc ? 'rules and guidelines that speak about post-quantum cryptography' : 'rules and guidelines'
  // several places: some of each, in turn
  let shown = found.slice(0, CAP + 2)
  if (scope.places.length > 1) {
    const each = Math.max(2, Math.floor(16 / scope.places.length))
    const picked = new Set(scope.places.flatMap((p) => found.filter((r) => dim(r, 'geo').includes(p.code)).slice(0, each)))
    if (picked.size) shown = [...picked]
  }
  let value = found.length
    ? `The Hub records ${found.length} ${noun} ${where}. ${found.length > shown.length ? `The table shows ${shown.length} of them.` : ''}`.trim()
    : `The Hub records no ${noun} ${where}.`
  const must = found.filter((r) => field(r, 'requires_pqc') === 'yes')
  if (!dates && found.length) value += must.length ? ` Recorded as requiring post-quantum cryptography: ${must.map((r) => r.label).join(', ')}.` : ' None of them is recorded as requiring post-quantum cryptography.'
  if (!dates && wantsPqc && silent) value += ` ${silent} more ${silent === 1 ? 'applies' : 'apply'} there without asking for post-quantum cryptography.`
  value += caveat(left)
  if (!found.length && !silent) return null
  return {
    id: 'PAGE:compliance', field: 'scoped_rules', value,
    deepLink: scope.places.length === 1 ? `/compliance?country=${scope.places[0].code}` : '/compliance',
    rowTitle: `Compliance: rules ${where}`, rowExtract: value,
    moreRows: shown.map((r) => ({ id: r.id, extract: r.extract ?? '' })),
    ...(shown.length
      ? { comparison: { labelHeader: dates ? 'Date or rule' : 'Rule', columns: ['Where', 'Date', 'Asks for post-quantum cryptography'],
          rows: shown.map((r) => ({ label: r.label, cells: [
            { value: dim(r, 'geo').join(', ') || 'Not recorded', source: r.id }, { value: cut(when(r) || 'Not recorded', 110), source: r.id },
            { value: r.type === 'event' ? field(r, 'Type') : (ASKS[field(r, 'requires_pqc')] ?? 'Not recorded'), source: r.id }] })) } }
      : {}),
  }
}

/** "Which countries require post-quantum cryptography?": the places of the rules, grouped by what they ask. */
function countriesByRule(g: Graph, left: string[]): LinkHit {
  const by = new Map<string, KnowledgeRecord[]>()
  for (const r of g.rec.values())
    if ((r.type === 'guidance' || r.type === 'framework') && ['yes', 'expected', 'guidance'].includes(field(r, 'requires_pqc')))
      for (const c of dim(r, 'geo')) if (g.rec.has(`country:${c.toLowerCase()}`)) by.set(c, [...(by.get(c) ?? []), r])
  const best = (rs: KnowledgeRecord[]) => Math.min(...rs.map((r) => RULE_ORDER.indexOf(field(r, 'requires_pqc'))))
  const label = (c: string) => g.rec.get(`country:${c.toLowerCase()}`)?.label ?? c
  const list = [...by].sort((a, b) => best(a[1]) - best(b[1]) || label(a[0]).localeCompare(label(b[0])))
  const at = (n: number) => list.filter(([, rs]) => best(rs) === n).map(([c]) => label(c)).join(', ')
  const value = [`The Hub records rules or guidance on post-quantum cryptography for ${list.length} countries or regions.`,
    at(0) && `Required by at least one rule: ${at(0)}.`, at(1) && `Expected: ${at(1)}.`, at(3) && `Guidance only: ${at(3)}.`].filter(Boolean).join(' ') + caveat(left)
  const shown = list.slice(0, 15).map(([c, rs]) => ({ c, r: [...rs].sort((a, b) => RULE_ORDER.indexOf(field(a, 'requires_pqc')) - RULE_ORDER.indexOf(field(b, 'requires_pqc')) || byName(a, b))[0], n: rs.length }))
  return {
    id: 'PAGE:compliance', field: 'countries_by_rule', value, deepLink: '/compliance', rowTitle: 'Compliance: rules by country', rowExtract: value,
    moreRows: shown.map(({ r }) => ({ id: r.id, extract: r.extract ?? '' })),
    comparison: { labelHeader: 'Country or region', columns: ['Strongest', 'Rule', 'Date'],
      rows: shown.map(({ c, r }) => ({ label: label(c), cells: [{ value: ASKS[field(r, 'requires_pqc')], source: r.id }, { value: r.label, source: r.id }, { value: cut(field(r, 'deadline') || 'Not recorded', 90), source: r.id }] })) },
  }
}

/** "What conferences are there in France?": the dated meetings of one place, or all of them. */
function meetings(g: Graph, scope: Scope, left: string[]): LinkHit | null {
  const found = [...g.rec.values()].filter((r) => r.type === 'event' && /conference|meeting|workshop/i.test(field(r, 'Type')) && (!scope.places.length || scope.places.some((p) => dim(r, 'geo').includes(p.code))))
    .sort((a, b) => field(a, 'start_date').localeCompare(field(b, 'start_date')))
  const where = scope.places.length ? ` in ${scope.places.map((p) => p.label).join(', ')}` : ''
  if (!found.length) return null
  const value = `The Hub records ${found.length} ${found.length === 1 ? 'conference or meeting' : 'conferences and meetings'}${where}.${caveat(left)}`
  return {
    id: 'PAGE:timeline', field: 'meetings', value, deepLink: '/timeline', rowTitle: `Timeline: conferences and meetings${where}`, rowExtract: value,
    moreRows: found.slice(0, CAP).map((r) => ({ id: r.id, extract: r.extract ?? '' })),
    comparison: { labelHeader: 'Meeting', columns: ['Starts', 'Ends', 'Where'], rows: found.map((r) => ({ label: r.label, cells: [
      { value: field(r, 'start_date') || field(r, 'StartYear'), source: r.id }, { value: field(r, 'end_date') || 'Not recorded', source: r.id },
      { value: [field(r, 'city'), dim(r, 'geo').map((c) => g.rec.get(`country:${c.toLowerCase()}`)?.label ?? c).join(', ')].filter(Boolean).join(', '), source: r.id }] })) },
  }
}

// ---------------------------------------------------------------- any other list: the records linked to the one named
const DETAIL: Record<string, (r: KnowledgeRecord) => string> = {
  certification: (r) => [field(r, 'cert_type'), field(r, 'level') && `level ${field(r, 'level')}`, field(r, 'vendor')].filter(Boolean).join(', '),
  person: (r) => [field(r, 'Role'), field(r, 'Organization')].filter(Boolean).join(', '),
  usecase: (r) => [field(r, 'industry'), field(r, 'migration_status') && `migration: ${field(r, 'migration_status')}`].filter(Boolean).join('; '),
  standard: (r) => [field(r, 'authors_or_organization'), field(r, 'document_status'), field(r, 'initial_publication_date')].filter(Boolean).join(', '),
  document: (r) => [field(r, 'authors_or_organization'), field(r, 'document_status'), field(r, 'initial_publication_date')].filter(Boolean).join(', '),
}

/** Which links answer the verb of the question; every link counts when the verb names none of these. */
const VERBS: [rx: RegExp, rels: string[]][] = [
  [/\b(?:move|moves|moving|migrat\w*|plan\w*|target\w*|replac\w*)\b/i, ['moves_to', 'targets_protocol', 'names_algorithm', 'replaced_by']],
  [/\b(?:use|uses|using|rely|relies|depend\w*)\b/i, ['uses_today', 'uses_protocol', 'uses', 'depends_on', 'names_algorithm']],
]

function linkedList(g: Graph, kind: Kind, parts: NamedPart[], question: string, left: string[], count: boolean): LinkHit | null {
  // the certification scheme says which certificates, it is not the record they are linked to
  const schemes = kind.types[0] === 'certification' ? /^(?:fips[- ]?140|cmvp|cavp|acvp|common criteria)/i : null
  const anchors = parts.filter((p) => !schemes?.test(p.text)).map((p) => ({ text: p.text, ids: p.ids.filter((i) => g.rec.has(i) && !['country', 'industry', 'section', 'step'].includes(g.rec.get(i)!.type)) })).filter((p) => p.ids.length)
  if (!anchors.length || anchors.length > 2) return null
  const rels = kind.types[0] === 'usecase' ? VERBS.find(([rx]) => rx.test(question))?.[1] : undefined
  const sets = anchors.map((a) => {
    const out = new Set<string>()
    for (const id of a.ids)
      for (const [rel, b] of g.near.get(id) ?? []) {
        const r = g.rec.get(b)
        if (r && kind.types.includes(r.type) && (!rels || rels.includes(rel))) out.add(b)
        // the vendors behind the products that support an algorithm
        if (kind.types[0] === 'vendor' && rel === 'supports' && r?.type === 'product')
          for (const [rel2, v] of g.near.get(b) ?? []) if (rel2 === 'made_by' && g.rec.get(v)?.type === 'vendor') out.add(v)
      }
    return out
  })
  const cert = /\bfips[- ]?140|cmvp\b/i.test(question) ? /FIPS 140/ : /\bcavp|acvp\b/i.test(question) ? /ACVP/ : /\bcommon criteria\b/i.test(question) ? /Common Criteria/ : null
  const found = [...sets[0]].filter((i) => sets.every((s) => s.has(i))).map((i) => g.rec.get(i)!)
    .filter((r) => !cert || r.type !== 'certification' || cert.test(field(r, 'cert_type'))).sort(byName)
  if (!found.length) return null
  const degree = (r: KnowledgeRecord) => (g.near.get(r.id) ?? []).length
  if (['standard', 'module', 'usecase', 'person'].includes(kind.types[0])) found.sort((a, b) => degree(b) - degree(a) || byName(a, b))
  const about = anchors.map((a) => g.rec.get(a.ids[0])!.label).join(' and ')
  const shown = found.slice(0, CAP)
  const byType = kind.types[0] === 'certification'
    ? ` By type: ${Object.entries(found.reduce<Record<string, number>>((n, r) => ({ ...n, [field(r, 'cert_type')]: (n[field(r, 'cert_type')] ?? 0) + 1 }), {})).map(([t, n]) => `${t === 'ACVP' ? 'algorithm validation (CAVP/ACVP)' : t} ${n}`).join(', ')}.` : ''
  const value = `The Hub links ${found.length} ${found.length === 1 ? kind.one : kind.many} to ${about}${count ? '' : `: ${shown.map((r) => r.label).join('; ')}${found.length > shown.length ? `; and ${found.length - shown.length} more` : ''}`}.${byType}${caveat(left)}`
  const lead = g.rec.get(anchors[0].ids[0])!
  return {
    id: lead.id, field: 'linked_records', value, deepLink: lead.link, rowTitle: lead.label, rowExtract: lead.extract ?? '',
    moreRows: shown.map((r) => ({ id: r.id, extract: r.extract ?? '' })),
    comparison: { labelHeader: kind.one.charAt(0).toUpperCase() + kind.one.slice(1), columns: ['What the Hub records'],
      rows: shown.map((r) => ({ label: r.label, cells: [{ value: cut(DETAIL[r.type]?.(r) || r.extract || 'Not recorded'), source: r.id }] })) },
  }
}

// ---------------------------------------------------------------- one recorded value of one record
const ASKED: [rx: RegExp, types: string[], fields: string[], what: string][] = [
  [/\b(?:fips|validated|validation|certified)\b/i, ['product'], ['fips_validated'], 'FIPS validation'],
  [/\b(?:latest|current|newest) (?:recorded )?version\b/i, ['product'], ['latest_version'], 'latest version recorded'],
  [/\b(?:open[- ]source|licen[cs]ed?)\b/i, ['product'], ['license_type'], 'licence'],
  [/\b(?:deadline|by when|when must|when do)\b/i, ['guidance', 'framework'], ['deadline'], 'deadline'],
  [/\b(?:who enforces|enforce[sd]?|enforcement)\b/i, ['guidance', 'framework'], ['enforcement_body'], 'enforced by'],
  [/\b(?:require|requires|mandate|mandates)\b.*\b(?:pqc|post-?quantum|quantum)/i, ['guidance', 'framework'], ['requires_pqc', 'deadline'], 'asks for post-quantum cryptography'],
  [/\b(?:who (?:wrote|published|publishes|authored)|authors? of)\b/i, ['standard', 'document', 'guidance', 'framework'], ['authors_or_organization'], 'authors or organisation'],
  [/\b(?:when was|publication date|published)\b/i, ['standard', 'document', 'guidance', 'framework'], ['initial_publication_date', 'last_update_date'], 'published'],
  [/\b(?:status|final|finali[sz]ed|draft)\b/i, ['standard', 'document', 'guidance', 'framework'], ['document_status', 'last_update_date'], 'status'],
  [/\b(?:headquarter\w*|based|which country)\b/i, ['vendor'], ['hq_country'], 'home country'],
  [/\b(?:who does|work for|works for|affiliation|employer)\b/i, ['person'], ['Organization', 'Role'], 'organisation and role'],
]
const FIELD_WORDS = 'when was what which who is are the latest current newest version recorded status final finalized finalised draft published publishes wrote authored author authors publication date validated validation certified fips 140 140-3 module open source licence license licensed deadline must enforces enforced enforcement headquartered based country work works working affiliation employer yet'.split(' ')

function oneValue(g: Graph, known: NamedPart[], question: string, bare: string, nameWords: string[]): LinkHit | null {
  for (const [rx, types, fields, what] of ASKED) {
    if (!rx.test(bare)) continue
    const recs = [...new Set(known.flatMap((p) => p.ids))].map((i) => g.rec.get(i)).filter((r): r is KnowledgeRecord => Boolean(r && types.includes(r.type)))
    if (recs.length !== 1) continue
    if (unused(question, [...nameWords, ...FIELD_WORDS]).length) continue
    const r = recs[0]
    const said = fields.map((f) => [f, f === 'requires_pqc' ? (ASKS[field(r, f)] ?? '') : field(r, f)] as const).filter(([, v]) => v)
    if (!said.length || (fields[0] !== said[0][0] && fields[0] !== 'initial_publication_date')) continue
    const extra: Record<string, string> = { last_update_date: 'last updated', deadline: 'deadline', Role: 'role' }
    const value = `${r.label}, ${what}: ${said.map(([f, v], i) => (i ? `${extra[f] ?? f}: ${v}` : v)).join('; ')}.`.replace(/\.\.$/, '.')
    return { id: r.id, field: fields[0], value, deepLink: r.link, rowTitle: r.label, rowExtract: r.extract ?? '', moreRows: [],
      single: true }
  }
  return null
}

// ---------------------------------------------------------------- the question
const PQC = /\b(?:pqc|post-?quantum|quantum[- ](?:safe|resistant|ready|proof))\b/i
/** A bare language or platform word that several products carry ("Java", "Python", "Go"). */
const PLATFORM = /\b(?:in|for|on)\s+(python|java|rust|golang|node\.?js|javascript|typescript|c\+\+|c#|\.net|swift|kotlin|php|ruby|android|ios|windows|linux|macos)\b|\b(python|java|rust|golang|node\.?js|javascript|typescript|\.net)\s+(?:librar|crate|package|module)/i

export function queryLinks(
  question: string,
  core: KnowledgeCore,
  parts: NamedPart[],
  filters: { industries: { cue: string; match: string[] }[]; places: { cue: string; match: string[] }[] }
): LinkHit | null {
  const q = question.trim()
  if (!q || q.split(/\s+/).length > 28) return null
  const g = graphOf(core)
  // "a legal deadline" asks about the law, not about the legal profession
  if (/\blegal(?:ly)?\s+(?:deadlines?|requirements?|obligations?|mandates?|required|binding|bound)\b/i.test(q)) {
    filters = { ...filters, industries: filters.industries.filter((f) => !f.match.some((m) => /^legal/i.test(m))) }
    parts = parts.filter((p) => !/^legal/i.test(p.text))
  }
  // the noun of the kind ("lessons") is not a name, even where a section is titled that way
  const noun = (t: string) => KINDS.some((k) => k.rx.exec(t)?.[0].length === t.length)
  const known = parts.filter((p) => p.ids.some((i) => g.rec.has(i)) && !noun(p.text.trim()))
  const nameWords = known.map((p) => p.text)
  // the question without its names: "open source" in "Caliptra (Open-source Root of Trust)" asks for nothing
  const bare = withoutNames(q, nameWords)
  const cues = [...filters.industries, ...filters.places].map((f) => f.cue)
  const listy = LIST_OPENER.test(q)
  const count = /\bhow\s+many\b/i.test(q)

  if (COMPARE.test(q) && known.length >= 2 && !/\bwhy\b|\bshould\b/i.test(q)) {
    const left = unused(q, [...nameWords, ...cues])
    const hit = left.length <= 1 ? comparisonOf(g, known, left) : null
    if (hit) return hit
  }
  if (NOT_FOR_LINKS.test(q.replace(/\b(?:latest|current) version\b/i, ''))) return null

  const either = /\bor\b/i.test(q)
  const algParts = known.filter((p) => algorithmsOf(g, p.ids).size)
  const algs = new Set(algParts.flatMap((p) => [...algorithmsOf(g, p.ids)]))
  const algLabel = [...new Set(algParts.map((p) => g.rec.get([...algorithmsOf(g, p.ids)][0])!.label))].join(either ? ' or ' : ' and ')
  const what = algs.size ? `${algLabel} support` : 'post-quantum support'

  // one product, yes or no
  const productParts = known.filter((p) => p.ids.some((i) => g.rec.get(i)?.type === 'product'))
  if (YES_NO.test(q) && productParts.length === 1 && (algs.size || PQC.test(q)) && algParts.length <= 1 && /\b(?:support\w*|use|uses|using|have|has|offer\w*|implement\w*|ready|safe|resistant|include\w*|do|issue\w*|generate\w*|negotiate\w*)\b/i.test(q)) {
    const ps = productParts[0].ids.map((i) => g.rec.get(i)).filter((r): r is KnowledgeRecord => r?.type === 'product')
    const left = unused(q, [...nameWords, ...cues])
    if (ps.length === 1 && !left.length) return productYesNo(g, ps[0], algs, what, left)
  }
  const single = oneValue(g, known, q, bare, nameWords)
  if (single) return single
  // who made or published something is the record's own link, read elsewhere
  if (!listy || OWNER.test(bare)) return null

  if (/^\s*(?:which|what|how\s+many)\s+(?:countries|governments|nations)\b/i.test(q) && (PQC.test(q) || /quantum/i.test(q)))
    return countriesByRule(g, unused(q, [...nameWords, ...cues, 'countries', 'governments', 'nations', 'told', 'people', 'switch', 'deadline', 'deadlines', 'rules', 'issued', 'guidance']).slice(0, 2))

  const kinds = KINDS.map((k) => ({ k, m: k.rx.exec(k.many === 'certificates' ? q : bare) })).filter((x): x is { k: Kind; m: RegExpExecArray } => Boolean(x.m))
  // the thing asked for stands first: "which libraries ...", not "... in the TLS protocol"
  const asked = kinds.sort((a, b) => a.m.index - b.m.index || b.m[0].length - a.m[0].length)[0]
  if (!asked) return null
  const kind = asked.k
  const usedWords = [...nameWords, ...cues, asked.m[0]]
  const scope = scopeOf(g, known, filters)

  const namesRule = known.some((p) => p.ids.some((i) => ['guidance', 'framework'].includes(g.rec.get(i)?.type ?? '')))
  if (kind.types.includes('guidance') && !kind.types.includes('standard') && !namesRule && (scope.places.length || scope.industries.length)) {
    const left = unused(q, [...usedWords, ...kinds.map((x) => x.m[0]), 'hospital', 'bank'])
    if (left.length <= 2) { const hit = scopedRules(g, kind, scope, q, left); if (hit) return hit }
  }
  if (kind.many === 'conferences and meetings') {
    const left = unused(q, [...usedWords, 'upcoming', 'next', 'held', 'place'])
    return left.length <= 1 ? meetings(g, scope, left) : null
  }
  if (kind.types[0] === 'product') {
    if (!algs.size && !PQC.test(q)) return null
    const m = PLATFORM.exec(q)
    const LANGUAGE = /\b(?:python|java|rust|golang|javascript|typescript|swift|kotlin|php|ruby|c\+\+|c#)(?![a-z0-9])/gi
    const several = [...new Set(q.match(LANGUAGE)?.map((x) => x.toLowerCase()))]
    const platforms = several.length > 1 ? (q.match(LANGUAGE) ?? []) : [m?.[1] ?? m?.[2] ?? ''].filter(Boolean)
    const left = unused(q, [...usedWords, ...platforms, ...kinds.map((x) => x.m[0])])
    if (left.length > 2) return null
    // a named product or document beside the kind is a condition the catalogue does not state
    const other = known.filter((p) => !algParts.includes(p) && !p.ids.some((i) => ['vendor', 'term'].includes(g.rec.get(i)?.type ?? '')))
    if (other.length) return null
    return productList(g, kind, known, either ? [algs] : algParts.map((p) => algorithmsOf(g, p.ids)), platforms, what, algLabel, left, count)
  }
  const left = unused(q, [...usedWords, 'validated', 'certified'])
  if (left.length > 1 || !known.length) return null
  return linkedList(g, kind, known, q, left, count)
}
