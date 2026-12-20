// SPDX-License-Identifier: AGPL-3.0-only
import { sshCnsaChecks } from './cnsaProfile'

const STATE = {
  match: { text: '✓ matches', className: 'text-status-success' },
  differs: { text: '✗ differs', className: 'text-status-warning' },
  'not-shown': { text: '– not shown here', className: 'text-muted-foreground' },
} as const

/** The current choices next to the rules of the CNSA 2.0 profile for SSH. */
export function SshCnsaChecklist({ kex, hostKey }: { kex: string; hostKey: string }) {
  return (
    <div data-testid="ssh-cnsa-checks" className="space-y-1 type-small">
      <div className="type-eyebrow font-bold text-muted-foreground">CNSA 2.0 profile</div>
      <ul className="space-y-0.5">
        {sshCnsaChecks({ kex, hostKey }).map((c) => {
          const state = c.ok === null ? 'not-shown' : c.ok ? 'match' : 'differs'
          // eslint-disable-next-line security/detect-object-injection -- state is one of our own keys
          const shown = STATE[state]
          return (
            <li key={c.label} data-state={state}>
              <span className={shown.className}>{shown.text}</span>{' '}
              <span className="text-foreground">{c.label}</span>
              <span className="text-muted-foreground">: {c.requirement}</span>
            </li>
          )
        })}
      </ul>
      <p className="text-muted-foreground">
        These are rules of <em>draft-becker-cnsa2-ssh-profile-08</em> (3 December 2026), an
        Independent Submission for US National Security Systems, not an IETF standard. Matching the
        algorithms is not compliance. OpenSSH 10.6p2 implements neither mlkem1024-sha384 nor
        ssh-mldsa-87, so this pair is modeled here.
      </p>
    </div>
  )
}
