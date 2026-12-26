// SPDX-License-Identifier: AGPL-3.0-only
// Helpers for the Migration services tab: the filter and the viewer record for one service.
import {
  SERVICE_PHASES,
  type MigrationService,
  type ServiceGroup,
  type ServicePhase,
} from '@/data/migrateServicesData'
import { formatDate } from '@/lib/format'
import type { ViewerRecord } from '@/components/grammar'

export const PHASE_LABEL = new Map<string, string>(SERVICE_PHASES.map((p) => [p.id, p.label]))

/** The viewer record for one service. */
export function serviceViewerRecord(s: MigrationService): ViewerRecord {
  return {
    tag: s.serviceId,
    typeLabel: 'Service',
    chips: [{ family: 'category', word: s.group }],
    title: `${s.company}: ${s.serviceName}`,
    issuedBy: s.company,
    // The record's date is the service page's own date, when it prints one; the day the page was
    // last checked is a separate line, never shown as a publication date.
    date: s.pageDate || undefined,
    identityNote: s.lastVerifiedDate
      ? `Service page checked ${formatDate(s.lastVerifiedDate, 'day')}`
      : undefined,
    summary: s.description,
    facts: [
      { key: 'service_group', label: 'Service type', value: s.group },
      {
        key: 'phases',
        label: 'Migration phases covered',
        value: s.phases.map((p) => PHASE_LABEL.get(p) ?? p).join(', ') || 'Not stated',
        full: true,
      },
      ...(s.hqCountry ? [{ key: 'hq_country', label: 'Headquarters', value: s.hqCountry }] : []),
    ],
    sourceAndTrust: s.url ? (
      <a
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
        className="type-small text-primary-legible underline underline-offset-2"
      >
        The company&rsquo;s own service page
      </a>
    ) : undefined,
    related: [],
  }
}

/** Services in a group (or all), covering a phase (or any), matching the search text. */
export function filterServices(
  services: MigrationService[],
  group: ServiceGroup | null,
  phase: ServicePhase | null,
  query: string
): MigrationService[] {
  const q = query.trim().toLowerCase()
  return services.filter(
    (s) =>
      (!group || s.group === group) &&
      (!phase || s.phases.includes(phase)) &&
      (!q ||
        s.company.toLowerCase().includes(q) ||
        s.serviceName.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q))
  )
}
