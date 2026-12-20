# Cryptographic Management Modernization — quick tour

## The one-sentence version

Crypto Management Modernization (CMM) is about running a **continuous program** to know what
crypto you have, keep it healthy, and prove it — across certificates, crypto libraries,
software, and keys.

## Why it matters even if quantum never happens

- Public website (TLS) certificates will last only **47 days** by March 2029. Manually tracking thousands of
  them stops working.
- Some crypto libraries and HSMs hold a FIPS 140-3 "driver's license" (a CMVP certificate), and
  many products hold none. A certificate covers one named module: its version, its approved
  algorithms and its caveats, and it counts for new systems only while its status is Active.
  Certificates can move to the Historical list or be revoked, so check the certificate for the
  exact build you run and watch for status changes (this module suggests a monthly check).
- A **single expired certificate** can cause an outage. This module's cost model uses an
  illustrative assumption of about **$11M** per outage and 86% annual incidence; these are the
  module's own assumptions, not sourced figures.
- A DigiCert-commissioned Forrester study **modeled a 312% return over three years** for a
  composite programme combining several benefit types. This is not measured pure labour savings
  or a promised return for another organisation. The workshop lets you compare explicit costs
  and benefit assumptions, including a case without quantum-related benefits.

## How it's different from "crypto agility"

- **Crypto agility:** can we swap algorithms? (capability)
- **CMM / Posture management:** do we know what we have? (program)
- **CryptoCOE:** who owns it? (operating model)

You need all three, but they are different things.

## Four asset classes to track

1. **Certificates** (TLS, code-signing, internal PKI)
2. **Cryptographic libraries** (OpenSSL, BoringSSL, Bouncy Castle, liboqs, wolfSSL)
3. **Application software** (code that uses crypto — including home-grown)
4. **Key material** (keys and secrets in HSMs and KMS)

## Five pillars

Inventory · Governance · Lifecycle (CLM) · Observability · Assurance (FIPS tracking).

## The iteration loop

Discover → Classify → Score → Remediate → Attest → Reassess. Run this monthly for operations,
then wrap it in an annual Plan-Do-Check-Act cycle for strategy and budget.

## What you'll practice

- Score your own organization on a maturity radar
- Walk sample assets through the 6-stage loop
- Map an SBOM into a crypto-focused CBOM
- Track FIPS 140-3 validation status for both libraries and HSMs
- Model ROI with and without a quantum threat
- Pick the KPIs your board needs to see
- Audit management-tool coverage, prioritise CBOM risks, and decide between migration and a compensating gateway
- Practise evaluating fictional CLM platform profiles on PQC readiness criteria

## Cryptographic Management Modernization: the core shift

This lesson explains how organizations can replace ad-hoc encryption tracking with a structured management program. Built around the NIST CSWP.39 framework, it walks through setting up governance, maintaining an automated cryptographic inventory, auditing discovery tools, and scoring risks. It also covers planning legacy upgrades, checking vendor readiness, testing changes in an isolated lab, and building a business case that works even without a quantum threat.

## Why Cryptographic Management Modernization matters now

Cryptographic failures compound across layers. A complete list of website certificates will not protect an organization if an underlying software library is outdated, an application still calls a deprecated method, or hardware keys cannot rotate in time. Without continuous tracking, teams miss hidden certificates, fail compliance audits when FIPS 140-3 validations or SP 800-90B entropy checks lapse, and cannot quickly find vulnerable services when a new security flaw is disclosed. Even before post-quantum algorithms are required, manual processes break down as certificate lifetimes shrink and regulatory checks expand. Treating cryptography as an unmanaged afterthought leads to preventable service outages, emergency hardware replacements, and prolonged exposure to known weaknesses.

## What to remember from Cryptographic Management Modernization

Buying a software tool or passing a single audit does not make an organization ready for cryptographic change. A platform only provides data; lasting readiness requires a continuous program with clear human ownership, automated discovery, and repeatable processes. Organizations need a live inventory that connects applications, libraries, certificates, and hardware modules, paired with lab testing before any production rollout. When a legacy system cannot be updated directly, a compensating gateway can buy time, but only alongside a clear retirement plan. Above all, modernizing cryptographic management pays off today through fewer outages and faster vulnerability response, while also building the foundation needed for future post-quantum transitions.

## How Cryptographic Management Modernization is changing in practice

Multiple standards and deadlines are taking effect. Under CA/B Forum SC-081v3, public TLS certificates drop to 100 days in March 2027 and 47 days in March 2029. NIST moved FIPS 140-2 modules to its Historical list in September 2026, updated CSWP.39 in June 2026, and published NIST IR 8547 in October 2026. US rules, including EO 14412, OMB M-26-15, and NSA CNSA 2.0, set transition deadlines from 2027, while EU DORA and NIS2 require stronger governance. AWS KMS and Google Cloud KMS already offer post-quantum keys, though many FIPS 140-3 validations remain in progress.
