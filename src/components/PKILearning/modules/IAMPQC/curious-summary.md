# Identity & Access Management PQC — In Simple Terms

## Identity & Access Management with PQC: the core shift

Identity and Access Management (IAM) combines passwords, symmetric authenticators, public-key signatures, key exchange, and policy checks. Protocols such as SAML, JWT, and Kerberos use different combinations of these mechanisms.

## Why Identity & Access Management with PQC matters now

Adversaries are actively capturing and storing these secure exchanges today. Kerberos is the highest priority risk: breaking a captured PKINIT exchange could expose that client's session key for as long as its ticket is valid; forging tickets for any account is a Golden Ticket, which needs the KRBTGT key and is a classical key-theft attack.

## What to remember from Identity & Access Management with PQC

Public-key token signatures may need a post-quantum migration, but there is no universal rollout date or rule assigning ML-DSA parameter sets by token lifetime or application type. Choose algorithms and deployment profiles from applicable standards, vendor support, security requirements, interoperability, and measured size/performance constraints. HMAC-signed tokens have a different quantum-risk analysis.

## How Identity & Access Management with PQC is changing in practice

Our product catalogue records no post-quantum token signing for most of the identity providers this module lists, so Active Directory teams should plan the Kerberos PKINIT upgrade once Microsoft documents it; protect the KRBTGT key separately.
