// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'cms',
    id: 'mozilla-thunderbird-support-openpgp-post-quantum-algorithms',
    question:
      'Does Mozilla Thunderbird support OpenPGP post-quantum algorithms or composite CMS certificates yet?',
    answer: [
      'Not in stable releases yet, as Mozilla Thunderbird limits post-quantum OpenPGP testing to Thunderbird Daily behind an experimental setting.',
      "Mozilla's issue tracker documents adding a second experimental copy of RNP, its OpenPGP library, to test hybrid ML-KEM-768+X25519 encryption subkeys on version 4 keys.",
      "For S/MIME, Mozilla's Network Security Services (NSS) library added pure ML-DSA certificate chain verification in late 2026 rather than composite Cryptographic Message Syntax (CMS) certificates.",
    ],
  },
  {
    section: 'cms',
    id: 'ietf-composite-signatures-compare-dual-certificate-counter',
    question:
      'How do IETF composite signatures compare to dual-certificate and counter-signature approaches in CMS and S/MIME?',
    answer: [
      'Composite signatures trade away legacy client compatibility for strict combined verification, whereas dual certificates and counter-signatures keep older verifiers working with weaker stripping protection.',
      'IETF RFC 10073 and RFC 10082 standardize Composite ML-DSA in one certificate and strict AND verification, explicitly providing no application backwards compatibility with un-upgraded clients.',
      'RFC 9763 links two separate certificates with a RelatedCertificate extension so S/MIME senders can attach separate CMS SignerInfo structures, increasing certificate overhead and enabling legacy fallback.',
      'RFC 5652 defines a countersignature as an unsigned attribute that signs an existing signature value, so the original signature does not protect it from removal.',
    ],
  },
  {
    section: 'cms',
    id: 'attacker-strip-post-quantum-half-hybrid-s',
    question:
      'Can an attacker strip the post-quantum half of a hybrid S/MIME or OpenPGP signature?',
    answer: [
      'Yes for separate dual signatures in S/MIME when clients still accept classical signatures alone, but no for RFC 9980 OpenPGP composite signatures.',
      'RFC 9955 defines a stripping attack as removing the post-quantum component signature and submitting only the remaining traditional signature to a verifier checking one component.',
      'RFC 9980 requires OpenPGP composite ML-DSA and EdDSA implementations to validate both component signatures successfully before reporting a signature as valid.',
      'A system policy that requires both signatures prevents such a silent downgrade, as do RFC 10073 composites, which operate in a strict AND mode.',
    ],
  },
  {
    section: 'cms',
    id: '30-year-pdf-archiving-organizations-choose-ml',
    question: 'For 30-year PDF archiving, should organizations choose ML-DSA or SLH-DSA?',
    answer: [
      'Hash-based SLH-DSA is more conservative for 30-year PDF archives because it relies only on hash functions, while lattice-based ML-DSA is smaller and much faster.',
      'NIST standardized ML-DSA (FIPS 204) as its primary signature standard and SLH-DSA (FIPS 205) on a different math approach as a backup if ML-DSA proves vulnerable.',
      'The UK National Cyber Security Centre notes that hash-based signatures like SLH-DSA are unsuitable for general use because their signatures are large and much slower than ML-DSA.',
      'ETSI TS 119 312 V2.2.1 lists both for PDF signatures, but says ML-DSA should be combined with a classical signature; for time-stamps kept for more than 20 years, it recommends SLH-DSA, LMS, XMSS or a hybrid scheme.',
    ],
  },
  {
    section: 'cms',
    id: 'post-quantum-re-timestamping-protect-old-rsa',
    question:
      'How does post-quantum re-timestamping protect an old RSA-signed PDF from future forgery?',
    answer: [
      'A post-quantum time-stamping authority signs a hash covering the PDF, old RSA signature, and prior validation data, proving they existed before RSA broke.',
      'ETSI EN 319 142-1 specifies that a PDF Document Time-stamp hashes the entire document bytes, including embedded certificates and revocation records, excluding only the new timestamp itself.',
      'RFC 4998 explains that archive timestamps are renewed before earlier algorithms weaken by hashing and timestamping the existing evidence under a newer timestamp.',
      'ETSI TS 119 312 V2.2.1 says that applying preservation measures in time keeps a signature possible to validate, and keeps proof that the signed data existed, even when the original algorithms are no longer secure; renewed evidence can use hash-based or hybrid signatures.',
    ],
  },
  {
    section: 'cms',
    id: 'organizations-need-re-sign-20-year-pdf',
    question:
      'Do organizations need to re-sign a 20-year PDF archive, or is a post-quantum archive timestamp enough?',
    answer: [
      "Applying a post-quantum archive timestamp before existing algorithms weaken is enough when prior validation data is intact, so re-signing with the original signers' keys is unnecessary.",
      'ETSI TS 119 312 V2.2.1 says that applying preservation measures in time keeps an old signature possible to validate even when its original algorithms are no longer secure; for evidence meant to last more than 20 years, for example, the renewal can use hash-based or hybrid signatures.',
      'RFC 4998 states that simple timestamp renewal hashes and timestamps an existing archive timestamp with a new one when the public-key algorithm is losing security.',
      'ETSI EN 319 142-1 notes that PAdES-B-LTA signatures may incorporate additional document timestamps after embedding all required certificates and revocation data.',
    ],
  },
  {
    section: 'smime',
    id: 'larger-ml-dsa-signatures-affect-exchange-server',
    question:
      'How do larger ML-DSA signatures affect Exchange server storage and mail gateway bandwidth?',
    answer: [
      'With a leaf and an intermediate certificate, each ML-DSA-65 signature adds about 14 kilobytes, or 19 after Base64, so Exchange storage and gateway bandwidth grow with signed volume.',
      'NIST FIPS 204 specifies that ML-DSA-65 uses a 1,952-byte public key and a 3,309-byte signature, compared to roughly 64 B for classical ECDSA.',
      'Microsoft documents that Base64 encoding, which converts binary email attachments into text for transport, increases message size by approximately 33 percent across Exchange.',
      'The UK National Cyber Security Centre notes that larger post-quantum parameter sets require greater processing power and bandwidth, and have larger keys or signatures.',
    ],
  },
  {
    section: 'smime',
    id: 'post-quantum-s-mime-certificate-chains-push',
    question:
      'Will post-quantum S/MIME certificate chains push signed emails over mobile or SMTP message size limits?',
    answer: [
      'No, post-quantum S/MIME chains using ML-DSA add tens of kilobytes after Base64 encoding, staying far below common email message size limits of 25 megabytes or more.',
      'Microsoft documents that Exchange Online defaults to 35 megabytes for sending and 36 megabytes for receiving, supporting custom mailbox limits up to 150 megabytes.',
      'Google documents a 25 megabyte attachment limit for personal Gmail accounts, while Microsoft notes Base64 encoding expands binary email data by approximately 33 percent.',
      'Even with SLH-DSA signatures reaching up to 49,856 B under FIPS 205, only messages already near a tight attachment cap would exceed limits.',
    ],
  },
  {
    section: 'cms',
    id: 'plain-english-difference-ml-dsa-slh-dsa',
    question:
      'What is the plain-English difference between ML-DSA and SLH-DSA, and why are there two signing standards?',
    answer: [
      "ML-DSA is NIST's fast, compact primary signing standard built on lattice math, while SLH-DSA is a larger, slower backup built purely on hash functions.",
      'NIST standardized ML-DSA (FIPS 204) for general digital signatures and SLH-DSA (FIPS 205) on a different mathematical approach in case ML-DSA ever proves vulnerable.',
      'ML-DSA-65 signatures take 3,309 B under FIPS 204, while RFC 9980 notes that SLH-DSA signing can take over two thousand times as long as ML-DSA-87.',
      "The UK National Cyber Security Centre notes that ML-DSA fits general use, while SLH-DSA's large signatures and slower speed restrict it to specialized roles.",
    ],
  },
  {
    section: 'cms',
    id: 'hybrid-openpgp-signature-attach-two-separate-signatures',
    question: 'Does a hybrid OpenPGP signature attach two separate signatures to one message?',
    answer: [
      'A composite hybrid OpenPGP signature combines classical and post-quantum components inside one version 6 signature packet rather than attaching two separate signatures.',
      'Under IETF RFC 9980, a composite signature packet holds a classical EdDSA signature alongside a post-quantum ML-DSA signature value as fixed-length byte strings.',
      'IETF RFC 9980 requires verifying software to validate both component signatures before reporting the composite signature as valid.',
      'OpenPGP also permits attaching multiple separate signature packets for legacy fallback, which RFC 9980 treats as non-composite multiple signatures rather than a composite signature.',
    ],
  },
  {
    section: 'cms',
    id: 'ietf-rfc-9980-choose-composite-ed25519-ml',
    question:
      'Why did IETF RFC 9980 choose composite Ed25519+ML-DSA keys instead of separate subkeys?',
    answer: [
      'IETF RFC 9980 binds classical Ed25519 and post-quantum ML-DSA into one composite signature to prevent signature-stripping downgrade attacks and force both checks together.',
      'With multiple separate signatures, an attacker can remove one signature so only a weaker classical signature remains during verification.',
      'In OpenPGP composite signatures, the hashed metadata includes the composite algorithm identifier, so extracting one component produces an invalid signature.',
      'IETF RFC 9980 requires verifiers to validate both the ML-DSA and EdDSA components together before accepting the signature as valid.',
    ],
  },
  {
    section: 'cms',
    id: 'could-future-quantum-computer-forge-pgp-emails',
    question:
      'Could a future quantum computer forge PGP emails in my name from an archived signed email?',
    answer: [
      'Yes, a future cryptanalytically relevant quantum computer, meaning one able to break classical public-key math, could forge PGP signatures to impersonate the key owner.',
      'The UK National Cyber Security Centre warns that an attacker with such a computer could forge signatures or tamper with data protected by classical signatures.',
      'Under IETF RFC 9580, revoking an old PGP key signals that the key is no longer to be used for signing.',
      'To preserve trust in past emails, IETF RFC 3161 timestamps prove data existed before a set time, and RFC 4998 renews timestamps before algorithms weaken.',
    ],
  },
  {
    section: 'cms',
    id: 'teams-pilot-post-quantum-s-mime-internal',
    question:
      'Should teams pilot post-quantum S/MIME on an internal PKI first or wait for public CAs?',
    answer: [
      "Pilot on a parallel internal public key infrastructure (PKI) first, because that is feasible now, while DigiCert's CertCentral does not currently issue public ML-DSA certificates.",
      'DigiCert states that it supports ML-DSA and ML-KEM for private certificates while CertCentral does not currently issue public CA certificates with those algorithms.',
      'Microsoft advises building a parallel ML-DSA certification authority hierarchy to test issuance without disrupting operations, noting that not all third-party applications recognize ML-DSA yet.',
      'The UK National Cyber Security Centre notes that it is difficult to change an individual signature algorithm in isolation within a PKI.',
    ],
  },
  {
    section: 'cms',
    id: 'e-signature-vendor-actually-promising-claims-platform',
    question:
      'What is an e-signature vendor actually promising when it claims its platform is crypto-agile?',
    answer: [
      'A crypto-agile e-signature platform promises the ability to swap signing algorithms, certificates, and timestamps without rebuilding workflows or breaking ongoing operations.',
      'NIST CSWP 39 defines cryptographic agility as the capabilities needed to replace and adapt cryptographic algorithms across software, protocols, and infrastructure while preserving security and operations.',
      'DocuSign describes supporting hybrid cryptography so classical algorithms like RSA and post-quantum algorithms like ML-DSA can coexist while customers migrate gradually.',
      'CISA, NSA, and NIST say solid vendor roadmaps should describe the planned migration, with timelines for testing post-quantum algorithms and integrating them into products.',
    ],
  },
  {
    section: 'cms',
    id: 'care-about-quantum-computers-breaking-email-signatures',
    question:
      'Why care about quantum computers breaking email signatures before large machines exist?',
    answer: [
      'Upgrading email signatures matters now because cryptographic transitions take many years across certificate authorities and clients, and archived signed messages can face future forgery.',
      'NIST IR 8547 notes that previous cryptographic transitions have taken 10 to 20 years, leaving little margin before upcoming migration deadlines.',
      'NIST IR 8547 explains that although signatures are not vulnerable to harvest-now-decrypt-later attacks, migrating them is urgent because many parties need to coordinate.',
      'RFC 4998 adds that public-key algorithms can weaken over long archival periods, increasing the likelihood that attackers can forge archived signed data.',
    ],
  },
  {
    section: 'smime',
    id: 'cms-signeddata-carry-ml-dsa-signature-without',
    question:
      'How does CMS SignedData carry an ML-DSA signature without breaking older ASN.1 parsers?',
    answer: [
      'CMS SignedData carries an ML-DSA signature inside the existing SignerInfo fields, keeping standard ASN.1, a data-encoding format, intact for older parsers.',
      'RFC 9882 requires the signatureAlgorithm field to hold one of the ML-DSA object identifiers, numeric tags naming algorithms, with the parameters field absent.',
      'RFC 9882 places the raw ML-DSA signature bytes inside the existing signature field, which RFC 5652 defines as an OCTET STRING, an arbitrary byte sequence.',
    ],
  },
  {
    section: 'smime',
    id: 'ml-dsa-cms-verification-fail-openssl-bouncy',
    question: 'Why can ML-DSA CMS verification fail between OpenSSL and Bouncy Castle?',
    answer: [
      'Verification can fail when libraries disagree on pre-standard Dilithium versus final ML-DSA, pure versus pre-hash modes, context strings, or draft versus final CMS rules.',
      'RFC 9882 states that pre-standard Dilithium is incompatible with ML-DSA, omits HashML-DSA pre-hashing in CMS, and sets the context string to empty.',
      'OpenSSL documents that pure ML-DSA prepends a domain byte and optional context string by default, so disabling message encoding or changing context breaks verification.',
      'Bouncy Castle notes that its initial CMS SignedData ML-DSA implementation followed IETF drafts, which can differ from finalized RFC 9882 conventions.',
    ],
  },
  {
    section: 'smime',
    id: 'cms-pure-ml-dsa-hashml-dsa-used',
    question:
      'In CMS, when should pure ML-DSA or HashML-DSA be used, and must you pass the whole file?',
    answer: [
      'RFC 9882 specifies only pure ML-DSA in CMS, omitting HashML-DSA pre-hashing, and signers do not pass the whole file when signed attributes are used.',
      'RFC 9882 explains that CMS usually signs a compact set of signed attributes holding a hash of the content, so pre-hashing offers no benefit.',
      'When signed attributes are present, pure ML-DSA signs only the encoded SignedAttrs block containing a content-type attribute and a message-digest hash of the file.',
      'Only when signed attributes are absent does pure ML-DSA sign the entire encapsulated file content directly.',
    ],
  },
  {
    section: 'smime',
    id: 'adding-post-quantum-signature-invalidate-earlier-pdf',
    question:
      'Why did adding a post-quantum signature invalidate an earlier PDF approval signature?',
    answer: [
      'Adding a signature invalidates an earlier PDF signature when the signing tool rewrites the file instead of using an incremental update, or when DocMDP permissions forbid changes.',
      'ISO 32000-1 specifies that a PDF signature hashes a ByteRange of the file, and incremental updates preserve that original signed byte range.',
      'If a tool rewrites the PDF instead of appending an incremental update, the earlier ByteRange changes and recomputing its digest fails validation.',
      'ISO 32000-1 also defines DocMDP certification permission level 1, which forbids all changes and invalidates the certification if any later signature is added.',
    ],
  },
  {
    section: 'smime',
    id: 'happens-hsm-reuses-state-crashes-while-signing',
    question: 'What happens if an HSM reuses state or crashes while signing with LMS or XMSS?',
    answer: [
      'Reusing a one-time signing state in LMS or XMSS breaks security and enables signature forgery, so hardware security modules must save updated state before releasing signatures.',
      'NIST SP 800-208 warns that if an attacker obtains signatures on two different messages from one one-time key, creating forgeries becomes computationally feasible.',
      'To prevent reuse after crashes, NIST SP 800-208 requires hardware modules to increment the leaf index and store it in nonvolatile storage before exporting any signature.',
      'RFC 10033 adds that implementers must keep volatile and non-volatile state synchronized and ensure key backups can never reuse an already-spent one-time key.',
    ],
  },
]
