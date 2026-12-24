# Cryptographic Management Modernization (LM-052)

## Thesis

Cryptographic Management Modernization (CMM) is the management discipline of
**Cryptographic Posture Management (CPM)** — a continuous, iterative program covering
certificates, cryptographic libraries, application software, and key material. It is distinct
from crypto-agility (a technical capability: "can we change?") and from a Cryptographic Center
of Excellence (an operating model: "who owns it?"). CPM answers: "do we know what we have, is
it healthy, can we prove it, and does the investment pay off whether quantum arrives on
schedule or never?"

## Why now — drivers that do not wait for a quantum computer

Each binds only the organisations in its scope.

1. **47-day TLS certificate cadence** by March 2029.
   Validity reduces from 398d → 200d (from 2026-03-15) → 100d (from 2027-03-15) → 47d (from 2029-03-15), per TLS BR §6.3.2.
   The schedule applies to publicly trusted TLS server certificates under the Baseline Requirements, not to
   private PKI, device, code-signing or document-signing certificates, which follow their own policies. Manual CLM
   becomes impractical at this cadence. From 2029-03-15, domain and IP address validation can be reused
   for only 10 days (TLS BR §4.2.1), so validation has to be automated too.
2. **FIPS 140-3 validation drift**. Every CMVP certificate is bound to a specific
   version, firmware, and platform. The FIPS 140-3 Implementation Guidance added self-test
   requirements for ML-KEM/ML-DSA/SLH-DSA in August 2024 and, in September 2025, let their
   key-generation tests check against the private key only. The CMVP
   Modules-in-Process list gives each module's status and status date, not a completion date. Tracking this is a continuous monthly monitor,
   not an annual audit.
3. **Library end of life**. OpenSSL 1.1.1 reached end of life on 11 September 2023. OMB M-23-02, preparation for the post-quantum transition, requires an annual cryptographic inventory from US
   federal agencies through 2035. CNSA 2.0 National Security Systems: CNSSP 15 requires new acquisitions to be compliant from 1 Jan 2027, phases out non-supporting equipment and services by 31 Dec 2030 and mandates the algorithms by 31 Dec 2031 unless otherwise noted (FAQ Ver. 2.2, Oct 2026). Earlier category dates remain historical context; use the current FAQ for planning.

## Five pillars of CPM

This is this module's own five-pillar model.

1. **Inventory** — unified CBOM across four asset classes (certificates, libraries, software,
   keys). Continuously refreshed, not point-in-time.
2. **Governance** — policy, standards, exception handling, ownership (deep-dive in
   `pqc-governance` LM-037).
3. **Lifecycle / CLM** — provisioning → rotation → retirement. ACME/EST/CMP automation (47-day-ready for public TLS),
   shadow-cert discovery via CT logs (public certs) and internal scans (private certs), root and intermediate CA rotation, revocation propagation.
4. **Observability** — posture metrics, SIEM drift alerts, coverage trends.
5. **Assurance / FIPS** — audit, attestation, CMVP validation tracking for libraries and
   hardware, CAVP algorithm re-validation cadence, IG-update compliance deltas.

## Dual-loop iterative process

- **Strategic annual PDCA** (Plan → Do → Check → Act).
- **Operational continuous 6-stage loop**: Discover → Classify → Score → Remediate → Attest →
  Reassess. Canonical examples: CLM quarterly auto-renewal review; FIPS monthly CMVP monitor.

## No-regret ROI streams

1. Cert-outage avoidance (illustrative assumption of this module: ~$11M/event × 86% annual incidence; not sourced figures).
2. CLM automation labour: the editable starting benchmark is the commissioned Forrester study’s Year 1 renewal-labour cashflow ($2,639,569), scaled by the learner. Repetition in later years is the Hub’s constant-flow assumption. The study’s 312% ROI and $10.1M NPV describe its modeled composite programme over three years, not pure labour savings or an established upper bound.
3. FIPS 140-3 drift remediation avoided.
4. Library CVE response acceleration.
5. Time-to-market and M&A readiness: a fictional fixed transition-cost saving, spread over the
   selected realization period. Its annual contribution stops after that period.

