// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'classical',
    id: 'hashing-firmware-sha-256-signing-rsa-4096',
    question: 'Why is hashing firmware with SHA-256 and signing with RSA-4096 not quantum-safe?',
    answer: [
      'Hashing firmware with SHA-256 does not protect an RSA-4096 signature, because a quantum computer could derive the secret RSA private key from the public key.',
      'In standard digital signatures, a hash function condenses the file into a short message digest, and the private key signs that digest.',
      'Even though SHA-256 faces a much lower quantum risk, an attacker who recovers the RSA private key can hash malicious firmware with SHA-256 and generate valid signatures.',
      "Making the RSA key 4,096 bits does not stop Shor's algorithm, so IETF RFC 9958 states that a complete algorithm replacement is needed.",
    ],
  },
  {
    section: 'classical',
    id: 'ml-dsa-sign-binary-differently-from-rsa',
    question:
      'How does ML-DSA sign a binary differently from RSA or ECDSA, and how does it hash large files?',
    answer: [
      'Instead of RSA integer factoring or elliptic curve math, ML-DSA relies on module lattice problems using a framework called Fiat-Shamir with Aborts.',
      'During signing, ML-DSA uses polynomial matrices and applies rejection sampling, restarting with fresh values whenever a candidate signature could reveal secret key bias.',
      'Pure ML-DSA hashes the public key hash together with the file internally, whereas FIPS 204 also defines a separate HashML-DSA mode that signs a pre-computed digest.',
      'For large binaries, ML-DSA also supports an external mu mode that moves internal message hashing outside the signer while keeping standard ML-DSA verification.',
    ],
  },
  {
    section: 'classical',
    id: 'teams-choose-ml-dsa-44-ml-dsa',
    question:
      'How should teams choose between ML-DSA-44, ML-DSA-65, and ML-DSA-87 for desktop software versus long-lived firmware?',
    answer: [
      'NIST maps ML-DSA-44, ML-DSA-65, and ML-DSA-87 to security categories 2, 3, and 5, trading larger keys and signatures for higher security margins.',
      'For most use cases, the UK NCSC recommends ML-DSA-65 as providing an appropriate level of security and efficiency.',
      'The UK NCSC notes that smaller parameter sets like ML-DSA-44 can help when key size, signature size, or performance is a constraint.',
      'For digital signatures with particularly long key lifetimes, such as a root of trust in firmware, the UK NCSC notes the highest security level may be useful.',
    ],
  },
  {
    section: 'classical',
    id: 'switching-from-pure-ml-dsa-hashml-dsa',
    question:
      'Why does switching from pure ML-DSA to HashML-DSA pre-hash mode break signature verification?',
    answer: [
      'Verification fails because pure ML-DSA and pre-hash HashML-DSA are incompatible algorithms in FIPS 204 that require matching signing and verification routines.',
      'Before signing, FIPS 204 adds a one-byte domain separator, a marker separating the two modes, using a value of one for pre-hash signing instead of zero.',
      'HashML-DSA also encodes an object identifier, a numeric tag naming the pre-hash function, so the verifier needs to digest the message the same way.',
      'Both signer and verifier also need to supply the same optional context string, an application label up to 255 bytes long.',
    ],
  },
  {
    section: 'classical',
    id: 'post-quantum-code-signing-plain-english-differ',
    question:
      'What is post-quantum code signing in plain English, and how does it differ from normal app signing?',
    answer: [
      'Post-quantum code signing keeps the same basic workflow as normal app signing, proving who published software and that nobody altered it, while using quantum-resistant math.',
      'Just like normal signing, a publisher signs the software with a secret private key, and devices check that signature with a matching public key.',
      'The difference is that post-quantum schemes replace vulnerable RSA and elliptic curve math with new mathematical problems designed to resist quantum computers.',
      'In practice, organizations also have to update cryptographic libraries, digital certificates, and device verification code to handle the new algorithms and larger key sizes.',
    ],
  },
  {
    section: 'packages',
    id: 'double-signing-apps-classical-post-quantum-signatures',
    question:
      'Will double-signing apps with classical and post-quantum signatures make app store downloads noticeably larger?',
    answer: [
      'No, double-signing adds only kilobytes per app package, which is tiny compared to typical multi-megabyte mobile app downloads.',
      'Android 17 introduces APK Signature Scheme v3.2, a hybrid scheme that signs an app with both a classical algorithm and ML-DSA-65 or ML-DSA-87.',
      'OpenSSL notes ML-DSA signatures run roughly 2.5 to 4.5 kilobytes, and IETF RFC 10073 lists composite ML-DSA-65 plus RSA-3072 signatures at 3,693 bytes.',
      'Google Play even supports new apps larger than 200 MB through its delivery features, so a few extra kilobytes are negligible by comparison.',
    ],
  },
  {
    section: 'classical',
    id: 'switching-from-ecdsa-ml-dsa-noticeably-bloat',
    question:
      'Will switching from ECDSA to ML-DSA noticeably bloat mobile apps, container layers, or IoT firmware updates?',
    answer: [
      'Switching from ECDSA to ML-DSA (a lattice signature) adds a few kilobytes, which is negligible for mobile apps and containers but significant on constrained IoT links.',
      'OpenSSL notes ML-DSA signatures run roughly 2.5 to 4.5 kilobytes, and IETF RFC 10073 lists ML-DSA-44 through ML-DSA-87 public keys from 1,312 to 2,592 bytes.',
      'Sigstore documents that container signatures are stored separately using the OCI 1.1 referrer specification (a registry link alongside the image), so they do not bloat container layers.',
      'By contrast, IETF RFC 9019 notes low-end IoT firmware is often just multiple kilobytes, and RFC 9958 warns larger messages can raise latency, energy use, and fragmentation.',
    ],
  },
  {
    section: 'classical',
    id: 'stateless-slh-dsa-make-more-sense-code',
    question: 'When does stateless SLH-DSA make more sense for code signing than ML-DSA or LMS?',
    answer: [
      'SLH-DSA (Stateless Hash-Based Digital Signature Algorithm, formerly SPHINCS+) makes more sense when code signers want conservative hash-only security without managing fragile signing state.',
      'NIST explains that SLH-DSA uses a different math approach than lattice-based ML-DSA and serves as a backup if ML-DSA proves vulnerable, relying solely on underlying hash functions.',
      'IETF RFC 10033 states that most applications should use stateless schemes like SLH-DSA instead of stateful LMS, because reusing a stateful one-time key enables forgeries.',
      'IETF RFC 9958 notes that SLH-DSA has larger signatures and slower signing than ML-DSA, so it fits workflows that tolerate those costs in exchange for conservative stateless security.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'ml-dsa-signing-implementations-vulnerable-fault-injection',
    question:
      'Are ML-DSA signing implementations vulnerable to fault injection or power analysis attacks?',
    answer: [
      'Yes, unprotected ML-DSA signing implementations are vulnerable to both fault injection and side-channel attacks, which extract secret keys through hardware glitches or physical leakage.',
      'Researchers demonstrated that injecting a single random fault during deterministic Dilithium signing can cause nonce reuse, reusing a one-time random value, and allow key recovery.',
      'Other studies showed that side-channel leakage during polynomial multiplication on unmasked ARM microcontrollers exposes secret key components and enables signature forgery.',
      'FIPS 204 defaults to hedged signing, mixing fresh random numbers to hinder fault attacks, while researchers show masking hides leakage by splitting secret values.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'nist-require-lms-xmss-firmware-signing-ml',
    question:
      'Does NIST require LMS or XMSS for firmware signing, or is ML-DSA allowed for FIPS 140-3?',
    answer: [
      'No, NIST does not require LMS or XMSS for firmware signing, and FIPS 204 ML-DSA is an approved digital signature algorithm for FIPS 140-3 validation.',
      'NIST SP 800-208 notes that stateful hash-based schemes are unsuited for general use, stating that constrained firmware updates are one application that may fit them.',
      "NIST specifies ML-DSA in FIPS 204 for general digital signatures, and NIST's FIPS 140-3 Implementation Guidance covers ML-DSA self-tests for validated cryptographic modules.",
    ],
  },
  {
    section: 'secure-boot',
    id: 'ml-dsa-lms-verification-noticeably-increase-boot',
    question:
      'Does ML-DSA or LMS verification noticeably increase boot times on low-power microcontrollers?',
    answer: [
      'Usually not, because ML-DSA and LMS verification in software takes tens to hundreds of milliseconds on low-power microcontrollers, often less than the ECDSA check it replaces.',
      'Texas Instruments reports that ML-DSA-87 verification on an 80 MHz Cortex-M0+ takes 0.26 seconds, executing in one-tenth the time of ECDSA P-384 and improving boot times.',
      'On a Cortex-M4 microcontroller in software, researchers measured LMS verification at 123 milliseconds and static Dilithium at 23 milliseconds, versus 313 milliseconds for ECDSA P-256.',
      'Those researchers conclude that post-quantum verification algorithms are faster than standard pre-quantum ones, although they need more memory and bandwidth for keys and signatures.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'rfp-require-post-quantum-firmware-updates',
    question: 'What should an RFP require for post-quantum firmware updates?',
    answer: [
      'CISA advises buyers to ensure firmware updates use NIST post-quantum signature standards, such as FIPS 204 for ML-DSA or NIST SP 800-208 for LMS and XMSS.',
      'An IETF draft for constrained devices states new hardware should size memory, storage, and processing capacity for larger post-quantum keys, signatures, and future parameter changes.',
      'That IETF draft adds that devices should support updatable key management policies and periodic firmware upgrades to introduce new cryptographic algorithms.',
      'Joint CISA, NSA, and Australian guidance recommends asking vendors questions that check cryptographic transparency and support for a secure, timely post-quantum transition.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'lms-xmss-ml-dsa-stand-they-grouped',
    question:
      'What do LMS, XMSS, and ML-DSA stand for, and why are they grouped for software updates?',
    answer: [
      'LMS stands for Leighton-Micali Signature, XMSS stands for eXtended Merkle Signature Scheme, and ML-DSA stands for Module-Lattice-Based Digital Signature Algorithm.',
      'All three are post-quantum digital signature algorithms specified by NIST, so they can protect software and firmware signatures against large-scale quantum computers.',
      'LMS and XMSS are stateful hash-based schemes suited to firmware signing where tracking one-time keys is manageable, while ML-DSA is a lattice-based general-purpose signature standard.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'much-bigger-ml-dsa-lms-ecdsa-flash',
    question:
      'How much bigger are ML-DSA and LMS than ECDSA, and what is the flash and OTA impact?',
    answer: [
      'Compared to a 64-byte ECDSA-P256 public key and 64-byte signature, ML-DSA-65 uses a 1,952-byte public key and 3,309-byte signature, roughly 30 and 52 times larger.',
      'With a 32-byte hash digest, LMS keeps a 56-byte public key, smaller than ECDSA-P256, while signatures span 1,292 to 9,324 bytes depending on tree parameters.',
      'An IETF draft on constrained devices notes these larger keys and signatures are a major factor for devices with limited flash storage and memory.',
      'That draft adds that on small-frame wireless links like IEEE 802.15.4, larger artifacts require fragmentation across many frames, raising latency, energy use, and packet loss.',
    ],
  },
  {
    section: 'secure-boot',
    id: '3-kb-ml-dsa-signatures-embedded-pe',
    question:
      'How are 3 KB ML-DSA signatures embedded in PE, ELF, and firmware images without breaking older loaders?',
    answer: [
      'Rather than fitting multi-kilobyte signatures into fixed headers, binary formats place variable-length signature blocks outside the loaded code at the end of the file.',
      'Microsoft documents that Portable Executable files store variable-length Authenticode signatures in an unmapped Certificate Table, and SignTool can append extra signatures alongside a primary signature.',
      'The Linux kernel supports ML-DSA module signing by appending the signature after the ELF container, though a kernel rejects any signature block it cannot parse.',
      'For firmware images, an IETF draft notes that carrying classical and post-quantum signatures separately needs minimal signing changes and fits current secure boot and update architectures.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'post-quantum-code-signatures-replace-tpms-secure',
    question: 'Do post-quantum code signatures replace TPMs or Secure Enclaves?',
    answer: [
      'Post-quantum code signatures do not replace Trusted Platform Modules or Secure Enclaves, because they work together at different layers of security.',
      'The UK National Cyber Security Centre explains that post-quantum algorithms replace quantum-vulnerable public-key cryptography used today for digital signatures.',
      'Apple documents that its Secure Enclave is an isolated hardware subsystem that protects sensitive data and verifies cryptographic signatures on its boot image.',
      'Similarly, the Trusted Computing Group updated its Trusted Platform Module 2.0 v185 specification to add NIST post-quantum algorithms including ML-DSA inside the hardware root of trust.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'stateful-hash-based-signature-lms-xmss-have',
    question: 'What is a stateful hash-based signature, and why do LMS and XMSS have limited uses?',
    answer: [
      'A stateful hash-based signature scheme tracks which signing keys it has already used because its secret key changes after every signature.',
      'Schemes such as LMS and XMSS group one-time signing keys, each safe for only a single message, into a binary hash tree called a Merkle tree.',
      'A binary tree of height h holds 2^h one-time key pairs, so each key pair can only sign a fixed maximum number of messages.',
      'If the same secret key state is used twice, cryptographic security guarantees disappear and an attacker can forge signatures on new messages.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'happens-lms-xmss-root-key-burned-into',
    question:
      'What happens if an LMS or XMSS root key burned into field hardware runs out of signatures?',
    answer: [
      'Once a stateful root key pair uses all of its allocated signatures, it is exhausted and must not generate any more signatures.',
      'Field devices verify firmware updates against public keys held in their Root of Trust for Update key store, which is the protected anchor that checks update signatures.',
      'If a device trusts only that immutable root public key in its key store, it cannot verify future updates once no valid signatures remain.',
      'Hierarchical schemes like HSS, where an upper tree signs lower-level signing keys, or an updatable key store can be built in beforehand to handle rotation.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'organization-choose-stateless-ml-dsa-slh-dsa',
    question:
      'When should an organization choose stateless ML-DSA or SLH-DSA over stateful LMS or XMSS?',
    answer: [
      'RFC 10033 states that most applications, especially those that may produce unrestricted numbers of signatures, should use stateless schemes like ML-DSA or SLH-DSA instead of stateful keys.',
      "Lattice-based ML-DSA is NIST's primary general signature standard, offering balanced speed and size when verifier limits do not force compact stateful LMS or XMSS keys.",
      'Stateless hash-based SLH-DSA removes one-time key tracking while keeping purely hash-based security as a backup to ML-DSA, despite much larger signatures and slower signing.',
      "Compliance rules also narrow the choice, since NSA's CNSA 2.0 suite includes ML-DSA-87, LMS, and XMSS for National Security Systems while omitting SLH-DSA.",
    ],
  },
  {
    section: 'secure-boot',
    id: 'nsa-pick-lms-xmss-cnsa-2-0',
    question: 'Why did NSA pick LMS and XMSS for CNSA 2.0 firmware signing instead of waiting?',
    answer: [
      'NIST standardized stateful hash-based LMS and XMSS in October 2020 so makers of long-lived hardware could secure firmware updates before general post-quantum standards arrived.',
      'NIST did not finalize the stateless ML-DSA and SLH-DSA standards until August 2024, nearly four years after it approved LMS and XMSS.',
      'NSA authors state that Commercial National Security Algorithm Suite 2.0 includes ML-DSA-87, LMS, and XMSS based on security, performance, retention, and certification factors, omitting SLH-DSA.',
      'Compared with stateful LMS and XMSS, stateless hash-based SLH-DSA produces much larger signatures and slower signing times, reducing its fit for constrained firmware.',
    ],
  },
  {
    section: 'supply-chain-risk',
    id: 'where-mid-sized-software-company-start-inventorying',
    question:
      'Where should a mid-sized software company start when inventorying code-signing certificates, build pipelines, and update clients?',
    answer: [
      'CISA, NSA, and NIST advise starting with a project team that runs cryptographic discovery across systems creating or validating digital signatures, including software and firmware updates.',
      'Those agencies recommend correlating the cryptographic inventory with existing asset, identity, and endpoint inventories, and asking commercial and cloud vendors for their post-quantum migration roadmaps.',
      'The UK National Cyber Security Centre advises mapping the systems that run your services and process your data, and identifying and managing software and hardware assets effectively.',
      'NIST IR 8547 warns that some signature verification code cannot be updated after manufacture, so devices that may outlast current algorithms should require quantum-resistant signatures.',
    ],
  },
  {
    section: 'supply-chain-risk',
    id: 'quantum-computer-breaks-software-update-signing-key',
    question:
      'If a quantum computer breaks a software update signing key, could attackers automatically push fake updates to everyone?',
    answer: [
      'No, breaking a signing key lets attackers forge updates that trusting clients accept, but attackers still need a way to deliver them to devices.',
      'IETF RFC 9124 notes that a third party who obtains a trusted update signing key can issue firmware updates as though they were the legitimate owner.',
      'To reach clients, update threat models such as The Update Framework assume an adversary who answers client requests through traffic interception or compromised repository mirrors.',
      'NIST IR 8547 notes that authentication can no longer rely on quantum-vulnerable algorithms once quantum computers capable of breaking them become available.',
    ],
  },
  {
    section: 'code-signing-certificate-chains',
    id: 'post-quantum-code-signing-only-swap-x',
    question:
      'Does post-quantum code signing only swap the X.509 RSA key, or change the signing format?',
    answer: [
      'It is more than swapping an RSA key, because both the X.509 certificate and the signature container need new algorithm identifiers and conventions.',
      'IETF RFC 9881 defines new algorithm identifiers and encoding conventions for carrying ML-DSA, a post-quantum signing standard, inside X.509 certificates and revocation lists.',
      'Microsoft notes that Authenticode creates a PKCS #7 SignedData signature container, and IETF RFC 9882 defines separate Cryptographic Message Syntax conventions for ML-DSA.',
      'For OpenPGP software signing, IETF RFC 9980 defines a post-quantum protocol extension adding composite ML-DSA signatures combined with elliptic curve cryptography.',
    ],
  },
  {
    section: 'packages',
    id: 'both-developer-app-store-sign-app-both',
    question: 'When both the developer and app store sign an app, do both need post-quantum keys?',
    answer: [
      "No, not today, because app stores separate the developer's upload signature from the store signature that is verified on user devices.",
      'Google states that Play App Signing requires developers to sign uploaded bundles with a classical RSA upload key of at least 2048 bits.',
      'Google states that Google Play signs final packages for devices and offers quantum-ready hybrid signing combining RSA 4096-bit with ML-DSA-65, a post-quantum standard, on Android 17.',
      'Apple states that all apps distributed through the App Store are signed by Apple to show they have not been tampered with or altered.',
    ],
  },
  {
    section: 'packages',
    id: 'app-store-google-play-re-signs-my',
    question:
      'If the App Store or Google Play re-signs my app, do I still need to worry about post-quantum code signing?',
    answer: [
      'Store re-signing shifts end-user distribution signatures to Apple and Google, yet indie developers still manage upload keys, key fingerprints, and distribution outside the stores.',
      'Google explains that developers sign uploads with an upload key while Google signs final Android packages using its app signing key, including hybrid post-quantum keys.',
      'Google states that apps using quantum-ready hybrid signing must register fingerprints, short cryptographic hashes identifying each key, for all three signing keys with API providers.',
      'Apple states that it signs all App Store apps itself, whereas macOS apps distributed outside the App Store need a developer signature using a Developer ID certificate.',
    ],
  },
  {
    section: 'packages',
    id: 'iphone-android-users-need-keep-app-updates',
    question:
      'What do iPhone and Android users need to do to keep app updates safe from quantum attacks?',
    answer: [
      'Everyday iPhone and Android users mainly need to keep operating systems and apps updated, because Apple and Google control app signing and verification.',
      'The UK National Cyber Security Centre says post-quantum cryptography arrives through software updates, and owners should keep devices updated and replace unsupported systems.',
      'Apple states that iOS requires all executable app code to be signed with an Apple-issued certificate checked by the operating system.',
      'Google states that Android 17 and higher verify hybrid post-quantum app signatures automatically, whereas older Android versions continue verifying classical signatures.',
    ],
  },
  {
    section: 'packages',
    id: 'auto-updater-migrate-ml-dsa-signatures-without',
    question:
      'How can an auto-updater migrate to ML-DSA signatures without breaking older customer machines?',
    answer: [
      'A zero-downtime migration uses a phased rollout that supports classical and post-quantum signatures together while older clients upgrade or retire.',
      'The UK National Cyber Security Centre states that large networks need a phased rollout supporting both post-quantum and classical algorithms together as an interim step.',
      'RFC 9955 explains that backwards-compatible hybrid signatures let legacy verifiers check only the classical signature and ignore the post-quantum signature while newer clients verify both.',
      'Google uses this pattern in Android v3.2, where older versions skip the hybrid block to verify classical signatures before a later move to post-quantum keys.',
    ],
  },
  {
    section: 'packages',
    id: 'attacker-strip-post-quantum-signature-from-dual',
    question:
      'Can an attacker strip the post-quantum signature from a dual-signed update to force a downgrade to RSA?',
    answer: [
      'Yes, if a verifier still accepts classical-only signatures, a quantum attacker can strip the post-quantum signature and submit only the classical signature.',
      'RFC 9955 defines a stripping attack as removing the post-quantum part of a concatenated hybrid signature and sending the remaining classical signature to a legacy verifier.',
      'RFC 9955 notes that allowing legacy receivers to skip the post-quantum signature sacrifices hybrid unforgeability, the guarantee that breaking one algorithm does not forge the signature.',
      'RFC 10073 explains that cryptographic policy should disallow broken single algorithms and trust composite public keys, which require an attacker to forge both signature halves.',
    ],
  },
  {
    section: 'packages',
    id: 'google-play-app-signing-handle-post-quantum',
    question:
      'How does Google Play App Signing handle post-quantum signatures, and is there a new Android APK Signature Scheme for ML-DSA?',
    answer: [
      'Yes, Android 17 introduces APK Signature Scheme v3.2, a hybrid signing format that requires both a classical algorithm and a post-quantum algorithm on Android app packages.',
      'Google Play App Signing pairs a classical RSA 4096-bit key with a post-quantum ML-DSA-65 key, plus a separate classical key for devices running Android 16 or lower.',
      'Google enables this hybrid signing by default for new Play apps, offers key rotation for existing apps, and lets older Android versions verify previous signature schemes.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'firmware-software-signing-move-post-quantum-earlier',
    question:
      'Why does firmware and software signing move to post-quantum earlier than web or email?',
    answer: [
      'Agencies push firmware and software signing earlier because deployed devices can run for decades and often cannot update their signature verification code after manufacture.',
      'NIST also approved stateful hash-based signatures, schemes that track each used one-time key, in SP 800-208 before completing its main post-quantum standards.',
      'NIST notes those stateful schemes fit controlled software and firmware signing, whereas tracking signature state across distributed systems makes them unsuitable for general use.',
      'By contrast, NIST IR 8547 explains that network protocol authentication may transition at a different time and may keep current algorithms until quantum computers can break them.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'existing-hsms-add-ml-dsa-lms-through',
    question:
      'Can existing HSMs add ML-DSA and LMS through firmware updates, or is new hardware needed?',
    answer: [
      'Some current hardware security modules (HSMs), dedicated tamper-resistant signing appliances, can add post-quantum algorithms through firmware updates, while others require hardware redesigns or replacement.',
      'Thales adds lattice-based ML-DSA and stateful LMS (tracking one-time signing keys) to existing Luna 7 appliances via firmware 7.8.9 and 7.9.0.',
      'Utimaco delivers ML-DSA, LMS, and XMSS as an in-field firmware upgrade for its Se-Series appliances with no hardware exchange needed.',
      'However, NIST moved FIPS 140-2 modules to the historical list on September 21, 2026, and NIST SP 800-208 requires saving LMS state before releasing signatures.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'hsm-vendors-cloud-kms-services-support-lms',
    question: 'Which HSM vendors and cloud KMS services support LMS, XMSS, and ML-DSA today?',
    answer: [
      'Utimaco supports stateful hash-based LMS and XMSS signatures (which track one-time keys) alongside lattice-based ML-DSA inside its Se-Series hardware security modules.',
      'Thales supports NIST SP 800-208 LMS and multi-tree HSS with non-cloneable hardware state on Luna 7 modules, plus ML-DSA starting in firmware 7.9.0.',
      'Amazon Web Services supports ML-DSA in FIPS mode on AWS CloudHSM hsm2m.medium clusters and in AWS Key Management Service for signing and verification.',
      'Google supports ML-DSA and stateless hash-based SLH-DSA in Google Cloud Key Management Service, using pure and pre-hash signing variants.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'industrial-controllers-shipped-ecdsa-root-keys-rom',
    question: 'Can industrial controllers shipped with ECDSA root keys in ROM be fixed later?',
    answer: [
      'No, read-only memory (ROM) burned into silicon cannot be patched in software after manufacture, so an ECDSA-only root of trust stays locked to that algorithm.',
      'A mutable second-stage bootloader can still be updated in the field, yet the unchangeable ROM still verifies that stage using its original key.',
      'NIST states that systems unable to support post-quantum cryptography should be identified and prioritized for replacement or decommissioning.',
      'When signature verification code cannot be updated after manufacture, NIST notes that long-lived devices need quantum-resistant signatures built in before shipping.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'ml-dsa-mature-enough-20-year-firmware',
    question:
      'Is ML-DSA mature enough for 20-year firmware roots of trust compared to hash-based signatures?',
    answer: [
      'NIST considers lattice-based ML-DSA secure against quantum computers, though cryptographers hold even higher confidence in hash-based signatures built solely on hash functions.',
      'Hash-based signatures date back to the 1970s, while ML-DSA uses lattice math that NIST describes as having an encouraging attack-analysis history.',
      'NIST standardized stateless hash-based SLH-DSA as a backup if ML-DSA fails, while RFC 9958 notes that a 20-year root key will likely outlive its signing hardware.',
      'NIST IR 8547 adds that combining two post-quantum algorithms built on different mathematical assumptions can hedge against a flaw in either one.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'generating-tall-lms-xmss-key-pair-slow',
    question:
      'Why is generating a tall LMS or XMSS key pair slow, and how does that affect factory provisioning?',
    answer: [
      'Generating a tall Merkle tree, a hash tree holding many keys, is slow because every one-time signature public key is computed and hashed upward in pairs.',
      'A binary tree of height h holds 2^h one-time key pairs, so adding height multiplies the work needed to compute the root public key.',
      'Multi-tree schemes like HSS and XMSS^MT reduce upfront setup time because only the top tree and first lower tree need generation before signing begins.',
      'Key generation happens inside hardware cryptographic modules as NIST SP 800-208 requires, so factories only embed the short root public key into device ROM or fuses.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'practical-trade-offs-lms-xmss-firmware-verification',
    question:
      'What are the practical trade-offs between LMS and XMSS for firmware verification, and why do hardware implementers often choose LMS?',
    answer: [
      'LMS is simpler and roughly four times faster than XMSS with SHA-256, which makes LMS attractive for constrained hardware and firmware verification.',
      'XMSS adds bitmasks, extra values mixed into hash inputs, and relies less on ideal hash assumptions, while producing slightly shorter signatures than LMS.',
      'wolfSSL reports that XMSS uses L-trees that need more hashing and generally more memory, and calls LMS a better default, though the efficiency difference is quite negligible.',
      'NIST SP 800-208 views both schemes as worthy of equal security confidence, so choice depends on deployment efficiency, and wolfSSL notes both are approved under CNSA 2.0.',
    ],
  },
  {
    section: 'secure-boot',
    id: 'bootloader-verify-lms-xmss-signature-tiny-rom',
    question: 'How does a bootloader verify an LMS or XMSS signature with tiny ROM and RAM?',
    answer: [
      'A bootloader verifies LMS or XMSS using only a standard hash function like SHA-256, avoiding large integer math and keeping verification code compact.',
      'Hash functions support an incremental init, update, and final interface, letting the verifier hash a firmware image in chunks instead of loading it all into RAM.',
      'From the message hash and signature, the verifier reconstructs the one-time public key, a single-use key at one leaf of the hash tree.',
      'It then hashes that leaf upward with sibling nodes along the authentication path and accepts the firmware only if the final root matches the short stored public key.',
    ],
  },
]
