/* SPDX-License-Identifier: AGPL-3.0-only */
#include <openssl/bio.h> // For BIO operations
#include <openssl/conf.h>
#include <openssl/err.h>
#include <openssl/objects.h> // For OBJ_nid2sn
#include <openssl/pem.h>     // For PEM_read_bio_X509
#include <openssl/ssl.h>
#include <openssl/trace.h>  // For OSSL_trace calls
#include <openssl/x509.h>   // For X509_get_signature_nid
#include <openssl/x509v3.h> // For X509_check_issued
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#else
#define EMSCRIPTEN_KEEPALIVE
#endif

/* HSM mode hooks — defined in tls_simulation_hsm.c. When enabled, the server
 * private key is generated inside the WASM-linked softhsmv3 token and the
 * CertificateVerify sign operation routes through pkcs11-provider during the
 * handshake. Returns 0 on no-op / success; non-zero on error. */
extern int hsm_mode_enabled(void);
extern int hsm_setup_server_credentials(SSL_CTX *s_ctx);

// Helper to append to valid JSON buffer
// Real implementation would use dynamic buffer resizing
#define LOG_BUFFER_SIZE                                                        \
  (10 * 1024 * 1024) // 10MB buffer for PQC keys (McEliece etc)
char log_buffer[LOG_BUFFER_SIZE];
int log_offset = 0;
static const char *current_side = "system"; // Global context for callbacks

// Ex data index to store SSL side identifier
static int ssl_side_ex_data_idx = -1;

// HRR detection: count ClientHello messages per simulation
static int client_hello_count = 0;
static int hrr_detected = 0;

// Exact network wire byte counters (TLS record headers + payloads + AEAD tags)
static size_t wire_handshake_bytes = 0;
static size_t wire_ticket_bytes = 0;
static size_t wire_app_bytes = 0;
static size_t app_plaintext_bytes = 0;

// Helper to translate X509 verification errors to clear educational messages
const char *get_cert_verify_explanation(int verify_err) {
  switch (verify_err) {
  // Chain of Trust failures
  case X509_V_ERR_UNABLE_TO_GET_ISSUER_CERT:
  case X509_V_ERR_UNABLE_TO_GET_ISSUER_CERT_LOCALLY:
    return "Chain of Trust: Unable to find issuer certificate. The CA that "
           "signed this certificate is not in the trusted store.";
  case X509_V_ERR_DEPTH_ZERO_SELF_SIGNED_CERT:
    return "Chain of Trust: Self-signed certificate not in trusted store. Add "
           "the CA certificate to verify this chain.";
  case X509_V_ERR_SELF_SIGNED_CERT_IN_CHAIN:
    return "Chain of Trust: Self-signed certificate in chain but not trusted. "
           "Import the Root CA.";
  case X509_V_ERR_CERT_UNTRUSTED:
    return "Chain of Trust: Certificate is not trusted. Verify the CA is "
           "correctly configured.";
  case X509_V_ERR_CERT_SIGNATURE_FAILURE:
    return "Chain of Trust: Certificate signature verification failed. The "
           "certificate may be corrupt or signed with an unsupported "
           "algorithm.";

  // Validity Period failures
  case X509_V_ERR_CERT_NOT_YET_VALID:
    return "Validity Period: Certificate is not yet valid. The 'Not Before' "
           "date is in the future.";
  case X509_V_ERR_CERT_HAS_EXPIRED:
    return "Validity Period: Certificate has expired. The 'Not After' date has "
           "passed.";
  case X509_V_ERR_ERROR_IN_CERT_NOT_BEFORE_FIELD:
    return "Validity Period: Invalid 'Not Before' date format in certificate.";
  case X509_V_ERR_ERROR_IN_CERT_NOT_AFTER_FIELD:
    return "Validity Period: Invalid 'Not After' date format in certificate.";

  // Key Usage failures
  case X509_V_ERR_INVALID_PURPOSE:
    return "Key Usage: Certificate cannot be used for this purpose. Check if "
           "'clientAuth' or 'serverAuth' Extended Key Usage is set correctly.";

  // Other common errors
  case X509_V_ERR_CERT_REVOKED:
    return "Revocation: Certificate has been revoked by the issuing CA.";
  case X509_V_ERR_NO_EXPLICIT_POLICY:
    return "Policy: No explicit certificate policy found.";

  default:
    return NULL; // Return NULL for unknown errors to use default message
  }
}
void reset_log() {
  log_offset = 0;
  strcpy(log_buffer, "{\"trace\":[");
  log_offset = 10;
}

void log_event(const char *side, const char *event, const char *details) {
  // 1. Check if we have enough space for this entry + the eventual footer
  // Buffer can hold up to 16KB of escaped details + JSON overhead (~200 bytes)
  // Footer needs ~128 bytes. Total entry max = ~17KB
  size_t footer_reserve = 512;
  size_t max_entry_size = 17000;
  if (log_offset + max_entry_size >= LOG_BUFFER_SIZE - footer_reserve) {
    // Buffer full, silently drop event to preserve footer space
    return;
  }

  // 2. Add comma if not first item
  if (log_offset > 10) {
    log_buffer[log_offset++] = ',';
    log_buffer[log_offset] = 0;
  }

  // 3. Escape special characters (16KB buffer for PQC keys/traces)
  char safe_details[16384];
  if (details) {
    const char *src = details;
    char *dst = safe_details;
    int len = 0;
    while (*src && len < 16370) {
      unsigned char c = (unsigned char)*src;
      // Escape JSON control chars
      if (c == '"' || c == '\\') {
        *dst++ = '\\';
        *dst++ = c;
        len += 2;
      } else if (c == '\n') {
        *dst++ = '\\';
        *dst++ = 'n';
        len += 2;
      } else if (c == '\r') {
        *dst++ = '\\';
        *dst++ = 'r';
        len += 2;
      } else if (c == '\t') {
        *dst++ = '\\';
        *dst++ = 't';
        len += 2;
      } else if (c < 32 || c > 126) {
        *dst++ = '?';
        len++; // Replace non-printables
      } else {
        *dst++ = c;
        len++;
      }
      src++;
    }
    *dst = 0;
  } else {
    safe_details[0] = 0;
  }

  // 4. Write directly to buffer at offset (O(1))
  int written = snprintf(
      log_buffer + log_offset, LOG_BUFFER_SIZE - log_offset - footer_reserve,
      "{\"side\":\"%s\",\"event\":\"%s\",\"details\":\"%s\"}", side, event,
      safe_details);

  if (written > 0) {
    log_offset += written;
  }
}

void close_log(const char *status, const char *error) {
  // 5. Append Footer - We guaranteed space in log_event
  // But strictly ensure we don't overflow
  size_t remaining = LOG_BUFFER_SIZE - log_offset;

  // Basic footer
  snprintf(log_buffer + log_offset, remaining,
           "],\"status\":\"%s\",\"error\":\"%s\"}", status, error ? error : "");
}

