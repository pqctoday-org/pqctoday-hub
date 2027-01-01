// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Lock, Unlock } from 'lucide-react'
import { clsx } from 'clsx'
import { useTLSStore } from '@/store/tls-learning.store'
import { HYBRID_TLS_KEY_SHARES } from '../utils/hybridKeyShareSizes'

// Key-share sizes (client share / server share in bytes) per group.
// Keys match the canonical group names stored in tls-learning.store.
// Hybrids carry both components: e.g. X25519MLKEM768 = ML-KEM-768 ek 1,184 + X25519 32.
// Source: FIPS 203, RFC 7748, RFC 10024.
const GROUP_KEY_SHARE: Record<string, { ek: number; ct: number }> = {
  ...Object.fromEntries(
    Object.entries(HYBRID_TLS_KEY_SHARES).map(([group, sizes]) => [
      group,
      { ek: sizes.client, ct: sizes.server },
    ])
  ),
  MLKEM512: { ek: 800, ct: 768 },
  MLKEM768: { ek: 1184, ct: 1088 },
  MLKEM1024: { ek: 1568, ct: 1568 },
  X25519: { ek: 32, ct: 32 },
  'P-256': { ek: 65, ct: 65 },
  'P-384': { ek: 97, ct: 97 },
  'P-521': { ek: 133, ct: 133 },
}

// Signature sizes keyed by sigalg id (FIPS 204 final, Table 2)
const SIG_BYTES: Record<string, string> = {
  mldsa44: '2,420 B',
  mldsa65: '3,309 B',
  mldsa87: '4,627 B',
  ecdsa_secp256r1_sha256: '~72 B (DER)',
  rsa_pss_rsae_sha256: '256 B (RSA-2048)',
  rsa_pss_pss_sha256: '256 B (RSA-2048)',
  ed25519: '64 B',
}

const MESSAGES = [
  {
    label: 'ClientHello',
    sublabel: '+ key_share (encapsulation key), supported_groups',
    rfcRef: 'RFC 9846 §4.2.2',
    direction: 'right' as const,
    encrypted: false,
    mtls: false,
  },
  {
    label: 'ServerHello',
    sublabel: '+ key_share (ciphertext for KEM / ECDH response)',
    rfcRef: 'RFC 9846 §4.2.3',
    direction: 'left' as const,
    encrypted: false,
    mtls: false,
  },
  {
    label: '{EncryptedExtensions}',
    sublabel: '',
    rfcRef: 'RFC 9846 §4.4.1',
    direction: 'left' as const,
    encrypted: true,
    mtls: false,
  },
  {
    label: '{CertificateRequest}',
    sublabel: 'Optional: server asks for a client certificate',
    rfcRef: 'RFC 9846 §4.4.2',
    direction: 'left' as const,
    encrypted: true,
    mtls: true,
  },
  {
    label: '{Certificate}',
    sublabel: 'Server identity',
    rfcRef: 'RFC 9846 §4.5.1',
    direction: 'left' as const,
    encrypted: true,
    mtls: false,
  },
  {
    label: '{CertificateVerify}',
    sublabel:
      'Signature proof (ECDSA / RSA-PSS / Ed25519; ML-DSA is not defined in RFC 9846, see draft-ietf-tls-mldsa)',
    rfcRef: 'RFC 9846 §4.5.2',
    direction: 'left' as const,
    encrypted: true,
    mtls: false,
  },
  {
    label: '{Finished}',
    sublabel: 'Server handshake MAC',
    rfcRef: 'RFC 9846 §4.5.3',
    direction: 'left' as const,
    encrypted: true,
    mtls: false,
  },
  {
    label: '{Certificate}',
    sublabel: 'Client identity, sent only if requested',
    rfcRef: 'RFC 9846 §4.5.1',
    direction: 'right' as const,
    encrypted: true,
    mtls: true,
  },
  {
    label: '{CertificateVerify}',
    sublabel: 'Client signature, only with a non-empty Certificate',
    rfcRef: 'RFC 9846 §4.5.2',
    direction: 'right' as const,
    encrypted: true,
    mtls: true,
  },
  {
    label: '{Finished}',
    sublabel: 'Client handshake MAC',
    rfcRef: 'RFC 9846 §4.5.3',
    direction: 'right' as const,
    encrypted: true,
    mtls: false,
  },
  {
    label: 'Application Data',
    sublabel: 'Encrypted with traffic keys',
    rfcRef: 'RFC 9846 §7.3',
    direction: 'both' as const,
    encrypted: true,
    mtls: false,
  },
]

