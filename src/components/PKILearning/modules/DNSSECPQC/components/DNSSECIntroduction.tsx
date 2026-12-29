// SPDX-License-Identifier: AGPL-3.0-only
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import React from 'react'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { Link } from 'react-router'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { Shield, ArrowRight, Ruler, Globe, ListChecks, AlertTriangle } from 'lucide-react'
import { RoleButton } from '@/components/grammar'

interface DNSSECIntroductionProps {
  onNavigateToSimulate: () => void
}

export const DNSSECIntroduction: React.FC<DNSSECIntroductionProps> = ({ onNavigateToSimulate }) => {
  useSectionAnchors()

  return (
    <div className="space-y-8 w-full">
      {/* Section 1: What DNSSEC Protects */}
      <section data-section-id="dnssec-basics" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Shield size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">What DNSSEC Protects</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            <InlineTooltip term="DNSSEC">
              <strong>DNSSEC</strong>
            </InlineTooltip>{' '}
            (DNS Security Extensions, <InlineTooltip term="RFC 4034">RFC 4034</InlineTooltip>; RFC
            9364/BCP 237 lists the DNSSEC RFCs) adds cryptographic signatures to DNS answers. A
            resolver that validates DNSSEC can prove a DNS record came from the zone&apos;s real
            owner and was not altered or forged in transit &mdash; it chains trust from the DNS
            root, through each delegated zone&apos;s <strong>DS</strong> record (a fingerprint of
            the child zone&apos;s key), down to the zone&apos;s public key (<strong>DNSKEY</strong>)
            and the signature (<strong>RRSIG</strong>) on the actual answer.
          </p>
          <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
            <h4 className="type-block-title text-primary mb-1">
              Why this is a forgery problem, not a privacy problem
            </h4>
            <p className="text-xs text-muted-foreground">
              DNSSEC is <strong>signature-only</strong> &mdash; it protects authenticity and
              integrity, not confidentiality. There is no ciphertext to harvest today and decrypt
              later. The quantum threat here is that a cryptographically relevant quantum computer
              would let an attacker <strong>forge</strong> a DNSSEC signature on any RSA- or
              ECDSA-signed zone from the day such a computer exists &mdash; not retroactively.
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            Today&apos;s most widely deployed DNSSEC signature algorithms are RSA and ECDSA (RFC
            6605). Both rely on integer factorization or elliptic-curve discrete logarithm hardness
            &mdash; exactly the problems Shor&apos;s algorithm breaks.
          </p>
        </div>
        <SectionQuestions section="dnssec-basics" />
      </section>

      {/* Section 2: ML-DSA-44 & Algorithm 18 */}
      <section data-section-id="mldsa44-mechanism" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <Ruler size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">
            <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip>-44 & IANA Algorithm 18
          </h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            The current{' '}
            <a
              className="text-primary underline"
              href="https://datatracker.ietf.org/doc/draft-westerbaan-dnssec-mldsa/"
              target="_blank"
              rel="noreferrer"
            >
              <strong>draft-westerbaan-dnssec-mldsa-05</strong>
            </a>{' '}
            (21 December 2026; Westerbaan/Cloudflare, Schmieg/Google, Hoffman/ICANN) is an
            individual Internet-Draft, not an IETF standard. It specifies DNSSEC&apos;s DS, DNSKEY,
            and RRSIG resource records for <InlineTooltip term="FIPS 204">ML-DSA</InlineTooltip>-44
            &mdash; the smallest of <InlineTooltip term="FIPS 204">FIPS 204</InlineTooltip>&apos;s
            three parameter sets (44 / 65 / 87), chosen specifically to minimize DNS message size.
            IANA has assigned it <strong>DNSSEC algorithm number 18</strong> (mnemonic{' '}
            <code>MLDSA44</code>). The{' '}
            <a
              className="text-primary underline"
              href="https://www.iana.org/assignments/dns-sec-alg-numbers/dns-sec-alg-numbers.xhtml"
              target="_blank"
              rel="noreferrer"
            >
              IANA registry
            </a>{' '}
            currently records MAY (allowed but optional) for signing, validation, and
            implementation; that assignment is not a standards-track approval or a general
            recommendation. Its reference remains draft version 03, which the current version says
            uses the same codepoint.{' '}
            <a
              className="text-primary underline"
              href="https://www.rfc-editor.org/rfc/rfc9904.html"
              target="_blank"
              rel="noreferrer"
            >
              RFC 9904
            </a>{' '}
            defines the registry guidance fields; their values should not be read as blanket
            deployment approval.
          </p>
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div>
                <div className="text-xs text-muted-foreground">Public key</div>
                <div className="text-sm font-bold text-foreground">1,312 B</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Signature</div>
                <div className="text-sm font-bold text-warning">2,420 B</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">ECDSA P-256 sig</div>
                <div className="text-sm font-bold text-muted-foreground">64 B</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Size ratio</div>
                <div className="text-sm font-bold text-warning">~38&times;</div>
              </div>
            </div>
          </div>
          <p>
            An RRSIG carrying a 2,420 B ML-DSA-44 signature dwarfs <strong>1,232 B</strong>
            &mdash; a common conservative UDP payload limit.{' '}
            <a
              className="text-primary underline"
              href="https://www.rfc-editor.org/rfc/rfc9715.html"
              target="_blank"
              rel="noreferrer"
            >
              RFC 9715
            </a>{' '}
            recommends up to 1,400 B. Responses over that limit need another transport, normally
            TCP, which costs an extra round trip to set up and makes clients and servers keep track
            of connections. Signature size is one of several open migration challenges alongside
            compatibility and downgrade protection; the specification remains an individual draft
            rather than a working-group-adopted standard.
          </p>
          <p>
            DNSKEY responses are larger still: they carry the 1,312 B public key plus a 2,420 B
            signature, and more while a zone also publishes classical keys. Fragmented UDP is
            unreliable for answers this large, so the server should return a truncated answer and
            let the resolver retry over TCP.
          </p>
          <div className="bg-warning/5 rounded-lg p-4 border border-warning/20">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle size={16} className="text-warning" />
              <h3 className="type-eyebrow text-warning">Downgrade risk</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              RFC 6840 says validators should accept any single valid signature path. A validator
              that does this is called lenient. Zones will need to publish classical signatures for
              older resolvers for years. If a zone is signed with <em>both</em> ML-DSA-44 and a
              quantum-vulnerable algorithm, a future quantum attacker could strip the ML-DSA-44
              RRSIG and have a lenient validator accept the forged classical one instead. The
              draft&apos;s own fix: a validator that requires ML-DSA-44 whenever the zone&apos;s DS
              record advertises it avoids the downgrade.
            </p>
          </div>
        </div>
        <SectionQuestions section="mldsa44-mechanism" />
      </section>

      {/* Section 3: Cloudflare's Real Pilot */}
      <section data-section-id="cloudflare-pilot" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <Globe size={24} className="text-primary" />
          </div>
          <h2 className="type-section-title">Cloudflare&apos;s Real Pilot</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            On <strong>2026-09-10</strong>, Cloudflare announced that ML-DSA-44 (algorithm 18)
            DNSSEC validation is enabled <strong>by default</strong> on the <strong>1.1.1.1</strong>{' '}
            public resolver, with <strong>valid.mldsa44.dnstest.dev</strong> as a live
            ML-DSA-44-signed test zone to query. This is a real production deployment of ML-DSA-44
            validation on Cloudflare&apos;s resolver &mdash; not just a draft.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-success/5 rounded-lg p-3 border border-success/20">
              <div className="text-xs font-bold text-success mb-1">What this proves</div>
              <p className="text-xs text-muted-foreground">
                A production DNS resolver can validate ML-DSA-44 signatures by default, at
                Cloudflare&apos;s scale, against a real signed zone.
              </p>
            </div>
            <div className="bg-warning/5 rounded-lg p-3 border border-warning/20">
              <div className="text-xs font-bold text-warning mb-1">What it does not prove</div>
              <p className="text-xs text-muted-foreground">
                The announcement does not report any production zone, registry or the DNS root{' '}
                <strong>signed</strong> with a PQ algorithm. This is resolver-side validation,
                demonstrated on a test zone; it applies to any zone that publishes the records.
                Signing zones is a separate step.
              </p>
            </div>
          </div>
          <p>
            1.1.1.1 also requires a valid post-quantum path when the parent zone&apos;s DS records,
            which hold a fingerprint of the child zone&apos;s key, signal ML-DSA-44. This is
            Cloudflare&apos;s local policy, not yet normal DNSSEC behavior. It is post-quantum
            secure only if the protection reaches from the trust anchor through every delegation.
          </p>
          <p className="text-xs text-muted-foreground">
            See the{' '}
            <Link
              to="/algorithms?tab=support&protocol=dnssec"
              className="text-primary hover:underline"
            >
              Protocol Support matrix&apos;s DNSSEC row
            </Link>{' '}
            for the full, continuously-tracked deployment record behind this claim.
          </p>
        </div>
        <SectionQuestions section="cloudflare-pilot" />
      </section>

      {/* Section 4: What's Still Missing */}
      <section data-section-id="whats-missing" className="glass-panel p-6 scroll-mt-20">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-secondary/10">
            <ListChecks size={24} className="text-secondary" />
          </div>
          <h2 className="type-section-title">What&apos;s Still Missing</h2>
        </div>
        <div className="space-y-4 text-sm text-foreground/80">
          <p>
            Cloudflare&apos;s own roadmap names two steps of its own still ahead before it can test
            the complete path:
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-3 bg-muted/50 rounded-lg p-3">
              <span className="text-xs font-bold text-success shrink-0 w-32">Done (pilot)</span>
              <span className="text-xs text-foreground/80 flex-1">
                Resolver-side validation of ML-DSA-44 (1.1.1.1, by default)
              </span>
            </div>
            <div className="flex items-center gap-3 bg-muted/50 rounded-lg p-3">
              <span className="text-xs font-bold text-warning shrink-0 w-32">Next</span>
              <span className="text-xs text-foreground/80 flex-1">
                Authoritative-side signing support &mdash; zones need to be <em>signable</em> with
                ML-DSA, not just validatable
              </span>
            </div>
            <div className="flex items-center gap-3 bg-muted/50 rounded-lg p-3">
              <span className="text-xs font-bold text-warning shrink-0 w-32">And</span>
              <span className="text-xs text-foreground/80 flex-1">
                Registrar DS-record support &mdash; parent-zone delegation needs algorithm-18 DS
                records for the chain of trust to reach a signed zone
              </span>
            </div>
          </div>
          <p>
            Cloudflare&apos;s own company-wide post-quantum security target is <strong>2027</strong>{' '}
            (accelerated from 2029 in its December 2026 Project Quantum Leap post) &mdash; the post
            doesn&apos;t give a separate, DNSSEC-specific completion date, and delivering
            Cloudflare&apos;s own two features above is not the same as full end-to-end PQ DNSSEC:
            that also needs the root to become a trusted PQ anchor and other registries/registrars
            to adopt algorithm 18. Keep that distinct from the DNS root zone&apos;s own algorithm
            rollovers. ICANN&apos;s published
            <em> proposal</em> for the next algorithm rollover is classical: generate an ECDSA Root
            KSK (the root zone&apos;s key signing key, at the top of the chain of trust) in{' '}
            <strong>2027</strong> and complete RSA key decommissioning in <strong>2030</strong>.
            ICANN said in May 2026 that it would proceed, but on 21 December 2026 it said it is
            reassessing both the choice of algorithm and the timing, taking into account the work on
            post-quantum algorithms for DNSSEC. No date is set for a post-quantum root key. This is
            separate from the RSA-to-RSA rollover to KSK-2024, which began signing the root zone on
            11 October 2026. For a possible later rollover, Verisign&apos;s December 2023 comments
            say the second root algorithm rollover &ldquo;in the mid-2030s may well involve the
            incorporation of post-quantum cryptography&rdquo;, a dated, conditional scenario rather
            than an ICANN/IANA plan or a forecast. Every level of the chain needs PQ support before
            the downgrade-safety design above is fully post-quantum-secure, though the order in
            which levels migrate isn&apos;t prescribed. Keep the dates separate: one vendor&apos;s
            roadmap, one global infrastructure migration.
          </p>
          <p className="text-xs text-muted-foreground">
            Several drafts look at the same signature-size problem in different ways:{' '}
            <strong>draft-sheth-pqc-dnssec-strategy</strong> surveys SLH-DSA, ML-DSA (including its
            MTL mode), Falcon, XMSS, and LMS as DNSSEC candidates. The Fregly SLH-DSA-MTL draft -06
            expired on 1 October 2026, and it was an individual draft, never a standard. The Fregly
            and Kaizer drafts explore <em>Merkle Tree Ladder</em> mode with SLH-DSA and ML-DSA
            respectively to shrink per-query signature cost: one signature covers many records, and
            most answers carry only a short hash proof. These remain individual drafts without IETF
            working-group adoption.
          </p>
        </div>
        <SectionQuestions section="whats-missing" />
      </section>

      {/* CTA */}
      <div className="text-center">
        <RoleButton
          emphasis="primary"
          onClick={onNavigateToSimulate}
          className="inline-flex items-center gap-2 px-6 py-3 font-bold rounded-lg transition-colors"
        >
          Start Workshop <ArrowRight size={18} />
        </RoleButton>
        <p className="text-xs text-muted-foreground mt-2">
          Compare signature sizes, walk the validation chain, and track the deployment roadmap.
        </p>
      </div>
      <ReadingCompleteButton />
    </div>
  )
}
