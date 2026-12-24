# Web Crypto & PQC — In Simple Terms

## Web Crypto & PQC: the core shift

Web pages and web apps use cryptography in two places. One is the secure connection between your browser and a website, which the browser handles. The other is cryptography the web app runs itself, through a set of tools built into the browser called the Web Cryptography API. This lesson is about adding post-quantum algorithms, the kind designed to resist a future quantum computer, to that second place.

## Why Web Crypto & PQC matters now

The post-quantum tools for web apps are still a draft, not a finished standard, and browsers and server platforms support different parts of it today. A web app cannot assume the tools are there. It has to ask, and bring its own code for the browsers that say no.

## What to remember from Web Crypto & PQC

Check what the browser offers first, use your own code only if you need it, and test that code. If a web app brings its own post-quantum code, that code must give exactly the answers published in official test files. Getting a message back after locking and unlocking it with the same code does not prove the code is right.

## How Web Crypto & PQC is changing in practice

Secure connections are already moving: browsers and Apple's latest operating systems support a hybrid post-quantum key exchange for them. For the tools inside the browser, Chrome's version 155, now released, listed post-quantum algorithms in its test (beta) announcement, Firefox has one switched on only in its Nightly test builds, its maker Mozilla is officially neutral on the proposal, and Apple's WebKit team says it is looking at them. Some server-side JavaScript platforms (Node.js, Deno, Bun) already offer several of these algorithms, although Node.js still marks its browser-style version as experimental.

Post-quantum keys and signatures are also much bigger than today's. Written as text, an ML-DSA-65 signature, a common post-quantum type, is too big to fit in a browser cookie, so web apps may need to store or send such values differently.
