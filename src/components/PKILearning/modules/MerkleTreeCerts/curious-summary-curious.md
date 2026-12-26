Post-quantum signatures are large, so the certificates that websites send to prove who they are get much bigger. A digital signature is the maths that shows a certificate is genuine.

With Merkle Tree Certificates, the certificate issuer adds many certificates to one list, called a log, and signs the log with a few signatures. Each certificate then carries a short proof that it is in that signed log. This is still an IETF draft, not a finished standard.
