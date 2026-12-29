// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'access-control',
    id: 'difference-key-custodian-regular-system-administrator',
    question: 'What is the difference between a key custodian and a regular system administrator?',
    answer: [
      'A regular system administrator manages daily system operations, maintenance, and personnel without handling cryptographic keys, whereas a key custodian distributes and loads key material.',
      'NIST SP 800-130 defines system administrators as responsible for personnel, daily operation, training, maintenance, and management of a key management system other than its keys.',
      'By contrast, NIST SP 800-130 designates a key custodian to distribute or load keys or key splits, which are partial key shares, into a cryptographic module.',
      'Organizations use key custodians to enforce multi-party control and key splitting so no single person holds complete secret keys.',
    ],
  },
  {
    section: 'backup-and-dr',
    id: 'happens-backup-smart-cards-fail-read-after',
    question: 'What happens if backup smart cards fail to read after years in a vault?',
    answer: [
      'Recovery remains possible if enough readable smart cards survive to meet the quorum, which is the minimum number required, but fewer readable cards can cause permanent loss.',
      'Entrust documents that an Administrator Card Set uses N smart cards where a smaller quorum of K cards authorizes recovery and replacement operations.',
      'Entrust states that if one card is damaged, administrators replace the set using a working quorum, because losing further cards can prevent recreating the Security World.',
      'To catch unreadable media before an outage, NIST SP 800-34 advises testing backups regularly to confirm files can be retrieved without errors or lost data.',
    ],
  },
  {
    section: 'backup-and-dr',
    id: 'aws-cloudhsm-let-organization-export-wrapped-custody',
    question:
      'Does AWS CloudHSM let an organization export a wrapped custody key to an on-premises HSM for disaster recovery?',
    answer: [
      'Yes, AWS CloudHSM lets an organization export a wrapped, meaning encrypted, key for external use, though native cluster backups stay inside AWS.',
      'Amazon Web Services states that CloudHSM stores cluster backups in a service-controlled Amazon S3 bucket in the same region and restores them to CloudHSM clusters.',
      'Amazon Web Services documents that exporting a key requires its extractable attribute to be enabled, because non-extractable keys cannot be exported under any circumstance.',
      'Amazon Web Services explains that the CloudHSM CLI key wrap command exports an encrypted key copy to a file that must be unwrapped using the same wrapping key.',
    ],
  },
  {
    section: 'backup-and-dr',
    id: 'you-back-up-private-key-from-hsm',
    question:
      'How do you back up a private key from an HSM if the hardware never lets it leave in plaintext?',
    answer: [
      'A hardware security module backs up a private key by encrypting, or wrapping, it inside hardware before exporting the ciphertext or cloning it to another authorized module.',
      'In OASIS PKCS #11 version 3.0, C_WrapKey encrypts a private or secret key when the wrapping key allows wrapping and the target key is marked extractable.',
      'NIST SP 800-57 Part 1 states that approved key wrapping protects distributed keying material from disclosure or modification using a separate key-wrapping key.',
      'Thales documents that Luna hardware security modules clone keys between partitions that share the same cloning domain, which is a shared security boundary secret.',
    ],
  },
  {
    section: 'backup-and-dr',
    id: 'security-teams-run-live-recovery-drills-instead',
    question:
      'Why do security teams run live recovery drills instead of only checking backup checksums?',
    answer: [
      'Live recovery drills verify that people, procedures, and alternate hardware can actually restore operations, whereas static file checks cannot prove end-to-end recoverability.',
      'NIST SP 800-34 Rev. 1 explains that testing validates recovery capabilities, training prepares recovery personnel for activation, and exercises uncover hidden planning gaps.',
      'NIST SP 800-34 Rev. 1 also directs testing backups at the alternate site to confirm that the site supports the exact backup configuration the organization implemented.',
      'Drills also check whether restoration meets the Recovery Time Objective, which is the maximum time a system can stay unavailable before unacceptable impact.',
    ],
  },
  {
    section: 'backup-and-dr',
    id: 'organization-verify-cold-storage-seed-backups-valid',
    question:
      'How can an organization verify that cold-storage seed backups are valid without typing them into an online computer?',
    answer: [
      "Cold-storage seed backups can be verified offline by entering the recovery words directly into a hardware wallet's built-in backup check mode.",
      "Trezor states that its Check backup feature compares the recovered wallet backup with the one saved in the device's own storage.",
      'Trezor notes that the device screen confirms whether the backup matches or displays an error if the written words are wrong.',
      'For split multi-share backups stored in separate locations, Trezor supports staggered entry so operators can disconnect the device between locations without bringing shares together.',
    ],
  },
  {
    section: 'backup-and-dr',
    id: 'writing-seed-phrase-stamped-steel-safer-storing',
    question:
      'Is writing a seed phrase on stamped steel safer than storing HSM backup tokens in a vault?',
    answer: [
      'Neither option is safer in every dimension, because stamped steel excels at physical durability while hardware security module tokens enforce built-in cryptographic access controls.',
      'Trezor states that stainless steel backups prevent fire, water, and corrosion damage, while Shamir backup splits a recovery seed into threshold shares to counter theft and loss.',
      'By contrast, Entrust documents that hardware security module smart card sets require a K-of-N quorum of role holders and optional passphrases to authorize key loading.',
      'However, Entrust warns that damaging too many smart cards can prevent recreating the Security World, making hardware tokens dependent on surviving media and compatible modules.',
    ],
  },
  {
    section: 'backup-and-dr',
    id: 'thales-luna-hsm-7-blue-red-ped',
    question:
      'On Thales Luna HSM 7, how do blue and red PED keys work when cloning keys to a backup HSM?',
    answer: [
      'On Thales Luna HSM 7, blue PIN Entry Device (PED) keys authenticate the Security Officer role, while red PED keys carry the shared cloning domain secret.',
      'Thales documents that initializing a Luna Backup HSM 7 requires blue HSM Security Officer PED keys for the administrative role and red Domain PED keys.',
      "Thales states that backing up a partition uses the source partition's red Domain PED key to initialize the matching cloning domain on the backup partition.",
      'Thales explains that keys can only clone or restore between partitions that share that exact cloning domain, while blue Partition Security Officer keys log in to existing backups.',
    ],
  },
  {
    section: 'backup-and-dr',
    id: 'yubihsm-2-handle-institutional-key-backup-restore',
    question:
      'Can a YubiHSM 2 handle an institutional key backup and restore workflow using wrap keys, or is it too limited?',
    answer: [
      'YubiHSM 2 supports encrypted key backup and restore using wrap keys and split shares, but its small storage capacity limits large institutional deployments.',
      'Yubico documents backing up objects by importing a wrap key into primary and backup devices, then exporting and importing encrypted objects under that wrap key.',
      "Yubico states that an AES-CCM wrap key can be split and restored using Shamir's Secret Sharing, and YubiHSM 2 FIPS firmware 2.4.1 is FIPS 140-3 Level 3 validated.",
      'However, Yubico states that any YubiHSM 2 device stores at most 256 objects whose combined size cannot exceed 126 kilobytes.',
    ],
  },
  {
    section: 'destruction-and-decommissioning',
    id: 'before-shipping-dead-hsm-back-vendor-rma',
    question:
      'Before shipping a dead HSM back to the vendor for RMA, how can an organization prove its keys were wiped?',
    answer: [
      'If an HSM is too broken to confirm erasure, wiping cannot be proved, so the fallback is physical destruction or certified destruction by a service or the vendor.',
      'NIST SP 800-88 Rev. 2 states that physical destruction may be the only option when media fails and clear or purge sanitization techniques cannot be effectively applied.',
      'Entrust states that if an HSM malfunctions so erasure cannot be determined, the customer must consult its security procedures to decide whether to destroy the module.',
      'Entrust notes two paths: hire a data destruction service that issues a certificate of data destruction, or return the decommissioned HSM to Entrust for secure destruction.',
    ],
  },
  {
    section: 'destruction-and-decommissioning',
    id: 'fips-140-3-level-3-hsm-detect',
    question: 'How does a FIPS 140-3 Level 3 HSM detect physical tampering and wipe keys?',
    answer: [
      'A FIPS 140-3 Level 3 hardware security module (HSM), a tamper-resistant key appliance, uses hardened enclosures and sensors to wipe plaintext keys before extraction.',
      'Under FIPS 140-3 Level 3, NIST requires hard opaque enclosures or potting plus tamper response and zeroization circuitry that makes key retrieval impossible.',
      'Thales documents that its Luna PCIe HSMs detect hardware anomalies like over-temperature and physical events like card removal or chassis intrusion as tamper events.',
      'Thales also states in its FIPS 140-3 Level 3 Luna G7 policy that an out-of-range temperature or over voltage makes the module reset and clear all working memory.',
    ],
  },
  {
    section: 'destruction-and-decommissioning',
    id: 'key-zeroization-mean-different-from-hitting-delete',
    question: 'What does key zeroization mean, and how is it different from hitting delete?',
    answer: [
      'Key zeroization actively erases or overwrites secret key data in storage so no trace of the key can ever be recovered.',
      'NIST defines zeroization as an action applied to a key or secret data after which no information about its value can be recovered.',
      'NIST SP 800-57 warns that simple deletion may not obliterate a key and may require overwriting storage with random bits, zeros, or ones.',
      'NIST SP 800-88 similarly distinguishes overwriting both file metadata and user-addressable storage from actions that only delete file pointers without rewriting storage contents.',
    ],
  },
  {
    section: 'destruction-and-decommissioning',
    id: 'happens-automated-policy-destroys-key-needed-by',
    question: 'What happens if an automated policy destroys a key needed by backups or UTXOs?',
    answer: [
      'Destroying a retired key while encrypted backups or unspent transaction outputs (UTXOs) still depend on it makes those backups unreadable and those funds unspendable.',
      'Amazon Web Services states that deleting an AWS KMS key is irreversible and renders all data encrypted under that key permanently unrecoverable.',
      'NIST SP 800-57 advises archiving a key-wrapping key, which encrypts other keys in storage, for as long as the protected material needs access.',
      'Amazon Web Services advises checking past usage of a key before deletion, and Bitcoin requires proving private key control to spend a UTXO.',
    ],
  },
  {
    section: 'destruction-and-decommissioning',
    id: 'permanently-destroy-old-private-key-instead-keeping',
    question: 'Why permanently destroy an old private key instead of keeping it in a vault?',
    answer: [
      'Organizations permanently destroy retired private keys to eliminate the risk of later compromise and remove ongoing custody overhead once keys are no longer needed.',
      'NIST SP 800-57 requires destroying all copies of a private or secret key as soon as they are no longer required to minimize compromise risk.',
      'NIST SP 800-57 also says that private signature keys shall in general not be archived, and that backing them up brings the non-repudiation of signatures into question.',
      'Amazon Web Services notes that organizations also delete unused keys to complete the key lifecycle and avoid ongoing management overhead and maintenance costs.',
    ],
  },
  {
    section: 'key-ceremonies',
    id: 'many-actors-ccss-level-3-require-key',
    question: 'How many actors does CCSS Level 3 require for key generation and backup?',
    answer: [
      'CryptoCurrency Security Standard (CCSS) v9.0 Level 3 sets no single fixed headcount, instead requiring multiple independent actors and segregation of duties.',
      'Under CCSS v9.0, wallets managing the bulk of customer funds must use a multi-signer setup with at least one redundant recovery key, such as 2-of-3.',
      'During Level 3 key generation, each actor must independently generate their own discrete key material, and no single actor may generate keys for another human.',
      'For Level 3 storage and backups, distinct operators or separate entities hold multi-signer keys, while encrypted, tamper-evident backups sit in geographically separate, access-controlled locations.',
    ],
  },
  {
    section: 'key-ceremonies',
    id: 'custody-providers-air-gap-machines-used-generation',
    question: 'Why do custody providers air-gap the machines used in a generation ceremony?',
    answer: [
      'Custody providers air-gap ceremony machines, meaning they disconnect them from all networks, to stop remote attackers or malware from reading or tampering with new keys.',
      'NIST defines an air gap as an interface with no physical connection and no automated logical connection, where data moves only manually under human control.',
      "In ICANN's root key ceremonies, no part of the signing system using the hardware security module connects to any communications network, using removable media instead.",
      'CCSS v9.0 states that secure key generation requires confidentiality so unintended parties cannot copy keys, and bars software features that transmit data unless they enhance security.',
    ],
  },
  {
    section: 'key-ceremonies',
    id: 'filmed-key-ceremonies-effective-security-witnesses-cannot',
    question:
      'Are filmed key ceremonies effective security if witnesses cannot audit HSM firmware?',
    answer: [
      'Filmed ceremonies provide real procedural security against insider tampering and script deviations, while separate laboratory testing and software verification cover opaque HSM firmware.',
      'CCSS v9.0 requires documented runbooks, room surveillance checks, and actor sign-offs to reduce the chance of malicious insiders controlling key generation.',
      "Because human witnesses cannot inspect internal HSM firmware, NIST's Cryptographic Module Validation Program relies on independent accredited laboratories to test modules against FIPS 140-3.",
      'CCSS v9.0 also requires validating published digital signatures on key generation software before each run to confirm the tools have not been altered.',
    ],
  },
  {
    section: 'key-ceremonies',
    id: 'fips-140-2-historical-status-require-new',
    question: 'Does FIPS 140-2 historical status require a new key ceremony on FIPS 140-3 HSMs?',
    answer: [
      'No, moving FIPS 140-2 modules to Historical status does not automatically require running a new key ceremony on FIPS 140-3 hardware.',
      'NIST states that Historical status does not revoke a FIPS 140-2 certificate, and agencies may make their own risk determination on continued use in legacy systems.',
      'For new systems, NIST states federal agencies should not include Historical modules, requiring active FIPS 140-3 validated hardware instead.',
      'Thales documents that keys can be securely cloned between HSMs sharing a cloning domain, unless policy requires fresh key generation.',
    ],
  },
  {
    section: 'key-lifecycle',
    id: 'mpc-proactive-secret-sharing-rotate-key-shares',
    question:
      'How does MPC proactive secret sharing rotate key shares without changing the wallet address?',
    answer: [
      'Proactive secret sharing rotates multi-party computation (MPC) key shares by adding random shares of zero, keeping the underlying private key and derived wallet address identical.',
      'In polynomial secret sharing, participants generate a new random polynomial whose constant term is zero, evaluate it, and add the new values to their existing shares.',
      'Because the constant term equals zero, the secret key stays unchanged while every participant receives a fresh share and safely erases their old share.',
      'NISTIR 8214 explains that periodically resharing a secret and erasing old shares resets the number of compromised shares to zero, which makes passing the compromise threshold harder.',
    ],
  },
  {
    section: 'key-lifecycle',
    id: 'm-n-split-knowledge-stop-one-rogue',
    question:
      'How does M-of-N split knowledge stop one rogue employee from stealing a custody key?',
    answer: [
      'M-of-N split knowledge stops one rogue employee because any single share reveals nothing about the custody key, and at least M holders need to cooperate.',
      'NIST SP 800-57 defines split knowledge as dividing a key into n shares that individually provide no knowledge of the underlying key.',
      'NIST explains that when k shares are required to construct a key, knowing any k minus 1 shares reveals no information except possibly key length.',
      'In threshold signing protocols like FROST (RFC 9591), producing a valid signature requires cooperation among at least the threshold number of participants holding key shares.',
    ],
  },
  {
    section: 'recovery-and-inheritance',
    id: 'entrust-nshield-security-world-operator-card-set',
    question:
      'In Entrust nShield Security World, when should an Operator Card Set versus an Administrator Card Set be used for recovery?',
    answer: [
      'Entrust documents that the Administrator Card Set (ACS) authorizes Security World configuration, recovery, and replacement tasks, whereas an Operator Card Set (OCS) controls application keys.',
      'Entrust states that replacing a lost or damaged OCS to recover its protected keys requires authorization from the required cards of the ACS.',
      'Entrust explains that OCS smart cards control access to application keys rather than Security World administrative recovery.',
      'Entrust recommends not setting the required ACS card threshold equal to the total cards, because losing even one card then prevents replacing the set.',
    ],
  },
  {
    section: 'recovery-and-inheritance',
    id: 'happens-too-many-key-custodians-unavailable-recovery',
    question:
      'What happens if too many key custodians are unavailable and recovery falls below the 4-of-5 quorum?',
    answer: [
      'Falling below the required M-of-N threshold makes reconstructing the secret mathematically impossible unless a separate fallback recovery path was configured beforehand.',
      "Shamir's original threshold paper proves that even complete knowledge of one fewer than the required pieces reveals absolutely no information about the secret.",
      'To tolerate lost shares, Entrust advises against setting the required threshold equal to the total cards so a single loss does not lock out recovery.',
      'Where smart accounts are used, Safe documents that a pre-configured Recoverer account can replace lost signers and change the threshold if owners lose access.',
    ],
  },
  {
    section: 'recovery-and-inheritance',
    id: 'trade-offs-shamirs-secret-sharing-encrypted-hsm',
    question:
      "What are the trade-offs between Shamir's Secret Sharing and encrypted HSM cloning for custody key backups?",
    answer: [
      "Shamir's Secret Sharing offers vendor-independent offline shares, whereas encrypted hardware security module (HSM) cloning keeps keys inside tamper-resistant hardware within one vendor's cloning domain.",
      'SLIP-0039 defines an interoperable Shamir backup standard that splits a master secret into parts, though combining a threshold reconstructs the original secret on a recovery host.',
      'Thales states that Luna HSM cloning copies sensitive objects while strongly encrypted, ensuring keys are never shown in plaintext outside hardware.',
      "Thales notes that cloning requires matching cloning domain secrets on compatible Thales HSM partitions, limiting key migration to that vendor's hardware.",
    ],
  },
  {
    section: 'recovery-and-inheritance',
    id: 'slip-0039-reconstruct-master-secret-from-shamir',
    question: 'How does SLIP-0039 reconstruct a master secret from Shamir shares during recovery?',
    answer: [
      'SLIP-0039 reconstructs a master secret by validating a threshold of word-list shares, interpolating the encrypted secret over a finite field, and decrypting it with the passphrase.',
      "First, the recovery tool must verify each share's checksum, matching identifier, and group and member threshold counts, aborting if any check fails.",
      'Next, SLIP-0039 applies Shamir secret sharing byte by byte over the finite field GF(256), a 256-element mathematical number system, to recover the encrypted master secret.',
      'Finally, the tool decrypts that encrypted master secret using the user passphrase and stored share parameters to yield the original master secret.',
    ],
  },
  {
    section: 'rotation-and-revocation',
    id: 'rotating-key-encryption-key-must-petabytes-archived',
    question:
      'When rotating a key-encryption key, must petabytes of archived data be re-encrypted?',
    answer: [
      'No, rotating a key-encryption key (KEK) does not require re-encrypting petabytes of archived data when systems use envelope encryption.',
      'Google Cloud explains that envelope encryption encrypts bulk data with a data encryption key (DEK), and then wraps that small DEK with a KEK.',
      'Amazon Web Services states that instead of re-encrypting raw data multiple times with different keys, teams can re-encrypt only the data keys protecting it.',
      'Google Cloud adds that rotating a KEK creates a new active key version without re-encrypting existing data or disabling older versions needed for decryption.',
    ],
  },
  {
    section: 'rotation-and-revocation',
    id: 'one-three-mpc-key-shares-may-have',
    question:
      'If one of three MPC key shares may have leaked, should teams refresh shares or sweep funds to a new key?',
    answer: [
      'Refreshing multiparty computation (MPC) shares after replacing a compromised node works only when fewer than the threshold leaked; otherwise, funds need moving to a new key.',
      'NISTIR 8214A states that proactive secret sharing lets servers jointly refresh secret shares to recover from the potential compromise of some servers.',
      'NISTIR 8214A adds that reactive rejuvenation can include replacing a physical machine or rebooting a virtual machine before onboarding refreshed state.',
      'If enough shares leaked to compromise the underlying key, NIST SP 800-57 requires stopping protective use of that key and revoking it.',
    ],
  },
  {
    section: 'rotation-and-revocation',
    id: 'institutional-custody-mpc-share-rotation-better-rotating',
    question:
      'For institutional custody, is MPC share rotation better than rotating signers in an on-chain multisig?',
    answer: [
      'Neither method is universally better: multiparty computation (MPC) share rotation works off-chain, whereas on-chain multisig enforces signer rules directly on supported networks.',
      'Fireblocks states that MPC supports adding or removing parties, adjusting thresholds, and refreshing key shares without on-chain transactions or wallet migrations.',
      'Fireblocks also cautions that MPC security depends heavily on the implementation quality of the underlying cryptographic protocol and the environments holding key shares.',
      'On smart-contract chains, Safe documents that its multi-signature account enforces an owner threshold on-chain, though Fireblocks notes many blockchains lack uniform multisig support.',
    ],
  },
  {
    section: 'rotation-and-revocation',
    id: 'cryptoperiod-nist-sp-800-57-recommend-long',
    question:
      'What cryptoperiod does NIST SP 800-57 recommend for a long-term signing or custody root key?',
    answer: [
      'NIST SP 800-57 Part 1 Revision 5 recommends a maximum cryptoperiod, meaning authorized active lifetime, of about one to three years for a private signature key.',
      'NIST states that its suggested cryptoperiods are rough guidelines that depend on the application, environment, and risk factors such as algorithm strength and protection.',
      "NIST distinguishes the private key's shorter signing period from the public verification key's longer cryptoperiod, which may last several years for checking past signatures.",
      'Fireblocks notes that sweeping funds to new custody addresses when keys rotate is an on-chain operation that incurs transaction fees.',
    ],
  },
  {
    section: 'rotation-and-revocation',
    id: 'rotate-custody-keys-routinely-no-system-breach',
    question: 'Why rotate custody keys routinely if no system breach has occurred?',
    answer: [
      'Routine key rotation limits damage from an undetected compromise, bounds cryptanalysis exposure, satisfies compliance rules, and keeps teams ready to migrate to stronger algorithms.',
      "NIST SP 800-57 explains that a defined cryptoperiod, a key's active lifetime, limits the exposure if a key is compromised or inadvertently disclosed.",
      'NIST SP 800-57 adds that cryptoperiods also restrict how long attackers have to break access controls or perform cryptanalysis, meaning mathematical key-breaking attacks.',
      'Google Cloud notes that some industry standards require periodic rotation and that regular rotation prepares systems for emergency rotation or migrating to stronger cryptographic algorithms.',
    ],
  },
]
