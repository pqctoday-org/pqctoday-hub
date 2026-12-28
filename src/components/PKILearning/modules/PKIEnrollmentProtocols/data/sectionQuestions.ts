// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'cmp-protocol',
    id: '3gpp-industrial-networks-pushing-cmp-updates-post',
    question:
      'Why are 3GPP and industrial networks pushing CMP updates for post-quantum machine identities?',
    answer: [
      '3GPP and industrial networks rely on the Certificate Management Protocol (CMP) for automated machine certificate management across mobile backbones and critical infrastructure.',
      'RFC 9483 notes that 3GPP Technical Specification 33.310 uses CMP to manage IPsec certificates automatically across 3G, LTE, and 5G networks.',
      'Industrial and Internet of Things (IoT) deployments exposed limits in original CMP, driving RFC 9480 to add crypto agility and EnvelopedData support.',
      'RFC 9810 builds on those updates so CMP can also manage certificates carrying post-quantum Key Encapsulation Mechanism (KEM) public keys.',
    ],
  },
  {
    section: 'cmp-protocol',
    id: 'rfc-9810-update-cmp-enroll-ml-kem',
    question:
      'How does RFC 9810 update CMP to enroll ML-KEM certificates using EnvelopedData instead of EncryptedValue?',
    answer: [
      'RFC 9810 deprecates the legacy EncryptedValue structure and recommends Cryptographic Message Syntax (CMS) EnvelopedData inside the EncryptedKey choice used by CertOrEncCert.',
      'To signal support for EnvelopedData, RFC 9810 uses the protocol version number cmp2021, which identifies CMP version 3.',
      'For Key Encapsulation Mechanism (KEM) keys like ML-KEM, the certificate authority encrypts the issued certificate using the RFC 9629 KEMRecipientInfo structure inside EnvelopedData.',
      'The device proves private key possession by decapsulating the KEM ciphertext, decrypting the certificate, and returning its hash in the confirmation message.',
    ],
  },
  {
    section: 'cmp-protocol',
    id: 'lightweight-cmp-profile-simpler-est-constrained-ot',
    question:
      'Is the Lightweight CMP Profile simpler than EST for constrained OT devices using post-quantum keys?',
    answer: [
      'Enrollment over Secure Transport (EST) is simpler for signing-only certificates over HTTPS, whereas the Lightweight CMP Profile trades extra message structure for broader post-quantum and lifecycle features.',
      'RFC 7030 profiles EST over HTTPS using simple certificate requests, and RFC 9148 adapts EST to Constrained Application Protocol (CoAP) for constrained devices.',
      'RFC 9483 trims full CMP to a lean mandatory subset over HTTP or CoAP and moves protocol complexity from memory-constrained devices to PKI management servers.',
      'Unlike simple EST enrollment, CMP in RFC 9810 natively supports Key Encapsulation Mechanism (KEM) proof of possession by returning an encrypted certificate.',
    ],
  },
  {
    section: 'enrollment-overview',
    id: 'acme-est-cmp-scep-post-quantum-certificates',
    question:
      'What are ACME, EST, CMP, and SCEP, and how do post-quantum certificates change them?',
    answer: [
      'ACME, EST, CMP, and SCEP are standard protocols that automate requesting, issuing, and renewing X.509 digital certificates for servers and devices.',
      'ACME (RFC 8555) automates web certificates over HTTPS using JSON Web Signatures, while EST (RFC 7030) enrolls clients over HTTPS and SCEP (RFC 8894) uses CMS over HTTP.',
      'CMP (RFC 9810) provides full lifecycle management, adding EnvelopedData encryption so Key Encapsulation Mechanism (KEM) keys that cannot sign can still prove key possession.',
      'Post-quantum certificates also add new ML-DSA object identifiers under RFC 9881, requiring updated libraries and larger message handling across all four protocols.',
    ],
  },
  {
    section: 'enrollment-overview',
    id: 'large-enterprise-moving-post-quantum-pki-standardize',
    question:
      'Should a large enterprise moving to post-quantum PKI standardize on EST or CMP for device enrollment?',
    answer: [
      'Enterprises choose between EST and CMP based on device transport constraints, lifecycle needs, and whether devices require Key Encapsulation Mechanism (KEM) certificates.',
      'RFC 7030 specifies EST over HTTPS for straightforward client enrollment and re-enrollment on devices that already maintain standard TLS connections.',
      'RFC 9483 profiles CMP for industrial and IoT environments needing high automation, network segmentation, or asynchronous communication over HTTP or CoAP.',
      'When enterprises need to enroll post-quantum KEM certificates or manage revocation and registration authority workflows, RFC 9810 CMP provides built-in EnvelopedData support.',
    ],
  },
  {
    section: 'est-protocol',
    id: 'acme-client-reject-post-quantum-certificate-chain',
    question:
      'Why does an ACME client reject a post-quantum certificate chain with an unknown OID or unsupported JWS error?',
    answer: [
      'An ACME client throws unknown object identifier (OID) or unsupported JSON Web Signature (JWS) errors when its cryptographic or JOSE libraries predate post-quantum standards.',
      'RFC 9881 defines new ML-DSA OIDs for X.509 certificates, so older X.509 parsers fail when inspecting or validating a post-quantum certificate chain.',
      'Under RFC 8555, ACME requests require JWS signatures and mandate ES256, whereas ML-DSA JWS algorithms and the Algorithm Key Pair (AKP) key type arrived in RFC 9964.',
      "Resolving these errors requires upgrading the client's X.509 library for RFC 9881 and either using a classical account key or adding RFC 9964 JOSE support.",
    ],
  },
  {
    section: 'est-protocol',
    id: 'organization-swap-rsa-ml-dsa-existing-acme',
    question:
      'Can an organization swap RSA to ML-DSA in an existing ACME config without upgrading clients or servers?',
    answer: [
      'No, swapping an RSA key setting to ML-DSA fails unless both the ACME client libraries and the certificate authority server support ML-DSA.',
      "Let's Encrypt recommends that ACME client developers add support for certificate profiles, ML-DSA and landmark relative certificates, and tells users to upgrade to the latest version.",
      'NIST IR 8547 states that PKI components and applications must be updated to issue, sign, and verify post-quantum certificates and handle new cryptographic algorithms.',
    ],
  },
  {
    section: 'est-protocol',
    id: 'acme-account-keys-jws-signatures-change-ml',
    question:
      'How do ACME account keys and JWS signatures change for ML-DSA, and how do clients negotiate algorithms?',
    answer: [
      'Moving ACME account keys to ML-DSA replaces classical JSON Web Signature (JWS) keys with the RFC 9964 Algorithm Key Pair (AKP) format and ML-DSA algorithms.',
      'RFC 8555 requires non-empty ACME requests to be signed in JWS with the account private key, while RFC 9964 registers ML-DSA-44, ML-DSA-65, and ML-DSA-87 for JOSE.',
      'To negotiate certificate types and algorithms, the ACME Profiles draft lets servers advertise named profiles in directory metadata and lets clients pick one in newOrder.',
      'After selecting a profile, the client requests the desired leaf key algorithm inside the PKCS#10 Certificate Signing Request sent during order finalization.',
    ],
  },
  {
    section: 'est-protocol',
    id: 'acme-better-est-internal-servers-containers-using',
    question:
      'When is ACME better than EST for internal servers and containers using post-quantum certificates?',
    answer: [
      'Automated Certificate Management Environment (ACME) fits internal servers needing automated domain validation, while Enrollment over Secure Transport (EST) fits devices with client certificates.',
      'RFC 8555 defines ACME so a certificate authority and applicant automate domain verification and certificate issuance without ad hoc manual steps.',
      'Smallstep documents using ACME with private internal certificate authorities to verify identifier control, and Smallstep states its authorities support ML-DSA post-quantum certificates.',
      'RFC 7030 recommends Transport Layer Security (TLS) client certificate authentication for EST, making EST suited to devices with existing credentials.',
    ],
  },
  {
    section: 'est-protocol',
    id: 'harvest-now-decrypt-later-threaten-est-scep',
    question: 'Does Harvest Now, Decrypt Later threaten EST and SCEP enrollment traffic today?',
    answer: [
      'Yes, Harvest Now, Decrypt Later (recording encrypted traffic for future decryption) threatens Simple Certificate Enrollment Protocol (SCEP) and EST sessions carrying secrets.',
      'The UK National Cyber Security Centre states that classical key establishment and encryption risk attackers storing data today to decrypt later with a quantum computer.',
      'RFC 7030 transfers server-generated private keys inside the Enrollment over Secure Transport (EST) TLS session, while RFC 8894 wraps SCEP payloads in encrypted CMS EnvelopedData.',
      'Smallstep notes that hybrid X25519MLKEM768 key exchange in Transport Layer Security (TLS) 1.3 protects recorded connections when both endpoints negotiate it.',
    ],
  },
  {
    section: 'est-protocol',
    id: 'reverse-proxies-wafs-return-http-413-431',
    question:
      'Why do reverse proxies and WAFs return HTTP 413 or 431 errors for ML-DSA certificate requests?',
    answer: [
      'Reverse proxies and Web Application Firewalls (WAFs) return HTTP 413 or 431 errors when larger post-quantum certificate requests or headers exceed their configured size limits.',
      'RFC 9110 defines status 413 (Content Too Large) as the server refusing a request whose body is larger than it will process.',
      'RFC 6585 defines status 431 (Request Header Fields Too Large) as the server refusing a request because its header fields exceed server limits.',
      'NGINX documents client_max_body_size for request bodies and large_client_header_buffers for headers, while Envoy documents max_request_headers_kb with a 60 KiB default.',
    ],
  },
  {
    section: 'pqc-enrollment',
    id: 'composite-post-quantum-certificate-request-look-like',
    question:
      'What does a composite post-quantum certificate request look like to enrollment automation tools?',
    answer: [
      'A composite certificate request looks like a single PKCS #10 or CMP request carrying one composite Object Identifier (OID) for both keys.',
      'RFC 10073 defines Composite ML-DSA combinations pairing ML-DSA with RSA, ECDSA, Ed25519, or Ed448 for X.509 Public Key Infrastructure (PKI) data structures.',
      'RFC 10073 is designed so PKCS #10, Certificate Management Protocol (CMP), and X.509 tools treat composite algorithms like any other single algorithm.',
      'By contrast, the UK National Cyber Security Centre describes parallel enterprise PKI migration as running a separate post-quantum hierarchy alongside the traditional one.',
    ],
  },
  {
    section: 'pqc-enrollment',
    id: 'organizations-enroll-single-composite-hybrid-certificates-tw',
    question:
      'Should organizations enroll single composite hybrid certificates or two separate classical and post-quantum certificates?',
    answer: [
      'The choice depends on verifier support and transition plans, because composite certificates require upgraded systems while parallel chains run two hierarchies side by side.',
      'RFC 10073 states that Composite ML-DSA fits X.509 applications accepting ML-DSA when operators want extra protection against breaks or bugs in ML-DSA.',
      'The UK National Cyber Security Centre notes that the simplest enterprise PKI migration model runs a new parallel post-quantum hierarchy alongside the traditional one.',
      'The UK National Cyber Security Centre recommends using any hybrid scheme only as an interim measure that allows a straightforward move to post-quantum-only certificates.',
    ],
  },
  {
    section: 'pqc-enrollment',
    id: 'operational-cost-running-dual-classical-post-quantum',
    question:
      'What is the operational cost of running dual classical and post-quantum enrollment pipelines side by side?',
    answer: [
      'Running dual classical and post-quantum enrollment pipelines adds lasting cost from operating a second root of trust, issuing new certificates, and maintaining extra complexity.',
      'The UK National Cyber Security Centre states that migrating an enterprise Public Key Infrastructure (PKI) requires creating a new post-quantum root and issuing new certificates.',
      'The UK National Cyber Security Centre notes that hybrid schemes carry greater costs, lower efficiency, and higher implementation and maintenance complexity than single-algorithm systems.',
      'The UK National Cyber Security Centre advises planning for business continuity, outage tolerance, and rollback while traditional and post-quantum systems coexist.',
    ],
  },
  {
    section: 'pqc-enrollment',
    id: 'enrolling-post-quantum-certificate-differ-from-renewing',
    question:
      'How does enrolling a post-quantum certificate differ from renewing a standard HTTPS certificate?',
    answer: [
      'Yes. Enrolling a post-quantum certificate can require new post-quantum roots, updated libraries and compatible relying parties, unlike renewing an HTTPS certificate on an existing classical chain.',
      'RFC 9958 notes that post-quantum signatures affect certificates, certification authorities, certificate management protocols, Hardware Security Modules (HSMs), and trust anchors.',
      'The UK National Cyber Security Centre states that migrating an enterprise Public Key Infrastructure (PKI) requires creating a new post-quantum root and issuing new certificates.',
      'Smallstep notes that end-to-end post-quantum authentication requires every signature up to the trust anchor and every verifying service to support the new algorithm.',
    ],
  },
  {
    section: 'pqc-enrollment',
    id: 'switching-cmp-est-servers-ml-dsa-slh',
    question:
      'Does switching CMP and EST servers to ML-DSA or SLH-DSA require new HSMs or higher-tier PKI licenses?',
    answer: [
      'It depends on whether existing Hardware Security Modules (HSMs) take post-quantum firmware updates and whether the Certificate Authority (CA) vendor gates features in enterprise editions.',
      'Entrust reports that its nShield HSM firmware v13.8.0 natively supports ML-DSA (FIPS 204), ML-KEM (FIPS 203), and SLH-DSA (FIPS 205).',
      'Thales documents that Luna HSM release 7.9 provides ML-DSA and ML-KEM keypairs supporting partition cloning, backup, restore, and high-availability groups.',
      'Keyfactor marks post-quantum HSM integration via PKCS#11 v3.2 as an EJBCA Enterprise capability, showing that commercial editions can gate HSM features.',
    ],
  },
  {
    section: 'pqc-enrollment',
    id: 'proof-possession-work-ml-kem-keys-cmp',
    question: 'How does proof of possession work for ML-KEM keys in CMP, EST, and ACME?',
    answer: [
      'Because ML-KEM key encapsulation keys cannot sign a PKCS#10 Certificate Signing Request (CSR), only CMP natively supports KEM proof of possession today.',
      'In CMP (Certificate Management Protocol, RFC 9810), a requester proves possession by decrypting a random challenge or decrypting an issued certificate encrypted to its KEM public key.',
      'EST (Enrollment over Secure Transport, RFC 7030) expects a signed PKCS#10 CSR, though RFC 9883 lets a subject sign a possession statement with an existing signature certificate.',
      'ACME (Automatic Certificate Management Environment, RFC 8555) requires a PKCS#10 CSR at finalization, so an IETF draft proposes a pop-01 challenge for KEM keys.',
    ],
  },
  {
    section: 'pqc-enrollment',
    id: 'organizations-stand-up-separate-post-quantum-issuing',
    question:
      'Should organizations stand up a separate post-quantum issuing CA or upgrade an existing classical CA hierarchy?',
    answer: [
      'UK guidance calls a new parallel post-quantum Public Key Infrastructure (PKI), run alongside the traditional one, the simplest way to migrate an enterprise PKI.',
      'The UK National Cyber Security Centre (NCSC) explains that changing one algorithm inside an existing PKI is difficult, so parallel PKIs support phased migration.',
      'UK NCSC adds that except for the simplest systems, traditional and post-quantum cryptography need to coexist during migration so compatibility-breaking changes do not disrupt legacy clients.',
      'NIST IR 8547 similarly notes that keeping backward compatibility and interoperability while updating certificate authorities and validation systems is essential to maintaining trust across a network.',
    ],
  },
  {
    section: 'pqc-enrollment',
    id: 'prepare-post-quantum-acme-enrollment-early-certificates',
    question:
      'Why prepare for post-quantum ACME enrollment early if certificates expire every few weeks?',
    answer: [
      'Short-lived authentication certificates are not exposed to retroactive harvest-now-decrypt-later attacks, but upgrading enrollment infrastructure and trust chains takes years.',
      'NIST IR 8547 confirms that authentication stays secure while its keys remain unbroken during use, yet quantum-resistant authentication requires upgrading PKIs and hardware tokens.',
      'NIST IR 8547 also notes that full cryptographic transitions from standards to integrated systems historically take 10 to 20 years across product development, procurement, and deployment.',
      "Let's Encrypt adds that new Web PKI technology takes years to adopt and recommends updating ACME clients early for profiles, ML-DSA signatures, and Merkle Tree Certificates.",
    ],
  },
  {
    section: 'pqc-enrollment',
    id: 'est-enrollments-time-out-over-cellular-lora',
    question:
      'Why do EST enrollments time out over cellular and LoRa links after switching from ECDSA to ML-DSA-65?',
    answer: [
      'Switching from ECDSA to ML-DSA-65 multiplies key and signature sizes to several kilobytes, causing extra round trips, fragmentation, and packet loss that can trigger EST timeouts.',
      'EST (Enrollment over Secure Transport, RFC 7030) sends enrollment requests over HTTPS/TLS, while RFC 9881 defines ML-DSA-65 public keys alone at 1,952 bytes.',
      'Cloudflare reports that adding post-quantum certificate bytes to TLS handshakes forces extra round trips and can make connections time out over spotty cellular reception.',
      'IETF drafts on constrained devices note that large post-quantum objects exceed small link-layer Maximum Transmission Units (MTUs), requiring multi-frame fragmentation that raises latency and loss.',
    ],
  },
  {
    section: 'pqc-enrollment',
    id: 'rfc-9763-related-certificates-rfc-9883-statements',
    question:
      'How do RFC 9763 related certificates and RFC 9883 statements of possession work in automated enrollment?',
    answer: [
      'RFC 9763 links two separate parallel certificates for the same entity during enrollment, while RFC 9883 lets an existing signing certificate prove possession of a non-signing key.',
      'Under RFC 9763, the requester adds a relatedCertRequest attribute to its Certificate Signing Request (CSR) pointing to a previously issued certificate.',
      'The Certificate Authority (CA) then places a RelatedCertificate extension holding the hash of that first certificate into the new certificate to bind both identities.',
      'Under RFC 9883, a subject requesting a key-establishment certificate such as ML-KEM signs a PKCS#10 or CRMF request with its existing signature certificate key instead of self-signing.',
    ],
  },
  {
    section: 'pqc-enrollment',
    id: 'using-hybrid-x25519mlkem768-tls-1-3-make',
    question:
      'Does using hybrid X25519MLKEM768 in TLS 1.3 make ACME certificates and enrollment quantum-safe?',
    answer: [
      'No, using X25519MLKEM768 in TLS 1.3 protects only session key exchange against later decryption and does not make ACME certificates or enrollment quantum-safe.',
      'RFC 10024 defines X25519MLKEM768 as a hybrid key agreement mechanism, and RFC 9954 states that hybrid TLS 1.3 key exchange intentionally does not address authentication.',
      'Cloudflare explains that TLS relies on separate signature algorithms such as RSA and ECDSA inside certificates, requiring a separate migration to post-quantum signatures.',
      "Let's Encrypt notes that moving web certificates to post-quantum ML-DSA requires ACME client updates for certificate profiles, ML-DSA support, and Merkle Tree Certificates.",
    ],
  },
]
