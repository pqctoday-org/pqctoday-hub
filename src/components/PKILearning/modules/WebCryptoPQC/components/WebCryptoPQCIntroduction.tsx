// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The six reading sections. Every factual sentence comes from a checked claim; the claim ids and
 * their Library sources are listed in ../data/sourceClaims.ts.
 */
import type { FC, ReactNode } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { RoleButton } from '@/components/grammar'
import { ReadingCompleteButton } from '@/components/PKILearning/ReadingCompleteButton'
import { LearnSection, useActiveLearnPath } from '@/components/PKILearning/common/LearnSection'
import { formatBytes } from '@/lib/format/units'
import { COOKIE_LIMIT_BYTES, SIZE_ROWS, base64urlLength } from '../data/workshopData'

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

export const WebCryptoPQCIntroduction: FC<Props> = ({ onNavigateToWorkshop }) => {
  useActiveLearnPath()
  const kemEk = size('ML-KEM-768', 'Encapsulation (public) key')
  const kemCt = size('ML-KEM-768', 'Ciphertext')
  const dsaPk = size('ML-DSA-65', 'Public key')
  const dsaSig = size('ML-DSA-65', 'Signature')

  return (
    <div className="w-full space-y-6">
      <LearnSection
        sectionId="three-layers-of-pqc-on-the-web"
        title="Three layers of PQC on the web"
      >
        <p className="type-body text-foreground/90">
          Post-quantum cryptography (PQC) reaches web applications through three layers, and each
          one changes on its own schedule.
        </p>
        <p className="type-body text-foreground/90">
          The first layer is the connection itself. RFC 10024 defines X25519MLKEM768, which combines
          X25519 with ML-KEM-768, as a hybrid key agreement for TLS 1.3 (see{' '}
          <Lesson to="tls-basics">TLS Basics</Lesson> and{' '}
          <Lesson to="hybrid-crypto">Hybrid Cryptography</Lesson>). Firefox 132 added it under the
          name mlkem768x25519, and Google announced that Chrome 131 would move Chrome&rsquo;s hybrid
          key exchange from the earlier Kyber design to ML-KEM. Apple says that in iOS 26, iPadOS
          26, macOS Tahoe 26 and visionOS 26, TLS connections advertise hybrid, quantum-secure key
          exchange in TLS 1.3, so servers can select X25519MLKEM768.
        </p>
        <p className="type-body text-foreground/90">
          The second layer is the platform&rsquo;s own programming interface: the Web Cryptography
          API, which lets web applications hash, sign, verify, encrypt and decrypt.
        </p>
        <p className="type-body text-foreground/90">
          The third layer is the application&rsquo;s own code. Where the platform lacks an
          algorithm, an application can ship a JavaScript implementation of it instead.
        </p>
        <p className="type-body text-foreground/90">
          Knowing which layer handles each task shows what works without changes to the application
          and what needs them. This lesson is about the second and third layers.
        </p>
      </LearnSection>

      <LearnSection
        sectionId="web-cryptography-api-and-modern-algorithms"
        title="The Web Cryptography API and Modern Algorithms"
      >
        <p className="type-body text-foreground/90">
          The W3C Web Cryptography API became a W3C Recommendation on 26 January 2017. It describes
          a JavaScript API for basic cryptographic operations in web applications, such as hashing,
          signature generation and verification, and encryption and decryption. A follow-on
          specification, Web Cryptography Level 2, was published as a First Public Working Draft on
          22 April 2025. Its <C>SubtleCrypto</C> interface provides the methods for low-level
          primitives and algorithms.
        </p>
        <p className="type-body text-foreground/90">
          The post-quantum algorithms are specified in a separate document, &ldquo;Modern Algorithms
          in the Web Cryptography API&rdquo;, a Draft Community Group Report of the W3C Web Platform
          Incubator Community Group (WICG) dated 23 October 2026. The document states that it is not
          a W3C Standard and is not on the W3C Standards Track.
        </p>
        <p className="type-body text-foreground/90">
          It adds ML-KEM, hybrid key encapsulation mechanisms (KEMs), ML-DSA, SLH-DSA and modern
          symmetric algorithms. It also adds new <C>SubtleCrypto</C> methods: <C>encapsulateKey</C>,{' '}
          <C>encapsulateBits</C>, <C>decapsulateKey</C>, <C>decapsulateBits</C> and{' '}
          <C>getPublicKey</C>, and a static <C>supports()</C> method that answers whether the
          implementation supports a given operation and algorithm. Private ML-KEM and ML-DSA keys
          are imported as seeds, in the <C>raw-seed</C> format, which the workshop uses on both of
          its paths.
        </p>
      </LearnSection>

      <LearnSection
        sectionId="what-each-runtime-supports-today"
        title="What each runtime supports today"
      >
        <p className="type-body text-foreground/90">
          Native support differs between browsers and between server-side JavaScript runtimes, so an
          application cannot assume it.
        </p>
        <p className="type-body text-foreground/90">
          The Chrome 155 beta announcement lists ML-KEM-768, ML-KEM-1024, ML-DSA-44, ML-DSA-65,
          ML-DSA-87, ChaCha20-Poly1305 and X-Wing as additions to the Web Cryptography API.
          Mozilla&rsquo;s standards position on Modern Algorithms is neutral: it says Mozilla has
          little cause to implement some of these primitives in browsers. WebKit says it is looking
          at implementing ML-KEM, ML-DSA and SHA-3, which its platforms already support. Neither
          position is evidence that anything has shipped.
        </p>
        <p className="type-body text-foreground/90">
          On the server, Node.js 24.7.0 added ML-KEM to <C>node:crypto</C> through new{' '}
          <C>crypto.encapsulate()</C> and <C>crypto.decapsulate()</C> methods and ML-DSA through the
          existing <C>crypto.sign()</C> and <C>crypto.verify()</C>. The same release added ML-KEM,
          ML-DSA, <C>getPublicKey()</C> and <C>SubtleCrypto.supports()</C> to its Web Cryptography
          API. Deno 2.9 (25 June 2026) implements ML-KEM-512, ML-KEM-768, ML-KEM-1024, ML-DSA-44,
          ML-DSA-65, ML-DSA-87 and all twelve SLH-DSA parameter sets in <C>crypto.subtle</C>, with
          the four encapsulate and decapsulate methods. Bun 1.4 (20 August 2026) supports ML-DSA and
          ML-KEM in <C>crypto.subtle</C> and <C>node:crypto</C>, but not yet ML-KEM-512, SLH-DSA or
          the <C>node:crypto</C> encapsulate and decapsulate methods.
        </p>
        <p className="type-body text-foreground/90">
          Step 1 of the workshop asks your own browser the same question, one algorithm name at a
          time.
        </p>
      </LearnSection>

      <LearnSection
        sectionId="native-first-javascript-fallback"
        title="Native first, JavaScript fallback: the pattern and its risks"
      >
        <p className="type-body text-foreground/90">
          With support this uneven, an application can check for the native algorithm first and load
          a JavaScript implementation only where it is missing. The Modern Algorithms draft&rsquo;s{' '}
          <C>supports()</C> method is made for that check.
        </p>
        <p className="type-body text-foreground/90">
          One open-source example is webpqc, a TypeScript project. Its README says it provides
          packages for FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA), plus
          experimental ones, that it uses the native implementation when one is available and falls
          back to TypeScript otherwise, and that it publishes a weekly page measuring native
          support. The workshop uses its packages as the fallback, pinned to exact versions.
        </p>
        <p className="type-body text-foreground/90">
          A fallback brings risks of its own. It must be checked byte for byte against published
          test vectors, such as the NIST ACVP and Wycheproof files, because a round trip through the
          same code does not prove it is correct. A cryptographic npm package also needs
          supply-chain checks: exact versions pinned with lockfile integrity,{' '}
          <C>npm audit signatures</C> for registry signatures and SLSA provenance, and{' '}
          <C>npm audit</C> for known advisories. Step 2 of the workshop runs both paths through the
          same vector files.
        </p>
      </LearnSection>

      <LearnSection
        sectionId="hybrid-kems-hpke-and-tokens"
        title="Hybrid KEMs, HPKE and tokens in web apps"
      >
        <p className="type-body text-foreground/90">
          Web applications can also meet post-quantum algorithms inside higher-level formats. X-Wing
          is a general-purpose hybrid KEM that combines ML-KEM-768 with X25519, specified in an
          individual Internet-Draft for the Crypto Forum Research Group (CFRG). The{' '}
          <C>draft-ietf-hpke-pq</C> draft specifies post-quantum and hybrid algorithms for Hybrid
          Public Key Encryption (HPKE). For signed tokens, RFC 9964 registers ML-DSA for JOSE and
          COSE (see <Lesson to="api-security-jwt">API Security &amp; JWT</Lesson>).
        </p>
        <p className="type-body text-foreground/90">
          Sizes shape how an application stores and sends these values. For ML-KEM-768 the
          encapsulation key is {formatBytes(kemEk)} and the ciphertext {formatBytes(kemCt)}, which
          becomes {base64urlLength(kemCt).toLocaleString('en-US')} characters of base64url text. For
          ML-DSA-65 the public key is {formatBytes(dsaPk)} and the signature {formatBytes(dsaSig)},
          which becomes {base64urlLength(dsaSig).toLocaleString('en-US')} characters.
        </p>
        <p className="type-body text-foreground/90">
          That matters for cookies. RFC 6265 says general-use user agents should support at least{' '}
          {formatBytes(COOKIE_LIMIT_BYTES)} per cookie, counting its name, value and attributes. The
          rfc6265bis draft goes further: a cookie whose name and value together exceed{' '}
          {formatBytes(COOKIE_LIMIT_BYTES)} is ignored. Step 3 of the workshop sets each size
          against that limit.
        </p>
      </LearnSection>

      <LearnSection sectionId="planning-a-web-pqc-change" title="Planning a web PQC change">
        <p className="type-body text-foreground/90">
          A plan for a web application separates the connection from the application&rsquo;s own
          cryptography.
        </p>
        <p className="type-body text-foreground/90">
          For the connection, check which hybrid TLS groups your servers, proxies and clients offer;
          the browser and operating system releases above support X25519MLKEM768.
        </p>
        <p className="type-body text-foreground/90">
          For application code, start from a cryptographic inventory (see{' '}
          <Lesson to="cbom">Cryptography Bill of Materials</Lesson>). Server code on Node.js is
          covered in{' '}
          <Lesson to="crypto-dev-apis">Cryptographic APIs &amp; Developer Languages</Lesson>.
        </p>
        <p className="type-body text-foreground/90">For browser code:</p>
        <ul className="list-disc pl-5 space-y-1 type-body text-foreground/90">
          <li>
            Check the specification&rsquo;s status: Modern Algorithms is not a W3C Standard and is
            not on the Standards Track.
          </li>
          <li>
            Check each runtime&rsquo;s support at run time; a published position is not a shipped
            feature.
          </li>
          <li>
            Test any JavaScript fallback against the NIST ACVP and Wycheproof vectors, and pin it
            with lockfile integrity, signature and provenance checks and advisory checks.
          </li>
          <li>
            Budget for size: an ML-DSA-65 signature is{' '}
            {base64urlLength(dsaSig).toLocaleString('en-US')} characters of base64url, more than the{' '}
            {formatBytes(COOKIE_LIMIT_BYTES)} limit a cookie&rsquo;s name and value share under
            rfc6265bis.
          </li>
        </ul>
        <RoleButton emphasis="secondary" onClick={onNavigateToWorkshop} className="gap-1.5">
          Check your runtime in the Workshop <ArrowRight size={14} aria-hidden="true" />
        </RoleButton>
      </LearnSection>

      <ReadingCompleteButton />
    </div>
  )
}
