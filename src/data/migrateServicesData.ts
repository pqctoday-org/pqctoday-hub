// SPDX-License-Identifier: AGPL-3.0-only
// Migration services: the companies that deliver PQC migration work as a service (integrators,
// advisory firms, specialist cryptographers, managed crypto services, technology providers' own
// services). Products live in the catalogue; services are listed here, with no PQC-support or FIPS
// fields, because those describe software, not consultancy.
import { loadLatestCSV } from './csvUtils'

const modules = import.meta.glob('./migrate_services_*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** The service groups, in the order a reader meets them. */
export const SERVICE_GROUPS = [
  'GSI & mission delivery',
  'Advisory',
  'Specialist cryptography',
  'Crypto managed services',
  'Technology provider services',
] as const
export type ServiceGroup = (typeof SERVICE_GROUPS)[number]

/** The migration phases a service can cover, in migration order, with their visible labels. */
export const SERVICE_PHASES = [
  { id: 'understand', label: 'Understand threat & prepare' },
  { id: 'assess', label: 'Assess cryptographic estate' },
  { id: 'design', label: 'Design for crypto agility' },
  { id: 'pilot', label: 'Pilot & validate' },
  { id: 'plan', label: 'Plan migration' },
  { id: 'execute', label: 'Execute & integrate' },
  { id: 'monitor', label: 'Monitor & manage lifecycle' },
] as const
export type ServicePhase = (typeof SERVICE_PHASES)[number]['id']

const PHASE_IDS = new Set<string>(SERVICE_PHASES.map((p) => p.id))

export interface MigrationService {
  serviceId: string
  company: string
  group: ServiceGroup
  serviceName: string
  description: string
  url: string
  pageDate: string
  hqCountry: string
  phases: ServicePhase[]
  vendorId: string
  lastVerifiedDate: string
}

interface RawServiceRow {
  service_id: string
  company: string
  service_group: string
  service_name: string
  description: string
  url: string
  page_date: string
  hq_country: string
  phases: string
  vendor_id: string
  last_verified_date: string
  status: string
}

/** One CSV row as a service, or null for a retired row or one whose group is not a known group. */
export function toService(row: RawServiceRow): MigrationService | null {
  if (row.status && row.status !== 'active') return null
  if (!(SERVICE_GROUPS as readonly string[]).includes(row.service_group)) return null
  return {
    serviceId: row.service_id,
    company: row.company,
    group: row.service_group as ServiceGroup,
    serviceName: row.service_name ?? '',
    description: row.description ?? '',
    url: row.url ?? '',
    pageDate: row.page_date ?? '',
    hqCountry: row.hq_country ?? '',
    phases: (row.phases ?? '')
      .split(',')
      .map((p) => p.trim())
      .filter((p): p is ServicePhase => PHASE_IDS.has(p)),
    vendorId: row.vendor_id ?? '',
    lastVerifiedDate: row.last_verified_date ?? '',
  }
}

const { data, metadata } = loadLatestCSV<RawServiceRow, MigrationService>(
  modules,
  /migrate_services_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  toService
)

/** Every active migration service, ordered by group then company. */
export const migrationServices: MigrationService[] = [...data].sort(
  (a, b) =>
    SERVICE_GROUPS.indexOf(a.group) - SERVICE_GROUPS.indexOf(b.group) ||
    a.company.localeCompare(b.company)
)

/** CSV file metadata. */
export const migrationServicesMetadata = metadata
