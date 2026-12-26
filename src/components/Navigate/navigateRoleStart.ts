// SPDX-License-Identifier: AGPL-3.0-only
import type { PersonaId } from '@/data/learningPersonas'

export const NAVIGATE_ROLE_START: Record<PersonaId, string> = {
  executive:
    'Start with Governance, Timeline, Compliance, and Vendors to see how policy milestones and maturity requirements connect to vendor readiness.',
  grc: 'Start on a Compliance framework or Governance requirement to see the standards it cites, the industries it applies to, and the trusted sources behind it, then follow those standards to the products that reference them. A link records a reference in the dataset, not a compliance finding.',
  developer:
    'Start with Crypto mechanisms, Protocols, Tools & labs, and Threats & attacks to trace implementation dependencies and side-channel risks.',
  architect:
    'Start with Protocols, Use cases, and Products, then follow links outward to standards, threats, and Learn modules.',
  researcher:
    'Use the graph to discover linked standards, Threats & attacks, and Patents (toggle Patents on or search), then open the cited hub pages and sources before drawing conclusions.',
  'cert-engineer':
    'Start from Certifications, the FIPS 140-3 compliance record or the CMVP trusted source to see the standards and products linked to them. A link records a reference in the dataset, not a validation, so confirm certificate status in the official CMVP register.',
  ops: 'Start with Products, Protocols, Timeline, and Certifications to track operational readiness and follow their compliance and tool links.',
  curious:
    'Try the guided tour first, or start in Learn modules and Glossary. The tour introduces the most-connected records in each visible category.',
}
