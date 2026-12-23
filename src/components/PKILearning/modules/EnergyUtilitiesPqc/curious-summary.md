### Energy, Utilities & Grid PQC: the core shift

Power grids run on equipment designed to last 15 to 25 years, from high-voltage substation protection relays to millions of smart meters. Moving energy infrastructure to post-quantum cryptography (PQC) is not a simple software swap — a trip message between protection relays must arrive within 3 milliseconds, and narrowband smart-meter radios cannot carry multi-kilobyte quantum-safe signatures on every packet.

### Why Energy, Utilities & Grid PQC matters now

If a utility tries to drop large post-quantum signatures straight into real-time substation links, the messages no longer fit in one network frame. At the same time, waiting 20 years for field equipment to retire leaves long-lived grid topology records, control-center links, and customer metering archives exposed to harvest-now-decrypt-later interception.

### What to remember from Energy, Utilities & Grid PQC

Keep fast symmetric cryptography (`HMAC` and `AES`) on real-time protection and constrained meter links, move WAN gateways (`TLS 1.3` and `IKEv2`) to hybrid `ML-KEM-768` first, ask vendors how substation key distribution will become quantum-safe, and build PQC firmware verification (`LMS-SHA256` or `ML-DSA`) into every new equipment RFP now.

### How Energy, Utilities & Grid PQC is changing in practice

NIST finalized NIST IR 8547 in October 2026 (2030 classical deprecation, 2035 disallowance), while energy regulations remain layered: NERC CIP and EU NIS2 govern cybersecurity risk management without setting standalone PQC algorithm deadlines, whereas the non-binding EU PQC Roadmap v1.1 targets 2030/2035 milestones and high-value and high-impact systems at US federal power agencies follow EO 14412 and OMB M-26-15.
