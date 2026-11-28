// SPDX-License-Identifier: AGPL-3.0-only
import type { PersonaId } from '@/data/learningPersonas'

export const NAVIGATE_ROLE_START: Record<PersonaId, string> = {
  executive:
    'Start with Standards, Compliance, and Vendors to see which hub records connect policy to implementation.',
  grc: 'Start on a Compliance framework to see the standards it cites, the industries it applies to and the trusted sources behind it, then follow those standards to the products that reference them. A link records a reference in the dataset, not a compliance finding.',
  developer:
    'Start with Algorithms, Mechanisms, Protocols, and Products to trace implementation dependencies.',
  architect:
    'Start with Protocols and Products, then follow links outward to standards and migration guidance.',
  researcher:
    'Use the graph to discover linked records, then open the cited hub pages and sources before drawing conclusions.',
  'cert-engineer':
    'Start from the FIPS 140-3 compliance record or the CMVP trusted source to see the standards and products linked to them. A link records a reference in the dataset, not a validation, so confirm certificate status in the official CMVP register.',
  ops: 'Start with Products and Protocols to find operational records, then follow their standards and compliance links.',
  curious:
    'Try the guided tour first. It introduces the most-connected records in each visible category.',
}