interface TLSHandshakeDiagramProps {
  /** When provided, the optional client-authentication messages (CertificateRequest, client
   *  Certificate, client CertificateVerify) are highlighted (true) or dimmed (false).
   *  When undefined (default), they render at full opacity. Only those three messages carry
   *  the "(mTLS)" badge; every other handshake message is part of server-only TLS too. */
  mTLSEnabled?: boolean
}

export const TLSHandshakeDiagram: React.FC<TLSHandshakeDiagramProps> = ({ mTLSEnabled }) => {
  const { clientConfig, serverConfig } = useTLSStore()
  const selectedGroup = clientConfig?.groups?.[0] ?? 'X25519MLKEM768'
  const sigAlg = serverConfig?.signatureAlgorithms?.[0] ?? 'mldsa65'
  const ks = Object.hasOwn(GROUP_KEY_SHARE, selectedGroup)
    ? GROUP_KEY_SHARE[selectedGroup]
    : undefined
  const sigSize = SIG_BYTES[sigAlg]

  const dynamicMessages = MESSAGES.map((msg) => {
    if (msg.label === 'ClientHello' && ks) {
      return {
        ...msg,
        sublabel: `+ key_share (${selectedGroup}, client share ${ks.ek} B), supported_groups`,
      }
    }
    if (msg.label === 'ServerHello' && msg.direction === 'left' && ks) {
      return {
        ...msg,
        sublabel: `+ key_share (KEM ciphertext / ECDH response, ${ks.ct} B)`,
      }
    }
    if (msg.label === '{CertificateVerify}' && msg.direction === 'left' && sigSize) {
      return {
        ...msg,
        // sigAlg is the first sigalg the server config OFFERS; the negotiated
        // CertificateVerify algorithm is ultimately determined by the server's
        // certificate key — see the live simulation results for the real value.
        sublabel: `Signature proof, using the first offered signature algorithm ${sigAlg} (${sigSize})`,
      }
    }
    return msg
  })

  return (
    <div className="bg-muted/30 rounded-lg border border-border p-6 overflow-x-auto">
      <div className="min-w-[400px]">
        {/* Column Headers */}
        <div className="flex justify-between mb-4">
          <div className="w-24 text-center">
            <div className="w-16 h-16 mx-auto rounded-xl border-2 border-primary bg-primary/10 flex items-center justify-center mb-2">
              <span className="text-2xl">💻</span>
            </div>
            <span className="text-sm font-bold text-primary">Client</span>
          </div>
          <div className="flex-1" />
          <div className="w-24 text-center">
            <div className="w-16 h-16 mx-auto rounded-xl border-2 border-tertiary bg-tertiary/10 flex items-center justify-center mb-2">
              <span className="text-2xl">🖥️</span>
            </div>
            <span className="text-sm font-bold text-tertiary">Server</span>
          </div>
        </div>

        {/* Vertical lines */}
        <div className="relative">
          {/* Client vertical line */}
          <div className="absolute left-12 top-0 bottom-0 w-px bg-primary/20" />
          {/* Server vertical line */}
          <div className="absolute right-12 top-0 bottom-0 w-px bg-tertiary/20" />

          {/* Messages */}
          <div className="space-y-2.5">
            {dynamicMessages.map((msg, i) => {
              // Insert encryption boundary before first encrypted message
              const showBoundary = i > 0 && msg.encrypted && !dynamicMessages[i - 1].encrypted

              // Visual state for the optional client-authentication messages only
              // (CertificateRequest, client Certificate, client CertificateVerify).
              // null = unknown/educational mode; every other message is never mTLS-specific.
              const isMtlsActive = !msg.mtls ? null : mTLSEnabled === undefined ? null : mTLSEnabled

              return (
                <React.Fragment key={i}>
                  {showBoundary && (
                    <div className="relative flex items-center gap-2 py-2 my-2">
                      <div className="flex-1 border-t border-dashed border-success/30" />
                      <span className="type-eyebrow text-success flex items-center gap-1 shrink-0 bg-muted/30 px-2">
                        <Lock size={10} /> Handshake keys derived
                      </span>
                      <div className="flex-1 border-t border-dashed border-success/30" />
                    </div>
                  )}
                  <MessageArrow
                    label={msg.label}
                    sublabel={msg.sublabel}
                    rfcRef={msg.rfcRef}
                    direction={msg.direction}
                    encrypted={msg.encrypted}
                    isMtlsMessage={msg.mtls}
                    mtlsActive={isMtlsActive}
                  />
                </React.Fragment>
              )
            })}
          </div>
        </div>

        <p className="mt-4 type-small text-muted-foreground text-center">
          First offered group <span className="font-mono">{selectedGroup}</span>.{' '}
          {ks
            ? `Client share ${ks.ek} B and server share ${ks.ct} B. Hybrid shares include both components.`
            : 'This diagram has no size data for that group.'}
          {sigSize && (
            <>
              {' '}
              First offered signature scheme <span className="font-mono">{sigAlg}</span>, {sigSize}.
            </>
          )}
        </p>
      </div>
    </div>
  )
}