The quantum case adds one probability-weighted benefit for a fixed stock of future records,
counted once at the horizon end. Previously stolen copies cannot be retroactively protected.
Whether either case has a positive return depends on the selected costs and assumptions.

## Workshop tools

1. **CPM Maturity Self-Assessment** — 5×4 grid (five pillars × four asset classes, rated 1–4 per CSWP.39 tier scale) with per-asset-class indicators.
2. **Inventory Lifecycle Simulator** — sample assets through the 6-stage loop with canonical
   CLM scenarios.
3. **Library & Hardware CBOM Builder** — SBOM → CBOM mapper, library + HSM FIPS 140-3 L3
   status trackers.
4. **No-Regret ROI Builder** — ROI, NPV, and payback under quantum-happens / never-happens. Every headline (program cost + 6 benefit streams) expands into an editable sub-model with formula, parameters, source citation, and plain-English explanation. Globals: horizon, discount rate, P(CRQC within horizon). "Pull from Step 3 CBOM" imports the library count; enter the HSM count yourself.
5. **Posture KPI Dashboard Designer** — KPI taxonomy across five pillars.
6. **Management Tools Coverage Audit** — rate tooling coverage across seven management tool categories (data scanners, crypto scanners, vulnerability scanners, asset management, log/SIEM and zero-trust enforcement, as in CSWP.39 Fig. 3, plus configuration management, which this module adds) to generate a gap heatmap.
7. **Risk Analysis & Prioritisation Engine** — score CBOM assets from Step 3 on FIPS status, ESV status, PQC readiness, and EoL to produce a prioritised remediation queue.
8. **Implement — Mitigate or Migrate** — five-question planning exercise comparing illustrative migration and compensating crypto-gateway suggestions (referencing CSWP.39 §4.6).
9. **CLM Vendor Evaluator** — interactive scorecard for practising how to evaluate fictional CLM platform profiles on PQC readiness criteria (HSM orchestration, hybrid certificates, ACME automation); the profiles describe no real product.

## Key standards

CA/B Forum SC-081v3 · NIST FIPS 140-3 IG (last updated 3 Dec 2026) · FIPS 140-2 Historical transition (Sept 2026) · SP 800-140B · CMVP Validated Modules + MIP
· OMB M-23-02 · EO 14412 & OMB M-26-15 · EU PQC Roadmap v1.1 · NSA CNSA 2.0 (FAQ v2.2 for NSS) · ENISA PQC Integration Study · BSI/ANSSI joint 2025 · OWASP
CycloneDX CBOM · RFC 8555/7030/9810 · Forrester TEI of DigiCert ONE (2025) · NIST IR 8547 (final Oct 2026) · Microsoft
CPM (2026-04) · Keyfactor/EJBCA CPM.

## Pairs with

Crypto Agility (LM-007) · PQC Governance (LM-037) · KMS & PQC (LM-024) · Business Case (LM-036).

Vendor algorithm availability and validation evidence are shown from shared, product-specific capability records with source links, checked dates and the recorded review state. Availability, approved mode and inclusion on a named CMVP certificate are separate facts; missing records remain unknown. Version-specific documentation examples and integration scenarios do not establish support for another firmware, parameter set or environment.

## Scoped MTI planning example

The MTI planner separates general US federal non-NSS use from an explicitly applicable National Security System CNSA 2.0 profile. In the NSS example, ML-DSA-87 and ML-KEM-1024 do not change when the learner changes the planning year. A classical-only peer creates a requirement conflict; a smaller or differently negotiated algorithm is not silently substituted. CSV and Markdown retain the selected inputs, recommended parameters, conflict and source. These are educational planning recommendations, not evidence that a production implementation or module meets the profile.
