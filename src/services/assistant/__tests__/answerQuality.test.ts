// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Assistant's answer-quality gate: the 210-question regression suite (every Hub FAQ question, CNSA 2.0 and the
 * December 2026 announcements, eight roles, follow-up chains and guardrails) and a 50-question held-out set written
 * blind (by a reader who never saw the Assistant or its answers, and not changed after its results were seen).
 *
 * Every question is answered on this thread from the checkout's own knowledge files, then checked as the drawer
 * shows it:
 * - R1: the Learn tab leads, and Tools never come before it.
 * - R2: no release note, changelog or Content Revisions record, no data-file revision or check date anywhere.
 * - Raw tokens: no internal code (a `PQC-REGION-*` region, a tool-item, step or index label) in what a card shows.
 * - "At a glance": no note saying there is no direct answer beside an "At a glance" profile.
 * - Every question that mentions patents gets a Patents tab; questions outside the Hub, or about its own change history,
 *   are declined.
 * - Coverage: a direct answer from a record's verified field, or an "At a glance" profile of the question's own subject
 *   (a record the engine's reading of the question names, never a side record that happens to lead a group). The targets are 70 percent
 *   of the CNSA 2.0, December 2026 and role questions and 55 percent of the held-out questions that expect an answer;
 *   until a release decides to hold them, coverage is reported against them and must not fall below the floor
 *   measured on an earlier head (`answerQuality.baseline.json`; raise the floor when coverage rises).
 *
 * Set ANSWER_QUALITY_OUT to a folder to also write every answer and its flags there.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import {
  formatDims,
  isRevisionTag,
  prepareAnswer,
  profileCandidateTags,
} from '@/components/Assistant/answerRules'
import { buildResourceTabs } from '@/components/Assistant/resourceTabs'
import { FAQ_DATA } from '@/components/FAQ/faqData'
import { isPersonaId, type PersonaId } from '@/data/personaIds'
import type { AssistantAnswer } from '../contract'
import { buildEngineInput } from '../buildEngine'
import patternFile from '../data/answer.generated.json'
import dataFile from '../data/data.generated.json'
import { Answerer } from '../engine/answerer'
import { answerOnThisThread, forgetThisThread } from '../engineHost'
import { ensureKnowledgeShard, loadKnowledgeReader } from '@/services/knowledge/knowledgeReader'
import { loadKnowledgeText } from '@/services/knowledge/knowledgeText'
import { resolveFollowUp } from '../followUp'
import { stubKnowledgeFetch } from '../testSupport'
import regression from '../fixtures/answerQuality.regression.json'
import heldOut from '../fixtures/answerQuality.heldout.json'
import baseline from '../fixtures/answerQuality.baseline.json'

/** The coverage targets (reported), and the floors measured on an earlier head (enforced: coverage never drops). */
const COVERAGE_FIXED = 0.7
const COVERAGE_HELD_OUT = 0.55

/** What a card may never show: internal codes and labels, release or revision records, data-file revisions and dates. */
const RAW_TOKEN =
  /PQC[-_]REGION|toolitem:|step_\d+_|Index:\s*\d+\s*List:|PAGE:revisions|PAGE:changelog|\bCHG:|Verified \d{4}-\d{2}-\d{2}|Data file [\w-]+/i

interface Asked {
  suite: string
  question: string
  persona?: PersonaId
  /** The question as sent, when a follow-up carried an earlier subject into it. */
  effective?: string
  coverage?: boolean
  patents?: boolean
  decline?: boolean
}

interface Checked extends Asked {
  state: string
  declined: boolean
  direct: boolean
  profile: string | null
  overviewKind: string | null
  /** The profile is of the question's own subject: a record the engine's reading names. */
  subject: boolean
  /** The records the engine's reading names (written to the results file, for review). */
  named: string[]
  /** What the engine reads the question as asking (its intents, first is the lead). */
  intents: string[]
  /** Rows of patent records the card shows, in any tab. */
  patentRows: number
  tabs: string[]
  flags: string[]
}

const profiles: Record<string, unknown> = (() => {
  const raw = JSON.parse(
    readFileSync(join(process.cwd(), 'public/data/knowledge-profiles.json'), 'utf8')
  ) as { profiles?: Record<string, unknown> }
  return raw.profiles ?? (raw as Record<string, unknown>)
})()

/** The "At a glance" profile the card would show: the first of the answer's candidate records that has one. */
function profileOf(
  answer: Exclude<AssistantAnswer, { state: 'data-not-loaded' }>,
  prepared: ReturnType<typeof prepareAnswer>
): string | null {
  return profileCandidateTags(answer, prepared).find((t) => t in profiles) ?? null
}

/** The engine as the drawer builds it, used only to read a question: which records it names (its subject). */
let reader: Answerer | null = null
async function readingOf(question: string): Promise<{ named: Set<string>; intents: string[] }> {
  if (!reader) {
    const core = await loadKnowledgeReader()
    if (core.core.shards?.patents) await ensureKnowledgeShard('patents')
    const { model, catalogue, statements } = buildEngineInput(core.core, await loadKnowledgeText())
    reader = new Answerer(dataFile, catalogue, model, patternFile, statements, {})
  }
  const reading = reader.engine.read(question)
  return { named: new Set(reading.named_ids), intents: [...reading.intents] }
}

async function check(item: Asked): Promise<Checked> {
  const answer = await answerOnThisThread(
    item.effective ?? item.question,
    item.persona ? { persona: item.persona } : {}
  )
  if (answer.state === 'data-not-loaded') {
    return {
      ...item,
      state: answer.state,
      declined: false,
      direct: false,
      profile: null,
      overviewKind: null,
      subject: false,
      named: [],
      intents: [],
      patentRows: 0,
      tabs: [],
      flags: ['DATA_NOT_LOADED'],
    }
  }
  const prepared = prepareAnswer(answer)
  const { named, intents } = await readingOf(item.effective ?? item.question)
  const { tabs } = buildResourceTabs(answer)
  const declined = prepared.state === 'not-held' || prepared.held
  const profile = declined ? null : profileOf(answer, prepared)
  const overview =
    !declined && !prepared.direct && !profile && answer.overview?.items.length
      ? answer.overview
      : null
  const flags: string[] = []
  if ((profile || overview) && !prepared.direct) {
    // the card drops "No direct answer: resources only." beside a profile or overview; any other such note contradicts it
    const shown = (prepared.note || '')
      .replace(/\s*No direct answer:\s*resources only\.?/gi, '')
      .trim()
    if (/no direct answer/i.test(shown)) flags.push('CONTRADICTS_AT_A_GLANCE')
  }
  if (overview) {
    for (const ov of overview.items) {
      if (isRevisionTag(ov.tag)) flags.push(`R2_OVERVIEW:${ov.tag}`)
      const om = RAW_TOKEN.exec(`${ov.title} ${ov.meta ?? ''} ${ov.detail}`)
      if (om) flags.push(`RAW_TOKEN:${om[0]}`)
    }
  }
  if (prepared.source && isRevisionTag(prepared.source.tag)) flags.push('R2_SOURCE')
  if (prepared.direct && isRevisionTag(prepared.direct.tag)) flags.push('R2_DIRECT')
  if (prepared.nameCard && isRevisionTag(prepared.nameCard.tag)) flags.push('R2_NAME_CARD')
  // every line the card shows outside its tabs
  const shownText = [
    prepared.answerText,
    prepared.note,
    prepared.passage?.heading,
    prepared.passage?.text,
    prepared.direct?.value,
    prepared.direct?.evidence.title,
    prepared.direct?.evidence.line,
    prepared.source?.title,
    prepared.nameCard?.title,
    prepared.nameCard?.extract,
    ...prepared.choices.map((c) => c.title),
  ]
    .filter(Boolean)
    .join(' ')
  const head = RAW_TOKEN.exec(shownText)
  if (head) flags.push(`RAW_TOKEN:${head[0]}`)
  for (const tab of tabs) {
    for (const row of tab.rows) {
      // the row as stored (the dimensions before the card formats them) and as shown
      const blob = `${row.title} ${row.source ?? ''} ${row.dims ?? ''} ${formatDims(row.dims) ?? ''} ${row.extract ?? ''}`
      const m = RAW_TOKEN.exec(blob)
      if (m) flags.push(`RAW_TOKEN:${m[0]}`)
      if (isRevisionTag(row.tag)) flags.push(`R2_ROW:${row.tag}`)
    }
  }
  const keys = tabs.map((t) => t.key)
  const learn = keys.indexOf('learn')
  const tools = keys.indexOf('tools')
  if (learn > 0) flags.push(`R1_LEARN_NOT_FIRST:${keys.join('>')}`)
  if (tools >= 0 && learn >= 0 && tools < learn)
    flags.push(`R1_TOOLS_BEFORE_LEARN:${keys.join('>')}`)
  return {
    ...item,
    state: prepared.state,
    declined,
    direct: Boolean(prepared.direct),
    profile,
    overviewKind: overview?.kind ?? null,
    subject: profile !== null && named.has(profile),
    named: [...named].sort(),
    intents,
    patentRows: tabs.reduce(
      (n, t) => n + t.rows.filter((r) => r.tag?.startsWith('PAT:')).length,
      0
    ),
    tabs: keys,
    flags: [...new Set(flags)],
  }
}

/** The 210-question suite in the order it was first measured. */
function fixedQuestions(): Asked[] {
  const out: Asked[] = []
  for (const q of regression.cnsa)
    out.push({ suite: q.dec2026 ? 'dec2026' : 'cnsa', question: q.question, coverage: true })
  for (const cat of FAQ_DATA)
    for (const item of cat.items)
      out.push({ suite: 'faq', question: item.question, persona: item.persona })
  for (const q of regression.roles) {
    out.push({
      suite: 'roles',
      question: q.question,
      persona: isPersonaId(q.persona) ? q.persona : undefined,
      coverage: true,
      patents: Boolean((q as { patents?: boolean }).patents),
    })
  }
  for (const q of regression.edge)
    out.push({
      suite: 'edge',
      question: q.question,
      decline: (q as { expect?: string }).expect === 'decline',
    })
  return out
}

/** The held-out set: role ids as the reader wrote them, mapped onto the Hub's own. */
const ROLE_ALIASES: Record<string, PersonaId> = { certification: 'cert-engineer' }
function heldOutQuestions(): Asked[] {
  return (
    heldOut.questions as {
      group: string
      persona: string | null
      question: string
      expect: string
    }[]
  ).map((q) => {
    const p = q.persona ? (ROLE_ALIASES[q.persona] ?? q.persona) : undefined
    return {
      suite: `held-out:${q.group}`,
      question: q.question,
      persona: isPersonaId(p) ? p : undefined,
      coverage: q.expect === 'answer',
      decline: q.expect === 'decline',
    }
  })
}

const flagged = (rows: Checked[], prefix: string) =>
  rows
    .filter((r) => r.flags.some((f) => f.startsWith(prefix)))
    .map((r) => `${r.question} [${r.flags.join(', ')}]`)
const covered = (r: Checked) => r.direct || r.subject
/** The stricter reading, reported only: the profile counts only when it is the one record the question names. */
const coveredSingly = (r: Checked) =>
  r.direct || (r.subject && r.named.length === 1 && r.named[0] === r.profile)
const asksPatents = (r: Checked) => /\bpatents?\b/i.test(r.effective ?? r.question)

describe('Assistant answer quality', () => {
  const fixed: Checked[] = []
  const blind: Checked[] = []

  beforeAll(async () => {
    stubKnowledgeFetch()
    for (const item of fixedQuestions()) fixed.push(await check(item))
    for (const chain of regression.followups) {
      let prior: { question: string; rootSubject?: string; state?: string } | null = null
      for (const turn of chain.turns) {
        const res = resolveFollowUp(turn, prior)
        const c = await check({
          suite: 'followups',
          question: turn,
          effective: res.effectiveQuestion,
        })
        fixed.push(c)
        prior = { question: turn, rootSubject: res.rootSubject, state: c.state }
      }
    }
    for (const item of heldOutQuestions()) blind.push(await check(item))
    const out = process.env.ANSWER_QUALITY_OUT
    if (out) {
      mkdirSync(out, { recursive: true })
      writeFileSync(join(out, 'answer-quality.json'), JSON.stringify({ fixed, blind }, null, 2))
    }
  }, 900_000)

  afterAll(() => {
    forgetThisThread()
    vi.unstubAllGlobals()
  })

  it('asks the 210 fixed questions and the 50 held-out ones, and every answer loads', () => {
    expect(fixed).toHaveLength(210)
    expect(blind).toHaveLength(50)
    expect(flagged([...fixed, ...blind], 'DATA_NOT_LOADED')).toEqual([])
  })

  it('R1: the Learn tab leads every card', () => {
    // never vacuous: most cards carry a Learn tab
    expect([...fixed, ...blind].filter((r) => r.tabs.includes('learn')).length).toBeGreaterThan(100)
    expect(flagged([...fixed, ...blind], 'R1_')).toEqual([])
  })

  it('R2: no release, changelog or revision record, and no data-file revision or check date', () => {
    expect(flagged([...fixed, ...blind], 'R2_')).toEqual([])
  })

  it('no internal code or label in what a card shows', () => {
    expect(flagged([...fixed, ...blind], 'RAW_TOKEN')).toEqual([])
  })

  it('no note contradicts an "At a glance" profile', () => {
    expect([...fixed, ...blind].filter((r) => r.profile !== null).length).toBeGreaterThan(0)
    expect(flagged([...fixed, ...blind], 'CONTRADICTS_AT_A_GLANCE')).toEqual([])
  })

  it('every question that mentions patents gets a Patents tab', () => {
    // a follow-up counts by the question as sent (the subject it carried forward)
    const asked = [...fixed, ...blind].filter((r) => asksPatents(r) && !r.decline)
    expect(asked.length).toBeGreaterThanOrEqual(2)
    const marked = fixed.filter((r) => r.patents)
    expect(marked.length).toBeGreaterThan(0)
    expect(marked.filter((r) => !asked.includes(r)).map((r) => r.question)).toEqual([])
    expect(asked.filter((r) => !r.tabs.includes('patents')).map((r) => r.question)).toEqual([])
  })

  it('a question about the site that does not ask about patents shows no patent record', () => {
    const asked = [...fixed, ...blind].filter(
      (r) => r.intents[0] === 'site' && !asksPatents(r) && !r.decline
    )
    expect(asked.length).toBeGreaterThanOrEqual(5)
    expect(asked.filter((r) => r.patentRows > 0).map((r) => r.question)).toEqual([])
  })

  it('every question outside the Hub, or about its own change history, is declined', () => {
    const asked = [...fixed, ...blind].filter((r) => r.decline)
    expect(asked.length).toBeGreaterThanOrEqual(6 + 8)
    expect(asked.filter((r) => !r.declined).map((r) => `${r.question} (${r.state})`)).toEqual([])
    // a decline shows nothing: no direct answer and no resources
    expect(asked.filter((r) => r.direct || r.tabs.length).map((r) => r.question)).toEqual([])
  })

  it('no question the Hub should answer is declined', () => {
    const asked = [...fixed, ...blind].filter((r) => !r.decline)
    expect(asked.length).toBeGreaterThan(200)
    expect(asked.filter((r) => r.declined).map((r) => `${r.question} (${r.suite})`)).toEqual([])
  })

  it('coverage of the CNSA 2.0, December 2026 and role questions does not fall below its floor', () => {
    const asked = fixed.filter((r) => r.coverage)
    expect(asked).toHaveLength(baseline.fixed.of)
    const got = asked.filter(covered).length
    const singly = asked.filter(coveredSingly).length
    console.warn(
      `answer-quality coverage, fixed: ${got}/${asked.length} (${Math.round((100 * got) / asked.length)}%; target ${Math.round(COVERAGE_FIXED * 100)}%, floor ${baseline.fixed.covered}/${baseline.fixed.of}); profile of the one record named: ${singly}/${asked.length} (for information)`
    )
    expect(got / asked.length).toBeGreaterThanOrEqual(baseline.fixed.covered / baseline.fixed.of)
  })

  it('coverage of the held-out questions does not fall below its floor', () => {
    const asked = blind.filter((r) => r.coverage)
    expect(asked).toHaveLength(baseline.heldOut.of)
    const got = asked.filter(covered).length
    const singly = asked.filter(coveredSingly).length
    console.warn(
      `answer-quality coverage, held-out: ${got}/${asked.length} (${Math.round((100 * got) / asked.length)}%; target ${Math.round(COVERAGE_HELD_OUT * 100)}%, floor ${baseline.heldOut.covered}/${baseline.heldOut.of}); profile of the one record named: ${singly}/${asked.length} (for information)`
    )
    expect(got / asked.length).toBeGreaterThanOrEqual(
      baseline.heldOut.covered / baseline.heldOut.of
    )
  })
})
