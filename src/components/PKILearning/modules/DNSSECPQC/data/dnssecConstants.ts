// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Conservative DNS over UDP payload budget (DNS Flag Day 2020 EDNS0 default).
 * Responses exceeding this limit set TC=1 and trigger a TCP retry.
 */
export const DNS_UDP_LIMIT_BYTES = 1232
