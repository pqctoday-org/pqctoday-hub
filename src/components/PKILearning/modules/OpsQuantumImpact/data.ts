// SPDX-License-Identifier: AGPL-3.0-only
import type { RoleGuideData } from '../../common/roleGuide/types'
import {
  MEASURED_HANDSHAKE_FACTS,
  formatBytes,
} from '@/components/PKILearning/common/protocolHandshakes/measuredHandshakeFacts'

export const OPS_GUIDE_DATA: RoleGuideData = {
  roleId: 'ops',
  roleLabel: 'IT Ops / DevOps',
  tagline:
    'You deploy, monitor, and operate the cryptographic infrastructure that protects the organization. PQC migration starts with your toolchain.',

  urgencyStatement:
    'Certificate rotation, VPN tunnel configuration, SSH key management, and TLS termination are all in your domain \u2014 and all will change with PQC. Larger certificates, different key exchange protocols, and new monitoring thresholds mean your operational playbooks need updating before the migration begins. If you manage the infrastructure, you are on the front line of the quantum transition.',

  threatImpacts: [
    {
      id: 'cert-rotation',
      title: 'Certificate Rotation at Scale',
      description:
        'PQC signatures and public keys are much larger than ECDSA ones: GSMA PQ.04 (Table 5) lists an ML-DSA-65 signature of 3,309 B and a public key of 1,952 B, against 64 B for both an ECDSA-256 signature and public key. The key and signature in one ML-DSA-65 certificate therefore add up to 5,261 B, against 128 B for ECDSA-256, before any other fields. With the same other fields, an ML-DSA-65 certificate is therefore about 5.1 KB larger than an ECDSA-256 one. Chains, extensions and SLH-DSA change the sizes. Automated certificate management (ACME, cert-manager) needs testing with new sizes.',
      severity: 'critical',
      timeframe: 'Planning window 2025-2028 (editorial estimate, not a regulatory date)',
      exampleScenario:
        'Your Kubernetes cluster uses cert-manager to auto-rotate 500 TLS certificates. In this illustration, ML-DSA-65 certificates run about 5.5KB each vs. about 1.4KB for a typical ECDSA certificate. These sample sizes alone do not establish a cert-manager CRD limit or a renewal failure. Use your own tools to measure Secret, chain, key, API and ingress constraints, then test renewal and visible error handling against the actual configuration.',
    },
    {
      id: 'vpn-ssh-upgrade',
      title: 'VPN & SSH Key Exchange Upgrades',
      description:
        'IPsec IKEv2 and SSH key exchange protocols must transition to PQC across entire device fleets.',
      severity: 'critical',
      timeframe: 'Planning window 2025-2030 (editorial estimate, not a regulatory date)',
      exampleScenario:
        'Your organization has 2,000 remote workers using IPsec VPN with ECDH key exchange. The security team mandates ML-KEM migration, but 30% of your VPN concentrators don\u2019t support the new key exchange. You face a fleet-wide hardware refresh.',
    },
    {
      id: 'monitoring-thresholds',
      title: 'Performance Monitoring Thresholds',
      description:
        'PQC operations have different performance profiles. Existing monitoring baselines, alerts, and SLAs need recalibration.',
      severity: 'high',
      timeframe: 'Planning window 2025-2028 (editorial estimate, not a regulatory date)',
      exampleScenario: `In this example, your TLS handshake alerts were tuned for classical handshakes. Hybrid ML-KEM key exchange makes handshake messages larger (in the Hub's sample capture, ${formatBytes(MEASURED_HANDSHAKE_FACTS.hybrid.clientHelloBytes - MEASURED_HANDSHAKE_FACTS.classical.clientHelloBytes)} B more in the ClientHello for X25519MLKEM768 and ${formatBytes(MEASURED_HANDSHAKE_FACTS.hybrid.serverHelloBytes - MEASURED_HANDSHAKE_FACTS.classical.serverHelloBytes)} B more in the ServerHello), and for IKEv2 VPNs adds an extra IKE_INTERMEDIATE round trip. After PQC migration, size- and latency-based alerts may fire for the wrong reason until thresholds are re-baselined from your own measurements. Real performance issues can then be lost in the noise.`,
    },
    {
      id: 'deployment-pipelines',
      title: 'CI/CD Pipeline Updates',
      description:
        'Build, sign, and deploy pipelines need PQC-aware signing verification and certificate validation.',
      severity: 'high',
      timeframe: 'Planning window 2026-2030 (editorial estimate, not a regulatory date)',
      exampleScenario:
        'Your deployment pipeline verifies container image signatures with ECDSA before rolling out. When the signing team switches to ML-DSA, your verification step fails and blocks all deployments until the pipeline is updated.',
    },
    {
      id: 'config-management',
      title: 'Configuration Management Drift',
      description:
        'Ansible/Terraform/Chef crypto configurations (cipher suites, key types, algorithm settings) must be updated fleet-wide.',
      severity: 'medium',
      timeframe: 'Planning window 2025-2028 (editorial estimate, not a regulatory date)',
      exampleScenario:
        'Your Ansible playbooks hardcode `tls_cipher_suites: ECDHE-ECDSA-AES256-GCM-SHA384` across 300 servers. PQC migration requires updating every configuration template and testing for backward compatibility during the phased rollout.',
    },
    {
      id: 'incident-response',
      title: 'Incident Response Procedures',
      description:
        'Key compromise procedures, certificate revocation workflows, and crypto-failure runbooks need PQC-specific updates.',
      severity: 'medium',
      timeframe: 'Planning window 2026-2030 (editorial estimate, not a regulatory date)',
      exampleScenario:
        'A PQC key compromise is detected. Your incident response runbook covers RSA/ECC revocation but has no procedure for ML-DSA key compromise. The team loses hours figuring out the PQC-specific revocation and re-keying process.',
    },
  ],

  selfAssessment: [
    {
      id: 'manages-certs',
      label: 'I manage TLS certificate lifecycle (issuance, renewal, revocation)',
      weight: 15,
    },
    {
      id: 'manages-vpn',
      label: 'I configure and maintain VPN gateways or SSH infrastructure',
      weight: 15,
    },
    {
      id: 'manages-fleet',
      label: 'I manage a fleet of 100+ servers, containers, or devices',
      weight: 10,
    },
    {
      id: 'config-mgmt',
      label: 'I use configuration management tools (Ansible, Terraform, Chef)',
      weight: 10,
    },
    {
      id: 'cicd-pipeline',
      label: 'I maintain CI/CD pipelines with cryptographic verification steps',
      weight: 10,
    },
    { id: 'monitoring', label: 'I set and maintain performance monitoring thresholds', weight: 8 },
    {
      id: 'no-pqc-playbook',
      label: 'We have no operational playbooks for PQC migration or PQC incident response',
      weight: 12,
    },
    {
      id: 'manual-cert',
      label: 'Some certificate operations are still manual (not fully automated)',
      weight: 10,
    },
    {
      id: 'multi-ca',
      label: 'We use certificates from multiple CAs with different PQC timelines',
      weight: 10,
    },
  ],

  skillGaps: [
    {
      id: 'cert-lifecycle',
      category: 'Certificate Operations',
      skill: 'PQC Certificate Lifecycle',
      description:
        'Managing issuance, renewal, rotation, and revocation of PQC and hybrid certificates at scale.',
      targetLevel: 'advanced',
      linkedModules: [{ id: 'pki-workshop', label: 'PKI' }],
    },
    {
      id: 'tls-config',
      category: 'Certificate Operations',
      skill: 'PQC TLS Configuration',
      description:
        'Configuring servers, load balancers, and proxies for PQC TLS named groups and signature schemes.',
      targetLevel: 'advanced',
      linkedModules: [
        { id: 'tls-basics', label: 'TLS Basics' },
        { id: 'os-pqc', label: 'OS PQC' },
      ],
    },
    {
      id: 'vpn-ssh-config',
      category: 'Network Security',
      skill: 'PQC VPN & SSH Configuration',
      description:
        'Configuring IPsec IKEv2 with ML-KEM and SSH with PQC key exchange across device fleets.',
      targetLevel: 'intermediate',
      linkedModules: [
        { id: 'vpn-pqc', label: 'VPN PQC' },
        { id: 'ssh-pqc', label: 'SSH PQC' },
        { id: 'network-security-pqc', label: 'Network Security' },
      ],
    },
    {
      id: 'kms-ops',
      category: 'Key Management',
      skill: 'KMS Operations for PQC',
      description:
        'Operating key management systems with PQC key types, rotation policies, and envelope encryption.',
      targetLevel: 'intermediate',
      linkedModules: [
        { id: 'kms-pqc', label: 'KMS & PQC' },
        { id: 'database-encryption-pqc', label: 'Database Encryption' },
      ],
    },
    {
      id: 'fleet-migration',
      category: 'Migration Operations',
      skill: 'Fleet Migration Planning',
      description:
        'Planning and executing phased PQC rollouts across server/container fleets with rollback capabilities.',
      targetLevel: 'intermediate',
      linkedModules: [{ id: 'migration-program', label: 'Migration Program' }],
    },
    {
      id: 'monitoring-pqc',
      category: 'Migration Operations',
      skill: 'PQC Monitoring & Alerting',
      description:
        'Establishing monitoring baselines for PQC handshake latency, key generation times, and certificate sizes.',
      targetLevel: 'basic',
      linkedModules: [],
    },
    {
      id: 'iot-ops',
      category: 'Specialized Operations',
      skill: 'IoT/OT PQC Operations',
      description:
        'Managing PQC transitions for constrained IoT devices and operational technology systems.',
      targetLevel: 'basic',
      linkedModules: [
        { id: 'iot-pqc', label: 'IoT & Embedded PQC' },
        { id: 'secure-boot-pqc', label: 'Secure Boot' },
      ],
    },
    {
      id: 'crypto-agility-ops',
      category: 'Specialized Operations',
      skill: 'Operational Crypto Agility',
      description:
        'Maintaining systems that support algorithm switching without downtime or data loss.',
      targetLevel: 'basic',
      linkedModules: [{ id: 'crypto-agility', label: 'Crypto Agility' }],
    },
  ],

  knowledgeDomains: [
    {
      name: 'Certificate & TLS Operations',
      description: 'Master PQC certificate management and TLS configuration at scale.',
      modules: [
        { id: 'tls-basics', label: 'TLS Basics' },
        { id: 'pki-workshop', label: 'PKI' },
      ],
    },
    {
      name: 'Network Protocol Migration',
      description: 'Configure VPN, SSH, and web gateways for PQC key exchange.',
      modules: [
        { id: 'vpn-pqc', label: 'VPN PQC' },
        { id: 'ssh-pqc', label: 'SSH PQC' },
        { id: 'web-gateway-pqc', label: 'Web Gateways' },
      ],
    },
    {
      name: 'Key & Infrastructure Management',
      description:
        'Operate key management service (KMS) and hardware security module (HSM) infrastructure with PQC algorithms.',
      modules: [
        { id: 'kms-pqc', label: 'KMS & PQC' },
        { id: 'hsm-pqc', label: 'HSM & PQC' },
      ],
    },
    {
      name: 'Migration Execution',
      description: 'Plan and execute phased migrations for fleets and constrained environments.',
      modules: [
        { id: 'migration-program', label: 'Migration Program' },
        { id: 'iot-pqc', label: 'IoT & Embedded PQC' },
        { id: 'crypto-agility', label: 'Crypto Agility' },
      ],
    },
  ],

  actionItems: [
    {
      id: 'ops-immediate-1',
      phase: 'immediate',
      title: 'Inventory Certificates & Keys',
      description:
        'Create a comprehensive inventory of all TLS certificates, SSH keys, and VPN configurations.',
      checklist: [
        'List all TLS certificates with CA, expiry, key type, and key size',
        'Inventory all SSH authorized_keys and host keys',
        'Document VPN gateway configurations (IKEv2 cipher suites, key exchange)',
        'Check automation tools (cert-manager, ACME) for PQC compatibility',
      ],
    },
    {
      id: 'ops-30d-1',
      phase: '30-day',
      title: 'Lab Test PQC Protocols',
      description: 'Set up a lab environment to test PQC TLS, VPN, and SSH configurations.',
      checklist: [
        'Deploy PQC-enabled TLS termination in lab (nginx/HAProxy with ML-KEM)',
        'Test SSH connection with hybrid ML-KEM key exchange (mlkem768x25519-sha256, OpenSSH 9.9 or later)',
        'Validate VPN tunnel with hybrid IKEv2 key exchange',
        'Measure PQC handshake latency and compare to current baselines',
      ],
    },
    {
      id: 'ops-90d-1',
      phase: '90-day',
      title: 'Plan Phased Certificate Rollover',
      description: 'Design the migration sequence for certificate and key transitions.',
      checklist: [
        'Categorize certificates by migration priority (internet-facing first)',
        'Design rollback procedures for each migration phase',
        'Update monitoring thresholds for PQC performance profiles',
        'Update deployment playbooks with PQC configuration templates',
        'Test automated certificate renewal with PQC certificates',
      ],
    },
    {
      id: 'ops-6mo-1',
      phase: '6-month',
      title: 'Execute Pilot Migration',
      description: 'Migrate a non-critical system to PQC as a proof-of-concept.',
      checklist: [
        'Select non-critical system for PQC pilot migration',
        'Execute certificate switchover with monitoring enabled',
        'Validate all monitoring and alerting with PQC thresholds',
        'Document operational runbook for PQC incident response',
        'Report findings and establish migration playbook for broader rollout',
      ],
    },
  ],

  quickWins: [
    {
      id: 'qw-cert-list',
      label: 'List all your TLS certificates',
      description:
        'Run a certificate discovery scan. Most organizations don\u2019t know their full cert inventory.',
    },
    {
      id: 'qw-ssh-check',
      label: 'Check your OpenSSH version',
      description:
        'OpenSSH 8.5 added sntrup761x25519-sha512@openssh.com (default from 9.0; 9.9 also accepts the name without the suffix); OpenSSH 9.9 added mlkem768x25519-sha256, which is the default from 10.0. Both are hybrid post-quantum key exchanges. Run `sshd -V` on your servers; `ssh -V` shows only the client version.',
    },
    {
      id: 'qw-vpn-vendor',
      label: 'Check your VPN vendor\u2019s PQC roadmap',
      description:
        'Cisco has published a Secure Firewall PQC roadmap; Fortinet and Palo Alto Networks document PQC features. Check your own product and version.',
    },
  ],

  kpiMetrics: [
    {
      label: 'Certificate Inventory',
      target: '100%',
      description: 'All TLS certificates, SSH keys, and VPN configs inventoried.',
    },
    {
      label: 'Lab Validation',
      target: 'Complete',
      description: 'PQC TLS, SSH, and VPN tested in lab environment.',
    },
    {
      label: 'Monitoring Coverage',
      target: '100%',
      description: 'All crypto operations have PQC-aware monitoring thresholds.',
    },
    {
      label: 'Playbook Coverage',
      target: '100%',
      description: 'Operational playbooks updated for PQC certificate and key operations.',
    },
    {
      label: 'Automation Readiness',
      target: 'Validated',
      description:
        'Certificate automation tools (ACME, cert-manager) tested with PQC certificates.',
    },
    {
      label: 'Pilot Completion',
      target: '1 system',
      description: 'At least one non-critical system fully migrated to PQC.',
    },
  ],
}
