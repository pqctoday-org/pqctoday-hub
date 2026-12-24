# OT & Industrial Control Systems PQC — In Simple Terms

## OT & Industrial Control Systems PQC: the core shift

Power grids, pipelines, water plants, railways, factories and big buildings are run by industrial computers — controllers that open breakers, move valves and set temperatures. This module is about keeping those systems trustworthy once quantum computers can break today's public-key cryptography.

## Why OT & Industrial Control Systems PQC matters now

In these systems the scariest quantum attack is not reading old messages. It is forgery: a quantum computer could fake the digital signatures that tell a controller "this software update really came from the manufacturer" or "this command really came from the control room". Controllers stay in service for 20 years or more, so the keys they trust have to be replaced long before that becomes possible.

## How Attackers Get In

There are three ways into these systems. A common way in starts in the company's office network and works its way down into the plant, so protecting the office side helps protect the plant too. Others come in through remote connections, such as vendor support links and internet-connected sensors, which should all pass through one guarded entry point. The last way is physical: someone on site or nearby, where much of the equipment checks nothing at all about who is sending it commands.

## What to remember from OT & Industrial Control Systems PQC

The fastest messages — like the 3-millisecond trip signals inside a substation — can be protected with symmetric codes that quantum computers don't break. Where that is in place, they stay as they are; many installations have no code at all, which is a gap today. The work is in the slower parts around them: the keys that sign firmware and configurations, the certificates that identify devices, and the remote-access links into the plant.

## How OT & Industrial Control Systems PQC is changing in practice

IEC 62443 is a paid standard, so we could not read it to check whether it addresses post-quantum cryptography, and in the documents we hold we found no quantum-safe option for protocols like OPC UA, BACnet/SC and DNP3. Post-quantum work on the IEC 62351 power-grid security standards has started, but further refinements are needed. Operators should start with an inventory, plan to move their signing keys to new schemes such as LMS and ML-DSA, and protect remote access with hybrid key exchange while the standards catch up.