static void emit_byte_metrics(void) {
  size_t total = wire_handshake_bytes + wire_ticket_bytes + wire_app_bytes;
  if (total == 0)
    return;
  char metrics[256];
  snprintf(metrics, sizeof(metrics),
           "handshake=%zu tickets=%zu app=%zu app_plain=%zu total=%zu",
           wire_handshake_bytes, wire_ticket_bytes, wire_app_bytes,
           app_plaintext_bytes, total);
  log_event("connection", "byte_metrics", metrics);
}

// Helper: Format key type with size/curve for clear educational logs
static void format_pkey_label(EVP_PKEY *pkey, char *out, size_t out_sz) {
  if (!pkey) {
    snprintf(out, out_sz, "Unknown");
    return;
  }
  const char *name = EVP_PKEY_get0_type_name(pkey);
  int bits = EVP_PKEY_get_bits(pkey);
  if (!name || !name[0]) {
    snprintf(out, out_sz, "Unknown");
  } else if (strcmp(name, "RSA") == 0 || strcmp(name, "RSA-PSS") == 0) {
    if (bits > 0)
      snprintf(out, out_sz, "%s-%d", name, bits);
    else
      snprintf(out, out_sz, "%s", name);
  } else if (strcmp(name, "EC") == 0) {
    if (bits == 256)
      snprintf(out, out_sz, "EC (P-256)");
    else if (bits == 384)
      snprintf(out, out_sz, "EC (P-384)");
    else if (bits == 521)
      snprintf(out, out_sz, "EC (P-521)");
    else if (bits > 0)
      snprintf(out, out_sz, "EC (%d-bit)", bits);
    else
      snprintf(out, out_sz, "EC");
  } else {
    snprintf(out, out_sz, "%s", name);
  }
}

// Helper: Format concise certificate summary "CN=... (Algo, N B DER)"
static void format_cert_summary(X509 *cert, char *out, size_t out_sz) {
  if (!cert) {
    snprintf(out, out_sz, "Unknown certificate");
    return;
  }
  char cn[128] = "";
  X509_NAME *subj = X509_get_subject_name(cert);
  if (!subj ||
      X509_NAME_get_text_by_NID(subj, NID_commonName, cn, sizeof(cn)) <= 0) {
    if (subj)
      X509_NAME_oneline(subj, cn, sizeof(cn));
    else
      snprintf(cn, sizeof(cn), "unknown");
  }
  EVP_PKEY *pkey = X509_get0_pubkey(cert);
  char key_label[64];
  format_pkey_label(pkey, key_label, sizeof(key_label));
  int der_len = i2d_X509(cert, NULL);
  if (der_len < 0)
    der_len = 0;
  snprintf(out, out_sz, "CN=%s (%s, %d B DER)", cn, key_label, der_len);
}

// Helper: Inspect CA file and log its key type, Subject CN, and DER size
void log_ca_details(const char *side, const char *caFile) {
  BIO *b = BIO_new_file(caFile, "r");
  if (!b)
    return;

  X509 *cert = PEM_read_bio_X509(b, NULL, NULL, NULL);
  if (cert) {
    EVP_PKEY *pkey = X509_get_pubkey(cert);
    if (pkey) {
      const char *name = EVP_PKEY_get0_type_name(pkey);
      char cert_sum[256];
      format_cert_summary(cert, cert_sum, sizeof(cert_sum));
      char details[384];
      snprintf(details, sizeof(details),
               "CA Key Type: %s | Trust Anchor [Root CA]: %s",
               (name && name[0]) ? name : "Unknown", cert_sum);
      log_event(side, "config_ca_details", details);

      EVP_PKEY_free(pkey);
    }
    X509_free(cert);
  }
  BIO_free(b);
}

// Helper: Inspect configured PEM certificate chain (/ssl/server.crt or /ssl/client.crt)
static void log_configured_chain_details(const char *side,
                                         const char *certFile) {
  BIO *b = BIO_new_file(certFile, "r");
  if (!b)
    return;

  char chain_desc[2048] = "";
  size_t off = 0;
  int count = 0;
  int total_der = 0;
  X509 *cert = NULL;

  while ((cert = PEM_read_bio_X509(b, NULL, NULL, NULL)) != NULL) {
    int der_len = i2d_X509(cert, NULL);
    if (der_len > 0)
      total_der += der_len;
    char sum[256];
    format_cert_summary(cert, sum, sizeof(sum));
    const char *role = "Intermediate CA";
    if (count == 0) {
      role = "Leaf";
    } else if (X509_check_issued(cert, cert) == X509_V_OK) {
      role = "Root CA";
    }
    int w = snprintf(chain_desc + off, sizeof(chain_desc) - off,
                     "%s[Level %d / %s] %s", count > 0 ? " -> " : "", count,
                     role, sum);
    if (w > 0 && off + (size_t)w < sizeof(chain_desc))
      off += (size_t)w;
    count++;
    X509_free(cert);
  }
  BIO_free(b);

  if (count > 0) {
    char msg[2304];
    snprintf(msg, sizeof(msg),
             "Configured %d-certificate wire chain (%d B DER): %s", count,
             total_der, chain_desc);
    log_event(side, "config_cert_chain", msg);
  }
}

// X.509 Verify Callback — logs each certificate chain level (Root -> Intermediate -> Leaf)
static int verify_callback(int preverify_ok, X509_STORE_CTX *x509_ctx) {
  const char *side = current_side;
  SSL *ssl = (SSL *)X509_STORE_CTX_get_ex_data(
      x509_ctx, SSL_get_ex_data_X509_STORE_CTX_idx());
  if (ssl && ssl_side_ex_data_idx >= 0) {
    const char *s = (const char *)SSL_get_ex_data(ssl, ssl_side_ex_data_idx);
    if (s)
      side = s;
  }

  X509 *cur = X509_STORE_CTX_get_current_cert(x509_ctx);
  int depth = X509_STORE_CTX_get_error_depth(x509_ctx);
  int err = X509_STORE_CTX_get_error(x509_ctx);
  STACK_OF(X509) *chain = X509_STORE_CTX_get0_chain(x509_ctx);
  int total_levels = chain ? sk_X509_num(chain) : (depth + 1);
  if (total_levels <= depth)
    total_levels = depth + 1;
  int max_depth = total_levels - 1;

  const char *tier = "Intermediate CA (Wire)";
  if (depth == 0) {
    tier = "Leaf (Wire)";
  } else if (cur && X509_check_issued(cur, cur) == X509_V_OK) {
    tier = "Root CA (Trust Store)";
  }

  char sum[256];
  format_cert_summary(cur, sum, sizeof(sum));

  char msg[512];
  if (preverify_ok) {
    snprintf(msg, sizeof(msg),
             "Chain verify [level %d of %d | depth %d - %s]: %s -> OK",
             total_levels - depth, total_levels, depth, tier, sum);
  } else {
    snprintf(msg, sizeof(msg),
             "Chain verify [level %d of %d | depth %d - %s]: %s -> FAILED (%s)",
             total_levels - depth, max_depth + 1, depth, tier, sum,
             X509_verify_cert_error_string(err));
  }
  log_event(side, "cert_chain_verify", msg);
  return preverify_ok;
}

