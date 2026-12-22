// SPDX-License-Identifier: AGPL-3.0-only

function normalizeNistSpSuffix(code: string): string {
  return code
    .split('-')
    .reduce<string[]>((parts, token) => {
      if (parts.length > 0 && /^(?:Pt|R)\d+$/i.test(token)) {
        const last = parts.pop()!
        parts.push(`${last} ${token}`)
      } else {
        parts.push(token)
      }
      return parts
    }, [])
    .join('-')
}

function shortDocLabel(sourceId: string, edition: string): string {
  const cleanId = sourceId.trim()
  const cleanEdition = edition.trim()
  const combined = `${cleanId} ${cleanEdition}`.trim()
  if (!combined) return 'Source'

  const rfc = /^RFC[- ](\d{4,5})\b/i.exec(cleanId)
  if (rfc) return `RFC ${rfc[1]}`

  const fips = /^FIPS[- ](\d{3}(?:-\d)?)\b/i.exec(cleanId)
  if (fips) return `FIPS ${fips[1]}`

  if (/^NIST[- ](?:NCCoE[- ])?SP[- ]/i.test(cleanId)) {
    const rest = cleanId.replace(/^NIST[- ](?:NCCoE[- ])?SP[- ]/i, '')
    const tokens = rest.split('-')
    if (tokens.length >= 2 && /^\d{3,4}$/.test(tokens[0]) && /^[0-9A-Za-z]+$/.test(tokens[1])) {
      const taken = [tokens[0], tokens[1]]
      for (let i = 2; i < tokens.length; i++) {
        // eslint-disable-next-line security/detect-object-injection -- bounded loop index
        if (/^(?:Pt|R)\d+$/i.test(tokens[i])) taken.push(tokens[i])
        else break
      }
      return `NIST SP ${normalizeNistSpSuffix(taken.join('-'))}`
    }
  }

  const nistIr = /^NIST[- ]IR[- ](\d{4,5}[A-Za-z]?)\b/i.exec(cleanId)
  if (nistIr) return `NIST IR ${nistIr[1]}`

  const cswp = /^NIST[- ]CSWP[- .](\d{1,3})\b/i.exec(cleanId)
  if (cswp) return `NIST CSWP ${cswp[1]}`

  const omb = /^OMB[- ]M[- ](\d{2}-\d{2})\b/i.exec(cleanId)
  if (omb) return `OMB M-${omb[1]}`

  const etsi = /^ETSI[- ](TS|TR|GR|EN)[- ](\d{3})[- ](\d{3})\b/i.exec(cleanId)
  if (etsi) {
    const after = cleanId.slice(etsi[0].length)
    const partMatch = /^[- ](\d{1,2})\b/.exec(after)
    return `ETSI ${etsi[1].toUpperCase()} ${etsi[2]} ${etsi[3]}${partMatch ? `-${partMatch[1]}` : ''}`
  }

  const bsi = /^BSI[- ]TR[- ]([0-9-]{4,12})\b/i.exec(cleanId)
  if (bsi) return `BSI TR-${bsi[1]}`

  const iso = /^ISO[- /]IEC[- ](\d{4,6})\b/i.exec(cleanId)
  if (iso) {
    const after = cleanId.slice(iso[0].length)
    const partMatch = /^-(\d{1,3})\b/.exec(after)
    return `ISO/IEC ${iso[1]}${partMatch ? `-${partMatch[1]}` : ''}`
  }

  const eo = /\bExecutive Order (\d{4,5})\b/i.exec(combined)
  if (eo) return `EO ${eo[1]}`

  const nsaPp = /\b(PP-\d{2}-\d{4})\b/i.exec(combined)
  if (nsaPp) return `NSA ${nsaPp[1]}`

  if (/^draft-/i.test(cleanId)) {
    return cleanId.length <= 30 ? cleanId : `${cleanId.slice(0, 27)}…`
  }

  const source = cleanId || cleanEdition
  const humanized = source.replace(/-/g, ' ').replace(/\s+/g, ' ').trim()
  if (!humanized) return 'Source'
  if (humanized.length <= 26) return humanized
  const words = humanized.split(' ')
  let acc = ''
  for (const w of words) {
    const next = acc ? `${acc} ${w}` : w
    if (next.length > 24 && acc.length > 0) break
    acc = next
  }
  return `${acc}…`
}

