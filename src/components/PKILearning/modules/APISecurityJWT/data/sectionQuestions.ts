// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'current-jwt-algorithms',
    id: 'apis-switch-all-jwts-hs256-256-bit',
    question:
      'Can APIs switch all JWTs to HS256 with a 256-bit secret to avoid post-quantum signature sizes?',
    answer: [
      'No, switching all JSON Web Tokens (JWTs) to HS256 trades away asymmetric security because every verifying service needs the same shared secret.',
      'IETF RFC 7515 explains that symmetric Message Authentication Codes (MACs) cannot prove origination to third parties because any key holder can generate matching tags.',
      'If any verifying resource server is compromised, an attacker holding that shared secret can forge valid tokens for any user or service.',
      'IETF RFC 9068 recommends asymmetric cryptography for JWT access tokens because it makes it simpler for resource servers to obtain what they need for validation.',
    ],
  },
  {
    section: 'current-jwt-algorithms',
    id: 'harvest-now-decrypt-later-matter-encrypted-jwe',
    question:
      'Why does harvest now, decrypt later matter for encrypted JWE tokens when APIs already use HTTPS?',
    answer: [
      'Harvest now, decrypt later still threatens JSON Web Encryption (JWE) tokens because HTTPS only protects traffic inside a Transport Layer Security (TLS) tunnel.',
      'IETF RFC 6819 notes that tokens can leak outside transport connections through browser caches, log files, or history, where attackers can collect them.',
      'Once a token leaves a TLS connection at a proxy or enters storage, only its JWE encryption shields the payload.',
      'IETF RFC 9958 warns that adversaries can store classically encrypted data today and decrypt it once a cryptographically relevant quantum computer (CRQC) exists.',
    ],
  },
  {
    section: 'current-jwt-algorithms',
    id: 'difference-ml-dsa-ml-kem-securing-api',
    question: 'What is the difference between ML-DSA and ML-KEM when securing an API with OAuth?',
    answer: [
      'ML-DSA creates post-quantum digital signatures that prove token authenticity and stop forgery, while ML-KEM establishes shared secret keys to keep data confidential.',
      'In OAuth application programming interfaces (APIs), ML-DSA signs access tokens, identity tokens, and Demonstrating Proof of Possession (DPoP) proofs that bind tokens to client keys.',
      'By contrast, ML-KEM is a key-encapsulation mechanism (KEM) that lets two parties agree on a shared secret over a public channel.',
      'APIs use that ML-KEM shared secret with symmetric encryption to protect JSON Web Encryption (JWE) token payloads or Transport Layer Security (TLS) connections.',
    ],
  },
  {
    section: 'current-jwt-algorithms',
    id: 'enabling-post-quantum-tls-x25519mlkem768-load-balancers',
    question:
      'Does enabling post-quantum TLS with X25519MLKEM768 on load balancers fully protect JWTs?',
    answer: [
      'No, enabling hybrid X25519MLKEM768 on load balancers only protects Transport Layer Security (TLS) traffic confidentiality up to where that TLS connection terminates.',
      'Internal hops behind the load balancer remain unprotected unless they also negotiate post-quantum TLS, and stored classically encrypted tokens remain vulnerable.',
      'Transport encryption also does not prevent classical JSON Web Signature (JWS) forgery once a cryptographically relevant quantum computer (CRQC) can recover signing keys.',
      "IETF RFC 9958 notes that Shor's algorithm breaks classical public-key schemes like RSA and elliptic curve cryptography, requiring separate migration for token signatures.",
    ],
  },
  {
    section: 'current-jwt-algorithms',
    id: 'happens-machine-machine-api-authentication-attacker-breaks',
    question:
      'What happens to machine-to-machine API authentication if an attacker breaks signing keys in the future?',
    answer: [
      'If an attacker breaks classical signing keys with a future quantum computer, they can forge tokens and impersonate automated services without stealing secrets.',
      'Under IETF RFC 7523, machine-to-machine clients authenticate to an OAuth token endpoint using signed JSON Web Token (JWT) client assertions called private_key_jwt.',
      "An attacker who recovers a service's private signing key can mint valid client assertions or forge service-to-service JWT access tokens defined in IETF RFC 9068.",
      'Any long-lived pinned public key still trusted by authorization servers or APIs remains an open entry point until verifiers retire that key.',
    ],
  },
  {
    section: 'current-jwt-algorithms',
    id: 'symmetric-jwt-algorithms-like-hs256-a256gcm-resist',
    question:
      "How do symmetric JWT algorithms like HS256 and A256GCM resist Grover's algorithm compared to RS256?",
    answer: [
      'Symmetric JSON Web Token (JWT) algorithms like HS256 and A256GCM remain secure against quantum computers, whereas asymmetric RS256 breaks completely.',
      "Grover's quantum search algorithm gives only a quadratic speedup, roughly halving brute-force strength so 256-bit keys like AES-256-GCM still keep about 128-bit security.",
      "IETF RFC 9958 notes that doubling key and digest lengths can typically mitigate Grover's algorithm where the risk applies, so 256-bit symmetric algorithms remain adequate.",
      "By contrast, IETF RFC 9958 explains that Shor's algorithm breaks asymmetric public-key schemes such as RS256 outright rather than merely weakening them.",
    ],
  },
  {
    section: 'jose-header-changes',
    id: 'older-microservices-crash-ml-dsa-key-added',
    question:
      'Why do older microservices crash when an ML-DSA key is added alongside RSA in a JWKS?',
    answer: [
      'Older microservices crash because strict JSON Web Key Set (JWKS) parsers reject the entire key document when they encounter an unrecognized key type (kty) value.',
      'IETF RFC 9964 introduces the new Algorithm Key Pair (AKP) key type to represent post-quantum ML-DSA public and private keys.',
      'IETF RFC 7517 states that implementations should ignore individual keys with unrecognized kty values so remaining classical RSA keys keep working.',
      'Libraries that fail to follow that rule throw a parsing error across the whole JWKS document instead of skipping the unknown AKP entry.',
    ],
  },
  {
    section: 'jwe',
    id: 'ml-kem-jwe-compare-symmetric-aes-256',
    question:
      'How does ML-KEM JWE compare to symmetric AES-256 token encryption between internal services?',
    answer: [
      'Symmetric JSON Web Encryption (JWE) with a shared 256-bit AES key is already quantum-resistant and avoids the 1,088-byte ML-KEM-768 encapsulated key overhead.',
      "IETF RFC 9958 notes that doubling symmetric key lengths mitigates Grover's quantum search algorithm, keeping AES-256 strong for closed first-party services.",
      'Under IETF RFC 7518, internal services can use "dir" direct encryption or "A256GCMKW" key wrapping with a shared symmetric key instead of public-key encapsulation.',
      "Post-quantum ML-KEM JWE fits scenarios where senders encrypt to a recipient's public key without sharing decryption keys across trust boundaries.",
    ],
  },
  {
    section: 'jwt',
    id: 'difference-jose-jws-jwe-post-quantum-apis',
    question: 'What is the difference between JOSE, JWS, and JWE in post-quantum APIs?',
    answer: [
      'JOSE, short for JSON Object Signing and Encryption, is the umbrella specification suite that defines how JSON tokens are signed, encrypted, and represented.',
      'Inside JOSE, JSON Web Signature (JWS) in IETF RFC 7515 secures content with digital signatures or Message Authentication Codes (MACs) to prove integrity and authenticity.',
      'JSON Web Encryption (JWE) in IETF RFC 7516 encrypts content using JSON data structures to protect payload confidentiality.',
      'The suite also includes JSON Web Key (JWK) in RFC 7517 for representing cryptographic keys and JSON Web Algorithms (JWA) in RFC 7518 for algorithm identifiers.',
    ],
  },
  {
    section: 'jwt-validation-basics',
    id: 'design-crypto-agility-into-token-validation-middleware',
    question: 'How do you design crypto-agility into token validation middleware?',
    answer: [
      'Crypto-agile validation middleware separates application logic from cryptographic libraries and drives algorithm allowlists from configuration rather than hardcoded checks.',
      'NIST defines cryptographic agility as the capability to replace and adapt algorithms across applications and software while preserving security and ongoing operations.',
      'RFC 8725 requires libraries to let callers specify supported algorithms, reject unlisted ones, and enforce that each key is used with one algorithm.',
      'RFC 9864 adds fully specified algorithm identifiers naming exact curves and hashes, letting configuration allowlists switch cleanly between classical and post-quantum schemes.',
    ],
  },
  {
    section: 'oauth',
    id: 'oauth-dpop-works-per-request-ml-dsa',
    question: 'How does OAuth DPoP work with per-request ML-DSA proofs?',
    answer: [
      'With Demonstrating Proof-of-Possession (DPoP), the client signs a fresh proof JWT for each HTTP request and sends it in the DPoP header.',
      'RFC 9449 requires every proof payload to carry a unique jti, the HTTP method htm, the target URI htu, and creation time iat.',
      "RFC 9449 also allows servers to supply an opaque nonce to limit proof lifetime, while the proof header must embed the client's public key.",
      "Because ML-DSA signatures alone start at 2,420 B under FIPS 204 and RFC 9964, embedding key and signature enlarges every request's headers.",
    ],
  },
  {
    section: 'oauth',
    id: 'jwks-endpoints-key-thumbprints-work-ml-dsa',
    question: 'How do JWKS endpoints and key thumbprints work for ML-DSA keys?',
    answer: [
      'A JSON Web Key Set (JWKS) publishes a JSON keys array containing Algorithm Key Pair (AKP) public keys for ML-DSA.',
      'Under RFC 9964, each public AKP key requires kty set to AKP, an alg identifier such as ML-DSA-65, base64url-encoded pub bytes, and no priv field.',
      "Key thumbprints compute a cryptographic hash over a compact JSON object containing only the key's required members in lexicographic order.",
      'RFC 9964 specifies that an AKP JWK thumbprint hashes alg, kty, and pub in that exact order following RFC 7638.',
    ],
  },
  {
    section: 'oauth',
    id: 'fedramp-pci-dss-european-regulators-ask-2026',
    question: 'What do FedRAMP, PCI DSS, and European regulators ask for in 2026 PQC audits?',
    answer: [
      'In 2026, FedRAMP, payment card guidance, and European regulators focus on cryptographic inventories, validated module documentation, and migration roadmaps rather than immediate post-quantum token cutovers.',
      'FedRAMP 2026 rules require cloud providers to document all cryptographic modules protecting federal data and state whether each is validated under NIST’s Cryptographic Module Validation Program (CMVP) or is an update stream of a validated module.',
      'The PCI Security Standards Council emphasizes maintaining a living cryptographic inventory, building crypto-agility into new systems, and planning phased deployment across tokens and APIs.',
      "Under the European Union's Coordinated Implementation Roadmap, Member States should start transitioning by the end of 2026 and protect high-risk use cases by 2030.",
    ],
  },
  {
    section: 'pqc-sign',
    id: 'rfc-9964-akp-key-type-ml-dsa',
    question:
      'What is the RFC 9964 AKP key type, and why could ML-DSA not reuse existing JWK types?',
    answer: [
      'Algorithm Key Pair (AKP) in RFC 9964 is a generic JSON Web Key (JWK) type that binds raw public and private byte strings directly to an algorithm.',
      'Every AKP key must include an alg parameter naming the exact algorithm, a pub parameter for public bytes, and priv only in private keys.',
      'Existing JWK types in RFC 7518 and RFC 8037 are tied to classical math fields such as RSA modulus n or elliptic curve parameters crv and x.',
      'Because ML-DSA uses algorithm-defined lattice byte strings rather than classical curves or integer moduli, RFC 9964 introduced AKP instead of overloading older key formats.',
    ],
  },
  {
    section: 'pqc-sign',
    id: 'hybrid-composite-jwt-signatures-token-uses-two',
    question: 'What are hybrid composite JWT signatures, and why does a token use two signatures?',
    answer: [
      'Hybrid composite JWT signatures combine a post-quantum signature algorithm with a traditional algorithm into a single token signature scheme.',
      'The IETF JOSE composite signatures draft pairs ML-DSA as the post-quantum component with either ECDSA or EdDSA as the traditional component.',
      'A token carries two signatures together because newer post-quantum algorithms have had less maturing time than traditional schemes, creating residual uncertainty about unexpected flaws.',
      'Using both algorithms together keeps a signed token secure against both classical and quantum attackers as long as at least one component remains unbroken.',
    ],
  },
  {
    section: 'pqc-sign',
    id: 'aws-kms-google-cloud-kms-azure-key',
    question: 'Can AWS KMS, Google Cloud KMS, or Azure Key Vault sign ML-DSA JWTs today?',
    answer: [
      'AWS KMS and Google Cloud KMS can generate raw ML-DSA signatures today that applications wrap into JSON Web Signatures (JWS), whereas Azure Key Vault does not.',
      'AWS states that AWS KMS supports ML_DSA_44, ML_DSA_65, and ML_DSA_87 keys through its Sign API for both raw and pre-hashed External Mu signatures.',
      'Google Cloud documents that Cloud KMS supports pure randomized ML-DSA-44, ML-DSA-65, and ML-DSA-87 signing keys, including importing existing ML-DSA key material.',
      'Microsoft lists only EC, RSA, and symmetric oct-HSM key types for Azure Key Vault, so Azure workloads needing ML-DSA still require software keys or external hardware modules.',
    ],
  },
  {
    section: 'pqc-sign',
    id: 'organizations-choose-ml-dsa-44-ml-dsa',
    question:
      'How do organizations choose between ML-DSA-44, ML-DSA-65, and ML-DSA-87 for OAuth access tokens?',
    answer: [
      'The UK National Cyber Security Centre recommends ML-DSA-65 for most general uses because it balances security and efficiency.',
      "The UK NCSC notes that smaller sets like ML-DSA-44 help when signature size or performance is tight, while NSA's CNSA 2.0 suite specifies ML-DSA-87.",
      'Raw signatures of 2,420 to 4,627 B grow by one third under base64url text encoding, which maps every three bytes to four characters.',
      "Sender-constrained OAuth tokens using DPoP, a signed proof header carrying the client's public key, add a second signature and key to the same header budget.",
    ],
  },
  {
    section: 'pqc-sign',
    id: 'jose-standardize-ml-dsa-first-instead-fn',
    question: 'Why did JOSE standardize ML-DSA first instead of FN-DSA (Falcon)?',
    answer: [
      'JOSE standardized ML-DSA first because NIST finalized ML-DSA in FIPS 204 before completing FN-DSA, the standard derived from Falcon.',
      'NIST explains that although FN-DSA produces much smaller signatures and public keys than ML-DSA, it is difficult to implement safely.',
      'Specifically, NIST notes that FN-DSA key generation and signing need floating-point arithmetic, which can lead to challenges for validation and side-channel protection.',
      'With FIPS 204 already finished, the IETF published RFC 9964 in May 2026 to specify ML-DSA for JOSE and COSE.',
    ],
  },
  {
    section: 'token-size-implications',
    id: 'much-extra-bandwidth-cloud-egress-cost-5',
    question:
      'How much extra bandwidth and cloud egress cost do 5 KiB access tokens add across billions of microservice calls?',
    answer: [
      'Growing access tokens by 4.5 kilobytes across one billion daily calls adds roughly 4.5 terabytes per day, or about 135 terabytes per month.',
      'AWS documentation states that data transfer between Availability Zones costs $0.01 per gigabyte in each direction, or $0.02 per gigabyte total.',
      'At $0.02 per gigabyte, moving 135 terabytes of extra token bytes across zones adds roughly $2,700 per month, with higher rates for public internet egress.',
      'To avoid sending full post-quantum JWTs on every hop, OAuth 2.0 Token Introspection (RFC 7662) lets services use compact opaque reference tokens instead.',
    ],
  },
  {
    section: 'token-size-implications',
    id: 'switching-from-jwts-binary-cbor-web-tokens',
    question:
      'Is switching from JWTs to binary CBOR Web Tokens worth it to save space with post-quantum signatures?',
    answer: [
      'Switching to binary CBOR Web Tokens saves space over native binary transports, but yields little benefit inside text-based HTTP Authorization headers.',
      'IETF RFC 8392 defines CBOR Web Tokens using Concise Binary Object Representation, a compact binary format, and RFC 9964 notes that COSE keys need no base64url encoding.',
      'Skipping base64url avoids the one-third expansion described in RFC 4648, saving roughly 1.1 kilobytes on a 3,309-byte ML-DSA-65 signature.',
      'However, RFC 6750 Bearer tokens travel as ASCII text in HTTP Authorization headers, which reintroduces text-encoding overhead unless services move off standard OAuth HTTP headers.',
    ],
  },
  {
    section: 'token-size-implications',
    id: 'oauth-redirects-carrying-post-quantum-tokens-id',
    question:
      'Why do OAuth redirects carrying post-quantum tokens in id_token_hint fail with HTTP 414 URI Too Long?',
    answer: [
      'Placing a multi-kilobyte post-quantum JWT inside a redirect query parameter such as id_token_hint can push the URL past server request-line limits.',
      'OpenID Connect Core defines id_token_hint as a previously issued ID Token passed to the authorization server, which front-channel redirects place in the URL query string.',
      'IETF RFC 9110 defines HTTP 414 URI Too Long for oversized target URIs, and NGINX returns HTTP 414 when a request line exceeds one 8-kilobyte buffer.',
      'IETF RFC 9126 Pushed Authorization Requests avoids URL limits by sending authorization parameters directly to the server and passing only a short request URI through the browser.',
    ],
  },
  {
    section: 'token-size-implications',
    id: 'proxy-load-balancer-settings-control-header-limits',
    question:
      'Which proxy and load balancer settings control header limits for 6 KiB Authorization headers?',
    answer: [
      'Operators preparing for 6-kilobyte Authorization headers need to review per-header and total-header buffer directives across reverse proxies, web servers, and HTTP/2 endpoints.',
      'NGINX documentation defines large_client_header_buffers (default four 8-kilobyte buffers) for incoming request headers and proxy_buffer_size (default 4 or 8 kilobytes) for proxied response headers.',
      'Apache HTTP Server documentation defines LimitRequestFieldSize (default 8,190 B) for individual request headers, while Envoy documentation defines max_request_headers_kb (default 60 kibibytes).',
      'For HTTP/2 connections, IETF RFC 9113 defines SETTINGS_MAX_HEADER_LIST_SIZE so endpoints can advertise the maximum uncompressed header block size they accept.',
    ],
  },
  {
    section: 'token-size-implications',
    id: 'gzip-brotli-shrink-5-kb-ml-dsa',
    question:
      'Can gzip or Brotli shrink a 5 KiB ML-DSA JWT before placing it in an Authorization header?',
    answer: [
      'Compressing an ML-DSA JWT with gzip or Brotli saves almost nothing and breaks standard OAuth and JOSE interoperability.',
      'IETF RFC 4413 notes that cryptographically secure data is incompressible, so lossless compressors cannot shrink the large random-looking ML-DSA signature.',
      'Unlike JSON Web Encryption in RFC 7516, which defines a zip compression header for plaintext, RFC 7515 JSON Web Signature compact serialization defines no compression step.',
      'In addition, IETF RFC 9114 warns that compressing secret data alongside attacker-controlled data on a secure channel can leak secrets through length-based side-channel attacks.',
    ],
  },
]
