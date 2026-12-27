// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'os-crypto-landscape',
    id: 'minimum-macos-ios-versions-add-native-ml',
    question:
      'What minimum macOS and iOS versions add native ML-KEM for TLS, CryptoKit, and iMessage PQ3?',
    answer: [
      'Apple requires iOS 26 and macOS 26 for native post-quantum TLS and CryptoKit APIs, and iOS 17.4 and macOS 14.4 for iMessage PQ3.',
      'Apple states that iOS 26 and macOS Tahoe 26 automatically offer X25519MLKEM768, a hybrid Transport Layer Security (TLS) 1.3 key exchange, through URLSession and Network.framework.',
      'Apple lists iOS 26.0 and macOS 26.0 as the minimum versions for its CryptoKit ML-KEM (Module-Lattice key encapsulation) programming interfaces.',
      'Apple states that iMessage PQ3, its post-quantum messaging protocol using Kyber (standardized as ML-KEM), began rolling out with iOS 17.4 and macOS 14.4.',
    ],
  },
  {
    section: 'fips-mode',
    id: 'enabling-fips-mode-windows-rhel-allow-block',
    question: 'Does enabling FIPS mode on Windows or RHEL allow or block post-quantum algorithms?',
    answer: [
      'Enabling legacy FIPS mode on Windows blocks ML-KEM groups in its built-in TLS, while RHEL 10 FIPS mode allows only two hybrid key exchanges.',
      "Microsoft states that ML-KEM groups in Schannel, Windows' built-in TLS provider, are unavailable in legacy FIPS mode, which Microsoft no longer recommends or requires for FIPS approval.",
      'Red Hat states that OpenSSL 3.5 in RHEL 10 keeps post-quantum algorithms outside its FIPS provider, so FIPS mode allows only SecP256r1MLKEM768 and SecP384r1MLKEM1024 hybrid key exchanges.',
      'Red Hat states that pure post-quantum algorithms stay unavailable in RHEL FIPS mode, and customers needing strict compliance must currently choose between FIPS compliance and PQC.',
    ],
  },
  {
    section: 'fips-mode',
    id: 'linux-distributions-ship-openssl-3-5-newer',
    question:
      'Which Linux distributions ship OpenSSL 3.5 or newer with built-in FIPS 203, 204, and 205 support?',
    answer: [
      'Red Hat Enterprise Linux 10.2, Ubuntu 26.04 LTS, Debian 13, Alpine Linux 3.22, SUSE Linux Enterprise 16, and Arch Linux ship OpenSSL 3.5 or newer.',
      'OpenSSL 3.5 builds in ML-KEM key exchange (FIPS 203), ML-DSA lattice signatures (FIPS 204), and SLH-DSA hash-based signatures (FIPS 205), removing the need for external post-quantum providers.',
      'Red Hat documents that RHEL 10.2 includes ML-KEM, ML-DSA, and SLH-DSA in the default OpenSSL 3.5 provider, while Canonical states Ubuntu 26.04 LTS ships OpenSSL 3.5.',
      'Debian 13, Alpine 3.22, and SUSE Linux Enterprise 16 package OpenSSL 3.5, while Arch Linux ships OpenSSL 4.1 alongside an OpenSSL 3.5 compatibility package.',
    ],
  },
  {
    section: 'fips-mode',
    id: 'windows-11-windows-server-2025-builds-ship',
    question:
      'Which Windows 11 and Windows Server 2025 builds ship SymCrypt ML-KEM, ML-DSA, and Schannel PQC TLS?',
    answer: [
      'Microsoft added native SymCrypt ML-KEM key exchange and ML-DSA digital signature APIs in November 2025 via update KB5068861, OS builds 26100.7171 and 26200.7171.',
      'Microsoft states that KB5068861 exposes SymCrypt algorithms through Cryptography API: Next Generation (CNG) and .NET on Windows 11 24H2 and 25H2 and Windows Server 2025.',
      'Microsoft added hybrid post-quantum TLS key exchange to Schannel, its Windows TLS provider, through KB5089573 (builds 26100.8524 and 26200.8524) and, for Windows 11 26H1, KB5095091.',
      'Microsoft delivered Schannel hybrid ML-KEM TLS key exchange to Windows Server 2025 in July 2026 via KB5099536 (build 26100.33158), and these groups are disabled by default.',
    ],
  },
  {
    section: 'system-tls',
    id: 'hybrid-key-exchange-mean-x25519mlkem768-appears-tls',
    question: 'What does hybrid key exchange mean when X25519MLKEM768 appears in TLS settings?',
    answer: [
      'Hybrid key exchange runs two key agreement algorithms together in one TLS 1.3 handshake so the connection stays secure if either algorithm holds.',
      'In RFC 10024, X25519MLKEM768 combines X25519, a classical elliptic curve Diffie-Hellman method, with ML-KEM-768, a post-quantum key encapsulation method built to resist quantum computers.',
      'During the handshake, both sides exchange values for both algorithms and concatenate the two outputs into one 64-byte shared session secret.',
    ],
  },
  {
    section: 'system-tls',
    id: 'hybrid-post-quantum-encryption-combine-android-ios',
    question: 'What does hybrid post-quantum encryption combine on Android and iOS?',
    answer: [
      'Hybrid post-quantum encryption combines a classical algorithm like X25519 with a post-quantum key encapsulation algorithm like ML-KEM-768 so security holds if either remains unbroken.',
      'Apple reports that iOS 26 enables X25519MLKEM768 by default in TLS 1.3 for its URLSession and Network frameworks, pairing classical X25519 with post-quantum ML-KEM-768.',
      'Google reports that Android apps can rely on platform defaults or prioritize X25519MLKEM768 for hybrid TLS key agreement.',
      'Google also states that Android 17 and Google Play App Signing pair classical signatures with ML-DSA, a post-quantum digital signature standard, for app signing.',
    ],
  },
  {
    section: 'system-tls',
    id: 'enabling-ml-kem-early-weaken-os-security',
    question: 'Does enabling ML-KEM early weaken OS security if a classical math flaw is found?',
    answer: [
      'Enabling hybrid post-quantum key exchange early does not weaken operating system security because it retains at least the protection of traditional algorithms.',
      'Under RFC 9954, hybrid key exchange combines two methods based on different mathematical assumptions so the session key stays secure if at least one method remains unbroken.',
      'Microsoft states that hybrid TLS 1.3 key establishment acts as a hedge in case post-quantum cryptography is broken.',
      'Apple states that combining classic and post-quantum algorithms ensures updates cannot make its systems less secure than before.',
    ],
  },
  {
    section: 'system-tls',
    id: 'hybrid-mode-pure-ml-kem-better-os',
    question: 'Is hybrid mode or pure ML-KEM better in OS settings?',
    answer: [
      'Hybrid mode, which pairs classical key exchange with post-quantum ML-KEM, suits early adoption because traffic stays secure if either algorithm fails.',
      'IETF RFC 9954 explains that hybrids offer potential post-quantum security while keeping traditional protection, which some organizations may still need for rules such as NIST FIPS compliance.',
      'IETF RFC 10024 notes that hybrid X25519MLKEM768 is widely deployed and often serves as the most practical single hybrid choice for TLS 1.3.',
      'By contrast, the IETF standalone ML-KEM draft leaves pure groups unmarked as recommended and directs implementers to weigh their own security, performance, and operational constraints.',
    ],
  },
  {
    section: 'system-tls',
    id: 'trade-off-hybrid-x25519mlkem768-pure-ml-kem',
    question:
      'What is the trade-off between hybrid X25519MLKEM768 and pure ML-KEM in OS TLS settings?',
    answer: [
      'Hybrid X25519MLKEM768, which pairs classical X25519 with post-quantum ML-KEM-768, hedges against a break in either algorithm and has wide TLS 1.3 deployment support.',
      'In message size, X25519MLKEM768 sends a 1,216-byte client share and a 1,120-byte server share, adding only 32 bytes each over pure ML-KEM-768.',
      'Pure ML-KEM-1024 raises key and ciphertext sizes to 1,568 bytes each for a higher security margin without a classical backup.',
      'For compliance, RFC 10024 notes that X25519MLKEM768 requires a FIPS-certified ML-KEM module, while the IETF leaves pure ML-KEM groups unmarked as recommended for general use.',
    ],
  },
  {
    section: 'system-tls',
    id: 'post-quantum-os-settings-break-legacy-vpns',
    question: 'Can post-quantum OS settings break legacy VPNs or internal apps?',
    answer: [
      'Yes, enabling post-quantum settings can break older internal apps and network appliances when larger TLS handshakes or stricter system policies collide with legacy software.',
      'Cloudflare reports that post-quantum key shares make the ClientHello, the opening TLS message, span two packets, causing intolerant middleboxes and load balancers to drop connections.',
      'Red Hat documents that RHEL applications following system-wide cryptographic policies reject algorithms and protocols outside the policy unless administrators override them.',
      'Keeping classical groups in the Windows Supported Groups priority list allows fallback, and Red Hat supports scoped subpolicies or per-application opt-outs to protect legacy systems.',
    ],
  },
  {
    section: 'system-tls',
    id: 'macos-handle-post-quantum-tls-urlsession-versus',
    question:
      'How does macOS handle post-quantum TLS for URLSession versus bundled crypto libraries?',
    answer: [
      'Apple enables quantum-secure TLS, the encryption protocol for network connections, by default in macOS 26 for apps using its URLSession or Network frameworks.',
      "Because Apple's default applies to apps that use those system networking interfaces, apps bundling a separate cryptography library do not get it from Apple's stack.",
      'OpenSSL 3.5 and Go 1.24 each add X25519MLKEM768, a hybrid algorithm combining classical and post-quantum key exchange, inside their own independent TLS libraries.',
    ],
  },
  {
    section: 'system-tls',
    id: 'i-need-change-macos-system-settings-post',
    question: 'Do I need to change macOS System Settings for post-quantum TLS protection?',
    answer: [
      'No separate macOS System Settings toggle is needed because Apple enables hybrid post-quantum TLS, which pairs classical and quantum-resistant encryption, automatically in macOS Tahoe 26.',
      'Apple states that its URLSession and Network networking frameworks turn quantum-secure TLS on by default for all system services and apps using them.',
      'Apple also notes that connections use quantum encryption only with supporting servers, while macOS updates are installed through Software Update in System Settings.',
      "Third-party apps that bundle their own cryptography library instead of Apple's frameworks rely on updates to their own library, such as OpenSSL 3.5 or Go 1.24.",
    ],
  },
  {
    section: 'system-tls',
    id: 'i-configure-openssl-cnf-ubuntu-debian-x25519mlkem768',
    question:
      'How do I configure openssl.cnf on Ubuntu or Debian for X25519MLKEM768 without breaking legacy services?',
    answer: [
      'Ubuntu and Debian systems with OpenSSL 3.5 configure /etc/ssl/openssl.cnf by chaining openssl_conf through ssl_conf, [ssl_sect], and [system_default_sect], where Groups lists X25519MLKEM768 first.',
      'OpenSSL states that the system_default section applies to every new TLS context, and OpenSSL 3.5 already places X25519MLKEM768, a hybrid post-quantum group, first by default.',
      'Debian 13 upgrades OpenSSL from 3.0 to 3.5, and OpenSSL notes that hybrid post-quantum key exchange produces significantly larger handshake messages than classical groups.',
      'To exempt a legacy service that fails on larger handshakes, the OPENSSL_CONF environment variable can point that service to a separate configuration file.',
    ],
  },
  {
    section: 'system-tls',
    id: 'openssls-post-quantum-rollout-linux-compare-microsofts',
    question:
      "How does OpenSSL's post-quantum rollout on Linux compare to Microsoft's SymCrypt approach on Windows?",
    answer: [
      'Microsoft delivers post-quantum cryptography through one central library and keeps its TLS groups off by default, whereas OpenSSL ships it in providers that recent Linux distributions enable.',
      'Microsoft builds post-quantum algorithms into SymCrypt, its core cryptographic library, and exposes them through Cryptography API: Next Generation (CNG) and Schannel, the Windows TLS stack.',
      'Microsoft states that post-quantum ML-KEM groups in Windows 11 24H2 and Windows Server 2025 are disabled by default and require explicit configuration.',
      'OpenSSL 3.5 instead places ML-KEM in its default and FIPS providers, modular algorithm backends, and Linux distributions like RHEL 10.1 include post-quantum support in their default policy.',
    ],
  },
  {
    section: 'system-tls',
    id: 'operating-system-furthest-ahead-default-post-quantum',
    question: 'Which operating system is furthest ahead on default post-quantum protection?',
    answer: [
      'No single operating system leads in every layer, but macOS and recent Linux releases lead on default TLS encryption while Android leads on boot and app signing.',
      "Apple states that macOS Tahoe 26 automatically advertises hybrid quantum-secure key exchange in TLS 1.3 connections, and Red Hat includes post-quantum support in RHEL 10.1's default policy.",
      'Google says Android 17 ships post-quantum ML-DSA digital signatures for verified boot, hardware keystore keys, and Play app signing, while Android is still adding post-quantum TLS upgrades.',
      'Microsoft documents that post-quantum ML-KEM groups in Windows 11 24H2 and Windows Server 2025 remain disabled by default and require explicit configuration.',
    ],
  },
  {
    section: 'system-tls',
    id: 'flawed-post-quantum-algorithm-operating-system-disabled',
    question: 'Can a flawed post-quantum algorithm in an operating system be disabled quickly?',
    answer: [
      'Yes, administrators can disable a flawed post-quantum algorithm through operating system settings while hybrid key exchange preserves classical encryption.',
      'Microsoft explains that hybrid cryptography pairs a classical and a post-quantum algorithm so protection holds if the post-quantum algorithm proves weaker than expected.',
      'On Windows, Microsoft documents that administrators can remove any group by omitting it from the Group Policy ECC Curve Order list or changing groups with PowerShell.',
      'On Linux, OpenSSL configuration files restrict allowed TLS groups with the Groups setting, and Red Hat manages system-wide post-quantum algorithms through cryptographic policies.',
    ],
  },
  {
    section: 'system-tls',
    id: 'tls-connections-from-updated-operating-systems-hang',
    question:
      'Why do TLS connections from updated operating systems hang or reset behind corporate firewalls when hybrid ML-KEM is enabled?',
    answer: [
      'Hybrid ML-KEM enlarges the TLS ClientHello, the opening handshake message, so it splits across two network packets that buggy corporate firewalls fail to handle.',
      'Cloudflare notes that middleboxes, meaning devices inspecting or forwarding traffic, often look at each packet separately and may fail to reassemble a split ClientHello.',
      'Apple warns that updated macOS devices can fail to reach legacy systems whose TLS implementations cannot read large ClientHello messages.',
      'Administrators can diagnose hangs by testing endpoints with macOS nscurl, checking intermediate devices for larger handshakes, and temporarily removing hybrid groups through system policy.',
    ],
  },
  {
    section: 'system-tls',
    id: 'larger-ml-kem-clienthello-packets-ml-dsa',
    question:
      'Will larger ML-KEM ClientHello packets and ML-DSA certificate chains cause TCP fragmentation and extra round trips?',
    answer: [
      'Yes, larger post-quantum messages can split the opening TLS ClientHello across multiple network packets and trigger extra round trips when certificate chains exceed TCP limits.',
      'Cloudflare notes that the ClientHello previously almost always fit in one network packet, whereas post-quantum key agreement adds 1.2 kilobytes from client to server.',
      'Cloudflare explains that TCP typically starts by sending ten packets of about 1.4 kilobytes, roughly 14 kilobytes, while ML-DSA public keys and signatures add 14.7 kilobytes.',
      'Cloudflare explains that filling the congestion window forces a full extra round trip before continuing, and this delay grows stronger on higher-latency links.',
    ],
  },
  {
    section: 'system-tls',
    id: 'much-extra-cpu-latency-x25519mlkem768-add-linux',
    question:
      'How much extra CPU and latency does X25519MLKEM768 add on Linux reverse proxies or Windows IIS?',
    answer: [
      'Microsoft reports that hybrid X25519-MLKEM768 key exchange adds a 3% to 6% latency increase and under a 1% processor hit compared with classical X25519.',
      'Microsoft measured those figures on Azure Linux running the nginx reverse proxy with OpenSSL and SymCrypt, and saw similar results with https.sys on Windows Server 2025.',
      'AWS reports that hybrid ML-KEM adds roughly 80 to 150 microseconds of compute time per TLS handshake, a one-time startup cost spread across reused HTTP requests.',
    ],
  },
  {
    section: 'system-tls',
    id: 'update-crypto-policies-push-post-quantum-preferences',
    question:
      'How does update-crypto-policies push post-quantum preferences to OpenSSL, GnuTLS, and OpenSSH on RHEL and Fedora?',
    answer: [
      'On RHEL and Fedora, update-crypto-policies reads the policy selected in /etc/crypto-policies/config and generates individual configuration files for supported cryptographic libraries inside /etc/crypto-policies/back-ends.',
      'Red Hat states that starting with RHEL 10.1, the DEFAULT policy automatically prefers hybrid post-quantum key exchange, such as ML-KEM with classical curves, for TLS and SSH.',
      'OpenSSL, GnuTLS, and OpenSSH each read their generated back-end files by default to inherit cipher, protocol, and key-exchange preferences unless an application overrides them.',
      'Because libraries load these files at startup, long-running services have to be restarted after a policy change for the updated settings to take effect.',
    ],
  },
  {
    section: 'system-tls',
    id: 'windows-use-post-quantum-algorithms-schannel-cng',
    question:
      'How does Windows use post-quantum algorithms in Schannel and CNG without breaking older apps?',
    answer: [
      'Windows keeps older applications working by requiring explicit API calls for post-quantum algorithms in CNG and keeping hybrid TLS groups disabled by default in Schannel.',
      'Microsoft documents that CNG, the Cryptography API: Next Generation, uses ML-KEM only when an application explicitly calls BCryptGenerateKeyPair with the BCRYPT_MLKEM_ALG_HANDLE algorithm handle.',
      'Microsoft states that Schannel, the built-in Windows TLS provider, supports post-quantum ML-KEM groups starting in Windows 11 24H2 and Windows Server 2025, but disables them by default.',
      'Before enabling hybrid groups, Microsoft instructs administrators to test intermediate devices to make sure they can handle larger handshake messages.',
    ],
  },
  {
    section: 'system-tls',
    id: 'windows-11-enable-post-quantum-encryption-automatically',
    question: 'Does Windows 11 enable post-quantum encryption automatically or with a toggle?',
    answer: [
      'Microsoft states that Windows 11 version 24H2 and later and Windows Server 2025 disable post-quantum key exchange by default, so it is not automatic.',
      'Microsoft documents using Group Policy or PowerShell TLS cmdlets, which are built-in commands for Transport Layer Security, rather than a Windows Settings toggle.',
      'Microsoft documents enabling these groups in Group Policy through the ECC Curve Order setting, an elliptic curve priority list where administrators list every enabled group.',
    ],
  },
  {
    section: 'system-tls',
    id: 'group-policy-registry-powershell-settings-enable-disable',
    question:
      'What Group Policy, Registry, or PowerShell settings enable or disable ML-KEM hybrid key exchange in Windows Schannel?',
    answer: [
      'Microsoft documents Computer Configuration > Administrative Templates > Network > SSL Configuration Settings > ECC Curve Order to enable x25519_mlkem768 in Schannel, the Windows Transport Layer Security stack.',
      'Microsoft states that any unlisted group is disabled, and disabling or not configuring ECC Curve Order restores the default order without post-quantum groups.',
      'Microsoft maps that policy to SOFTWARE\\Policies\\Microsoft\\Cryptography\\Configuration\\SSL\\00010002, and warns that directly updating registry settings for default priority ordering is unsupported and may reset with updates.',
      'Microsoft documents Enable-TlsEccCurve -Name "X25519_MLKEM768" -Position 0 in PowerShell to enable it and Disable-TlsEccCurve -Name to disable it, though Group Policy overrides PowerShell.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'android-deliver-post-quantum-cryptography-through-google',
    question:
      'Does Android deliver post-quantum cryptography through Google Play system updates or major OS upgrades?',
    answer: [
      'Android updates its transport cryptography library through Google Play system updates on Android 10 or later, while hardware-backed post-quantum keys require a major OS upgrade.',
      'Google documents that Android 10 introduced Mainline, a modular update system that pushes modules like Conscrypt through Google Play system updates outside normal releases.',
      'Google states that Conscrypt bundles BoringSSL, its OpenSSL fork for Android Transport Layer Security (TLS), and gained an updatable root trust store starting in Android 14.',
      'Google reports that Android 17 introduced Module-Lattice-Based Digital Signature Algorithm (ML-DSA) verification in Android Verified Boot and hardware-backed ML-DSA keys in Android Keystore.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'chrome-node-js-go-ignore-operating-system',
    question: 'Why do Chrome, Node.js, and Go ignore operating system post-quantum TLS policies?',
    answer: [
      'Chrome, Node.js, and Go ignore operating system Transport Layer Security (TLS) policies because each ships its own cryptographic library instead of calling the system stack.',
      'Google states that Chrome uses BoringSSL, its OpenSSL fork, and Google Enterprise documentation notes that the deprecated PostQuantumKeyAgreementEnabled policy controlled post-quantum key agreement through Chrome 146.',
      'Node.js documents that its TLS module runs on OpenSSL, with key exchange groups configured through ecdhCurve and OpenSSL settings loaded via the --openssl-config flag or OPENSSL_CONF.',
      "Go's standard library implements TLS natively in crypto/tls, enabling the hybrid post-quantum X25519MLKEM768 key exchange by default since Go 1.24 unless CurvePreferences or GODEBUG=tlsmlkem=0 changes it.",
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'upgrading-servers-rsa-4096-ecdsa-p-384',
    question: 'Does upgrading servers to RSA-4096 or ECDSA P-384 protect against quantum attacks?',
    answer: [
      'No, upgrading servers to larger RSA or Elliptic Curve Digital Signature Algorithm (ECDSA) keys does not protect against a cryptographically relevant quantum computer.',
      "IETF RFC 9958 explains that Shor's quantum algorithm efficiently solves integer factorization and discrete logarithms, breaking RSA and elliptic curve cryptography despite larger key sizes.",
      'Because larger classical keys cannot provide a secure defense, IETF RFC 9958 states that systems need a complete replacement with post-quantum algorithms based on different math.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'older-laptops-servers-need-replacement-post-quantum',
    question:
      'Do older laptops and servers need replacement for post-quantum security, or is a software update enough?',
    answer: [
      'For most current laptops and servers, post-quantum cryptography arrives through a software update rather than an immediate hardware replacement.',
      'The UK National Cyber Security Centre states that post-quantum cryptography can be deployed on many existing PCs and smartphones with a software update.',
      'The agency adds that organizations using standard commodity hardware such as laptops, phones, servers, and routers generally rely on normal hardware refresh cycles instead of wholesale replacement.',
      'For older devices or infrastructure that cannot be upgraded to post-quantum cryptography, the agency notes that system owners need to plan replacement during scheduled technology refresh cycles.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'two-year-old-laptop-become-obsolete-post',
    question:
      'Will a two-year-old laptop become obsolete for post-quantum security because it lacks a quantum chip?',
    answer: [
      'No, a two-year-old laptop does not need a quantum chip to use post-quantum security.',
      "Post-quantum cryptography uses new mathematical problems designed to resist both conventional and quantum computers, and Apple notes that these protocols run on today's ordinary classical computers.",
      'The UK National Cyber Security Centre confirms that post-quantum cryptography can be deployed on many existing PCs and smartphones through a regular software update.',
    ],
  },
  {
    section: 'system-tls',
    id: 'post-quantum-tls-android-matter-mobile-apps',
    question:
      'Why does post-quantum TLS on Android matter if mobile apps mostly use short-lived API sessions?',
    answer: [
      'Even short API sessions carry harvest now, decrypt later risk whenever the information sent inside them stays sensitive for years.',
      'NIST notes that confidential data such as medical records and financial statements remains valuable for years, so adversaries can record encrypted traffic now and decrypt it later.',
      'Android provides its system Transport Layer Security (TLS) stack through the modular Conscrypt component, which delivers security updates without waiting for full operating system upgrades.',
      'Google advises backend operators to adopt the hybrid X25519MLKEM768 post-quantum key exchange and tells mobile apps to rely on platform defaults unless they configure custom lists.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'internal-active-directory-domain-private-pki-face',
    question: 'Does an internal Active Directory domain and private PKI face a quantum threat?',
    answer: [
      'Yes, an internal Active Directory domain and private public key infrastructure (PKI, the system issuing digital certificates) still face quantum risks without internet exposure.',
      'Microsoft states that Active Directory Certificate Services (AD CS, Windows enterprise certificate software) faces harvest now, decrypt later capture and long-lived root certificate forgery.',
      'The UK National Cyber Security Centre states that discovery includes internal systems and that migrating an enterprise PKI requires a new post-quantum root and reissuing every certificate.',
      'The UK National Cyber Security Centre also notes that enterprise migration takes multiple years across iterative deployment and testing cycles.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'operating-systems-deploying-ml-kem-before-ml',
    question:
      'Why are operating systems deploying ML-KEM before ML-DSA certificates and code signing?',
    answer: [
      'Operating systems deploy ML-KEM, a quantum-resistant key exchange, first because attackers can record encrypted connections today and decrypt them later.',
      'Cloudflare notes that ML-DSA, a post-quantum digital signature algorithm, produces much larger keys and signatures that add tens of kilobytes per Transport Layer Security (TLS) handshake.',
      'Red Hat reported in February 2026 that no public certificate authorities offered post-quantum certificates, and Microsoft states that ML-DSA requires newly installed certificate authorities.',
      'Red Hat also keeps classic RSA signatures alongside post-quantum package signatures because older systems can only verify the classic format.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'bitlocker-filevault-linux-luks-broken-by-quantum',
    question: 'Are BitLocker, FileVault, and Linux LUKS broken by quantum computers?',
    answer: [
      'No, BitLocker, FileVault, and Linux LUKS protect drives with AES, a symmetric encryption cipher that is not significantly weakened by quantum computers.',
      "NIST explains that Grover's quantum search algorithm must run in series for its full speedup, so it will quite likely give little or no advantage in attacking AES.",
      'Microsoft sets BitLocker to 128-bit XTS-AES by default, Apple uses AES-XTS in FileVault, and Linux LUKS defaults to 256-bit AES-XTS.',
      'NIST says applications can keep using AES, though public-key parts such as BitLocker Network Unlock RSA keys and firmware updates still need post-quantum upgrades.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'team-inventory-across-windows-macos-linux-endpoints',
    question: 'What should an IT team inventory across Windows, macOS, and Linux endpoints?',
    answer: [
      'CISA, NSA, and NIST advise inventorying where quantum-vulnerable public-key cryptography appears in network protocols, end-user systems, servers, applications, and associated libraries.',
      'Those agencies also include digital signature systems, software and firmware updates, and embedded vendor cryptography, correlated with existing asset, identity, and endpoint tools.',
      'The UK National Cyber Security Centre adds mapping networking hardware such as VPNs, gateways, and routers while recording version numbers and patch levels.',
      'CISA also lists operating systems, certificate authorities, public key infrastructure software, and hardware security modules among technology categories transitioning to post-quantum standards.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'operating-system-post-quantum-support-protect-whole',
    question:
      'Does operating system post-quantum support protect a whole computer or just web browsing?',
    answer: [
      'Post-quantum support in an operating system protects network protocols that use public-key cryptography, covering more than web browsing but separate from local disk encryption.',
      'Apple adds post-quantum key exchange to macOS system Transport Layer Security (TLS), VPN, and Secure Shell (SSH), while Red Hat enables it for TLS and SSH.',
      'Local disk encryption relies on symmetric ciphers such as AES, which the UK National Cyber Security Centre says are not significantly impacted by quantum computers.',
      'Browsers like Google Chrome and Firefox ship their own cryptography implementations, so their post-quantum TLS protection operates independently of operating system networking APIs.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'os-subsystems-besides-tls-ssh-rely-quantum',
    question: 'Which OS subsystems besides TLS and SSH rely on quantum-vulnerable cryptography?',
    answer: [
      'Beyond TLS and SSH, operating systems also rely on public-key cryptography, which uses paired public and private keys, for Secure Boot, kernel modules, and certificate-based Kerberos logins.',
      'Microsoft requires firmware components to be signed with at least RSA-2048 for Secure Boot, while Linux kernel module signing supports RSA and ECDSA alongside post-quantum ML-DSA.',
      'Core Kerberos uses symmetric cryptography, where both sides share one secret key, whereas its PKINIT extension adds public-key signatures and encryption to initial authentication.',
      'Microsoft documents that Windows SMB file sharing encrypts traffic with symmetric AES-128-GCM or AES-256-GCM ciphers and negotiates authentication packages such as Kerberos or NTLM.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'changes-inside-operating-system-post-quantum-cryptography',
    question:
      "What changes inside an operating system for post-quantum cryptography compared to an app's own libraries?",
    answer: [
      'Operating system updates add post-quantum algorithms to shared system libraries, networking frameworks, and default settings used by apps that call platform interfaces.',
      'Microsoft adds hybrid key exchange, pairing classical and post-quantum algorithms, to the Windows TLS stack, managed through Group Policy, device management, or PowerShell.',
      'Apple enables quantum-secure TLS encryption by default in its platform networking interfaces, automatically covering system services and apps that use them.',
      'By contrast, apps that bundle their own cryptography library, such as Chrome with BoringSSL or Go programs using crypto/tls, depend on their own updates and defaults.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'os-vendors-update-tls-vpns-before-disk',
    question:
      'Why do OS vendors update TLS and VPNs before disk encryption like BitLocker or FileVault?',
    answer: [
      'Vendors update TLS and VPN connections first because attackers can record network traffic today and break their public-key exchange later with a future quantum computer.',
      "Classical public-key algorithms face dramatic quantum attacks such as Shor's algorithm, putting recorded TLS and IKEv2 VPN handshakes at risk now.",
      'By contrast, the UK National Cyber Security Centre states that quantum computers do not significantly weaken symmetric encryption like AES when suitable key sizes are used.',
      'Microsoft documents that BitLocker encrypts volumes with 128-bit or 256-bit AES, and Apple states that FileVault protects full volumes using the AES-XTS symmetric encryption algorithm.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'mixed-linux-windows-macos-fleet-audited-classical',
    question:
      'How can a mixed Linux, Windows, and macOS fleet be audited for classical-only TLS or SSH?',
    answer: [
      'Auditing a mixed fleet combines passive network traffic monitoring across all operating systems with active server checks and platform-specific client or daemon logs.',
      'Passive network monitors such as Zeek log negotiated SSH sessions in ssh.log and observe TLS 1.3 key-exchange groups to spot where classical negotiation persists.',
      'OpenSSH 10.1 and later warn by default whenever a connection negotiates a non-post-quantum key agreement algorithm, flagging classical-only SSH sessions on machines that run those versions.',
      'Apple provides nscurl on macOS Tahoe 26 to check the negotiated TLS key exchange group, while Microsoft offers Windows Schannel event logging in the System log.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'could-attacker-decrypt-recorded-windows-vpn-traffic',
    question: 'Could an attacker decrypt recorded Windows VPN traffic years later?',
    answer: [
      'Yes, an attacker who stores classical-only Windows VPN traffic today could decrypt it later once a sufficiently powerful quantum computer exists.',
      'RFC 8784 notes that standard IKEv2, a built-in Windows VPN protocol, could be broken this way unless a post-quantum pre-shared key is mixed in.',
      'Microsoft documents classical Diffie-Hellman groups for Windows IKEv2 and places post-quantum IPsec on its roadmap, beyond the hybrid TLS updates shipped in 2026.',
      'Third-party VPNs on Windows can reduce this risk sooner, because WireGuard supports an optional symmetric pre-shared key mixed into its public-key handshake for post-quantum resistance.',
    ],
  },
  {
    section: 'os-crypto-landscape',
    id: 'symcrypt-cng-schannel-fit-together-ml-kem',
    question: 'How do SymCrypt, CNG, and Schannel fit together for ML-KEM and ML-DSA on Windows?',
    answer: [
      'Microsoft layers Windows post-quantum cryptography across SymCrypt for core math, CNG for application interfaces, and Schannel for encrypted network connections.',
      'Microsoft explains that its open-source SymCrypt library powers Cryptography API: Next Generation (CNG), exposing ML-KEM for sharing secret keys and ML-DSA for digital signatures to Windows applications.',
      'Microsoft embeds SymCrypt inside the Windows Cryptographic Primitives Libraries that handle low-level CNG operations.',
      'Microsoft notes that Schannel, the built-in Windows Transport Layer Security (TLS) stack, uses the CNG cryptographic provider and adds post-quantum hybrid key exchange for TLS connections.',
    ],
  },
  {
    section: 'package-signing',
    id: 'post-quantum-signing-urgent-firmware-secure-boot',
    question:
      'Why is post-quantum signing urgent for firmware, Secure Boot, and OS updates on long-lived hardware?',
    answer: [
      'Post-quantum signing for firmware, Secure Boot, and operating system updates is urgent because some long-lived devices cannot have their signature verification code updated after manufacture.',
      'Although signatures do not face harvest-now-decrypt-later recording attacks, NIST explains that signature migration is urgent because it takes longer, is more complex, and requires wider coordination.',
      'NIST notes that when verification code cannot be updated after manufacture, devices still expected to run when quantum computers arrive need quantum-resistant code signing built in early.',
      'The UK National Cyber Security Centre warns that future quantum computers could forge signatures or tamper with authenticated updates, threatening long-lived root trust anchors.',
    ],
  },
  {
    section: 'package-signing',
    id: 'ml-dsa-slh-dsa-makes-more-sense',
    question:
      'Between ML-DSA and SLH-DSA, which makes more sense for OS code signing, kernel modules, and firmware?',
    answer: [
      'ML-DSA fits general operating system code signing and kernel modules, while SLH-DSA suits firmware updates where slower speeds and larger signatures are not a bottleneck.',
      'NIST designates ML-DSA, which relies on lattice math, as the primary signature standard and hash-based SLH-DSA as a backup built on cryptographic hash functions.',
      'Red Hat notes that ML-DSA signatures are fast and small, whereas SLH-DSA relies on decades-old hash functions but produces considerably larger signatures with much slower verification.',
      'The Linux kernel already supports ML-DSA for built-in module signing, while the UK National Cyber Security Centre notes that hash-based SLH-DSA can fit firmware and software signing.',
    ],
  },
  {
    section: 'ssh-host-keys',
    id: 'ssh-fail-warn-about-post-quantum-key',
    question:
      'Why does ssh fail or warn about post-quantum key exchange after upgrading OpenSSH on Ubuntu or Fedora?',
    answer: [
      'OpenSSH 10.1 warns users whenever a connection uses classical key exchange instead of a post-quantum algorithm to flag store now, decrypt later risk.',
      'OpenSSH explains that this warning means the server did not offer mlkem768x25519-sha256 or sntrup761x25519-sha512, or disabled them in its KexAlgorithms setting.',
      'OpenSSH 10.0 also removed weak DSA digital signatures and changed its banner to SSH-2.0-OpenSSH_10.0, which can break older peers or version checks.',
      'OpenSSH recommends updating the server or checking KexAlgorithms, or silencing the warning selectively with WarnWeakCrypto no-pq-kex in ssh_config.',
    ],
  },
  {
    section: 'system-tls',
    id: 'macos-ios-apps-using-urlsession-network-framework',
    question:
      'On macOS and iOS, do apps using URLSession and Network.framework get hybrid ML-KEM TLS automatically, or do they have to opt in via Security.framework?',
    answer: [
      'They get it automatically: Apple states that URLSession and Network frameworks enable quantum-secure TLS by default in iOS 26, iPadOS 26, and macOS 26.',
      'Apple documents that TLS 1.3 connections on those operating systems automatically advertise X25519MLKEM768 (a hybrid post-quantum key exchange combining X25519 and ML-KEM-768) in the ClientHello message.',
      'Apple documents that servers without support select another advertised group so connections remain compatible, while legacy clients using SecureTransport APIs in Security.framework cannot use TLS 1.3.',
    ],
  },
]
