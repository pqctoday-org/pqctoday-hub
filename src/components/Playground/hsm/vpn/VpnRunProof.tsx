// SPDX-License-Identifier: AGPL-3.0-only
//
// VpnRunProof — what the two daemons themselves logged about the optional extras of a run:
// the RFC 8784 post-quantum pre-shared key, the timed rekey, and the reason a run was refused.
// Every row is read from a charon log line (see vpnProof.ts); a row stays "not yet" until that
// line exists, so the panel cannot show a success that did not happen.
import React, { useMemo } from 'react'
import { CheckCircle2, CircleDashed, XCircle } from 'lucide-react'
import type { StrongSwanLog } from '@/wasm/strongswan/bridge'
import { findRefusal, summarizeVpnRun, type PeerProof, type VpnRole } from './vpnProof'

export interface VpnRunProofProps {
  logs: StrongSwanLog[]
  ppk: {
    enabled: boolean
    id: string
    initiatorHasSecret: boolean
    responderHasSecret: boolean
    required: boolean
  }
  rekey: { enabled: boolean; secs: number }
  /** Hybrid key exchange: the IKE_SA rekey repeats the additional key exchange. */
  hybrid: boolean
}

const ROLE_LABEL: Record<VpnRole, string> = { initiator: 'Initiator', responder: 'Responder' }
const ROLES: VpnRole[] = ['initiator', 'responder']

function Row({
  testId,
  state,
  children,
}: {
  testId: string
  state: 'ok' | 'pending' | 'bad'
  children: React.ReactNode
}) {
  const Icon = state === 'ok' ? CheckCircle2 : state === 'bad' ? XCircle : CircleDashed
  const tone =
    state === 'ok'
      ? 'text-status-success'
      : state === 'bad'
        ? 'text-status-error'
        : 'text-muted-foreground'
  return (
    <li data-testid={testId} data-state={state} className="flex items-start gap-2 type-small">
      <Icon size={14} className={`${tone} mt-0.5 shrink-0`} aria-hidden="true" />
      <span className="text-foreground">{children}</span>
    </li>
  )
}

export const VpnRunProof: React.FC<VpnRunProofProps> = ({ logs, ppk, rekey, hybrid }) => {
  const peers = useMemo(() => summarizeVpnRun(logs), [logs])
  const refusal = useMemo(() => findRefusal(logs), [logs])
  // In IKEv2 the responder can log "established" before the initiator has verified the
  // responder's AUTH and rejects it, so a run counts as up only when BOTH peers say so.
  const bothEstablished = peers.initiator.established && peers.responder.established
  const refused = !!refusal && !bothEstablished
  if (!ppk.enabled && !rekey.enabled && !refusal) return null

  const hasSecret: Record<VpnRole, boolean> = {
    initiator: ppk.initiatorHasSecret,
    responder: ppk.responderHasSecret,
  }

  const ppkState = (p: PeerProof): 'ok' | 'pending' | 'bad' => {
    if (refused) return 'bad'
    if (p.ppkUsedFor === ppk.id && p.established && bothEstablished) return 'ok'
    return 'pending'
  }

  return (
    <div
      data-testid="vpn-run-proof"
      className="border border-border rounded-lg bg-card p-3 space-y-3"
      role="region"
      aria-label="What the daemons logged"
    >
      <h3 className="type-block-title">What the two daemons logged</h3>

      {ppk.enabled && (
        <div className="space-y-1.5" data-testid="vpn-proof-ppk">
          <p className="type-small font-semibold text-foreground">
            Post-quantum pre-shared key (RFC 8784), PPK id “{ppk.id}”
            {ppk.required ? ', required by both peers' : ', optional'}
          </p>
          <ul className="space-y-1">
            {ROLES.map((r) => {
              const p = peers[r]
              const st = ppkState(p)
              return (
                <Row key={r} testId={`vpn-proof-ppk-${r}`} state={st}>
                  <span className="font-semibold">{ROLE_LABEL[r]}</span>{' '}
                  {hasSecret[r] ? 'holds a PPK value' : 'holds no PPK value'}.{' '}
                  {st === 'bad' && p.ppkUsedFor ? (
                    <>
                      Loaded the PPK for PPK_ID '{p.ppkUsedFor}' (it logged{' '}
                      <span className="font-mono">using PPK</span>), but the exchange was refused,
                      so the PPK did not protect a tunnel.
                    </>
                  ) : st === 'ok' ? (
                    <>
                      Logged{' '}
                      <span className="font-mono">using PPK for PPK_ID '{p.ppkUsedFor}'</span>
                      {p.usePpkNotify ? '; saw N(USE_PPK) in IKE_SA_INIT' : ''}
                      {p.ppkIdNotify ? ' and N(PPK_ID) in IKE_AUTH' : ''}; the IKE_SA is
                      established.
                    </>
                  ) : p.ppkUsedFor ? (
                    <>
                      Logged{' '}
                      <span className="font-mono">using PPK for PPK_ID '{p.ppkUsedFor}'</span>;
                      waiting for the IKE_SA to be established.
                    </>
                  ) : st === 'bad' ? (
                    <>No “using PPK” line was logged before the exchange was refused.</>
                  ) : (
                    <>No “using PPK” line yet.</>
                  )}
                </Row>
              )
            })}
          </ul>
        </div>
      )}

      {rekey.enabled && (
        <div className="space-y-1.5" data-testid="vpn-proof-rekey">
          <p className="type-small font-semibold text-foreground">
            Rekey, {rekey.secs} s after the tunnel comes up (started by the initiator)
          </p>
          <ul className="space-y-1">
            {ROLES.map((r) => {
              const p = peers[r]
              return (
                <React.Fragment key={r}>
                  <Row
                    testId={`vpn-proof-rekey-child-${r}`}
                    state={p.childSaRekeyed ? 'ok' : 'pending'}
                  >
                    <span className="font-semibold">{ROLE_LABEL[r]}</span>{' '}
                    {p.childSaRekeyed
                      ? 'logged rekeyed CHILD_SA … with … (new SPIs).'
                      : 'has not yet logged the CHILD_SA rekey.'}
                  </Row>
                  <Row
                    testId={`vpn-proof-rekey-ike-${r}`}
                    state={p.ikeSaRekeyed ? 'ok' : 'pending'}
                  >
                    <span className="font-semibold">{ROLE_LABEL[r]}</span>{' '}
                    {p.ikeSaRekeyed
                      ? `logged IKE_SA ${p.ikeSaRekeyed} rekeyed between the two peers${
                          p.ikeRekeyAdditionalKe ? ', with an IKE_FOLLOWUP_KE round' : ''
                        }.`
                      : 'has not yet logged the IKE_SA rekey.'}
                  </Row>
                </React.Fragment>
              )
            })}
          </ul>
          {hybrid && (
            <p className="type-small text-muted-foreground">
              Hybrid run: the IKE_SA rekey is a CREATE_CHILD_SA exchange followed by an
              IKE_FOLLOWUP_KE round, so the ML-KEM exchange is repeated; the CHILD_SA rekey in this
              workshop carries no key exchange payload.
            </p>
          )}
        </div>
      )}

      {refused && refusal && (
        <div
          data-testid="vpn-proof-refusal"
          className="rounded border border-status-error/40 bg-status-error/10 p-2 space-y-1"
        >
          <p className="type-small font-semibold text-foreground">
            The exchange was refused. {ROLE_LABEL[refusal.role]} logged:
          </p>
          <p className="type-code font-mono text-foreground break-words">{refusal.line}</p>
          <p className="type-small text-muted-foreground">{refusal.meaning}</p>
        </div>
      )}
    </div>
  )
}
