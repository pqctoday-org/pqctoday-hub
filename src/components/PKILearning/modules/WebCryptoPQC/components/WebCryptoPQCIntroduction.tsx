// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The six reading sections. Every factual sentence comes from a checked claim; the claim ids and
 * their Library sources are listed in ../data/sourceClaims.ts.
 */
import { SectionQuestions } from '@/components/PKILearning/common/SectionQuestions'
import type { FC, ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowRight, CheckCircle2, Code2, Cpu, Layers, Scale, ShieldCheck } from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import { InlineTooltip } from '@/components/ui/InlineTooltip'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { useSectionAnchors } from '@/components/PKILearning/common/LearnSection'
import { ReaderSection } from '@/components/PKILearning/common/ReaderSection'
import { ResponsiveTable } from '@/components/ui/ResponsiveTable'
import { formatBytes } from '@/lib/format/units'
import { COOKIE_LIMIT_BYTES, SIZE_ROWS, base64urlLength } from '../data/workshopData'
import { WebCryptoCookieSizeVisual, WebCryptoRuntimeGateVisual } from './WebCryptoPQCVisuals'

interface Props {
  onNavigateToWorkshop: () => void
}

const Lesson: FC<{ to: string; children: ReactNode }> = ({ to, children }) => (
  <Link to={`/learn/${to}`} className="text-primary hover:underline">
    {children}
  </Link>
)
const C: FC<{ children: ReactNode }> = ({ children }) => (
  <code className="type-code">{children}</code>
)

const size = (algorithm: string, object: string) =>
  SIZE_ROWS.find((r) => r.algorithm === algorithm && r.object === object)!.bytes

const WEB_LAYERS = [
  {
    eyebrow: 'Layer 1 · Transport',
    title: 'TLS 1.3 connection',
    summary:
      'RFC 10024 defines X25519MLKEM768 for hybrid key agreement in TLS 1.3 — already shipping in Chrome 131, Firefox 132 (mlkem768x25519), and Apple OS 26.',
  },
  {
    eyebrow: 'Layer 2 · Platform API',
    title: 'Web Cryptography API',
    summary:
      'The browser or JavaScript runtime’s native SubtleCrypto interface for hashing, signing, verifying, encrypting, decrypting, and (in the Modern Algorithms draft) key encapsulation mechanisms (KEMs).',
  },
  {
    eyebrow: 'Layer 3 · App code',
    title: 'Application fallback',
    summary:
      'When the platform lacks an algorithm, the application ships a pinned JavaScript implementation verified byte for byte against published test vectors.',
  },
] as const

const SPEC_STAGES = [
  {
    eyebrow: 'W3C Recommendation · 26 Jan 2017',
    title: 'Web Cryptography API',
    detail:
      'Standard JavaScript API for classical hashing, signatures, and encryption via SubtleCrypto.',
  },
  {
    eyebrow: 'W3C Working Draft · 21 Dec 2026 (first published 22 Apr 2025)',
    title: 'Web Cryptography Level 2',
    detail: 'Follow-on W3C specification updating the core SubtleCrypto interface.',
  },
  {
    eyebrow: 'WICG Draft Report · 21 Dec 2026',
    title: 'Modern Algorithms',
    detail:
      'Not a W3C Standard and not on the Standards Track. Adds ML-KEM, hybrid KEMs, ML-DSA, SLH-DSA, encapsulate/decapsulate methods, getPublicKey, supports(), and raw-seed import.',
  },
] as const

const RUNTIME_SUPPORT_ROWS: readonly (readonly [string, string, string, string, string])[] = [
  ['Chrome 155', 'Browser', '768, 1024 (+ X-Wing)', '44, 65, 87', 'Not listed'],
  ['Firefox (Mozilla)', 'Browser', 'Nightly builds only', 'Not stated', 'Not stated'],
  ['Safari (WebKit)', 'Browser', 'Evaluating', 'Evaluating', 'Not stated'],
  [
    'Node.js 24.7.0',
    'Server',
    'Yes (node:crypto; Web Crypto experimental)',
    'Yes (node:crypto; Web Crypto experimental)',
    'Not listed',
  ],
  ['Deno 2.9 (25 Jun 2026)', 'Server', '512, 768, 1024', '44, 65, 87', 'All 12 sets'],
  ['Bun 1.4 (20 Aug 2026)', 'Server', 'Yes (not 512)', 'Yes', 'No'],
]