/** Extract trailing or standalone PDF/page number token when no section/table token matched. */
function extractPageToken(raw: string): string {
  const m =
    /\bPDF\s+(pp?\.\s*[\d–-]+|pages?\s+[\d–-]+)/i.exec(raw) ??
    /\b(pp?\.\s*[\d–-]+|pages?\s+[\d–-]+)/i.exec(raw)
  if (!m) return ''
  return m[1]
    .replace(/^pages\s+/i, 'pp. ')
    .replace(/^page\s+/i, 'p. ')
    .replace(/\s+/g, ' ')
    .trim()
}

function stripPageClauses(raw: string): string {
  return raw
    .replace(/\(\s*PDF\s+pp?\.\s*[\d–-]+\s*\)/gi, '')
    .replace(/\(\s*PDF\s+pages?\s+[\d–-]+\s*\)/gi, '')
    .replace(/\(\s*pp?\.\s*[\d–-]+\s*\)/gi, '')
    .replace(/\(\s*pages?\s+[\d–-]+\s*\)/gi, '')
    .replace(/,\s*PDF\s+pp?\.\s*[\d–-]+[^;,]*/gi, '')
    .replace(/\bPDF\s+pp?\.\s*[\d–-]+[^;,]*/gi, '')
    .replace(/,\s*PDF\s+pages?\s+[\d–-]+[^;,]*/gi, '')
    .replace(/\bPDF\s+pages?\s+[\d–-]+[^;,]*/gi, '')
    .replace(/,\s*pp?\.\s*[\d–-]+$/i, '')
    .replace(/,\s*pages?\s+[\d–-]+$/i, '')
    .replace(/^pp?\.\s*[\d–-]+\s+/i, '')
    .trim()
}

