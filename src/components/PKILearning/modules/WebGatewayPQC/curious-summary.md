### Web Gateway PQC: the core shift

Web gateways—such as reverse proxies, WAFs, load balancers, and CDNs—are where most TLS connections from the internet end. Deploying PQC at the gateway protects the client connections to thousands of services without requiring any application code changes. The connections from the gateway to the backends are migrated separately.

### Why Web Gateway PQC matters now

The retained seven-message sample is 4,499 B for X25519MLKEM768 with RSA-2048 authentication, or 16,944 B for ML-KEM-768 with ML-DSA-65 authentication, versus 2,233 B for X25519 with RSA-2048. These handshake-layer totals exclude record and transport framing. Test your own gateway’s parsing, buffering and inspection with representative captures; these measurements do not establish a universal 4 KB limit or a guaranteed connection drop.

### What to remember from Web Gateway PQC

A phased architecture is critical: deploy classical TLS at your local inspection points (maintaining WAF visibility) while enabling Hybrid PQC (X25519MLKEM768) on the internet-facing edge. This shields the perimeter against quantum harvesting without breaking internal inspection.

### How Web Gateway PQC is changing in practice

Security vendors are updating their NGFW and WAF firmware to handle larger PQC handshakes, while organizations are testing phased gateway architectures that deploy hybrid PQC (X25519MLKEM768) at the internet edge while maintaining classical TLS at internal inspection points.
