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
  const combined = `${sourceId} ${edition}`

  const rfc = /^RFC[- ](\d{4,5})\b/i.exec(sourceId)
  if (rfc) return `RFC ${rfc[1]}`

  const fips = /^FIPS[- ](\d{3}(?:-\d)?)\b/i.exec(sourceId)
  if (fips) return `FIPS ${fips[1]}`

  if (/^NIST[- ](?:NCCoE[- ])?SP[- ]/i.test(sourceId)) {
    const rest = sourceId.replace(/^NIST[- ](?:NCCoE[- ])?SP[- ]/i, '')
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

  const nistIr = /^NIST[- ]IR[- ](\d{4,5}[A-Za-z]?)\b/i.exec(sourceId)
  if (nistIr) return `NIST IR ${nistIr[1]}`

  const cswp = /^NIST[- ]CSWP[- .](\d{1,3})\b/i.exec(sourceId)
  if (cswp) return `NIST CSWP ${cswp[1]}`

  const omb = /^OMB[- ]M[- ](\d{2}-\d{2})\b/i.exec(sourceId)
  if (omb) return `OMB M-${omb[1]}`

  const etsi = /^ETSI[- ](TS|TR|GR|EN)[- ](\d{3})[- ](\d{3})\b/i.exec(sourceId)
  if (etsi) {
    const after = sourceId.slice(etsi[0].length)
    const partMatch = /^[- ](\d{1,2})\b/.exec(after)
    return `ETSI ${etsi[1].toUpperCase()} ${etsi[2]} ${etsi[3]}${partMatch ? `-${partMatch[1]}` : ''}`
  }

  const bsi = /^BSI[- ]TR[- ]([0-9-]{4,12})\b/i.exec(sourceId)
  if (bsi) return `BSI TR-${bsi[1]}`

  const iso = /^ISO[- /]IEC[- ](\d{4,6})\b/i.exec(sourceId)
  if (iso) {
    const after = sourceId.slice(iso[0].length)
    const partMatch = /^-(\d{1,3})\b/.exec(after)
    return `ISO/IEC ${iso[1]}${partMatch ? `-${partMatch[1]}` : ''}`
  }

  const eo = /\bExecutive Order (\d{4,5})\b/i.exec(combined)
  if (eo) return `EO ${eo[1]}`

  const nsaPp = /\b(PP-\d{2}-\d{4})\b/i.exec(combined)
  if (nsaPp) return `NSA ${nsaPp[1]}`

  if (/^draft-/i.test(sourceId)) {
    return sourceId.length <= 30 ? sourceId : `${sourceId.slice(0, 27)}…`
  }

  const humanized = sourceId.replace(/-/g, ' ').replace(/\s+/g, ' ').trim()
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

function stripTrailingPageRef(locator: string): string {
  const pdfIdx = locator.toLowerCase().indexOf('pdf p')
  const trimmedPdf = pdfIdx >= 0 ? locator.slice(0, pdfIdx).replace(/,\s*$/, '') : locator
  return trimmedPdf.replace(/,\s*p(?:ages?|p\.)\s*[\d–-]+$/i, '').trim()
}

function shortLocator(locator: string): string {
  const withoutPage = stripTrailingPageRef(locator)
  if (!withoutPage || /^(?:whole document|news release)/i.test(withoutPage)) return ''

  const cleanedPrefix = withoutPage.replace(/^Announcement\s+/i, '')
  const secWord = /^(?:Section|Clause)\s+(\S+)/i.exec(cleanedPrefix)
  if (secWord) {
    const token = secWord[1].replace(/[,:;.)]+$/, '')
    if (/^\d[\d.A-Za-z]*$/.test(token)) return `§${token}`
  }

  const firstToken = withoutPage.split(/\s+/)[0]?.replace(/[,:;.)]+$/, '') ?? ''
  if (/^\d+\.\d[\d.]*$/.test(firstToken)) return `§${firstToken}`

  const action = /^Action\s+(\d{1,3})\b/i.exec(withoutPage)
  if (action) return `Action ${action[1]}`

  const cleanedAppendix = withoutPage.replace(/^Appendix,?\s*/i, '')
  const table = /^Table\s+([0-9IVX]{1,6})\b/i.exec(cleanedAppendix)
  if (table) return `Table ${table[1]}`

  if (/^Abstract\b/i.test(withoutPage)) return 'Abstract'
  if (/^Introduction\b/i.test(withoutPage)) return 'Intro'

  const firstPart = withoutPage.split(/[,;]/)[0]?.trim() ?? ''
  if (firstPart.length > 0 && firstPart.length <= 16 && !/^Paragraph\b/i.test(firstPart)) {
    return firstPart
  }
  return ''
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