function cleanIdentifierToken(token: string): string {
  let cleaned = token.replace(/^[,:;.(]+|[,:;.]+$/g, '')
  while (cleaned.endsWith(')') && !cleaned.includes('(')) {
    cleaned = cleaned.slice(0, -1).replace(/[,:;.]+$/g, '')
  }
  return cleaned
}

function isDottedAlnum(token: string): boolean {
  return /^[0-9A-Za-z][0-9A-Za-z.-]*$/.test(token) && !token.endsWith('.') && !token.endsWith('-')
}

function isControlId(token: string): boolean {
  return /^[A-Z]{2}-\d+$/.test(token) || /^[A-Z]{2}-\d+\(\d+\)$/.test(token)
}

function isSectionIdentifier(token: string): boolean {
  if (!token || token.startsWith('"') || token.startsWith('“')) return false
  if (isControlId(token)) return true
  if (/^\d[\d.A-Za-z-]*$/.test(token)) return !token.endsWith('.')
  if (/^[IVXLCDM]+$/i.test(token)) return true
  if (/^[IVXLCDM]+\.[0-9A-Za-z.]+$/i.test(token)) return !token.endsWith('.')
  if (/^[A-Z]\.[0-9A-Za-z.]+$/.test(token)) return !token.endsWith('.')
  return false
}

function isNumericDotted(token: string): boolean {
  if (!/^\d[\d.]*[A-Za-z]?$/.test(token) || !token.includes('.')) return false
  return !token.startsWith('.') && !token.endsWith('.') && !token.includes('..')
}

function isFrameworkTask(token: string): boolean {
  return /^[A-Z]{2,4}\.\d[\d.]*$/.test(token) && !token.endsWith('.') && !token.includes('..')
}

/** Extract one concise locator token from a single semicolon-separated citation clause. */
function parseOneClause(rawClause: string): string {
  const trimmed = rawClause.trim()
  if (!trimmed) return ''
  if (/^(?:whole document|entire document)\b/i.test(trimmed)) return ''
  if (/^news release\b/i.test(trimmed) && /no pdf page/i.test(trimmed)) return ''

  const withoutPage = stripPageClauses(trimmed)
  if (!withoutPage) {
    return extractPageToken(trimmed)
  }

  // Explicit `§X.Y` anywhere in the clause (e.g. "PDF p.7, §6.2" or "p.21 §5.2")
  const explicitSec = /§\s*([0-9A-Za-z][0-9A-Za-z.-]*)/.exec(withoutPage)
  if (explicitSec) return `§${cleanIdentifierToken(explicitSec[1])}`

  const cleanedPrefix = withoutPage.replace(/^Announcement\s+/i, '')
  const words = cleanedPrefix.split(/\s+/)
  const firstWord = words[0] ?? ''
  const secondTok = cleanIdentifierToken(words[1] ?? '')

  // Section / Clause: arabic ("3.2.1.4"), roman/lettered ("II.A", "IV", "D.S"), or control ("CM-8(10)")
  if (/^(?:Sections?|Clauses?)$/i.test(firstWord) && isSectionIdentifier(secondTok)) {
    return `§${secondTok}`
  }

  const rawWords = withoutPage.split(/\s+/)
  const rawFirst = rawWords[0] ?? ''
  const rawSecond = cleanIdentifierToken(rawWords[1] ?? '')

  // Appendix / Annex (including dotted sub-sections like "Appendix D.2", "Appendix B.2.1", "Annex A")
  if (/^(?:Appendix|Annex)$/i.test(rawFirst) && /^[A-Z0-9][0-9A-Za-z.]*$/i.test(rawSecond)) {
    return `App. ${rawSecond}`
  }
  if (/^Appendix,/i.test(rawFirst)) {
    const inner = parseOneClause(withoutPage.slice(withoutPage.indexOf(',') + 1))
    if (inner) return inner
  }

  // Table / Figure (preserving dotted numbers like "Table 3.3", "Table 2.7", "Table 4b", "Tables 4–9")
  if (
    /^Tables?$/i.test(rawFirst) &&
    /^[0-9IVXLCDM][0-9A-Za-z.–-]*$/i.test(rawSecond) &&
    (/\d/.test(rawSecond) || /^[IVXLCDM]+$/i.test(rawSecond))
  ) {
    return `Table ${rawSecond}`
  }

  if (
    /^(?:Figures?|Figs?\.)$/i.test(rawFirst) &&
    /^[0-9IVXLCDM][0-9A-Za-z.–-]*$/i.test(rawSecond) &&
    (/\d/.test(rawSecond) || /^[IVXLCDM]+$/i.test(rawSecond))
  ) {
    return `Fig. ${rawSecond}`
  }

  // Article / Recital / Rule / Action / Activity / Step / Paragraph
  if (/^Articles?$/i.test(rawFirst) && /^\d+[A-Za-z0-9()]*$/.test(rawSecond)) {
    return `Art. ${rawSecond}`
  }

  if (/^Recitals?$/i.test(rawFirst)) {
    const recRaw = (rawWords[1] ?? '').replace(/[,:;]+$/g, '')
    if (/^\(?\d+\)?$/.test(recRaw)) return `Recital ${recRaw}`
  }

  if (
    /^(?:Action|Activity|Step|Requirement)$/i.test(rawFirst) &&
    isDottedAlnum(rawSecond) &&
    /^\d/.test(rawSecond)
  ) {
    return `${rawFirst} ${rawSecond}`
  }

  if (/^Paragraphs?$/i.test(rawFirst) && /^\d+[0-9A-Za-z()]*$/.test(rawSecond)) {
    return `¶${rawSecond}`
  }

  // Bare dotted section or framework task/control at start ("6.1.5.1", "PS.2.1", "SA-11(8)")
  const firstTok = cleanIdentifierToken(rawFirst)
  if (isNumericDotted(firstTok)) {
    const joiner = (rawWords[1] ?? '').toLowerCase()
    const thirdTok = cleanIdentifierToken(rawWords[2] ?? '')
    if ((joiner === 'and' || joiner === 'to') && isNumericDotted(thirdTok)) {
      return `§${firstTok}–${thirdTok}`
    }
    return `§${firstTok}`
  }
  if (isFrameworkTask(firstTok) || isControlId(firstTok)) {
    return firstTok
  }

  if (/^Abstract\b/i.test(withoutPage)) return 'Abstract'
  if (/^Introduction\b/i.test(withoutPage)) return 'Intro'
  if (/^Executive\s+Summary\b/i.test(withoutPage)) return 'Exec. Summary'

  // Section "Quoted Heading"
  const quotedSec = /^Section\s+["“]([^"”]+)["”]/i.exec(withoutPage)
  if (quotedSec) {
    const q = quotedSec[1].trim()
    return q.length <= 24 ? q : `${q.slice(0, 22).trimEnd()}…`
  }

  // Fallback: concise heading/clause label (or items/page reference if starting with verbose "Paragraph...")
  const page = extractPageToken(trimmed)
  if (/^Paragraph\b/i.test(withoutPage)) {
    const itemsIdx = withoutPage.search(/\bitems?\s+\(/i)
    if (itemsIdx >= 0) {
      const tail = withoutPage.slice(itemsIdx).replace(/^items?\s+/i, '')
      const clauseHead = tail.split(/[;,]/)[0] ?? ''
      const lastParen = clauseHead.lastIndexOf(')')
      if (lastParen > 0 && /^\([0-9a-z]+\)/i.test(clauseHead)) {
        return `items ${clauseHead
          .slice(0, lastParen + 1)
          .replace(/\s+/g, ' ')
          .trim()}`
      }
    }
    return page
  }

  const cleanClause =
    withoutPage
      .replace(/\$\{[^}]+\}/g, '')
      .split(',')[0]
      ?.replace(/\s+/g, ' ')
      .trim() ?? ''

  if (!cleanClause) return page
  if (cleanClause.length <= 26) return cleanClause
  const clauseWords = cleanClause.split(' ')
  let acc = ''
  for (const w of clauseWords) {
    const next = acc ? `${acc} ${w}` : w
    if (next.length > 24 && acc.length > 0) break
    acc = next
  }
  return page ? `${acc}… (${page})` : `${acc}…`
}

function shortLocator(locator: string): string {
  const trimmed = locator.trim()
  if (!trimmed) return ''

  // Split multi-locators on `;` (and `, and Action ...` / ` and Section ...`)
  const rawClauses = trimmed
    .split(
      /\s*;\s*|\s*,?\s+and\s+(?=(?:Section|Clause|Appendix|Annex|Table|Figure|Article|Action|Paragraph)\s)/i
    )
    .map((s) => s.trim())
    .filter(Boolean)

  const seen = new Set<string>()
  const parts: string[] = []
  for (const clause of rawClauses) {
    const parsed = parseOneClause(clause)
    if (parsed && !seen.has(parsed)) {
      seen.add(parsed)
      parts.push(parsed)
    }
  }

  if (parts.length === 0) return ''
  if (parts.length <= 2) return parts.join(', ')
  return `${parts[0]}, ${parts[1]} +${parts.length - 2}`
}

/** Format a compact inline footnote badge label such as `NIST SP 800-175B §3.2`. */
export function formatInlineCitationLabel(
  sourceId: string,
  edition: string,
  locator: string
): string {
  const doc = shortDocLabel(sourceId, edition)
  const loc = shortLocator(locator)
  if (!loc) return doc
  return loc.startsWith('§') ? `${doc} ${loc}` : `${doc} · ${loc}`
}
