// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Scenario-based challenge questions for PQC 101.
 *
 * Each scenario presents a real-world decision context and asks the learner
 * to reason about urgency, algorithm selection, or migration strategy.
 * Used by PQC101Exercises for the advanced "Apply It" section.
 */

export interface ScenarioQuestion {
  /** Short title for the scenario card */
  title: string
  /** The situation description */
  scenario: string
  /** What the learner must decide */
  question: string
  /** Correct answer with justification */
  answer: string
  /** Urgency level — colours the card border */
  urgency: 'critical' | 'high' | 'medium'
  /** Industry tag */
  industry: string
}

export const SCENARIO_QUESTIONS: ScenarioQuestion[] = [
  {
    title: 'Hospital Record Archive',
    scenario:
      'A hospital sends patient records to a long-term archive over network connections whose session keys are established using RSA or ECDH. In this example, the records must stay confidential for decades.',
    question:
      'Should the hospital move its archive connection key establishment to PQC now, or wait until a sufficiently large, fault-tolerant quantum computer exists?',
    answer:
      "Move now. Because the records must remain secret for decades, an adversary running a harvest now, decrypt later (HNDL) attack could record today's network traffic and decrypt it if a sufficiently large, fault-tolerant quantum computer is built later. The hospital should migrate key establishment to ML-KEM (FIPS 203), often starting with a hybrid TLS 1.3 group such as those in RFC 10024. Any traffic already recorded by an adversary cannot be re-protected after the fact.",
    urgency: 'critical',
    industry: 'Healthcare',
  },
  {
    title: 'Firmware Signing for IoT Devices',
    scenario:
      'A device manufacturer signs firmware updates for embedded IoT sensors using ECDSA P-256. The sensors have a 15-year field lifetime and cannot receive key-exchange algorithm updates — only firmware signature verification logic can be patched via OTA.',
    question:
      'Which PQC signing algorithm should the manufacturer adopt for new firmware releases, and why?',
    answer:
      'The sensors stay in the field for 15 years, so their firmware signatures must resist Harvest Now, Forge Later (HNFL) forgery. Choose stateful LMS (NIST SP 800-208) if the manufacturer can strictly track the signing state in a hardware security module (HSM); otherwise choose ML-DSA (FIPS 204). Stateful hash-based LMS or XMSS (NIST SP 800-208) is approved in CNSA 2.0 specifically for firmware and software signing and offers fast verification, compact signatures (about 1–3 KiB for common single-tree LMS settings) and small public keys (about 48–68 B). That suits constrained bootloaders, provided the manufacturer tracks the signing state strictly in an HSM so that a one-time signing index is never reused across builds or backups. SLH-DSA (FIPS 205) also rests only on the security of hash functions (BSI TR-02102-1 section 5.3.4; FIPS 205 section 1.1) and keeps no state, so there is no index to reuse. Its signatures are larger (7,856 B to 49,856 B, or 7.7–48.7 KiB), and CNSA 2.0 does not approve it. ML-DSA (FIPS 204) is a strong stateless alternative (3,309 B signature for ML-DSA-65; 4,627 B for CNSA 2.0 ML-DSA-87) where module-lattice assumptions and larger public keys fit flash and policy budgets.',
    urgency: 'high',
    industry: 'IoT & Automotive',
  },
  {
    title: 'TLS Certificate Authority Migration',
    scenario:
      'A private CA issues X.509 certificates with 2-year validity for internal services. The CA root has a 20-year validity. The security team is planning its PQC migration roadmap.',
    question:
      'Which component — the CA root certificate, intermediate CA certificates, or end-entity certificates — is most urgent to migrate to PQC signing, and why?',
    answer:
      'The Certificate Authority (CA) root certificate is the first priority. Its 20-year validity window means a root signed today with classical ECDSA could still be trusted long enough to face forgery if a sufficiently large, fault-tolerant quantum computer is built before it expires. Intermediate CAs (typically 5 to 10 years) come next, followed by 2-year end-entity certificates. All three belong on the migration roadmap, moving signing to ML-DSA (FIPS 204). In parallel, the servers using those certificates should move their TLS key establishment to ML-KEM (FIPS 203) to protect connections against HNDL.',
    urgency: 'critical',
    industry: 'Finance & Banking',
  },
  {
    title: 'Classified Document Archive',
    scenario:
      'A government agency transmits sensitive reports over network links whose session keys are established with RSA-4096, while the reports themselves are encrypted with AES-256. An adversary is suspected of recording that encrypted traffic under an HNDL program.',
    question:
      'RSA-4096 uses a much larger key than RSA-2048. Does a bigger RSA key buy meaningful extra time against a sufficiently large, fault-tolerant quantum computer?',
    answer:
      "No. Shor's algorithm still solves integer factoring efficiently for larger RSA key sizes on a sufficiently large, fault-tolerant quantum computer, so moving from RSA-2048 to RSA-4096 does not solve the quantum threat. The agency should move new key establishment to ML-KEM (FIPS 203). AES-256 used to encrypt the data itself stays, since NIST IR 8547 does not expect a transition away from symmetric ciphers and CNSA 2.0 keeps AES-256.",
    urgency: 'critical',
    industry: 'Government & Defense',
  },
  {
    title: 'Blockchain Wallet Key Management',
    scenario:
      "A cryptocurrency exchange holds customer funds in wallets secured by secp256k1 ECDSA keys (the same curve used by Bitcoin and Ethereum). Funds in 'exposed' addresses (where the public key is on-chain) are particularly vulnerable.",
    question:
      'Why would exposed on-chain public keys be more immediately vulnerable to a sufficiently large, fault-tolerant quantum computer than unexposed (P2PKH) addresses?',
    answer:
      "A P2PKH address only reveals a hash of the public key until the first spend, and a sufficiently large, fault-tolerant quantum computer cannot recover a private key from that hash alone. Once a transaction is broadcast or an address reuses its public key, such as in exchange hot wallets, the public key is visible on-chain permanently. A sufficiently large, fault-tolerant quantum computer running Shor's algorithm against a known secp256k1 public key could recover the private key directly. Exposed public keys therefore create a risk of key recovery and forged transactions if such a computer is built, rather than a decryption risk. Exchanges should plan their move to post-quantum custody solutions before that happens.",
    urgency: 'high',
    industry: 'Blockchain & Crypto',
  },
]
