// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { AlertTriangle, Database, Shield, ArrowRight, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DIRECTORY_SERVICES } from '../data/iamConstants'

type DirectoryTab = 'active-directory' | 'openldap' | 'azure-ad'

const TAB_LABELS: Record<DirectoryTab, string> = {
  'active-directory': 'Active Directory',
  openldap: 'OpenLDAP',
  'azure-ad': 'Azure AD / Entra ID',
}

const HNDL_RISK_LABEL = (score: number): { label: string; color: string; bg: string } => {
  if (score >= 8)
    return {
      label: 'Critical',
      color: 'text-status-error',
      bg: 'bg-status-error/10 border-status-error/30',
    }
  if (score >= 6)
    return {
      label: 'High',
      color: 'text-warning',
      bg: 'bg-warning/10 border-warning/30',
    }
  if (score >= 4)
    return {
      label: 'Medium',
      color: 'text-primary',
      bg: 'bg-primary/10 border-primary/30',
    }
  return {
    label: 'Low',
    color: 'text-status-success',
    bg: 'bg-status-success/10 border-status-success/30',
  }
}

const ATTACK_SCENARIOS: Record<
  DirectoryTab,
  { title: string; description: string; mitigation: string }[]
> = {
  'active-directory': [
    {
      title: 'PKINIT Key Recovery Attack',
      description:
        "A CRQC recovers the PKINIT reply key from a recorded Kerberos exchange. PKINIT (RFC 4556) delivers that key either by Diffie-Hellman or by RSA encryption to the client public key; both can be broken by Shor's algorithm. The reply key decrypts one AS-REP, which carries that client's TGT session key. Expiry limits how long the attacker can act as that one client (10 hours by default in Active Directory, longer if the ticket is renewed). It does not protect recorded traffic: the same key opens the recorded ticket replies and the sessions keyed from them, at any later date. It does not reveal the KRBTGT key, so it does not by itself let the attacker forge tickets for other accounts or compromise the domain. A separate quantum attack reaches further: recovering the private key of a CA the domain trusts for smart card logon would let the attacker issue a certificate for any user. Stopping that needs post-quantum signatures in the CA and KDC certificates, not only new key delivery.",
      mitigation:
        'Illustrative future target, not a current setting: Microsoft lists Kerberos on its Windows post-quantum roadmap but gives no version or date for PQC in PKINIT, and we found no documented client or Group Policy setting for it. Windows Server 2025 offers ML-KEM and ML-DSA through its cryptography APIs; that is not PKINIT support. The IETF Kerberos working group is drafting ML-KEM key delivery for PKINIT (a draft, not a standard). Before planning a rollout, check Microsoft documentation for the supported algorithms, how clients and domain controllers negotiate them, and validation evidence for the cryptographic module. Meanwhile, inventory PKINIT and smart-card logon dependencies.',
    },
    {
      title: 'NTLM Credential Exposure',
      description:
        'NTLM challenge-response uses password-derived hashes and does not provide forward secrecy. Captured challenge-response material can support offline password guessing; that is a classical credential risk, not an RSA/ECC quantum break. A quantum computer does not directly reveal a password or domain credentials from an NTLM exchange.',
      mitigation:
        'Disable NTLM via Group Policy (Network Security: Restrict NTLM). Enforce Kerberos authentication exclusively. Use Protected Users security group for privileged accounts.',
    },
    {
      title: 'Golden Ticket via KRBTGT Key Theft',
      description:
        'A Golden Ticket is forged with the KRBTGT account long-term key, which attackers obtain by classical means such as credential dumping on a domain controller. With that key they can create Ticket Granting Tickets for any user, including Domain Admins. This is a key-theft attack: a quantum computer adds no step to a key that is already stolen, and post-quantum PKINIT would not stop it.',
      mitigation:
        'Protect and monitor domain controllers and privileged accounts. After a suspected theft, reset the KRBTGT password twice and wait at least the maximum ticket lifetime (10 hours by default) between resets, as Microsoft guidance describes. Watch for anomalous ticket requests with your detection tooling.',
    },
  ],
  openldap: [
    {
      title: 'LDAPS TLS Channel Decryption',
      description:
        'When LDAP traffic uses LDAPS or StartTLS, the TLS key exchange and server authentication protect that session. If a recorded session used only quantum-vulnerable key establishment and is later decrypted, its directory data could be exposed. LDAP deployments that do not use TLS do not have this recorded-session HNDL scenario; their traffic is already exposed to network observers.',
      mitigation:
        'Configure and verify TLS according to the OpenLDAP build and TLS library actually deployed. Do not assume that upgrading to OpenSSL 3.x alone enables hybrid ML-KEM: hybrid key establishment depends on the TLS library, version, provider/build configuration, and peer support. Check the negotiated group with the library’s supported diagnostics and test both client and server paths.',
    },
    {
      title: 'Simple Bind Credential Exposure',
      description:
        'An LDAP simple bind carries the bind distinguished name and the password as an OCTET STRING in the BindRequest (RFC 4511, RFC 4513). Nothing encodes or hides the password: without TLS it is readable on the network, and inside TLS it is protected only by that session. If the session was recorded and its key exchange is later broken, the bind credentials are exposed. HTTP Basic is different: it Base64-encodes user-id:password, and Base64 is a reversible encoding, not protection (RFC 7617).',
      mitigation:
        'Prefer SASL/GSSAPI (Kerberos-backed) over simple bind. Require StartTLS or LDAPS before any simple bind. Where no client needs them, disable anonymous and simple bind (slapd.conf: disallow bind_anon bind_simple).',
    },
  ],
  'azure-ad': [
    {
      title: 'JWT Token Forgery via RSA Key Recovery',
      description:
        'A CRQC could derive a private signing key from the published public key material and forge identity tokens.',
      mitigation:
        'Watch for a Microsoft announcement of post-quantum Entra token signing (we found none). Short token lifetimes (for example 15-minute access tokens) limit how long a stolen token can be replayed, but do not stop forgery, because an attacker with a recovered signing key mints fresh tokens. Continuous Access Evaluation (CAE) lets Entra tell a resource to stop honouring tokens of a real session after events such as account disablement; it is not a signature check and is not a defence against forged tokens.',
    },
    {
      title: 'Refresh Token Interception',
      description:
        'Refresh tokens are bearer credentials whose lifetime and storage depend on the identity provider and client. For Microsoft Entra, defaults vary by client type; refresh tokens last 24 hours for single-page applications and 90 days for most member users in other applications, while some federated and one-time-passcode sign-ins get 12 or 24 hours. Token theft or replay is a bearer-token risk, not a consequence of decrypting a recorded TLS session; TLS key establishment is the HNDL exposure for the channel carrying tokens.',
      mitigation:
        'Enable refresh token rotation and revocation. Use device-bound tokens with TPM attestation (Windows Hello for Business). Monitor for anomalous refresh token usage via Entra ID Sign-in logs.',
    },
    {
      title: 'SAML Federation Assertion Forgery',
      description:
        'A CRQC could recover the RSA key that signs SAML 2.0 assertions and forge new ones. This would allow an attacker to authenticate as any user to all SAML federated relying parties.',
      mitigation:
        'Set assertion validity windows to the shortest duration compatible with clock skew and application behavior; there is no universal five-minute requirement. Enforce audience, recipient, NotBefore/NotOnOrAfter, and request correlation/replay checks as applicable. Changing from SAML to OIDC does not by itself provide a PQC migration path; both depend on the signing algorithms and TLS used by the deployment.',
    },
  ],
}