// CONFIGURATION PARSER — returns 1 if VerifyCAFile was loaded, 0 otherwise
int apply_config(SSL_CTX *ctx, const char *path, const char *side) {
  int ca_loaded = 0;
  if (!path || access(path, F_OK) != 0)
    return 0;

  CONF *conf = NCONF_new(NULL);
  if (!NCONF_load(conf, path, NULL)) {
    char err[128];
    snprintf(err, sizeof(err), "Failed to load config: %s", path);
    log_event(side, "warning", err);
    NCONF_free(conf);
    return 0;
  }

  log_event(side, "config", "Loaded configuration file");

  char *section = "system_default_sect";

  // 1. Cipher Suites
  char *ciphers = NCONF_get_string(conf, section, "Ciphersuites");
  if (ciphers && strlen(ciphers) > 0) {
    if (SSL_CTX_set_ciphersuites(ctx, ciphers) == 1) {
      char msg[256];
      snprintf(msg, sizeof(msg), "Set Ciphers: %s", ciphers);
      log_event(side, "config_ciphers", msg);
    } else {
      log_event(side, "error", "Failed to set Ciphersuites");
    }
  }

  // 2. Groups
  char *groups = NCONF_get_string(conf, section, "Groups");
  if (groups && strlen(groups) > 0) {
    if (SSL_CTX_set1_groups_list(ctx, groups) == 1) {
      log_event(side, "config_groups", groups);
    } else {
      // One unknown name fails the WHOLE list (no '?' prefixes used here),
      // leaving OpenSSL's DEFAULT groups (X25519MLKEM768 first) in effect.
      char err[512];
      /* ASCII only: log_event replaces non-ASCII bytes with '?' */
      snprintf(err, sizeof(err),
               "Failed to set Groups '%s' - one or more names are not valid "
               "TLS groups in this OpenSSL build. OpenSSL DEFAULT groups "
               "(X25519MLKEM768 first) will be used instead.",
               groups);
      log_event(side, "error", err);
    }
  }

  // 3. Signature Algorithms
  char *sigalgs = NCONF_get_string(conf, section, "SignatureAlgorithms");
  if (sigalgs && strlen(sigalgs) > 0) {
    if (SSL_CTX_set1_sigalgs_list(ctx, sigalgs) == 1) {
      log_event(side, "config_sigalgs", sigalgs);
    } else {
      char err[512];
      snprintf(err, sizeof(err),
               "Failed to set SignatureAlgorithms '%s' - one or more names "
               "are not valid TLS signature schemes in this OpenSSL build. "
               "OpenSSL default sigalgs will be used instead.",
               sigalgs);
      log_event(side, "error", err);
    }
  }

  // 4. Verify Mode
  char *verify = NCONF_get_string(conf, section, "VerifyMode");
  if (verify) {
    int mode = SSL_VERIFY_NONE;
    if (strstr(verify, "Peer"))
      mode |= SSL_VERIFY_PEER;
    if (strstr(verify, "Request"))
      mode |= SSL_VERIFY_FAIL_IF_NO_PEER_CERT;

    if (mode != SSL_VERIFY_NONE) {
      SSL_CTX_set_verify(ctx, mode, verify_callback);
      log_event(side, "config_verify", "Enabled Peer Certificate Verification");
    }
  }

  // 5. CA File (Critical for Verify)
  char *caFile = NCONF_get_string(conf, section, "VerifyCAFile");
  if (caFile) {
    if (SSL_CTX_load_verify_locations(ctx, caFile, NULL) == 1) {
      ca_loaded = 1;
      log_event(side, "config_ca", "Loaded CA File");

      // INSPECT CA CERTIFICATE TYPE
      log_ca_details(side, caFile);

      // Set Client CA List for server to request correct certs
      STACK_OF(X509_NAME) *list = SSL_load_client_CA_file(caFile);
      if (list)
        SSL_CTX_set_client_CA_list(ctx, list);
    }
  }

  NCONF_free(conf);
  return ca_loaded;
}

// Helper: Process pending reads
int process_reads(SSL *ssl, const char *side) {
  current_side = side; // Set context for decryption traces
  char buf[4096];
  int read_bytes = SSL_read(ssl, buf, sizeof(buf) - 1);
  if (read_bytes > 0) {
    buf[read_bytes] = 0; // Null terminate
    char msg[4200];
    snprintf(msg, sizeof(msg), "Received: %s", buf);
    log_event(side, "message_received", msg);
    return 1;
  }

  int err = SSL_get_error(ssl, read_bytes);
  if (err == SSL_ERROR_ZERO_RETURN) {
    log_event(side, "connection_closed",
              "Peer closed connection (close_notify)");
    return -1; // Closed
  }
  // SSL_ERROR_WANT_READ is normal if no data
  return 0;
}

// Helper: Flush BIOs (move data between memory buffers)
// KEYLOG CALLBACK - logs secrets with proper side attribution
void keylog_callback(const SSL *ssl, const char *line) {
  // Retrieve the side from ex_data
  const char *side = "system";
  if (ssl_side_ex_data_idx >= 0) {
    side = (const char *)SSL_get_ex_data(ssl, ssl_side_ex_data_idx);
    if (!side)
      side = "system";
  }
  log_event(side, "keylog", line);
}

// TRACE CALLBACK
size_t trace_callback(const char *buffer, size_t count, int category, int cmd,
                      void *data) {
  if (cmd != OSSL_TRACE_CTRL_WRITE)
    return 0;

  const char *side = current_side; // Use global context

  if (count > 0 && buffer) {
    char msg[16384];
    size_t len = count < 16383 ? count : 16383;
    memcpy(msg, buffer, len);
    msg[len] = 0;

    // Remove trailing newlines
    while (len > 0 && (msg[len - 1] == '\n' || msg[len - 1] == '\r')) {
      msg[--len] = 0;
    }

    if (len == 0)
      return count;

    const char *event_type = "crypto_trace_other";
    if (category == OSSL_TRACE_CATEGORY_TLS_CIPHER) {
      event_type = "crypto_trace_data";
    } else if (category == OSSL_TRACE_CATEGORY_TLS) {
      event_type = "crypto_trace_state";
    } else if (category == OSSL_TRACE_CATEGORY_INIT) {
      event_type = "crypto_trace_init";
    } else if (category == OSSL_TRACE_CATEGORY_PROVIDER) {
      event_type = "crypto_trace_provider";
    } else if (category == OSSL_TRACE_CATEGORY_QUERY ||
               category == OSSL_TRACE_CATEGORY_STORE) {
      event_type = "crypto_trace_evp";
    } else if (category == OSSL_TRACE_CATEGORY_DECODER ||
               category == OSSL_TRACE_CATEGORY_ENCODER) {
      event_type = "crypto_trace_coder";
    }

    log_event(side, event_type, msg);
  }
  return count;
}

