// SPDX-License-Identifier: AGPL-3.0-only
//
// vpnProof.ts — reads what the two charon daemons logged and answers, per peer, the
// questions the workshop shows as proof: was the post-quantum pre-shared key (RFC 8784)
// used, did a rekey complete, and if the exchange was refused, what did charon say.
// Nothing here is simulated: every field comes from a line a daemon wrote.

export type VpnRole = 'initiator' | 'responder'

export interface ProofLogLine {
  role?: VpnRole
  text: string
}

export interface PeerProof {
  /** "WASM: PPK configured, id=… required=…" */
  ppkConfiguredId: string | null
  ppkRequired: boolean
  /** N(USE_PPK) appeared in an IKE_SA_INIT message this peer sent or received. */
  usePpkNotify: boolean
  /** N(PPK_ID) appeared in an IKE_AUTH message this peer sent or received. */
  ppkIdNotify: boolean
  /** "using PPK for PPK_ID '…'" */
  ppkUsedFor: string | null
  /** "IKE_SA wasm[2] rekeyed between …" → "wasm[2]" */
  ikeSaRekeyed: string | null
  /** "rekeyed CHILD_SA … with …{2} with SPIs …" */
  childSaRekeyed: boolean
  /** The IKE_SA was rekeyed with an additional key exchange (IKE_FOLLOWUP_KE seen). */
  ikeRekeyAdditionalKe: boolean
  /** IKE_SA ESTABLISHED line seen. */
  established: boolean
  /** Lines where this peer verified the OTHER peer ("(myself)" lines are excluded). */
  verifiedMethods: string[]
}

export interface RefusalReason {
  /** Peer whose log line carries the reason. */
  role: VpnRole
  /** The daemon's own line, verbatim. */
  line: string
  /** Plain-English reading of that line. */
  meaning: string
}

function emptyPeer(): PeerProof {
  return {
    ppkConfiguredId: null,
    ppkRequired: false,
    usePpkNotify: false,
    ppkIdNotify: false,
    ppkUsedFor: null,
    ikeSaRekeyed: null,
    childSaRekeyed: false,
    ikeRekeyAdditionalKe: false,
    established: false,
    verifiedMethods: [],
  }
}

export function summarizeVpnRun(logs: ProofLogLine[]): Record<VpnRole, PeerProof> {
  const out: Record<VpnRole, PeerProof> = { initiator: emptyPeer(), responder: emptyPeer() }
  for (const l of logs) {
    if (!l.role) continue
    const p = out[l.role]
    const t = l.text
    let m: RegExpExecArray | null
    if ((m = /WASM: PPK configured, id=(\S+) required=(yes|no)/.exec(t))) {
      p.ppkConfiguredId = m[1]
      p.ppkRequired = m[2] === 'yes'
    }
    if (/(generating|parsed) IKE_SA_INIT (request|response) \d+ \[.*N\(USE_PPK\)/.test(t)) {
      p.usePpkNotify = true
    }
    if (/(generating|parsed) IKE_AUTH (request|response) \d+ \[.*N\(PPK_ID\)/.test(t)) {
      p.ppkIdNotify = true
    }
    if ((m = /using PPK for PPK_ID '([^']*)'/.exec(t))) p.ppkUsedFor = m[1]
    if ((m = /IKE_SA (\S+\[(?!1\])\d+\]) rekeyed between/.exec(t))) p.ikeSaRekeyed = m[1]
    if (/rekeyed CHILD_SA \S+\{\d+\} with SPIs \S+ \S+ with \S+\{\d+\} with SPIs/.test(t)) {
      p.childSaRekeyed = true
    }
    if (/(generating|parsed) IKE_FOLLOWUP_KE (request|response)/.test(t)) {
      p.ikeRekeyAdditionalKe = true
    }
    if (/IKE_SA \S+\[\d+\] established between/.test(t)) p.established = true
    if (!/\(myself\)/.test(t) && (m = /authentication of '[^']+' with (.+) successful/.exec(t))) {
      p.verifiedMethods.push(m[1])
    }
  }
  return out
}

/**
 * Why charon refused the exchange, taken from its own lines. Returns null when no
 * known refusal line was logged (callers must not invent a reason in that case).
 */
export function findRefusal(logs: ProofLogLine[]): RefusalReason | null {
  for (const l of logs) {
    if (!l.role) continue
    if (/PPK required but peer does not support PPK/.test(l.text)) {
      return {
        role: l.role,
        line: l.text,
        meaning:
          'This peer requires a post-quantum pre-shared key, and the other peer did not accept one (its IKE_SA_INIT response carried no USE_PPK notification), so it refused to continue.',
      }
    }
    if (/selected peer config '[^']*' unacceptable: PPK policy mismatch/.test(l.text)) {
      return {
        role: l.role,
        line: l.text,
        meaning:
          'This peer requires a post-quantum pre-shared key, and the other peer did not offer one (it never sent the USE_PPK notification), so the peer configuration was rejected.',
      }
    }
  }
  for (const l of logs) {
    if (!l.role) continue
    if (/PPK_ID '[^']*' (not found|unknown)|no PPK found|PPK .* not found/i.test(l.text)) {
      return {
        role: l.role,
        line: l.text,
        meaning:
          'This peer was asked to use a PPK id it has no secret for, so it could not apply the PPK.',
      }
    }
  }
  for (const l of logs) {
    if (!l.role) continue
    if (/no trusted \S+ public key found for '[^']*'/.test(l.text)) {
      return {
        role: l.role,
        line: l.text,
        meaning:
          'This peer holds no trusted public key that matches the signer of the AUTH payload: the certificate it has for the other peer is not the one that peer signed with.',
      }
    }
  }
  for (const l of logs) {
    if (!l.role) continue
    if (/but MAC mismatched/.test(l.text)) {
      return {
        role: l.role,
        line: l.text,
        meaning:
          'The AUTH payload did not verify: the two peers computed it from different keys. With a PPK in use it is mixed into SK_pi and SK_pr, so different PPK values give this result; a different pre-shared key gives the same message.',
      }
    }
  }
  for (const l of logs) {
    if (!l.role) continue
    if (
      /received AUTHENTICATION_FAILED notify error|signature validation failed|no private key found/.test(
        l.text
      )
    ) {
      return {
        role: l.role,
        line: l.text,
        meaning: 'The other peer (or this one) refused the authentication; see the lines above it.',
      }
    }
  }
  return null
}