export const DirectoryServicesAnalyzer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DirectoryTab>('active-directory')
  const [showScenarios, setShowScenarios] = useState(false)

  const service = DIRECTORY_SERVICES.find((d) => d.id === activeTab)!
  const hndlStyle = HNDL_RISK_LABEL(service.quantumScore)
  const scenarios = ATTACK_SCENARIOS[activeTab]

  return (
    <div className="space-y-6">
      <div>
        <h3 className="type-section-title mb-2">Directory Services Analyzer</h3>
        <p className="text-sm text-muted-foreground">
          Analyze quantum vulnerabilities in Active Directory, OpenLDAP, and Azure AD / Entra ID.
          Understand quantum risk scores and migration paths for each service.
        </p>
      </div>

      {/* Tab Selector */}
      <div className="rounded-2xl border border-border bg-card p-1 flex flex-wrap gap-1">
        {(Object.keys(TAB_LABELS) as DirectoryTab[]).map((tab) => (
          <Button
            variant="ghost"
            key={tab}
            onClick={() => {
              setActiveTab(tab)
              setShowScenarios(false)
            }}
            className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors min-h-touch ${
              activeTab === tab
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            }`}
          >
            {TAB_LABELS[tab]}
          </Button>
        ))}
      </div>

      {/* Quantum Risk Score */}
      <div className={`rounded-2xl border border-border bg-card p-5 border ${hndlStyle.bg}`}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3 flex-1">
            <Database size={24} className={hndlStyle.color} aria-hidden="true" />
            <div>
              <h4 className="type-block-title">{service.name}</h4>
              <div className="flex items-center gap-2 mt-1">
                <span className={`type-small px-2 py-0.5 rounded border font-bold ${hndlStyle.bg}`}>
                  Quantum Risk: {service.quantumScore}/10 — {hndlStyle.label}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className={`type-stat ${hndlStyle.color}`}>{service.quantumScore}</div>
            <div className="type-small text-muted-foreground">/ 10 quantum risk score</div>
          </div>
        </div>

        {/* Score meter */}
        <div className="mt-3 bg-muted/50 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              service.quantumScore >= 8
                ? 'bg-status-error'
                : service.quantumScore >= 6
                  ? 'bg-warning'
                  : 'bg-primary'
            }`}
            style={{ width: `${service.quantumScore * 10}%` }}
          />
        </div>
      </div>

      {/* Protocols and Algorithms */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="text-xs font-bold text-foreground mb-3 flex items-center gap-2">
            <Shield size={14} className="text-primary" aria-hidden="true" />
            Authentication Protocols
          </div>
          <div className="flex flex-wrap gap-1 mb-3">
            {service.protocols.map((p) => (
              <span
                key={p}
                className="type-small px-2 py-0.5 rounded bg-muted border border-border text-muted-foreground"
              >
                {p}
              </span>
            ))}
          </div>
          <div className="space-y-2">
            <div>
              <div className="type-small font-bold text-status-error mb-0.5">
                Key Exchange (Vulnerable)
              </div>
              <code className="type-code text-muted-foreground font-mono">
                {service.keyExchangeAlgorithm}
              </code>
            </div>
            <div>
              <div className="type-small font-bold text-muted-foreground mb-0.5">
                Auth Algorithm
              </div>
              <code className="type-code text-muted-foreground font-mono">
                {service.authAlgorithm}
              </code>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="text-xs font-bold text-foreground mb-3 flex items-center gap-2">
            <Clock size={14} className="text-primary" aria-hidden="true" />
            Vendor Timeline
          </div>
          <div className="mb-3">
            <p className="text-xs text-muted-foreground">{service.vendorTimeline}</p>
          </div>
          <div className="text-xs font-bold text-foreground mb-2">Migration Path</div>
          <p className="type-small text-muted-foreground">{service.migrationPath}</p>
        </div>
      </div>

      {/* Vulnerabilities */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
          <AlertTriangle size={16} className="text-warning" aria-hidden="true" />
          Quantum Vulnerabilities ({service.vulnerabilities.length} identified)
        </div>
        <div className="space-y-2">
          {service.vulnerabilities.map((vuln, idx) => (
            <div
              key={idx}
              className="border-t border-border pt-3 first:border-t-0 first:pt-0 flex items-start gap-3"
            >
              <div className="w-5 h-5 rounded-full bg-status-error/10 border border-status-error/30 flex items-center justify-center shrink-0 mt-0.5">
                <span className="type-small font-bold text-status-error">{idx + 1}</span>
              </div>
              <p className="text-xs text-muted-foreground">{vuln}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Attack Scenarios */}
      <div className="rounded-2xl border border-border bg-card p-5 border-warning/20">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-bold text-foreground flex items-center gap-2">
            <AlertTriangle size={16} className="text-warning" aria-hidden="true" />
            CRQC Attack Scenarios
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowScenarios((p) => !p)}
            className="text-xs"
          >
            {showScenarios ? 'Hide Scenarios' : 'Show Scenarios'}
          </Button>
        </div>

        {showScenarios && (
          <div className="space-y-4 mt-4">
            {scenarios.map((scenario, idx) => (
              <div key={idx} className="bg-muted/50 rounded-lg p-4 border border-border space-y-3">
                <div className="flex items-center gap-2">
                  <span className="type-small px-2 py-0.5 rounded bg-warning/10 text-warning border border-warning/30 font-bold">
                    Scenario {idx + 1}
                  </span>
                  <span className="text-sm font-bold text-foreground">{scenario.title}</span>
                </div>
                <p className="text-xs text-muted-foreground">{scenario.description}</p>
                <div className="flex items-start gap-2">
                  <ArrowRight
                    size={12}
                    className="text-status-success shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="type-small font-bold text-status-success mb-0.5">
                      Mitigation
                    </div>
                    <p className="type-small text-muted-foreground">{scenario.mitigation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
