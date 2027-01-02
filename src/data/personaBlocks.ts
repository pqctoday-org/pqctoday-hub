// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Round 9, wave 2 (2026-09-19) — "For your role" blocks on modules and tools:
 * one paragraph per CLAIMED persona (decision 3 of the round: a tool's
 * `recommendedPersonas`, a business tool's audience, a module's persona
 * paths), saying what to do with the item in that role's terms. Every line is
 * written against the item's real controls — its step titles, field labels
 * and options — not its summary (round 8: five of eight drafts written from
 * summaries described features the tools did not have).
 *
 * Keyed by route. Rendered by shared/PersonaBlock (active persona's line, or
 * every claimed persona's when none is set). personaBlocks.test.ts pins that
 * every route resolves, every persona listed is one the item claims, and an
 * item present here covers all of its claimed personas. Pages keep their
 * "What this means for you" strip (pagePersonaNotes.ts).
 *
 * A paragraph may link inside the app with `[words](/path?query)`; the words are the
 * words of the sentence (see utils/linkedText.ts, rendered by ui/LinkedText).
 */
import type { PersonaId } from '@/data/personaIds'

export type PersonaBlockSet = Partial<Record<PersonaId, string>>

export const PERSONA_BLOCKS: Record<string, PersonaBlockSet> = {
  // ── Playground tools (batch 2a, 2026-09-19) — written from each tool's rendered controls ──
  '/playground/cacp-kmip': {
    developer:
      "Take the Guided Tour's ten steps in the Learn tab, from Provisioning a key through Certificate Services, then switch to Operate and Dev: every operation is a genuine KMIP 3.0 request answered by the Rust engine, and Inspect decodes the response tree.",
    architect:
      "Open the Policy tab, change one line of the Permissive (default) policy's algorithm disposition, and watch Operate switch operations from RSA-3072 to ML-DSA-65: crypto agility as a policy decision rather than a code change, with the Migration Estate tab showing which labels move.",
    researcher:
      'The spec status banner says KMIP 3.0 is an OASIS committee draft (CSD02); step 9, An honest HSM, lets you check that Destroy scrubs, read-only refuses and Locate filters, and Inspect shows the raw protocol version and correlation values.',
  },
  '/playground/hsm-capacity': {
    architect:
      'Explore per-site workload recipes, TLS signing and hybrid key-exchange offload, and independent payment capacity. Compare assumed shared device time at 70% utilisation before N+1 or 2N; these fictional profiles do not establish vendor capability or whole-site failover.',
    ops: 'Enter per-site transaction rates and total inventory. Check each site allocation, including uneven splits, and keep utilisation headroom separate from local spares. Export the assumptions, then validate real workloads and failure scenarios on the target system before making an operational sizing decision.',
    executive:
      'Explore which workload and resilience assumptions drive an illustrative device count. Fictional profiles A and B are sensitivity examples, not a procurement forecast, vendor comparison or hardware-replacement ratio.',
    grc: 'Export the model version, operation recipes, rate assumptions and site allocations as an assumption record. Separate payment scope and unsupported capabilities remain visible; the result is not measured evidence, certification or production readiness.',
  },
  '/playground/hybrid-encrypt': {
    developer:
      "Walk the six steps from Generate Alice Keypair to the HKDF-SHA-256 combiner: each step's Field, Value, What it means table names the PKCS#11 mechanism your code calls for X25519, ML-KEM-768 encapsulation and the final 32 B session key.",
    architect:
      'The combiner is the design point: both the X25519 and the ML-KEM-768 secrets feed HKDF, so the session key stays secure if either component survives, and the step tables show the size each component adds to the exchange.',
    researcher:
      'Follow the mechanism and key-handle columns through the six steps to reproduce the exchange outside the browser; the PKCS#11 call log records every call with its return code.',
  },
  '/playground/envelope-encrypt': {
    architect:
      'Set the KEK algorithm to RSA-2048 and then ML-KEM-768 and run the five steps for each: the Artifact sizes by step table shows what the three-step encapsulate, KDF and AES-wrap flow costs against a one-step RSA-OAEP wrap.',
    researcher:
      'Choose AES-KW, AES-KWP or AES-GCM as the wrap mechanism and compare the wrapped-key sizes in the Envelope Encryption Flow; the KMS PQC Known Answer Tests panel checks the ML-KEM and wrap implementations and labels each result with its evidence class.',
    ops: 'Run the ML-KEM-768 / AES-KW flow with Run envelope encryption: the PKCS#11 call log is the sequence of calls a KMS makes for every data key, which is what a migration changes on your HSM partitions.',
  },
  '/playground/token-migration': {
    developer:
      'Switch the signing algorithm from RS256 (RSA-2048) to an ML-DSA variant, press Sign and then Verify: the header, the signature size and the Size Impact Analysis show what your JWT libraries and token limits will see.',
    architect:
      'Use the Size Impact Analysis and the CBOR Token Encoding (CWT / COSE) alternative to decide whether a PQC token still fits your headers, cookies and gateways before choosing the algorithm.',
    researcher:
      'Run the IAM PQC Known Answer Tests panel, then compare the same payload signed with each algorithm to measure the exact signature and header overhead.',
    ops: 'The Verification Flow — Relying Party Perspective panel shows what every service that validates tokens must be able to parse after the switch; use it to list which relying parties need updating first.',
  },
  '/playground/firmware-signing': {
    developer:
      'Select ML-DSA-65 beside RSA-2048 in Upload & Configure, use the mock UEFI manifest or your own binary, and walk the four steps: the CMS output shows the pure-mode signing the RFC 9882 comment in the configuration refers to.',
    architect:
      'The side-by-side keys, signatures and CMS output show the size a firmware image grows by under ML-DSA-65, which is the number your boot ROM and update channel must have room for.',
    researcher:
      'Run the Secure Boot PQC Known Answer Tests panel, then compare the classical and post-quantum CMS structures produced from the same manifest.',
    ops: 'Sign the mock UEFI manifest with both algorithms and keep the two CMS outputs: they are what a signing service and a verifier on the device exchange, and the difference between them is your update-pipeline change.',
    'cert-engineer':
      "Run the Secure Boot PQC Known Answer Tests panel, then sign the mock UEFI manifest with ML-DSA-65 beside RSA-2048 in Upload & Configure: the panel is algorithm evidence, while the CMS output is what the device's verifier will actually have to accept.",
  },
  '/playground/slh-dsa': {
    developer:
      'Pick a parameter set from the twelve FIPS 205 variants, keep Pure mode (the recommended default), then run 1. Generate key pair, 2. Sign and 3. Verify: the PKCS#11 call log shows the exact C_GenerateKeyPair, C_Sign and C_Verify sequence your code would issue.',
    architect:
      'Compare SHA2-128s against the f variants and the 192/256 levels: the same message signs to very different signature sizes, and the Stateful vs Stateless comparison panel says when a stateless scheme is worth that size over LMS or XMSS.',
    researcher:
      'Open Algorithm checks to see the SLH-DSA sign and verify round trips (functional, no external expected value), a SHA-256 NIST reference sample and the NIST SLH-DSA sigVer reference cases run in-browser, then switch between Pure and pre-hash mode to see what changes on the wire.',
    'cert-engineer':
      'Pick a parameter set from the twelve FIPS 205 variants, keep Pure mode, then run 1. Generate key pair, 2. Sign and 3. Verify: the PKCS#11 call log is the exact sequence a test harness drives through the module interface.',
  },
  '/playground/lms-hss': {
    developer:
      'Use the HSS / LMS Explorer to pick the hash (SHA-256 or SHAKE-256), tree height and Winternitz parameter, sign with Sign Message, and watch the Signature Counter: the token returns CKR_KEY_EXHAUSTED when the state runs out, which is the error your code has to handle.',
    architect:
      'Press Simulate State Loss after a few signatures: the What happens if state is lost panel shows why a stateful key can never be restored from backup, which decides where these keys may live in your design.',
    researcher:
      'Sign with the Rust engine and press Verify, then tick Tamper with message or Tamper with signature: the cross-engine verification shows the exact byte flip that breaks C_Verify.',
    'cert-engineer':
      'Sign until the Signature Counter runs out and the token returns CKR_KEY_EXHAUSTED, then press Simulate State Loss: state handling is what a module that signs with LMS has to get right, and a stateful key can never be restored from backup.',
  },
  '/playground/hybrid-sigs': {
    developer:
      'Choose Concatenation, Nesting or Shared-binding model, then Generate key pair, Sign and Verify. Compare the actual full-binding and raw-message EC/ML checks. Concatenation and nesting use the PKCS#11 trace for ML-DSA; the local shared-binding model runs in JavaScript and is not published Silithium or a security proof.',
    architect:
      'Compare the observed component checks and the public-only ML replacement experiment. The local shared-binding model is not published Silithium or a non-separability proof. For a production certificate decision, require a versioned standard/profile, relying-party compatibility checks and implementation evidence from your own tools.',
    researcher:
      'Sign the same message under all three options and compare measured layouts and actual checks. The local shared-binding model uses fresh random EC nonces; its public-only ML replacement experiment tests one binding case, not the published Silithium construction or a general non-separability property.',
    'cert-engineer':
      'Sign one message under Concatenation, Nesting and Shared-binding model. The first two expose ML-DSA calls in the PKCS#11 trace; the local model uses provider-internal JavaScript operations outside that boundary. Its component/replacement outcomes are not published-scheme conformance or validation evidence. Evaluate the exact versioned standard/profile and implementation evidence with your production tools.',
  },
  '/playground/kdf-derivation': {
    developer:
      'Press Fetch QKD key to start from the ETSI QKD 014 REST step, then follow the SP 800-108 counter-mode derivation: the label and context inputs are what bind the derived key to one purpose, and the same call applies to a KEM shared secret or a PSK.',
    architect:
      'Read KBKDF vs HKDF — Choosing the Right KDF before the run: it says when SP 800-108 counter mode and when HKDF is the right choice for splitting one master secret into encryption, MAC and IV keys.',
    researcher:
      'Open What runs live vs. simulated? to see that the QKD retrieval is a modeled REST exchange while the derivation runs in the PKCS#11 log; the QKD/HSM PQC Known Answer Tests panel runs the KDF checks and labels each result with its evidence class.',
    'cert-engineer':
      'Follow the SP 800-108 counter-mode derivation in the PKCS#11 log, then run the QKD/HSM PQC Known Answer Tests panel: each KDF check carries its evidence class, and What runs live vs. simulated? says the QKD retrieval is modeled.',
  },
  '/playground/tee-channel': {
    architect:
      "Choose one of the presets such as Intel SGX + Thales Luna or AMD SEV-SNP + Entrust nShield, then Run provisioning: the tool loads that pairing's documented integration architecture and shows which keys end up in the enclave and which in the HSM.",
    researcher:
      'Open What runs live vs. simulated? before reading the results: the ML-DSA-65 attestation key, ML-KEM key agreement and the AES key wrap run in the PKCS#11 call log, and the attestation transport is simulated.',
  },
  '/playground/cloud-kms-key-exchange': {
    developer:
      'Pick AWS KMS, Google Cloud KMS, or Azure, run the classical RSA import next to the HPKE import, and inspect the wrapped blob sizes and PKCS#11 calls at each step.',
    architect:
      'Compare classical `CKM_RSA_AES_KEY_WRAP` BYOK imports against post-quantum ML-KEM / X-Wing HPKE flows to plan cloud KMS key-custody migration without calling a live cloud API.',
    ops: 'Inspect the import-token and key-wrapping steps for each cloud provider to verify what your on-premises HSM must support before planning BYOK key-import cutover.',
  },
  '/playground/tls-simulator': {
    developer:
      'Choose a key share such as X25519MLKEM768 and a sample certificate such as ML-DSA-44 or ML-DSA-87 on the client and server panels, then Run handshake: the TXT and HEX views show every handshake message and Config is the OpenSSL configuration that produces it.',
    architect:
      'Compare the handshake with P-256 against ML-KEM-768 and a hybrid: the message sizes and the Trusted Root CA and mTLS options show what a PQC certificate chain adds to every connection.',
    researcher:
      'The supported set is listed at the top (pure ML-DSA certificates, hybrid key shares per RFC 9954 and RFC 10024); use INSPECT and the HEX view to check the key share and signature encodings against the specifications.',
    ops: 'Set the server side the way your edge is configured, tick Require client certificate (mTLS) if you use it, and run the interaction: Config is the snippet shape you will deploy, and the Learn module holds the Apache, nginx, HAProxy and Caddy versions.',
    curious:
      'Leave the settings as they are and press Run handshake: your browser runs a real TLS 1.3 connection whose key exchange (X25519MLKEM768) is post-quantum, while the RSA certificate that proves who the server is stays classical. It is a teaching run, not a test of any product or of what your own browser uses.',
  },
  '/playground/vpn-sim': {
    developer:
      'Pick Classical (ECP-256), Hybrid (ECP-256 + ML-KEM) or Pure PQC (ML-KEM), press Run IKEv2 exchange, and step through IKE_SA_INIT and IKE_AUTH: the Message sequence and Packet Inspector show the payloads, and Config is the strongSwan configuration behind them.',
    architect:
      'Enable IKE Message Fragmentation (RFC 7383) and lower the MTU to see why IKE_SA_INIT cannot fragment and where a hybrid key share breaks a tunnel; the SKEYSEED Chaining panel explains the RFC 9370 intermediate exchange.',
    ops: 'Use Config, then Download config bundle (.zip): it is the client and server configuration for the mode you chose, and Run algorithm matrix shows which combinations complete before you schedule a cutover.',
    researcher:
      "Open What's Real vs Simulated in This Build first: key generation and signing run on softhsmv3 PKCS#11 in the two token slots, and the Tunnel Statistics compare handshake sizes across the three modes.",
  },
  '/playground/pqc-ssh-sim': {
    developer:
      'Pick a key exchange such as mlkem768x25519-sha256 (marked REAL) and a host key like ssh-mldsa-65, press Run comparison, read the Run Log and Wire Packets tabs beside the classical baseline, and use Show PKCS#11 calls.',
    architect:
      'Compare the displayed algorithm identifiers, byte counts and timing for the classical and PQC samples. Check the retained result origin: a modeled operation trace does not measure network round trips or establish authentication. The Host Trust & TOFU note explains the host-key transition context.',
    researcher:
      'Inspect the retained result origin and operation log, then compare the reported signature and share byte counts across variants. Modeled packet entries illustrate a sequence; they are not captured network traffic or peer-verification results.',
  },
  '/playground/suci-flow': {
    developer:
      "Execute the steps from Home Network Key Generation through the UE's SUCI construction with Run step: Profile A uses Curve25519 and AES-128, and the Operator view shows the exact values a network's de-concealment side would compute.",
    architect:
      'Switch between Operator view and IMSI-catcher view: the catcher sees only ephemeral ciphertext, never the SUPI, which is the property a PQC profile has to preserve when Curve25519 is replaced; Customize… changes the profile and identifiers.',
    researcher:
      'Run the 5G PQC Known Answer Tests panel and use Plain English beside each step to check the construction against the 3GPP profile; the live HSM mode runs the key agreement in softhsmv3.',
  },
  '/playground/mls-group-messaging': {
    developer:
      'Run the three live primitives, the ML-DSA-65 credential signing, the ML-KEM-768 HPKE TreeKEM update and the AES-128-GCM message encryption, then Add a member to the ratchet tree: the nodes on the direct path that must re-key are the ones your client would update.',
    architect:
      'Use Add, Remove and Update on the TreeKEM ratchet tree to see how group size changes the number of re-keyed nodes; the How openmls_pqctoday_crypto wires OpenMLS to the HSM section shows where signature keys can be kept in custody.',
    researcher:
      'Enable HSM mode so the three primitives route through softhsmv3 (C_SignMessage, C_EncapsulateKey, C_EncryptInit) and compare the key material with the software path; the Authoritative references list the RFCs the invariants come from.',
  },
  '/playground/tpm-playground': {
    developer:
      'Run the eight tracks from Boot & discover to An honest TPM in the Learn tab, then use the Command Builder to send raw commands such as TPM2_GetCapability to the WebAssembly TPM: the Execution Log shows tags, return codes and the ML-KEM and ML-DSA primitives.',
    architect:
      "Track T3, Key establishment — transport vs encapsulation, and T6, Factory identity, show where a TPM's trust model changes under PQC; the V2.7 EKs and EK Certs tabs read the post-quantum endorsement key templates and certificates.",
    researcher:
      "Run the V1.85 Compliance Suite from the Command Builder and the ML-DSA Attestation tab's Quote / Certify with in-browser verify: track T8 shows how to detect fake crypto and spec drift yourself.",
  },
  '/playground/rng-demo': {
    researcher:
      'Generate 64 B from each source, Web Crypto API, OpenSSL WASM, Math.random() and Timestamp LCG, and compare them: the LCG output can be predicted from earlier bytes, yet it usually lands within range on the visual checks — a failure no output check shows.',
    developer:
      'Generate from Web Crypto API and from Math.random() side by side: the first is the call your code should make for keys and nonces, the second is the one that must never be, and the panels show why.',
    architect:
      'The Production Entropy Sources section lists entropy-source products and, where one exists, the CMVP Entropy Validation Certificate that covers them (listed versions only); checking that evidence is where a key-generation design has to start.',
    ops: 'Use the four sources to see what a weak generator produces; the Production Entropy Sources list names the hardware and cloud entropy feeds to check for on your key-generating hosts.',
    'cert-engineer':
      'The Production Entropy Sources section lists entropy-source products with the CMVP Entropy Validation Certificate that covers them, where one exists — read the version on the certificate before assuming it covers the part in your module.',
  },
  '/playground/qrng-demo': {
    researcher:
      'Generate CSPRNG and Run the Checks on All Three Samples: the visual checks and the SP 800-90B health tests for the Simulated QRNG, the CSPRNG and the Weak PRNG sit side by side in separate groups, and the page states that the Simulated QRNG sample is produced by crypto.getRandomValues, not quantum hardware.',
    curious:
      'Press Run the Checks on All Three Samples and look at which source stands out: only the weak one does. The “quantum” sample here is simulated with ordinary computer randomness, and even a real quantum device could not be told apart from a good computer generator by these checks.',
  },
  '/playground/entropy-test': {
    researcher:
      'Load Generate Random, then All Zeros, Repeating Pattern and Incrementing under Static tests: the grouped results show which visual check and which SP 800-90B health test each bad sample trips — Incrementing trips no health test at all — and the page says an entropy estimate needs the NIST SP 800-90B EntropyAssessment tool on raw data.',
    architect:
      'Use the Bit flipper and the Live monitor to see which corruption the checks notice and which they miss; the point for a design is that ML-KEM and ML-DSA key generation depends on entropy these output checks cannot measure.',
    developer:
      "Paste Hex from your own generator's output and run the static tests to see the grouped results; Run reference samples under Primitive self-checks compares SHA-256 and HMAC with public NIST ACVP-Server reference samples — algorithm correctness only, not an entropy test.",
    'cert-engineer':
      'Run the Static tests and read the grouped results: the two SP 800-90B health tests are reported apart from the visual checks, and the page points to the NIST SP 800-90B EntropyAssessment tool for the estimate an entropy-source validation needs.',
  },
  '/playground/drbg-demo': {
    architect:
      'Instantiate HMAC_DRBG with a personalization string, then Generate and Reseed: the Internal State Tracker shows the Key and V vectors ratcheting, which is why a DRBG can be seeded once and reseeded on a schedule.',
    developer:
      'Set the bytes and optional additional input, Generate several times and Reseed: the state tracker shows what your DRBG wrapper must keep between calls and when reseeding changes the output.',
    researcher:
      'Run the known-answer check: 16 NIST HMAC_DRBG vectors must match byte for byte and a one-bit flip in one entropy input must not — evidence the SP 800-90A Rev. 1 mechanism is computed correctly, and none about the entropy input.',
    'cert-engineer':
      'Run the known-answer check: 16 NIST HMAC_DRBG vectors must match byte for byte and a one-bit flip must not — algorithm evidence for SP 800-90A Rev. 1, and none about the entropy input that seeds it.',
  },
  '/playground/source-combining': {
    researcher:
      'Collect raw samples, read the startup and continuous health tests in Step 2, then load each counterexample in Step 6: every verdict names the SP 800-90B or SP 800-90C clause it rests on, and the best possible outcome is “consistent with the stated assumptions”, never a validation.',
    architect:
      'Step 6 asks what a combined-source design has to state — independence, adversary control, failure handling, validation, freshness and the SP 800-90C construction class — before anyone can claim one weak source does not weaken the key.',
    developer:
      'Set Source A to Biased toward 0x5A: the Adaptive Proportion test catches it on the raw samples in Step 2, while conditioned and expanded output would look fine — so your health tests go before conditioning, and HKDF is not a stand-in for an SP 800-90A DRBG.',
    'cert-engineer':
      'Load each counterexample in Step 6: every verdict names the SP 800-90B or SP 800-90C clause it rests on, and the best possible outcome is “consistent with the stated assumptions”, never a validation.',
  },
  '/playground/pki-workshop': {
    developer:
      'Step 1 generates a key and a CSR (choose the key source and a profile), Step 2 creates a root CA, Step 3 issues the certificate, Step 4 parses it and Step 5 revokes it with a CRL: the Console Output is the OpenSSL you would run.',
    architect:
      'Pick a profile in Select Profile and read the constraints it applies, then compare the parsed certificate in Step 4: the fields and sizes are what a PQC key changes in a chain.',
    researcher:
      'Use the Console Output at each step to reproduce the CSR, CA, issuance and CRL outside the browser.',
    ops: 'Run the five steps once with the default RSA key to see the full issue-and-revoke cycle, then note the Step 5 CRL: it is the artifact your revocation distribution has to carry.',
    curious:
      'Follow the five steps in order: you make a request, create an authority, get a certificate issued, read what is inside it, and revoke it — the whole life of a certificate in one sitting.',
  },
  '/playground/cert-capacity': {
    architect:
      'Compare homogeneous classical and PQC three-level chains: root, intermediate and leaf. Only the intermediate and leaf are transmitted, plus one server signature contribution. Adjust template overhead; key shares and other TLS traffic are outside this payload model.',
    ops: 'Enter active leaf count, renewal interval and full-handshake rate, then export the annual leaf issuance and certificate-related payload estimates. Initial issuance, retained archives, backups, resumed sessions and complete network traffic need separate accounting.',
    executive:
      'Compare how certificate choices and renewal frequency affect illustrative storage and traffic volumes. These estimates help frame planning questions; they are not a cost forecast or a hardware-capacity commitment.',
    grc: 'Export the model version, source references, inputs and scope exclusions. Algorithm sizes are reference facts; certificate template overhead and deployment inputs are assumptions. The model does not predict CPU performance or certify a deployment.',
  },
  '/playground/hybrid-certs': {
    developer:
      'Press Generate All Formats, or generate one at a time: Pure PQC (ML-DSA-65), Composite (ML-DSA-65 + ECDSA), Alt-Sig / Catalyst, Related Certificates (RFC 9763) and the KEM certificates; the PKCS#11 log shows the key generation each one needs.',
    architect:
      "Choose a composite profile such as ML-DSA-65 + ECDSA P-256 from the draft's list and compare its certificate with the Alt-Sig and Related Certificates forms: each keeps or breaks backward compatibility with relying parties differently.",
    researcher:
      'Generate each format and compare the encoded certificates: the OIDs in the composite profile list come from the draft, and the Pure PQC KEM (ML-KEM-768) form shows a certificate whose key is for encapsulation, not signing.',
    ops: 'Generate the Composite and the Alt-Sig / Catalyst forms: a relying party that knows only ECDSA still validates one of them, and that is the property that decides which form your fleet can carry during migration.',
  },
  '/playground/merkle-proof': {
    developer:
      'Load 8 sample certs or add your own Subject CN leaves, Build Merkle Tree, then walk Inclusion Proof, Verify Proof, Size Comparison and CT Log: the proof for one leaf is the structure a Merkle Tree Certificate carries.',
    researcher:
      'Run the Merkle Tree Certificates Known Answer Tests panel, then use the Size Comparison step to measure a proof against an ML-DSA-44 signature on the same leaf.',
    curious:
      'Add a few certificate names, build the tree at Slow speed, and click a node: you can see how one small proof shows that a certificate is in the tree without listing all the others.',
  },
  '/playground/digital-id': {
    developer:
      "Walk the five steps, EUDI Wallet, PID Issuer, University, Bank (RP) and QTSP (QES): the wallet's Credentials, Hardware Keys and History tabs show what is issued, where the keys live and what each relying party asked for.",
    architect:
      "The PQC Readiness note on the wallet step says today's credentials use P-256 and P-384 and where PQC is expected in the ARF; the Hardware Keys tab is where an architecture has to place the post-quantum keys.",
    researcher:
      'Follow the OpenID4VCI issuance and the mDoc and QES steps with the History tab open: the log records each exchange, which is the material to compare against the ARF and the standards it cites.',
  },
  '/playground/bitcoin-flow': {
    developer:
      'Walk the nine steps from Generate Source Key: the secp256k1 key is created inside the softhsmv3 token, and each step explains the transaction structure being built and signed.',
    researcher:
      "The Shor's Algorithm note on the first step is the threat model; follow the steps to see which values in a transaction expose the public key and when.",
  },
  '/playground/hd-wallet': {
    developer:
      'Generate Mnemonic starts the five steps: 256-bit entropy to a 24-word BIP39 phrase, a PBKDF2 seed, a master key and BIP32 or SLIP-0010 derivation to BTC, ETH and SOL addresses, with the PKCS#11 traces for each.',
    researcher:
      'The step table lists the sizes at each stage, from 256 bits of entropy to the derived addresses; use it to reproduce the derivation path and compare it with the classical and post-quantum key sizes.',
  },
  '/playground/solana-flow': {
    developer:
      'Walk the nine steps from Generate Source Keypair: Ed25519 signing, the BIP39 and SLIP-0010 derivation notes and the signed message at the end show what a Solana client signs and where a post-quantum replacement would sit.',
    researcher:
      'The notes on each step explain why an Ed25519 signature is a post-quantum liability; compare the signed message with the Bitcoin flow to see what differs between EdDSA and ECDSA transactions.',
  },
  '/playground/openssl-studio': {
    developer:
      'Run the eleven Learn lessons from Your first keypair to the Capstone, then open Workbench: the Command Preview shows the openssl invocation for each form field, and Edit OpenSSL Config exposes the openssl.cnf behind it.',
    architect:
      "Lessons L4 (key establishment without classical exchange), L7 (key derivation) and L8 (packaging keys) are the design choices; the Explore tab's Query this build lists which algorithms this OpenSSL build supports.",
    researcher:
      "Lesson L5, An honest LMS, is a claim you can check yourself; the Explore tab's Algorithm Explorer and the glossary's commands and flags are the reference for reproducing each lesson at a terminal.",
    ops: "Use the Workbench's Quick Start, Key Generation, CSR and Certificate forms with Command Preview open: the commands are what your scripts will run, and lesson L10 demystifies the config files they read.",
    'cert-engineer':
      "Lesson L5, An honest LMS, and the Explore tab's Query this build show what this OpenSSL build supports; it is educational and not FIPS-validated, so do not use it as evidence. For NIST known-answer samples use the [Validation tab on the Algorithms page](/algorithms?tab=validation).",
  },
  '/playground/api-security-jwt': {
    developer:
      'Choose ML-DSA-44, 65 or 87 or an SLH-DSA set, pick the signing backend (@noble/post-quantum or SoftHSM3), Generate Keypair and Sign JWT: the editable payload and the resulting header show what your issuer and verifier will handle.',
    architect:
      "Step 3 offers two hybrid patterns, a Nested JWT and a Composite MLDSA65-Ed25519 signature: which verifiers accept each is the migration decision, and Step 4's ML-KEM-768 JWE shows encrypted tokens.",
    researcher:
      'Run the API Security JWT Known Answer Tests panel, then sign the same payload with each algorithm and backend to compare signature sizes and the composite encoding against the JOSE drafts.',
  },
  '/playground/pki-enrollment': {
    developer:
      'Generate an ML-DSA-65 keypair, Send CMP Initial Request with a subject DN and shared secret, Run simpleenroll for EST, then Run ML-KEM-768 KUR: the four steps are the RFC 9810 and RFC 7030 exchanges a client library implements.',
    architect:
      'The CMP Initial Request is ML-DSA signed and the key update uses an encrypted-certificate proof of possession for a KEM key: these two steps show how enrollment works when the key cannot sign.',
    ops: 'Regenerate CA and run the four steps: the CMP and EST requests and the PKCS#7 response are what your enrollment endpoints will exchange with devices after the switch.',
    researcher:
      "Compare the CMP and EST enrollments of the same key and the KEM key update's encrCert proof of possession against RFC 9810 and RFC 7030; the full module adds composite enrollment and certificate inspection.",
  },
  '/playground/email-signing': {
    developer:
      'Run Sign + Verify with ML-DSA-65 on a payload, then Encrypt + Decrypt with ML-KEM-768 and aes-256-gcm: the CMS SignedData and AuthEnvelopedData are produced by OpenSSL 4.1.1 WASM, and Use HSM key routes the signing key through softhsmv3.',
    architect:
      'The Dual-sign + Verify step (ML-DSA-65 with EC, marked WIP and not LAMPS composite) shows the migration-period pattern of two SignerInfos; the CMS Encryption step shows KEMRecipientInfo replacing key transport.',
    researcher:
      'Run the ML-DSA and ML-KEM steps and compare the CMS structures with and without the HSM key; the Live HSM Provider smoke test at the top shows whether the PKCS#11 provider initialised.',
  },
  // ── Business tools (batch 2b, 2026-09-19) — written from each tool's rendered controls ──
  '/business/tools/roi-calculator': {
    executive:
      'Pick the SMB, Average org or Fortune-1000-class tier, enter the products to migrate, capex per product and the planning horizon: the three-year total cost against the cost of inaction is the payback figure for the board, exportable as .pdf or .docx.',
    grc: 'The Applicable Frameworks and Penalty per Incident inputs put regulatory exposure into the same figure as breach cost; keep the HNDL exposure and breach-probability inputs you used, because they are the assumptions an auditor will ask about.',
  },
  '/business/tools/board-pitch': {
    executive:
      'Fill the Executive Summary, Harvest-Now Risks, Migration Timeline and Budget Request sections in Edit, then Preview: one ask, one date, one consequence of missing it is the test the tool sets for the deck.',
    grc: 'The Risk Assessment Summary, Governance Structure and Peer Benchmark sections are where the compliance position goes; the Recommended Actions section is what the board is asked to approve and later hold the program to.',
  },
  '/business/tools/breach-simulator': {
    executive:
      "Choose your industry sector and region, the data type you hold and the years of stored data: the classical and quantum-enabled breach costs update together, and the Mosca's theorem verdict says whether migration is already late.",
    grc: 'Set Years of Stored Data to your retention period and the migration time to your plan: the HNDL exposure factor and the Key Findings give the risk-register entry its likelihood and impact, with the selected breach benchmark cited on the page.',
  },
  '/business/tools/cost-of-inaction': {
    executive:
      'Compare start now with a 3-year delay over the same ten-year horizon: the executive brief shows the NPV direction, largest driver, uncertainty range and which assumptions must be validated before the number reaches a board.',
    grc: 'Treat the framework date as planning context, not proof of a fine. Record every assumption, and enter a regulatory, contract or certification consequence only when its owner has verified the amount, effective year and applicability.',
  },
  '/business/tools/cost-model-explorer': {
    executive:
      'Enter the systems in scope and the annual IT budget, then read the parametric, bottom-up and Monte Carlo estimates side by side: the spread between them is the honest range to bring to a budget discussion.',
    grc: 'Run Monte Carlo and note which slider moves the result most: that assumption is the one to document and defend, and the cost-of-inaction line is shown as a reference because it measures a different thing.',
  },
  '/business/tools/crqc-scenario': {
    executive:
      'Set the CRQC arrival year and read which of RSA-2048, ECDSA P-256 and the others are modeled as vulnerable, and which retention periods reach that year; the default, 2038, is our interpolated midpoint of an expert survey, not a forecast.',
    grc: 'Tick your compliance deadlines against the arrival year you chose: the Compliance Deadlines panel shows which obligations fall before the algorithms break, which is the order the controls have to land in.',
  },
  '/business/tools/risk-register': {
    executive:
      'Read the example assets, algorithms, threats, likelihood, impact, owner roles and review dates to discuss proposed mitigations. An entry without an owner role and review date is a note, not a risk. Evaluate named-owner and review-reminder tracking in your production tools.',
    grc: 'Use Add Risk Entry to record a sample asset, algorithm, threat, likelihood, impact, proposed mitigation, owner role and next review date. Copy Markdown or .pdf retains the worksheet and its limits; look for named owners, review reminders and treatment-status tracking in production tools.',
  },
  '/business/tools/risk-treatment-plan': {
    executive:
      'Load sample or build the register first, then read the Migration Priority Order: it is the sequence of what gets fixed first and why, and each move up or down has to carry a stated reason.',
    grc: 'Click the heatmap cell for each risk, choose Mitigate, Accept, Transfer or Avoid with a rationale: the Treatment Summary is the treatment plan a risk framework expects, one decision per entry.',
  },
  '/business/tools/compliance-checklist': {
    executive:
      'Pick the industry and primary jurisdiction and add the frameworks in scope (or star them on the Compliance page): each framework gets a checklist with a deadline and an owner, which is the compliance program in one view.',
    grc: "Each per-framework checklist carries evidence items such as 'Crypto inventory mapped to this framework' with a compliance owner; complete Scope & context first so exclusions are recorded before the controls are.",
  },
  '/business/tools/audit-checklist': {
    executive:
      'Read the selected fictional planning topics and information gaps across inventory, policy, controls and documentation. The counts describe topic selections, not what an audit would find or whether evidence is valid.',
    grc: 'Record fictional planning notes and related references. This Hub-authored template does not establish that every topic is a source requirement; check the primary source and applicability before using a requirement in your production process.',
  },
  '/business/tools/compliance-timeline': {
    executive:
      'Select the jurisdictions you operate in, add milestones with a year and link each to the obligations it works toward: the Obligation Review compares each linked plan with its reference year. A planned date is not delivered work.',
    grc: "Choose the jurisdictions, then add milestones such as 'Complete crypto inventory' and tick the obligations each one serves: the Obligation Review shows, per linked obligation, whether the plan lands by the reference year, which is the finding to put in front of the compliance committee.",
  },
  '/business/tools/raci-builder': {
    executive:
      'Read the pre-filled matrix: each PQC activity has one Accountable role and the tool flags a row with two, because two Accountables means nobody owns it.',
    grc: 'Set Accountable, Responsible and Consulted per activity, for example the Enterprise Architect as Accountable for Crypto Inventory; the RACI Matrix Export is the governance artifact the program charter refers to.',
  },
  '/business/tools/policy-generator': {
    executive:
      'Choose the Cryptographic Algorithm Policy, Key Management Policy, Vendor Crypto Requirements or Migration Timeline Policy template, name the policy owner and approver, and export: the policy names the approved and prohibited algorithms and the review cadence.',
    grc: 'Approve ML-KEM and ML-DSA, list the classical algorithms to retire, define the exception process and add KPI drift rules; the Applicable Standards section (NIST, ENISA, ISO/IEC, IETF, FIPS 140-3) ties the policy to its references.',
  },
  '/business/tools/kpi-dashboard': {
    executive:
      'Switch View as to Executive and enter evidence for the three to five measures that would move if the program stalled. The combined score stays hidden until evidence coverage is sufficient; catalog-wide figures remain a separate comparison.',
    grc: "Enter the scores you can evidence, Customize Weights to your framework's priorities, and note which KPIs need assessment or compliance data to unlock; How this score is computed is the method to cite with the .csv export.",
  },
  '/business/tools/vendor-scorecard': {
    executive:
      'Score each vendor on the six criteria, PQC Algorithm Support, FIPS 140-3 Validation, Published PQC Roadmap, Crypto Agility, SBOM/CBOM Delivery and Hybrid Mode Support: the weighted total ranks the vendors you depend on.',
    grc: 'Set each score with the migrate catalog as evidence and fill the Observability Tooling Notes (crypto scanner, CVE feed, SIEM rules, zero-trust enforcement): the export is the vendor-assurance record.',
  },
  '/business/tools/contract-clause': {
    executive:
      'Pick the PQC compliance deadline year, the required algorithms and the non-compliance penalty: the generated clauses are the obligations to put on the table with a vendor, with counsel review noted on the page.',
    grc: 'Require ML-KEM and ML-DSA, a CMVP certificate number as evidence, CBOM delivery in a chosen format and a notice period for cryptographic changes, plus audit rights: each section becomes a clause with the evidence requirement written in.',
  },
  '/business/tools/supply-chain-matrix': {
    executive:
      'The matrix maps the products you selected on Migrate across TLS, VPN, SSH, email and messaging by migration gap and impact: the suppliers you cannot replace inside your own deadline are the program.',
    grc: 'Read the Product Dependencies per domain with the catalog evidence behind each cell; a product in the high-gap, high-impact corner is a third-party risk entry with its proof attached.',
  },
  '/business/tools/roadmap-builder': {
    executive:
      'Track A (confidentiality, key exchange) and Track B (integrity, signatures and PKI) run in parallel on the eight-phase spine with gates G0 to G6: each phase needs an exit test, not only an end date.',
    grc: "Add milestones against the regulatory dates listed for your countries and check the Mitigation Gateways: the Roadmap Export shows each gate's criterion, which is the evidence the program review will ask for.",
  },
  '/business/tools/stakeholder-comms': {
    executive:
      'Write the Board / C-Suite message and set the reporting frequency and status-report format: the export is the communication plan that keeps the board informed without a second briefing.',
    grc: 'List the stakeholders with their power and interest, set the engagement strategy per group and the escalation triggers and path: the plan documents who is told what, when, which an audit of program governance expects.',
  },
  '/business/tools/kpi-tracker': {
    executive:
      'Choose the Executive lens, select your products in Migrate and enter your own reviewed progress and compliance measures. A start year provides planning context; it does not measure progress. Missing values remain visible and the combined score requires sufficient evidence coverage.',
    grc: 'Enter the scores you can evidence, note which measures use catalog data for the products you selected and which need your own values, and export the .csv each period. Assessment-index history is context, not measured migration progress.',
  },
  '/business/tools/deployment-playbook': {
    executive:
      'Seven phases from Pre-Deployment Preparation to Rollback Procedures, each a checklist: the test the tool sets is that a colleague could run it at 3am without calling you.',
    grc: 'Tick the items as they are done, from feature flags and hybrid mode to Post-Deployment Validation and the Decommission Plan: the .pdf is the change record, with the CSWP.39 §4 methodology cited at the top.',
    ops: 'Walk the seven rollout phases before a maintenance window: verify feature-flag toggles, hybrid handshake packet headroom, canary telemetry alerts and the tested rollback steps your on-call team will execute.',
  },
  '/business/tools/hybrid-transition-planner': {
    architect:
      "Inventory the protocol, the algorithm in use, the data lifetime and the deployment maturity, set the interoperability and compliance constraints, then edit the plan narrative: the tool's decision tree from CSWP.39 §3.2.4 picks traditional+PQC, PQC+PQC, pure PQC or a gateway, and a hybrid without an exit trigger is flagged as permanent.",
  },
  '/business/tools/mti-negotiator': {
    architect:
      'Choose the protocol and audience, the interoperability profile (non-PQC, hybrid-only or pure-PQC peers), the compliance deadline and hardware constraints: the tool picks the mandatory-to-implement signature, KEM and hash with alternates, checked against the protocol matrix.',
  },
  '/business/tools/crypto-api-refactor-audit': {
    developer:
      'Enter the application type, language and the crypto APIs in use (OpenSSL EVP, BoringSSL, libsodium, BouncyCastle, .NET, Web Crypto, JCE, PKCS#11), the call-site count and how hardcoded they are: the plan is a phased refactor checklist by call site with language-specific guidance.',
  },
  '/business/tools/cloud-responsibility-matrix': {
    architect:
      'Select the cloud providers and service-model mix, the key-management posture and data lifetime, then edit the responsibility plan: the matrix says per asset class who acts first, with the PQC availability per cloud and the BYOK, FedRAMP and sovereign-cloud watch-outs.',
  },
  '/business/tools/crypto-architecture-diagram': {
    executive:
      'Add the applications, libraries, HSMs, protocols, key stores and certificate authorities with their dependencies: the diagram preview draws the chain and the detail lines say which components have post-quantum support yet.',
    grc: "Capture each cryptographic component with its version and dependencies (for example an HSM's firmware and whether it has ML-DSA): the structured table and the Mermaid diagram are the inventory artifact, exportable as markdown or PDF.",
    architect:
      'Map every application, crypto library, HSM, protocol endpoint, key store and CA with its upstream dependencies: the live Mermaid dependency graph highlights classical choke points and target post-quantum primitives across trust boundaries.',
  },
  '/business/tools/management-tools-audit': {
    executive:
      'Rate coverage None, Manual, Partial or Automated for the seven tool categories from crypto scanners to zero-trust enforcement: the gap list, ordered by importance, says which tool has to change before a production key does.',
    grc: 'Enter the systems covered by each category and the coverage level: the export records the management-tools gap the CSWP.39 §5 step 3 audit requires, with the ordering already applied.',
    architect:
      'Score your discovery scanners, SBOM-to-CBOM pipelines, SIEM drift rules and zero-trust policy engines across the seven categories: the prioritized gap order shows which observability feeds must be automated before algorithm cutover.',
  },
  '/business/tools/crypto-cbom-builder': {
    executive:
      'Three linked views, SBOM to CBOM, library posture and hardware FIPS 140-3 inventory, produce a CBOM slice: the point is a bill of materials you can regenerate, not one built by hand.',
    grc: "Map an SBOM into a CBOM, record library posture and the HSM inventory with CMVP references, then Download CycloneDX 1.7: it is the inventory evidence that feeds the assets pipeline and the audit checklist's 'CBOM generated' item.",
    architect:
      'Ingest a CycloneDX SBOM or inspect library posture and hardware module rows, check classical and hybrid primitives per component, and export a CycloneDX 1.7 CBOM JSON to feed your architecture review.',
  },
  '/business/tools/crypto-vulnerability-watch': {
    executive:
      'The digest lists the top CVEs by severity for the products you selected on Migrate, joined through CPE from the NVD snapshot: a short list you will actually read, not everything.',
    grc: 'Open Migrate to select the products in your estate (or Load sample to preview), then read the CVE digest per product with How this data is sourced open: it is the vulnerability-management evidence for the crypto components you depend on.',
    ops: 'Bookmark your deployed crypto libraries, gateways and HSMs on Migrate, filter the CPE-joined NVD digest by Critical and High severity, and verify each CVE against your installed version and patch window.',
  },
  '/business/tools/program-charter': {
    executive:
      'Name the sponsor, write the purpose and scope boundary, fill the Steering Committee seats and cadence, and enter the year-one budget and multi-year commitment: the export is the one-page charter that closes gate G0.',
    grc: 'Record the mandate sign-off date, the QRPM appointment, the governance cadence and the success criteria: these are the Phase 0 records a program review checks first.',
  },
  '/business/tools/initial-scoping': {
    executive:
      'List the top in-scope systems, give an estate-size estimate and the top vendor dependencies, seeded from your Migrate selection: an honest inventory gap is a finding, and often the most valuable one.',
    grc: 'Triage each system as internal or external with its protocols and sensitivity, and enter the estate-size estimate: the export is the Phase 0 scope statement the later inventory is measured against.',
  },
  '/business/tools/skills-team-plan': {
    executive:
      'Enter the instances in scope: the one-FTE-per-500-instances heuristic sizes the core roles for years one and two and for production rollout, and you choose build, borrow or buy for each role.',
    grc: 'Record the build, borrow or buy decision per core role and where the sizing comes from: the export is the resourcing evidence behind the training and staffing controls.',
  },
  '/business/tools/infra-modernization-planner': {
    executive:
      'The PKI modernization, HSM and KMS upgrade schedule, middlebox report and capacity plan consolidate into one export: it is the infrastructure investment the migration needs, with hardware replacement planned two to four years out.',
    grc: 'Enter the CA lifetimes, the HSMs inventoried with firmware and PQC status, the protocols tested through middleboxes and the capacity impact: the export records the infrastructure controls and their dates.',
    ops: 'Record HSM firmware readiness dates, CA hierarchy cutover windows, middlebox packet-size test outcomes and TLS/IKEv2 capacity multipliers: export the consolidated infrastructure runbook into your operations pack.',
  },
  '/business/tools/refresh-cycle-alignment': {
    executive:
      'Set the planning horizon and list the refresh programs with their years: the assets whose refresh lands after the deadline are named, and those need a decision now rather than later.',
    grc: 'Add each funded refresh program (data centre, SD-WAN, cloud, PKI, HSM, vendor renewals) with its year and the PQC task that rides it: the export shows which migration work has a budget line and which does not.',
    ops: 'Align appliance replacements, HSM lease renewals, SD-WAN upgrades and OS maintenance cycles against your PQC target year so out-of-cycle hardware swaps are surfaced before maintenance budgets lock.',
  },
  '/business/tools/accelerated-execution-profile': {
    executive:
      'Tick the trigger conditions, write the compressed wave order, size the emergency resource request and name who can activate it: a contingency package ready before the quantum timeline moves.',
    grc: 'Pre-approve the risk acceptances (for example a temporary performance regression during rollout) and record the activation authority: the export is the documented contingency the risk committee signs before it is needed.',
    architect:
      'Define the compressed migration wave order, emergency crypto-gateway insertion patterns and pre-validated fallback configurations so an accelerated cutover does not improvise cryptographic design under incident pressure.',
  },
  '/business/tools/data-at-rest-strategy': {
    executive:
      'For each data store, set the sensitivity and choose re-encrypt, re-wrap, crypto-shred, delete or accept and monitor: retention drives the order, because data that stays secret for ten years is the harvest-now target.',
    grc: 'Enter each store with its retention note and the decision taken: the export records the per-store data-at-rest disposition back into the CBOM, which is the evidence of Phase 5 activity 5.6.',
    architect:
      'Evaluate each long-lived store by bulk cipher, envelope KEK wrapping path and retention horizon to separate symmetric DEK re-wrapping under ML-KEM-established KEKs from full bulk re-encryption or crypto-shredding.',
  },
  '/business/tools/migration-verification': {
    executive:
      'Add each system and tick the five evidence points, observed negotiation, negative test, certificate chain under PQC, downgrade documented and evidence in the dossier: a system counts as migrated only when the old algorithm is gone.',
    grc: 'Attach an evidence reference to each of the five points per system, log the decommissioning of classical key material with its SP 800-88 method, and complete the closure and BAU handover: the export is the closure evidence.',
    ops: 'Record packet-capture negotiation checks, classical-rejection negative tests, PQC certificate chain verification, SP 800-88 key destruction and BAU monitoring owners before closing each production cutover ticket.',
  },
  // ── Learn modules (batch 2c, 2026-09-19) — written from each module's description, why-this-matters and step titles ──
  '/learn/ai-security-pqc': {
    executive:
      "Step 1's Data Protection Analyzer lists where training data and model weights are protected by quantum-vulnerable cryptography today: stolen now, readable the day a large quantum computer arrives, which is the exposure to put beside your AI investment.",
    developer:
      "Run the Data Protection Analyzer over an AI pipeline, then Step 3's model-weight encryption, key wrapping and signing configuration and Step 6's agent-to-agent protocol design: they are the touch points your code changes.",
    researcher:
      "Step 2's Data Authenticity Verifier and Step 5's Agentic Commerce Simulator model synthetic-data contamination and agent transactions under a quantum overlay, a threat model the literature is still writing.",
    ops: "Step 4's authentication architectures and delegation chains for agents, and Step 6's protocol design, are the pieces that go into production; the analyzer in Step 1 is the inventory to run first.",
  },
  '/learn/api-security-jwt': {
    developer:
      'Decode a JWT in the inspector, sign and verify with ML-DSA, build a dual classical-plus-PQC token, encrypt with ML-KEM and compare sizes across algorithms: the workshop is the token pipeline you ship, step by step.',
    architect:
      'The dual-signature step and the size comparison decide whether a PQC token still fits your headers and gateways; the last step audits the JOSE row of the protocol matrix and proposes a patch.',
    researcher:
      'The size comparison across ML-DSA and SLH-DSA sets and the JOSE matrix audit are the measurements; the workshop runs real PQC signing with in-browser KAT vectors.',
  },
  '/learn/aerospace-pqc': {
    researcher:
      'The Satellite Link Budget Calculator across LEO, MEO, GEO and HEO and the Avionics Protocol Analyzer quantify PQC overhead on links no other sector runs; the Certification Impact Analyzer estimates DO-178C recertification cost.',
    ops: 'The Fleet Interoperability Matrix builds a mixed-generation fleet and shows which data links interoperate under PQC, and the Export Control Classifier places PQC-equipped products under ITAR, EAR and Wassenaar.',
  },
  '/learn/arch-quantum-impact': {
    architect:
      "Score your architecture across nine criteria in the Architecture Readiness step, then model a legacy monolith's gradual migration behind a PQC abstraction layer: the action plan runs from crypto mapping to a reference architecture.",
  },
  '/learn/automotive-pqc': {
    architect:
      'Map a domain-based or zonal E/E architecture in Step 1, then use the Safety-Crypto Analyzer to see how ISO 26262 ASIL levels constrain verification timing under PQC signatures.',
    researcher:
      'The Sensor Data Integrity Simulator compares signing throughput for LiDAR, radar, camera and V2X under classical and PQC algorithms, and the Car Key Protocol Explorer steps through CCC Digital Key 3.0 over NFC, BLE and UWB.',
    ops: 'The OTA Orchestration Planner plans multi-ECU firmware campaigns with dependency ordering and fleet sizing: the rollout problem a 15-year vehicle lifecycle turns into.',
  },
  '/learn/cbom': {
    executive:
      'The Source Coverage Mapper shows which discovery tools you already run and where the blind spots are: the inventory every later migration phase depends on, and the first thing an auditor asks for.',
    grc: "Pick CycloneDX or SPDX for the CBOM, evaluate the inventory against a quantum-safe policy, and collapse four artifacts into one logical key by SPKI fingerprint: the machine-verifiable inventory the audit checklist's 'CBOM generated' item refers to.",
    developer:
      'The Source Coverage Mapper reuses the scanners and build tooling you already run; the format step compares CycloneDX and SPDX for cryptographic assets, and the last step deduplicates keys by SPKI fingerprint.',
    architect:
      'Choose the BOM format, then evaluate the resulting inventory against a quantum-safe policy: the module shows what a CBOM has to carry for a migration decision to be made from it.',
    researcher:
      'Compare the CycloneDX 1.6 and SPDX 3.0 cryptographic schemas side by side, then inspect how SPKI-fingerprint deduplication collapses repeated artifacts into distinct logical keys without hiding algorithm parameters.',
    'cert-engineer':
      'Use the format and policy-evaluation steps to see which algorithm, key-length, and module-boundary fields a CBOM must preserve before it can trace back to ACVP, CMVP, or EUCC certification evidence.',
    ops: "Map your existing discovery sources first, then evaluate the inventory against policy: the gaps are the systems nobody's scanner covers, which is where key rotations fail.",
  },
  '/learn/code-signing': {
    developer:
      'Sign a sample message with ML-DSA and verify it, build a PQC code-signing chain, simulate RPM-style hybrid ML-DSA-87 plus Ed448 package signing and walk through Sigstore keyless signing with transparency logs.',
    architect:
      'The certificate-chain step and the hybrid package-signing step show the two migration patterns for software distribution; the firmware step compares LMS, XMSS and ML-DSA trust chains for secure boot.',
    researcher:
      'Compare the hybrid ML-DSA-87 plus Ed448 package signature with a pure ML-DSA one and the LMS, XMSS and ML-DSA firmware chains: the size and verification-time trade-offs are on screen.',
    ops: 'Walk through the PQC code-signing certificate chain, RPM-style hybrid package signing, and Sigstore transparency-log verification to plan signing-key rollover and verifier deployment across build and release pipelines.',
  },
  '/learn/compliance-strategy': {
    executive:
      'Map the PQC frameworks and deadlines across the jurisdictions you operate in, then build the compliance timeline overlaying those deadlines on your migration: the gap assessment says where you are late.',
    grc: "The audit-readiness checklist and the Regulatory Gap Assessment across your selected jurisdictions produce the compliance position from live framework data rather than last year's summary.",
    architect:
      'Overlay multi-jurisdiction PQC deadlines onto your system transition roadmap so algorithm profiles, hybrid cutovers, and cryptographic boundaries satisfy every applicable mandate before enforcement dates arrive.',
    researcher:
      'The framework map is built from the live compliance dataset, so the deadlines and their sources can be checked on the Compliance page; the gap assessment is reproducible for any set of jurisdictions.',
    curious:
      'Pick a country or two and see which rules about post-quantum cryptography already apply there and by when: the module turns a pile of regulations into a list with dates.',
  },
  '/learn/confidential-computing': {
    developer:
      'Compare seven TEE architectures in Step 1, step through remote attestation for Intel DCAP, ARM CCA and AMD SEV in Step 2, then design the TEE-to-HSM trusted channel in Step 4: the same flow the TEE-HSM Secure Channel tool runs live.',
    architect:
      "Step 4's TEE-HSM Trusted Channel designs mutual attestation and PQC key provisioning between an enclave and an HSM, and Step 5 assesses quantum risk per TEE component into a prioritized migration plan.",
    researcher:
      'Step 3 covers memory encryption engines, sealing-key derivation and the Grover margin on symmetric keys; the attestation flows in Step 2 are per vendor, which is where the differences live.',
    ops: "Step 5's per-component quantum risk assessment and migration plan is the operational output; Step 1's architecture comparison says which TEE features your platforms expose today.",
  },
  '/learn/homomorphic-encryption': {
    executive:
      'Use the FHE foundations path to separate the business promise from the limits: FHE can reduce evaluator trust, but cost, metadata leakage, result integrity and key-custody decisions remain.',
    grc: 'Use the FHE foundations path to test vendor claims against the actual boundary: FHE is not anonymisation, result integrity, FIPS validation or proof that a computation was correct.',
    developer:
      'Start with scheme choice, noise and circuit shape, then use the optional advanced path to trace the calls made by the owner, evaluator and custodian.',
    architect:
      'Use the foundations path to choose the scheme and parameter envelope; the advanced path then maps secrets, public evaluation keys, ciphertexts and controlled decryption across trust zones.',
    researcher:
      'Compare the four ISO/IEC 28033 draft scheme families and the measured implementation evidence, then use the advanced path for decryption-oracle, flooding and threshold limitations.',
    'cert-engineer':
      "Start with the standards and compliance section and the 'check a compliance claim' exercise: FHE itself is not FIPS-validated or FIPS-approved, and only the conventional cryptography around it (TLS, AES, key wrapping, signatures, random number generation) can be validated in a FIPS 140-3 module, so ask for the CMVP certificate and check which algorithms it lists. The HSM custody path, the default for certification engineers, then shows which FHE steps the lab's HSM runs (secret-key generation, decryption, streamed evaluation-key generation) and which it does not (homomorphic evaluation and bootstrapping).",
    ops: 'Start with the operational cost and failure boundary, then use the advanced path for controlled decryption, audit, rate limits, rotation, backup and recovery.',
    curious:
      'Follow the foundations path for the central idea: a server can calculate on encrypted data, but it pays a large performance cost and still reveals some metadata. The HSM custody material is intentionally left out of this path.',
  },
  '/learn/crypto-agility': {
    executive:
      'Score your organization across four crypto-agility dimensions in the last step: the result says whether the next algorithm change is a configuration change or a rebuild.',
    grc: 'The scan of a sample enterprise for quantum-vulnerable algorithms and the four-dimension agility score are the two artifacts a governance review wants: what is exposed and how fast it can change.',
    developer:
      'The first step shows algorithm-agnostic APIs swapping backends without code changes; the scanner then finds the hardcoded algorithms in a sample enterprise, which is what your codebase would look like.',
    architect:
      'Abstraction layers, CBOM scanning and the seven-phase migration framework are the design pattern; the agility score across four dimensions tells you which layer to fix first.',
    researcher:
      "The seven-phase framework and the four-dimension scoring model are stated explicitly; the module is the reference the rest of the curriculum's migration steps cite.",
    ops: 'Walk the seven-phase migration framework: it is the operating sequence the Command Center tools follow, and the scanner step shows what discovery has to find before rollout.',
    curious:
      'The one certainty is that algorithms will change again; this module shows, with a swap-the-backend demo, what it takes to be able to change them without rebuilding everything.',
  },
  '/learn/crypto-dev-apis': {
    developer:
      'Compare JCA/JCE, OpenSSL EVP, PKCS#11, Windows CNG and Bouncy Castle across seven languages, then work through the provider-pattern examples for KeyGen, Sign, Verify, Encrypt and KEM and the API-by-algorithm support matrix.',
    researcher:
      'The eight-library deep dive (liboqs, AWS-LC, Bouncy Castle and others) and the support matrix with status badges and versions are the current state of PQC library support, with the build-versus-buy scoring wizard on top.',
  },
  '/learn/crypto-mgmt-modernization': {
    executive:
      'The CPM Maturity Self-Assessment scores five pillars and four asset classes, and the ROI step models quantum-happens and quantum-never-happens scenarios: certificate outages and forgotten keys pay for the program either way.',
    developer:
      'The Library & Hardware CBOM Builder maps SBOMs into crypto-focused CBOMs and tracks library end of life: the inventory step where your dependencies show up.',
    architect:
      'The Inventory Lifecycle Simulator walks assets through the six-stage loop from Discover onward, and the CBOM builder covers libraries and hardware: the posture-management design in nine steps.',
    researcher:
      "The maturity model's five pillars and four asset classes are explicit, and the ROI model's two scenarios are parameterised, so both can be reproduced against your own estate.",
    ops: 'The six-stage operational loop in Step 2 is the certificate and key lifecycle you run; the maturity self-assessment in Step 1 says which stage is manual today.',
  },
  '/learn/crypto-registry': {
    executive:
      'One canonical name per mechanism is what lets a CBOM from several scanners be read as one inventory; the two lookups show the problem and the fix in a minute.',
    grc: 'Resolve an HSM, JWT or scanner identifier to its canonical family with the Algorithm Name Normalizer: the same mechanism named three ways is the reconciliation problem in every crypto inventory audit.',
    developer:
      'Use the Algorithm Name Normalizer and the Curve Identifier Lookup to map the identifiers your libraries and tokens emit to the CycloneDX registry names a CBOM expects.',
    architect:
      'The registry is the shared vocabulary between discovery tools, HSMs, certificates and libraries; the lookups show where PQC families sit in it.',
    ops: "Resolve the names your scanners and HSM logs emit to the registry's canonical entries so the same algorithm does not appear under three names.",
  },
  '/learn/dnssec-pqc': {
    developer:
      'Compare RSA, ECDSA, Ed25519, ML-DSA-44 and SLH-DSA signature sizes against DNS response limits in Step 1, then walk the root, TLD and domain validation chain to see where algorithm 18 sits today.',
    architect:
      "The PQ Validation Chain Walkthrough and the Deployment Roadmap Tracker set Cloudflare's resolver-side pilot against the DNS root's separate rollover plans: the dependencies a signed-zone plan waits on.",
    ops: 'Check DNS UDP fragmentation, EDNS0 buffer sizes, and TCP fallback impact under ML-DSA-44 and SLH-DSA before planning authoritative zone-signing and resolver rollouts.',
  },
  '/learn/data-asset-sensitivity': {
    executive:
      'Catalogue data assets by type, sensitivity tier and retention, score them across four weighted dimensions, and read the prioritized migration list: not every dataset moves on the same timeline.',
    grc: 'The Classification Challenge scores ten real scenarios on the four-tier model and the conflict step resolves GDPR, HIPAA and CNSA obligations against each other; the output is a prioritized list with recommended algorithms.',
    researcher:
      'The four-dimension composite score and the multi-framework conflict resolution are explicit methods (NIST RMF, ISO 27005, FAIR), so the priority map is reproducible.',
    curious:
      'Ten short scenarios ask you to rate how sensitive a piece of data is and for how long it matters; the answer shows why some data needs protecting from future computers now and some does not.',
  },
  '/learn/database-encryption-pqc': {
    developer:
      'Map the encryption layers of a database in Step 1, step through a TDE protector change that keeps AES-256 data encryption, and check queryable encryption schemes against PQC compatibility in Step 4.',
    architect:
      'The BYOK Architecture Designer in Step 3 places key ownership with an external PQC KMS; the readiness assessment in Step 5 covers the fleet.',
    researcher:
      "Step 4's Queryable Encryption Lab lays out the schemes and their PQC compatibility matrix, the part of database encryption where the research is least settled.",
    ops: "The TDE re-key walkthrough and Step 5's guided fleet readiness checklist are the operational path; a re-key done wrong re-encrypts the wrong data, and the walkthrough shows the order.",
    curious:
      'Databases keep their encryption keys for years; this module shows, layer by layer, what has to change so that stored data stays private after quantum computers arrive.',
  },
  '/learn/dev-quantum-impact': {
    developer:
      'Score your readiness across nine developer competencies with the exposure checklist, then build the action plan from auditing your crypto usage to deployment: what breaks is key sizes, signature sizes and TLS handshakes, not the word RSA.',
  },
  '/learn/digital-assets': {
    executive:
      "Choose a blockchain and see the primitives it signs with, then the custody step's wallet tiers, HSM, MPC and PQC threats: every public key already on-chain is exposed, which is the risk to size before the migration proposals.",
    researcher:
      "Bitcoin's secp256k1, ECDSA and Keccak-256 and Solana's Ed25519 are explored hands-on, with the migration proposals and initiatives step tracking what each chain is considering.",
    curious:
      "Pick a blockchain and see the cryptography it actually uses; the module explains why a wallet's public key being visible on-chain is a problem once quantum computers exist.",
  },
  '/learn/digital-id': {
    architect:
      "Activate the wallet, issue the PID and a diploma attestation, verify at a bank and sign with a QTSP: the five steps are the EUDI architecture, and the wallet's PQC Readiness note says where post-quantum keys are expected in the ARF.",
    researcher:
      "Follow the OpenID4VCI issuance, the attestation and the QES steps with the wallet's history open; the credentials use P-256 and P-384 today, which the module states beside each step.",
    curious:
      'Get a national digital ID, add a diploma, open a bank account and sign a document with it: the module walks the European digital wallet end to end.',
  },
  '/learn/emv-payment-pqc': {
    architect:
      'Trace EMV offline data authentication, DUKPT key hierarchies, tokenisation vaults, and card-personalisation boundaries to size terminal-fleet replacement timelines and separate HSM upgrades from acquirer settlement rails.',
    researcher:
      'Eight steps cover the stack: payment network comparison, EMV transaction flows, card personalisation with RSA against PQC, tokenisation, DUKPT key management, a severity-effort matrix of ten components, HNDL exposure for settlement rails and the sector regulation timeline.',
  },
  '/learn/email-signing': {
    developer:
      'Compare classical and PQC certificate structures, walk the CMS SignedData workflow and its ASN.1, then compare RSA key transport with KEM-based encryption (RFC 9629); the live step loads OpenSSL WASM with the PKCS#11 provider.',
    architect:
      'The KEM-based encryption step (RFC 9629) replaces key transport with KEMRecipientInfo; the certificate-structure step shows what a PQC S/MIME certificate changes for relying parties.',
    researcher:
      'The CMS SignedData and AuthEnvelopedData structures are shown in ASN.1 with the RFC references; the live step runs real OpenSSL 4.1.1 through the PKCS#11 provider.',
    curious:
      'A signature on an email has to be trustworthy for years; this module shows what a signed and an encrypted message are made of and what changes for post-quantum algorithms.',
  },
  '/learn/ot-pqc': {
    architect:
      'Map IEC 62443 zones and conduits to where PQC lands first, plan an IEC 61850 substation migration within the GOOSE trip-time classes, and lay out sector roadmaps for energy, water, rail, manufacturing and building automation.',
    researcher:
      'Compare the native security of IEC 61850/62351, DNP3 Secure Authentication, OPC UA, CIP Security, PROFINET and BACnet/SC, and score how safety and timing constraints limit which PQC algorithms can be used where.',
    ops: 'Plan the substation migration around outage windows, sign PLC firmware and project files with ML-DSA, with the LMS verifier checked against the RFC 8554 test vectors, and track the NERC CIP, NIS2 and TSA milestones per sector.',
  },
  '/learn/entropy-randomness': {
    developer:
      'Generate random bytes from Web Crypto and OpenSSL, run the visual checks and SP 800-90B health tests as separate groups, step through HMAC_DRBG, then health-test raw sources before conditioning in the source-combining step: the entropy every key you generate depends on.',
    architect:
      'The Entropy Source Validation walkthrough and the source-combining step show what evidence a key-generation design needs, and the assumptions under which combining two sources adds assurance.',
    researcher:
      'The SP 800-90B health tests, the HMAC_DRBG known-answer check against NIST vectors and the source-combining counterexamples are all runnable, with the Entropy Testing tool for your own samples.',
    curious:
      'Every secret key starts as random numbers; the module shows the difference between good randomness and predictable numbers with tests you can run on both.',
    'cert-engineer':
      'The Entropy Source Validation walkthrough, the SP 800-90B health tests run apart from the visual checks, and the HMAC_DRBG known-answer check against NIST vectors separate what an entropy source must evidence from what a DRBG must.',
  },
  '/learn/exec-quantum-impact': {
    executive:
      "Use the nine-question Organisational Evidence Scope to record Yes, No or Unknown, identify missing evidence and name who should supply it. Then explore the sample action plan; neither the checklist nor the plan measures your organization's exposure or determines which obligations apply.",
  },
  '/learn/5g-security': {
    developer:
      'Subscriber privacy with ECIES Profiles A and B and the proposed KEM Profile C, mutual authentication with 5G-AKA and MILENAGE, then provisioning and key lifecycle: the SUCI tool runs the concealment live.',
    architect:
      'The proposed KEM-based Profile C beside Profiles A and B shows what changes in subscriber concealment under PQC; the provisioning step covers the supply-chain and key-lifecycle side.',
  },
  '/learn/government-defense-pqc': {
    executive:
      'CNSA 2.0 is required for new National Security System acquisitions from 1 January 2027; the CNSA 1.0 to 2.0 comparator and the Federal Mandate Explorer say which instruments bind a system you sell into or run.',
    grc: 'Use the Federal Mandate Explorer and CNSA 1.0-to-2.0 comparator to map which National Security System and federal civilian instruments bind each system, and verify exception-governance evidence against primary deadlines.',
    researcher:
      'The suite comparator maps every public-key purpose line by line, and the Federal PKI Profile Pair puts the classical Common Policy profile beside the draft PQC certificate profile.',
  },
  '/learn/healthcare-pqc': {
    architect:
      'Map long-retention clinical and biometric vaults against HNDL exposure, then separate hospital network TLS upgrades from constrained medical-device safety and firmware-update boundaries.',
    researcher:
      'The Biometric Vault Assessor and the Patient Privacy Mapper set data lifecycles that never expire against the HNDL window; the Device Safety Simulator models attacks on medical devices whose cryptography fails physically.',
    curious:
      'Fingerprints and genomes cannot be reissued; the module shows why health data is the clearest case of steal-now, read-later and how a hospital would plan its way out.',
  },
  '/learn/hsm-pqc': {
    architect:
      'Step through eight PKCS#11 PQC operations with the on-prem versus cloud comparison, then the nine-vendor comparison by PQC maturity, algorithms and FIPS validation, and the fleet sizing for ten enterprise use cases.',
    researcher:
      'Track CMVP and CAVP PQC validation status across HSM vendors in Step 4: it is the current record of which modules have validated ML-KEM and ML-DSA implementations.',
    ops: 'Plan the firmware migration from classical to PQC with dual partitions in Step 3 and size the fleet in Step 5: the two operations a PQC rollout adds to an HSM estate.',
    'cert-engineer':
      'Step 4 tracks CMVP and CAVP PQC validation status across HSM vendors — read it by stage: a CAVP validation of ML-KEM or ML-DSA is the prerequisite, not a module certificate.',
  },
  '/learn/hybrid-crypto': {
    developer:
      'Compare classical, PQC and hybrid key generation, run KEM encapsulation and hybrid signatures, generate the two root CAs and the hybrid X.509 formats, then the HPKE step, composed from PKCS#11 v3.2 mechanisms and shown beside the v3.3 draft composite KEM.',
    architect:
      'The certificate steps generate and compare the hybrid X.509 approaches with the IETF reference artifacts, and the signature-spectrum step compares concatenation, nesting and a local shared-binding model. Its checks do not implement published Silithium or prove non-separability; use versioned profiles, relying-party compatibility checks and implementation evidence for the production decision.',
    researcher:
      'The IETF reference artifacts in the certificate deep-dive and the three signature compositions with their non-separability properties are the material to check against the drafts.',
    ops: 'Generate the classical and PQC root CAs and the hybrid certificate formats: which one a relying party that only knows ECDSA still validates is the property your fleet needs during migration.',
    'cert-engineer':
      'Start with the “Hybrid in a validated module (IG D.S)” callout in the Learn tab, then Step 2 (hybrid KEM encapsulation and signing) and Step 5 (inspect the hybrid certificates against their IETF reference artifacts): they show which part is a tested primitive and which is composition built on top of it. Steps 6 and 7 (hybrid signature constructions, including the Silithium research proposal, and HPKE) are background for this role.',
  },
  '/learn/iam-pqc': {
    executive:
      'Audit eight IAM components by quantum risk and migration priority, and score Okta, Entra, PingFederate and ForgeRock across PQC dimensions: the vendors are on different timelines you have to track.',
    developer:
      'Migrate SAML and JWT signing to ML-DSA and compare signature sizes and headers, then simulate translating a PQC SAML assertion to classical RSA for legacy relying parties.',
    architect:
      'Design the phased roadmap across the five identity pillars in Step 5, with the AD, OpenLDAP and Entra vulnerability analysis in Step 3 behind it.',
    researcher:
      'The vendor scoring across PQC dimensions and the directory vulnerability analysis with HNDL exposure are explicit and repeatable; the token-migration step gives the signature sizes.',
    ops: 'The eight-component audit in Step 1 orders the work, and the legacy-translation step in Step 6 is what keeps old relying parties working during the cutover.',
    curious:
      'Every login token your systems issue is signed; the module shows which parts of an identity system a quantum computer would break and in what order to fix them.',
  },
  '/learn/iot-pqc': {
    developer:
      'Compare PQC algorithm RAM and cycle costs against device classes, sign and verify a firmware image with real ML-DSA and LMS signatures, and measure DTLS 1.3 and EDHOC handshakes with PQC on constrained links.',
    architect:
      'Certificate chain size and device identity, fleet key rotation and LPWAN airtime are the design constraints; the device-class comparison says which algorithms fit in memory for verifying versus signing.',
    researcher:
      'The constrained-device benchmarks, the handshake comparison and the LPWAN airtime model quantify what each algorithm costs a battery-powered device, with the source of every figure.',
    ops: 'Rotate keys across a device fleet, plan firmware signing for devices that cannot be patched easily later, and map the EU Cyber Resilience Act, EN 18031, US Cyber Trust Mark and UK PSTI duties.',
  },
  '/learn/kms-pqc': {
    architect:
      'Design the three-level key hierarchy (root KEK, zone KEK, DEK), compare ML-KEM envelope encryption with RSA-OAEP wrapping, explore the X25519 plus ML-KEM-768 combiner per provider, and write an AWS KMS policy that restricts key specs and key usage; no policy condition can require post-quantum TLS, which is a client setting.',
    researcher:
      'The envelope-encryption comparison and the hybrid combiner step are the primitives, and the KMIP v3.0 step maps PQC key types across providers.',
    ops: 'Plan PQC key rotation with provider-specific strategies and compliance windows in Step 4, and the KMIP operations in Step 5: the KMS is where every downstream key lives.',
    curious:
      'A key-management system holds the keys that protect everything else; the module shows how a data key is wrapped and rotated, and what changes when the wrapping key goes post-quantum.',
  },
  '/learn/mls-group-messaging': {
    developer:
      'TreeKEM, HPKE and a PKCS#11-backed OpenMLS provider: the workshop tool runs the ML-DSA-65 credential signing, the ML-KEM-768 node update step and the AES-128-GCM message encryption, then adds members to the ratchet tree.',
    architect:
      "Group key agreement that scales to thousands while signature keys stay in the HSM: the tool's Add, Remove and Update on the ratchet tree show how many nodes re-key per change.",
    researcher:
      "RFC 9420's TreeKEM and the post-quantum ciphersuites are shown with live primitives and the authoritative references; enable HSM mode to route them through softhsmv3.",
  },
  '/learn/merkle-tree-certs': {
    developer:
      'Build a Merkle tree from certificate leaves, generate and verify an inclusion proof, test tampering, compare handshake sizes against X.509 chains and simulate a CT log signing with ML-DSA-65.',
    architect:
      'The handshake-size comparison between traditional chains and Merkle Tree Certificates is the number that decides which post-quantum TLS ecosystem your edge can carry.',
    researcher:
      'The proof verification step and the size comparison are reproducible against the draft; the CT-log step shows the ML-DSA-65 signing that anchors the tree.',
  },
  '/learn/migration-program': {
    executive:
      'Build the roadmap with milestones on the regulatory deadlines for your countries, the stakeholder communication plan and the KPI tracker: the operating model that turns a mandate into shipped systems.',
    grc: 'The roadmap overlays framework deadlines on your milestones and the KPI tracker pulls live data; the execution checklist covers pre-migration, migration and validation, which is the evidence trail.',
    researcher:
      "The roadmap's deadlines come from the live compliance data and the KPI tracker scores from the migrate catalog, so both are checkable against their sources.",
    ops: 'The step-by-step execution checklist from pre-migration through validation is the runbook; the roadmap and KPI tracker are what the program office reports from.',
    curious:
      'A migration is a project with dates, people to tell and numbers to watch; the module builds each of the three in turn.',
  },
  '/learn/pqc-101': {
    executive:
      "Start here: why lattice, hash-based and code-based algorithms resist quantum computers, then the side-by-side algorithm comparison; 'harvest now, decrypt later' is the reason the deadline is today, not when the computer arrives.",
    grc: 'The algorithm comparison and the key-size step give the vocabulary every framework and mandate in this site uses; the ground floor for reading a compliance deadline.',
    developer:
      'Generate a real key pair with OpenSSL and see the size difference, then sign a message: the two operations your code will make with new algorithms.',
    architect:
      'The side-by-side comparison of classical and post-quantum algorithms with key and signature sizes is the first design input; the rest of the curriculum assumes it.',
    researcher:
      'The three algorithm families and the NIST standards are introduced with their security basis; the workshop generates real keys and signatures to measure.',
    ops: 'Generate a key pair and see the size difference in the third step: bigger keys and signatures are what change in your certificates, configs and logs.',
    curious:
      'Start here: what a quantum computer can and cannot break, why data captured today is at risk, and what the new algorithms are, in four short steps with a real key pair at the end.',
  },
  '/learn/network-security-pqc': {
    architect:
      'Simulate TLS-intercept proxy behavior with PQC certificate chains, design a quantum-safe zero-trust network access architecture, and analyse PQC payload sizes against TCP initial congestion windows.',
    researcher:
      'The initcwnd analysis and the DPI-with-larger-certificates simulation quantify what PQC handshakes do to inspection appliances; the vendor comparison across Cisco, Palo Alto, Fortinet, Juniper and Check Point records the schedules.',
    ops: 'Analyse NGFW cipher suites and the impact of enabling PQC, configure IDS/IPS rule categories for PQC traffic, and read the vendor roadmaps: the appliances migrate on different schedules you plan around.',
  },
  '/learn/os-pqc': {
    developer:
      'Audit the OS crypto components, then configure system-wide TLS policy on RHEL, Ubuntu and Windows, plan post-quantum SSH host keys with the sshd_config changes, and move RPM and DEB signing from RSA-4096 to ML-DSA-65.',
    architect:
      'FIPS 140-3 module PQC inclusion and the hybrid FIPS design in Step 5 decide what the platform layer can offer applications; the audit in Step 1 is the inventory.',
    researcher:
      'The FIPS 140-3 PQC inclusion analysis and the package-signing migration are the two areas where distribution support is still moving; the module records the current state.',
    ops: "System crypto-policies, sshd_config for ML-DSA host keys and package-signing keys are the three changes you roll out; Step 1's audit lists what each host runs today.",
  },
  '/learn/ops-quantum-impact': {
    ops: 'Score your operational exposure across nine criteria, then build the action plan from infrastructure inventory onward: certificate scaling, fleet upgrades, VPN and SSH key exchange and monitoring recalibration are rollout problems, and the plan treats them that way.',
  },
  '/learn/pki-enrollment-protocols': {
    developer:
      'EST (RFC 7030) and CMP (RFC 9810) enrollment with real OpenSSL 3.6 WASM crypto against an in-browser mock CA, including the KEM key update: the exchanges a client library implements.',
    architect:
      'The CMP KEM key update with an encrypted-certificate proof of possession is how enrollment works when the key cannot sign; the module shows both protocols against the same CA.',
    researcher:
      'Compare the EST and CMP enrollments of the same key against the RFCs, with the composite enrollment and certificate inspection steps the tool page defers to here.',
    ops: 'EST and CMP are how certificates get issued at scale; the module shows the requests and responses your enrollment endpoints will exchange with devices after the switch.',
  },
  '/learn/pki-workshop': {
    developer:
      'Create a CSR, generate a root CA, sign the CSR, inspect the certificate and issue a CRL, then compare with Merkle Tree Certificates and walk the RFC 8555 ACME issuance with an ML-DSA key.',
    architect:
      'The chain comparison with Merkle Tree Certificates and the storage, bandwidth and CPU model for migrating a PKI to PQC are the two design inputs after the five-step basics.',
    researcher:
      'The ACME (RFC 8555) issuance flow with a real ML-DSA key and the PKI migration cost model are the parts to reproduce; the session artifacts panel keeps what each step produced.',
    ops: 'Issue, inspect and revoke in the first five steps, then model storage, bandwidth and CPU for your PKI under PQC: the certificate operations you run, with their new sizes.',
  },
  '/learn/pqc-business-case': {
    executive:
      'See the six costing models diverge on one scenario, calculate the ROI, simulate breach costs today against quantum-enabled breaches, model the cost of delay and assemble the board brief: the funding case in five steps.',
    researcher:
      'The six costing models are stated with their assumptions and the breach simulator cites its baseline; the comparison shows how far estimates diverge on the same inputs.',
  },
  '/learn/pqc-candidates': {
    developer:
      'Sort and filter the nine signature on-ramp candidates by use case in Step 3, and read the cryptanalysis timeline: choosing the wrong scheme means migrating twice.',
    architect:
      'The Standardization Lifecycle step advances a candidate through the NIST rounds, and the Future Rounds Forecaster says where each is likely to land: the basis for not betting a design on one scheme.',
    researcher:
      'The animated visualisers for MPCitH, multivariate, isogeny and lattice families, the cryptanalysis timeline with every attack and reparameterization, and the worldwide map of KpqC, CACR and ISO/IEC tracks.',
    curious:
      'How a new cryptographic algorithm becomes a standard: pick a candidate and advance it through the rounds, watching what an attack does to it along the way.',
  },
  '/learn/pqc-governance': {
    executive:
      "Define roles and responsibilities, generate the policy templates and design the governance KPI dashboard for board reporting: without a policy naming owners, deadlines and exceptions, migration is everyone's job and no one's.",
    grc: 'The RACI step, the policy generator and the escalation-tier step that evaluates exception requests are the governance controls a framework expects, each producing an exportable artifact.',
    researcher:
      "The governance model's roles, policy structure and exception criteria are explicit and map to the Command Center tools the module hands off to.",
  },
  '/learn/pqc-risk-management': {
    executive:
      'Model when a cryptographically relevant quantum computer could arrive, build the risk register, assign treatments and read the residual risk: priority without waiting for a certainty that will never come.',
    grc: 'The register with likelihood and impact, the treatment step with residual risk, and the Compliance Gap Analysis against CNSA 2.0 and NIST IR 8547 deadlines are the risk artifacts an audit expects.',
    researcher:
      'The CRQC timeline scenarios are parameterised and the register is built from real threat data on this site; the heatmap method is explicit.',
    curious:
      "Nobody knows when a quantum computer will break today's encryption; the module shows how to decide what to fix first anyway, with a simple risk table.",
  },
  '/learn/pqc-testing-validation': {
    developer:
      'Run an active PQC readiness scan against simulated endpoints, build the interoperability matrix of client and server combinations and run the known-answer and functional tests against the SoftHSMv3 WASM engine.',
    architect:
      "Design the performance test plan comparing classical, hybrid and PQC, then compose the complete validation program from your migration scope: what 'PQC-working' rather than 'PQC-capable' has to prove.",
    researcher:
      'The TVLA side-channel assessment visualiser for ML-KEM and ML-DSA and the KAT runs against the WASM engine are the measurable parts; the passive tap classifier shows what discovery can see.',
    ops: 'The passive tap and SPAN classifier and the active endpoint scan are what you run on the network; the interoperability matrix says which client and server pairs complete.',
    'cert-engineer':
      'The TVLA side-channel assessment visualiser for ML-KEM and ML-DSA and the known-answer and functional tests against the SoftHSMv3 WASM engine separate what an implementation leaks from whether it computes the right answer.',
  },
  '/learn/platform-eng-pqc': {
    developer:
      'Inventory every cryptographic primitive in the CI/CD pipeline, compare OCI artifact signing tools by PQC readiness, and write the OPA and Kyverno rules that block quantum-vulnerable algorithm OIDs.',
    architect:
      "The Quantum Threat Timeline models HNDL risk per pipeline asset under different CRQC arrival years; the Policy-as-Code Enforcer is where the architecture's algorithm decisions become enforceable.",
    researcher:
      'The four-panel Crypto Posture Monitor (Prometheus metrics, SIEM queries, capacity) shows, with illustrative figures, what a pipeline posture view can and cannot tell you; the signing-tool comparison records current PQC readiness.',
    ops: 'The Crypto Posture Monitor and the container-signing migration are the operational pieces; the pipeline inventory in Step 1 finds the defaults nobody chose deliberately.',
  },
  '/learn/pqc-grc': {
    executive:
      'Assign each Key Risk Indicator to the board, the CISO or the operational level: a KRI that never reaches the board is a spreadsheet, and the cascade is what turns a SOC finding into a decision.',
    grc: 'Cascade the KRIs across the three levels, then triage the deferral exception register into the SOC suppression list, escalating what should not be suppressed: the GRC-to-SOC handoff, made auditable.',
  },
  '/learn/qkd': {
    architect:
      'Integrate QKD keys into TLS 1.3, IKEv2, MACsec and SSH as nonce or PSK material in Part 4, and use a QKD secret as SP 800-108 key material inside an HSM in Part 5: where QKD fits beside PQC rather than instead of it.',
    researcher:
      'The BB84 visual simulation, the error-correction and privacy-amplification post-processing and the worldwide deployment explorer are the reference; the HSM step runs the derivation over PKCS#11.',
  },
  '/learn/quantum-threats': {
    executive:
      'Calculate your migration deadline and when signing credentials must rotate, and track logical-qubit progress against what is needed to break elliptic curves: which algorithms Shor and Grover break is what separates risk from vendor hype.',
    grc: 'The Security Level Degradation step and the deadline calculators put a number on the exposure; the qubit tracker is the evidence line for a risk register entry.',
    developer:
      "See how quantum attacks reduce each algorithm's security level and compare two algorithms side by side: which of the primitives your code calls survive.",
    architect:
      'The full algorithm-versus-attack comparison and the credential-rotation calculator set the order in which key exchange and signatures have to move.',
    researcher:
      'The qubit tracker sets logical-qubit progress against the requirement to break ECC, and the degradation model states its assumptions; both are checkable against the sources cited.',
    ops: 'The two calculators, migration deadline and credential rotation, give the dates your certificate and key rotation plans have to meet.',
    curious:
      "How a quantum computer actually breaks today's encryption, which algorithms survive, and a calculator that turns it into a date for you.",
  },
  '/learn/research-quantum-impact': {
    researcher:
      'Score your quantum risk exposure across nine research-specific criteria, from long-lived data confidentiality to publication integrity, then build the action plan from data risk assessment to PQC publication practice.',
  },
  '/learn/slh-dsa': {
    developer:
      'Generate SLH-DSA key pairs across all twelve FIPS 205 parameter sets, sign in Pure and HashSLH-DSA modes, explore context strings and deterministic signing, and compare LMS, XMSS and SLH-DSA side by side.',
    architect:
      'The parameter explorer shows the size-versus-speed trade-off across the twelve sets, and the LMS/XMSS/SLH-DSA comparison says when a stateless scheme is worth its signature size.',
    researcher:
      'FIPS 205 §9.2 context strings for domain separation and the deterministic mode are explored directly; the Algorithm checks area replays eight published NIST ACVP sigVer cases, valid and invalid, through the in-browser engine, and keeps the sign-and-verify rows apart as functional round trips, not known-answer tests.',
    'cert-engineer':
      'Generate keys across all twelve FIPS 205 parameter sets and sign in Pure and HashSLH-DSA modes, then run the NIST sigVer sample under Algorithm checks (in Workshop Step 1, use Go to Algorithm checks): eight published ACVP cases that the engine must accept or reject exactly as NIST expects (the sign-and-verify rows there are functional round trips, not known-answer tests). Parameter set, interface, pure or pre-hash and deterministic mode are what an algorithm test has to name; the HashSLH-DSA Modes Learn step, What the lab tests, lists them with the IG 10.3.A self-tests and the CNSA 2.0 position.',
  },
  '/learn/sbom': {
    executive:
      'SPDX against CycloneDX mapped onto the NTIA minimum elements, then the Generation Tool Picker: the software inventory that vulnerability management, licensing and the CBOM all build on.',
    grc: "The NTIA minimum-elements mapping is the check for whether a supplier's SBOM is usable; the tool picker matches build artifact types to generators and formats.",
    developer:
      'Match your build artifact type to a generator and format in Step 2: the SBOM is what the CBOM and VEX triage read, so it has to come out of the build, not a spreadsheet.',
    architect:
      'SPDX or CycloneDX, and which generator per artifact type: the two decisions that make the dependency graph reusable downstream.',
    researcher:
      'Compare how SPDX and CycloneDX map onto the NTIA minimum elements and evaluate generator fidelity across build ecosystems before extending dependency graphs into CBOM and VEX analysis.',
    ops: 'Pick the generator per artifact type and keep the SBOM regenerated per build: it is the inventory that vulnerability triage with VEX closes the loop on.',
  },
  '/learn/secrets-management-pqc': {
    developer:
      'Classify secret types by HNDL exposure, compare Vault transit operations with an application-side ML-KEM envelope, and integrate PQC-safe secrets into Kubernetes, GitHub Actions and Terraform in the Pipeline Integration Lab.',
    architect:
      'The Rotation Policy Designer with automated TTL recommendations and the cloud provider comparison across AWS, Azure, GCP and Vault are the design decisions; a five-year rotation policy needs a plan now.',
    researcher:
      'The provider comparison records current PQC readiness of the secrets managers, and the Vault transit simulator compares the operations and their post-quantum sizes.',
    ops: 'The rotation policy designer and the pipeline integration steps are the operational changes; the classification step says which secrets go first.',
  },
  '/learn/secure-boot-pqc': {
    architect:
      'Analyse the UEFI PK, KEK and db hierarchy, explore TPM 2.0 key hierarchies with the hybrid RSA TPM plus ML-DSA approach, and design attestation flows for Measured Boot, TPM Quote and DICE.',
    researcher:
      'The vendor readiness comparison across AMI, Insyde, EDK2 and Dell and the live TPM 2.0 V1.85 key generation in the sandbox are the current state of firmware PQC; the TPM playground runs the commands.',
    ops: 'Walk the four-step ML-DSA-65 firmware signing migration from inventory onward: it is the rollout across the fleet, and the vendor comparison says which firmware can take it.',
    'cert-engineer':
      "Start with 'What the lab tests', inside 'ML-DSA-65 for Firmware Signature Migration' on the Learn tab: it separates the verifier on the device (algorithm tests) from the signer that holds the private key (module rules), and the SP 800-193 box after it covers the integrity checks around the signature. The UEFI PK, KEK and db hierarchy and the Measured Boot, TPM Quote and DICE attestation flows show where a PQC signature verifier sits in firmware; the vendor readiness comparison shows who ships one today.",
  },
  '/learn/skills-team-structure': {
    executive:
      'Convert the estate size into an FTE estimate (one delivery FTE per 500 instances, plus coordination roles this site adds), then build the Crypto Champion roster: who does the migration.',
    grc: "The Team Sizing Calculator and the champion roster with each champion's four readiness commitments are the staffing evidence behind the program's training and ownership controls.",
  },
  '/learn/soc-implementation-pqc': {
    grc: 'The five detection use cases (hybrid downgrade, crypto drift, certificate-lifecycle anomalies, signature integrity, theft of long-lived data) and the coverage planner are the monitoring controls to evidence; the readiness score across nine criteria is the gap.',
    architect:
      "The posture registry the detections depend on and the phased SOC implementation plan are the design work; the coverage planner sets each capability's target state.",
    ops: 'Plan coverage across the five detection use cases and score SOC readiness across nine criteria: a SOC that cannot detect hybrid downgrade misses a PQC incident even after a perfect migration.',
  },
  '/learn/standards-bodies': {
    executive:
      'Classify twelve organizations by type, scope and authority, then trace the chain from algorithm standard to certification program to compliance mandate: who requires what, where.',
    grc: "The Standards, Certification and Compliance chain and the five-region by four-type coverage grid are the map of which body's requirement applies in each jurisdiction; the scored scenarios test it.",
    researcher:
      'Twelve bodies with founding, scope and authority, the standard-to-certification-to-compliance chain and the regional grid: the reference for citing the right body.',
    ops: 'The regional coverage grid says which certification program a product in a given region has to hold; the scenarios show how to pick the right body for a question.',
    curious:
      'Who decides which cryptography is allowed, who checks products, and who makes rules: the module sorts the alphabet soup of organizations into three jobs and five regions.',
    'cert-engineer':
      'Optional orientation for this role, placed first on your path: the standard-to-certification-to-compliance chain separates who writes a standard, who certifies against it and who mandates it — the order in which a certificate should be read. The FIPS 140-3, ACVP, Common Criteria and EUCC modules that follow go into each scheme in depth.',
  },
  '/learn/stateful-signatures': {
    developer:
      'Explore LMS parameter sets and Merkle-tree structure, compare XMSS with LMS at equal security, simulate signing, key exhaustion and state loss, then generate real SLH-DSA keys over PKCS#11 for comparison.',
    architect:
      'The state-loss step shows the HSM refusing to rewind a key; the constraint behind it is that a reused one-time key voids the scheme, which decides where these keys may live. The Haystack coalition step shows distributed key control.',
    researcher:
      'The parameter explorer, the XMSS-versus-LMS comparison at equal security levels, and the Haystack coalition construction are the material to reproduce; the LMS tool runs cross-engine verification.',
    ops: 'The exhaustion run and the state-loss step show the operational failure mode and its control: state must be tracked correctly, forever, and the HSM refuses to let a backup restore it.',
    'cert-engineer':
      "Start with 'What the lab tests' on the Learn tab: a FIPS 140-3 certificate for a module that signs with LMS or XMSS rests on four kinds of check, and the algorithm tests are only the first. Simulate signing, key exhaustion and a state rollback the HSM refuses, then compare XMSS with LMS at equal security: state management is what a module signing under SP 800-208 has to get right. Step 4 replays NIST's published LMS verification samples.",
  },
  '/learn/tls-basics': {
    developer:
      'The TLS 1.3 handshake, certificates and cipher suites, then the simulator: choose a hybrid key share and an ML-DSA certificate and read every message in TXT and HEX, with the OpenSSL config that produced it.',
    architect:
      'The handshake is the prerequisite for every hybrid-PQC rollout; the simulator shows what a PQC certificate chain and a hybrid key share add to each connection.',
    researcher:
      'The simulator supports pure ML-DSA certificates and the IETF hybrid key shares; inspect the encodings against the drafts listed at the top of the tool.',
    ops: "Set the server side as your edge is configured and run the simulator: Config and the module's Apache, nginx, HAProxy and Caddy snippets are what you deploy.",
    curious:
      'The padlock in your browser is TLS; the module shows what happens in the handshake and what changes when the algorithms inside it go post-quantum.',
  },
  '/learn/trust-services-pqc': {
    executive:
      'A qualified signature made today may be evaluated in 2050: the Signature Longevity Calculator shows which parts degrade first, and the ETSI standards explorer shows what changed when PQC arrived.',
    grc: 'Use the Signature Longevity Calculator and the ETSI standards supersession explorer to audit eIDAS qualified-signature archival duties, re-timestamping evidence, and trust service provider conformity boundaries.',
    developer:
      'The longevity calculator sets how long a signature must remain evaluable; the ETSI TS 119 312 hybrid combinations step lists the algorithm pairings to implement.',
    architect:
      'Timestamping, proof of existence, long-term validation and re-timestamping are the mechanisms; the standards supersession explorer shows the same ETSI standard before and after it added post-quantum algorithms.',
    ops: 'The longevity calculator and the re-timestamping mechanism define the maintenance a long-lived signature archive needs; the ETSI hybrid table lists the combinations ETSI recommends.',
  },
  '/learn/vpn-pqc': {
    developer:
      'Step through IKEv2 in Classical, Hybrid and Pure PQC modes, and compare IKEv2, SSH, WireGuard and TLS 1.3 sizes and round trips.',
    researcher:
      'The protocol comparison of sizes, RTTs and features across IKEv2, SSH, WireGuard and TLS 1.3 is the measurement; the VPN simulator produces the packets.',
    ops: 'The IKEv2 modes are what your VPN configurations will carry; the simulator produces the strongSwan config.',
  },
  '/learn/ssh-pqc': {
    developer:
      'Compare SSH key exchange with curve25519, sntrup761 and mlkem768, then run an OpenSSH handshake with the host key type you choose.',
    researcher:
      'Key exchange and signature sizes for each SSH method are the measurement; the SSH simulator lists the messages and marks which runs are modeled.',
    ops: 'The SSH KEX comparison is what your SSH configurations will carry; the simulator and the config generator produce the sshd changes.',
  },
  '/learn/vendor-risk': {
    executive:
      'Select the products you run from the Migrate catalog, score the vendors on PQC readiness from real product data, and read the three scenarios: a critical vendor without a roadmap is the one to act on.',
    grc: 'Score vendors from product data rather than marketing pages, generate the contract clauses, and map dependencies across infrastructure layers; the FIPS-validation-gap scenario is the audit finding to look for.',
    researcher:
      "The scoring uses the migrate catalog's product records, so every score can be traced to a row with its evidence.",
    ops: 'Map vendor dependencies across your infrastructure layers in Step 4: the appliance vendors on your critical path are the ones whose roadmaps decide your cutover dates.',
  },
  '/learn/verification-closure': {
    executive:
      'Retire one classical asset through deprecate, remove, verify removed and close, plan which systems to verify with what proof per tier, and hand standing capabilities to permanent owners: done means proven, not ticketed.',
    grc: 'The Verification Coverage Planner sets the proof per tier, and the Closure & Handover Register records the transfer of standing capabilities: the closure evidence the Migration Verification tool collects.',
    ops: 'The Decommission Checklist is the runbook for retiring a classical asset; the coverage planner says which systems need observed-behavior proof and which a lighter check.',
  },
  '/learn/web-gateway-pqc': {
    developer:
      'Build a gateway architecture and mark the PQC upgrade points, compare terminate, passthrough, re-encrypt and split TLS under PQC, and calculate handshake sizes and bandwidth.',
    researcher:
      'The handshake-size and bandwidth calculation and the four termination patterns under PQC quantify what the edge pays; the product assessment records vendor readiness.',
    ops: 'Plan the certificate migration across edge nodes with a phased rollout and assess your gateway products against PQC readiness criteria: if the gateway breaks, every application behind it inherits the outage.',
  },
}

export function personaBlocksFor(route: string): PersonaBlockSet | undefined {
  const key = route === '/playground/cacp' ? '/playground/cacp-kmip' : route
  // eslint-disable-next-line security/detect-object-injection -- route is a literal from the calling component
  return PERSONA_BLOCKS[key]
}
