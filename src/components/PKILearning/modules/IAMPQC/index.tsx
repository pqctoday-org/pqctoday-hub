// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { UserCheck, Key, Database, BarChart3, Shield, ArrowRightLeft } from 'lucide-react'
import { IAMPQCIntroduction } from './components/IAMPQCIntroduction'
import { ZeroTrustIdentityBoundaryMap } from './components/IAMPQCVisuals'
import { IAMPQCExercises } from './components/IAMPQCExercises'
import { IAMCryptoInventory } from './workshop/IAMCryptoInventory'
import { TokenMigrationLab } from './workshop/TokenMigrationLab'
import { DirectoryServicesAnalyzer } from './workshop/DirectoryServicesAnalyzer'
import { VendorReadinessScorer } from './workshop/VendorReadinessScorer'
import { ZeroTrustIdentityArchitect } from './workshop/ZeroTrustIdentityArchitect'
import { IdentityProxySimulator } from './workshop/IdentityProxySimulator'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'iam-crypto-inventory',
    frame: {
      shows:
        'Eight identity components, from SSO and MFA to Kerberos and smart-card login, sorted by the quantum risk and migration priority the module assigns, with the cryptography each one depends on.',
      limits:
        'The risk and priority labels are authored teaching judgments about a generic estate, not a scan of yours or a standards deadline. Your own ranking depends on how long your data must stay secret and what your products support.',
      withYourTools:
        "Fetch your IdP's /.well-known/openid-configuration, follow its jwks_uri, and list the key types and signing algorithms the keys use, then do the same for your SAML metadata.",
    },
    title: 'Step 1: Crypto Inventory',
    description: 'Audit 8 IAM components by quantum risk level and migration priority.',
    icon: UserCheck,
  },
  {
    id: 'token-migration-lab',
    frame: {
      shows:
        'The signature size and compact-token length of an ID token signed with RS256, ES256 or ML-DSA-44, 65 or 87, with the browser token engine producing and verifying real signatures when it is switched on.',
      limits:
        'With the engine off, the signature bytes are an illustration and the sizes come from a fixed table. The length calculation counts base64url characters only: it does not build a valid JWT or check that a verifier would accept the new algorithm.',
      withYourTools:
        'Take one token your IdP issues, measure its full length with printf %s "$TOKEN" | wc -c, and add the ML-DSA-65 signature growth this step reports to estimate its post-quantum size.',
    },
    title: 'Step 2: Token Migration',
    description: 'Migrate JWT signing to ML-DSA — compare signature sizes and header changes.',
    icon: Key,
  },
  {
    id: 'directory-services',
    frame: {
      shows:
        'Active Directory, OpenLDAP and Microsoft Entra ID each with a 1-to-10 quantum risk score, the protocols and key exchange it relies on, its listed weaknesses, and attack scenarios with mitigations.',
      limits:
        "The score is a number the module's authors set for each service, not computed from a scan or a standard. Product statements about Windows, Entra and OpenLDAP are dated source readings and change with each release.",
      withYourTools:
        'Check the TLS version and cipher of your LDAPS listener with openssl s_client -connect dc.example.com:636 and read the Protocol and Cipher lines in the output.',
    },
    title: 'Step 3: Directory Services',
    description:
      'Analyze AD, OpenLDAP, and Azure AD quantum vulnerabilities and quantum risk scores.',
    icon: Database,
  },
  {
    id: 'vendor-readiness',
    frame: {
      shows:
        'Eight identity products, including Okta, Microsoft, Ping Identity, SailPoint and CyberArk, each with a catalog-derived PQC status plus notes on token signing, MFA and API security, and a downloadable text report.',
      limits:
        'The status badge comes from the product catalog and does not say whether a feature is generally available or in preview. There is no scoring formula in this step: the notes are authored text from vendor documents and say so where no published source was found.',
      withYourTools:
        'Ask each IAM vendor you use for a written statement of which token-signing algorithms it can issue today and from which version, and file it next to the status this step shows.',
    },
    title: 'Step 4: Vendor Readiness',
    description: 'Review Okta, Entra, PingFederate, ForgeRock, and more across PQC dimensions.',
    icon: BarChart3,
  },
  {
    id: 'zero-trust-identity',
    frame: {
      shows:
        'A phased four-year roadmap built by assigning each of five zero trust identity pillars to a year, with the current cryptography, PQC approach and migration complexity of each pillar and a text export.',
      limits:
        'The years are practice values that start from a preset plan, not deadlines from a regulator or vendor, and the pillar content is authored guidance. The step records your choices only; it checks no system and verifies no migration.',
      withYourTools:
        'Replace the sample years with your own by dating the longest-lead item in each pillar, such as the device replacement cycle taken from your asset register.',
    },
    title: 'Step 5: Zero Trust',
    description: 'Design a phased PQC migration roadmap for all five identity pillars.',
    icon: Shield,
  },
  {
    id: 'identity-proxy',
    frame: {
      shows:
        'A two-state walkthrough of a legacy service provider that only reads RSA signatures: a pass-through proxy fails the login, and a translating proxy that re-signs the assertion with RSA lets it succeed.',
      limits:
        'No cryptography runs: the outcome is a timer that returns failure when the proxy is off and success when it is on. It does not show how the proxy would be secured, since re-signing makes the proxy a trusted party that vouches for the assertion.',
      withYourTools:
        'Find the signature algorithms your oldest SAML service provider accepts, then send it a test assertion signed with an algorithm it does not support, in a test environment, and see how it fails.',
    },
    title: 'Step 6: Identity Proxy',
    description: 'Simulate translating PQC SAML assertions to classical RSA for legacy apps.',
    icon: ArrowRightLeft,
  },
]

export const IAMPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Migrate enterprise IAM systems to quantum-safe cryptography: JWT/SAML token signing, Active Directory, LDAP, vendor roadmaps, and zero trust identity architecture."
    learn={(api) => <IAMPQCIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<ZeroTrustIdentityBoundaryMap />} />}
    exercises={(api) => (
      <IAMPQCExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <IAMCryptoInventory key={`inventory-${configKey}`} />
        case 1:
          return <TokenMigrationLab key={`token-${configKey}`} />
        case 2:
          return <DirectoryServicesAnalyzer key={`directory-${configKey}`} />
        case 3:
          return <VendorReadinessScorer key={`vendor-${configKey}`} />
        case 4:
          return <ZeroTrustIdentityArchitect key={`zerotrust-${configKey}`} />
        case 5:
          return <IdentityProxySimulator key={`idproxy-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
