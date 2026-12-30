// SPDX-License-Identifier: AGPL-3.0-only
export interface SocExercise {
  title: string
  prompt: string
  selfCheck: string
  step: number
  cta: string
}

/**
 * Scenarios mirror the five named tabletop exercises from the Applied Quantum
 * "SOC Implementation" section (version 3.0, pp. 227–228). Each tests a specific SOC capability.
 */
export const SOC_QUANTUM_EXERCISES: SocExercise[] = [
  {
    title: 'Tabletop: The Friday Afternoon CVE',
    prompt:
      'A critical CVE is published at 16:30 on a Friday against the specific cryptographic library version deployed in your production TLS termination layer. Using the cryptographic posture registry, can the SOC identify all affected systems within 4 hours? Who authorizes emergency patching outside the normal change window? Walk through Playbook 1 (PQC Algorithm Vulnerability Disclosure): the CTI severity-and-scope assessment, the registry query, and the named incident commander and pre-authorized emergency change window.',
    selfCheck:
      'Verify your after-action checklist covers: (1) a reproducible query against the cryptographic posture registry returning affected library versions and owners within 4 hours, (2) a CTI triage separating remote exploitation from local/config-gated risk, and (3) a pre-authorized emergency change authority and rollback plan so patching is not blocked until Monday.',
    step: 2,
    cta: 'Open How to Act (Step 3)',
  },
  {
    title: 'Tabletop: The Ambiguous Cryptanalysis Paper',
    prompt:
      'An arXiv preprint from a credible group claims a polynomial-time attack against ML-KEM at security level 3. Within 24 hours, cryptographers disagree on the claim’s validity. How does the CTI team evaluate credibility (sources, peer reaction, reproducibility)? At what point does the SOC escalate, and what is the difference between an implementation bug and a full algorithm break in your impact assessment?',
    selfCheck:
      'A strong response separates unverified preprint claims from peer-reviewed/reproduced breaks, tracks authoritative advisories (NIST, national NCSC/BSI/ANSSI, library maintainers), distinguishes a patchable implementation bug from a mathematical break requiring algorithm fallback, and sets a clear escalation threshold before triggering emergency cryptographic changes. No emergency algorithm rotation starts on an unverified claim; reversible precautions are allowed.',
    step: 1,
    cta: 'Review CTI Skills (Step 2)',
  },
  {
    title: 'Tabletop: Silent Downgrade',
    prompt:
      'A cluster of internal services has been negotiating classical-only TLS for 72 hours, coinciding with a vendor load-balancer firmware update. Was the downgrade detected automatically by your hybrid-downgrade rule, or did it slip through as a middlebox-induced false positive? Determine which cause it is (a permissive policy the update introduced, a terminating device now on the path, a retry pattern or an implementation defect) and whether an adversary is exploiting it, then run Playbook 2: isolate the path, preserve packet captures, assess scope, and decide whether to escalate to the CISO.',
    selfCheck:
      'Check that your detection rule compares observed TLS NamedGroups against the posture registry’s expected hybrid baseline, distinguishes a change-ticket firmware regression from an adversary forcing a retry or exploiting a permissive policy, using packet captures and change logs, preserves forensic pcaps, and documents HNDL exposure scope for the 72-hour window.',
    step: 3,
    cta: 'Model in Detection Planner (Step 4)',
  },
  {
    title: 'Tabletop: The CRQC Announcement',
    prompt:
      'A credible national laboratory announces Shor’s algorithm factoring a 1024-bit RSA key in under 8 hours. Execute Playbook 3: invoke crisis communications, produce an exposure assessment (what percentage is migrated, which highest-sensitivity data is still protected by classical-only algorithms, which signature-dependent systems are most exposed to TNFL), and activate emergency migration for the highest-priority remaining systems. Where do your pre-drafted external communications come from?',
    selfCheck:
      'Confirm your response uses the posture registry to quantify remaining classical-only exposure by data sensitivity and signing criticality (TNFL), triggers pre-approved crisis communications coordinated with Legal/PR/Executive leadership rather than ad-hoc messaging, and prioritizes emergency mitigations for highest-risk classical keys.',
    step: 4,
    cta: 'Check SOC Readiness (Step 5)',
  },
  {
    title: 'Tabletop: Signing Key Compromise',
    prompt:
      'The SOC detects an unauthorized code-signing event; the signed firmware has already been distributed to three branch offices. Test your TNFL detection (MTD-Signing under 15 minutes), artifact identification, rollback procedures, and key revocation without disrupting legitimate signed artifacts. Which team owns each step when signing telemetry is fragmented across dev, OT, and PKI?',
    selfCheck:
      'Verify that your playbook assigns explicit owners across SOC, PKI, DevSecOps, and OT/branch ops; correlates signing-service logs with transparency/build records to isolate the unauthorized artifact; revokes or scopes trust without bricking legitimate firmware; and tests rollback and re-signing end to end.',
    step: 3,
    cta: 'Model in Detection Planner (Step 4)',
  },
]
