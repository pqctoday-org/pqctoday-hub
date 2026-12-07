// SPDX-License-Identifier: AGPL-3.0-only
import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  buildLevelsFromLeaves,
  exportSubjectProof,
  getInclusionProof,
  verifySubjectProof,
  type CertLeaf,
  type MerkleNode,
} from '../utils/merkleTree'

interface SignedSubtreeCheck {
  start: number
  end: number
  /** MTH of the entries [start, end), as signed. */
  hash: string
  /** The CA's and the external cosigner's signatures over the subtree both verified. */
  signatureValid: boolean
}

interface SignedMembershipCheckProps {
  certs: CertLeaf[]
  levels: MerkleNode[][]
  /** The signed subtree covering an entry, its signatures checked; null if none. */
  findSignedSubtree: (index: number) => SignedSubtreeCheck | null
}

export function SignedMembershipCheck({
  certs,
  levels,
  findSignedSubtree,
}: SignedMembershipCheckProps) {
  const selectId = useId()
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [changed, setChanged] = useState(false)
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<{
    range: string
    signatureValid: boolean
    pathValid: boolean
  } | null>(null)
  const [error, setError] = useState(false)
  const [missing, setMissing] = useState(false)

  const checkMembership = async () => {
    setChecking(true)
    setResult(null)
    setError(false)
    setMissing(false)
    try {
      const subtree = findSignedSubtree(selectedIndex)
      if (!subtree) {
        setMissing(true)
        return
      }
      // A standalone certificate's proof runs from the entry to its covering
      // subtree, not to the whole log (draft-09 §4.3, §6.2).
      const { levels: subLevels } = await buildLevelsFromLeaves(
        levels[0].slice(subtree.start, subtree.end).map((node, i) => ({ ...node, index: i }))
      )
      const proof = getInclusionProof(subLevels, selectedIndex - subtree.start)
      const envelope = exportSubjectProof(certs[selectedIndex], { ...proof, root: subtree.hash })
      if (changed) {
        // A one-entry subtree has no siblings; change the claimed subtree hash instead.
        const sibling = envelope.proof.siblings[0]
        if (sibling) sibling.hash = (sibling.hash[0] === '0' ? '1' : '0') + sibling.hash.slice(1)
        else
          envelope.proof.root =
            (envelope.proof.root[0] === '0' ? '1' : '0') + envelope.proof.root.slice(1)
      }
      const { valid: pathValid } = await verifySubjectProof(envelope)
      setResult({
        range: `[${subtree.start}, ${subtree.end})`,
        signatureValid: subtree.signatureValid,
        pathValid,
      })
    } catch {
      setError(true)
    } finally {
      setChecking(false)
    }
  }

  return (
    <section
      aria-labelledby={`${selectId}-heading`}
      className="space-y-3 rounded-lg border border-border p-4"
    >
      <h4 id={`${selectId}-heading`} className="type-block-title">
        Verify a certificate against its signed subtree
      </h4>
      <p className="text-xs text-muted-foreground">
        This is how a relying party checks a standalone certificate. The certificate carries an
        inclusion proof to the subtree that covers it, plus signatures over that subtree with a zero
        timestamp. The verifier trusts the sample CA and cosigner keys created in this exercise and,
        as its policy, requires both signatures. The timestamped checkpoint is not used here:
        draft-09 says checkpoint signatures are not used directly in certificates. Change a sibling
        hash to see which check rejects the proof.
      </p>
      <label htmlFor={selectId} className="block text-sm font-medium">
        Certificate to verify
      </label>
      {/* eslint-disable-next-line no-restricted-syntax -- Native <select> preserved for form semantics and Playwright selectOption tests */}
      <select
        id={selectId}
        value={selectedIndex}
        disabled={checking}
        className="w-full rounded-md border border-input bg-background p-2 text-sm max-md:min-h-touch"
        onChange={(event) => {
          setSelectedIndex(Number(event.target.value))
          setResult(null)
          setError(false)
          setMissing(false)
        }}
      >
        {certs.map((cert, index) => (
          <option key={cert.id} value={index}>
            {cert.subject}
          </option>
        ))}
      </select>
      <label className="flex items-center gap-2 text-sm max-md:min-h-touch">
        <input
          type="checkbox"
          checked={changed}
          disabled={checking}
          onChange={(event) => {
            setChanged(event.target.checked)
            setResult(null)
            setError(false)
            setMissing(false)
          }}
        />
        Change one sibling hash
      </label>
      <Button onClick={() => void checkMembership()} disabled={checking}>
        Verify certificate membership
      </Button>
      {error && <p role="alert">Verification could not finish. Retry with the live engine.</p>}
      {missing && (
        <p role="alert">
          No signed subtree covers this certificate yet. Issue another certificate to sign one.
        </p>
      )}
      <div role="status" aria-label="Subtree membership result" className="space-y-1 text-sm">
        {checking && <p>Checking the path and signatures…</p>}
        {result && (
          <>
            <p>
              {result.signatureValid
                ? `Subtree ${result.range} signatures verified (CA and cosigner).`
                : `Subtree ${result.range} signatures failed.`}
            </p>
            <p>
              {result.pathValid
                ? 'Proof path matches the signed subtree hash.'
                : 'Proof path differs from the signed subtree hash.'}
            </p>
            <p className="font-medium">
              {result.signatureValid && result.pathValid
                ? 'Membership accepted.'
                : 'Membership rejected.'}
            </p>
          </>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        This local exercise checks sample log membership. Peer identity requires separate
        certificate and handshake checks.
      </p>
    </section>
  )
}
