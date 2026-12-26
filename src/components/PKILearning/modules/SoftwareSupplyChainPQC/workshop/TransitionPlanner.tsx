// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Transition Planner.
 *
 * Choose a verifier that can or cannot change, a transition option and a new algorithm. The
 * step shows raw public-key and signature sizes from the algorithm registry and the sourced
 * sentences for the choices. It gives no timeline and no recommendation.
 */
import { useState } from 'react'
import { Link } from 'react-router'
import { Scale } from 'lucide-react'
import { ClaimLine, ReadingNote } from '../components/ClaimLine'
import {
  CURRENT_ALGORITHM,
  NEW_ALGORITHMS,
  OPTIONS,
  VERIFIERS,
  compositeSpecified,
  rawRows,
  rawSum,
  type OptionKind,
  type VerifierKind,
} from '../data/transitionData'
import { RoleButton } from '@/components/grammar'

export const TransitionPlanner = () => {
  const [verifier, setVerifier] = useState<VerifierKind>('updatable')
  const [option, setOption] = useState<OptionKind>('second-block')
  const [algorithmId, setAlgorithmId] = useState(NEW_ALGORITHMS[1].registryId)

  const v = VERIFIERS.find((x) => x.id === verifier) ?? VERIFIERS[0]
  const o = OPTIONS.find((x) => x.id === option) ?? OPTIONS[0]
  const a = NEW_ALGORITHMS.find((x) => x.registryId === algorithmId) ?? NEW_ALGORITHMS[0]
  const rows = rawRows(option, algorithmId)
  const sum = rawSum(rows)

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Scale size={20} className="text-primary" />
          </div>
          <div>
            <h3 className="type-section-title">Transition Planner</h3>
            <p className="text-sm text-muted-foreground">
              Which choices does a change from {CURRENT_ALGORITHM} involve, and what do the
              documents say about each?
            </p>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">The verifier on the device</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Verifier">
            {VERIFIERS.map((x) => (
              <RoleButton
                emphasis="primary"
                key={x.id}
                type="button"
                onClick={() => setVerifier(x.id)}
                className="px-3 py-1 text-xs"
                aria-pressed={verifier === x.id}
              >
                {x.label}
              </RoleButton>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Transition option</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Transition option">
            {OPTIONS.map((x) => (
              <RoleButton
                emphasis="primary"
                key={x.id}
                type="button"
                onClick={() => setOption(x.id)}
                className="px-3 py-1 text-xs"
                aria-pressed={option === x.id}
              >
                {x.label}
              </RoleButton>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">New algorithm</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="New algorithm">
            {NEW_ALGORITHMS.map((x) => (
              <RoleButton
                emphasis="primary"
                key={x.registryId}
                type="button"
                onClick={() => setAlgorithmId(x.registryId)}
                className="px-3 py-1 text-xs"
                aria-pressed={algorithmId === x.registryId}
              >
                {x.label}
              </RoleButton>
            ))}
          </div>
        </div>
      </section>

      <section
        className="rounded-2xl border border-border bg-card p-6 space-y-3"
        aria-live="polite"
      >
        <h4 className="type-block-title">Raw sizes for this choice</h4>
        <p className="text-sm text-muted-foreground">{o.summary}</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th className="py-1 pr-4 font-medium">Algorithm</th>
                <th className="py-1 pr-4 font-medium">Public key (bytes)</th>
                <th className="py-1 font-medium">Signature (bytes)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-t border-border">
                  <td className="py-1 pr-4 text-foreground">{r.label}</td>
                  <td className="py-1 pr-4">{r.publicKeyBytes.toLocaleString('en-US')}</td>
                  <td className="py-1">{r.signatureBytes.toLocaleString('en-US')}</td>
                </tr>
              ))}
              {rows.length > 1 ? (
                <tr className="border-t border-border font-medium">
                  <td className="py-1 pr-4 text-foreground">Sum of the rows above</td>
                  <td className="py-1 pr-4">{sum.publicKeyBytes.toLocaleString('en-US')}</td>
                  <td className="py-1">{sum.signatureBytes.toLocaleString('en-US')}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">
          Raw algorithm sizes from the algorithm registry. No certificates, envelopes, timestamps or
          log proofs are counted, the composite profile&rsquo;s encoding is not counted, and the
          step computes no total for an update.
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 space-y-3">
        <h4 className="type-block-title">What the documents say about these choices</h4>
        {[...v.claims, ...o.claims, ...a.claims]
          .filter((id, i, all) => all.indexOf(id) === i)
          .map((id) => (
            <ClaimLine key={id} id={id} />
          ))}
        {option === 'composite' &&
        algorithmId.startsWith('ML-DSA') &&
        !compositeSpecified(algorithmId) ? (
          <ReadingNote>
            <p>
              RFC 10073 defines no composite of {a.label} with {CURRENT_ALGORITHM}, so the sizes
              shown for this choice are not a specified composite.
            </p>
          </ReadingNote>
        ) : null}
        {option === 'composite' && !algorithmId.startsWith('ML-DSA') ? (
          <ReadingNote>
            <p>
              The composite source line above covers composite ML-DSA only. It does not describe a
              composite with {a.label}, so the sizes shown for this choice are not a specified
              composite.
            </p>
          </ReadingNote>
        ) : null}
        <ReadingNote>
          <p>
            {verifier === 'rom'
              ? 'In this lesson’s reading, a verifier that cannot change checks only the algorithms it shipped with, so a second signature or a composite signature helps only if that verifier already knows the new algorithm.'
              : 'In this lesson’s reading, an updatable verifier can be changed to accept a new algorithm.'}{' '}
            For LMS state management, see{' '}
            <Link to="/learn/stateful-signatures" className="text-primary hover:underline">
              Stateful Signatures
            </Link>
            .
          </p>
        </ReadingNote>
      </section>
    </div>
  )
}