export const WebCryptoPQCIntroduction: FC<Props> = ({ onNavigateToWorkshop }) => {
  useSectionAnchors()
  const kemEk = size('ML-KEM-768', 'Encapsulation (public) key')
  const kemCt = size('ML-KEM-768', 'Ciphertext')
  const dsaPk = size('ML-DSA-65', 'Public key')
  const dsaSig = size('ML-DSA-65', 'Signature')

  return (
    <div className="w-full space-y-8">
      <ReaderSection sectionId="three-layers-of-pqc-on-the-web" className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Layers size={22} className="text-primary" aria-hidden="true" />
          </div>
          <h2 className="type-section-title">Three layers of PQC on the web</h2>
        </div>
        <p className="type-body text-foreground/90">
          Post-quantum cryptography (PQC) reaches web applications through three layers, and each
          one changes on its own schedule. Knowing which layer handles each task shows what works
          without changes to the application and what needs them. This lesson focuses on the second
          and third layers.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {WEB_LAYERS.map((item) => (
            <div
              key={item.title}
              className="bg-muted/50 rounded-lg p-4 border border-border space-y-1.5"
            >
              <div className="type-eyebrow text-primary">{item.eyebrow}</div>
              <h3 className="type-block-title">{item.title}</h3>
              <p className="type-small text-muted-foreground">{item.summary}</p>
            </div>
          ))}
        </div>

        <p className="type-body text-foreground/90">
          For the connection layer, RFC 10024 defines X25519MLKEM768 for TLS 1.3. It is a hybrid key
          agreement that combines X25519 with ML-KEM-768 (see{' '}
          <Lesson to="tls-basics">TLS Basics</Lesson> and{' '}
          <Lesson to="hybrid-crypto">Hybrid Cryptography</Lesson>). Firefox 132 added it under the
          name mlkem768x25519, Google moved Chrome 131 from the earlier Kyber design to ML-KEM, and
          Apple advertises hybrid quantum-secure TLS 1.3 key exchange in iOS 26, iPadOS 26, macOS
          Tahoe 26 and visionOS 26.
        </p>
        <SectionQuestions section="three-layers-of-pqc-on-the-web" />
      </ReaderSection>

      <ReaderSection sectionId="web-cryptography-api-and-modern-algorithms" className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Code2 size={22} className="text-primary" aria-hidden="true" />
          </div>
          <h2 className="type-section-title">The Web Cryptography API and Modern Algorithms</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SPEC_STAGES.map((spec) => (
            <div
              key={spec.title}
              className="bg-muted/50 rounded-lg p-4 border border-border space-y-1.5"
            >
              <div className="type-small text-muted-foreground">{spec.eyebrow}</div>
              <h3 className="type-block-title">{spec.title}</h3>
              <p className="type-small text-muted-foreground">{spec.detail}</p>
            </div>
          ))}
        </div>

        <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-1.5">
          <h3 className="type-block-title">New SubtleCrypto surface in Modern Algorithms</h3>
          <p className="type-body text-foreground/90">
            The draft adds <InlineTooltip term="ML-KEM">ML-KEM</InlineTooltip>, hybrid key
            encapsulation mechanisms (KEMs), <InlineTooltip term="ML-DSA">ML-DSA</InlineTooltip>,{' '}
            <InlineTooltip term="SLH-DSA">SLH-DSA</InlineTooltip> and modern symmetric algorithms,
            together with <C>encapsulateKey</C>, <C>encapsulateBits</C>, <C>decapsulateKey</C>,{' '}
            <C>decapsulateBits</C>, <C>getPublicKey</C>, and a static <C>supports()</C> method. In
            raw form, a private ML-KEM or ML-DSA key is its seed (<C>raw-seed</C>); <C>pkcs8</C> and{' '}
            <C>jwk</C> also work. The workshop uses the seed on both paths.
          </p>
        </div>
        <SectionQuestions section="web-cryptography-api-and-modern-algorithms" />
      </ReaderSection>

      <ReaderSection sectionId="what-each-runtime-supports-today" className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Cpu size={22} className="text-primary" aria-hidden="true" />
          </div>
          <h2 className="type-section-title">What each runtime supports today</h2>
        </div>
        <p className="type-body text-foreground/90">
          Native support differs between browsers and between server-side JavaScript runtimes, so an
          application cannot assume it. A published standards position is not evidence that anything
          has shipped.
        </p>

        <ResponsiveTable
          caption="Published native post-quantum support across browsers and server JavaScript runtimes"
          head={['Runtime', 'Kind', 'ML-KEM', 'ML-DSA', 'SLH-DSA']}
          strongFirstColumn
          rows={RUNTIME_SUPPORT_ROWS.map(([runtime, kind, kem, dsa, slh]) => [
            runtime,
            kind,
            kem,
            dsa,
            slh,
          ])}
        />

        <p className="type-small text-muted-foreground">
          Node.js 24.7.0 needs OpenSSL 3.5 or later for these algorithms. It also exposes{' '}
          <C>crypto.encapsulate()</C>, <C>crypto.decapsulate()</C>, <C>getPublicKey()</C> and{' '}
          <C>SubtleCrypto.supports()</C>. The Node.js documentation marks the Modern Algorithms part
          of its Web Cryptography API as under active development, so it can still change. It also
          shows that <C>node:crypto</C> gained SLH-DSA in 24.8.0; its Web Cryptography API does not
          list SLH-DSA. Chrome&rsquo;s list comes from the Chrome 155 beta announcement, and Chrome
          155 reached the Stable channel on 6 October 2026. Firefox 157 added ML-KEM to Web Crypto
          behind a preference that is on by default only in Nightly builds; Mozilla&rsquo;s position
          on the Modern Algorithms draft as a whole is neutral. Step 1 of the workshop asks your own
          browser which algorithms it offers, one name at a time.
        </p>
        <SectionQuestions section="what-each-runtime-supports-today" />
      </ReaderSection>

      <ReaderSection sectionId="native-first-javascript-fallback" className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <ShieldCheck size={22} className="text-primary" aria-hidden="true" />
          </div>
          <h2 className="type-section-title">
            Native first, JavaScript fallback: the pattern and its risks
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-2">
            <h3 className="type-block-title">The native-first pattern</h3>
            <p className="type-body text-foreground/90">
              Check for the native algorithm first using <C>SubtleCrypto.supports?.()</C>, because a
              browser without this draft lacks the method itself, and load a JavaScript
              implementation only where native support is missing.
            </p>
            <p className="type-small text-muted-foreground">
              One open-source example is <C>webpqc</C>, a TypeScript project providing packages for
              FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA) that calls the native API
              when available and falls back to TypeScript otherwise. The workshop uses its packages
              pinned to exact versions.
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-2">
            <h3 className="type-block-title">Verification &amp; supply-chain controls</h3>
            <ul className="list-disc pl-5 space-y-1.5 type-small text-foreground/90">
              <li>
                Check the fallback&apos;s output byte for byte against published{' '}
                <strong>NIST ACVP</strong> and <strong>Wycheproof</strong> test vectors. Decrypting
                your own output only shows that your two functions agree with each other, not that
                they follow the standard.
              </li>
              <li>Pin exact package versions with lockfile integrity hashes.</li>
              <li>
                Run <C>npm audit signatures</C> for registry signatures and SLSA provenance, plus{' '}
                <C>npm audit</C> for known advisories.
              </li>
            </ul>
            <p className="type-small text-muted-foreground">
              Step 2 of the workshop runs both paths through the same published vector files.
            </p>
          </div>
        </div>
        <WebCryptoRuntimeGateVisual />
        <SectionQuestions section="native-first-javascript-fallback" />
      </ReaderSection>

      <ReaderSection sectionId="hybrid-kems-hpke-and-tokens" className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Scale size={22} className="text-primary" aria-hidden="true" />
          </div>
          <h2 className="type-section-title">Hybrid KEMs, HPKE and tokens in web apps</h2>
        </div>
        <p className="type-body text-foreground/90">
          Web applications also meet post-quantum algorithms inside higher-level formats: X-Wing
          (ML-KEM-768 + X25519, CFRG individual Internet-Draft; the Modern Algorithms draft calls it{' '}
          <C>MLKEM768-X25519</C>), <C>draft-ietf-hpke-pq</C> for Hybrid Public Key Encryption
          (HPKE), and RFC 9964 registering ML-DSA for JOSE and COSE signed tokens (see{' '}
          <Lesson to="api-security-jwt">API Security &amp; JWT</Lesson>).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-1">
            <div className="type-small text-muted-foreground">ML-KEM-768 public key</div>
            <div className="type-block-title">{formatBytes(kemEk)}</div>
            <div className="type-small text-muted-foreground">
              {base64urlLength(kemEk).toLocaleString('en-US')} base64url chars
            </div>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-1">
            <div className="type-small text-muted-foreground">ML-KEM-768 ciphertext</div>
            <div className="type-block-title">{formatBytes(kemCt)}</div>
            <div className="type-small text-muted-foreground">
              {base64urlLength(kemCt).toLocaleString('en-US')} base64url chars
            </div>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-1">
            <div className="type-small text-muted-foreground">ML-DSA-65 public key</div>
            <div className="type-block-title">{formatBytes(dsaPk)}</div>
            <div className="type-small text-muted-foreground">
              {base64urlLength(dsaPk).toLocaleString('en-US')} base64url chars
            </div>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-1">
            <div className="type-small text-muted-foreground">ML-DSA-65 signature</div>
            <div className="type-block-title text-status-error">{formatBytes(dsaSig)}</div>
            <div className="type-small text-status-error">
              {base64urlLength(dsaSig).toLocaleString('en-US')} base64url chars (&gt;{' '}
              {formatBytes(COOKIE_LIMIT_BYTES)} limit)
            </div>
          </div>
        </div>

        <p className="type-body text-foreground/90">
          RFC 6265 says general-use user agents should support at least{' '}
          {formatBytes(COOKIE_LIMIT_BYTES)} per cookie (name, value and attributes), and the{' '}
          <C>rfc6265bis</C> draft ignores any cookie whose name and value exceed{' '}
          {formatBytes(COOKIE_LIMIT_BYTES)}. Step 3 of the workshop sets each size against that
          limit.
        </p>
        <WebCryptoCookieSizeVisual />
        <SectionQuestions section="hybrid-kems-hpke-and-tokens" />
      </ReaderSection>

      <ReaderSection sectionId="planning-a-web-pqc-change" className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <CheckCircle2 size={22} className="text-primary" aria-hidden="true" />
          </div>
          <h2 className="type-section-title">Planning a web PQC change</h2>
        </div>
        <p className="type-body text-foreground/90">
          A plan for a web application separates the connection from the application&rsquo;s own
          cryptography.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-2">
            <h3 className="type-block-title">Connection &amp; server inventory</h3>
            <ul className="list-disc pl-5 space-y-1.5 type-small text-foreground/90">
              <li>
                Check which hybrid TLS groups your servers, proxies and clients offer (
                <C>X25519MLKEM768</C>).
              </li>
              <li>
                Start application work from a cryptographic inventory (see{' '}
                <Lesson to="cbom">Cryptography Bill of Materials</Lesson>).
              </li>
              <li>
                Review server-side Node.js APIs in{' '}
                <Lesson to="crypto-dev-apis">Cryptographic APIs &amp; Developer Languages</Lesson>.
              </li>
            </ul>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-2">
            <h3 className="type-block-title">Browser code checklist</h3>
            <ul className="list-disc pl-5 space-y-1.5 type-small text-foreground/90">
              <li>
                Track specification maturity: Modern Algorithms is not a W3C Standard and is not on
                the Standards Track.
              </li>
              <li>
                Detect each algorithm at run time; a published vendor position is not a shipped
                feature.
              </li>
              <li>
                Verify any JS fallback against NIST ACVP &amp; Wycheproof vectors, with lockfile
                pins, <C>npm audit signatures</C> and <C>npm audit</C>.
              </li>
              <li>
                Budget for size: an ML-DSA-65 signature is{' '}
                {base64urlLength(dsaSig).toLocaleString('en-US')} base64url chars — above the{' '}
                {formatBytes(COOKIE_LIMIT_BYTES)} <C>rfc6265bis</C> cookie ceiling.
              </li>
            </ul>
          </div>
        </div>

        <RoleButton emphasis="primary" onClick={onNavigateToWorkshop} className="gap-1.5">
          Check your runtime in the Workshop <ArrowRight size={14} aria-hidden="true" />
        </RoleButton>
        <SectionQuestions section="planning-a-web-pqc-change" />
      </ReaderSection>

      <ReadingCompleteButton />
    </div>
  )
}