const MessageArrow: React.FC<{
  label: string
  sublabel: string
  rfcRef: string
  direction: 'left' | 'right' | 'both'
  encrypted: boolean
  /** True only for the optional client-authentication messages: CertificateRequest, client
   *  Certificate and client CertificateVerify. Only these carry the "(mTLS)" badge. */
  isMtlsMessage: boolean
  /** null = educational mode (show with indicator), true = active, false = inactive */
  mtlsActive: boolean | null
}> = ({ label, sublabel, rfcRef, direction, encrypted, isMtlsMessage, mtlsActive }) => {
  // When mTLS is explicitly disabled, dim this message
  const isDimmed = mtlsActive === false
  // When mTLS is active, use warning color to distinguish from standard messages
  const isMtlsHighlighted = mtlsActive === true

  return (
    <div className={clsx('flex items-center px-12 py-1.5 group', isDimmed && 'opacity-30')}>
      {/* Left dot (client) */}
      <div
        className={clsx(
          'w-2 h-2 rounded-full shrink-0',
          direction === 'right' || direction === 'both' ? 'bg-primary' : 'bg-transparent'
        )}
      />

      {/* Arrow line + label (label stays in normal flow so multi-line rows never overlap) */}
      <div className="flex-1 relative mx-2 py-1">
        <div
          className={clsx(
            'absolute inset-x-0 top-1/2 -translate-y-1/2 h-px',
            encrypted ? 'bg-success/50' : 'bg-muted-foreground/30'
          )}
        />

        {/* Arrowhead */}
        {direction === 'right' && (
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-l-[6px] border-y-[4px] border-y-transparent border-l-primary" />
        )}
        {direction === 'left' && (
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0 h-0 border-r-[6px] border-y-[4px] border-y-transparent border-r-tertiary" />
        )}
        {direction === 'both' && (
          <>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-l-[6px] border-y-[4px] border-y-transparent border-l-success" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0 h-0 border-r-[6px] border-y-[4px] border-y-transparent border-r-success" />
          </>
        )}

        {/* Label */}
        <div className="relative z-10 mx-auto w-fit max-w-[calc(100%-24px)] rounded bg-background px-3 py-1 text-center">
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            {encrypted ? (
              <Lock size={10} className="text-success shrink-0" />
            ) : (
              <Unlock size={10} className="text-muted-foreground shrink-0" />
            )}
            <span
              className={clsx(
                'text-xs font-mono font-bold whitespace-nowrap',
                isMtlsHighlighted ? 'text-warning' : encrypted ? 'text-success' : 'text-foreground'
              )}
            >
              {label}
            </span>
            {isMtlsMessage && (
              <span className="type-small text-warning ml-1 font-sans">(mTLS)</span>
            )}
          </div>
          {sublabel && (
            <div className="type-small text-muted-foreground text-center leading-snug">
              {sublabel}
            </div>
          )}
          <div className="type-code text-muted-foreground text-center whitespace-nowrap font-mono">
            {rfcRef}
          </div>
        </div>
      </div>

      {/* Right dot (server) */}
      <div
        className={clsx(
          'w-2 h-2 rounded-full shrink-0',
          direction === 'left' || direction === 'both' ? 'bg-tertiary' : 'bg-transparent'
        )}
      />
    </div>
  )
}
