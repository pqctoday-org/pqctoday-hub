// SPDX-License-Identifier: AGPL-3.0-only
// Test-only helper: reads the knowledge files from disk with node:fs; never import it from site code.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { KnowledgeReader } from '@/services/knowledge/knowledgeReader'
import type { KnowledgeCore } from '@/services/knowledge/knowledgeTypes'
import type { KnowledgeTextFile } from '@/services/knowledge/knowledgeText'
import { buildEngineInput } from './buildEngine'
import patternFile from './data/answer.generated.json'
import dataFile from './data/data.generated.json'
import { Answerer } from './engine/answerer'
import { pageTagFor } from './pageTag'

/**
 * How an "Ask Assistant" button is tested (the rule for every button on the site):
 *
 * 1. The button's question comes from a pure function of the record or page it sits on (no state, no fetch), exported so a
 *    test can call it.
 * 2. The question follows the shape of one of the Assistant's intent examples (`intents.intents` in
 *    `data/data.generated.json`): a bare name ("FIPS 203"), rules ("What does CNSA 2.0 require?"), a concept
 *    ("What is ML-KEM?"), a fact ("When is the CNSA 2.0 deadline?"), a source document ("Where can I read ...?"), people,
 *    a list, learning, risk, planning, and so on. A free-form question the engine was not built for is not used.
 * 3. Its test asks the real engine from the page the button is on (`askFromPage(question, page)`) and asserts the intended
 *    intent and the record (or page) the answer should be about (`anchor`).
 *
 * `askFromPage` builds the real Answerer from the checkout's knowledge files once, reads `page` the way the site does
 * (`pageTagFor`), and returns what the question was read as and which record the answer is about: the name card's record,
 * else the direct answer's record, else the closest source. `anchor` is null for choices, a broad or a not-a-fact answer.
 */
const ROOT = process.cwd()
const readJson = <T>(file: string): T =>
  JSON.parse(readFileSync(join(ROOT, 'public/data', file), 'utf8')) as T // eslint-disable-line security/detect-non-literal-fs-filename -- fixed files of this checkout

let loaded: { reader: KnowledgeReader; answerer: Answerer } | null = null

/** The knowledge reader the helper uses (to check a name resolves: `knowledgeReader().lookup(name)`). */
export function knowledgeReader(): KnowledgeReader {
  return load().reader
}

function load(): { reader: KnowledgeReader; answerer: Answerer } {
  if (loaded) return loaded
  const core = readJson<KnowledgeCore>('knowledge-core.json')
  const built = buildEngineInput(core, readJson<KnowledgeTextFile>('knowledge-text.json'))
  loaded = {
    reader: new KnowledgeReader(core),
    answerer: new Answerer(
      dataFile,
      built.catalogue,
      built.model,
      patternFile,
      built.statements,
      {}
    ),
  }
  return loaded
}

export interface AskedFromPage {
  /** What the question was read as (an `intents.intents` name). */
  intent: string
  /** The tag of the record the answer is about, or null. */
  anchor: string | null
  /** The page tag the engine was given for `page` (null when the page is not a record of the model). */
  pageTag: string | null
  /** True when a bare name matched several records (the answer offers choices). */
  choices: boolean
}

/** Asks the real engine `question` from the Hub address (or tag) `page`, as the button would. */
export function askFromPage(question: string, page: string | null = null): AskedFromPage {
  const { reader, answerer } = load()
  const pageTag = pageTagFor(page, reader)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the engine's own untyped result
  const raw = answerer.ask(question, null, null, pageTag, null) as Record<string, any>
  const choices = Boolean(raw.intent === 'name' && raw.choices)
  const anchor = choices
    ? null
    : ((raw.intent === 'name' ? raw.nameCard?.tag : undefined) ??
      raw.direct?.tag ??
      raw.source?.tag ??
      null)
  return { intent: String(raw.intent), anchor: anchor ? String(anchor) : null, pageTag, choices }
}
