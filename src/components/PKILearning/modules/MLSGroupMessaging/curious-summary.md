# MLS — Group Messaging (Curious Explorer)

Signal made one thing famous: end-to-end encrypted chat. Its ratchet is
designed for two people. Large groups usually use sender keys: a message
is encrypted once, but recovering after a stolen key takes key-update
messages that grow with the square of the group size.

Messaging Layer Security (MLS) is a newer IETF standard (July 2023) that
solves this. Instead of a chain of pairwise locks, MLS arranges members
as leaves of a binary tree. Each branch holds a secret known only to the members below it. When you add a friend, or rotate a key, only nodes on one path up the tree get new keys (the path of the member who makes the change), so the work grows with the logarithm of the group size — O(log N) — instead of with the group size.

The next chapter is post-quantum: ML-KEM and ML-DSA suites are in an IETF
draft that is not yet final, and the IESG is reviewing it before publication.

This module covers:

- How TreeKEM gives forward secrecy + post-compromise security at scale
- How HPKE encrypts path updates between members
- How our OpenMLS provider keeps signature keys as PKCS#11 v3.2 token objects
  (softhsmv3 here, a software token in the same process; production deployments require hardware HSM isolation and assurance evidence) — returning opaque handles rather than raw key bytes to OpenMLS

Play with the TreeKEM visualizer in the Workshop tab and see how each
Add / Remove / Update operation lights up only one path through the tree.

### MLS — Group Messaging: the core shift

This lesson explains Messaging Layer Security, or MLS, defined in RFC 9420 for sharing encryption keys across groups of two to thousands of participants. It explores how TreeKEM refreshes group secrets when members are added, removed, or updated. It also demonstrates how OpenMLS can store signature keys as PKCS#11 v3.2 token objects rather than exposing raw private-key bytes.

### Why MLS — Group Messaging matters now

Older group designs using sender keys struggle to recover after a member's secrets are exposed. If an attacker copies a participant's keys, ordinary messages and Commits without a path still let that attacker follow new group secrets. Post-quantum suites that keep traditional signatures only guard against passive attackers, leaving groups open to active forgery. Protecting the signature key itself is vital too: anyone holding that key can impersonate a member or, where external commits are allowed, insert themselves into the group. Deleting old keys is also necessary to protect past messages.

### What to remember from MLS — Group Messaging

Group security in MLS is conditional rather than automatic. TreeKEM gives large groups forward secrecy and a path to recovery, but healing from a compromised key only begins after the group commits a fresh leaf key that the attacker never saw, and only if old keys are deleted and the attacker does not hold the member's device or signature key. Likewise, moving to post-quantum custody takes more than swapping algorithms: post-quantum authentication needs post-quantum signatures, either in one cipher suite or in the post-quantum session of a hybrid combiner, and production custody needs real hardware isolation rather than an in-process software token.

### How MLS — Group Messaging is changing in practice

Alongside the eleven ML-KEM suites in IESG review as of December 2026, the MLS extensions draft stands at version -11, while the hybrid combiner draft expired in April 2026 and is waiting for a revised version. The combiner runs a traditional and a post-quantum session in parallel. On the implementation side, OpenMLS 0.10.0 includes suites from the draft behind an optional feature flag. The sample PKCS#11 provider runs ML-KEM-768 in an X-Wing suite that signs with Ed25519; ML-DSA signatures are not wired yet.
