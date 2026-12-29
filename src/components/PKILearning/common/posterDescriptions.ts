// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What each lesson's two posters show, in words, for people who can't see the picture.
 * One text for the technical poster and one for the plain-language poster. Update the text when a
 * poster changes.
 */
export const POSTER_DESCRIPTIONS: Record<string, { technical: string; plain: string }> = {
  '5g-security': {
    technical:
      'What a quantum computer could and could not open in 5G subscriber privacy. It covers the concealed identity, two adopted protection profiles and a teaching one, seven steps to build it, sign-in keys and standards status. Profiles A and B use elliptic-curve exchange; no post-quantum profile was standardized as of 23 December 2026.',
    plain:
      "Whether mobile subscriber identities will stay private. When protection is on, 5G hides your subscriber number before sending it, but a large enough quantum computer could break today's way of hiding it. SIM sign-in is not broken the same way. There is no standard fix yet, so check that identity hiding is switched on.",
  },
  'acvp-lab-workflow': {
    technical:
      "How cryptographic test results from NIST's ACVP system are produced and what they prove. Panels cover related names, registration, four test types, randomness, the six-message exchange, PKCS#11 limits and a ladder of claims. In NIST's public ML-KEM sample of 165 cases, a module that can run 30 should report the other 135 as unsupported, never as passes.",
    plain:
      "What “it passed the NIST tests” can really mean. NIST sends test questions, the code answers them and NIST checks every answer. Passing is not yet a certificate: an accredited lab must run the tests on NIST's production system and submit the result. Check NIST's public list for your version.",
  },
  'aerospace-pqc': {
    technical:
      'Which aircraft, satellite and ground links can carry the new algorithms. It covers equipment lifetimes, orbits, slow data links, ground gateways, algorithm sizes, processor load, radiation, certification and export rules. An ML-DSA-44 signature is 605 times the size of an ARINC 429 word. A gateway protects only the channel beyond it.',
    plain:
      "Whether today's aircraft will outlast their cryptography. Aircraft and satellites stay in service for decades, and traffic recorded now could be read later. An aircraft delivered in 2025 may still fly in 2055. Start with what serves longest, check message sizes and processor limits, ask suppliers, and test on the ground.",
  },
  'ai-crypto-attacks': {
    technical:
      'Which results about AI attacking cryptography are demonstrated, reported or only hypothesized, as of 5 Dec 2026. It covers leaked keys, library flaws, side channels, key management systems, mathematics and defenses. No practical AI break of the post-quantum standards FIPS 203 to 205 or of full AES is known.',
    plain:
      "Whether AI can break our encryption or steal our keys. AI changes the risk to stored keys, software, devices and mathematics. As of 5 Dec 2026, no reviewed AI attack practically breaks NIST's post-quantum standards. Keep keys in hardware vaults, have people and tests check AI-written code, and keep migrating.",
  },
  'ai-security-pqc': {
    technical:
      'Where an AI pipeline depends on cryptography that a quantum computer could break. It covers four touchpoints, what signatures prove, training data mix, model weights, agent identity, privacy techniques and a human review gate. Only ML-KEM counters harvest now, decrypt later. A valid signature does not show that content is accurate.',
    plain:
      'What in our AI a quantum computer could undo. Private training data copied today could be read later, and signatures on models and records could be forged. AES-256 can still encrypt data and model files. Find where data is stored, move keys and signing to post-quantum, and have a person approve changes.',
  },
  'api-security-jwt': {
    technical:
      'What quantum computers break in signed login tokens, what replaces it and what grows. It compares signature sizes, request headers, five attacks on a real ML-DSA-65 token, combined signatures, encryption and the OAuth parties. An ML-DSA-65 signature is 3,309 B against 64 B for ES256, and the token grows from 355 B to 4,687 B.',
    plain:
      "Whether someone could later forge the login tokens that tell a service who is asking. A large enough quantum computer, which does not exist yet, could work out today's signing keys. In one worked example the post-quantum token is about 13 times longer. Decide when old keys stop being accepted, and test with your suppliers.",
  },
  'arch-quantum-impact': {
    technical:
      'Design decisions that post-quantum cryptography forces on architects: handshake size, re-wrapping data keys, hybrid certificates, algorithm choice, swappable layers, trust hardware and dates. One measured TLS 1.3 handshake, on 9 Nov 2026, grows from 2,233 B with X25519 and RSA-2048 to 16,944 B with ML-KEM-768 and ML-DSA-65.',
    plain:
      'Whether what we design today can change its cryptography later. Traffic recorded now could be decrypted once a capable quantum computer exists, and key stores chosen now are hard to replace. Map where cryptography is used, check key hardware and its certificates, move in stages, and give every action an owner.',
  },
  'automotive-pqc': {
    technical:
      'Which parts of a vehicle can carry the new signatures. It covers electronic architecture, in-car networks, short message checks, sensor and vehicle radio traffic, update signing, digital car keys and dates. One ML-DSA-44 signature is 2,420 B, which takes 38 CAN FD frames, so Ethernet backbone links are the main target.',
    plain:
      "Whether cars can still trust their software updates. A future quantum computer could forge today's signatures, which is a safety risk for units such as brakes or steering. Cars may outlast their keys, and the key behind the checks often cannot change. Start with the longest-lived platforms and ask suppliers.",
  },
  cbom: {
    technical:
      'How to turn scattered cryptography into one queryable list, a cryptography bill of materials. Panels cover five layers of discovery, the CycloneDX format, matching public keys, algorithm names, policy checks, key custody and dates. Coverage means all five layers together: source code, binaries, network, infrastructure and cloud. An unknown result counts as failing.',
    plain:
      'Whether we know where our cryptography is. A cryptography bill of materials is a list, readable by software, of what is used and where. You cannot migrate what you cannot find, and hidden items such as forgotten certificates escape inventories. Name an owner for every item and rank long-lived secrets first.',
  },
  'cc-eucc-certification': {
    technical:
      "What a Common Criteria or EUCC certificate claim actually says. It decodes one hardware module's EAL4+ into five components, then covers attack testing levels, EUCC assurance levels, key terms, post-quantum guidance, product changes and international recognition. Plain EAL4 already includes AVA_VAN.3, and the level does not rate quantum resistance.",
    plain:
      "What exactly was tested when a product is certified, and by whom. A lab tests the maker's security claims on an exact version, and a certification body decides. EUCC is the EU scheme, voluntary unless a law requires it. Ask what a plus sign adds and whether your version is covered.",
  },
  'cert-quantum-impact': {
    technical:
      'What each piece of certification evidence proves for post-quantum products. It separates four records, checks a fictional bid, covers required testing, random number strength, parameter sets, schemes and deadlines. Only a CMVP certificate shows the module passed; algorithm records, entropy certificates and queue listings do not.',
    plain:
      'What was actually proved when a supplier says “validated”. A passed test or a place in a queue is not a product certificate. FIPS 140-2 certificates are now historical, certification takes a long time, and some US dates are set. Look up certificate numbers and compare the version you actually run.',
  },
  'cloud-pqc': {
    technical:
      "Which connections and keys a cloud customer still has to fix. It covers shared responsibility, the two encrypted legs through a content delivery edge, three providers' key services as of late 2026, one provider's limits, four cutover phases, software services and dates. Hybrid protection at the edge covers only one hop.",
    plain:
      'Whether your cloud provider is handling post-quantum protection. It is shared work: the provider runs the hardware, while you still choose settings, keys and suppliers. Traffic recorded today could be decrypted later. Map your connections, switch protection on where supported, and ask online software vendors for proof, not marketing.',
  },
  'code-signing': {
    technical:
      'What must change before devices accept post-quantum software signatures. It shows attacks on delivery, signature sizes, a certificate chain, package signing, short-lived Sigstore keys, secure boot methods and dates. An ML-DSA-65 signature is 3,309 B against 64 B for ECDSA P-256. Public code signing certificates cannot use ML-DSA yet, as of December 2026.',
    plain:
      "Whether we can still trust who published a piece of software. A signature shows who signed it and that it is unchanged, not that it is safe. A big quantum computer could work out today's private keys and sign trusted code. List where you sign, protect the keys and check suppliers.",
  },
  'compliance-strategy': {
    technical:
      'Which post-quantum dates bind a given system and what proves it. It sets US deadlines beside those of other countries, compares hybrid positions, and covers ordering work, validation and audit evidence. For US national security systems, new acquisitions use CNSA 2.0 from 1 Jan 2027; other places mix advice, roadmaps and rules.',
    plain:
      'Which post-quantum rules actually bind us. Some published dates are mandates; others are roadmaps, proposals or advice. In the US, CNSA 2.0 binds national security systems, and Executive Order 14412 sets federal civilian dates. Separate the rules system by system, ask suppliers what is validated, and name someone to track changes.',
  },
  'confidential-computing': {
    technical:
      "What a trusted execution environment's attestation report proves and who could forge it. Sections cover the threat model, seven products, Intel's signing chain, a real AMD report, signature plans, memory keys and key release. Current report signatures use elliptic curves; only Intel TDX has a published ML-DSA plan, from Diamond Rapids, with no date.",
    plain:
      "Whether we can trust a server we don't control. A protected area in the chip sends a signed report, and keys are released only after it is checked. A large enough quantum computer could forge today's kind of signature. Intel's post-quantum plan starts with a future server processor, without a date.",
  },
  'crypto-agility': {
    technical:
      'Where the choice of algorithm lives in a system and what still changes when it is swapped. It covers three kinds of agility, three architecture patterns, size limits, a bill of materials entry, live rollouts, seven phases and a readiness score. A 256-character database column cannot hold a 1,184 B ML-KEM-768 public key.',
    plain:
      'Whether we can change our cryptography without rebuilding applications. Keeping the choice of algorithm in a setting helps, but sizes, formats, storage and testing still change. Where the choice is written into code, replacing it can take years. Keep an inventory, move the choice out of code and practice one swap.',
  },
  'crypto-dev-apis': {
    technical:
      'Which library version and call deliver post-quantum algorithms, and what still needs checking. It covers backends behind one interface, programming interfaces, encrypting stored data with ML-KEM, signatures against key exchange, module validation and tests. Examples: OpenSSL 3.5, JDK 24 and PKCS#11 v3.2. ML-KEM sets up a shared secret key; it cannot sign.',
    plain:
      'Whether our software can switch to the new algorithms. Applications ask a tested library to do the mathematics, so upgrading one shared library can help many of them, though each may still need changes. Signatures grow from 384 B with RSA-3072 to 3,309 B with ML-DSA-65, so test size limits.',
  },
  'crypto-mgmt-modernization': {
    technical:
      'Cryptographic posture management: knowing what you run, keeping it healthy and proving it. It covers three layers, pressures already acting, five pillars with four rating tiers, one inventory of four asset kinds, two working loops, costs and dates. Public TLS certificates may last at most 47 days from 15 March 2029.',
    plain:
      'What cryptography an organization has and whether it is healthy. One continuing program tracks certificates, code libraries, software and keys together, because a weakness in one undoes the rest. Publicly trusted website certificates will get shorter lives, so automate renewal, keep the inventory current, and name who owns each part.',
  },
  'crypto-product-certification': {
    technical:
      'What each product certificate covers and what adding post-quantum algorithms changes. It compares FIPS 140-3, Common Criteria, EUCC and PCI PTS HSM, shows a certification boundary, common claims, update routes, scheme rules on hybrids and release planning. A level describes only what is inside the boundary, at that version and configuration.',
    plain:
      'What it means when a product is “certified”. A certificate covers one defined product, at one version, under one set of rules. Adding post-quantum algorithms changes the product, so it needs a new review, and a place in the validation queue is not a certificate. Compare your version with the official record.',
  },
  'crypto-registry': {
    technical:
      'How the CycloneDX Cryptography Registry puts one family name on differently labeled tool reports. It shows four notations for ECDSA with SHA-256, the data file, naming patterns, name matching, curve aliases and dates. The copy dated 24 February 2026 lists 98 algorithm families and 246 elliptic curves; no entry says what is safe.',
    plain:
      'Counting one encryption method that goes by four names. A shared, published list of names lets reports from different tools be matched and compared. It does not say which methods are safe; your own policy decides that. An EU roadmap wants inventory support in place by the end of 2026.',
  },
  'custody-governance': {
    technical:
      'Which rules bind a digital asset custody design and what a report actually proves. It shows where signing rules are enforced, six questions, applicability checks, offline shares by place, insurance, assurance reports and proof of reserves. A check in front of the signer is weaker, because a compromised host can skip it.',
    plain:
      'Whether a clean report means a custodian is safe. Check who can move client assets, which rules apply and what a report tested. Secure hardware, an audit report or insurance alone does not prove theft will be stopped. A proof of reserves is a snapshot, so ask for an independent financial audit.',
  },
  'custody-lifecycle-ops': {
    technical:
      'What can be revoked, refreshed, recovered or destroyed when running custody keys. It covers revocation by layer, key share refresh, recovery delays, key ceremonies, monitoring, separate signing and administration access, backups and retirement. A Bitcoin or Ethereum account key cannot be revoked: the funds must be swept to another key.',
    plain:
      'What can go wrong with a custody key after its first day. You cannot revoke an ordinary Bitcoin or Ethereum key, so replacing it means moving the funds. A pause cancels no spending permission already given, and an untested backup is a guess. Separate duties, watch before signing and drill recovery.',
  },
  'custody-pqc-migration': {
    technical:
      'What a quantum computer breaks first in digital asset custody, and what can move today. It covers exposed parts, backups and records, research on splitting signatures, smart account bypasses, seed weaknesses, hardware wallet claims and five phases. An old key that bypasses a new hybrid check leaves funds unprotected.',
    plain:
      'What quantum computers change for custody of digital assets. The risk reaches backups, network links and hardware proofs, not only blockchains. Keeping keys in secure hardware does not make a design post-quantum. Protect your own channels and backups now, question vendors, and watch each blockchain, which changes on its own timetable.',
  },
  'custody-threats-controls': {
    technical:
      'Which controls stop unauthorized transfers while keys stay in secure hardware. It contrasts blind with checked signing, three incidents, nine attack paths, what each technology does not guarantee, AI agent wallets and attacker assumptions. In the Bybit case of Feb 2025, about $1.5B was stolen, per the FBI.',
    plain:
      'Whether funds can still leave when keys are locked in secure hardware. They can: attackers go after the way transactions get signed, through requests, screens, approvers and software agents. Show people what is really signed, check rules inside the signing device, split control, and cap what an AI agent may spend.',
  },
  'data-asset-sensitivity': {
    technical:
      'Which data is worth collecting now for later decryption, and what to protect first. It shows an exposure clock counted back from an assumed 2034, four tiers, reading against forging, a teaching score, risk methods, laws and US dates. In the sample, a root CA key scores 86 and an email list 23.',
    plain:
      'Where to start when you cannot upgrade everything at once. Sort data by the harm exposure would do and how long it must stay secret. With 2034 assumed as the quantum year, a copy of a 17-year secret taken any time from 2017 would still be secret then. Confirm legal duties.',
  },
  'database-encryption-pqc': {
    technical:
      'Whether database protection needs new data encryption or a new way to protect its keys. It shows key chains by product, four encryption layers, a proposed ML-KEM-1024 wrap, a six-step procedure, what re-wrapping changes, key custody and dates. A large quantum computer could break keys wrapped with RSA.',
    plain:
      'Whether encrypted data in databases is ready for quantum computers. Each layer depends on a key, and strong data encryption can rest on a weak method for protecting that key. A backup copied today may be opened later. List how long data must stay secret, trace its keys and check vendor documentation.',
  },
  'dev-quantum-impact': {
    technical:
      'What breaks in code, login tokens and connections when keys and signatures grow. It shows sizes, a header limit, programming calls and runtime versions, handshake bytes, silent failures, signing standards and tests to add. In a fictional 8,192 B header limit, an ML-DSA-65 token is 4,711 B, and a 3,000-character claim takes it over.',
    plain:
      'Whether your software will cope when keys and signatures grow. Bigger values can exceed limits built for smaller ones, in storage, login cookies and network gateways. Check which versions of programming tools you run, replace retired signing services, give developers time to learn, and test old and new systems together.',
  },
  'digital-assets': {
    technical:
      'What signs blockchain transactions today, what a quantum computer could break and what comes next. Sections cover ECDSA and EdDSA, address derivation, wallet key trees, the forgery attack, signature sizes, a Solana recovery demo and proposals as of 23 December 2026, none final. A secp256k1 signature is 72 B; ML-DSA-65 is 3,309 B.',
    plain:
      'Whether someone else could one day sign for our crypto wallets. A large future quantum computer could forge signatures from public keys that are visible on the public ledger, and that history cannot be erased. Each blockchain has to adopt a replacement, and none is final. Start by checking exposed holdings and address reuse.',
  },
  'digital-id': {
    technical:
      "Which signatures in the EU Digital Identity Wallet could be forged, and what could replace them. It covers two credential formats, selective disclosure, a five-step workshop, trust lists, qualified signatures and dates. The workshop's credentials use ECDSA and Ed25519 signatures, which a quantum computer could forge; ML-DSA and SLH-DSA are post-quantum.",
    plain:
      'Whether someone could forge a digital identity. A wallet app holds signed credentials, and you choose which details to share. Most current examples use signatures a large quantum computer could forge. EU member states must offer a wallet by December 2026. Ask suppliers for plans and request only the data needed.',
  },
  'dnssec-pqc': {
    technical:
      "What changes when signed internet address answers move to the ML-DSA-44 method. It covers sizes, the draft algorithm 18, the chain of trust, falling back to TCP, a downgrade attack, deployment and dates. Each signature is 2,420 B, above the common cautious UDP limit of 1,232 B. Cloudflare's resolver already checks it.",
    plain:
      "Whether a quantum computer could fake signed answers from the internet's address lookup. New post-quantum signatures are about 38 times larger than a common one, so many answers travel a different way. Checking has started but signing is still ahead. List your signed domains, test large answers and ask providers.",
  },
  'email-signing': {
    technical:
      'What changes when signed and encrypted mail moves to post-quantum methods. It covers the CMS format and its standards, signing with ML-DSA-65, key encapsulation with ML-KEM-768, measured message sizes, certificates, mixed recipients and archives. ML-DSA signs the message attributes directly, and its signature is 3,309 B against about 72 B for ECDSA.',
    plain:
      "Whether today's protected email will stay protected. Mail recorded today may be opened later if today's public-key method protects it. Messages get bigger: one short signed test message was about 2,000 B with RSA-3072 and about 9,300 with ML-DSA-65. List what you sign, encrypt and archive, then test with suppliers.",
  },
  'emv-payment-pqc': {
    technical:
      'Which parts of a card payment a quantum computer would break. It shows offline card authentication, certificate chain sizes, the online payment path, bank messaging, a key loading example, tokens and dates. An estimated ML-DSA-44 certificate chain is 11,496 B against 744 B for RSA-1984. Secret-key payment codes remain safe.',
    plain:
      'Whether a forged card could one day pass at checkout. Cards, terminals and banks use cryptography to decide what to trust, and a quantum computer could break the public-key parts used offline. Equipment stays for years. Map cards, terminals, links and key hardware, plan replacements and test changes with partners.',
  },
  'energy-utilities-pqc': {
    technical:
      'What can change in a power grid when a trip message must arrive in 3 milliseconds. It covers services at risk, trip message size, wide-area links, equipment lifetimes, patterns by grid domain, legal duties and dates. Trip messages cannot be split, so they keep shared-key checks rather than large post-quantum signatures.',
    plain:
      'Whether a quantum-safe power grid can still cut off a fault in time. Safety trips cannot wait, so fast shared-key checks stay on those messages. Links between sites and software checks should move to post-quantum methods. Equipment serves 15 to 25 years, so list what each service protects and plan purchases.',
  },
  'entropy-randomness': {
    technical:
      "Where a key's unpredictability comes from and how to check it. It shows a clock-seeded generator being recovered, the NIST SP 800-90 documents, health tests, entropy validation, combining sources and the input strength post-quantum standards require. A predictable counter passes both health tests shown, so a pass does not measure entropy.",
    plain:
      "Whether someone else could guess your keys. A noise source supplies unpredictability and a generator turns it into keys. A strong algorithm cannot make up for a predictable generator: a 2008 flaw in Debian's OpenSSL left about 32,767 possible keys for each key type, size and processor type. Check how devices are seeded.",
  },
  'exec-quantum-impact': {
    technical:
      "Which dates apply to an organization and what evidence leaders should ask for. It shows Mosca's inequality, board risks, the four business day filing clock for material incidents at US listed companies, open evidence questions, suppliers, a four-phase plan and US dates. In the example, 10 years of secrecy plus 5 to move against 12 is 3 years late.",
    plain:
      'What a board should ask for, and who owns the move. Name one executive sponsor, fund an inventory early, check critical suppliers and ask for evidence. Data collected today may be decrypted later, so long-lived secrets come first. Some US government dates are already set; lawyers should confirm which rules apply.',
  },
  'fips-140-3-certification': {
    technical:
      "What a FIPS 140-3 certificate proves and how post-quantum changes reach one. It covers the route from algorithm testing to certificate, boundaries and levels, submission routes, self-tests, one certificate's inconsistent listing, the review queue and limits. Adding ML-KEM or ML-DSA is a security change, and a queue place is not validation.",
    plain:
      'Whether a product is validated or only waiting in a queue. Under this US standard, a lab tests one module and a program certifies it at the versions named. Older FIPS 140-2 certificates became historical in September 2026. Ask for the certificate number, check its status, and track payment approvals separately.',
  },
  'government-defense-pqc': {
    technical:
      'What must change in US government and defense systems, and by when. It compares the CNSA 1.0 and 2.0 suites, parameter sets, software signing, hybrids, which rules bind, buying gates and dates. National security systems use ML-KEM-1024 and ML-DSA-87, with CNSA 2.0 required in new acquisitions from 1 January 2027.',
    plain:
      'Which post-quantum deadline applies to a US government system. The first question is whether it is a National Security System, because that decides the dates. A June 2026 order also sets 2030 and 2031 deadlines for important civilian systems and calls for a contractor rule. Classify systems, then check suppliers.',
  },
  'healthcare-pqc': {
    technical:
      'Which health records and medical devices need attention first. It covers biometric data that can never be reissued, recording now to decrypt later, re-wrapping record keys, record exchange links, three hypothetical devices, rules and a phased plan. The sample planning period for genomic data is 100 years, not a legal retention period. HIPAA sets no post-quantum date.',
    plain:
      'Whether patient records will stay private for a lifetime. Encrypted health data captured today could be read once a powerful enough quantum computer exists, and a genome cannot be reset. Map your data, protect new connections first, protect the keys of long-lived archives and ask device makers for update plans.',
  },
  'homomorphic-encryption': {
    technical:
      'Where the secret key lives when a server computes on encrypted data. Panels compare protected hardware areas with fully homomorphic encryption, then cover four schemes, key sizes, data already encrypted with AES, quantum exposure, a hardware security module pattern and decryption rules. In the CKKS default set shown, one 32 B secret seed goes with public keys reaching gigabytes.',
    plain:
      'How a server can work on data without ever seeing it. You encrypt the data, the server computes on it, and only the key holder opens the result. Whoever may ask for decryptions could, in principle, recover the secret key, so set rules on who may ask, limit what comes out, and log it.',
  },
  'hsm-pqc': {
    technical:
      'What must be true before a post-quantum key goes into a hardware security module. It covers the PKCS#11 v3.2 interface, result sizes, on-premises and cloud products, lab testing, stateful signatures and a test upgrade. With LMS or XMSS, a one-time leaf used twice lets signatures be forged, so the count is stored before release.',
    plain:
      'Whether the hardware that guards your keys can run post-quantum algorithms. Running an algorithm does not mean it is validated: firmware can run one that the certificate does not cover. Check the certificate for your exact firmware, make room for bigger results, try the upgrade on a spare unit and test recovery.',
  },
  'hybrid-crypto': {
    technical:
      'How a classical and a post-quantum algorithm become one result. It covers a hybrid TLS 1.3 handshake, parameter sets, methods for combining secrets, a downgrade attack, seven certificate formats, checking two signatures and national positions. The client key share is 1,216 B. If a verifier accepts either signature, one can be stripped.',
    plain:
      'Whether to run old and new encryption methods together. Hybrid combines a proven method with a post-quantum one, so a sound design stays secure while either holds. It is a trade-off, and countries differ: France requires it in its regulated perimeter, Germany recommends it, and the US NSA will not require it.',
  },
  'iam-pqc': {
    technical:
      "Which signatures and key exchanges in identity systems have to move. It covers login tokens, algorithm choices, forgery, certificate sign-in with Kerberos, a four-year Zero Trust plan, a proxy for old applications and dates. The lesson's sample token grows from 755 to 4,832 characters with ML-DSA-65.",
    plain:
      'Whether you can still trust who is signing in. A future quantum computer could work out a signing key and make login passes your applications accept. New signing methods make passes much larger, so test old applications first. Ask each identity supplier for a dated plan, and lock down any bridging proxy.',
  },
  'iot-pqc': {
    technical:
      'What post-quantum methods fit on small connected devices. Panels cover memory on a Class 1 device with about 10 KiB of RAM, radio frames, handshakes, certificate chains, firmware updates, fleet delivery and hardware. In a model, a DTLS handshake grows from 20 frames classical to 171 frames with ML-KEM-768 and ML-DSA-44.',
    plain:
      "Whether a tiny device such as a meter or sensor can check a bigger signature on its software updates. Many devices serve 10 to 20 years, and a future quantum computer could forge today's signatures. A common post-quantum signature fills 31 small radio packets, where today's fits in one.",
  },
  'kms-pqc': {
    technical:
      'Which keys, wrapping methods and providers have to change in key management. It shows one job per key, three key levels, envelope sizes, hybrid wrapping, key import, provider support as of December 2026 and US dates. RSA-2048 could encrypt and sign; ML-KEM-768 handles secrets only and ML-DSA-65 signs only.',
    plain:
      'Whether your key service can handle post-quantum keys. It creates, stores, rotates and records the keys that protect data. The new keys each do one job, and big cloud providers did not offer the same ones as of December 2026. List your services, check each provider and test outside production.',
  },
  'media-drm-pqc': {
    technical:
      'Where film, television and streaming protection uses public-key cryptography. It covers containing a broken device, disc keys and drive checks, broadcast modules, hybrid streaming connections and media credentials. C2PA 2.5 adds ML-DSA signatures where 2.4 had none. A hybrid connection does not protect the license cryptography.',
    plain:
      'Whether films and streams are ready for quantum computers. There is no single answer for the whole chain: discs, pay television, streaming and media credentials each rely on different secrets and signatures. A large quantum computer would break the disc and TV signatures. Map each link and ask suppliers.',
  },
  'merkle-tree-certs': {
    technical:
      "Merkle Tree Certificates, where an authority signs a log instead of every certificate. It shows byte comparisons, an inclusion proof, proof sizes, who signs what, two certificate types, log checking and status. In the lesson's model with ML-DSA-44, authentication data falls from 10,522 B to 4,668 B in the landmark-relative form.",
    plain:
      "Whether post-quantum website certificates have to be so big. The issuer keeps a public or private log of certificates and signs the log, and each certificate carries a short proof. With ML-DSA-44, the lesson's model gives 13% to 56% less authentication data than a certificate chain. It is still an IETF draft.",
  },
  'migration-program': {
    technical:
      'How to run post-quantum migration as a program and show progress. It covers seven planning steps, parallel tracks, outside dates, a schedule slip, measured scores, staged rollout with a stop rule and retiring old paths. In the exercise, over 5% failed probes holds the rollout; removing a gateway alone leaves the old direct path open.',
    plain:
      'Why moving to post-quantum cryptography cannot be done by setting one date. It is connected work across systems, suppliers and teams, and usually takes several years. Name a sponsor and owners, map what depends on what, run a pilot with a way back, and report a count, a total and a date.',
  },
  'mls-group-messaging': {
    technical:
      'How Messaging Layer Security renews group keys and what post-quantum changes. It covers joining, the key tree, the key schedule, recovery after stolen keys, eleven draft cipher suites, a hybrid combiner and one software design. Eight suites keep traditional signatures and three use ML-DSA. Recovery fails while an attacker holds a signing key.',
    plain:
      'Whether a large group chat can recover after a break-in. In this internet standard, group keys change as members join, leave or renew. Recovery starts when the group adopts a new key the attacker never saw. The post-quantum options are still drafts. List your messaging tools and ask vendors.',
  },
  'network-security-pqc': {
    technical:
      "What a network team should test before connection setup messages grow. It covers certificate sizes, the server's first flight, inspection proxies against passive taps, VPN setup, path testing and vendor support as of December 2026. An ML-DSA-65 certificate is at least 5,261 B; in one model the larger flight adds a round trip.",
    plain:
      'Whether your network will cope with post-quantum traffic. Firewalls, proxies, detection tools and VPN gateways read this traffic, and larger messages can break devices that expect small ones. Test every real path before switching protection on, ask vendors about your exact release, and check live connections afterwards.',
  },
  'ops-quantum-impact': {
    technical:
      'What operations teams must change in certificates, tunnels, monitoring, build pipelines and runbooks. Maximum public TLS certificate lifetimes fall from 398 days to 47 days from 15 March 2029. An ML-DSA-65 signature plus public key is 5,261 B against 128 B for ECDSA-256. Monitoring should log the negotiated group, not only the cipher suite.',
    plain:
      'What changes for the people who run your systems. Website certificates must be renewed far more often, so automate renewal. Post-quantum keys and signatures are bigger, and some remote access equipment may need replacing. List what you have, test in a lab, give each change a way back and pilot one system.',
  },
  'os-pqc': {
    technical:
      'Which layer of an operating system changes and how to tell it took effect. It covers the software stack, where releases set hybrid key exchange, SSH, package signing, certified modes and release dates. Proof is the group a real connection selects. Bundled libraries and application settings may not follow system policy.',
    plain:
      'Whether changing a system setting protects every application. It may not: programs with their own libraries or settings can stay on the old method, and releases differ. Traffic recorded today could be decrypted later. Take inventory, turn the new key exchange on, check real connections, then plan the signing keys.',
  },
  'ot-pqc': {
    technical:
      'What a quantum computer could forge in industrial control systems. It covers firmware, project and command signatures, attack paths, protocols, choosing signature methods, the fastest trip messages, retrofit options and dates. No public-key operations belong in the 3 ms or less trip path, and hash-based LMS keys can run out.',
    plain:
      'Whether a forged command or software update could reach your plant. The main risk is forgery, and nothing needs to be recorded beforehand. Equipment can last decades. List the keys behind updates, projects and certificates, plan new signatures, guard remote access, and require them when contracting replacements.',
  },
  'pci-certification': {
    technical:
      'What each payment security assessment proves and what the PCI council says about post-quantum. It covers several assessments, separate FIPS versions, real device listings, approval expiry dates and changes in PTS HSM v5.0. A device listing may note post-quantum support, but that does not approve any post-quantum algorithm.',
    plain:
      'Whether an approved payment device means your payments are covered. PCI approves device models at listed versions; how you run them is checked separately. A FIPS 140-3 certificate is not a PCI approval. Compare your devices with their listings, confirm who checks your operations and ask vendors about post-quantum plans.',
  },
  'pki-enrollment-protocols': {
    technical:
      'How to request a certificate for a key that cannot sign. It compares CMP, EST, SCEP and ACME, then shows an EST request, the CMP message, proof of an ML-KEM key, certificate sizes and composite certificates. CMP can prove possession with encrCert or challengeResp: only the private key holder can open the encrypted reply.',
    plain:
      'How devices will get post-quantum certificates from a certificate authority. Some new keys cannot sign, so they need a different way to show who holds them. In one test, a certificate grew from about 400 B to about 5,500 B. Whether your software supports the new methods depends on its version and settings.',
  },
  'pki-workshop': {
    technical:
      'Post-quantum certificate chains in a public key infrastructure. It shows the workshop steps, who hashes the certificate body, signature sizes, formats older validators can check, handshake growth, three trust models and dates. A composite certificate needs both signatures to verify, so it is not backward compatible. SLH-DSA-128s signatures are 7,856 B.',
    plain:
      'Whether certificates will still be trusted when quantum computers arrive. A chain of authorities vouches that a public key belongs to a name. Long-lived roots are exposed first, new certificates are much larger and older software may not read them. List your authorities, test compatibility and migrate in stages.',
  },
  'platform-eng-pqc': {
    technical:
      'Which keys in a software delivery pipeline move first and what checks them. It covers 16 assets in six stages, replacements, two different risks, signature sizes, tool support, rules that admit or reject changes, and six migration phases. Recorded traffic can be decrypted later, while a broken signing key allows forged releases.',
    plain:
      'Whether your software pipeline needs new cryptography. Keys are used when code is written, built, signed and run. Recorded connections may be read later, and a broken signing key could forge software. List the keys, protect the traffic first, move signing when tools are ready, then enforce rules.',
  },
  'pqc-101': {
    technical:
      "What quantum computers break in today's cryptography and what replaces it. It covers Shor's algorithm, recording now to read or forge later, three mathematical families, the standards FIPS 203, 204 and 205 of August 2024, six NSA actions, industry urgency and a timeline. NIST disallows RSA, elliptic curves and Diffie-Hellman after 2035.",
    plain:
      'What changes with post-quantum cryptography and when to act. New methods replace the ones behind secure web connections and signatures, and the first three US standards are published. Records copied today could be read later. Make an inventory, put long-lived secrets and signing keys first, ask suppliers and name an owner.',
  },
  'pqc-algorithms': {
    technical:
      'How ML-KEM and ML-DSA work and which parameter set to pick. It shows key exchange and signing steps, a size table, signature sizes, mathematical families, hash-based signatures and national recommendations. ML-KEM-768 has a 1,184 B public key and 1,088 B ciphertext; an ML-DSA-65 signature is 3,309 B.',
    plain:
      'Which new algorithm does which job. ML-KEM sets up a shared secret key, and ML-DSA signs data to show who signed and whether it changed. Long-lived secrets and national rules affect which sizes to choose. The new signatures are much larger, so test protocols and devices, and ask suppliers for FIPS 203 and 204.',
  },
  'pqc-business-case': {
    technical:
      'Which figures a board can rely on when funding post-quantum work. It shows eight cost drivers, five pricing methods, a return calculation, a breach scenario, the cost of waiting, the memo outline and dates. In a made-up example over three years at a 10% discount rate, payback takes 337 months. A model result is not a forecast.',
    plain:
      'How much to spend on post-quantum work. Put the cost of upgrading beside the losses it may avoid, and state every assumption, because a model result is not a forecast. It may not pay back within a few years. Count your own systems, test the assumptions and release money in stages.',
  },
  'pqc-candidates': {
    technical:
      "Which post-quantum signature schemes are still being tested. It shows NIST's extra rounds, four mathematical families, sizes, attacks on several schemes, a withdrawal and other national tracks. From 40 accepted in 2023, 9 reached the third round in May 2026, and 8 remain after HAWK was withdrawn on 29 Jul 2026.",
    plain:
      'Which signature methods may follow the first standards. Three US standards are published, and eight more schemes are still being tested; none is a standard yet, and no year has been named. Use the published ones now, build systems so algorithms can be replaced, and check what each country asks for.',
  },
  'pqc-governance': {
    technical:
      'Who owns each post-quantum decision and what happens when teams disagree. It shows a sample responsibility matrix, three organizing models, reporting lines, policy layers, algorithm lists, an escalation path, sample indicators and dates. Each activity has one accountable role. An example late-vendor exception scores 71, and a score approves nothing.',
    plain:
      'Who decides how an organization moves to post-quantum cryptography. A signed charter, one accountable owner for each activity, written rules with an exception path, and progress reports to the risk or audit committee. The lesson suggests central policy with delivery in the units for large enterprises. Ask for the source behind every figure.',
  },
  'pqc-grc': {
    technical:
      'Measuring and governing a post-quantum migration. It shows seventeen indicators for the board, security chief and operations, how to sort new rules, dates, risk appetite, an exception register, links to security operations, vendor tiers and audits. In the illustrative template, a compliance buffer under 12 months is amber and under 6 red.',
    plain:
      'How a board would know the migration is on track. A few measures go to the people who can act, many with a limit that triggers an agreed step. The thresholds are an example your organization sets, not a regulation. Ask key suppliers for a list of their cryptography and rehearse crisis messages.',
  },
  'pqc-hw-acceleration': {
    technical:
      'Where post-quantum signing spends its time and whether extra hardware helps. It compares seven processing options, measured rates, a reprogrammable chip switched on and off, software that ignores chip features, hybrid operations and transfer costs. On one board, the chip made SLH-DSA-SHAKE 128s signing 28 times faster; ML-DSA-65 gained only 29%.',
    plain:
      'Whether a special chip makes post-quantum signing fast. It helps only where it matches the work that takes the time. On our test board, 27 September 2026, one hash-based parameter set became 28 times faster. Moving work to another chip can cost more than it saves, so measure first.',
  },
  'pqc-implementation-security': {
    technical:
      'Where a correct post-quantum implementation can still leak its key. It covers timing leaks, checking compiled code, safe handling of bad ciphertexts, masking and shuffling, fault injection, leakage testing and certificates. FIPS 140-3 requires no leakage testing today, so a certificate alone does not prove resistance.',
    plain:
      'Whether a strong algorithm is enough to keep keys safe. The device running it can give clues through timing, power use or deliberate disturbance. Correct answers are only the start, and a certificate may not cover these leaks. Ask for test reports, test high-risk hardware and repeat after changes.',
  },
  'pqc-risk-management': {
    technical:
      'Which assets move to post-quantum protection first, and on what assumptions. It shows the planning year test, recording now to decrypt later, a sample risk register, a likelihood by impact grid, vulnerability categories, treatment choices and dates. With 10 years of secrecy and 5 to migrate, 15 exceeds the 12 years to 2038.',
    plain:
      "Which systems should get new protection first. Nobody knows when a quantum computer could break today's protection, so choose a planning year, note how long data must stay secret, and score each asset for likelihood and impact. Give every entry an owner and review date. A planning year is not a forecast.",
  },
  'pqc-testing-validation': {
    technical:
      'What each test of a post-quantum deployment proves and leaves open. It covers three layers of checks, cases that should fail, client and server pairs, passive and active inventory, performance, leakage tests and coverage reporting. Changing one byte of an ML-KEM-768 ciphertext yields a different secret without an error.',
    plain:
      'Whether your post-quantum setup really works. Test the connections that should succeed and the ones that should fail, because a quiet fallback to the old method looks like success. Check supplier claims against certificates, try your real pairs of products, keep counting live connections, and set go or no-go gates.',
  },
  qkd: {
    technical:
      'What quantum key distribution gives and what a system must add. It compares it with other key exchange, then covers the BB84 method, distance and relays, satellites, hybrid keys, key delivery and agency positions. Commercial fiber reaches up to about 150 km, a compromised relay exposes every key, and there is no built-in authentication.',
    plain:
      'Whether the laws of physics can protect our keys. Quantum key distribution shares secret keys using single particles of light, but it does not prove who is at the other end. It needs dedicated equipment and distance is limited. US, UK, French and German agencies favor post-quantum cryptography first.',
  },
  'quantum-threats': {
    technical:
      "What it would take to break RSA and elliptic curves with a quantum computer. It covers Shor's and Grover's algorithms, estimates of qubits needed, two attacks that wait, a timing sum and dates. For RSA-2048, one 2025 estimate needs 1,399 logical qubits; AES-256 keeps 128 bits against Grover's query bound.",
    plain:
      'Why act now if the machine that breaks encryption does not yet exist. Long-lived secrets recorded today could be read later. In one example, 25 years of secrecy plus 5 to migrate, counted back from 2035, should have started in 2005. Find your keys and move long-lived data first.',
  },
  'research-quantum-impact': {
    technical:
      "What research data, signatures and projects must survive. It shows retention periods beside expert estimates, genomic archive encryption, long-term signatures, research network links, algorithm status, other disciplines and an action plan. An EU trial master file is kept at least 25 years after the trial, longer than the 15 years of many experts' estimates.",
    plain:
      'What quantum computing changes for researchers. Some research must stay secret or provable for decades, so recorded data may be read later and signatures may stop proving authorship. Sort data by how long it must stay secret, protect the longest-lived first, upgrade links at both ends and write it into plans.',
  },
  sbom: {
    technical:
      "What a software bill of materials holds and where it stops. It shows a sample with 81 components, two formats, the 2021 baseline fields, CISA's 2026 additions, exploitability statements, who requires one and the link to a cryptography inventory. An SBOM alone is not a cryptography inventory, and it can miss dependencies.",
    plain:
      "Whether you know what software you ship. A software bill of materials is a computer-readable list of a product's parts, and it can miss some. It is one useful input to a list of your cryptography. EU law applies mainly from 11 December 2027. Ask vendors for these lists and make one each release.",
  },
  'secrets-management-pqc': {
    technical:
      'Which steps in a secrets vault use public keys and which do not. It covers layered encryption, recorded traffic, how long secrets live, operation sizes, an ML-KEM example, provider support checked late 2026 and software cluster pipelines. An AES wrapping key can be kept; RSA-OAEP or ECDH-ES wrapping should be replaced.',
    plain:
      'Whether the passwords and keys in your vault are at risk. Traffic recorded today could be read later, and used if a long-lived secret still works. A login that expires in hours cannot be reused years later. Shorten lifetimes first, then change public-key steps as products allow and check backups.',
  },
  'secure-boot-pqc': {
    technical:
      'Which parts of the device startup chain can move to post-quantum signatures today. It covers firmware keys, a signing exercise, sizes, security chips, vendor statements, attestation and a timeline. An ML-DSA-65 signature is 3,309 B against 256 B for RSA-2048, and earlier security chip versions lack the new algorithms.',
    plain:
      "Whether devices can still trust their built-in software. At startup each part checks the next one's signature, and that signature has to change to one that resists quantum computers. Devices stay in service for years, so require a post-quantum firmware plan in every tender and protect signing keys in secure hardware.",
  },
  'skills-team-structure': {
    technical:
      "Who is needed for a post-quantum program and where they come from. It shows seven core roles, sizing from a cryptography inventory, team size by estate, a skills matrix, build, borrow or buy choices, four training levels and platform champions. The framework's first two years use one full-time person per 500 inventory records.",
    plain:
      'Who will do the work of a post-quantum migration, and how many people. Build a small core, train your own staff, appoint a champion on each platform and add outside help for scarce skills. Put a name against every skill area. Team size follows your systems, not your headcount.',
  },
  'slh-dsa': {
    technical:
      'SLH-DSA, a signature standard that rests only on hash functions and keeps no count of used keys. It shows the signing steps, layered trees, sizes, small against fast sets, pre-hashing, hedged signing and other signature types. Signatures run from 7,856 B to 49,856 B across the sets in FIPS 205.',
    plain:
      'A signature method that does not rest on the same mathematics as most new ones. It gives much larger signatures, about 8 to 50 kilobytes, for security based only on hash functions. It suits rare, important signing such as root certificates and firmware. US national security systems may not use it.',
  },
  'soc-implementation-pqc': {
    technical:
      'What a security operations team must see, and what it cannot. It covers a list of expected cryptography, fallback to older methods, five detection uses, threat intelligence, four response plans, five rehearsals, time limits and a roadmap. Silent recording of traffic leaves nothing to detect; migrating the key exchange is the control.',
    plain:
      'Whether you would notice if new protection slipped back. The security team keeps a list of what each system should use, compares it with live traffic and alerts on mismatches. Updates, restored backups or attackers can bring old methods back. Silent recording cannot be detected, so migrate and rehearse early.',
  },
  'software-supply-chain-pqc': {
    technical:
      'What different documents say about post-quantum signing across the software supply chain. It covers eight links, a status map, signature formats, two update security frameworks, build assurance levels and devices. Some code signing and firmware documents have no post-quantum term. RFC 9019 recommends post-quantum signatures for boot code that cannot change.',
    plain:
      "Whether software updates will stay trustworthy. A digital signature lets a device check who sent an update and that nobody changed it, and a large quantum computer may break some used today. Check suppliers' build records, require more than one key to sign, and plan to carry two signatures.",
  },
  'ssh-pqc': {
    technical:
      "Which SSH methods, keys and versions provide post-quantum protection. It covers key exchange against signing keys, the hybrid exchange, message sizes, a draft national security profile, how to find old connections, other products and OpenSSH's history. OpenSSH 10.0, April 2025, made mlkem768x25519-sha256 the default.",
    plain:
      'Whether the logins that run your servers are ready. Key exchange protects recorded sessions, and signing keys prove who connects; they are two separate upgrades. OpenSSH 10.0 or later already uses a post-quantum exchange by default, though an old setting can keep it off. List every server and client, then update both ends.',
  },
  'standards-bodies': {
    technical:
      'Who writes a cryptography standard, who tests products and what makes it binding. It traces the chain for US national security systems, validation steps, bodies by region, document types, four questions, European recognition and dates. NIST writes FIPS 203, testing programs validate the code and module, and NSA requires ML-KEM-1024.',
    plain:
      'Who writes the security rules and who makes you follow them. One body writes a standard, another tests a product, and a law or contract requires it. Using an approved algorithm does not make a product certified. Ask for the certificate number and version, and plan time for testing.',
  },
  'stateful-signatures': {
    technical:
      'Making sure a one-time signing key is used only once with LMS and XMSS. It compares the two families, tree heights, what reuse reveals, size settings, guarding the counter, other signature types and national security dates. Two signatures from one key can let an attacker forge messages, so replace that key.',
    plain:
      'Whether we can promise that a signing key is never used twice. These standardized signatures suit firmware and software where signing is tightly controlled. Restoring a backup or cloning a machine can bring used keys back. Keep the count inside validated hardware, and plan for the day a module fails.',
  },
  'talking-about-pqc': {
    technical:
      'What can truthfully be said about quantum risk, whom each date binds and what proves a claim. It explains hybrid keys, US dates, the stages from tested to validated, certificate scope, wording to avoid and how to answer customers. A validation covers only the listed versions and configurations, and “in process” is not finished.',
    plain:
      'What to say about quantum safety without overstating it, for sales, marketing, procurement and press. The risk is real, replacement standards were published in August 2024, and applying them takes years. Say what is protected today, what is planned and the evidence. Nobody knows when a code-breaking quantum computer will arrive.',
  },
  'telecom-pqc': {
    technical:
      'Which telecom links need a new key exchange first. It covers direct TLS and PRINS roaming, other partner links, the tunnel from radio sites to the security gateway, GSMA test figures, systems inside the operator, vendor and deployed CBOMs, and the standards that a 3GPP study lists for later work. GSMA puts quantum-safe key exchange on N32 first.',
    plain:
      'Whether a telecom operator can become quantum-safe on its own. It cannot, because roaming partners, suppliers and standards bodies have to move as well. Traffic recorded today could be decrypted later. Make an inventory, set your own priorities, agree on shared plans, and test on your own network. Some old equipment may need a quantum-safe tunnel.',
  },
  'tls-basics': {
    technical:
      'What changes in the TLS 1.3 handshake for post-quantum key exchange. It shows the message flow, hybrid key share sizes, key derivation, sample handshake sizes, forced fallback, retries, early data and testing. In captured samples, post-quantum certificates account for most of the growth. A client that retries without post-quantum can be downgraded.',
    plain:
      "Whether what we send over the web today is safe from future computers. A hybrid handshake uses today's method and a post-quantum one together. Major browsers and Cloudflare already support it. Larger opening messages can fail in some equipment, so check live connections, test fallbacks and then upgrade internal systems.",
  },
  'trust-services-pqc': {
    technical:
      "How a signature stays provable after its algorithm fails. It covers five stages of proof, long-term signature levels, trusted time-stamps, archive renewal, recommended hybrid pairs, evolving European algorithm lists and qualified providers. In ETSI's hybrid pairs both signatures must pass. Archive time-stamps must be renewed while still trusted.",
    plain:
      'Whether a signature can still be proven in thirty years. A trusted time, saved certificates and later renewal keep the evidence usable, and records already stored need their protection renewed in time. Europe and the US differ on combining methods. List long-lived records and name who renews the archive.',
  },
  'vendor-risk': {
    technical:
      'Checking how ready each supplier is for post-quantum cryptography, and on what proof. It shows a blocking dependency, a six-part scorecard, validation claims, a cryptography inventory entry, contract clauses, a workshop and dates. Algorithm support weighs 25% and FIPS 140-3 weighs 20%, teaching choices rather than an industry standard.',
    plain:
      'Whether your suppliers will be ready in time. Much of your encryption sits in products others build, so your weakest critical supplier can set the timeline. Check what a “FIPS” claim really means, ask for an inventory of the cryptography, write dates into contracts and review progress every quarter.',
  },
  'verification-closure': {
    technical:
      'How to show that nothing relies on the old algorithms alone before closing a migration. It covers four retirement steps, proof from live server behavior, coverage sampling, a leftover trust entry, handing over duties, certificate types and dates. In one example, 15% sampling in 6 waves means 644 checks.',
    plain:
      'How to know the old cryptography is really gone. Stop new use, remove what depends on it, check what live systems actually do, then record it and hand over. A closed ticket is not proof, and a system may still accept the old method. Some duties need permanent owners, and leftover risk needs one too.',
  },
  'vpn-pqc': {
    technical:
      'Where the post-quantum key goes in IPsec and WireGuard tunnels, and whether it fits. It covers the two layers, the hybrid IKEv2 exchanges, message sizes, shared keys, downgrades, the Rosenpass add-on, vendor support and national security dates. Key agreement and identity need post-quantum algorithms; ESP can keep strong ciphers such as AES-GCM.',
    plain:
      "Whether traffic through your VPN can be recorded now and read later. Agreeing keys and proving identity have to change, while the cipher on your data stays. The handshake grows about 2.7 times in the lesson's model, so test network paths. Ask each vendor which version supports it, and test both ends.",
  },
  'web-crypto-pqc': {
    technical:
      "Seven panels: three layers, the browser standard's status, support by runtime, native code first with a fallback, proving the fallback, the draft's new functions and sizes against a cookie limit. An ML-DSA-65 signature is 4,412 characters as base64url text, more than the 4,096 B cookie limit.",
    plain:
      "Whether a web app can use post-quantum protection today. Browsers are already moving the secure connection, but the tools for an app's own cryptography are still a draft, and support differs. An ML-DSA-65 signature is too long for a cookie. List your cryptography, test backup code and follow the draft.",
  },
  'web-gateway-pqc': {
    technical:
      'What grows at a web gateway with post-quantum cryptography. It covers measured connection setup sizes, termination patterns, settings on both links, inspection devices, compression, certificate rollout and product support. In sample captures, hybrid key exchange adds 2,266 B; post-quantum certificates add far more, and compression saves little.',
    plain:
      'Whether your web gateway is ready. One gateway upgrade can protect the visitor connection to many services without changing their code. The link from the gateway to your own servers is a separate job. Test inspection devices first, turn on the hybrid method, measure traffic and automate certificate renewal.',
  },
}
