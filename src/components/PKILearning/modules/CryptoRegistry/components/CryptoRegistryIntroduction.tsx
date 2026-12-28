// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import type { FC } from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { BookOpen, ListTree, Atom, Globe, Wrench } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  ALGORITHM_FAMILIES,
  CURVE_CATEGORIES,
  totalCurveCount,
} from '@/data/cyclonedxCryptoRegistry'
import { TagChip } from '@/components/grammar'

interface Props {
  onNavigateToWorkshop?: (step?: number) => void
}

/** ● = grounded in a primary standard · ◆ = practitioner / framework view */
const Badge: FC<{ kind: 'std' | 'view' }> = ({ kind }) => (
  <TagChip
    className={`inline-block px-1.5 py-0.5 rounded mr-1 align-middle ${kind === 'std' ? 'bg-status-success/15 text-status-success' : 'bg-status-info/15 text-status-info'}`}
  >
    {kind === 'std' ? '● standard' : '◆ practitioner'}
  </TagChip>
)

const Section: FC<{
  id: string
  icon: typeof BookOpen
  title: string
  children: React.ReactNode
}> = ({ id, icon: Icon, title, children }) => (
  <section id={id} className="glass-panel p-5 scroll-mt-24">
    <div className="flex items-center gap-2 mb-3">
      <Icon size={18} className="text-primary" />
      <h2 className="type-section-title">{title}</h2>
    </div>
    <div className="space-y-3 text-sm text-foreground/90 leading-relaxed">{children}</div>
    <SectionQuestions section={id} />
  </section>
)

const SECTIONS = [
  { id: 'registry-why', label: 'Why a Registry' },
  { id: 'registry-scope', label: "What's Inside" },
  { id: 'registry-pqc', label: 'PQC Coverage' },
  { id: 'registry-independent', label: 'Beyond CBOM' },
  { id: 'registry-practice', label: 'Using It in Practice' },
]

const primitiveCount = new Set(ALGORITHM_FAMILIES.flatMap((f) => f.variant.map((v) => v.primitive)))
  .size

