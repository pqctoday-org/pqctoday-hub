// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'directory-services',
    id: 'active-directory-certificate-services-run-rsa-ml',
    question:
      'How can Active Directory Certificate Services run RSA and ML-DSA certificates side by side?',
    answer: [
      'Microsoft states that administrators run classical RSA and post-quantum ML-DSA certificates side by side by building a new ML-DSA certification authority hierarchy in parallel.',
      'ML-DSA, or Module-Lattice-Based Digital Signature Algorithm, needs its own certificate templates, which must use Cryptography API: Next Generation (CNG) providers.',
      'Microsoft documents testing enrollment from updated Windows 11 clients and warns that not all third-party applications, devices or services recognize ML-DSA certificates.',
      'Microsoft also lists composite certificates, which combine classical and post-quantum signatures in one certificate, as planned for a later phase.',
    ],
  },
  {
    section: 'directory-services',
    id: 'existing-ad-cs-root-ca-upgraded-ml',
    question: 'Can an existing AD CS root CA be upgraded to ML-DSA in place?',
    answer: [
      'No, Microsoft states that Active Directory Certificate Services (AD CS) does not support in-place migration of existing certification authorities to ML-DSA, a post-quantum signature algorithm.',
      'Microsoft states that administrators must newly install ML-DSA certification authorities and build a new hierarchy in parallel with the existing public key infrastructure.',
      'Microsoft documents how to set up a new two-tier hierarchy in which the root CA and the subordinate CA both sign with ML-DSA.',
    ],
  },
  {
    section: 'directory-services',
    id: 'much-bigger-kerberos-pkinit-packets-active-directory',
    question:
      'How much bigger do Kerberos PKINIT packets and Active Directory LDAPS traffic get with PQC?',
    answer: [
      'Post-quantum algorithms add several kilobytes to each Kerberos PKINIT login exchange and each Active Directory LDAPS handshake.',
      'In the IETF PKINIT draft, ML-KEM-768 key encapsulation uses a 1,184-byte client key and 1,088-byte ciphertext, while an ML-DSA-65 signature adds 3,309 bytes.',
      'For LDAPS over TLS 1.3, IETF RFC 10024 specifies that hybrid X25519MLKEM768 key exchange sends a 1,216-byte client share and a 1,120-byte server share.',
      'Each ML-DSA-65 certificate also carries a 1,952-byte public key and a 3,309-byte signature, while the symmetric encryption used after the handshake does not need replacing.',
    ],
  },
  {
    section: 'directory-services',
    id: 'kerberos-pkinit-change-ml-kem-ml-dsa',
    question:
      'How does Kerberos PKINIT change when ML-KEM and ML-DSA replace Diffie-Hellman and RSA?',
    answer: [
      'In the IETF post-quantum PKINIT draft, ML-KEM key encapsulation replaces Diffie-Hellman and RSA key delivery, while ML-DSA replaces classical certificate signatures.',
      'Instead of Diffie-Hellman, the client generates a temporary ML-KEM key pair and sends its encapsulation key inside a signed authentication structure.',
      'The Key Distribution Center (KDC) encapsulates a shared secret to that key, signs the ciphertext in KDCKEMInfo, and both sides derive the reply key with HKDF.',
      'Because ML-KEM keys and ML-DSA signatures exceed UDP datagram limits, the draft requires TCP transport and post-quantum KDC signing certificates for full quantum resistance.',
    ],
  },
  {
    section: 'directory-services',
    id: 'kerberos-pkinit-time-out-over-udp-testing',
    question:
      'Why does Kerberos PKINIT time out over UDP when testing large post-quantum certificates?',
    answer: [
      'Large post-quantum certificates and ML-KEM keys push Kerberos PKINIT messages past UDP datagram limits, risking packet fragmentation and timeouts across firewalls.',
      'The IETF post-quantum PKINIT draft states that ML-KEM-768 signed with ML-DSA-65 exceeds UDP limits, so clients, KDCs, and firewalls must support TCP Kerberos.',
      'MIT Kerberos documentation explains that setting udp_preference_limit makes the client library try TCP before UDP whenever a message exceeds that size.',
      'Microsoft documents that Windows clients use the MaxPacketSize registry value to switch to TCP above the UDP limit, defaulting to zero so Windows avoids UDP.',
    ],
  },
  {
    section: 'directory-services',
    id: 'passkeys-already-quantum-proof-because-they-not',
    question: 'Are passkeys already quantum-proof because they do not use passwords?',
    answer: [
      'No, passkeys are not quantum-proof today even though they replace passwords with public-key cryptography.',
      'The W3C WebAuthn specification defaults passkey credentials to classical ES256, an elliptic-curve signature algorithm, and RS256, an RSA signature algorithm.',
      "IETF RFC 9958 explains that Shor's quantum algorithm breaks RSA and elliptic-curve schemes, and Microsoft states Entra passkeys are not fully quantum safe today.",
    ],
  },
  {
    section: 'directory-services',
    id: 'trade-off-pure-ml-dsa-composite-certificates',
    question:
      'What is the trade-off between pure ML-DSA and composite certificates in Active Directory?',
    answer: [
      'Pure ML-DSA certificates are smaller and already available in Windows Server 2025 AD CS, whereas composite certificates hedge against a break in either algorithm but are larger.',
      'Microsoft states that composite certificates pair a classical algorithm with ML-DSA so an attacker must break both, and Microsoft plans them for Phase 2.',
      'Microsoft notes that relying parties must understand ML-DSA for pure certificates, and must understand both the composite format and both algorithms for composite certificates.',
      'IETF RFC 10073 confirms that composite ML-DSA certificates do not provide application backwards compatibility because only upgraded systems understand their object identifiers.',
    ],
  },
  {
    section: 'iam-crypto-foundations',
    id: '4096-bit-rsa-keys-ed25519-not-provide',
    question: 'Why do 4096-bit RSA keys and Ed25519 not provide quantum safety?',
    answer: [
      "Neither 4096-bit RSA nor Ed25519 protects against a quantum computer because Shor's algorithm breaks both integer factorization and elliptic-curve discrete logarithms.",
      'IETF RFC 9958 explains that larger classical key pairs cannot fix this vulnerability, short of RSA keys many gigabytes in size, so the algorithms need complete replacement.',
      'IETF RFC 8032 defines Ed25519 as an elliptic-curve signature scheme, and NIST IR 8547 schedules RSA, ECDSA, and EdDSA for deprecation after 2030 and disallowance after 2035.',
    ],
  },
  {
    section: 'iam-crypto-foundations',
    id: 'quantum-computer-decrypt-my-password-later-from',
    question:
      'Can a quantum computer decrypt my password later from a recorded Kerberos or OIDC login?',
    answer: [
      'A future quantum computer could expose a password sent inside a recorded classical TLS session during an OpenID Connect login, but not from a standard Kerberos exchange.',
      'OpenID Connect Core requires TLS for communication with the authorization endpoint, and IETF RFC 9954 warns that passively recorded classical TLS handshakes can be decrypted retroactively.',
      'In standard Kerberos under IETF RFC 4120, authentication uses shared secret keys derived from passwords rather than transmitting passwords, though poor passwords risk offline dictionary attacks.',
      'With Kerberos PKINIT under IETF RFC 4556, initial authentication uses public-key cryptography rather than sending a user password.',
    ],
  },
  {
    section: 'iam-crypto-foundations',
    id: 'long-lived-oauth-refresh-tokens-offline-saml',
    question:
      'Why do long-lived OAuth refresh tokens and offline SAML signing certificates worry security teams?',
    answer: [
      'Long-lived OAuth refresh tokens create quantum risk because attackers who record classical TLS traffic could decrypt and replay still-valid tokens to mint new access tokens.',
      'IETF RFC 9700 states that refresh tokens represent the full scope of granted access and let an attacker mint access tokens if exfiltrated and replayed.',
      'IETF RFC 9954 explains that passively recorded TLS handshakes and encrypted traffic can be decrypted retroactively if a quantum computer breaks the key exchange.',
      "For long-lived signing identities like SAML certificates, Microsoft notes that once a quantum computer exists an attacker can forge signatures throughout the certificate's validity period.",
    ],
  },
  {
    section: 'iam-crypto-foundations',
    id: 'parts-openid-connect-break-under-quantum-computer',
    question: 'Which parts of OpenID Connect break under a quantum computer, and which stay safe?',
    answer: [
      'In OpenID Connect, classical RSA and ECDSA token signatures and classical TLS key exchanges break under quantum computers, while symmetric and hash-based mechanisms stay safe.',
      "IETF RFC 9958 states that Shor's algorithm breaks public-key schemes like RSA and elliptic curves, whereas symmetric ciphers, HMAC-SHA256, and SHA-256 hashes remain secure.",
      'OpenID Connect Core supports symmetric HS256 token signing using the client secret and uses hash functions for access token validation claims like at_hash.',
      'Similarly, IETF RFC 7636 uses SHA-256 hashing in PKCE (Proof Key for Code Exchange) to protect authorization codes, which NIST IR 8547 classifies as quantum-resistant.',
    ],
  },
  {
    section: 'iam-crypto-foundations',
    id: 'could-future-quantum-computer-crack-my-account',
    question:
      'Could a future quantum computer crack my account using a passkey public key stolen in a breach today?',
    answer: [
      'Yes, if that classical passkey stays registered until a cryptographically relevant quantum computer exists, an attacker could derive the private key and forge logins.',
      "NIST IR 8547 explains that classical elliptic curve algorithms are vulnerable to Shor's algorithm, a quantum method that breaks public-key math.",
      'However, NIST IR 8547 notes that authentication does not face harvest now, decrypt later exposure because authentication only needs secure keys when sign-in happens.',
      'Disabling quantum-vulnerable keys and moving to post-quantum passkeys before such computers arrive prevents this attack, and a signing public key does not decrypt past logins.',
    ],
  },
  {
    section: 'iam-crypto-foundations',
    id: 'synced-cloud-passkeys-hardware-security-keys-like',
    question:
      'Are synced cloud passkeys or hardware security keys like YubiKeys easier to upgrade for post-quantum algorithms?',
    answer: [
      'Synced cloud passkeys are easier to upgrade because software updates from operating systems, browsers, or password managers can add new algorithms without replacing hardware.',
      'The FIDO Alliance explains that passkey providers such as operating system vendors or third-party credential managers create, store, and sync passkeys across user devices.',
      'By contrast, Yubico states that YubiKeys are programmed at manufacturing and their firmware cannot be updated, altered, or removed after deployment.',
      'Yubico states that its post-quantum YubiKey beta uses a new secure element chip, so moving existing hardware keys to post-quantum algorithms requires physical replacement.',
    ],
  },
  {
    section: 'iam-crypto-foundations',
    id: 'post-quantum-iam-overkill-right-now-phishing',
    question:
      'Is post-quantum IAM overkill right now when phishing and stolen session cookies are the active threats today?',
    answer: [
      'No, because federal agencies treat immediate phishing defenses and early post-quantum migration planning as parallel priorities rather than competing choices.',
      'CISA advises deploying phishing-resistant multi-factor authentication (MFA), such as FIDO security keys, today because it blocks active phishing and MFA bypass attacks.',
      'At the same time, CISA, NSA, and NIST state that early planning and cryptographic inventories are necessary now because attackers can harvest encrypted data for future decryption.',
      'Yubico similarly notes that identity infrastructure takes years to evolve, so now is the time to begin evaluating post-quantum technologies.',
    ],
  },
  {
    section: 'iam-crypto-foundations',
    id: 'post-quantum-passkeys-they-change-i-sign',
    question:
      'What are post-quantum passkeys, and do they change how I sign in with my face or fingerprint?',
    answer: [
      'Post-quantum passkeys are FIDO2 and WebAuthn login credentials that replace quantum-vulnerable signing keys with quantum-resistant algorithms such as ML-DSA, and they do not change biometric sign-in.',
      'Yubico states that its post-quantum beta supports passkey generation and authentication based on the NIST-standardized ML-DSA digital signature algorithm.',
      'The FIDO Alliance explains that users still approve sign-in with the same face scan, fingerprint, or PIN that unlocks their device.',
      'Biometric processing stays on the local device and never goes to a remote server, so swapping the underlying cryptographic key leaves the user gesture unchanged.',
    ],
  },
  {
    section: 'iam-crypto-foundations',
    id: 'plain-english-quantum-safe-single-sign-actually',
    question:
      'In plain English, what does quantum-safe single sign-on actually mean when a tech company announces it?',
    answer: [
      'Quantum-safe single sign-on spans four distinct layers, so a vendor announcement may cover only encrypted web traffic rather than full end-to-end authentication.',
      'Okta breaks identity cryptography into TLS key exchange for sign-in traffic, digital certificates, user authentication like passkeys, and token signatures for OIDC and SAML apps.',
      'NIST IR 8547 notes that protocols use separate keys for key establishment and authentication, so providers can upgrade encrypted transport before replacing signature algorithms.',
      'Okta states that by the end of 2027 it plans to support both post-quantum key exchange for connections and post-quantum signatures on issued tokens.',
    ],
  },
  {
    section: 'token-migration',
    id: 'where-teams-start-inventorying-rsa-ecdsa-keys',
    question:
      'Where should teams start inventorying RSA and ECDSA keys across SAML and OIDC integrations?',
    answer: [
      'Teams start by building a cryptographic inventory of identity providers, federation metadata, and vendor products that rely on RSA and ECDSA signing keys.',
      'CISA, NSA, and NIST advise inventorying quantum-vulnerable systems and engaging supply chain vendors to identify technologies that must migrate from RSA and ECDSA.',
      "For OpenID Connect (OIDC), OpenID Discovery specifies exposing signing keys through the jwks_uri endpoint linked from each issuer's openid-configuration document.",
      'For SAML 2.0, OASIS SAML Metadata documents list the cryptographic keys each identity provider and service provider uses inside KeyDescriptor XML elements.',
    ],
  },
  {
    section: 'token-migration',
    id: 'ietf-standards-ml-dsa-jose-cose-saml',
    question:
      'Are IETF standards for ML-DSA in JOSE, COSE, and SAML XML Signature finalized or still drafts?',
    answer: [
      'ML-DSA for JOSE and COSE is finalized as an IETF standard, whereas ML-DSA for XML Signature used by SAML remains an active Internet-Draft.',
      'In May 2026, the IETF published Standards Track RFC 9964, which registers ML-DSA-44, ML-DSA-65, and ML-DSA-87 for both JOSE and COSE.',
      'For XML Signature, an individual IETF draft updating XML Security Uniform Resource Identifiers defines ML-DSA identifiers and had no formal IETF standing as of December 2026.',
      'Okta likewise noted in December 2026 that there is currently no finalized post-quantum standard for signing SAML assertions.',
    ],
  },
  {
    section: 'token-migration',
    id: 'akp-key-type-post-quantum-jwt-jwks',
    question: 'What is the AKP key type in post-quantum JWT and JWKS specifications?',
    answer: [
      'AKP stands for Algorithm Key Pair, a JSON Web Key type defined in IETF RFC 9964 for post-quantum and other algorithm-specific asymmetric keys.',
      'Every AKP key must include the alg parameter naming its exact algorithm, such as ML-DSA-65, so the key is bound to one algorithm.',
      'RFC 9964 requires a base64url-encoded pub parameter for public key bytes, while the priv parameter holds private key data and must not appear in public keys.',
      'For ML-DSA private keys, RFC 9964 requires priv to store only the 32-byte seed rather than the larger expanded private key.',
    ],
  },
  {
    section: 'token-migration',
    id: 'ml-dsa-signing-work-inside-jwt-signature',
    question:
      'How does ML-DSA signing work inside a JWT when the signature alone exceeds three kilobytes?',
    answer: [
      'ML-DSA signing uses the same compact JSON Web Signature (JWS) structure as classical JWTs, but base64url encoding expands the multi-kilobyte signature into an even larger text string.',
      'IETF RFC 7515 encodes the protected header, payload, and signature using base64url, a URL-safe text format, joined by periods into one string.',
      'Connect2id notes that an ML-DSA-65 signature is 3,309 raw bytes and grows to 4,412 characters once base64url-encoded inside a JWS.',
      'RFC 6265 only asks browsers to support at least 4,096 bytes per cookie, so an ML-DSA-65 JWT no longer fits the guaranteed cookie size.',
    ],
  },
  {
    section: 'token-migration',
    id: 'teams-stop-storing-oidc-id-tokens-browser',
    question:
      'Should teams stop storing OIDC ID tokens in browser cookies before ML-DSA exceeds the 4 KB limit?',
    answer: [
      'Yes, because an ML-DSA-65 signed token alone exceeds the 4,096-byte minimum browser cookie limit before adding any claims or cookie attributes.',
      'IETF RFC 6265 specifies that browsers should support at least 4,096 bytes per cookie, counting the cookie name, value, and attributes together.',
      'Connect2id notes that a base64url-encoded ML-DSA-65 JWS signature reaches 4,412 characters on its own.',
      'IETF RFC 10017 describes the Backend for Frontend (BFF) pattern, where a server-side component stores OAuth tokens and gives the browser only a session cookie.',
    ],
  },
  {
    section: 'token-migration',
    id: 'verifying-ml-dsa-65-signatures-every-api',
    question:
      'Will verifying ML-DSA-65 signatures on every API request spike gateway CPU usage compared to ES256?',
    answer: [
      'Probably not: in one Java benchmark, verifying ML-DSA-65 signatures took less time than verifying ES256, the classical elliptic curve algorithm using P-256.',
      'Connect2id benchmarked Nimbus JOSE+JWT in December 2026 and measured mean ML-DSA-65 verification at 129.3 microseconds with JDK 25 and 153.9 microseconds with Bouncy Castle.',
      'In the same Connect2id benchmark, ES256 took 318.3 microseconds to verify, more than twice as long as ML-DSA-65 with either provider.',
      'ML-DSA-65 verification is still more than four times slower than 2,048-bit RSA verification at 30.0 microseconds, so gateways switching from RSA see higher verification CPU.',
    ],
  },
  {
    section: 'token-migration',
    id: 'custom-oauth-clients-change-today-so-they',
    question:
      'What should custom OAuth clients change today so they do not break when an identity provider rotates to post-quantum keys?',
    answer: [
      'Custom OAuth clients need dynamic key discovery, configurable algorithm checks, and server-side token storage so key rotation to post-quantum algorithms does not break validation.',
      'Okta advises reading signing keys dynamically from published JSON Web Key Set (JWKS) or metadata endpoints instead of hardcoding or pinning keys and certificates.',
      'IETF RFC 8725 requires applications to design for cryptographic agility while explicitly configuring allowed algorithms rather than trusting an incoming token header blindly.',
      "IETF RFC 10017's Backend for Frontend pattern keeps tokens on the server using a session cookie, avoiding browser cookie size limits as signatures grow.",
    ],
  },
  {
    section: 'token-migration',
    id: 'teams-pick-ml-dsa-44-ml-dsa',
    question:
      'Should teams pick ML-DSA-44 or ML-DSA-65 for OIDC token signing, or wait for FN-DSA?',
    answer: [
      'OpenID Connect deployments can adopt ML-DSA-65 for general token signing or ML-DSA-44 where smaller tokens matter, rather than waiting for FN-DSA.',
      'The UK National Cyber Security Centre recommends ML-DSA-65 for most use cases, noting that smaller parameter sets use less bandwidth with lower security margins.',
      'IETF RFC 9964 already registers ML-DSA for JSON Web Tokens, whereas FN-DSA remains an unpublished NIST standard in FIPS 206 with only an Internet-Draft for JOSE.',
      'Cloudflare notes that FN-DSA has smaller keys and signatures than ML-DSA, but its floating-point arithmetic makes signing difficult to implement safely.',
    ],
  },
  {
    section: 'token-migration',
    id: 'nginx-api-gateways-return-http-431-errors',
    question: 'Why do NGINX and API gateways return HTTP 431 errors with ML-DSA bearer tokens?',
    answer: [
      'Base64url-encoded ML-DSA signatures enlarge the HTTP Authorization header, which can push it past server or gateway header limits and trigger HTTP 431 or 400 rejections.',
      'IETF RFC 6585 defines HTTP 431 Request Header Fields Too Large as the server refusing a request because its header fields exceed allowed size limits.',
      'NGINX documentation states that its large_client_header_buffers setting defaults to 8-kilobyte buffers, returning HTTP 400 if a single header field exceeds one buffer.',
      'Envoy documentation states that requests above its maximum header size, 60 KiB by default, receive an HTTP 431 response.',
    ],
  },
  {
    section: 'token-migration',
    id: 'saml-http-redirect-logins-fail-url-too',
    question:
      'Why do SAML HTTP-Redirect logins fail with URL-too-long errors using post-quantum signatures?',
    answer: [
      'SAML HTTP-Redirect places the protocol message and its base64-encoded signature inside URL query parameters, where multi-kilobyte post-quantum signatures exceed practical URL length limits.',
      'The OASIS SAML 2.0 Bindings standard notes that permissible URL length is unpredictably limited in practice when transmitting SAML messages in URL parameters.',
      'Under that OASIS binding, the signature value must be base64-encoded in the query string, which inflates ML-DSA signatures starting at 2,420 raw bytes.',
      'OASIS specifies that more complex SAML messages can use the HTTP-POST binding instead, which transmits base64-encoded messages inside an HTML form control.',
    ],
  },
  {
    section: 'token-migration',
    id: 'cose-webauthn-level-3-negotiate-ml-dsa',
    question:
      'How do COSE and WebAuthn Level 3 negotiate ML-DSA passkey algorithms without breaking older browsers?',
    answer: [
      'Relying Parties pass an ordered pubKeyCredParams list containing ML-DSA COSE algorithm identifiers ahead of classical fallbacks so modern authenticators choose ML-DSA while older browsers fall back cleanly.',
      'The W3C WebAuthn Level 3 specification states that pubKeyCredParams lists supported key types and signature algorithms ordered from most preferred to least preferred.',
      'W3C specifies that the client and authenticator make a best effort to create the most preferred type possible, and recommends including EdDSA, ES256, and RS256 for broad compatibility.',
      'IETF RFC 9964 assigns CBOR Object Signing and Encryption algorithm identifiers such as negative 48 for ML-DSA-44 so updated authenticators can negotiate post-quantum passkeys.',
    ],
  },
  {
    section: 'vendor-roadmaps',
    id: 'must-organizations-stop-buying-rsa-only-hsms',
    question:
      'When must organizations stop buying RSA-only HSMs and smart cards for corporate identity?',
    answer: [
      'Organizations should already require post-quantum support or upgrade paths when buying hardware security modules and smart cards whose lifecycles extend past 2030.',
      'NIST IR 8547 deprecates quantum-vulnerable digital signature algorithms including RSA after 2030 and disallows them under NIST standards after 2035.',
      'NIST IR 8547 adds that hardware modules must be upgraded or redesigned and smart card credentials follow multi-year replacement cycles, so updates must start early.',
      'The UK National Cyber Security Centre advises that new IT should either use post-quantum cryptography or be upgradable to it as systems are updated or replaced.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
]
