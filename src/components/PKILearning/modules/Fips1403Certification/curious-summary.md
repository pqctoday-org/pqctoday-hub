### FIPS 140-3 Certification: the core shift

A closer look at FIPS 140-3, the US standard for cryptographic modules, also used by Canada; the validation program behind it, the CMVP, is a joint effort of NIST and the Canadian Centre for Cyber Security. It builds on the certification fundamentals module; payment approval (PCI) has its own module. A hands-on step reads the real algorithm and Security Policy records of two modules, side by side.

### Why FIPS 140-3 Certification matters now

Passing algorithm tests is only the first step toward FIPS 140-3; the module certificate is a separate result. Adding post-quantum algorithms changes the module, so the change must go back through the validation program.

### What to remember from FIPS 140-3 Certification

A listing on the Modules In Process list (voluntary, and not every module in review is shown) is a queue position, not a certificate; a module is validated only once NIST and CCCS issue a FIPS 140-3 certificate. Adding ML-KEM, ML-DSA or SLH-DSA also requires module-internal cryptographic algorithm self-tests (CASTs) and pair-wise consistency tests (PCTs) under IG 10.3.A, not just external ACVP vectors.

### How FIPS 140-3 Certification is changing in practice

All FIPS 140-2 certificates moved to the CMVP Historical list in September 2026 (still usable for existing systems, but not recommended for new federal procurements), and six active FIPS 140-3 Level 3 HSM certificates now approve ML-KEM and ML-DSA (#5282, #5450, #5497, #5503, #5567 and #5588). Meanwhile, US Executive Order 14412 §6(b) directed NIST to revise CMVP processes within 180 days of 22 June 2026 (19 December 2026) to accelerate module validations; as of 19 December 2026 submissions continue under CMVP Management Manual v2.8 (20 November 2026) and the 3 December 2026 Implementation Guidance.
