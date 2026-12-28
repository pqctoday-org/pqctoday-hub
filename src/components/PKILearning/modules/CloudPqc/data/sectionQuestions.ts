// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'edge-and-tls',
    id: 'isnt-aws-application-load-balancer-negotiating-post',
    question:
      "Why isn't an AWS Application Load Balancer negotiating post-quantum TLS like CloudFront?",
    answer: [
      'AWS Application Load Balancer listeners created outside the console default to legacy ELBSecurityPolicy-2016-08, unlike CloudFront which already implements hybrid post-quantum key establishment.',
      'AWS documents that listeners created in the console default to ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09, whereas listeners created with the AWS CLI, CloudFormation, or CDK need manual selection.',
      'AWS states that security policies with PQ in their names support classical and Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM) groups, and clients must support ML-KEM to negotiate them.',
      "AWS documents that enabling Application Load Balancer connection logging shows each connection's Transport Layer Security (TLS) version in field 5 and key exchange in field 13.",
    ],
  },
  {
    section: 'edge-and-tls',
    id: 'corporate-firewalls-cloud-middleboxes-fail-post-quantum',
    question:
      'Which corporate firewalls and cloud middleboxes fail when a post-quantum TLS 1.3 ClientHello splits across two TCP packets?',
    answer: [
      'Optimized middleboxes, load balancers, TLS-proxying intermediate systems, and firewalls that inspect single packets without TCP reassembly can drop or misclassify a split ClientHello handshake message.',
      'Cloudflare explains that while operating system TCP stacks reassemble partial messages transparently, optimized middleboxes and load balancers inspecting each packet separately may fail to track connections.',
      'Palo Alto Networks reports that firewalls without SSL decryption rely on Server Name Indication (SNI) in ClientHello and misclassify traffic when fragmentation leaves the first packet incomplete.',
      'Palo Alto Networks recommends creating a No Decrypt policy to trigger its Accumulation Proxy, which reassembles fragmented ClientHello packets before policy matching.',
    ],
  },
  {
    section: 'edge-and-tls',
    id: 'origin-hop-still-vulnerable-azure-front-door',
    question:
      'Is the origin hop still vulnerable when Azure Front Door or Google Cloud Load Balancing terminates post-quantum TLS?',
    answer: [
      'Yes, the origin hop remains outside edge post-quantum key exchange on Azure Front Door and Google Cloud Load Balancing because both terminate Transport Layer Security (TLS) there.',
      'Microsoft documents that Azure Front Door opens a separate TLS connection to HTTPS origins, and the domain key exchange policy does not configure that origin connection.',
      'Google Cloud documents that post-quantum key exchange is supported only for frontend TLS connections between the client and the load balancer.',
      'Microsoft documents that Azure Front Door Premium can reach origins over Azure Private Link, routing traffic across the Microsoft backbone network and eliminating public internet exposure.',
    ],
  },
  {
    section: 'edge-and-tls',
    id: 'older-browsers-partner-api-clients-break-under',
    question:
      "Which older browsers or partner API clients break under CloudFront's TLSv1.3_2025 policy?",
    answer: [
      "Any browser, mobile app, or partner API client that supports only Transport Layer Security (TLS) 1.2 or older will fail to connect under CloudFront's TLSv1.3_2025 policy.",
      'AWS documents that TLSv1.3_2025 allows only TLSv1.3 and its three cipher suites, and a viewer must support at least one supported cipher to establish an HTTPS connection.',
      'Older clients that cannot negotiate TLS 1.3 or those TLS 1.3 cipher suites receive handshake failures because CloudFront does not fall back to TLS 1.2 under TLSv1.3_2025.',
      "AWS documents that CloudFront standard access logs record each HTTPS request's negotiated ssl-protocol and ssl-cipher fields, letting teams audit legacy viewer traffic before switching policies.",
    ],
  },
  {
    section: 'edge-and-tls',
    id: 'envoy-logs-metrics-show-whether-connections-negotiated',
    question:
      'Which Envoy logs and metrics show whether connections negotiated X25519MLKEM768 or fell back to X25519?',
    answer: [
      'Envoy Proxy provides both access log formatters and Transport Layer Security (TLS) counters that distinguish hybrid X25519MLKEM768 handshakes from classical X25519 fallback on downstream and upstream connections.',
      'Envoy Proxy documents that v1.39.0 added the %DOWNSTREAM_TLS_GROUP% and %UPSTREAM_TLS_GROUP% substitution commands to log the negotiated key agreement group such as X25519MLKEM768.',
      'Envoy Proxy also exposes listener.<address>.ssl.curves.<curve> counters for downstream connections and cluster.<name>.ssl.curves.<curve> counters for upstream connections, recording successful handshakes per key exchange group.',
      'In addition, Envoy tracks hello_retry_requests.<curve> counters on both listeners and clusters to count TLS 1.3 connections that required a HelloRetryRequest retry before negotiating that group.',
    ],
  },
  {
    section: 'edge-and-tls',
    id: 'you-temporarily-opt-out-post-quantum-key',
    question:
      'How do you temporarily opt out of post-quantum key exchange on a Google Cloud Load Balancer SSL policy?',
    answer: [
      "Google Cloud allows temporarily opting out of hybrid post-quantum key exchange by setting an SSL policy's post-quantum-key-exchange field to DEFERRED mode.",
      'Google Cloud documents that administrators can create or update an SSL policy using gcloud compute ssl-policies with --post-quantum-key-exchange DEFERRED and attach it to TargetHttpsProxy or TargetSslProxy.',
      'Google Cloud recommends keeping post-quantum key exchange enabled where possible because it defends against harvest now, decrypt later attacks where adversaries record encrypted traffic for future decryption.',
      'Google Cloud states that DEFERRED mode is temporary and delays post-quantum key exchange only until October 2027, after which it becomes enabled always.',
    ],
  },
  {
    section: 'edge-and-tls',
    id: 'you-test-from-laptop-ci-pipeline-whether',
    question:
      'How can you test from a laptop or CI pipeline whether endpoints truly negotiate X25519MLKEM768?',
    answer: [
      "OpenSSL 3.5 s_client with -tls1_3 and -groups X25519MLKEM768, or BoringSSL's bssl client with -curves, tests endpoints directly so unsupported servers fail instead of falling back.",
      'OpenSSL 3.5 documents the -tls1_3, -groups, and -brief options on openssl s_client to restrict protocol version and key exchange groups in command-line or automated pipeline checks.',
      'RFC 10024 assigns X25519MLKEM768 the IANA NamedGroup codepoint 0x11EC, combining classical X25519 with post-quantum ML-KEM-768 in Transport Layer Security (TLS) 1.3.',
      "Cloudflare documents using BoringSSL's bssl client with -curves to verify that the server's handshake output explicitly reports the hybrid post-quantum group.",
    ],
  },
  {
    section: 'kms-byok-storage',
    id: 'applications-need-code-rewrites-post-quantum-tls',
    question:
      'Do applications need code rewrites for post-quantum TLS to AWS KMS and S3, or is upgrading the SDK enough?',
    answer: [
      'Full application rewrites are usually unnecessary, because AWS states that post-quantum TLS support depends on the language runtime, SDK, and system library.',
      'AWS documents that Go 1.24 and Node.js 22.20 enable hybrid post-quantum TLS by default, requiring only a runtime upgrade.',
      'AWS documents that SDKs relying on system OpenSSL gain post-quantum TLS by running on an operating system or container with OpenSSL 3.5.',
      'For Java SDK v2 before JDK 27, AWS documents configuring the opt-in AWS Common Runtime HTTP client on the service client.',
    ],
  },
  {
    section: 'kms-byok-storage',
    id: 'azure-only-teams-while-azure-key-vault',
    question:
      'What can Azure-only teams do while Azure Key Vault lacks native ML-KEM and ML-DSA keys?',
    answer: [
      'Azure teams can protect edge traffic with hybrid TLS, use symmetric AES keys in Key Vault, and build cryptographic agility.',
      'Microsoft states that Azure Front Door supports hybrid ML-KEM key establishment for inbound TLS 1.3 to reduce harvest-now, decrypt-later risk.',
      'Microsoft documents that Azure Key Vault Premium and Managed HSM support symmetric AES hardware keys, while lacking native post-quantum key types.',
      'Microsoft advises organizations to discover, prioritize, and update cryptographic dependencies at scale so systems can adopt new algorithms rapidly.',
    ],
  },
  {
    section: 'kms-byok-storage',
    id: 'aws-kms-google-cloud-kms-handle-larger',
    question:
      'How do AWS KMS and Google Cloud KMS handle the larger sizes and state rules of ML-DSA and SLH-DSA?',
    answer: [
      'Neither ML-DSA nor SLH-DSA requires tracking per-signature key state, because both are stateless algorithms, unlike older hash-based schemes such as LMS.',
      'AWS states that AWS KMS protects ML-DSA keys in FIPS 140-3 Level 3 hardware security modules and uses an external 64-byte hash for large messages.',
      'Google Cloud documents kilobyte-scale ML-DSA and SLH-DSA signatures in Cloud KMS, including 7,856-byte signatures for SLH-DSA-SHA2-128s.',
      'Google Cloud enforces a 64 KiB raw-data request limit for pure SLH-DSA and ML-DSA, while accepting an external 64-byte representative for larger ML-DSA payloads.',
    ],
  },
  {
    section: 'kms-byok-storage',
    id: 'post-quantum-keys-kms-load-balancers-raise',
    question:
      'Will post-quantum keys in KMS and load balancers raise monthly cloud bills, and where do hidden costs appear?',
    answer: [
      'Post-quantum migration can raise cloud bills through asymmetric KMS API fees, dedicated hardware security module clusters, and load balancer capacity charges.',
      'AWS states that KMS keys cost $1 per month regardless of type, but asymmetric operations are excluded from its 20,000-request monthly free tier.',
      'AWS also notes that dedicated CloudHSM clusters add hourly fees per hardware module, while Application Load Balancers bill by Load Balancer Capacity Units.',
      'Google Cloud states that software-protected asymmetric and symmetric Cloud KMS keys share the same price, while billing operations per 10,000 actual requests.',
    ],
  },
  {
    section: 'kms-byok-storage',
    id: 'major-cloud-provider-furthest-ahead-post-quantum',
    question:
      'Which major cloud provider is furthest ahead on post-quantum cryptography, and where are the biggest gaps?',
    answer: [
      'No single cloud provider leads every layer, because AWS leads on hardware-backed KMS and private certificates while Google Cloud leads on SLH-DSA and key import.',
      'AWS documents hardware-backed ML-DSA keys in AWS KMS and ML-DSA support in AWS Private Certificate Authority for private public key infrastructure.',
      'Google Cloud documents default hybrid TLS on external load balancers plus ML-DSA, SLH-DSA, and quantum-safe key import in Cloud KMS.',
      'Major gaps remain: Microsoft Azure Key Vault lists no native post-quantum keys, and edge-to-origin TLS connections stay separate on Azure Front Door and Google load balancers.',
    ],
  },
  {
    section: 'kms-byok-storage',
    id: 'cloud-kms-envelope-encryption-work-aes-data',
    question:
      'How does cloud KMS envelope encryption work, and why are AES data keys safe while classical TLS is not?',
    answer: [
      'Envelope encryption encrypts stored data with a local data encryption key (DEK) and wraps that key under a master key inside the cloud KMS.',
      'Google Cloud states that symmetric ciphers like AES-256, which protect stored data and active sessions, are not threatened by quantum computing.',
      "IETF RFC 9958 explains that Grover's quantum search algorithm gives only a quadratic speedup and is hard to parallelize, leaving large AES keys practical.",
      "By contrast, RFC 9958 explains that Shor's algorithm breaks classical public-key algorithms used in TLS handshakes, letting attackers decrypt recorded traffic later.",
    ],
  },
  {
    section: 'kms-byok-storage',
    id: 'quantum-safe-byok-work-google-cloud-kms',
    question:
      'How does quantum-safe BYOK work in Google Cloud KMS or AWS KMS, and does HYOK still make sense?',
    answer: [
      'Google Cloud KMS supports quantum-safe Bring Your Own Key (BYOK) for software keys, whereas AWS KMS key import still wraps keys using classical RSA.',
      'Google Cloud documents that quantum-safe key import wraps imported key material in transit with Hybrid Public Key Encryption (HPKE) using X-Wing, ML-KEM-768, or ML-KEM-1024.',
      'AWS documents that AWS KMS key import uses RSA wrapping keys outside China Regions, rather than post-quantum wrapping.',
      'Hold Your Own Key (HYOK) external key managers still fit strict sovereignty mandates, though AWS and Google Cloud warn they add latency and availability risks.',
    ],
  },
  {
    section: 'saas-and-governance',
    id: 'compliance-deadlines-force-cloud-saas-stacks-drop',
    question: 'Which compliance deadlines force cloud and SaaS stacks to drop RSA and ECC by 2030?',
    answer: [
      'No United States mandate forces commercial cloud or SaaS stacks to drop RSA and elliptic curve cryptography (ECC) by 2030, though federal rules bind agencies and their suppliers.',
      'NIST IR 8547 deprecates RSA, ECDSA, and ECDH after 2030 and disallows them after 2035, guiding federal high value assets and serving as a blueprint for others.',
      'Under Executive Order 14412 and OMB Memorandum M-26-15, federal civilian agencies target mitigating quantum risk by December 31, 2030, with top systems adopting post-quantum key establishment then.',
      'OMB M-26-15 excludes national security systems under CNSA 2.0, while CISA, the Department of War, and GSA lead migration for FedRAMP federal cloud and SaaS providers.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'saas-and-governance',
    id: 'shared-database-multi-tenant-saas-app-could',
    question:
      "In a shared-database multi-tenant SaaS app, could a quantum attack on one tenant's keys expose other tenants?",
    answer: [
      "Compromising one tenant's key exposes other customers only when tenants share an encryption key or when isolation boundaries fail across shared storage.",
      "AWS states that customer-specific Key Management Service (KMS) keys help keep each customer's sensitive data isolated and inaccessible to other tenants in a shared database.",
      'NIST IR 8547 explains that symmetric encryption such as AES-256, where one secret key encrypts stored data, is significantly less vulnerable to known quantum attacks than public-key cryptography.',
      'AWS also notes that multi-tenant architectures need isolation across every shared layer, because crossing a tenant boundary in storage, backups, or indexes risks cross-tenant exposure.',
    ],
  },
  {
    section: 'saas-and-governance',
    id: 'happens-saas-vendor-upgrades-frontend-tls-but',
    question:
      'What happens if a SaaS vendor upgrades frontend TLS but its sub-processors are not post-quantum ready?',
    answer: [
      'Upgrading only frontend Transport Layer Security (TLS, the protocol encrypting network traffic) still leaves forwarded data exposed when payment, identity, or analytics sub-processors use quantum-vulnerable cryptography.',
      'CISA, NSA, and NIST warn that attackers can capture traffic protected by public-key algorithms like RSA and Elliptic Curve Diffie-Hellman today and decrypt it later with quantum computers.',
      'CISA, the Australian Cyber Security Centre, and NSA note that relying on third-party managed services and cloud capabilities means effective post-quantum transition depends on vendor readiness.',
      'CISA, NSA, and NIST advise engaging supply chain vendors on their migration timelines and updating contracts so products receive post-quantum upgrades.',
    ],
  },
  {
    section: 'saas-and-governance',
    id: 'organizations-reduce-quantum-risk-across-100-saas',
    question:
      'How can organizations reduce quantum risk across 100+ SaaS apps without infrastructure control?',
    answer: [
      'Organizations without infrastructure control reduce quantum risk by tiering applications by data confidentiality lifespan and applying contract, client-side encryption, and replacement levers.',
      'CISA, NSA, and NIST advise prioritizing high impact systems and systems with long-term confidentiality needs, while NIST IR 8547 highlights data expected to remain sensitive in 2030.',
      'CISA, NSA, and NIST urge updating contracts to require post-quantum upgrades, and AWS describes client-side encryption libraries that encrypt sensitive data before sending it to external services.',
      'Where a vendor cannot migrate, OMB Memorandum M-26-15 directs federal agencies to identify systems incapable of supporting post-quantum or hybrid cryptography and prioritize them for replacement or decommissioning.',
    ],
  },
  {
    section: 'saas-and-governance',
    id: 'post-quantum-questions-contract-commitments-belong-saas',
    question:
      'What post-quantum questions and contract commitments belong in SaaS vendor security questionnaires?',
    answer: [
      'Government guidance pairs vendor questionnaire items on cryptographic transparency, migration timelines, and supply chains with contract clauses requiring built-in or upgraded post-quantum cryptography.',
      'CISA, the Australian Cyber Security Centre, and NSA publish vendor-neutral questions to verify whether a supplier understands quantum risks, stays transparent about its cryptography, and supports timely transition.',
      'CISA, NSA, and NIST advise asking when and how vendors will deliver post-quantum updates, what migration will cost, and how their supply chain vendors will migrate.',
      'For contracts, CISA, NSA, and NIST urge requiring built-in post-quantum support and timely upgrades, while OMB M-26-15 advises clearly dividing shared cloud migration responsibilities.',
    ],
  },
  {
    section: 'shared-responsibility',
    id: 'aws-pqc-readiness-scanner-check-api-gateways',
    question:
      'Does the AWS PQC Readiness Scanner check API Gateways and NLBs and flag non-compliant AWS Organizations accounts?',
    answer: [
      'Yes, AWS offers the open-source PQC Readiness Scanner sample tool, which checks Application Load Balancers, Network Load Balancers, and Amazon API Gateway across AWS Organizations.',
      'AWS states that the scanner checks Application and Network Load Balancer listeners using HTTPS, TLS, and TCP SSL protocols, plus API Gateway REST, HTTP, and WebSocket APIs.',
      'AWS notes that its AWS Config custom Lambda rules require the Lambda function to exist in each member account, since one central Lambda cannot evaluate other accounts.',
      'AWS states that teams deploy those Lambda functions across AWS Organizations using CloudFormation StackSets and monitor compliance across accounts through AWS Config aggregators.',
    ],
  },
  {
    section: 'shared-responsibility',
    id: 'you-measure-percentage-cloudfront-alb-users-negotiate',
    question:
      'How can you measure what percentage of CloudFront and ALB users negotiate post-quantum key exchange?',
    answer: [
      'On Application Load Balancers, teams enable connection logs and query the tls_keyexchange field, while on CloudFront they forward and log the CloudFront-Viewer-TLS-Details request header.',
      'AWS documents that Application Load Balancer connection logs record tls_keyexchange for TLS and post-quantum TLS handshakes, and Amazon Athena or Splunk can query those S3 logs.',
      'AWS documents that standard CloudFront access logs record only ssl-protocol and ssl-cipher rather than the negotiated key exchange group.',
      'Instead, AWS states that CloudFront provides the CloudFront-Viewer-TLS-Details header containing the keyExchange field, such as X25519MLKEM768, so origins can log and count post-quantum connections.',
    ],
  },
  {
    section: 'shared-responsibility',
    id: 'mid-sized-aws-saas-app-post-quantum',
    question:
      'For a mid-sized AWS SaaS app, what post-quantum migration steps come first and what can wait?',
    answer: [
      'A mid-sized AWS software-as-a-service team tackles public-facing and service-to-service Transport Layer Security (TLS) first, then plans signatures, while bulk symmetric data-at-rest encryption can wait.',
      'AWS states that its top priority is harvest-now, decrypt-later network risk, so customers apply post-quantum TLS policies to load balancers and API gateways and update AWS SDKs.',
      'AWS notes that CloudFront already enables hybrid post-quantum TLS automatically for viewers, and Application Load Balancer connection logs record tls_keyexchange to track live adoption.',
      'NIST IR 8547 says signatures are not vulnerable to harvest-now, decrypt-later attacks but calls their transition urgent too, while symmetric encryption is significantly less vulnerable to quantum attacks.',
    ],
  },
  {
    section: 'shared-responsibility',
    id: 'you-discover-certificates-kms-keys-tls-policies',
    question:
      'How do you discover certificates, KMS keys, and TLS policies across a multi-cloud estate for a CBOM?',
    answer: [
      "Teams build a multi-cloud Cryptography Bill of Materials (CBOM, a structured inventory of cryptographic assets) by querying each cloud's native inventory and key APIs, then exporting to CycloneDX.",
      'AWS documents using AWS Config to inspect resource configurations and TLS policies, Certificate Manager ListCertificates to list certificates, and Key Management Service ListKeys to enumerate encryption keys.',
      'Microsoft states that Azure Resource Graph queries resources at scale across subscriptions, while Google Cloud states that Cloud Asset Inventory views and exports asset metadata for audits.',
      'OWASP CycloneDX explains that its CBOM format represents algorithms, keys, certificates, and their links to software components in one standardized machine-readable record.',
    ],
  },
]
