// SPDX-License-Identifier: AGPL-3.0-only
//
// sshKexNames.ts — message names per key exchange specification. Kept apart from
// the engines so both can use it without loading each other.

/**
 * The names each specification gives messages 30 and 31. The numbers and the
 * layout are shared; only the names differ: RFC 5656 / RFC 8731 (and RFC 9941
 * for sntrup761) say KEX_ECDH, RFC 10042 says KEX_HYBRID for the ML-KEM
 * hybrids, draft-harrison-sshm-mlkem says KEX_KEM for ML-KEM alone.
 */
export function sshKexMessageNames(kex: string): { init: string; reply: string } {
  if (/^mlkem\d+-sha\d+$/.test(kex)) {
    return { init: 'SSH_MSG_KEX_KEM_INIT', reply: 'SSH_MSG_KEX_KEM_REPLY' }
  }
  if (kex.startsWith('mlkem')) {
    return { init: 'SSH_MSG_KEX_HYBRID_INIT', reply: 'SSH_MSG_KEX_HYBRID_REPLY' }
  }
  return { init: 'SSH_MSG_KEX_ECDH_INIT', reply: 'SSH_MSG_KEX_ECDH_REPLY' }
}
