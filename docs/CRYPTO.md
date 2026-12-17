# Cryptographic scope

The governance prototype stores readable resources in SQLite. Restrict file and backup access and use encrypted storage on the host. HTTP on loopback is a local development convenience. Remote operation requires HTTPS and secure cookies. The application provides no end-to-end encryption.

The retained browser experiments use Web Crypto. Each diagnostic run creates a fresh, non-extractable AES-256-GCM key in memory. Each encryption samples a random 96-bit IV and uses a 128-bit authentication tag. Random IVs have a small collision probability. These experiments are for short-lived, low-volume tests with synthetic inputs. Only authenticated decryption validates ciphertext. The timestamp and ciphertext digest are informational, unauthenticated metadata.

No keys are exported, logged, backed up, or shared with other members. Rotation creates a fresh independent key and discards the old reference. Leaving the component or rotating loses access to earlier results, including downloads. There is no recovery. Do not rely on this for file storage. A persistent encryption feature would require reviewed key management, distribution, versioning, revocation and restore procedures before use.

Filling a typed array with zeros clears only that view. Strings, other copies and runtime internals can survive. Scripts running in the same origin may use an in-memory key even when they cannot export it. Browser credential creation alone does not validate a passkey on the server. The original sample events have no standing in the server audit history.

Run `node --test tests/crypto.test.ts` with Node 24 to exercise the primitives using Node Web Crypto. Browser authenticator behaviour is outside these tests.
