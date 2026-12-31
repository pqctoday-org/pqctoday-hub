// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What Critical, High, Medium and Low mean on the Threats page. The records hold no scoring method
 * and no threshold between levels, so the note says that, and names what a reader can check.
 */
export function ThreatSeverityNote() {
  return (
    <section
      aria-label="What the severity levels mean"
      data-testid="severity-criteria"
      className="type-small flex flex-col gap-1 rounded-xl border border-border bg-muted/40 px-3 py-2 text-muted-foreground"
    >
      <p>
        <span className="font-semibold text-foreground">What severity means here:</span>{' '}
        <strong>Critical</strong>, <strong>High</strong>, <strong>Medium</strong> and{' '}
        <strong>Low</strong> are the order this site suggests you study the records in, Critical
        first. It is an editorial label based on the consequence, how long the exposure lasts and
        how hard migration is. There is no score or fixed threshold behind a level, and it does not
        say how likely an attack is.
      </p>
      <p>
        <span className="font-semibold text-foreground">Check it in each record:</span> how long the
        data or signature must stay safe, whether traffic recorded today can be read later (HNDL),
        whether signatures could be forged later (HNFL), and which algorithm is at risk.
      </p>
    </section>
  )
}
