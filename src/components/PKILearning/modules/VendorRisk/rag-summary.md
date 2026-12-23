# Vendor & Supply Chain Risk

## Overview

The Vendor & Supply Chain Risk module teaches executives how to assess, score, and manage cryptographic risk across their vendor ecosystem. It covers PQC readiness scorecards with six weighted dimensions, contract clause generation for quantum-safe procurement, and supply chain risk matrix visualization across migration domains. The module integrates live data from the app's migration catalog to auto-score FIPS validation status and vendor PQC readiness.

## Key Concepts

- **Vendor PQC Scorecard** — six weighted dimensions: PQC Algorithm Support (25%), FIPS 140-3 Validation (20%), Published PQC Roadmap (15%), Crypto Agility (15%), SBOM/CBOM Delivery (10%), Hybrid Mode Support (15%)
- **FIPS Validation Tiers** — four-tier assessment: FIPS 140-3 Validated (CMVP-certified under current standard), FIPS 140-3 In Process (on the CMVP Modules in Process list — a queue position, not evidence of the outcome), FIPS 140-2 Validated (certified under prior standard; NIST stopped accepting new 140-2 submissions in stages, from September 2021 to April 2022, and these certificates moved to the CMVP Historical list in September 2026 — NIST still supports buying and using them for existing systems and says Federal Agencies should not include them in new systems), FIPS Mode / Self-Claim (vendor assertion without certification)
- **CBOM (Cryptographic Bill of Materials)** — CycloneDX-standard inventory of all cryptographic algorithms, key sizes, and usage locations within a vendor's product; supports component visibility and lists the algorithms the supplier records
- **SBOM (Software Bill of Materials)** — complete inventory of software components and dependencies; complements CBOM for identifying cryptographic library dependencies
- **Contract Clauses** — five categories of procurement protection: PQC timeline requirements, FIPS validation mandates, CBOM delivery obligations, crypto change notification, and audit rights
- **Supply Chain Risk Matrix** — a Migration Gap x Impact grid by migration domain, with a card per domain showing PQC-ready, FIPS-validated, hybrid support and known CVEs

## Workshop / Interactive Activities

The workshop has 4 interactive steps:

1. **Infrastructure Selector** — review the products you selected in the migration catalog, which scope your vendor portfolio
2. **Vendor Scorecard Builder** — interactive scorecard with 6 weighted slider dimensions; PQC algorithm support, FIPS validation and hybrid mode support auto-scored from migration catalog data; saves assessment as executive document
3. **Contract Clause Generator** — 5-section artifact builder producing legal-style contract articles (PQC Timeline, FIPS Validation, CBOM Delivery, Crypto Change Notification, Audit Rights) with customizable parameters
4. **Supply Chain Risk Matrix** — a grid that plots each migration domain by its migration gap and by matched industry threats; domain cards show count ratios for PQC, FIPS and hybrid support and known CVEs for the products that could be checked

## Related Standards

- NIST SP 800-161 (Cybersecurity Supply Chain Risk Management)
- NIST IR 8547 (Transition to Post-Quantum Cryptography Standards; final, October 2026)
- NSA CNSA 2.0 FAQ v2.2 (US National Security Systems)
- EO 14412 & OMB M-26-15 (US federal civilian mandate + directed FAR contractor rule)
- EU PQC Roadmap v1.1; DORA & NIS2 (EU ICT third-party cyber risk-management duties)
- CycloneDX CBOM Specification
- FIPS 140-3 (CMVP module-level validation vs. ACVP algorithm conformance vs. vendor marketing claims)
