// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'ssh',
    id: 'algorithms-run-inside-mlkem768x25519-sha256-openssh',
    question: 'What algorithms run inside mlkem768x25519-sha256 in OpenSSH?',
    answer: [
      'Three algorithms run inside mlkem768x25519-sha256: ML-KEM-768, Curve25519 key agreement (X25519), and the SHA-256 hash function.',
      'IETF RFC 10042 defines ML-KEM-768 as the post-quantum key encapsulation method that establishes a quantum-resistant shared secret, paired with Curve25519 for a classical shared secret.',
      'RFC 10042 specifies SHA-256, a cryptographic hash function that produces a fixed-length digest, as the hash algorithm for mlkem768x25519-sha256.',
      'Both sides feed the two shared secrets into SHA-256 to derive the combined shared secret and also use SHA-256 to compute the exchange hash.',
    ],
  },
  {
    section: 'ssh',
    id: 'post-quantum-ssh-new-protocol-update-regular',
    question: 'Is post-quantum SSH a new protocol or an update to regular SSH?',
    answer: [
      'Post-quantum SSH is not a new protocol, but regular SSH version 2 updated with new negotiated cryptographic algorithms.',
      'RFC 4253 designed the SSH transport layer so clients and servers negotiate their key exchange, public key, encryption, and hash algorithms.',
      "RFC 10042 extends that existing key exchange with hybrid methods, combining a classical algorithm and a quantum-resistant algorithm, without replacing SSH's transport or authentication framework.",
      'OpenSSH similarly enables the hybrid post-quantum ssh-mldsa44-ed25519 signature algorithm directly inside its standard SSH 2.0 implementation.',
    ],
  },
  {
    section: 'ssh',
    id: 'openssh-post-quantum-key-exchange-also-cover',
    question: 'Does OpenSSH post-quantum key exchange also cover periodic rekeying?',
    answer: [
      'Yes, periodic rekeying, which replaces session encryption keys during a long connection, runs the negotiated post-quantum key exchange again.',
      'Under RFC 4253, key re-exchange works identically to the initial key exchange and recomputes all encryption keys and initialization vectors while keeping the same session identifier.',
      'Under RFC 10042, each hybrid post-quantum key exchange uses fresh ephemeral, or temporary, client public keys for both the classical and post-quantum parts.',
      'OpenSSH triggers this rekeying automatically through its RekeyLimit setting after a default amount of transferred data, typically 1 to 4 gigabytes, or an optional time limit.',
    ],
  },
  {
    section: 'ssh',
    id: 'post-quantum-key-exchange-protect-usernames-commands',
    question: 'Does post-quantum key exchange protect usernames, commands, and SFTP files?',
    answer: [
      'Post-quantum key exchange protects the entire SSH session, including your username, login credentials, shell commands, and SFTP file transfers, not just the password.',
      'Under RFC 4253, key exchange finishes first and derives the symmetric encryption keys, shared secret keys used to protect all later transport layer traffic.',
      'Under RFC 4251 and RFC 4252, the user authentication protocol runs inside that encrypted transport layer, sending the username and login details in encrypted requests.',
      'Under RFC 4254, interactive shell sessions, remote commands, and file transfer subsystems such as SFTP also run over that same encrypted tunnel.',
    ],
  },
  {
    section: 'ssh',
    id: 'difference-sntrup761x25519-sha512-mlkem768x25519-sha256',
    question: 'What is the difference between sntrup761x25519-sha512 and mlkem768x25519-sha256?',
    answer: [
      "Both are hybrid post-quantum key exchanges pairing X25519 with a lattice-based algorithm, but mlkem768x25519-sha256 uses NIST's standardized ML-KEM-768 instead of Streamlined NTRU Prime sntrup761.",
      'OpenSSH says it made mlkem768x25519-sha256 the default in version 10.0 because NIST standardized ML-KEM and it is considerably faster than the previous default.',
      'On the wire, mlkem768x25519-sha256 sends slightly larger messages, with a 1,216-byte client share and 1,120-byte server share compared to 1,190 and 1,071 B for sntrup761x25519-sha512.',
      'They also use different hash functions, which mix shared secrets into fixed-size keys: mlkem768x25519-sha256 uses SHA-256, whereas sntrup761x25519-sha512 uses SHA-512.',
    ],
  },
  {
    section: 'ssh-size-impact',
    id: 'ssh-controlmaster-multiplexing-eliminate-most-post-quantum',
    question: 'Does SSH ControlMaster multiplexing eliminate most post-quantum handshake cost?',
    answer: [
      'Yes, OpenSSH ControlMaster connection multiplexing shares multiple sessions over one network connection, so later sessions reuse that connection instead of starting new handshakes.',
      'Pairing it with ControlPersist keeps the master connection open in the background after the first session closes, waiting for future commands.',
      'Key exchange still runs again during periodic rekeying, which RFC 4253 processes like the initial handshake and recommends after one gigabyte or one hour.',
      'OpenSSH controls this through RekeyLimit, which by default renegotiates the session key after 1 gigabyte to 4 gigabytes of data depending on the cipher.',
    ],
  },
  {
    section: 'ssh-who-ships',
    id: 'bsi-anssi-accept-mlkem768x25519-sha256-require-ml',
    question: 'Do BSI and ANSSI accept mlkem768x25519-sha256 or require ML-KEM-1024?',
    answer: [
      "Neither Germany's BSI nor France's ANSSI requires ML-KEM-1024 exclusively, as both accept ML-KEM-768 alongside ML-KEM-1024, though BSI does not name mlkem768x25519-sha256.",
      'BSI TR-02102-4 plans to recommend mlkem768nistp256-sha256 and mlkem1024nistp384-sha384, which pair ML-KEM with NIST elliptic curves instead of X25519.',
      "ANSSI's SSHv2 technical note mentions OpenSSH's default elliptic-curve ML-KEM hybrid without approving specific SSH names, while ANSSI's general guidance recommends NIST security level 5 or level 3.",
    ],
  },
  {
    section: 'ssh-who-ships',
    id: 'bsi-anssi-require-hybrid-ssh-key-exchange',
    question: 'Do BSI and ANSSI require hybrid SSH key exchange or allow pure ML-KEM?',
    answer: [
      "Both Germany's BSI and France's ANSSI call for hybrid SSH key exchange, which pairs a classical algorithm with a post-quantum one, rather than pure ML-KEM.",
      'BSI currently recommends only hybrid use of quantum-safe methods because they are newer and less studied for implementation security, including in its SSH guideline.',
      "ANSSI's SSHv2 technical note is non-binding advice recommending hybrid key exchange, while ANSSI requires hybrid mode for final products seeking French security visas.",
    ],
  },
  {
    section: 'ssh-who-ships',
    id: 'openssh-server-stay-fips-140-3-compliant',
    question: 'Can an OpenSSH server stay FIPS 140-3 compliant with hybrid ML-KEM key exchange?',
    answer: [
      "Yes, but only when a FIPS-validated cryptographic module performs the hybrid exchange under NIST's rules, so switching on a method in OpenSSH is not enough by itself.",
      "NIST's FIPS 140-3 federal cryptographic rules allow a hybrid key encapsulation mechanism only when a validated module combines approved ML-KEM with another scheme using an approved combiner.",
      'NIST requires the validated module itself to restrict any non-approved component like X25519 so it cannot be used independently in approved mode.',
      'Red Hat states that mlkem768nistp256-sha256 and mlkem1024nistp384-sha384, pairing ML-KEM with NIST elliptic curves P-256 and P-384, are the only post-quantum FIPS-compatible SSH hybrids in RHEL 10.2.',
    ],
  },
  {
    section: 'ssh-who-ships',
    id: 'post-quantum-ssh-adoption-ahead-behind-web',
    question: 'Is post-quantum SSH adoption ahead of or behind web TLS?',
    answer: [
      'The latest published figures are higher for web connections than for SSH, although the two studies measure different things.',
      'Cloudflare reported on 3 December 2026 that 73% of human connections to its network use post-quantum encryption, whereas a Bitsight scan of 1.52 million public SSH hosts on 16 February 2026 found that 45.2% support a post-quantum key exchange.',
      'OpenSSH 9.0 first introduced a hybrid post-quantum key exchange in 2022, and in September 2024 Google said it had already enabled hybrid Kyber for all desktop Chrome clients and would switch to the standardized ML-KEM in Chrome 131.',
      'Cloudflare notes that its post-quantum web connections still use classical certificates.',
    ],
  },
  {
    section: 'ssh',
    id: 'practical-security-interoperability-differences-sntrup761x25',
    question:
      'What are the practical security and interoperability differences between sntrup761x25519-sha512 and mlkem768x25519-sha256?',
    answer: [
      'Both methods pair a post-quantum key-encapsulation mechanism, which wraps a shared secret, with classical X25519, so each stays at least as secure as X25519 alone.',
      'OpenSSH states that mlkem768x25519-sha256 is standardized by NIST and runs considerably faster than sntrup761x25519-sha512, and RFC 10042 notes its combiner appears FIPS-approved.',
      'NIST removed NTRU Prime from its standardization process, though NIST reports its concrete security estimates are roughly comparable to other lattice-based cryptosystems.',
      'For interoperability, OpenSSH 9.0 and later support sntrup761x25519-sha512, often under its @openssh.com alias, while mlkem768x25519-sha256 requires OpenSSH 9.9 or later.',
    ],
  },
  {
    section: 'ssh',
    id: 'there-credible-reasons-distrust-nists-ml-kem',
    question:
      "Are there credible reasons to distrust NIST's ML-KEM over Streamlined NTRU Prime, or is that mostly FUD?",
    answer: [
      'NIST reported in 2022 that no published algebraic attack directly affected the security of lattice candidates including Kyber, so the debate reflects design philosophies, not a known break.',
      'The NTRU Prime project avoids cyclotomic rings, which have extra algebraic symmetry, and eliminates decryption failures to reduce the attack surface of lattice cryptography.',
      'NIST notes that Kyber, standardized as ML-KEM, builds on decades of lattice research, while relatively little cryptanalysis has examined the NTRU Prime ring.',
      'OpenSSH states that pairing either post-quantum scheme with classical X25519 keeps the hybrid exchange no worse than X25519 even if future cryptanalysis breaks it.',
    ],
  },
  {
    section: 'ssh',
    id: 'ietf-drafts-standardize-ml-kem-key-exchange',
    question:
      'Which IETF drafts standardize ML-KEM key exchange and ML-DSA signatures for SSH, and are the wire formats frozen yet?',
    answer: [
      'Hybrid ML-KEM key exchange is already published as RFC 10042, while standalone ML-KEM and ML-DSA signatures remain in active Internet-Drafts whose wire formats are not frozen.',
      'Standalone ML-KEM key exchange is defined in draft-harrison-sshm-mlkem-04, an individual draft for pure post-quantum key exchange in the SSH transport layer.',
      'For post-quantum signatures, draft-ietf-sshm-composite-sigs-04 specifies composite ML-DSA with Ed25519 or ECDSA, while draft-sfluhrer-ssh-mldsa-08 specifies standalone ML-DSA.',
      'Every IETF Internet-Draft is a working document valid for six months that may be updated, replaced, or obsoleted at any time before RFC publication.',
    ],
  },
  {
    section: 'ssh',
    id: 'ssh-strict-kex-interact-hybrid-post-quantum',
    question:
      'How does SSH strict kex interact with hybrid post-quantum key exchange against Terrapin-style prefix truncation attacks?',
    answer: [
      'SSH strict kex works alongside hybrid post-quantum key exchange to block Terrapin prefix truncation attacks, where an active attacker deletes early encrypted messages.',
      'Clients and servers signal support in their opening KEXINIT message using kex-strict-c and kex-strict-s, or the widely deployed kex-strict-c-v00@openssh.com and kex-strict-s-v00@openssh.com identifiers.',
      'When both peers enable strict kex, they must terminate the connection on any non-KEX message during initial key exchange, including hybrid ML-KEM handshakes.',
      'Both endpoints must also reset their packet sequence numbers to zero immediately after the SSH_MSG_NEWKEYS key-activation message, preventing injected handshake packets from shifting encrypted message counts.',
    ],
  },
  {
    section: 'ssh',
    id: 'post-quantum-key-exchange-needed-aes-256',
    question: 'Why is post-quantum key exchange needed with AES-256-GCM or ChaCha20-Poly1305?',
    answer: [
      'Symmetric ciphers, which encrypt data with a shared secret key such as AES-256-GCM or ChaCha20-Poly1305, remain quantum-resistant, but they get their session keys from key exchange.',
      'In SSH, the key exchange produces a shared secret and an exchange hash from which all encryption and authentication keys are derived.',
      'OpenSSH explains that an attacker who breaks a classical key exchange with a future quantum computer can decrypt recorded traffic and read the entire session.',
    ],
  },
  {
    section: 'ssh-authentication',
    id: '4096-bit-rsa-ed25519-keys-protect-ssh',
    question: 'Do 4096-bit RSA or Ed25519 keys protect SSH from quantum computers?',
    answer: [
      'No, neither 4096-bit RSA nor Ed25519 protects SSH from a cryptographically relevant quantum computer, a quantum machine powerful enough to break deployed cryptography.',
      "Ed25519 is an elliptic curve signature scheme, and Shor's algorithm breaks both the integer factorization behind RSA and the discrete logarithm problem behind elliptic curves.",
      'The IETF notes that making classical key pairs larger cannot fix this vulnerability, so replacing the algorithms completely is necessary.',
      'Quantum-resistant SSH therefore requires both post-quantum key exchange and post-quantum digital signatures, rather than larger RSA keys or a switch to Ed25519.',
    ],
  },
  {
    section: 'ssh-authentication',
    id: 'existing-ssh-keys-like-ed25519-stop-working',
    question: 'Do existing SSH keys like Ed25519 stop working once post-quantum SSH is enabled?',
    answer: [
      'No, existing Ed25519 and other classical SSH keys keep working alongside post-quantum signatures unless an administrator explicitly disables them.',
      'OpenSSH 10.6 enabled the hybrid post-quantum signature algorithm ssh-mldsa44-ed25519, which combines a post-quantum signature with Ed25519, without removing classical key types.',
      "In OpenSSH's default server configuration, ssh-ed25519 remains in the accepted public key and host key algorithm lists alongside ssh-mldsa44-ed25519.",
      'Classical algorithms only stop working if an administrator removes them from PubkeyAcceptedAlgorithms or HostKeyAlgorithms, for example by prefixing unwanted entries with a minus sign.',
    ],
  },
  {
    section: 'ssh-authentication',
    id: 'existing-yubikey-fido2-keys-piv-smart-cards',
    question:
      'Do existing YubiKey FIDO2 keys or PIV smart cards work with post-quantum SSH authentication?',
    answer: [
      'No, existing YubiKey FIDO2 security keys and classical Personal Identity Verification (PIV) smart cards cannot run post-quantum SSH signatures, so new hardware and updated standards are needed.',
      'Yubico states that YubiKey firmware cannot be updated after manufacturing, and its post-quantum beta key requires a new secure element chip supporting the ML-DSA post-quantum signature algorithm.',
      'Yubico notes that post-quantum FIDO authentication standards are still emerging, while NIST released June 2026 working drafts to add ML-DSA to PIV smart card standards.',
      'OpenSSH currently bases its FIDO security key types only on classical elliptic curves, while OASIS added ML-DSA definitions in PKCS#11 version 3.2, a standard smart card software interface.',
    ],
  },
  {
    section: 'ssh-authentication',
    id: 'ml-dsa-slh-dsa-stateful-hash-based',
    question:
      'How do ML-DSA, SLH-DSA, and stateful hash-based signatures like XMSS compare for SSH authentication?',
    answer: [
      'ML-DSA balances moderate key and signature sizes with stateless signing, SLH-DSA trades tiny public keys for large slow signatures, and XMSS carries severe state-tracking risks.',
      'IETF specifications list public keys from 1,312 bytes (ML-DSA-44) to 2,592 bytes (ML-DSA-87) and signatures from 2,420 to 4,627 bytes, without requiring signing state.',
      'SLH-DSA, a stateless hash-based signature scheme, uses 32 to 64 byte public keys but produces 7,856 to 49,856 byte signatures with slower signing and verification than ML-DSA.',
      'XMSS, a stateful hash-based scheme, has 2,500 to 2,820 byte signatures in its required SHA2-256 parameter sets (128-bit post-quantum security), and it becomes feasible for attackers to forge signatures if any one-time signing key is ever reused.',
    ],
  },
  {
    section: 'ssh-authentication',
    id: 'could-future-quantum-computer-recover-passwords-private',
    question:
      'Could a future quantum computer recover passwords or private keys from recorded SSH traffic?',
    answer: [
      'Yes, if the session used classical key exchange, a future quantum computer could expose a typed password and break a classical public key.',
      'IETF RFC 9954 notes that recorded encrypted sessions can be decrypted retroactively if a quantum computer breaks the key exchange.',
      'Under IETF RFC 4252, SSH password login sends the plaintext password inside that encrypted tunnel, so decrypting the recorded session would reveal it.',
      "For public-key login, RFC 4252 sends the public key and a signature without the private key, but NIST IR 8547 notes Shor's quantum algorithm breaks classical schemes.",
    ],
  },
  {
    section: 'ssh-cnsa2',
    id: 'sntrup761x25519-sha512-accepted-by-fips-140-3',
    question:
      'Is sntrup761x25519-sha512 accepted by FIPS 140-3 or do deployments have to switch strictly to ML-KEM?',
    answer: [
      'No, sntrup761x25519-sha512 is not approved under FIPS 140-3, the federal cryptographic validation standard, though FIPS 140-3 permits both standalone and hybrid ML-KEM.',
      'NIST removed NTRU Prime from its standardization process and instead standardized ML-KEM, a lattice-based key encapsulation mechanism, in FIPS 203.',
      "NIST's FIPS 140-3 Implementation Guidance accepts standalone FIPS 203 ML-KEM under Scenario 1, or a hybrid combining approved ML-KEM with another scheme under Scenario 2.",
      'For a Scenario 2 hybrid, NIST requires an approved key combiner, a pre-defined hybrid set, and module control over shared secret sequencing.',
    ],
  },
  {
    section: 'ssh-cnsa2',
    id: 'ordinary-businesses-need-post-quantum-ssh-only',
    question:
      'Do ordinary businesses need post-quantum SSH or only governments and defense contractors?',
    answer: [
      'No, ordinary businesses also need post-quantum SSH whenever encrypted sessions carry sensitive data that needs to stay confidential for many years.',
      'OpenSSH and NIST warn that attackers can record encrypted sessions today and decrypt them once quantum computers mature, putting long-lived confidential data at risk.',
      'NIST plans to deprecate quantum-vulnerable public-key cryptography after 2030 and disallow it under NIST standards after 2035, setting broad migration timelines.',
      'The UK National Cyber Security Centre notes that smaller businesses on standard software receive vendor updates, while custom software follows the 2035 migration schedule.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'organization-demonstrate-ssh-quantum-readiness-auditor-befor',
    question:
      'How can an organization demonstrate SSH quantum readiness to an auditor before post-quantum signatures are widely deployed?',
    answer: [
      'CISA, NSA, and NIST advise showing readiness through a cryptographic inventory of vulnerable systems, a risk assessment, and a phased migration roadmap.',
      'OpenSSH provides configuration and log evidence through sshd -T, which prints active server settings, and WarnWeakCrypto logs, which record non-post-quantum key exchange connections.',
      "NIST's transition report, NIST IR 8547, explains that key establishment addresses harvest now, decrypt later risks first, while authentication signatures can transition separately.",
      'NIST IR 8547 ties that roadmap to concrete cutoffs, deprecating quantum-vulnerable public-key algorithms after 2030 and disallowing them after 2035.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'ssh-config-require-post-quantum-key-exchange',
    question:
      'How can ~/.ssh/config require post-quantum key exchange for production hosts while allowing fallback on legacy switches?',
    answer: [
      "In OpenSSH's ~/.ssh/config file, separate Host blocks let production hosts require KexAlgorithms mlkem768x25519-sha256,sntrup761x25519-sha512 while legacy switches keep classical key exchange fallback.",
      'OpenSSH documents that each Host keyword restricts the following settings to matching hostnames, and KexAlgorithms sets the permitted key exchange methods.',
      "OpenSSH's ssh_config manual states that the first obtained value wins, so more host-specific blocks belong near the top and general Host * defaults at the end.",
      'A Host prod-* block listing only post-quantum methods above a fallback Host * block, or Host switch-* above a strict Host * block, enforces that split.',
      'Servers running OpenSSH 9.0 to 9.8 know the NTRU Prime method only by the name sntrup761x25519-sha512@openssh.com, so add that name to the list if you must still connect to them.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'exact-settings-sshd-config-ssh-config-require',
    question:
      'What exact settings in sshd_config and ssh_config require post-quantum key exchange?',
    answer: [
      'In both sshd_config for the server and ssh_config for the client, the line KexAlgorithms mlkem768x25519-sha256,sntrup761x25519-sha512 restricts connections to post-quantum key exchange.',
      'OpenSSH describes mlkem768x25519-sha256 and sntrup761x25519-sha512 as hybrids, which combine a post-quantum algorithm with a classical algorithm.',
      "OpenSSH's sshd_config and ssh_config manuals state that listing comma-separated algorithms without a leading plus or minus replaces the default list instead of keeping classical fallbacks.",
      'Servers running OpenSSH 9.0 to 9.8 know the NTRU Prime method only by the name sntrup761x25519-sha512@openssh.com, so add that name to the list if you must still connect to them.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'servers-regenerate-ssh-host-keys-user-keys',
    question:
      'Should servers regenerate SSH host keys and user keys now, or wait for post-quantum signatures?',
    answer: [
      'Post-quantum SSH signatures have already arrived in OpenSSH 10.6, which enables the hybrid ssh-mldsa44-ed25519 signature algorithm for host and user keys.',
      "OpenSSH's release notes state that keys created with earlier experimental @openssh.com support must be regenerated or removed, while existing classical keys can migrate gradually.",
      'OpenSSH supports dual deployment during migration: sshd_config allows multiple HostKey files and ssh_config tries multiple IdentityFile user keys in sequence, including post-quantum and classical keys.',
      'OpenSSH notes that signatures face no store-now-decrypt-later risk to past traffic, so classical keys only need retirement before cryptographically-relevant quantum computers arrive.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'servers-roll-out-post-quantum-ssh-host',
    question:
      'How can servers roll out post-quantum SSH host keys without triggering host-key-changed warnings?',
    answer: [
      'OpenSSH servers can load a new post-quantum host key file alongside existing classical host keys so both are served during migration.',
      'OpenSSH clients enable UpdateHostKeys by default for standard user known_hosts files, letting them automatically record new server keys after authenticating with a trusted key.',
      'Once clients learn the replacement key through normal logins, administrators can remove the older host key without triggering mismatch warnings.',
      'Larger fleets can alternatively sign host keys with an SSH certificate authority trusted via @cert-authority, or distribute keys through the global ssh_known_hosts file.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'sshd-fail-restart-after-adding-post-quantum',
    question: 'Why does sshd fail to restart after adding a post-quantum KexAlgorithms line?',
    answer: [
      'The SSH server daemon sshd refuses to start when KexAlgorithms names an unsupported algorithm, breaks syntax rules, or sits inside a Match conditional block.',
      'OpenSSH 9.9 introduced the names mlkem768x25519-sha256 and sntrup761x25519-sha512, so older builds reject them; versions 9.0 to 9.8 know the second only with the @openssh.com suffix.',
      "OpenSSH's sshd_config manual requires multiple KexAlgorithms entries to be comma-separated and permits only a fixed subset of keywords inside Match blocks.",
      'Running sshd -t in test mode checks configuration validity and reports the exact error, while ssh -Q kex lists the key exchange methods installed locally.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'you-fix-no-matching-key-exchange-method',
    question:
      "How do you fix a 'no matching key exchange method found' error with an older server?",
    answer: [
      "Read the 'Their offer:' line in OpenSSH's error message to see which older key exchange methods the server supports, then temporarily allow one for that host.",
      'OpenSSH explains that connections fail when client and server share no common key exchange method, because newer OpenSSH versions disable weak legacy algorithms by default.',
      'OpenSSH documents appending an offered algorithm with a plus sign, such as KexAlgorithms +method in a ~/.ssh/config Host block, instead of replacing the defaults.',
      'OpenSSH notes that appending lets clients automatically switch to stronger methods once the server is upgraded, which remains the best permanent resolution.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'real-costs-migrating-post-quantum-ssh-beyond',
    question:
      'What are the real costs of migrating to post-quantum SSH beyond free software upgrades?',
    answer: [
      'Beyond free software updates, post-quantum migration carries major costs for replacing un-upgradable hardware, building asset inventories, testing interoperability, and bringing in specialist skills.',
      'The UK National Cyber Security Centre states that total financial costs could be significant and advises budgeting for preparatory work, procurement, commissioning, testing, and external cryptographic expertise.',
      'CISA, NSA, and NIST state that many products and protocols relying on public-key cryptography will need updating, replacement, or significant alteration, alongside vendor roadmap tracking.',
      'NIST IR 8547 adds that cryptographic hardware modules must be upgraded or redesigned because post-quantum algorithms often have larger keys and different computational requirements.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'better-run-classical-ssh-inside-post-quantum',
    question: 'Is it better to run classical SSH inside a post-quantum VPN or upgrade SSH itself?',
    answer: [
      'Upgrading SSH itself provides end-to-end post-quantum protection, whereas a virtual private network (VPN) tunnel mainly serves as an extra layer or temporary shield for legacy hosts.',
      'OpenSSH recommends that all SSH connections use post-quantum key agreement and calls updating the SSH server the ideal solution.',
      'NIST SP 800-77 Rev. 1 explains that a remote-access VPN does not protect traffic throughout transit because protection stops where the tunnel ends at the VPN gateway.',
      'WireGuard documents an optional pre-shared key for post-quantum resistance, and NIST notes that host-to-host VPNs are often used to reach legacy systems running insecure protocols.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'internal-servers-still-need-post-quantum-ssh',
    question:
      'Do internal servers still need post-quantum SSH inside a WireGuard VPN or behind a bastion?',
    answer: [
      'Yes, internal servers still need post-quantum SSH, because OpenSSH recommends post-quantum key agreement for all SSH connections so attackers cannot decrypt recorded sessions later.',
      'WireGuard states that its tunnel supports post-quantum resistance only when an optional pre-shared key, a shared secret key, is mixed into its public key cryptography.',
      'Even inside a virtual private network or behind a bastion server, NIST zero trust guidance assumes no implicit trust based on network location, including local area networks.',
      'The UK National Cyber Security Centre sets milestones of 2031 for the highest-priority migration work and 2035 for all systems, services and products.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'opensshs-new-non-post-quantum-key-exchange',
    question:
      "Why does OpenSSH's new non-post-quantum key exchange warning break automated backup scripts?",
    answer: [
      'OpenSSH 10.1 added a default warning for classical key agreement under potentially incompatible changes, and the ssh client writes its log messages to standard error.',
      'Standard error is the separate diagnostic output stream that ssh uses unless redirected with -E, so a script that treats any error output as a failure can stop.',
      'OpenSSH states that this warning appears whenever a connection selects a non-post-quantum key agreement scheme because of store now, decrypt later attacks.',
    ],
  },
  {
    section: 'ssh-fleet',
    id: 'automated-scripts-silence-act-opensshs-non-post',
    question:
      "How can automated scripts silence or act on OpenSSH's non-post-quantum key exchange warning?",
    answer: [
      'Automated scripts can silence only this warning by passing -o WarnWeakCrypto=no-pq-kex to ssh or setting WarnWeakCrypto no-pq-kex for specific hosts in ssh_config.',
      'OpenSSH documents that -o passes configuration file options lacking a separate command-line flag, while no-pq-kex disables only the post-quantum key exchange warning.',
      'OpenSSH states that the ideal fix is updating the server to support mlkem768x25519-sha256 or sntrup761x25519-sha512, or checking whether KexAlgorithms disabled them.',
      'OpenSSH 10.6 also added WarnWeakCrypto to sshd_config, enabled by default, so servers log legacy clients that still negotiate non-post-quantum key agreement.',
    ],
  },
  {
    section: 'ssh-size-impact',
    id: 'mtu-fragmentation-over-cellular-vpn-links-hang',
    question:
      'Can MTU fragmentation over cellular or VPN links hang post-quantum SSH connections, and how is it diagnosed?',
    answer: [
      'Yes, larger post-quantum SSH handshake packets can hang over tunnels or smaller packet limits when a Path MTU Discovery black hole silently drops oversized packets.',
      'Maximum Transmission Unit (MTU) is the largest packet a host can send, and RFC 2923 explains that missing ICMP messages stall TCP on the first large packet.',
      'Cloudflare notes that an ICMP black hole leaves the whole connection stuck, and shows checking for ICMP type 3 code 4 messages with tcpdump.',
      'The ping manual documents probing path limits with -M do or -M probe and -s, and Cloudflare notes reducing the advertised MTU behind tunnels.',
    ],
  },
]