// RFC 8446 §4.1.3: a HelloRetryRequest is a ServerHello whose random equals
// SHA-256("HelloRetryRequest"). Matching it is the definitive HRR test.
static const unsigned char HRR_RANDOM[32] = {
    0xCF, 0x21, 0xAD, 0x74, 0xE5, 0x9A, 0x61, 0x11, 0xBE, 0x1D, 0x8C,
    0x02, 0x1E, 0x65, 0xB8, 0x91, 0xC2, 0xA2, 0x11, 0x16, 0x7A, 0xBB,
    0x8C, 0x5E, 0x07, 0x9E, 0x09, 0xE2, 0xC8, 0xA8, 0x33, 0x9C};

static const char *handshake_msg_name(unsigned char t) {
  switch (t) {
  case 1:  return "ClientHello";
  case 2:  return "ServerHello";
  case 4:  return "NewSessionTicket";
  case 5:  return "EndOfEarlyData";
  case 8:  return "EncryptedExtensions";
  case 11: return "Certificate";
  case 13: return "CertificateRequest";
  case 15: return "CertificateVerify";
  case 20: return "Finished";
  case 24: return "KeyUpdate";
  default: return NULL;
  }
}

// Parse and log the actual X.509 certificates carried inside a TLS 1.3
// Certificate handshake message (RFC 9846 s4.4.2). Returns certificate count.
static int inspect_wire_certificate_msg(const unsigned char *buf, size_t len,
                                        char *chain_out, size_t chain_out_sz) {
  if (chain_out && chain_out_sz > 0)
    chain_out[0] = 0;
  // 4 B handshake header + 1 B context len + 3 B certificate_list len = 8 B min
  if (!buf || len < 8)
    return 0;
  size_t pos = 4;
  size_t ctx_len = buf[pos];
  pos += 1 + ctx_len;
  if (pos + 3 > len)
    return 0;
  size_t list_len =
      ((size_t)buf[pos] << 16) | ((size_t)buf[pos + 1] << 8) | buf[pos + 2];
  pos += 3;
  size_t end = pos + list_len;
  if (end > len)
    end = len;

  int count = 0;
  size_t off = 0;
  while (pos + 3 <= end) {
    size_t cert_len =
        ((size_t)buf[pos] << 16) | ((size_t)buf[pos + 1] << 8) | buf[pos + 2];
    pos += 3;
    if (pos + cert_len > end)
      break;
    const unsigned char *der_ptr = buf + pos;
    X509 *cert = d2i_X509(NULL, &der_ptr, (long)cert_len);
    if (cert && chain_out && chain_out_sz > 0) {
      char sum[256];
      format_cert_summary(cert, sum, sizeof(sum));
      const char *role = "Intermediate CA";
      if (count == 0) {
        role = "Leaf";
      } else if (X509_check_issued(cert, cert) == X509_V_OK) {
        role = "Root CA";
      }
      int w = snprintf(chain_out + off, chain_out_sz - off,
                       "%s[Level %d / %s] %s", count > 0 ? " -> " : "", count,
                       role, sum);
      if (w > 0 && off + (size_t)w < chain_out_sz)
        off += (size_t)w;
      X509_free(cert);
    }
    pos += cert_len;
    count++;
    if (pos + 2 > end)
      break;
    size_t ext_len = ((size_t)buf[pos] << 8) | buf[pos + 1];
    pos += 2 + ext_len;
  }
  return count;
}

// MSG CALLBACK — logs individual handshake messages and detects HRR.
// Must be attached with SSL_set_msg_callback on each SSL object:
// SSL_CTX_set_msg_callback only affects SSL objects created afterwards
// (SSL_new copies ctx->msg_callback at creation time).
void msg_callback(int write_p, int version, int content_type,
                  const void *buf, size_t len, SSL *ssl, void *arg) {
  // Only process handshake messages (content_type 22)
  if (content_type != SSL3_RT_HANDSHAKE || len < 1)
    return;

  const char *side = "system";
  if (ssl_side_ex_data_idx >= 0) {
    side = (const char *)SSL_get_ex_data(ssl, ssl_side_ex_data_idx);
    if (!side)
      side = "system";
  }

  // buf is the full handshake message incl. its 4-byte header (type + len24)
  unsigned char msg_type = ((const unsigned char *)buf)[0];
  const char *name = handshake_msg_name(msg_type);
  if (!name)
    return;

  if (write_p) {
    // Sender-side logging. ClientHello gets HRR-aware wording.
    if (msg_type == 1 && strcmp(side, "client") == 0) {
      client_hello_count++;
      if (client_hello_count == 1) {
        char m[128];
        snprintf(m, sizeof(m), "ClientHello sent (initial, %zu B)", len);
        log_event("client", "handshake_msg", m);
      } else {
        char m[160];
        snprintf(m, sizeof(m),
                 "ClientHello sent (retry %d with updated key_share, %zu B)",
                 client_hello_count - 1, len);
        log_event("client", "handshake_msg", m);
      }
    } else if (msg_type == 11) {
      char wire_chain[2048];
      int cert_count = inspect_wire_certificate_msg(
          (const unsigned char *)buf, len, wire_chain, sizeof(wire_chain));
      char m[200];
      if (cert_count == 2) {
        snprintf(m, sizeof(m),
                 "Certificate sent (2 certs: Leaf + Intermediate CA, %zu B)",
                 len);
      } else if (cert_count > 2) {
        snprintf(m, sizeof(m), "Certificate sent (%d certs on wire, %zu B)",
                 cert_count, len);
      } else if (cert_count == 1) {
        snprintf(m, sizeof(m), "Certificate sent (1 cert: Leaf, %zu B)", len);
      } else {
        snprintf(m, sizeof(m), "Certificate sent (empty, %zu B)", len);
      }
      log_event(side, "handshake_msg", m);

      if (cert_count > 0 && wire_chain[0]) {
        char detail_msg[2304];
        snprintf(detail_msg, sizeof(detail_msg),
                 "Wire Certificate message (%d %s; Root CA stays in trust "
                 "store per RFC 9846 s4.4.2): %s",
                 cert_count, cert_count == 1 ? "cert" : "certs", wire_chain);
        log_event(side, "cert_chain_sent", detail_msg);
      }
    } else {
      char m[160];
      snprintf(m, sizeof(m), "%s sent (%zu B)", name, len);
      log_event(side, "handshake_msg", m);
    }
  } else if (msg_type == 2 && strcmp(side, "client") == 0) {
    // Receiver side: only ServerHello is logged (to keep the trace compact),
    // because the client must distinguish a real ServerHello from an HRR.
    // ServerHello body: 4 B handshake header + 2 B legacy_version, then random.
    if (len >= 38 &&
        memcmp((const unsigned char *)buf + 6, HRR_RANDOM, 32) == 0) {
      hrr_detected = 1;
      log_event("client", "hello_retry",
                "HelloRetryRequest received: the server-random matches the "
                "RFC 9846 s4.1.3 HRR constant. The server wants a different "
                "key exchange group than the ClientHello's key_share offered. "
                "Client will resend ClientHello with an updated key_share - "
                "the handshake is now 2-RTT instead of 1-RTT.");
    } else {
      char m[128];
      snprintf(m, sizeof(m), "ServerHello received (%zu B)", len);
      log_event("client", "handshake_msg", m);
    }
  }

  // CertificateVerify (msg_type 15) sent by server — when HSM mode is active
  // the private key lives in softhsmv3 and pkcs11-provider routes sign through
  // C_SignInit + C_Sign.  We synthesise those log events here so the PKCS#11
  // log panel shows the sign operation that happened in the HSM.
  if (msg_type == 15 && write_p && strcmp(side, "server") == 0 &&
      hsm_mode_enabled()) {
    log_event("server", "pkcs11_call",
              "C_SignInit(CKM_ML_DSA) — CertificateVerify: ML-DSA sign over TLS transcript hash");
    char sig_msg[128];
    snprintf(sig_msg, sizeof(sig_msg),
             "C_Sign → ML-DSA signature (%zu B) over TLS 1.3 transcript hash (private key never exposed)",
             len);
    log_event("server", "pkcs11_call", sig_msg);
    log_event("server", "pkcs11_call",
              "CertificateVerify routed through pkcs11-provider → softhsmv3");
  }
}

