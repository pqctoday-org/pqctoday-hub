The lock that protects the data in many databases (AES-256) is very strong, and quantum computers are not expected to break it. That data key is itself locked away by a second key, and what matters is what kind of lock that second one is.

Some databases, such as SQL Server, lock the data key with an RSA key, which a large quantum computer could break. Others, such as Oracle, use an AES key there, which is much safer. Where it is RSA, someone who copies the locked data key and the data today could open both later.

The fix there is to replace that outer lock with a post-quantum one once your database and key manager offer it; most do not document one yet. Changing it does not mean scrambling all the data again, but it does not help with copies already stolen.
