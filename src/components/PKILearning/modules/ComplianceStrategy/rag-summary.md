# Compliance & Regulatory Strategy

## Overview

The Compliance & Regulatory Strategy module teaches executives how to navigate the complex and evolving landscape of PQC compliance requirements across jurisdictions. It covers jurisdiction mapping to identify applicable frameworks and deadline conflicts, audit-planning topic selection with 30 sample items across 6 categories (Cryptographic Inventory, Policy & Governance, Risk Assessment, Technical Controls, Vendor Management, Evidence & Documentation), and compliance timeline building that overlays organizational milestones on regulatory deadlines with gap analysis. The module integrates live data from the app's compliance framework database and country timeline system.

## Key Concepts

- **Major PQC Compliance Frameworks** — CNSA 2.0 (NSA, US national security systems), NIST IR 8547 (US federal guidance; final, October 2026), ETSI (European standards), ANSSI (French national agency), BSI (German federal office)
- **CNSA 2.0 Timeline (National Security Systems)** — NSA CNSA 2.0 FAQ, version 2.2 (October 2026): new national security system acquisitions from 1 January 2027; equipment that cannot support CNSA 2.0 phased out by 31 December 2030 (exceptions possible); CNSA 2.0 algorithms mandated for national security systems by 31 December 2031, unless otherwise noted. Older per-category dates: software/firmware signing preferred 2025, exclusive 2030; new networking equipment support 2026, exclusive 2030; web browsers/servers, cloud and operating systems exclusive 2033 (NSA's 2022 category guidance; superseded for planning by the dates in NSA's CNSA 2.0 FAQ, version 2.2). NSS transition complete by 2035 per NSM-10
- **EO 14412 Timeline (federal civilian systems)** — Executive Order 14412, "Securing the Nation Against Advanced Cryptographic Attacks" (signed 22 June 2026), requires federal agencies' High Value Assets and high-impact systems (National Security Systems excluded) to use PQC for key establishment by 31 December 2030 and for digital signatures by 31 December 2031. It also directs a FAR Council proposed rule (due 19 December 2026) that would require covered contractors to comply by 31 December 2030 with NIST's FIPS, including all applicable FIPS incorporating PQC-compliant algorithms; the order directs that proposed rule, it is not itself the rule. CISA minimum-CBOM-elements guidance due 19 March 2027. OMB M-26-15 (24 June 2026) is the implementing guidance and does not apply to National Security Systems
- **Compliance-First vs. Risk-First Strategy** — two approaches: compliance-first (driven by regulatory deadlines, ensures certification) vs. risk-first (driven by threat assessment, prioritizes highest-risk systems)
- **Jurisdiction Mapping** — multi-select picker across 24 jurisdictions in 4 regions (North America, Europe, Asia Pacific, Middle East) showing applicable frameworks, earliest dated milestones, and cross-jurisdiction conflicts
- **Conflict Detection** — identifies deadline divergence (>3 years apart), algorithm preference conflicts (hybrid vs. pure PQC), and China's divergent OSCCA/NGCC algorithm ecosystem. The CNSA 2.0 conflicts (U.S. versus EU/France/Germany) are worded firmly only when the user ticks "This sample system is a U.S. national security system or under an NSS contract"; otherwise they read "if the system is a national security system"
- **Audit Planning Topics** — 30-item checklist across 6 categories: cryptographic inventory (5), policy & governance (5), risk assessment (5), technical controls (5), vendor management (5), evidence & documentation (5)
- **Compliance Timeline** — framework deadlines and country milestones overlaid with organizational milestones; gap analysis showing which deadlines are completed, on-track, or at-risk
- **Country-Specific Deadlines** — Australia (ASD, recommends ceasing traditional asymmetric cryptography by end of 2030), Canada (CCCS, plans by Apr 2026), UK (NCSC, 3-phase 2025-2035), Czech Republic (end of 2030, NUKIB annex estimate), EU Coordinated Roadmap (recommended: national roadmaps and pilots started by end 2026, high-risk uses by end 2030, medium-risk by end 2035), France (ANSSI: quantum threat in product qualification requirements from 2027 for the most critical products and 2028 for others; recommends all sensitive systems on PQC by end 2030), Israel (Bank of Israel: banks and licensed payment service providers had to submit an initial quantum preparedness plan by January 2026; no economy-wide PQC deadline found), Singapore (MAS proposal, November 2026, not final or legally binding: plan by end 2027, critical systems by end 2030, the rest by end 2034; CSA handbook for critical information infrastructure owners: plan by 31 March 2027, migration complete by end 2031; other organizations exposed to quantum risk encouraged to finish by 2035), Germany (BSI recommends sole classical key agreement only to end 2031, end 2030 for very high protection needs; the QUANTITY research initiative sets no deadline), G7 CEG financial sector (no fixed timelines prescribed; guidance often points to 2035 as an overall target, and 2030–32 reflects approaches envisaged for critical systems)
- **Compliance Dependencies** — FIPS 140-3/CMVP validation backlog, eIDAS 2.0 digital wallets (Dec 2026 mandatory, 2027 private sector acceptance), EO 14306 and CISA procurement guidance (Jan 2026), EO 14412 and OMB M-26-15 (June 2026), DORA (EU financial resilience, Jan 2025), CBOM (Cryptographic Bill of Materials)

## Workshop / Interactive Activities

The workshop has 4 interactive steps:

1. **Jurisdiction Mapper** — select from 24 jurisdictions across 4 regions (North America, Europe, Asia Pacific, Middle East); see matching compliance frameworks, earliest dated milestones, and automatically detected conflicts including China algorithm divergence and early-deadline countries; export as Markdown/CSV
2. **Audit Planning Topics** — 6-section, 30-item topic list with optional assessment pre-fill and an audit-sample scope exercise; generates a structured planning checklist (selections do not establish audit readiness)
3. **Compliance Timeline Builder** — interactive timeline with external deadlines from country and framework data; gap analysis computing completion status for each deadline; visual indicators for at-risk deadlines
4. **Regulatory Gap Case** — editable fictional case assessment and dependency review across selected jurisdictions; teaches how to verify scope and evidence gaps rather than treating a catalogue lookup as a compliance finding

## Related Standards

- NSA CNSA 2.0 (Commercial National Security Algorithm Suite 2.0)
- NIST IR 8547 (Transition to Post-Quantum Cryptography Standards; final, October 2026)
- NIST SP 800-227 (Recommendations for Key-Encapsulation Mechanisms, Sep 2025)
- ETSI TS 103 744 (Quantum-Safe Cryptography)
- ANSSI Technical Position on PQC (2022 initial, 2023 follow-up)
- BSI Technical Guideline TR-02102 (Cryptographic Mechanisms)
- NSM-10 (National Security Memorandum on Promoting U.S. Leadership in Quantum Computing, May 2022)
- EU Coordinated Implementation Roadmap for PQC (v1.1, June 2025)
- EO 14306 (Presidential order sustaining PQC migration, June 2025)
- EO 14412 (Securing the Nation Against Advanced Cryptographic Attacks, 22 June 2026) — federal civilian PQC mandate: key establishment 2030, digital signatures 2031
- OMB M-26-15 (Execution of the Migration to Post-Quantum Cryptography, 24 June 2026)
- DORA (EU Digital Operational Resilience Act, enforcement January 2025)
- eIDAS 2.0 (EU Digital Identity framework, mandatory EUDI Wallets Dec 2026, private sector acceptance 2027)
- FIPS 140-3 / CMVP (Cryptographic Module Validation Program)