// INFO CALLBACK - logs TLS handshake state transitions
void info_callback(const SSL *ssl, int where, int ret) {
  const char *side = "system";
  if (ssl_side_ex_data_idx >= 0) {
    side = (const char *)SSL_get_ex_data(ssl, ssl_side_ex_data_idx);
    if (!side)
      side = "system";
  }

  // Log handshake lifecycle events
  if (where & SSL_CB_HANDSHAKE_START) {
    log_event(side, "handshake_start", "TLS handshake initiated");
  }
  if (where & SSL_CB_HANDSHAKE_DONE) {
    log_event(side, "handshake_done", "TLS handshake completed");
  }

  // Log specific TLS 1.3 state transitions
  if (where & SSL_CB_LOOP) {
    const char *state = SSL_state_string_long(ssl);
    if (state && strlen(state) > 0) {
      log_event(side, "handshake_state", state);
    }
  }

  // Log alerts
  if (where & SSL_CB_ALERT) {
    char msg[256];
    const char *alert_type = (where & SSL_CB_READ) ? "received" : "sending";
    snprintf(msg, sizeof(msg), "Alert %s: %s %s", alert_type,
             SSL_alert_type_string_long(ret), SSL_alert_desc_string_long(ret));
    log_event(side, "alert", msg);
  }
}

// Helper to pump data between BIOs and log wire format
int pump_flash_drive(BIO *from, BIO *to, const char *sender) {
  char buf[16384];
  int total = 0;
  int pending = BIO_pending(from);

  while (pending > 0) {
    int read = BIO_read(from, buf, sizeof(buf));
    if (read <= 0)
      break;

    // Log Wire Data
    char msg[4096]; // Sufficient for 1024 bytes hex (3 chars/byte + overhead)
    char *p = msg;
    int limit = read > 1024 ? 1024 : read; // Cap log size

    for (int i = 0; i < limit; i++) {
      p += sprintf(p, "%02X ", (unsigned char)buf[i]);
    }
    if (read > limit)
      sprintf(p, "... (%d bytes)", read);

    // Use new event type
    log_event(sender, "wire_data", msg);

    BIO_write(to, buf, read);
    total += read;
    pending = BIO_pending(from);
  }
  return total;
}

