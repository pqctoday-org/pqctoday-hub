// SPDX-License-Identifier: AGPL-3.0-only
import type { StepExercise } from './stepExercises'

export const TOOL_TRANSFER_EXERCISES: Partial<Record<string, StepExercise>> = {
  'playground/slh-dsa': {
    prompt:
      'A sample firmware signature was made with Pure SLH-DSA under the context update-v1. The release verifier requires update-v2. Which verification result should the release engineer expect?',
    options: [
      'The signature fails under update-v2. Verify which context the release policy requires.',
      'The signature works because its public key and file bytes are unchanged.',
      'The signature works if the verifier tries a different pre-hash first.',
    ],
    answer: 0,
    why: 'The context participates in signature verification. Keep the signature mode and the application context tied to the intended policy.',
    source: { label: 'NIST FIPS 205', href: 'https://csrc.nist.gov/pubs/fips/205/final' },
  },
  'playground/lms-hss': {
    prompt:
      'A sample LMS key has one unused leaf. The token gets two signing requests at the same time. What evidence would allow the maintainer to accept the test?',
    options: [
      'Both requests returned a signature with the same leaf because the messages are different.',
      'One request consumed the last leaf and the other was refused without reusing it.',
      'Both requests signed after resetting the same key to its earlier counter.',
    ],
    answer: 1,
    why: 'The signer must reserve and persist unused state safely. An exhausted key cannot sign again.',
    source: {
      label: 'RFC 8554 signer state',
      href: 'https://www.rfc-editor.org/rfc/rfc8554.html#section-9.2',
    },
  },
  'playground/hybrid-encrypt': {
    prompt:
      'The recipient can derive the classical contribution to a hybrid envelope, but its recovered post-quantum contribution is different. The envelope uses both in the key derivation. What should happen?',
    options: [
      'The plaintext should open using the classical contribution alone.',
      'The envelope should silently retry without the post-quantum contribution.',
      'The authenticated open should fail under the different derived key.',
    ],
    answer: 2,
    why: 'The recipient needs the same derived key as the sender. Verify the authentication tag before releasing plaintext.',
  },
  'playground/envelope-encrypt': {
    prompt:
      'A team changes the wrapping key while the data-encryption key and encrypted object stay the same. Which operation should the reviewer look for?',
    options: [
      'Re-wrap the existing data key and verify that the retained ciphertext opens with the new wrapper.',
      'Run no recovery test because the active database can already write using the new wrapping key.',
      'Change the confidentiality label on the old encrypted object and discard its key metadata.',
    ],
    answer: 0,
    why: 'Re-wrapping changes how the data key is protected. A recovery test shows whether the existing object remains usable through the new wrapper.',
  },
  'playground/hybrid-sigs': {
    prompt:
      'A verifier expects a hybrid signature under a both-components policy. It verifies the classical signature but the post-quantum signature fails. What should the application report?',
    options: [
      'The hybrid signature passed because the classical component was valid.',
      'The hybrid signature failed under the selected policy.',
      'The result is the same as an explicit classical-only policy.',
    ],
    answer: 1,
    why: 'The policy requires both results on the intended data. A separate classical-only policy would be a different acceptance rule.',
  },
  'playground/cacp-kmip': {
    prompt:
      'A KMIP client can locate the identifier of a sample signing key. The service refuses to sign for that client identity. What access has been demonstrated?',
    options: [
      'Successful signing because Locate returned the identifier.',
      'Permission to export the key because its identifier is visible.',
      'Object visibility with signing still refused for this client.',
    ],
    answer: 2,
    why: 'Authorization depends on the operation and identity. Test Sign explicitly and record its result separately from object discovery.',
  },
  'playground/pqc-ssh-sim': {
    prompt:
      'The peer negotiates the expected hybrid SSH exchange. Its host key does not match the trusted key record. Which rollout decision follows?',
    options: [
      'Block acceptance until the server identity is verified separately.',
      'Accept the server because a hybrid exchange succeeded.',
      'Update the trusted key from this unverified session.',
    ],
    answer: 0,
    why: 'The negotiated group describes how the session key was established. Host authentication uses a separate trusted key check.',
  },
  'playground/qrng-demo': {
    prompt:
      'Two sample random-number files look similarly balanced. Only one source has reproducible characterization and a health-test record. Which evidence supports a source-quality decision?',
    options: [
      'The file with the most equal number of zeros and ones.',
      'The source characterization, collection method and health-test evidence.',
      'The file with the longest hexadecimal line.',
    ],
    answer: 1,
    why: 'Appearance alone cannot establish unpredictability. Examine the source assumptions and its behavior under the conditions in which it operates.',
  },
  'playground/pki-workshop': {
    prompt:
      'A CSR verifies against its own public key and requests gateway.example.test. What should the issuer do before approving that name?',
    options: [
      'Approve the name immediately because the CSR self-signature verified.',
      'Treat the CSR signature as an existing trusted certificate path.',
      'Check the requester’s authorization for the name under the issuer’s policy.',
    ],
    answer: 2,
    why: 'CSR signature verification checks possession of the corresponding private key. Issuance authorization and later relying-party certificate validation are distinct.',
    source: {
      label: 'RFC 2986 certificate request',
      href: 'https://www.rfc-editor.org/rfc/rfc2986.html',
    },
  },
  'playground/bitcoin-flow': {
    prompt:
      'In a fictional wallet demo, a local post-quantum signature verifies over a proposed transaction. What evidence would establish that a particular Bitcoin network configuration accepts that spending condition?',
    options: [
      'Validation of the actual spending condition under that network’s consensus rules.',
      'The wallet’s successful standalone signature verification.',
      'A longer public key than the original one.',
    ],
    answer: 0,
    why: 'A standalone signature is evidence about those bytes and that key. Network acceptance depends on its transaction validation rules.',
  },
  'playground/solana-flow': {
    prompt:
      'A sample transaction has a valid signature. The receiving program still rejects the request under its account rules. What should the integration report?',
    options: [
      'Program execution must succeed whenever the signature verifies.',
      'The signature verified and the program’s separate authorization or execution check failed.',
      'The program result proves that the signature was altered.',
    ],
    answer: 1,
    why: 'Signing authenticates the request. The receiving program can still reject it based on accounts, state and the requested operation.',
  },
  'playground/hd-wallet': {
    prompt:
      'Two recovery tools import the same fictional wallet seed but show different first receiving addresses. Which setting should the migration owner compare first?',
    options: [
      'The rendered color of each receiving address.',
      'The size of the notes attached to each account.',
      'The derivation scheme, account path and address index used by each wallet.',
    ],
    answer: 2,
    why: 'The derived key depends on the derivation path as well as the seed. Keep recovery instructions tied to the actual scheme and path.',
  },
  'playground/openssl-studio': {
    prompt:
      'OpenSSL lists ML-DSA-65 in the sample provider. The deployed application uses a different provider configuration. How would an engineer demonstrate that the deployed path works?',
    options: [
      'Run key generation, signing, valid verification and an altered-message rejection using the application’s actual build and provider.',
      'Use the sample provider’s algorithm list as proof for the deployed build.',
      'Run a SHA-256 digest to establish that the deployed build can sign with ML-DSA.',
    ],
    answer: 0,
    why: 'An algorithm list gives evidence of capability in that context. The observed operations and rejection check establish which path actually worked.',
  },
  'playground/tpm-playground': {
    prompt:
      'A TPM 2.0 emulator creates an ML-DSA key under the Owner hierarchy with fixedTPM and fixedParent cleared. What does that establish about hardware binding?',
    options: [
      'The key is hardware-bound because it sits under the Owner hierarchy.',
      'The key is duplicable because hardware binding requires fixedTPM and fixedParent attributes plus policy.',
      'The key cannot be duplicated because TPM hierarchies enforce CKA_EXTRACTABLE=FALSE.',
    ],
    answer: 1,
    why: 'Hierarchy membership alone does not prevent duplication. Hardware binding in TPM 2.0 depends on object attributes such as fixedTPM, fixedParent, and authorization policy.',
  },
  'playground/cloud-kms-key-exchange': {
    prompt:
      'An on-premises HSM wraps a customer key for cloud BYOK import, and the cloud KMS reports the import succeeded. How should the operator verify the imported key matches without exporting it?',
    options: [
      'Export the imported private key from cloud KMS and compare raw bytes.',
      'Compare a signature or key check value (KCV) produced by the cloud KMS key against the source HSM key.',
      'Assume the import matched because the wrapping ciphertext length was valid.',
    ],
    answer: 1,
    why: 'Production KMS and HSM boundaries keep private material non-exportable. Comparing a signature or KCV verifies key identity without exposing raw key bytes.',
  },
  'playground/token-migration': {
    prompt:
      'An API service migrates JWT signing from RS256 to ML-DSA-65 (RFC 9964) and passes unit tests, but requests fail behind the staging ingress proxy. What should the engineer inspect first?',
    options: [
      'Reverse-proxy and WAF HTTP header-buffer limits for ~4.6 KiB Authorization Bearer tokens.',
      'Whether SHA-256 hashing is enabled on the database server.',
      'Whether the client browser supports RSA-2048 certificates.',
    ],
    answer: 0,
    why: 'ML-DSA-65 signatures are 3,309 B raw and push Base64URL-encoded JWT headers past 4 KiB, which can trigger default WAF or proxy header limits.',
  },
  'playground/kdf-derivation': {
    prompt:
      'Two separate microservices derive symmetric keys from the same master secret using SP 800-108 Counter KDF with identical Label and Context fields. What risk does this create?',
    options: [
      'No risk because Counter KDF adds random salt on every call.',
      'Both services derive the exact same subkey, collapsing domain separation between them.',
      'The HSM refuses to run CKM_SP800_108_COUNTER_KDF twice on one master key.',
    ],
    answer: 1,
    why: 'SP 800-108 Counter KDF is deterministic. Distinct Label and Context values are required so independent services never derive colliding keys from one master secret.',
  },
  'playground/tee-channel': {
    prompt:
      'An enclave attestation quote verifies against the silicon vendor root, but the quote reportData does not bind the ML-KEM session public key. What attack remains possible?',
    options: [
      'A relay or man-in-the-middle can pair a genuine quote with its own unattested key-exchange session.',
      'No attack is possible once the vendor signature on the quote passes.',
      'The ML-KEM ciphertext becomes readable without the private key.',
    ],
    answer: 0,
    why: 'Quote verification proves an enclave ran approved code, not that it owns the current session. Cryptographic channel binding links the attested enclave to the active key exchange.',
  },
  'playground/mls-group-messaging': {
    prompt:
      'A member of an MLS group leaves and the group advances to a new epoch, but a delivery service replays a Commit from the previous epoch. What should clients enforce?',
    options: [
      'Accept the replayed Commit because it carries a valid signature from an earlier member.',
      'Reject the out-of-epoch Commit and verify epoch authenticity and TreeKEM parent hashes.',
      'Reset the group to epoch 0 without notifying members.',
    ],
    answer: 1,
    why: 'Post-compromise and forward security in MLS depend on strict epoch progression and tree integrity checks. Clients must reject stale or reordered Commits.',
  },
  'playground/hybrid-certs': {
    prompt:
      'A CA issues an RFC 10073 Composite ML-DSA certificate and later reuses the same classical ECDSA key pair in a separate standalone certificate. Why does RFC 10073 forbid this?',
    options: [
      'Cross-protocol or standalone key reuse can undermine composite non-separability and domain-separation guarantees.',
      'ECDSA keys cannot be stored alongside ML-DSA keys in the same CA database.',
      'Reusing the classical key doubles the DER size of the composite certificate.',
    ],
    answer: 0,
    why: 'RFC 10073 §9.4 mandates fresh component keys used exclusively inside the composite credential so signatures from one context cannot be stripped or replayed in another.',
  },
  'playground/api-security-jwt': {
    prompt:
      'A token verifier accepts both RS256 and ML-DSA-65, and derives the verification algorithm solely from the incoming JWT header alg field without an allowlist. What defect does this expose?',
    options: [
      'Algorithm-confusion or downgrade attacks (such as alg:none or unexpected key-type misuse).',
      'Faster verification because the header names the algorithm directly.',
      'Automatic rollover to new JWKS key identifiers.',
    ],
    answer: 0,
    why: 'Verifiers must pin allowed algorithms and bind each JWKS key to its intended algorithm rather than trusting an attacker-controlled JWT header.',
  },
  'playground/email-signing': {
    prompt:
      'An organization deploys S/MIME 4.0 with ML-KEM-768 AuthEnvelopedData (RFC 9629/9936) for employee mail, and a laptop is lost before keys are backed up. What operational control prevents permanent mail loss?',
    options: [
      'Re-signing the encrypted message with ML-DSA-65.',
      'Enterprise KMS/HSM key escrow and recovery policies for employee ML-KEM decapsulation keys.',
      'Switching the sender from AuthEnvelopedData to SignedData.',
    ],
    answer: 1,
    why: 'Decryption of archived encrypted mail requires the recipient decapsulation key. Signing keys should not be escrowed, whereas enterprise encryption keys need controlled recovery.',
  },
  'playground/firmware-signing': {
    prompt:
      'A Boot ROM verifies an ML-DSA-87 firmware signature, but the device has no monotonic security version number (SVN) check. What threat remains open?',
    options: [
      'An attacker can flash an older, legitimately signed firmware image that contains a known vulnerability.',
      'The ML-DSA-87 signature will fail on every second reboot.',
      'The Boot ROM cannot hash the firmware image with SHA-256.',
    ],
    answer: 0,
    why: 'Signature verification proves authenticity, not freshness. Hardware anti-rollback SVN counters are required to block downgrade to older signed builds.',
  },
  'playground/suci-flow': {
    prompt:
      'A 5G operator evaluates a post-quantum SUCI protection scheme whose output is 1,200 octets. What must the operator verify in the access network and core before rollout?',
    options: [
      'That the USIM, RAN NAS registration payload budget, and Home Network SIDF all support the larger scheme output within TS 33.501 Annex C.1 limits.',
      'That the subscriber IMSI is transmitted in plaintext alongside the SUCI.',
      'That 3GPP Rel-19 already mandates one fixed ML-KEM SUCI profile.',
    ],
    answer: 0,
    why: 'TS 33.501 Annex C.1 permits operator-defined schemes up to 3,000 octets, but USIM JavaCard constraints, NAS framing, and SIDF HSM custody must all be verified end to end.',
  },
  'playground/drbg-demo': {
    prompt:
      'A production module passes all 16 NIST SP 800-90A HMAC_DRBG known-answer vectors in a browser test, and a reviewer asks if that validates the deployed HSM. What is the accurate answer?',
    options: [
      'Yes, passing 16 vectors proves FIPS 140-3 validation.',
      'No; browser vectors check algorithm logic on sample inputs, whereas production requires a CAVP/FIPS 140-3 validated module with proper seeding and zeroization.',
      'Only if the module runs CTR_DRBG instead of HMAC_DRBG.',
    ],
    answer: 1,
    why: 'Known-answer checks catch functional bugs in a given implementation, but they do not test physical seeding, reseed enforcement, or validated module boundaries.',
  },
  'playground/source-combining': {
    prompt:
      'Two entropy sources are XOR-combined, and one source fails stuck-at-zero while the second remains healthy and independent. Under what condition does the combined stream still hold entropy?',
    options: [
      'Only when the two sources are genuinely independent and the healthy source is validated and uncompromised.',
      'Always, even if both sources share a failed clock and output identical bytes.',
      'Never, because XOR always zeroes out entropy when one input is constant.',
    ],
    answer: 0,
    why: 'Combining preserves unpredictability if at least one independent source remains unpredictable, but shared failure domains or adversary-controlled inputs break that assumption.',
  },
  'playground/merkle-proof': {
    prompt:
      'A custom Merkle tree implementation hashes leaf and internal nodes with the same bare SHA-256(a || b) prefix. What security flaw does RFC 9162 domain separation prevent?',
    options: [
      'Second-preimage tree-splicing attacks where an internal node hash is presented as a valid leaf.',
      'Excessive memory usage when building trees with more than 16 leaves.',
      'Signature malleability in ML-DSA tree-head checkpoints.',
    ],
    answer: 0,
    why: 'RFC 6962 and RFC 9162 prepend 0x00 to leaf hashes and 0x01 to internal node hashes so an attacker cannot substitute an internal node for a leaf in an inclusion proof.',
  },
  'playground/digital-id': {
    prompt:
      'A wallet issuer plans to move mobile driving license (mDL) MSO signatures to ML-DSA-44 over NFC. What physical-layer constraint must be tested on real readers before launch?',
    options: [
      'NFC/BLE APDU fragmentation and session latency against target tap-to-verify transaction times.',
      'Whether the issuer can embed RSA-2048 inside the NFC antenna.',
      'Whether browser WebCrypto passes local unit tests.',
    ],
    answer: 0,
    why: 'Post-quantum signatures add kilobytes to credential payloads. Real-device NFC/BLE APDU fragmentation and Secure Element signing latency determine whether tap times stay usable.',
  },
  'playground/pki-enrollment': {
    prompt:
      'During a CMPv3 ML-KEM certificate enrollment using encrCert proof-of-possession (RFC 9810), the client returns a certConf with a mismatched certificate hash. What must the CA do?',
    options: [
      'Reject confirmation and revoke or withhold activation of the issued ML-KEM certificate.',
      'Activate the certificate because the CSR public key parsed cleanly.',
      'Retry enrollment over plain HTTP without mutual authentication.',
    ],
    answer: 0,
    why: 'ML-KEM keys cannot sign a CSR directly. Indirect proof-of-possession relies on decrypting the encrypted certificate and returning the matching certConf hash.',
  },
  'playground/tls-simulator': {
    prompt:
      'A staging TLS 1.3 server enables X25519MLKEM768 and passes local loopback handshakes, yet 2% of external users time out during ClientHello. What is the most likely cause to investigate?',
    options: [
      'Legacy middleboxes or firewalls dropping multi-packet TCP ClientHello messages larger than one 1,500-byte MTU.',
      'Clients rejecting AES-256-GCM symmetric encryption.',
      'ML-KEM-768 failing to derive a 32-byte shared secret on external networks.',
    ],
    answer: 0,
    why: 'Adding an ML-KEM-768 key share (1,184 B) pushes TLS 1.3 ClientHello across two TCP segments, which buggy middleboxes or DPI appliances can drop.',
  },
  'playground/vpn-sim': {
    prompt:
      'An IKEv2 gateway enables RFC 9370 ML-KEM-768 in IKE_INTERMEDIATE, and tunnels fail across a carrier link that drops IPv4 UDP fragments. Which protocol controls resolve this?',
    options: [
      'RFC 7383 IKEv2 message fragmentation and RFC 9329 TCP encapsulation fallback.',
      'Switching ESP from AES-256-GCM to DES.',
      'Disabling IKE_INTERMEDIATE and placing ML-KEM inside IKE_SA_INIT.',
    ],
    answer: 0,
    why: 'IKEv2-level fragmentation (RFC 7383) avoids IP-layer fragmentation drops, and TCP encapsulation (RFC 9329) provides a fallback when UDP paths block fragmented handshakes.',
  },
  'playground/rng-demo': {
    prompt:
      'A custom token generator passes visual chi-square and byte-distribution checks on a 4 KiB sample, but uses a timestamp-seeded LCG. Why is it unsafe for cryptographic keys?',
    options: [
      'Visual distribution checks cannot detect predictable internal state; an attacker who observes outputs or approximate time can recover the seed and predict future keys.',
      'LCG outputs always have a mean byte value below 64.',
      'Web Crypto rejects any key generated from a 32-bit integer.',
    ],
    answer: 0,
    why: 'Statistical balance is necessary but never sufficient for cryptographic randomness. Predictable generators pass basic distribution tests while remaining trivially breakable.',
  },
  'playground/entropy-test': {
    prompt:
      'An engineering team runs browser RCT and APT checks on 2,048 B from a hardware noise source and sees PASS. What still remains before claiming NIST SP 800-90B validation?',
    options: [
      'A formal ESV assessment by an accredited lab over at least 1,000,000 raw samples, restart tests, min-entropy estimators, and documentation of how the noise source works.',
      'Re-running the same 2,048-byte browser check three more times.',
      'Replacing SHA-256 with SHA-512 in the browser display.',
    ],
    answer: 0,
    why: 'SP 800-90B health tests catch catastrophic runtime failures, not full entropy characterization. Formal ESV requires large raw datasets, restart tests, and lab review.',
  },
  'playground/hsm-capacity': {
    prompt:
      'An organization splits ten general-purpose HSMs across three sites (4/3/3) and also operates a separate payment HSM fleet. Why must payment workloads be sized separately?',
    options: [
      'Payment HSMs carry distinct firmware, compliance boundaries (PCI), and key-block constraints and cannot share capacity with general-purpose partitions.',
      'General-purpose HSMs cannot perform AES-256 encryption.',
      'Splitting ten devices across three sites always requires twelve devices.',
    ],
    answer: 0,
    why: 'Payment and general-purpose HSMs are operationally and regulatorily separate fleets; pooling their TPS hides real bottlenecks and violates PCI separation boundaries.',
  },
  'playground/cert-capacity': {
    prompt:
      'A capacity estimate shows an ML-DSA-65 certificate chain adds ~10 KiB to each full TLS handshake. Which production optimization reduces transmitted certificate bytes without weakening algorithms?',
    options: [
      'Enable RFC 8879 TLS certificate compression (Brotli/Zstd), flatten unnecessary intermediate CAs, and measure session-resumption rates.',
      'Switch back to RSA-1024 leaf certificates.',
      'Remove the server CertificateVerify signature from TLS 1.3.',
    ],
    answer: 0,
    why: 'Certificate compression, shallower CA hierarchies, and high TLS session-resumption ratios reduce average handshake bandwidth while preserving full PQC authentication.',
  },
  'business/board-pitch': {
    prompt:
      'The board has time to approve one limited experimental rollout. Which proposal gives it a decision that can be checked afterward?',
    options: [
      'Approve general readiness work and report progress later.',
      'Approve a named two-gateway pilot with a spending limit, accountable sponsor and a decision date based on peer evidence.',
      'Ask the board to select certificate algorithms for all production systems.',
    ],
    answer: 1,
    why: 'A bounded decision states what the pilot authorizes and who owns it. An evidence gate supports the next decision.',
  },
  'business/breach-simulator': {
    prompt:
      'A fictional archive must stay secret for eight years, and its exchange takes three years to replace. The assumed threat horizon changes from twelve years to ten. What changes in the planning comparison?',
    options: [
      'The migration time automatically shrinks by two years.',
      'The projected exposure stays unchanged because the data lifetime is eight years.',
      'The eleven-year confidentiality and migration window is now beyond the ten-year horizon.',
    ],
    answer: 2,
    why: 'Hold confidentiality lifetime and migration time fixed, then compare their sum with the revised horizon. This is a planning assumption to revisit.',
  },
  'business/crqc-scenario': {
    prompt:
      'The team moves its assumed CRQC arrival two years earlier. It also has a published customer delivery date. Which value should change when the scenario is rerun?',
    options: [
      'The modeled exposure window. Keep the published commitment tied to its own source.',
      'The published delivery date moves automatically with the scenario.',
      'Both values remain unchanged if the asset count stays fixed.',
    ],
    answer: 0,
    why: 'The arrival year is a planning input. A dated obligation or commitment changes only through its own governing record.',
  },
  'business/risk-register': {
    prompt:
      'A team assigns an owner and review date to a risk. Likelihood and impact inputs stay the same. What should the status review record?',
    options: [
      'The risk score falls because the new owner has accepted accountability.',
      'The escalation path improves while the stated risk score stays the same.',
      'The exposure disappears until the review date.',
    ],
    answer: 1,
    why: 'Ownership changes responsibility for the response. A change to the exposure assessment requires evidence affecting likelihood, impact or the modeled controls.',
  },
  'business/risk-treatment-plan': {
    prompt:
      'A team chooses Mitigate and schedules a new TLS rollout. No compatibility tests or deployment evidence exist yet. How should the coordinator describe residual risk?',
    options: [
      'The planned treatment sets residual risk to zero.',
      'The treatment choice proves the control is implemented.',
      'Record the planned treatment and leave the reduction pending until test and rollout evidence exist.',
    ],
    answer: 2,
    why: 'A treatment is the intended response. Use implementation and verification evidence before crediting a reduction in exposure.',
  },
  'business/compliance-checklist': {
    prompt:
      'A sample framework appears in an organization’s checklist. There is no evidence covering the affected service or jurisdiction. What action can the reviewer take?',
    options: [
      'Record the applicability question and request scoped evidence before marking the item complete.',
      'Mark the obligation satisfied because the framework is visible.',
      'Erase the item because the proof has not been attached yet.',
    ],
    answer: 0,
    why: 'The checklist organizes review. Confirm the framework and obligation apply to the service, then assess the referenced evidence.',
  },
  'business/compliance-timeline': {
    prompt:
      'The fictional program schedules a migration milestone before the chosen reference year. The delivery owner has provided no completion record. How should the date comparison be reported?',
    options: [
      'Delivery is complete and the obligation is satisfied.',
      'The milestone is planned before the reference year, with delivery evidence still required.',
      'The reference year should be removed until the work is completed.',
    ],
    answer: 1,
    why: 'A date comparison shows planned timing. Confirm the source and applicability of the reference and capture actual delivery separately.',
  },
  'business/policy-generator': {
    prompt:
      'An approved policy names hybrid key exchange. A pilot configuration still permits a classical-only peer to connect. What goes in the evidence record?',
    options: [
      'The approved policy proves all peers enforced the requirement.',
      'The classical peer succeeded, so the hybrid requirement is unnecessary.',
      'The policy exists and the pilot did not enforce it on the tested path.',
    ],
    answer: 2,
    why: 'Separate the approved policy language from enforcement. The pilot’s observed behavior gives the owner a specific gap to correct and retest.',
  },
  'business/contract-clause': {
    prompt:
      'The supplier demonstrates a PQC algorithm on a different firmware version from the one it will deliver. What evidence requirement belongs in the contract?',
    options: [
      'Evidence for the delivered firmware, selected mode and agreed acceptance tests.',
      'An algorithm name on the invoice with the firmware omitted.',
      'Any successful demonstration from the product family.',
    ],
    answer: 0,
    why: 'Tie acceptance to the deployed configuration. Reusing a demonstration from another version leaves the delivered version unverified.',
  },
  'business/supply-chain-matrix': {
    prompt:
      'A vendor replaces the cryptography library in a build that keeps the same product name. Which evidence should sourcing request before carrying forward its previous assessment?',
    options: [
      'The marketing description from the prior build.',
      'The new build’s dependency inventory, provenance and compatibility evidence for the affected paths.',
      'An unchanged customer purchase order.',
    ],
    answer: 1,
    why: 'The relevant components and behavior can change within one product family. Link the evidence to the new build.',
  },
  'business/crypto-architecture-diagram': {
    prompt:
      'An architecture diagram moves TLS termination from the application to a gateway. What does the architect need to review before claiming the whole connection path uses the same policy?',
    options: [
      'Only whether the new diagram has a gateway icon.',
      'Only the certificate presented to the external client.',
      'Both connections and their independently negotiated key exchange, identity and trust settings.',
    ],
    answer: 2,
    why: 'TLS termination creates distinct connections. Each one has its own cryptographic and trust configuration.',
  },
  'business/crypto-cbom-builder': {
    prompt:
      'A signed inventory correctly lists a sample crypto library. A reviewer also needs proof of which group a gateway negotiated under that build. What should the dossier include?',
    options: [
      'A handshake result tied to the matching build and configuration.',
      'The library name a second time in the BOM.',
      'The BOM signature alone as proof of the group.',
    ],
    answer: 0,
    why: 'The inventory records components, and its signature helps authenticate that record. The observed handshake establishes the group used by the deployed path.',
  },
  'business/skills-team-plan': {
    prompt:
      'A program still has four delivery FTE. An extra half-time coordinator is assigned to the updated plan. What should the staffing comparison show?',
    options: [
      'Delivery rises to 4.5 FTE and the coordination entry stays unchanged.',
      'Delivery stays at four FTE and coordination and the total each increase by 0.5 FTE.',
      'The baseline inventory ratio changes as soon as the coordinator is named.',
    ],
    answer: 1,
    why: 'The model maintains separate delivery and coordination allocations. The inventory ratio still applies to the same estate and phase.',
  },
}