export const CryptoRegistryIntroduction: FC<Props> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()
  return (
    <div className="space-y-5">
      <div className="glass-panel p-4 flex flex-wrap gap-2">
        <span className="text-xs text-muted-foreground self-center mr-1">In this module:</span>
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="text-xs px-2 py-1 rounded border border-border text-muted-foreground hover:border-primary/50 hover:text-primary transition-colors inline-flex items-center max-md:min-h-touch"
          >
            {s.label}
          </a>
        ))}
      </div>

      <Section id="registry-why" icon={BookOpen} title="Why a registry, not just a spec">
        <p>
          <Badge kind="view" />
          Closely related mechanisms get a different name from every angle you look at them —{' '}
          <code>CKM_ECDSA_SHA256</code> to a hardware security module (HSM), object identifier (OID){' '}
          <code>1.2.840.10045.4.3.2</code> to a certificate (both ECDSA with SHA-256, curve not
          fixed), <code>ES256</code> to a JSON Web Token (JWT), code point <code>0x0403</code> to
          TLS 1.3 (both pin P-256 as well). A CBOM (or any inventory) built from several discovery
          tools inherits all of these inconsistent names — and nothing lines up until you normalize
          them.
        </p>
        <p>
          <Badge kind="std" />
          CycloneDX v1.7 (<strong>ECMA-424</strong>, 2nd edition) answers this with the{' '}
          <strong>Cryptography Registry</strong>: one dated, machine-readable list of canonical
          algorithm-family and elliptic-curve names. Most algorithm families cite a standard (RFC,
          FIPS, IEEE, ISO) or a published paper.
        </p>
      </Section>

      <Section id="registry-scope" icon={ListTree} title="What's inside: families and curves">
        <p>
          <Badge kind="std" />
          <strong>{ALGORITHM_FAMILIES.length} algorithm families</strong> in the copy published in
          February 2026 (104 in the project&rsquo;s repository in December 2026) across{' '}
          {primitiveCount} primitive types — signatures, public-key encryption, key encapsulation,
          key agreement, block and stream ciphers, authenticated encryption, message authentication
          codes (MACs), hashes, extendable-output functions (XOFs), key derivation functions (KDFs),
          key-wrap, random bit generators (DRBGs) and “other” — each with naming-pattern templates
          for its variants, and most with a reference. ECDSA&apos;s pattern is{' '}
          <code>{'ECDSA[-{ellipticCurve}][-{hashAlgorithm}]'}</code>: square brackets mark optional
          parts and curly brackets mark values you fill in. In a CycloneDX CBOM, a component name
          such as <code>RSA-PKCS1-1.5-SHA-256-2048</code> follows the pattern and names its family,{' '}
          <code>RSASSA-PKCS1</code>, separately.
        </p>
        <p>
          <Badge kind="std" />
          <strong>
            {totalCurveCount} elliptic curves across {CURVE_CATEGORIES.length} standardization
            categories
          </strong>{' '}
          (NIST, SECG, Brainpool, ANSSI, BLS, GOST, X9.62/X9.63 and more) — each entry records its
          OID where the registry lists one (about half of the 246 curves have none), its algebraic
          form (Weierstrass, Twisted Edwards, Edwards, Montgomery) and, where it has them,
          cross-referenced aliases, so <code>P-256</code>, <code>secp256r1</code> and{' '}
          <code>prime256v1</code> all carry the same OID, <code>1.2.840.10045.3.1.7</code>.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onNavigateToWorkshop?.(1)}
          className="border-primary text-primary hover:bg-primary/10"
        >
          Try the Curve Identifier Lookup →
        </Button>
      </Section>

      <Section id="registry-pqc" icon={Atom} title="PQC is a first-class citizen, not a footnote">
        <p>
          <Badge kind="std" />
          <strong>ML-KEM, ML-DSA, SLH-DSA, XMSS</strong> and <strong>LMS</strong> are registered
          algorithm families alongside RSASSA-PKCS1 (RSA signatures), ECDSA and AES — not a separate
          or bolted-on list. For a PQC-readiness review, the registry gives the family name; whether
          that family is quantum-safe is your policy&apos;s judgment, because the registry has no
          quantum-safety field. FN-DSA, HQC, FrodoKEM and Classic McEliece have no entry in the copy
          published in February 2026; in December 2026 the project&rsquo;s repository added HQC,
          FrodoKEM, Classic McEliece and Falcon, the scheme behind FN-DSA.
        </p>
        <p>
          <Badge kind="view" />
          PQC makes normalization harder, not easier: ML-DSA registers{' '}
          <em>one OID per parameter set</em> (RFC 9881&apos;s <code>id-ml-dsa-44/65/87</code>), so a
          single family fans out into several distinct identifiers a tool must still resolve back to
          &ldquo;ML-DSA&rdquo;.
        </p>
      </Section>

      <Section
        id="registry-independent"
        icon={Globe}
        title="Broader than CBOM, broader than CycloneDX"
      >
        <p>
          <Badge kind="std" />
          The registry ships as its own <strong>JSON data + JSON Schema</strong> (the rules a tool
          uses to check that a name is valid), maintained separately from the CycloneDX
          specification — it can add a new algorithm family without waiting for the next CycloneDX
          version.
        </p>
        <p>
          <Badge kind="view" />
          It is explicitly designed for use <em>outside</em> CBOM or CycloneDX entirely: a scanner
          based on SPDX (another bill of materials standard), a homegrown inventory format, or a
          compliance dashboard can all adopt the same canonical names — CBOM is simply
          CycloneDX&apos;s own consumer of it.
        </p>
      </Section>

      <Section id="registry-practice" icon={Wrench} title="Using it in practice">
        <p>
          <Badge kind="view" />
          Every discovery source you already run — HSM query, certificate scan, source-code scanner,
          network capture — hands you a mechanism name in its own notation. The registry supplies
          the canonical family and curve names; mapping your tool&apos;s identifiers onto them is
          done by the tool or by you. Once that is done, a policy-as-code check (quantum-safe /
          quantum-vulnerable / unknown) can match reliably across sources.
        </p>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigateToWorkshop?.(0)}
            className="border-primary text-primary hover:bg-primary/10"
          >
            Try the Algorithm Name Normalizer →
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigateToWorkshop?.(1)}
            className="border-primary text-primary hover:bg-primary/10"
          >
            Try the Curve Identifier Lookup →
          </Button>
        </div>
      </Section>
    </div>
  )
}