// Main execution function exposed to JS
EMSCRIPTEN_KEEPALIVE
char *execute_tls_simulation(const char *client_conf_path,
                             const char *server_conf_path,
                             const char *script_path) {
  SSL_CTX *c_ctx = NULL;
  SSL_CTX *s_ctx = NULL;
  SSL *c_ssl = NULL;
  SSL *s_ssl = NULL;

  reset_log();
  client_hello_count = 0;
  hrr_detected = 0;
  wire_handshake_bytes = 0;
  wire_ticket_bytes = 0;
  wire_app_bytes = 0;
  app_plaintext_bytes = 0;

  // 1. Initialize Contexts
  c_ctx = SSL_CTX_new(TLS_client_method());
  s_ctx = SSL_CTX_new(TLS_server_method());

  if (!c_ctx || !s_ctx) {
    close_log("error", "Failed to create SSL contexts");
    return log_buffer;
  }

  // Disable implicit trust-store auto-chaining so self-signed Root CAs in the
  // verify store are never silently appended onto wire Certificate messages;
  // SSL_CTX_use_certificate_chain_file below sends the exact chain configured
  // in /ssl/server.crt and /ssl/client.crt (Leaf, or Leaf + Intermediate CAs).
  SSL_CTX_set_mode(c_ctx, SSL_MODE_NO_AUTO_CHAIN);
  SSL_CTX_set_mode(s_ctx, SSL_MODE_NO_AUTO_CHAIN);

  // 2. Configure Client
  SSL_CTX_set_min_proto_version(c_ctx, TLS1_3_VERSION);
  SSL_CTX_set_max_proto_version(c_ctx, TLS1_3_VERSION);

  int client_ca_loaded = 0;
  if (client_conf_path)
    client_ca_loaded = apply_config(c_ctx, client_conf_path, "client");

  if (access("/ssl/client.crt", F_OK) == 0) {
    ERR_clear_error();
    if (SSL_CTX_use_certificate_chain_file(c_ctx, "/ssl/client.crt") != 1) {
      char ssl_err[256];
      ERR_error_string_n(ERR_get_error(), ssl_err, sizeof(ssl_err));
      char msg[384];
      snprintf(msg, sizeof(msg), "Failed to load client certificate chain: %s",
               ssl_err);
      log_event("client", "error", msg);
    } else {
      log_configured_chain_details("client", "/ssl/client.crt");
    }
    if (access("/ssl/client.key", F_OK) == 0) {
      ERR_clear_error();
      if (SSL_CTX_use_PrivateKey_file(c_ctx, "/ssl/client.key",
                                      SSL_FILETYPE_PEM) != 1) {
        char ssl_err[256];
        ERR_error_string_n(ERR_get_error(), ssl_err, sizeof(ssl_err));
        char msg[384];
        snprintf(msg, sizeof(msg), "Failed to load client private key: %s",
                 ssl_err);
        log_event("client", "error", msg);
      }
    }
  }
  // Load CA to verify server certificate (if not already loaded via client.cnf)
  if (access("/ssl/client-ca.crt", F_OK) == 0) {
    if (!client_ca_loaded) {
      if (SSL_CTX_load_verify_locations(c_ctx, "/ssl/client-ca.crt", NULL) >
          0) {
        log_event("client", "config_ca", "Loaded CA File");
        log_ca_details("client", "/ssl/client-ca.crt");
      }
    }
    SSL_CTX_set_verify(c_ctx, SSL_VERIFY_PEER, verify_callback);
  }
  log_event("client", "init", "Created TLS 1.3 Client Context");

  // 3. Configure Server
  SSL_CTX_set_min_proto_version(s_ctx, TLS1_3_VERSION);
  SSL_CTX_set_max_proto_version(s_ctx, TLS1_3_VERSION);

  int server_ca_loaded = 0;
  if (server_conf_path)
    server_ca_loaded = apply_config(s_ctx, server_conf_path, "server");

  if (hsm_mode_enabled()) {
    /* HSM mode: server private key is generated inside softhsmv3 and
     * referenced via a pkcs11: URI loaded through pkcs11-provider. The PEM
     * server.key on disk (if any) is intentionally ignored. */
    if (hsm_setup_server_credentials(s_ctx) != 0) {
      log_event("server", "warning",
                "HSM setup failed; falling back to PEM server cert/key");
      if (access("/ssl/server.crt", F_OK) == 0) {
        if (SSL_CTX_use_certificate_chain_file(s_ctx, "/ssl/server.crt") == 1)
          log_configured_chain_details("server", "/ssl/server.crt");
      }
      if (access("/ssl/server.key", F_OK) == 0)
        SSL_CTX_use_PrivateKey_file(s_ctx, "/ssl/server.key", SSL_FILETYPE_PEM);
    } else if (access("/ssl/hsm-server.crt", F_OK) == 0) {
      /* HSM succeeded: the server cert is self-signed with ML-DSA-65.
       * Add it to the client's trust store so the chain-of-trust check passes. */
      SSL_CTX_load_verify_locations(c_ctx, "/ssl/hsm-server.crt", NULL);
      SSL_CTX_set_verify(c_ctx, SSL_VERIFY_PEER, verify_callback);
      log_event("client", "hsm_ca_loaded",
                "HSM self-signed cert added to client trust store");
    }
  } else {
    if (access("/ssl/server.crt", F_OK) == 0) {
      ERR_clear_error();
      if (SSL_CTX_use_certificate_chain_file(s_ctx, "/ssl/server.crt") != 1) {
        char ssl_err[256];
        ERR_error_string_n(ERR_get_error(), ssl_err, sizeof(ssl_err));
        char msg[384];
        snprintf(msg, sizeof(msg),
                 "Failed to load server certificate chain: %s", ssl_err);
        log_event("server", "error", msg);
      } else {
        log_configured_chain_details("server", "/ssl/server.crt");
      }
    }
    if (access("/ssl/server.key", F_OK) == 0) {
      ERR_clear_error();
      if (SSL_CTX_use_PrivateKey_file(s_ctx, "/ssl/server.key",
                                      SSL_FILETYPE_PEM) != 1) {
        char ssl_err[256];
        ERR_error_string_n(ERR_get_error(), ssl_err, sizeof(ssl_err));
        char msg[384];
        snprintf(msg, sizeof(msg), "Failed to load server private key: %s",
                 ssl_err);
        log_event("server", "error", msg);
      }
    }
  }
  // Load CA to verify client certificate (mTLS, if not already loaded via server.cnf)
  if (access("/ssl/server-ca.crt", F_OK) == 0 && !server_ca_loaded) {
    if (SSL_CTX_load_verify_locations(s_ctx, "/ssl/server-ca.crt", NULL) > 0) {
      log_event("server", "config_ca", "Loaded CA File");
      log_ca_details("server", "/ssl/server-ca.crt");
      STACK_OF(X509_NAME) *list = SSL_load_client_CA_file("/ssl/server-ca.crt");
      if (list)
        SSL_CTX_set_client_CA_list(s_ctx, list);
    }
  }
  log_event("server", "init", "Created TLS 1.3 Server Context");

  // 4. Connect BIOs
  c_ssl = SSL_new(c_ctx);
  s_ssl = SSL_new(s_ctx);

  // Initialize ex_data index if not done
  // 4. Connect BIOs using Memory BIOs (Manual Pump to capture wire data)
  BIO *c_wbio = BIO_new(BIO_s_mem()); // Client Writes -> Server Reads
  BIO *c_rbio = BIO_new(BIO_s_mem()); // Client Reads <- Server Writes
  BIO *s_wbio = BIO_new(BIO_s_mem()); // Server Writes -> Client Reads
  BIO *s_rbio = BIO_new(BIO_s_mem()); // Server Reads <- Client Writes

  SSL_set_bio(c_ssl, c_rbio, c_wbio);
  SSL_set_bio(s_ssl, s_rbio, s_wbio);

  // Initialize ex_data index if not done
  BIO_set_mem_eof_return(c_rbio, -1);
  BIO_set_mem_eof_return(s_rbio, -1);

  if (ssl_side_ex_data_idx < 0) {
    ssl_side_ex_data_idx = SSL_get_ex_new_index(0, NULL, NULL, NULL, NULL);
  }

  // Set side identifier on each SSL object
  SSL_set_ex_data(c_ssl, ssl_side_ex_data_idx, (void *)"client");
  SSL_set_ex_data(s_ssl, ssl_side_ex_data_idx, (void *)"server");

  // 5. Handshake
  SSL_set_connect_state(c_ssl);
  SSL_set_accept_state(s_ssl);

  // Setup Info Callbacks for handshake state logging
  SSL_set_info_callback(c_ssl, info_callback);
  SSL_set_info_callback(s_ssl, info_callback);

  // Setup Message Callback for handshake message logging + HRR detection.
  // Must be set on the SSL objects directly: SSL_new copies ctx->msg_callback
  // at creation time, so SSL_CTX_set_msg_callback after SSL_new is a no-op
  // for c_ssl/s_ssl (this exact bug previously left HRR detection dead).
  SSL_set_msg_callback(c_ssl, msg_callback);
  SSL_set_msg_callback(s_ssl, msg_callback);

  // Setup Keylogging
  SSL_CTX_set_keylog_callback(c_ctx, keylog_callback);
  SSL_CTX_set_keylog_callback(s_ctx, keylog_callback);

  // Setup Tracing (Global)
  // We use a trick: trace_callback uses 'current_side' global variable
  OSSL_trace_set_callback(OSSL_TRACE_CATEGORY_TLS, trace_callback, NULL);
  OSSL_trace_set_callback(OSSL_TRACE_CATEGORY_TLS_CIPHER, trace_callback, NULL);
  // OSSL_trace_set_callback(OSSL_TRACE_CATEGORY_INIT, trace_callback, NULL); //
  // Too verbose
  OSSL_trace_set_callback(OSSL_TRACE_CATEGORY_DECODER, trace_callback, NULL);
  OSSL_trace_set_callback(OSSL_TRACE_CATEGORY_ENCODER, trace_callback, NULL);
  OSSL_trace_set_callback(OSSL_TRACE_CATEGORY_PROVIDER, trace_callback, NULL);
  OSSL_trace_set_callback(OSSL_TRACE_CATEGORY_QUERY, trace_callback, NULL);
  OSSL_trace_set_callback(OSSL_TRACE_CATEGORY_STORE, trace_callback, NULL);
  OSSL_trace_set_callback(OSSL_TRACE_CATEGORY_X509V3_POLICY, trace_callback,
                          NULL);

  int steps = 0;
  int handshake_done = 0;
  while (steps < 20 && !handshake_done) {
    steps++;
    // Pump handshake data between BIOs and count exact network wire bytes
    wire_handshake_bytes +=
        (size_t)pump_flash_drive(c_wbio, s_rbio, "client");
    wire_handshake_bytes +=
        (size_t)pump_flash_drive(s_wbio, c_rbio, "server");

    int c_done = SSL_is_init_finished(c_ssl);
    int s_done = SSL_is_init_finished(s_ssl);

    if (!c_done) {
      current_side = "client";
      int r = SSL_do_handshake(c_ssl);
      if (r <= 0) {
        int err = SSL_get_error(c_ssl, r);
        if (err != SSL_ERROR_WANT_READ && err != SSL_ERROR_WANT_WRITE) {
          wire_handshake_bytes +=
              (size_t)pump_flash_drive(c_wbio, s_rbio, "client");
          char msg[512];
          char ssl_err[256];
          ERR_error_string_n(ERR_get_error(), ssl_err, sizeof(ssl_err));
          snprintf(msg, sizeof(msg), "Client handshake error: %d - %s", err,
                   ssl_err);
          log_event("client", "error", msg);

          // Check for certificate verification error and log explanation
          long verify_err = SSL_get_verify_result(c_ssl);
          if (verify_err != X509_V_OK) {
            const char *explanation = get_cert_verify_explanation(verify_err);
            if (explanation) {
              log_event("client", "cert_verify_error", explanation);
            } else {
              char verify_msg[256];
              snprintf(verify_msg, sizeof(verify_msg),
                       "Certificate verification failed: %s",
                       X509_verify_cert_error_string(verify_err));
              log_event("client", "cert_verify_error", verify_msg);
            }
          }

          emit_byte_metrics();
          close_log("failed", "Client handshake failed");
          goto cleanup;
        }
      }
    }
    if (!s_done) {
      current_side = "server";
      int r = SSL_do_handshake(s_ssl);
      if (r <= 0) {
        int err = SSL_get_error(s_ssl, r);
        if (err != SSL_ERROR_WANT_READ && err != SSL_ERROR_WANT_WRITE) {
          wire_handshake_bytes +=
              (size_t)pump_flash_drive(s_wbio, c_rbio, "server");
          char msg[512];
          char ssl_err[256];
          ERR_error_string_n(ERR_get_error(), ssl_err, sizeof(ssl_err));
          snprintf(msg, sizeof(msg), "Server handshake error: %d - %s", err,
                   ssl_err);
          log_event("server", "error", msg);

          // Check for certificate verification error (mTLS client cert
          // validation)
          long verify_err = SSL_get_verify_result(s_ssl);
          if (verify_err != X509_V_OK) {
            const char *explanation = get_cert_verify_explanation(verify_err);
            if (explanation) {
              log_event("server", "cert_verify_error", explanation);
            } else {
              char verify_msg[256];
              snprintf(verify_msg, sizeof(verify_msg),
                       "Client certificate verification failed: %s",
                       X509_verify_cert_error_string(verify_err));
              log_event("server", "cert_verify_error", verify_msg);
            }
          }

          emit_byte_metrics();
          close_log("failed", "Server handshake failed");
          goto cleanup;
        }
      }
    }

    if (SSL_is_init_finished(c_ssl) && SSL_is_init_finished(s_ssl)) {
      handshake_done = 1;
      // Flush any trailing client handshake flight bytes, then flush the
      // post-handshake NewSessionTicket records emitted by s_ssl separately so
      // ticket bytes never pollute Handshake or Application Data totals.
      wire_handshake_bytes +=
          (size_t)pump_flash_drive(c_wbio, s_rbio, "client");
      wire_ticket_bytes +=
          (size_t)pump_flash_drive(s_wbio, c_rbio, "server");
      char msg[128];
      snprintf(msg, sizeof(msg), "Negotiated: %s", SSL_get_cipher_name(c_ssl));
      log_event("connection", "established", msg);

      // Log HRR status and round-trip count
      if (hrr_detected) {
        log_event("connection", "hello_retry_summary",
                  "HelloRetryRequest occurred: handshake used 2-RTT (group "
                  "mismatch between initial ClientHello and server preference)");
        log_event("connection", "round_trips", "2");
      } else {
        log_event("connection", "round_trips", "1");
      }

      // Log the negotiated key exchange group (X25519, P-256, ML-KEM, Hybrid,
      // etc.)
      int group_nid = SSL_get_negotiated_group(c_ssl);

      char group_debug[128];
      snprintf(group_debug, sizeof(group_debug), "Debug: Group NID=%d",
               group_nid);
      log_event("connection", "debug", group_debug);

      if (group_nid > 0) {
        // Use SSL_group_to_name (OpenSSL 3.x API) - works for PQC/Hybrid groups
        const char *group_name = SSL_group_to_name(c_ssl, group_nid);
        char group_msg[128];
        if (group_name && strlen(group_name) > 0) {
          snprintf(group_msg, sizeof(group_msg), "Key Exchange: %s",
                   group_name);
        } else {
          // Final fallback: raw NID (should rarely happen with
          // SSL_group_to_name)
          snprintf(group_msg, sizeof(group_msg), "Key Exchange: NID-%d",
                   group_nid);
        }
        log_event("connection", "key_exchange", group_msg);
      } else {
        log_event("connection", "debug", "Debug: No negotiated group (NID<=0)");
      }

      // Log the negotiated TLS 1.3 signature scheme as a human-readable name.
      // SSL_get_peer_signature_nid() returns the HASH NID (e.g. NID_sha256=672),
      // not the scheme.  We combine the hash NID with the key type NID and the
      // peer cert pubkey type to reconstruct the full scheme name.
      int hash_nid = 0, type_nid = 0;
      SSL_get_peer_signature_nid(c_ssl, &hash_nid);
      SSL_get_peer_signature_type_nid(c_ssl, &type_nid);

      // Fallback: server's own sig nids
      if (hash_nid == 0) SSL_get_signature_nid(s_ssl, &hash_nid);
      if (type_nid == 0) SSL_get_signature_type_nid(s_ssl, &type_nid);

      // Resolve peer public key type from the server cert (most reliable for PQC)
      X509 *srv_cert = SSL_get_certificate(s_ssl); // non-owning
      EVP_PKEY *srv_pkey = srv_cert ? X509_get0_pubkey(srv_cert) : NULL;
      const char *pkey_type = srv_pkey ? EVP_PKEY_get0_type_name(srv_pkey) : NULL;

      // Map hash NID → lowercase suffix
      const char *hash_sfx = NULL;
      if      (hash_nid == NID_sha224) hash_sfx = "sha224";
      else if (hash_nid == NID_sha256) hash_sfx = "sha256";
      else if (hash_nid == NID_sha384) hash_sfx = "sha384";
      else if (hash_nid == NID_sha512) hash_sfx = "sha512";

      char scheme[128] = "";

      // ML-DSA — pkey type name IS the algorithm, no hash suffix
      if (pkey_type && (strstr(pkey_type, "ML-DSA") || strstr(pkey_type, "MLDSA"))) {
        if      (strstr(pkey_type, "44")) snprintf(scheme, sizeof(scheme), "mldsa44");
        else if (strstr(pkey_type, "65")) snprintf(scheme, sizeof(scheme), "mldsa65");
        else if (strstr(pkey_type, "87")) snprintf(scheme, sizeof(scheme), "mldsa87");
        else snprintf(scheme, sizeof(scheme), "%s", pkey_type);
      }
      // SLH-DSA — similarly no separate hash suffix in the scheme name
      else if (pkey_type && strstr(pkey_type, "SLH-DSA")) {
        snprintf(scheme, sizeof(scheme), "%s", pkey_type);
      }
      // EdDSA — no hash suffix
      else if (type_nid == EVP_PKEY_ED25519 ||
               (pkey_type && strcmp(pkey_type, "ED25519") == 0)) {
        snprintf(scheme, sizeof(scheme), "ed25519");
      }
      else if (type_nid == EVP_PKEY_ED448 ||
               (pkey_type && strcmp(pkey_type, "ED448") == 0)) {
        snprintf(scheme, sizeof(scheme), "ed448");
      }
      // TLS 1.3 always signs RSA with PSS; the rsae/pss split reflects the
      // CERTIFICATE key type: plain RSA key → rsa_pss_rsae_*,
      // RSA-PSS-restricted key → rsa_pss_pss_*.
      else if (pkey_type && strcmp(pkey_type, "RSA-PSS") == 0) {
        if (hash_sfx)
          snprintf(scheme, sizeof(scheme), "rsa_pss_pss_%s", hash_sfx);
        else
          snprintf(scheme, sizeof(scheme), "rsa_pss_pss_nid%d", hash_nid);
      }
      else if (type_nid == EVP_PKEY_RSA_PSS ||
               (pkey_type && strcmp(pkey_type, "RSA") == 0)) {
        if (hash_sfx)
          snprintf(scheme, sizeof(scheme), "rsa_pss_rsae_%s", hash_sfx);
        else
          snprintf(scheme, sizeof(scheme), "rsa_pss_rsae_nid%d", hash_nid);
      }
      // ECDSA — derive curve from key bits
      else if (type_nid == EVP_PKEY_EC ||
               (pkey_type && strcmp(pkey_type, "EC") == 0)) {
        const char *curve = "secp256r1"; // default
        if (srv_pkey) {
          int bits = EVP_PKEY_get_bits(srv_pkey);
          if (bits == 384) curve = "secp384r1";
          else if (bits == 521) curve = "secp521r1";
        }
        if (hash_sfx)
          snprintf(scheme, sizeof(scheme), "ecdsa_%s_%s", curve, hash_sfx);
        else
          snprintf(scheme, sizeof(scheme), "ecdsa_%s_nid%d", curve, hash_nid);
      }
      // Unknown — show type + hash NIDs
      else {
        snprintf(scheme, sizeof(scheme), "type%d_hash%d", type_nid, hash_nid);
      }

      char sig_msg[160];
      snprintf(sig_msg, sizeof(sig_msg), "Peer Signature Algorithm: %s", scheme);
      log_event("connection", "signature_algorithm", sig_msg);
    }
  }

  if (!handshake_done) {
    log_event("connection", "error", "Handshake not completed after max steps");
    emit_byte_metrics();
    close_log("failed", "Handshake timeout");
    goto cleanup;
  }

  // 6. Post-Handshake Script Processing
  if (script_path && access(script_path, F_OK) == 0) {
    FILE *f = fopen(script_path, "r");
    if (f) {
      char line[1024];
      while (fgets(line, sizeof(line), f)) {
        // Strip newline
        line[strcspn(line, "\n")] = 0;
        if (strlen(line) == 0)
          continue;

        if (strncmp(line, "CLIENT_SEND:", 12) == 0) {
          const char *msg = line + 12;
          const char *trimmed = (*msg == ' ') ? msg + 1 : msg;
          current_side = "client";
          // Log the message being sent (before encryption)
          char send_msg[4200];
          snprintf(send_msg, sizeof(send_msg), "Sending: %s", msg);
          log_event("client", "message_sent", send_msg);
          SSL_write(c_ssl, msg, strlen(msg));
          app_plaintext_bytes += strlen(trimmed);

          // Move data from Client Write BIO to Server Read BIO
          wire_app_bytes +=
              (size_t)pump_flash_drive(c_wbio, s_rbio, "client");

          // Server needs to read it
          process_reads(s_ssl, "server");
        } else if (strncmp(line, "SERVER_SEND:", 12) == 0) {
          const char *msg = line + 12;
          const char *trimmed = (*msg == ' ') ? msg + 1 : msg;
          current_side = "server";
          // Log the message being sent (before encryption)
          char send_msg[4200];
          snprintf(send_msg, sizeof(send_msg), "Sending: %s", msg);
          log_event("server", "message_sent", send_msg);
          SSL_write(s_ssl, msg, strlen(msg));
          app_plaintext_bytes += strlen(trimmed);

          // Move data from Server Write BIO to Client Read BIO
          wire_app_bytes +=
              (size_t)pump_flash_drive(s_wbio, c_rbio, "server");

          // Client needs to read it
          process_reads(c_ssl, "client");
        } else if (strcmp(line, "CLIENT_DISCONNECT") == 0) {
          log_event("client", "action", "Sending close_notify");
          SSL_shutdown(c_ssl);                    // Send close_notify
          int r = process_reads(s_ssl, "server"); // Server receives it
          // Server should technically respond with close_notify
          if (r == -1)
            SSL_shutdown(s_ssl);
        } else if (strcmp(line, "SERVER_DISCONNECT") == 0) {
          log_event("server", "action", "Sending close_notify");
          SSL_shutdown(s_ssl);
          int r = process_reads(c_ssl, "client");
          if (r == -1)
            SSL_shutdown(c_ssl);
        }
      }
      fclose(f);
    }
  }

  emit_byte_metrics();
  close_log("success", NULL);

cleanup:
  if (c_ssl)
    SSL_free(c_ssl);
  if (s_ssl)
    SSL_free(s_ssl);
  if (c_ctx)
    SSL_CTX_free(c_ctx);
  if (s_ctx)
    SSL_CTX_free(s_ctx);

  return log_buffer;
}

// Previously this file defined dummy cmp_main / cmp_options stubs because
// apps/openssl-bin-cmp.o was excluded from the link to avoid pulling in the
// mock-server test fixtures. The PKI Enrollment Protocols workshop now uses
// the real `openssl cmp` subcommand (with -use_mock_srv), so the real
// cmp_main from apps/openssl-bin-cmp.o is linked and these stubs are gone.
