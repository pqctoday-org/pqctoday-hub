// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'dnssec-basics',
    id: 'prepare-post-quantum-dnssec-now-before-large',
    question: 'Why prepare for post-quantum DNSSEC now before large quantum computers exist?',
    answer: [
      'DNSSEC faces no harvest-now-decrypt-later risk because it authenticates rather than encrypts records, yet migrating the global DNS hierarchy takes years of coordination and testing.',
      'Cloudflare explains that changing DNSSEC requires coordination across authoritative servers, registries, registrars, and validating resolvers all the way up to the DNS root.',
      'An IETF post-quantum DNSSEC strategy draft adds that DNSSEC upgrades occur over years, while large post-quantum signatures exceed standard 1,232-byte UDP packet limits and add operational risks.',
    ],
  },
  {
    section: 'dnssec-basics',
    id: 'could-attacker-after-breaking-dnssec-quantum-computer',
    question: 'What could an attacker do after breaking DNSSEC with a quantum computer?',
    answer: [
      'An attacker who breaks DNSSEC signing keys could forge signed DNS answers to redirect web traffic, hijack email delivery, and undermine certificate checks.',
      'Cloudflare explains that forging a response can redirect users to chosen addresses, and recovering a root signing key lets an attacker forge paths to any zone below.',
      'IETF RFC 7672 notes that attackers who forge MX (mail exchanger) records can redirect email to servers of their choice.',
      'IETF RFC 8659 adds that spoofing CAA (Certification Authority Authorization) records can enable unauthorized certificates, while RFC 6698 notes compromised DNSKEYs can compromise TLSA certificate records.',
    ],
  },
  {
    section: 'dnssec-basics',
    id: 'forged-dnssec-signature-affect-tls-certificate-validation',
    question: 'How does a forged DNSSEC signature affect TLS certificate validation and DANE?',
    answer: [
      'Forged DNSSEC signatures directly break DANE (DNS-Based Authentication of Named Entities) and undermine DNS-based certificate issuance checks, while standard web TLS validation still relies on Certificate Authorities.',
      'Under RFC 6698, DANE authenticates TLS certificates through DNSSEC-signed TLSA records, so compromising a DNSKEY along the chain compromises that TLSA record.',
      'Under RFC 8659, suppressing or spoofing CAA (Certification Authority Authorization) records can let an attacker obtain a certificate from an unauthorized issuer.',
      "Let's Encrypt also uses the DNS-01 challenge, proving domain control via a DNS TXT record, whereas PKIX web validation checks certificates against client-chosen Certificate Authority trust anchors.",
    ],
  },
  {
    section: 'dnssec-basics',
    id: 'post-quantum-dnssec-still-needed-using-doh',
    question: 'Why is post-quantum DNSSEC still needed when using DoH and HTTPS everywhere?',
    answer: [
      'DNS-over-HTTPS (DoH) only encrypts traffic between a client and its recursive resolver, whereas DNSSEC provides end-to-end origin authentication from the authoritative DNS zone.',
      'IETF RFC 8484 states that DoH does not provide the DNS data integrity offered by DNSSEC, and using one does not diminish the need for the other.',
      'Beyond HTTPS web pages, DNSSEC authenticates non-HTTP records and certificate security records such as MX mail routing records, CAA issuance policies, and DANE TLSA records.',
    ],
  },
  {
    section: 'dnssec-basics',
    id: 'internet-stop-resolving-domain-names-overnight-quantum',
    question:
      'Will the internet stop resolving domain names overnight when a quantum computer arrives?',
    answer: [
      'No, normal domain name resolution will not suddenly stop working worldwide when a quantum computer arrives, because resolvers will keep accepting existing DNSSEC signatures.',
      'Instead, the ML-DSA DNSSEC draft explains that a cryptographically relevant quantum computer would let an attacker forge DNSSEC signatures created with vulnerable RSA or ECDSA algorithms.',
      'Cloudflare adds that an attacker could recover a private signing key and create forged DNSSEC signatures that validating resolvers would still accept as valid.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'large-post-quantum-dnskey-rrsig-responses-worsen',
    question:
      'Will large post-quantum DNSKEY and RRSIG responses worsen DNS amplification attacks?',
    answer: [
      'Large post-quantum keys and signatures would worsen amplification if sent freely over UDP, but truncating oversized UDP responses to force TCP limits that reflection risk.',
      'IETF RFC 5358 explains that DNS amplification attacks abuse stateless UDP and spoofed victim source addresses to turn small queries into much larger reflected responses.',
      'Cloudflare notes that ML-DSA-44 signatures exceed standard UDP payload limits on their own, so authoritative servers should return a truncated response prompting a TCP retry.',
      'IETF RFC 7766 explains that the TCP handshake generally prevents source address spoofing and therefore blocks the reflection and amplification attacks that affect UDP.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'arrf-application-layer-fragmentation-avoid-ip-fragmentation',
    question:
      'What is ARRF application-layer fragmentation, and how does it avoid IP fragmentation?',
    answer: [
      'ARRF (A Resource Record Fragmentation mechanism) is a proposed DNS method that splits oversized post-quantum records into smaller pieces sent in separate UDP messages.',
      'In the ARRF paper, the server sends a truncated initial fragment, and the requester issues follow-up DNS requests to fetch and reassemble the remaining fragments.',
      'Keeping each DNS message within safe UDP packet limits avoids network-layer IP fragmentation, which RFC 7766 notes many firewalls routinely block or fail to reassemble.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'dual-algorithm-signing-keep-legacy-dnssec-resolvers',
    question:
      'How does dual-algorithm signing keep legacy DNSSEC resolvers validating during transition?',
    answer: [
      'Dual-algorithm signing publishes both a classical algorithm and a post-quantum algorithm together so legacy resolvers ignore the unknown algorithm and keep validating the classical path.',
      'Under IETF RFC 6840, a signed zone must include a DNSKEY (public key) and signatures for every algorithm listed in its DS (Delegation Signer) record set.',
      'RFC 6840 also states that validators should accept any single valid path, which Cloudflare notes lets resolvers validate using whichever published algorithm they support.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'composite-hybrid-signature-two-separate-rrsigs-safer',
    question: 'Is a composite hybrid signature or two separate RRSIGs safer for DNSSEC?',
    answer: [
      'A composite signature resists stripping because it is one atomic signature, but legacy resolvers cannot validate it, whereas two separate RRSIGs keep compatibility and need strict resolver policies.',
      'IETF RFC 10073 explains that a composite algorithm merges two algorithms into one atomic key and signature so an attacker would need to break both.',
      'However, RFC 10073 notes that composite mechanisms explicitly do not provide application backwards compatibility, because only upgraded systems understand the new algorithm identifiers.',
      'By contrast, separate classical and ML-DSA-44 RRSIGs keep legacy resolvers working, though the ML-DSA draft warns lenient validators can be downgraded unless they require ML-DSA-44 when advertised.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'dot-doh-doq-handle-large-post-quantum',
    question: 'Do DoT, DoH, or DoQ handle large post-quantum authoritative DNS better than TCP?',
    answer: [
      'Encrypted transports like DNS-over-TLS (DoT) and DNS-over-QUIC (DoQ) carry large responses without UDP truncation and amortize setup costs over reused connections, though authoritative deployment faces barriers.',
      'IETF RFC 9250 notes that QUIC cuts delays with zero-round-trip session resumption and parallel streams that mitigate head-of-line blocking compared with plain TCP.',
      'IETF RFC 9539 explains that resolvers can keep encrypted connections open to amortize setup costs, but some authoritative servers may lack resources for many concurrent connections.',
      "RFC 9539 also excludes DNS-over-HTTPS (DoH) on the authoritative path because recursive resolvers have no opportunistic way to predict an authoritative server's DoH endpoint URL path.",
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'iana-dnssec-algorithm-numbers-assigned-proposed-post',
    question:
      'Which IANA DNSSEC algorithm numbers are assigned or proposed for post-quantum schemes?',
    answer: [
      'IANA (Internet Assigned Numbers Authority) has assigned two post-quantum DNSSEC algorithm numbers: 18 for ML-DSA-44 and 19 for MTL-ML-DSA-44, a Merkle Tree Ladder variant.',
      'Numbers 20 through 22 remain unassigned in the IANA registry, with no codepoints assigned for ML-DSA-65, ML-DSA-87, SLH-DSA, or FN-DSA.',
      'The ML-DSA draft chose only ML-DSA-44 because it has the smallest keys and signatures, while a separate draft proposes an unassigned codepoint for SLH-DSA in MTL mode.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'nsec-nsec3-denial-existence-responses-behave-large',
    question:
      'How do NSEC and NSEC3 denial-of-existence responses behave with large post-quantum signatures?',
    answer: [
      'Denial-of-existence responses proving a domain does not exist grow sharply because each NSEC or NSEC3 proof record carries its own multi-kilobyte post-quantum signature, forcing TCP fallback.',
      'Under IETF RFC 5155, an NSEC3 name-error response requires up to three NSEC3 records to prove both the missing name and missing wildcard, multiplying signature overhead.',
      'IETF RFC 9824 defines Compact Denial of Existence so servers return only one minimally covering NSEC or NSEC3 record, reducing both signing work and response sizes.',
      'IETF RFC 8198 also allows validating resolvers to cache NSEC and NSEC3 ranges and generate negative answers locally, reducing repeated large lookups over the network.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'changes-dnskey-rrsig-ds-records-post-quantum',
    question: 'What changes in DNSKEY, RRSIG, and DS records with post-quantum algorithms?',
    answer: [
      'With ML-DSA-44, DNSKEY and RRSIG records grow dramatically to hold raw post-quantum keys and signatures, while DS records stay compact hashes.',
      "In draft-westerbaan-dnssec-mldsa-05, the DNSKEY record (which holds a zone's public key) stores a raw 1,312-byte bit string in its Public Key field.",
      "The RRSIG record (which holds a record set's digital signature) stores a raw 2,420-byte pure ML-DSA-44 signature bit string in its Signature field.",
      'The DS record (Delegation Signer, linking a parent zone to a child key) still holds a hash digest of the DNSKEY, updating its Algorithm field to 18.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'big-post-quantum-dnssec-signature-compared-rsa',
    question: 'How big is a post-quantum DNSSEC signature compared to RSA-2048 and ECDSA P-256?',
    answer: [
      'An ML-DSA-44 post-quantum signature is 2,420 bytes, roughly 9.5 times larger than a 256-byte RSA-2048 signature and nearly 38 times larger than a 64-byte ECDSA P-256 signature.',
      'ML-DSA signatures range from 2,420 bytes for ML-DSA-44 to 4,627 bytes for the largest parameter set.',
      'Hash-based SLH-DSA (Stateless Hash-Based Digital Signature Algorithm) produces even larger signatures ranging from 7,856 to 49,856 bytes.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'much-slower-dns-resolution-feel-most-dnssec',
    question: 'How much slower will DNS resolution feel if most DNSSEC lookups fall back to TCP?',
    answer: [
      'An uncached DNS lookup that truncates over UDP and opens a fresh TCP connection adds one extra round-trip time (RTT, a trip there and back) for TCP setup.',
      'RFC 7766 notes that TCP setup costs one additional RTT compared with UDP, on top of the truncated UDP exchange that triggered the retry.',
      'To bring TCP latency close to UDP, RFC 7766 recommends reusing persistent TCP connections, pipelining multiple queries without waiting, and using TCP Fast Open.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'not-raise-edns0-udp-buffer-size-4',
    question: 'Why not raise the EDNS0 UDP buffer size to 4,096 bytes instead of using TCP?',
    answer: [
      'Raising the EDNS0 (Extension Mechanisms for DNS) UDP buffer size to 4,096 bytes triggers IP fragmentation (splitting large packets across network links), which breaks delivery and weakens security.',
      'RFC 9715 explains that UDP packets larger than the path Maximum Transmission Unit (MTU, the largest packet a link carries) get fragmented at the IP layer.',
      'RFC 7766 notes that many firewalls routinely block fragmented IP packets, so a large fragmented DNS answer may never arrive.',
      'RFC 9715 adds that fragmented DNS over UDP responses expose resolvers to off-path DNS cache poisoning attacks, so it recommends limiting UDP payloads and upgrading to TCP.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'udp-truncation-tcp-fallback-work-signature-exceeds',
    question: 'How does UDP truncation and TCP fallback work when a signature exceeds 2,400 bytes?',
    answer: [
      'When a DNS response with a 2,420-byte RRSIG exceeds the UDP limit, the authoritative server sends a minimal UDP reply with the TC (truncation) header bit set.',
      'Seeing the TC bit, the resolver opens a TCP connection on port 53 and retries the query to retrieve the full signed response without IP fragmentation.',
      'TCP segments large messages to fit the Maximum Segment Size, but setup adds one extra round-trip time and extra connection state on clients and servers.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'happens-older-validating-resolver-encounters-unsupported-pos',
    question:
      'What happens when an older validating resolver encounters an unsupported post-quantum DNSSEC algorithm?',
    answer: [
      'An older validating resolver ignores DS (Delegation Signer) records for unknown algorithms and treats a post-quantum-only zone as unsigned (insecure), rather than returning a SERVFAIL error.',
      'RFC 6840 and RFC 4035 state that a validator disregards authenticated DS records specifying unsupported DNSKEY algorithms and treats the zone as unsigned if none remain.',
      'If the zone is also signed with a classical algorithm the resolver supports, RFC 6840 directs validators to accept any single valid signature path.',
    ],
  },
  {
    section: 'mldsa44-mechanism',
    id: 'much-bigger-zone-files-axfr-ixfr-transfers',
    question:
      'How much bigger do zone files and AXFR or IXFR transfers get with post-quantum RRSIGs?',
    answer: [
      'Every signed RRset (resource record set) carries a 2,420-byte ML-DSA-44 signature, nearly 38 times larger than a 64-byte ECDSA P-256 signature, directly inflating zone files and transfers.',
      'During dual-algorithm migration, RFC 6840 requires signing every RRset with each algorithm in the DNSKEY RRset, so zones carry both classical and post-quantum RRSIGs at once.',
      'Standard AXFR (full zone transfer) and IXFR (incremental zone transfer) carry post-quantum RRSIGs like any other algorithm, so total transfer growth scales with how many RRsets are signed.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'upgrading-dnssec-harder-upgrading-tls-post-quantum',
    question: 'Why is upgrading DNSSEC harder than upgrading TLS for post-quantum cryptography?',
    answer: [
      'TLS (Transport Layer Security) negotiates algorithms directly between two peers over a reliable stream like TCP, whereas DNSSEC runs largely over size-limited UDP across a global hierarchy.',
      'RFC 8446 specifies that TLS only needs a reliable, in-order stream and uses a direct handshake to negotiate cryptographic parameters between client and server.',
      'By contrast, DNS primarily uses UDP with a 1,232-byte limit, so 2,420-byte ML-DSA-44 signatures force TCP fallback across size-sensitive networks and middleboxes.',
      'Cloudflare adds that DNSSEC migration requires coordinating authoritative servers, registrars, registries, validating resolvers, and the DNS root zone, while dual-signing creates downgrade risks.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'concrete-steps-enterprise-take-today-prepare-post',
    question:
      'What concrete steps should an enterprise take today to prepare for post-quantum DNSSEC?',
    answer: [
      'Enterprises can prepare for post-quantum DNSSEC by inventorying signed zones, engaging providers on roadmaps, enabling reliable TCP port 53, and testing rollovers.',
      'CISA, NSA, and NIST urge organizations to build cryptographic inventories, assess quantum risks, and discuss post-quantum roadmaps with supply chain vendors.',
      "ICANN's security advisory committee encourages DNS operators to support large responses over TCP, prepare for post-quantum deployment, and measure infrastructure capacity.",
      'RFC 9210 makes permitting DNS messages over TCP a best current practice, and IETF transition drafts rely on staged dual-algorithm rollovers.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'questions-enterprises-ask-managed-dns-providers-hsm',
    question:
      'What questions should enterprises ask managed DNS providers and HSM vendors about post-quantum DNSSEC?',
    answer: [
      'Enterprises can ask managed DNS providers and hardware security module (HSM) vendors about algorithm timelines, firmware updates, dual signing, TCP scaling, and parent delegation.',
      "ICANN's security advisory committee highlights support for IANA-assigned algorithms like ML-DSA-44 (number 18), delegation signer (DS) record provisioning, dual signing, and larger TCP traffic.",
      'For HSMs, dedicated key-protection hardware, NIST notes modules must be upgraded via firmware or hardware, and OASIS PKCS#11 version 3.2 standardizes ML-DSA and SLH-DSA keys.',
      'CISA, NSA, and NIST also advise asking vendors when post-quantum upgrades will arrive and what migration costs organizations should expect.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'existing-pkcs-11-hsms-support-post-quantum',
    question:
      'Can existing PKCS#11 HSMs support post-quantum DNSSEC keys via firmware, or is new hardware needed?',
    answer: [
      'Some existing hardware security modules (HSMs) can add post-quantum DNSSEC keys through firmware updates, while older devices need new hardware.',
      'NIST explains that cryptographic hardware modules must be upgraded or redesigned via firmware or hardware because post-quantum algorithms use larger keys and different computation.',
      'OASIS PKCS#11 version 3.2, the standard programming interface for HSMs, now defines standard public-key objects for ML-DSA and SLH-DSA signatures.',
      'However, an IETF DNSSEC considerations draft notes that some post-quantum algorithms remain difficult to implement in HSM hardware, which some zone policies require.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'current-status-ietf-dnsop-drafts-post-quantum',
    question:
      'What is the current status of IETF DNSOP drafts on post-quantum DNSSEC and large DNS responses?',
    answer: [
      'Beyond published RFC 9715 on avoiding UDP IP fragmentation, almost all IETF DNSOP proposals for post-quantum DNSSEC and large responses remain unadopted individual drafts.',
      'One adopted working-group draft, draft-ietf-dnsop-multi-alg-rules, adjusts multi-algorithm validation rules and enables pre-publishing a trust anchor for algorithm rollovers.',
      'Individual drafts cover ML-DSA-44 (algorithm 18), Merkle Tree Ladder mode (algorithm 19), KSK/ZSK algorithm splitting, and an incremental post-quantum transition plan.',
      'To handle large dual-signed responses without application-layer UDP fragmentation, draft-jabley-dnsop-selective-rrsig proposes omitting post-quantum signatures over UDP while requiring full signatures over stream transports.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'merkle-tree-ladders-let-dnssec-use-hash',
    question:
      'How do Merkle Tree Ladders let DNSSEC use hash-based post-quantum signatures without bloating every reply?',
    answer: [
      'Merkle Tree Ladder (MTL) mode signs a shared hash structure over many DNS records instead of placing a full post-quantum signature on every reply.',
      'Rather than signing each message individually, MTL mode signs a Merkle tree ladder, a compact structure derived from the records to be authenticated.',
      'Each DNSSEC signature record (RRSIG) then usually carries only a short condensed signature containing a hash authentication path back to that signed ladder.',
      'Full signatures containing the underlying SLH-DSA signature are sent only occasionally so validating resolvers can cache the signed ladder and shrink ordinary replies.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'main-hidden-budget-costs-migrating-large-domain',
    question:
      'What are the main hidden budget costs of migrating a large domain portfolio to post-quantum DNSSEC?',
    answer: [
      'The main hidden costs are scaling authoritative DNS and TCP capacity, upgrading or replacing HSMs, funding preparatory testing, and paying for vendor upgrades.',
      "ICANN's security advisory committee warns that larger post-quantum records, dual signing, and increased TCP traffic may require scaling authoritative DNS infrastructure.",
      'NIST states that hardware security modules must be upgraded or redesigned to handle larger post-quantum keys and different computational demands.',
      'The UK National Cyber Security Centre advises budgeting for preparatory work as well as migration, while CISA urges tracking expected vendor upgrade costs.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'has-dns-community-not-picked-fn-dsa',
    question:
      'Why has the DNS community not picked FN-DSA (Falcon) for DNSSEC despite its smaller signatures?',
    answer: [
      'FN-DSA (Falcon) has not been chosen for DNSSEC because its floating-point signing is hard to implement safely and its NIST standard is still unfinished.',
      "NIST noted that Falcon's floating-point arithmetic and complex tree structures make constant-time signing, which hides secret keys from timing leaks, significantly harder than Dilithium.",
      'On small chips without floating-point hardware, NIST found Falcon signing is much slower than Dilithium, and HSM hardware implementations remain challenging.',
      "ICANN's May 2026 quantum report also notes that NIST moving more slowly than expected on FN-DSA further complicates choosing a DNSSEC algorithm.",
    ],
  },
  {
    section: 'whats-missing',
    id: 'could-nists-additional-signature-candidates-like-mayo',
    question:
      "Could NIST's additional signature candidates like MAYO or SQIsign solve the DNSSEC packet-size problem?",
    answer: [
      'MAYO and SQIsign produce much smaller signatures that could ease DNSSEC packet limits, but both remain under NIST evaluation with important performance and security trade-offs.',
      'In May 2026, NIST advanced MAYO and SQIsign to Round 3 of its additional digital signatures process, with further cryptanalysis and a 2027 conference ahead.',
      'NIST notes that SQIsign offers the smallest combined public-key and signature sizes, though an IETF DNSSEC draft warns its verification overhead slows response times.',
      'For MAYO, a multivariate scheme using quadratic equations, NIST notes efficient signing and verification, but larger public keys and a second-round attack that weakened one parameter set.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'where-dns-slh-dsa-still-make-sense',
    question: 'Where in DNS does SLH-DSA still make sense despite signatures of 8 KB or larger?',
    answer: [
      'SLH-DSA can still make sense in DNS for rarely fetched Key-Signing Keys (KSKs) or when its large signatures are amortized with Merkle Tree Ladders.',
      'An IETF algorithm-split draft proposes confining a large-signature algorithm to the KSK, whose signature appears only on the cached DNSKEY record set at the zone apex.',
      'Another IETF draft applies Merkle Tree Ladder mode to SLH-DSA so ordinary DNS replies carry compact hash proofs rather than full 8-kilobyte signatures.',
      'NIST notes that SLH-DSA relies solely on underlying hash functions, making it a conservative backup if newer lattice-based signature algorithms face cryptanalytic breaks.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'cnsa-2-0-nist-eu-post-quantum',
    question:
      'Do CNSA 2.0, NIST, or EU post-quantum deadlines require switching DNSSEC keys by 2030 or 2035?',
    answer: [
      'NIST, EU, and NSA timelines target 2030 to 2035 for phasing out classical signatures in covered systems, though DNSSEC cutover still depends on ecosystem readiness.',
      'NIST IR 8547 plans to deprecate quantum-vulnerable signatures like RSA and ECDSA after 2030 and disallow them in federal standards after 2035.',
      "The European Union's coordinated roadmap targets migrating high-risk systems by the end of 2030 and completing transition for remaining systems by 2035.",
      "NSA's CNSA 2.0 applies to United States National Security Systems, and ICANN's advisory committee notes DNSSEC migration still needs IETF standards, registry support, and validators.",
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'mean-add-post-quantum-cryptography-dns-root',
    question: 'What does it mean to add post-quantum cryptography to the DNS root zone?',
    answer: [
      'Adding post-quantum cryptography to the DNS root zone means publishing a post-quantum root key, distributing it as a trust anchor, and signing root records.',
      'Every DNSSEC-validating resolver worldwide needs the new root Key-Signing Key (KSK) in its trust anchor configuration, which RFC 5011 can update automatically.',
      'The root zone then signs its DNSKEY records and top-level domain delegation records with the post-quantum algorithm while keeping classical signatures during transition.',
      'Because post-quantum keys and signatures are much larger, root servers and resolvers also need to handle larger responses, often over TCP.',
    ],
  },
  {
    section: 'whats-missing',
    id: 'icann-not-just-run-normal-root-ksk',
    question:
      'Why can ICANN not just run a normal root KSK rollover to switch to a post-quantum algorithm?',
    answer: [
      'Switching the root zone to a post-quantum algorithm is an algorithm rollover, not a routine same-algorithm key swap, and requires global validator and transport readiness.',
      'RFC 6781 explains that changing signature algorithms requires extra steps to keep validation intact because strict validators expect signatures for every advertised algorithm.',
      "ICANN's security advisory committee encourages the IETF to select post-quantum DNSSEC algorithms and notes validator support is necessary before exclusive post-quantum signing.",
      'In addition, oversized post-quantum root DNSKEY and signature records often exceed UDP limits, requiring reliable TCP transport and careful trust-anchor and downgrade handling.',
    ],
  },
]
