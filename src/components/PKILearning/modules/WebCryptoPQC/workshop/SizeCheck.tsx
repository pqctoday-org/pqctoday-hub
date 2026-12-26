// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { ResponsiveTable } from '@/components/ui/ResponsiveTable'
import { formatBytes } from '@/lib/format/units'
import { COOKIE_LIMIT_BYTES, SIZE_ROWS, base64urlLength } from '../data/workshopData'

/** Step 3: post-quantum object sizes against the cookie limit, as raw bytes and as base64url text. */
export const SizeCheck: FC = () => {
  const rows = SIZE_ROWS.map((r) => {
    const text = base64urlLength(r.bytes)
    return { ...r, text, fits: text <= COOKIE_LIMIT_BYTES }
  })
  const over = rows.filter((r) => !r.fits)
  return (
    <div className="space-y-4" data-testid="webcrypto-size-check">
      <p className="type-body text-muted-foreground">
        A cookie carries text, so a binary value must be encoded first. Base64url, shown here, makes
        it about a third larger. RFC 6265 asks browsers to support at least{' '}
        {formatBytes(COOKIE_LIMIT_BYTES)} per cookie, and the newer rfc6265bis draft ignores a
        cookie whose name and value together exceed {formatBytes(COOKIE_LIMIT_BYTES)}.
      </p>
      <ResponsiveTable
        caption="Post-quantum object sizes against the cookie limit"
        head={[
          'Object',
          'Algorithm',
          'Raw size',
          'As base64url',
          `Fits in ${formatBytes(COOKIE_LIMIT_BYTES)}`,
        ]}
        strongFirstColumn
        rows={rows.map((r) => [
          r.object,
          r.algorithm,
          formatBytes(r.bytes),
          `${formatBytes(r.text)}`,
          <span
            key="f"
            className={r.fits ? 'text-status-success' : 'text-status-error font-medium'}
          >
            {r.fits ? 'Yes' : 'No'}
          </span>,
        ])}
        testId="size-check-table"
      />
      <p className="type-body text-foreground" data-testid="size-check-summary">
        {over.length === 0
          ? 'Every object fits in one cookie on its own, but little room is left for anything else.'
          : `${over.map((r, i) => `${i ? 'an' : 'An'} ${r.algorithm} ${r.object.toLowerCase()}`).join(' and ')} ${over.length === 1 ? 'does' : 'do'} not fit in one cookie even on ${over.length === 1 ? 'its' : 'their'} own. Keep such values on the server, or send them in a request body rather than a cookie.`}
      </p>
    </div>
  )
}
