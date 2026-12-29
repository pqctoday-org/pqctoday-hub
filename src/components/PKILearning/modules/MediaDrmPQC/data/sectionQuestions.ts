// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'migration-surface',
    id: 'streaming-content-keys-teams-fix-key-exchange',
    question:
      'For streaming content keys, should teams fix key exchange before upgrading AES-128 to AES-256?',
    answer: [
      'Yes, replacing quantum-vulnerable public-key key exchange is far more urgent than upgrading streaming content keys from AES-128 to AES-256.',
      'IETF RFC 9958 explains that quantum computers threaten public-key algorithms like RSA and elliptic curves far more severely than symmetric ciphers like AES.',
      "NIST states that Grover's algorithm, a quantum search method, will likely give little or no advantage against AES, leaving AES-128 secure for decades.",
      'RFC 9958 adds that expert consensus holds AES-128 remains secure in practice and key sizes do not necessarily need doubling.',
    ],
  },
  {
    section: 'migration-surface',
    id: 'crypto-agile-drm-actually-mean-streaming-app',
    question: 'What does crypto-agile DRM actually mean for a streaming app?',
    answer: [
      'Crypto-agile digital rights management means a streaming app and backend can swap encryption algorithms without breaking playback or ongoing service.',
      'NIST defines cryptographic agility as the capabilities needed to replace and adapt algorithms in protocols, applications, software, hardware, and firmware while preserving operations.',
      'In practice, NIST states that applications must update cryptographic libraries, adjust to larger key sizes and performance changes, refactor code, and run extensive testing.',
      'For streaming transport, IETF RFC 10024 defines hybrid Transport Layer Security (TLS 1.3) key agreement pairing classical curves with ML-KEM, a post-quantum standard.',
    ],
  },
  {
    section: 'migration-surface',
    id: 'post-quantum-readiness-questions-multi-drm-vendor',
    question: 'What post-quantum readiness questions should a multi-DRM vendor RFP include?',
    answer: [
      'A multi-DRM request for proposals can ask vendors for written post-quantum roadmaps covering testing timelines, product integration dates, and expected migration costs.',
      'CISA, NSA, and NIST advise confirming how both cloud and on-premises vendors will deliver upgrades and planning contract terms for post-quantum support.',
      'For license server transport, buyers can check support for IETF RFC 10024 hybrid Transport Layer Security (TLS 1.3) pairing classical curves with ML-KEM, a post-quantum standard.',
      'AWS documents that SPEKE, a packager key exchange standard, connects encryptors to DRM key providers, so buyers can ask how key transport will upgrade.',
    ],
  },
  {
    section: 'migration-surface',
    id: 'much-grovers-algorithm-weaken-aes-128-ctr',
    question:
      "How much does Grover's algorithm weaken AES-128 CTR and CBCS encryption in Common Encryption?",
    answer: [
      "Grover's algorithm, a quantum search method, gives a theoretical square-root speedup, yet practical limits leave AES-128 secure for decades.",
      "IETF RFC 9958 explains that Grover's algorithm does not parallelize well, so expert consensus holds that AES-128 remains secure in practice.",
      'NIST places AES-128 in Security Category 1, its baseline post-quantum tier for approved symmetric primitives with 128 bits of classical security.',
      'For Common Encryption modes, Anand and colleagues proved Counter (CTR) mode is secure under classical block cipher assumptions and CBC mode under quantum-secure assumptions.',
    ],
  },
  {
    section: 'migration-surface',
    id: 'teams-audit-rsa-ecc-keys-across-encoders',
    question:
      'How can teams audit RSA and ECC keys across encoders, packagers, CDNs, and license proxies?',
    answer: [
      'Auditing RSA and elliptic curve keys starts with automated cryptographic discovery across network protocols, servers, applications, and software libraries.',
      'CISA, NSA, and NIST advise running discovery tools across network protocols, servers, libraries, and firmware updates while engaging supply chain vendors.',
      'NIST SP 1800-38B focuses on locating vulnerable algorithms across digital systems and codebases so teams can prioritize replacing them.',
      'OWASP CycloneDX provides a Cryptography Bill of Materials (CBOM) format to discover, manage, and report cryptographic assets across software components.',
    ],
  },
  {
    section: 'migration-surface',
    id: 'where-streaming-service-start-phased-roadmap-post',
    question: 'Where should a streaming service start on a phased roadmap to post-quantum DRM?',
    answer: [
      'A streaming service can start by forming a migration team, inventorying quantum-vulnerable cryptography, and reviewing DRM and cloud vendor roadmaps.',
      'CISA, NSA, and NIST advise building a quantum-readiness roadmap through proactive discovery and supply chain vendor engagement to prioritize high-risk assets.',
      'The UK National Cyber Security Centre sequences milestones to finish discovery and initial planning by 2028, priority migrations by 2031, and full migration by 2035.',
      'For license and API endpoints, IETF RFC 10024 defines hybrid post-quantum Transport Layer Security (TLS 1.3) key agreement pairing classical curves with ML-KEM, a post-quantum standard.',
    ],
  },
  {
    section: 'provenance',
    id: 'post-quantum-signing-matter-c2pa-content-credentials',
    question:
      'Why does post-quantum signing matter for C2PA content credentials on archival news video and documentary footage?',
    answer: [
      'Post-quantum signing protects archival news and documentary footage because future quantum computers could break classical signatures and let attackers forge historical credentials.',
      'The UK National Cyber Security Centre warns that a cryptographically relevant quantum computer could forge digital signatures to impersonate key owners or tamper with signed data.',
      'IETF RFC 4998 explains that weakening public-key algorithms over decades raises forgery risks, so archives renew trusted time-stamps before older mechanisms become compromised.',
      'C2PA Technical Specification 2.5 adds post-quantum ML-DSA signatures alongside optional trusted time-stamps that let validators verify signing certificates against an attested time.',
    ],
  },
  {
    section: 'provenance',
    id: 're-encoding-video-break-post-quantum-c2pa',
    question:
      'Why does re-encoding a video break its post-quantum C2PA signature, and how can trust be recovered?',
    answer: [
      "Re-encoding changes a video's raw bytes, which breaks the C2PA hard binding, a cryptographic hash that matches only the exact original asset.",
      'C2PA-aware editing tools preserve provenance by storing the original manifest as an ingredient inside a newly signed active manifest for the re-encoded video.',
      'When a social platform strips the manifest during re-encoding, validators can use a soft binding such as an invisible watermark or perceptual fingerprint.',
      'That soft binding lets validators match the re-encoded video to its original manifest stored in an external provenance repository.',
    ],
  },
  {
    section: 'provenance',
    id: 'embedding-ml-dsa-signatures-inside-c2pa-manifests',
    question:
      'How does embedding ML-DSA signatures inside C2PA manifests work for MP4 and fragmented streaming video?',
    answer: [
      'For MP4 and fragmented streaming video, C2PA embeds its manifest store and ML-DSA signature inside an ISO Base Media File Format uuid box.',
      'In fragmented MP4 streams, an identical manifest box goes into each initialization segment while auxiliary boxes hold Merkle tree hashes to verify fragments independently.',
      "Live fragmented video can also place a per-segment manifest box in each segment whose hash covers only that segment's bytes.",
      'C2PA notes that ML-DSA signatures take roughly 2,420 to 4,627 bytes plus 1,312 to 2,592 bytes for public keys, increasing manifest size.',
    ],
  },
  {
    section: 'provenance',
    id: 'eu-ai-acts-synthetic-media-labeling-rules',
    question:
      "Will the EU AI Act's synthetic media labeling rules force broadcasters to use post-quantum C2PA signatures?",
    answer: [
      "No, the EU AI Act asks for machine-readable marking without naming post-quantum signatures as a requirement, and the Commission's 2026 code of practice is only voluntary.",
      'The European Commission explains that Article 50 requires machine-readable marking for AI-generated content and clear labelling for deepfakes, applicable from 2 August 2026.',
      "Adherence to the Commission's Code of Practice on Transparency of AI-generated Content is voluntary and imposes no legal obligations beyond the AI Act.",
      'However, technical solutions take into account the generally acknowledged state of the art in relevant technical standards, where C2PA 2.5 now offers optional ML-DSA signatures.',
    ],
  },
  {
    section: 'provenance',
    id: 'invisible-forensic-watermarks-link-back-post-quantum',
    question:
      'How do invisible forensic watermarks link back to a post-quantum signed C2PA manifest when a platform strips file metadata?',
    answer: [
      'Invisible watermarks act as C2PA soft bindings, content-level identifiers embedded inside the video or audio that survive after a platform strips file metadata.',
      'C2PA Technical Specification 2.5 explains that soft bindings enable validators to match digital content to a manifest even when the underlying file bits differ.',
      'When an embedded manifest is removed, the validator uses the watermark soft binding to locate the original signed manifest in an external manifest repository.',
      'C2PA calls this a Durable Content Credential, though the specification forbids using a soft binding as a substitute for a cryptographic hard binding.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'moving-stream-encryption-from-aes-128-aes',
    question:
      'Does moving stream encryption from AES-128 to AES-256 require re-encoding a video catalog or just repackaging?',
    answer: [
      'Moving stream encryption from AES-128 to AES-256 requires repackaging and re-encrypting the media segments, not re-encoding the underlying compressed video and audio.',
      'Amazon Web Services documents that video passthrough repackages input video into output containers without video encoding or modifying the compressed video essence.',
      'Amazon Web Services also explains that just-in-time packagers dynamically package streams and apply encryption when playback devices request content.',
      "NIST adds that AES-128 will likely remain secure for decades against Grover's quantum search algorithm, so an immediate switch to AES-256 is not urgent.",
    ],
  },
  {
    section: 'streaming-transport',
    id: 'would-ml-kem-fit-into-standard-widevine',
    question:
      'How would ML-KEM fit into a standard Widevine or PlayReady license request and response flow?',
    answer: [
      'ML-KEM, a post-quantum key encapsulation mechanism, would replace classical public-key encryption to establish a shared secret protecting content keys inside DRM license exchanges.',
      'NIST FIPS 203 defines ML-KEM as a set of algorithms letting two parties establish a shared secret key over a public channel for symmetric encryption.',
      'Microsoft documents that PlayReady currently uses P-256 elliptic-curve ElGamal for encrypted content keys, while a 2023 security study notes PlayReady encrypts licenses with client public keys.',
      'In Widevine and PlayReady, wrapping the license response with an ML-KEM shared secret would secure content keys in transit while keeping symmetric video decryption intact.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'post-quantum-cryptography-mean-video-streaming-drm',
    question:
      'What does post-quantum cryptography mean for video streaming DRM like Widevine or FairPlay?',
    answer: [
      'For Widevine and FairPlay, post-quantum cryptography means replacing quantum-vulnerable public-key math in license key wrapping, transport, and device authentication while keeping symmetric video encryption.',
      "A 2023 mobile DRM study explains that FairPlay encrypts video with AES-128 while protecting the license session key with the license server's public key.",
      'NIST concludes that AES-128 will likely remain secure for decades against quantum search attacks, whereas traditional public-key algorithms need post-quantum replacements.',
      'IETF RFC 10024 already adds hybrid ML-KEM key agreement to TLS 1.3 transport, leaving internal DRM license and certificate layers to migrate separately.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'quantum-safe-drm-focus-video-stream-encryption',
    question: 'Does quantum-safe DRM focus on the video stream encryption or the license keys?',
    answer: [
      'Quantum-safe DRM primarily targets the public-key cryptography protecting license delivery, key exchange, and authentication rather than the symmetric AES cipher encrypting the video stream.',
      'Microsoft documents that PlayReady encrypts media streams with symmetric AES-128 while using elliptic-curve public-key cryptography to encrypt content keys and sign protocol messages.',
      "A 2023 mobile DRM study similarly reports that FairPlay encrypts packaged video with AES-128 while protecting the license session key with the license server's public key.",
      "NIST concludes that Grover's quantum algorithm will likely give little or no advantage against AES-128, whereas vulnerable public-key algorithms need post-quantum replacements.",
    ],
  },
  {
    section: 'streaming-transport',
    id: 'upgrade-paths-widevine-playready-fairplay-differ-rolling',
    question:
      'How do the upgrade paths for Widevine, PlayReady, and FairPlay differ when rolling out new cryptographic primitives?',
    answer: [
      'Widevine, PlayReady, and FairPlay differ in how each vendor distributes client updates across operating systems, hardware porting kits, browsers, and license servers.',
      "A 2023 DRM study explains that Widevine deploys inside Android operating systems as well as browser or application modules alongside Google's cloud license server.",
      'Microsoft distributes the PlayReady Device Porting Kit as ANSI C source code so device makers can port PlayReady onto diverse set-top boxes and hardware.',
      'Apple controls FairPlay Streaming playback across Apple platforms while supplying the FairPlay Streaming Server SDK for Key Server Module implementors.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'quantum-computers-break-rsa-ecc-device-certificates',
    question:
      'If quantum computers break RSA and ECC device certificates, could attackers forge Widevine L1 or PlayReady SL3000 hardware trust?',
    answer: [
      'Yes, breaking RSA or elliptic-curve device certificates with a quantum computer could let attackers forge device credentials and spoof Widevine L1 or PlayReady SL3000 hardware trust.',
      "Microsoft documents that PlayReady SL3000 protects secrets inside a processor's Trusted Execution Environment, an isolated hardware zone, while device certificates authorize devices to play content.",
      'Microsoft explains that certificates depend on private-key signing and public-key verification because deriving a private key from a public key is classically difficult.',
      'The UK National Cyber Security Centre warns that a cryptographically relevant quantum computer could forge digital signatures to impersonate legitimate private key owners.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'quantum-computers-let-people-unlock-old-offline',
    question:
      'Will quantum computers let people unlock old offline movies downloaded from Netflix or Disney+?',
    answer: [
      "Saved offline movies encrypted with Advanced Encryption Standard (AES), a symmetric cipher, resist Shor's algorithm, so the video files alone cannot be unlocked directly.",
      'However, Digital Rights Management (DRM) systems such as Microsoft PlayReady encrypt content keys inside stored licenses using classical public-key algorithms that a future quantum computer could break.',
      'If an attacker saved both the downloaded video and the public-key-encrypted license or key exchange, a future quantum computer could recover the content key.',
      'Even then, the UK National Cyber Security Centre notes that storing old data for later quantum decryption is only likely to be worthwhile for very high-value information.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'turning-hybrid-post-quantum-tls-license-servers',
    question:
      'Will turning on hybrid post-quantum TLS on license servers break playback on older smart TVs and game consoles?',
    answer: [
      'Enabling hybrid post-quantum Transport Layer Security (TLS) on license servers normally does not break older smart TVs or game consoles when classical groups stay enabled.',
      'In TLS 1.3, clients advertise their supported key-exchange groups in the opening message, so older devices without post-quantum support simply negotiate a classical group.',
      'However, Cloudflare warns that forcing a hybrid-only setting causes errors with classical-only TLS 1.3 peers, and buggy middleboxes can fail on larger post-quantum key shares.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'some-cdns-load-balancers-firewalls-drop-fragmented',
    question:
      'Why do some CDNs, load balancers, and firewalls drop fragmented TLS ClientHello packets with hybrid PQC?',
    answer: [
      'Hybrid ML-KEM (a post-quantum key exchange) makes the opening TLS ClientHello message much larger, typically splitting it across two network packets instead of one.',
      'RFC 10024 specifies a 1,216-byte client share for X25519MLKEM768, compared with just 32 bytes for classical X25519.',
      'Cloudflare explains that while operating system TCP stacks reassemble partial messages transparently, some optimized middleboxes and load balancers inspect each packet separately and fail to track split connections.',
      'Cloudflare notes that splitting the ClientHello raises compatibility problems for origin servers, routers, and load balancers that assume the opening message fits in one packet.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'much-extra-startup-delay-cpu-load-hybrid',
    question:
      'How much extra startup delay and CPU load does hybrid ML-KEM TLS add to license servers during a live sports spike?',
    answer: [
      'Hybrid ML-KEM key exchange adds little processor load and startup delay per TLS 1.3 handshake, even when every request needs a full handshake.',
      'Amazon Web Services reports that X25519 with ML-KEM-768 adds roughly 12 microseconds to a full connection setup compared with P-256, plus about 2.3 kilobytes of handshake data.',
      'Amazon Web Services also measured only a 2.3 percent average throughput drop when every request forces a full handshake, falling to 0.05 percent with TLS connection reuse.',
      'Cloudflare adds that a wrongly guessed key share triggers a HelloRetryRequest, forcing a second network round trip that adds far more latency than the math itself.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'teams-test-hybrid-post-quantum-tls-handshakes',
    question:
      'How can teams test hybrid post-quantum TLS handshakes against a license endpoint with Shaka Player, ExoPlayer, or AVPlayer?',
    answer: [
      "Each player relies on its platform's HTTPS stack, so testing means checking whether connections negotiate X25519MLKEM768, code point 4588 (0x11EC) under RFC 10024.",
      'For browser players such as Shaka Player, Google reports that Chrome offers a key share prediction for hybrid ML-KEM using code point 0x11EC.',
      "Android's Media3 documentation explains that ExoPlayer selects its network stack through HttpDataSource.Factory, allowing apps to route requests through Cronet instead of the default HttpURLConnection.",
      'Apple documents that iOS 26 and macOS Tahoe 26 advertise X25519MLKEM768 automatically, and engineers can test a license endpoint on macOS using nscurl --tls-diagnostics.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'post-quantum-drm-mostly-vendor-hype-since',
    question:
      'Is post-quantum DRM mostly vendor hype since video streams already use symmetric AES encryption?',
    answer: [
      "Post-quantum DRM planning reflects long-term risk management rather than pure hype, even though video streams already use symmetric AES encryption that resists Shor's algorithm.",
      'DRM systems still rely on quantum-vulnerable public-key cryptography such as elliptic curve cryptography to encrypt content keys and sign protocol messages.',
      'NIST notes that moving from new cryptographic standards to full system integration historically takes 10 to 20 years across product development, procurement, and deployment.',
      'NIST also explains that cryptographic hardware modules must be upgraded or redesigned for post-quantum algorithms, which matters for long-lived media playback devices.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'larger-ml-kem-ml-dsa-keys-signatures',
    question:
      'Will larger ML-KEM and ML-DSA keys and signatures bloat HLS playlists, DASH MPDs, or MP4 PSSH boxes?',
    answer: [
      'No, kilobyte-sized ML-KEM key shares and ML-DSA digital signatures normally sit in TLS handshakes and DRM licenses rather than bloating HLS playlists or DASH manifests.',
      'RFC 8216 defines the HLS EXT-X-KEY tag as specifying decryption parameters such as the encryption method rather than carrying public-key handshake keys.',
      "W3C's Common Encryption format defines MP4 PSSH (Protection System Specific Header) boxes as carrying DRM initialization data identified by a SystemID, often base64-encoded inside DASH ContentProtection elements.",
      'PSSH boxes or DASH manifests would only grow if a DRM vendor chose to embed multi-kilobyte post-quantum keys or signatures inside its proprietary initialization payload.',
    ],
  },
  {
    section: 'streaming-transport',
    id: 'post-quantum-https-transport-enough-drm-inner',
    question:
      'Is post-quantum HTTPS transport enough for DRM, or do inner license payloads also need post-quantum wrapping?',
    answer: [
      'Post-quantum HTTPS transport alone is not enough for DRM because TLS protects only the network link, whereas inner license payloads need protection on the device.',
      "MovieLabs Enhanced Content Protection specifies that license keys shall be bound to an individual device so they cannot be decrypted without that device's keys.",
      'Microsoft documents that PlayReady encrypts content keys inside licenses using P-256 elliptic-curve ElGamal, and persistent licenses can remain stored on the device for future playback.',
      'Rafi, Shepherd, and Markantonakis conclude that existing DRM license distribution and authentication protocols lack quantum resistance and urge developers to transition them to post-quantum algorithms.',
    ],
  },
  {
    section: 'threat-model',
    id: 'post-quantum-c2pa-signatures-prove-video-real',
    question:
      'If post-quantum C2PA signatures prove a video is real, why do studios still need invisible forensic watermarking?',
    answer: [
      'C2PA (Coalition for Content Provenance and Authenticity) manifests prove where media originated, whereas invisible forensic watermarking traces who leaked a pirated copy.',
      'The C2PA Soft Binding specification notes that some distribution platforms strip embedded C2PA manifests, which is why creators add imperceptible watermarks inside the media itself.',
      'MovieLabs Enhanced Content Protection explains that camcording a screen cannot ultimately be prevented, so forensic watermarking is needed to recover breach information from pirated copies.',
    ],
  },
  {
    section: 'threat-model',
    id: 'movie-studio-worry-about-harvest-now-decrypt',
    question:
      'Why should a movie studio worry about harvest-now-decrypt-later attacks if films earn most revenue in 90 days?',
    answer: [
      'Ordinary consumer streams lose piracy value quickly, and the UK National Cyber Security Centre notes that storing old traffic is worthwhile only for very high-value information.',
      'However, MovieLabs warns that compromising device keys can break protection across an entire class of devices and expose future titles as well as release-day copies.',
      'Studios also protect long-lived library catalogs and root keys whose security matters far beyond a single 90-day release window.',
      'Because NIST notes that moving to post-quantum cryptography historically takes 10 to 20 years, studios cannot wait until quantum computers arrive to start upgrading.',
    ],
  },
  {
    section: 'threat-model',
    id: 'quantum-risk-unreleased-studio-dailies-post-production',
    question:
      'What is the quantum risk for unreleased studio dailies, post-production transfers, and archival master keys?',
    answer: [
      'Unreleased dailies, post-production transfers, and archival master keys face harvest-now-decrypt-later risk whenever classical public-key cryptography protects their network transit or key wrapping.',
      'NIST explains that adversaries can collect encrypted data today and decrypt it once a quantum computer breaks classical key exchange or public-key encryption.',
      'By contrast, NIST reports that approved symmetric block ciphers such as AES with at least 128 bits of classical security are significantly less vulnerable to quantum attacks.',
      'Amazon Web Services notes that classic TLS key exchanges are susceptible to large-scale quantum computers, so hybrid post-quantum TLS protects sensitive transfers in transit.',
    ],
  },
  {
    section: 'threat-model',
    id: 'upgrading-streaming-services-post-quantum-drm-stop',
    question:
      'Will upgrading streaming services to post-quantum DRM stop movie piracy, or can people still screen-record?',
    answer: [
      'No, upgrading to post-quantum DRM will not stop movie piracy, and people can still record video off a screen once it is decrypted for playback.',
      'Post-quantum algorithms protect public-key key exchange and digital signatures against quantum attacks rather than blocking capture after video leaves the decryption pipeline.',
      'MovieLabs Enhanced Content Protection explicitly states that camcording a screen cannot ultimately be prevented and can instead be addressed by forensic watermarking.',
    ],
  },
  {
    section: 'threat-model',
    id: 'could-quantum-computer-help-pirates-crack-copy',
    question:
      'How could a quantum computer help pirates crack copy-protected movies or live sports?',
    answer: [
      'A future quantum computer could break the public-key math, which uses paired public and private keys, that protects captured movie license exchanges and reveal content keys.',
      'It could also forge digital signatures on device or server certificates, letting pirates impersonate trusted playback hardware or license servers to obtain decryption keys.',
      'Recorded movies face harvest now, decrypt later risk, where attackers save encrypted traffic today to decrypt years later if the film still holds commercial value.',
      'Live sports streams lose value quickly after broadcast, so their main quantum risk is attackers forging long-lived root credentials to impersonate authorized devices in real time.',
    ],
  },
  {
    section: 'threat-model',
    id: 'quantum-computer-detect-erase-invisible-forensic-watermarks',
    question:
      'Can a quantum computer detect and erase invisible forensic watermarks from a leaked movie?',
    answer: [
      'That is a myth because invisible forensic watermarks, hidden markers that trace leaked copies, rely on media signal processing rather than public-key cryptography.',
      "Quantum methods like Shor's algorithm threaten classical public-key systems such as RSA key establishment, not hidden patterns embedded inside video and audio signals.",
      'The actual threats remain classical attacks like lossy re-compression, cropping video frames, and collusion where multiple pirates combine differently marked copies to remove the watermark.',
    ],
  },
  {
    section: 'threat-model',
    id: 'could-rushing-software-ml-kem-ml-dsa',
    question:
      'Could rushing software ML-KEM or ML-DSA into DRM TEEs create side-channel leaks today?',
    answer: [
      'Yes, rushing software ML-KEM key exchange or ML-DSA signing code can introduce side-channel leaks, where timing or power use exposes secrets, that attackers exploit today.',
      'For example, KyberSlash showed Kyber software libraries leaking secret information through timing, while DRM Trusted Execution Environments, isolated processor zones, face cache-timing leaks from shared hardware.',
      'Preventing these leaks requires constant-time code, whose runtime does not depend on secrets, and masked implementations that hide secret calculations from power analysis.',
      'MovieLabs Enhanced Content Protection requires DRM systems to resist timing, cache, power, and electromagnetic side-channel attacks and undergo compliance and robustness certification.',
    ],
  },
]
