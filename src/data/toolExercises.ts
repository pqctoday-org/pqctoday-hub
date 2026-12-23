// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Round 9, wave 2 (2026-09-19) — "Try it" under a Playground tool: one to
 * three questions answerable from the tool's own controls and output, with
 * feedback that names the concept. Keyed by tool id; rendered by
 * shared/ToolExercise below the tool. Written during the playground sittings
 * from each tool's rendered controls (label dump at 4.97.0); a question must
 * be answerable by using the tool, not by reading its summary.
 * toolExercises.test.ts pins ids, option counts and reasons.
 */
import type { StepExercise } from '@/data/stepExercises'

export const TOOL_EXERCISES: Record<string, StepExercise[]> = {
  'slh-dsa': [
    {
      prompt: 'Sign the same message with SHA2-128s and then a 128f variant. What changes?',
      options: [
        'The signature size and signing time',
        'The public key size only',
        'Nothing — the variants are aliases',
      ],
      answer: 0,
      why: 'The s and f variants trade signing speed for signature size at the same security level; the key sizes stay tiny in both.',
    },
  ],
  'lms-hss': [
    {
      prompt:
        'A signing device used leaf 12 after its backup was taken. Why is restoring that old signing state unsafe?',
      options: [
        'The restored counter can assign leaf 12 a second time',
        'The backup format is not supported',
        'The token deletes the public key',
      ],
      answer: 0,
      why: 'Each LM-OTS key signs one message. If the next unused leaf cannot be established safely, retire the signing key. Existing signatures can still be verified with its public key.',
    },
  ],
  'hybrid-encrypt': [
    {
      prompt: 'In the six steps, where do the X25519 secret and the ML-KEM-768 secret meet?',
      options: [
        'In the HKDF-SHA-256 combiner that derives the 32 B session key',
        'They are XORed on the wire',
        'Only the ML-KEM secret is used; X25519 is a fallback',
      ],
      answer: 0,
      why: 'In this exercise both shared secrets feed the combiner. A matching output demonstrates agreement for this sample. A deployed protocol also needs the specified input order, context binding, peer authentication and downgrade handling.',
    },
  ],
  'envelope-encrypt': [
    {
      prompt:
        'Compare the RSA-2048 and ML-KEM-768 runs: how many steps does the ML-KEM path add before the AES wrap?',
      options: ['Two: encapsulate, then a KDF', 'None — ML-KEM wraps the DEK directly', 'Five'],
      answer: 0,
      why: 'A KEM produces a shared secret rather than wrapping a chosen key, so a KDF turns that secret into the wrapping key before AES-KW, AES-KWP or AES-GCM runs.',
    },
  ],
  'cloud-kms-key-exchange': [
    {
      prompt: 'Run AWS KMS, Classical import. What does the measured wrapped blob consist of?',
      options: [
        'An RSA-OAEP part the size of the RSA modulus, then an AES-KWP part for the key',
        'An ML-KEM ciphertext followed by an AES-GCM tag',
        'A single RSA signature over the key',
      ],
      answer: 0,
      why: 'CKM_RSA_AES_KEY_WRAP wraps a temporary AES key with RSA-OAEP and then wraps the target key with AES-KWP under it, so the run shows the modulus size plus a short AES-KWP part. Both parts rest on RSA, so the wrap is not quantum-safe.',
    },
  ],
  'token-migration': [
    {
      prompt:
        'Sign a token with RS256 and then with an ML-DSA variant. What in the Size Impact Analysis grows most?',
      options: [
        'The signature segment of the JWT',
        'The payload claims',
        'The header alg value only',
      ],
      answer: 0,
      why: 'ML-DSA signatures are kilobytes rather than hundreds of bytes, which is why the CBOR/CWT alternative and header limits matter.',
    },
  ],
  'tee-channel': [
    {
      prompt:
        'After Execute, which key is generated as the attestation key in the PKCS#11 call log?',
      options: ['An ML-DSA-65 key', 'An RSA-2048 key', 'An AES-256 key'],
      answer: 0,
      why: 'The enclave proves its identity with an ML-DSA-65 attestation signature; ML-KEM does the key agreement and AES is the key wrapped across the channel.',
    },
  ],
  'firmware-signing': [
    {
      prompt:
        'The signing configuration says "pure mode, no caller pre-hash". In a CMS SignedData that uses signed attributes, what does RFC 9882 say the ML-DSA signer is given?',
      options: [
        'The DER encoding of the signed attributes, which include a message-digest attribute holding the hash of the content',
        'A HashML-DSA digest of the firmware image, computed by the caller',
        'The whole firmware image, because CMS never uses signed attributes with ML-DSA',
      ],
      answer: 0,
      why: 'RFC 9882 section 3.2: with signed attributes, pure ML-DSA signs the complete DER encoding of the signedAttrs value, which must include a content-type and a message-digest attribute. That is why section 3.1 sees no benefit in HashML-DSA for CMS: the data to be signed is already small. Without signed attributes the signer is given the content itself, which is what this demo does with its short manifest text.',
    },
  ],
  'kdf-derivation': [
    {
      prompt: 'What binds the derived session key to its purpose in the SP 800-108 step?',
      options: [
        'The label and context inputs',
        'The length of the QKD key',
        'The REST endpoint URL',
      ],
      answer: 0,
      why: 'Counter-mode KBKDF mixes a label and a context into each derivation, so the same master secret yields different keys for encryption, MAC and IV without them colliding.',
    },
  ],
  'hsm-capacity': [
    {
      prompt:
        'A workload consumes one nominal device under the assumed rates. At 70% target utilisation and N+1, how many devices does the model require per site?',
      options: [
        'Three: round 1 ÷ 0.70 up to two, then add one local spare',
        'Two: add a spare before accounting for headroom',
        'One: the utilisation target changes only the display',
      ],
      answer: 0,
      why: 'Sum assumed device-time shares, divide by the target utilisation, round up, then apply local redundancy. This is a fictional shared-time model, not measured hardware capacity.',
    },
  ],
  'hybrid-sigs': [
    {
      prompt:
        'In this sample, which construction verifies BOTH raw-message component signatures independently?',
      options: ['Concatenation', 'Shared-binding model', 'All three equally'],
      answer: 0,
      why: 'In this sample concatenation verifies both raw-message components. Nesting verifies the EC component alone, but its ML signature covers message plus EC signature. The local shared-binding model has separate observed component checks; one replacement experiment is not a proof of non-separability or published Silithium security.',
    },
  ],
  'cacp-kmip': [
    {
      prompt:
        'In the Policy tab, change the disposition for RSA-3072. Where do you see the effect?',
      options: [
        'In Operate, where the next operation uses the policy-selected algorithm',
        'Only in the glossary',
        'Nowhere until the page is reloaded',
      ],
      answer: 0,
      why: 'Crypto agility here is a policy decision: the control plane picks the algorithm per operation from the active policy, and Migration Estate shows which labels move.',
    },
  ],
  'vpn-sim': [
    {
      prompt:
        'Run IKE_SA_INIT in Hybrid mode with fragmentation off and a small MTU. What does the wire capture show?',
      options: [
        'IKE_SA_INIT cannot fragment, so the oversized key share fails the exchange',
        'The packet is silently truncated',
        'The tunnel falls back to classical',
      ],
      answer: 0,
      why: 'RFC 7383 fragmentation applies after IKE_SA_INIT, so a hybrid ML-KEM key share that exceeds the MTU is exactly the problem RFC 9370 intermediate exchanges address.',
    },
  ],
  'pqc-ssh-sim': [
    {
      prompt:
        'You select ssh-mldsa-65. What else must you check before treating the displayed telemetry as an executed SSH handshake?',
      options: [
        'The selected key exchange and host-key combination ran on the embedded OpenSSH build',
        'The host-key label alone proves the complete handshake ran',
        'A modeled signature size proves the peer accepted the key',
      ],
      answer: 0,
      why: 'The embedded build supports specific combinations. Read the run result and its engine label. A modeled trace can illustrate sizes and steps, while an executed handshake can show what those two sample peers negotiated.',
    },
  ],
  'tls-simulator': [
    {
      prompt:
        'Choose X25519MLKEM768 as the key share and mldsa65 as the signature, then press Run handshake. Where does the certificate chain size appear?',
      options: [
        'In the TXT and HEX views of the server Certificate message',
        'In Config only',
        'It is not shown',
      ],
      answer: 0,
      why: 'The handshake transcript shows each message with its bytes; a PQC certificate chain is what makes the Certificate message grow, not the key share.',
    },
  ],
  'tpm-playground': [
    {
      prompt:
        'Track T5 says pure ML-DSA must see the whole message. What TPM command difference does that produce?',
      options: [
        'Streaming commands replace a single hash-and-sign call',
        'The TPM refuses messages over 1 KB',
        'Signing needs a second key',
      ],
      answer: 0,
      why: 'A pure (non-pre-hash) signature is computed over the message itself, so the TPM has to be fed the message in a sequence rather than a 32 B digest.',
    },
  ],
  'mls-group-messaging': [
    {
      prompt: 'Add a third member to the group. Which nodes re-key?',
      options: [
        "The nodes on Alice's path, from her own leaf to the root",
        "Every leaf in the tree, including the new one and Bob's leaf",
        'Only the root node, which every member of the group shares',
      ],
      answer: 0,
      why: "A Commit with a path gives fresh keys to the committer's leaf and path, here Alice's. That is why the work grows with the logarithm of the group size.",
    },
  ],
  'suci-flow': [
    {
      prompt: 'Switch to the IMSI-catcher view during the SUCI steps. What does the catcher see?',
      options: [
        'An ephemeral ciphertext, never the SUPI',
        'The SUPI in the clear',
        'The home network private key',
      ],
      answer: 0,
      why: 'SUCI conceals the permanent identifier with the home network public key (Profile A: Curve25519 and AES-128), so a radio observer sees only a fresh encryption each time.',
    },
  ],
  'rng-demo': [
    {
      prompt: 'Generate 64 B from Timestamp LCG. Why can the next output be predicted?',
      options: [
        'An LCG is a deterministic recurrence seeded from the clock',
        'The bytes are all zero',
        'It reuses the Web Crypto output',
      ],
      answer: 0,
      why: 'A linear congruential generator has a small internal state and a fixed step; once a few outputs are known, every later one follows, which no cryptographic use can tolerate.',
    },
  ],
  // Entropy remediation P0 cleanup (2026-09-24): the three entries below were
  // rewritten against the grouped checks and the assumption-driven combining
  // verdict (workshop/sourceAssessment.ts); outcomes checked against the code.
  'entropy-test': [
    {
      prompt:
        'Load Repeating Pattern and run the checks. Which SP 800-90B health test signals a failure, and why?',
      options: [
        'Adaptive Proportion — one value keeps recurring, though never back-to-back',
        'Repetition Count — the same byte repeats in a row',
        'Neither — health tests only look at the bit balance',
      ],
      answer: 0,
      why: 'No byte of 0xDEADBEEF repeats consecutively, so Repetition Count (built for a stuck source, SP 800-90B §4.4.1) stays quiet. Adaptive Proportion counts how often a value recurs within a window (§4.4.2) and signals it: the 1,024 B sample fills two full 512-sample windows, and 0xDE recurs 128 times in each against the cutoff of 13 in SP 800-90B Table 2 (H = 8).',
    },
  ],
  'qrng-demo': [
    {
      prompt:
        'The simulated QRNG and CSPRNG samples both pass the displayed checks. What can you infer about their sources?',
      options: [
        'Those output checks do not identify a quantum noise source',
        'The Simulated QRNG scores far higher',
        'The CSPRNG fails monobit',
      ],
      answer: 0,
      why: 'The page says the simulated QRNG sample is crypto.getRandomValues() output, the same kind as the CSPRNG. Output checks could not separate a real QRNG from a working CSPRNG either: they describe output, not the noise source SP 800-90B assesses.',
    },
  ],
  'source-combining': [
    {
      prompt:
        'Load the "Stuck source, detected" counterexample. Source B is healthy — what is the verdict, and why?',
      options: [
        'Not enough evidence — only Source B is credited, short of the entropy needed, and neither source is validated',
        'Consistent with the stated assumptions — Source B carries the construction',
        'Construction is unsafe — Source A is all zeros',
      ],
      answer: 0,
      why: 'The raw-sample health tests catch Source A and exclude it (SP 800-90C §3.1 item 4.a.1). Source B alone is credited 256 bits, below the 3s/2 = 384 bits needed to instantiate a 256-bit DRBG (§2.6 item 11), and output of non-validated entropy sources is only used as a personalization string or additional input (§2.6 item 2).',
    },
  ],
  'drbg-demo': [
    {
      prompt:
        'Instantiate the HMAC_DRBG, Generate twice, then Reseed. What changes in the Internal State Tracker?',
      options: [
        'Key and V ratchet on each Generate and take fresh entropy on Reseed',
        'Only the output length changes',
        'The state resets to zero',
      ],
      answer: 0,
      why: 'SP 800-90A defines the three phases: instantiate seeds Key and V, generate ratchets them forward, reseed injects new entropy so a state compromise does not last.',
    },
  ],
  'pki-workshop': [
    {
      prompt: 'After Step 3 issues the certificate, what does Step 5 produce for the Root CA?',
      options: ['An empty CRL signed by the CA key', 'A second root certificate', 'A CSR'],
      answer: 0,
      why: 'Revocation is published as a CRL signed by the issuing CA; with nothing revoked yet the list is empty but still valid and signed.',
    },
  ],
  'hybrid-certs': [
    {
      prompt:
        'For these sample formats, which one lets an ECDSA-only verifier check the primary classical signature while ignoring a noncritical alternative signature extension?',
      options: [
        'Alt-Sig / Catalyst (ECDSA + ML-DSA)',
        'Pure PQC (ML-DSA-65)',
        'Pure PQC KEM (ML-KEM-768)',
      ],
      answer: 0,
      why: 'An ECDSA verifier can validate the classical path when the usual trust and policy checks pass. Checking the alternative signature requires a capable verifier. An unknown critical extension would require rejection.',
    },
  ],
  'merkle-proof': [
    {
      prompt:
        'Build the tree from 8 leaves and generate an inclusion proof. How many hashes does the proof carry?',
      options: ['Three — one sibling per level', 'Eight — every leaf', 'One — the root'],
      answer: 0,
      why: 'This balanced eight-leaf tree has three levels above a leaf, so its proof carries three sibling hashes. The verifier also needs the leaf position, tree size and an authenticated root. Uneven trees can have different proof lengths.',
    },
  ],
  'cert-capacity': [
    {
      prompt:
        'Shorten the leaf renewal interval without changing certificate count or full-handshake rate. Which estimate grows?',
      options: [
        'Annual leaf issuance storage, because more leaf certificates are issued per year',
        'Certificate-related payload per full handshake',
        'Transmitted chain size',
      ],
      answer: 0,
      why: 'Annual issuance uses leaf count × certificate bytes × 365 ÷ renewal days, without rounding renewals first. Chain size and payload per full handshake do not depend on renewal interval. Retained archives are outside this estimate.',
    },
  ],
  'digital-id': [
    {
      prompt: 'Try to issue the University diploma before the PID. What happens?',
      options: [
        'It requires the PID first',
        'It issues with a warning',
        'It issues a temporary ID',
      ],
      answer: 0,
      why: 'Attestations are bound to the wallet holder identified by the PID; the issuer step says "requires PID", which is the EUDI trust order.',
    },
  ],
  'bitcoin-flow': [
    {
      prompt: 'In Generate Source Key, where does the secp256k1 private key live?',
      options: [
        'Inside the softhsmv3 token; it never leaves',
        'In the browser tab as hex',
        'On the blockchain',
      ],
      answer: 0,
      why: 'The key is created by the HSM CSPRNG and used through PKCS#11; only the public key and signatures come out, which is the custody model the later steps build on.',
    },
  ],
  'solana-flow': [
    {
      prompt: 'Why does the flow call Ed25519 a post-quantum liability?',
      options: [
        'Its public key is on-chain, and a large quantum computer recovers the private key from it',
        'It uses SHA-1',
        'Its signatures are too small',
      ],
      answer: 0,
      why: "Ed25519 is an elliptic-curve scheme; Shor's algorithm breaks it, and every exposed public key is already there to attack.",
    },
  ],
  'hd-wallet': [
    {
      prompt: 'From 256 bits of entropy, how many BIP39 words does the mnemonic have?',
      options: ['24', '12', '32'],
      answer: 0,
      why: 'BIP39 encodes 11 bits per word plus a checksum: 128 bits give 12 words, 256 bits give 24.',
    },
  ],
  'openssl-studio': [
    {
      prompt:
        'In the Workbench, change the key algorithm and watch the Command Preview. What is the studio teaching?',
      options: [
        'That the openssl invocation is the real artifact; the form only writes it',
        'That the form replaces the command line',
        'That keys are generated on a server',
      ],
      answer: 0,
      why: 'Every field maps to a flag in the preview, so what you learn transfers to a terminal; lesson L10 does the same for the config file.',
    },
  ],
  'pki-enrollment': [
    {
      prompt: 'Why does the ML-KEM key update use an encrypted-certificate proof of possession?',
      options: [
        'A KEM key cannot sign, so possession is proved by decrypting the certificate',
        'ML-KEM signatures are too large',
        'CMP requires it for every key',
      ],
      answer: 0,
      why: 'RFC 9810 encrCert POP: the CA encrypts the new certificate to the KEM public key, and only the holder of the private key can recover it.',
    },
  ],
  'email-signing': [
    {
      prompt:
        'Run Encrypt + Decrypt with ML-KEM-768. Which CMS structure carries the recipient key material?',
      options: ['AuthEnvelopedData with a KEMRecipientInfo', 'SignedData', 'A PKCS#12 bundle'],
      answer: 0,
      why: 'RFC 9629 adds KEMRecipientInfo so a KEM replaces RSA key transport inside CMS; signing stays in SignedData.',
    },
  ],
  'api-security-jwt': [
    {
      prompt: 'Create a Nested JWT in Step 3. Who validates what?',
      options: [
        'Classical verifiers process the inner ES256 token; PQC verifiers validate the outer ML-DSA-65 one',
        'Both verifiers must validate both',
        'Only the outer signature counts',
      ],
      answer: 0,
      why: 'Nesting wraps the whole inner token as the payload of an outer PQC-signed token, which is the backward-compatible migration pattern beside the composite algorithm.',
    },
  ],
}
