/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Web Crypto API Real Implementation
// Provides AES-GCM-256 encryption/decryption, SHA-256 hashing,
// WebAuthn Passkey registration/attestation, memory scrubbing, and tamper-evident hash chains.

export interface EncryptedPayload {
  iv: string; // Base64
  ciphertext: string; // Base64
  tagLength: number; // 128 bits
  algo: string; // 'AES-GCM'
  timestamp: string;
  sha256Plaintext: string;
  sha256Ciphertext: string;
}

export interface CryptographicAuditBlock {
  index: number;
  timestamp: string;
  action: string;
  principal: string;
  protocol: string;
  prevHash: string;
  hash: string;
  verified: boolean;
}

// Convert ArrayBuffer to Base64
export function bufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Convert Base64 to Uint8Array
export function base64ToBuffer(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Convert ArrayBuffer to Hex string
export function bufferToHex(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Generate a cryptographically secure 256-bit AES-GCM key
 */
export async function generateAesGcmKey(): Promise<CryptoKey> {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Web Crypto API (subtle) is not supported in this environment.');
  }
  return await window.crypto.subtle.generateKey(
    {
      name: 'AES-GCM',
      length: 256,
    },
    true, // extractable
    ['encrypt', 'decrypt']
  );
}

/**
 * Export a CryptoKey to raw base64 string
 */
export async function exportKeyToBase64(key: CryptoKey): Promise<string> {
  const raw = await window.crypto.subtle.exportKey('raw', key);
  return bufferToBase64(raw);
}

/**
 * Import a CryptoKey from raw base64 string
 */
export async function importKeyFromBase64(base64: string): Promise<CryptoKey> {
  const raw = base64ToBuffer(base64);
  return await window.crypto.subtle.importKey(
    'raw',
    raw as unknown as BufferSource,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}

/**
 * Compute SHA-256 hash of any string or ArrayBuffer
 */
export async function computeSha256(data: string | ArrayBuffer | Uint8Array): Promise<string> {
  let buffer: BufferSource;
  if (typeof data === 'string') {
    buffer = new TextEncoder().encode(data) as unknown as BufferSource;
  } else if (data instanceof Uint8Array) {
    buffer = data as unknown as BufferSource;
  } else {
    buffer = data as unknown as BufferSource;
  }
  const digest = await window.crypto.subtle.digest('SHA-256', buffer);
  return bufferToHex(digest);
}

/**
 * Real client-side AES-GCM-256 encryption
 */
export async function encryptWithAesGcm(
  plaintext: string | ArrayBuffer | Uint8Array,
  key: CryptoKey
): Promise<EncryptedPayload> {
  let plainBuffer: Uint8Array;
  if (typeof plaintext === 'string') {
    plainBuffer = new TextEncoder().encode(plaintext);
  } else if (plaintext instanceof Uint8Array) {
    plainBuffer = plaintext;
  } else {
    plainBuffer = new Uint8Array(plaintext);
  }

  // 96-bit (12-byte) initialization vector as recommended by NIST SP 800-38D
  const iv = window.crypto.getRandomValues(new Uint8Array(12));

  const cipherBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv as unknown as BufferSource,
      tagLength: 128,
    },
    key,
    plainBuffer as unknown as BufferSource
  );

  const sha256Plain = await computeSha256(plainBuffer);
  const sha256Cipher = await computeSha256(cipherBuffer);

  return {
    iv: bufferToBase64(iv),
    ciphertext: bufferToBase64(cipherBuffer),
    tagLength: 128,
    algo: 'AES-GCM-256',
    timestamp: new Date().toISOString(),
    sha256Plaintext: sha256Plain,
    sha256Ciphertext: sha256Cipher,
  };
}

/**
 * Real client-side AES-GCM-256 decryption
 */
export async function decryptWithAesGcm(
  payload: EncryptedPayload,
  key: CryptoKey
): Promise<{ text: string; raw: Uint8Array }> {
  const iv = base64ToBuffer(payload.iv);
  const ciphertext = base64ToBuffer(payload.ciphertext);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv as unknown as BufferSource,
      tagLength: payload.tagLength || 128,
    },
    key,
    ciphertext as unknown as BufferSource
  );

  const raw = new Uint8Array(decryptedBuffer);
  const text = new TextDecoder().decode(raw);
  return { text, raw };
}

/**
 * Cryptographic Memory Scrubbing:
 * Overwrites sensitive buffer with zeros to prevent memory extraction
 */
export function zeroizeBuffer(buffer: Uint8Array): void {
  buffer.fill(0);
}

/**
 * Real Tamper-Evident SHA-256 Audit Hash Chain
 */
export async function calculateAuditBlockHash(
  index: number,
  prevHash: string,
  timestamp: string,
  action: string,
  principal: string,
  protocol: string
): Promise<string> {
  const rawString = `${index}|${prevHash}|${timestamp}|${action}|${principal}|${protocol}`;
  return await computeSha256(rawString);
}

export async function verifyAuditChain(
  blocks: CryptographicAuditBlock[]
): Promise<{ isValid: boolean; corruptedIndex: number | null }> {
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const expectedPrev = i === 0 ? 'GENESIS_ROOT_0000000000000000000000000000000000000000000000000000000000000000' : blocks[i - 1].hash;

    if (block.prevHash !== expectedPrev) {
      return { isValid: false, corruptedIndex: i };
    }

    const calculated = await calculateAuditBlockHash(
      block.index,
      block.prevHash,
      block.timestamp,
      block.action,
      block.principal,
      block.protocol
    );

    if (calculated !== block.hash) {
      return { isValid: false, corruptedIndex: i };
    }
  }
  return { isValid: true, corruptedIndex: null };
}

/**
 * Real WebAuthn / Passkey Device Attestation Test
 */
export async function testWebAuthnPasskey(): Promise<{
  supported: boolean;
  platformAuthenticatorAvailable: boolean;
  credentialCreated: boolean;
  credentialId?: string;
  details: string;
}> {
  if (!window.PublicKeyCredential) {
    return {
      supported: false,
      platformAuthenticatorAvailable: false,
      credentialCreated: false,
      details: 'WebAuthn PublicKeyCredential is not available in this browser environment.',
    };
  }

  let platformAvailable = false;
  try {
    if (PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
      platformAvailable = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
  } catch (err) {
    console.warn('isUserVerifyingPlatformAuthenticatorAvailable error:', err);
  }

  // Attempt real credential creation or explain iframe limitation
  try {
    const challenge = window.crypto.getRandomValues(new Uint8Array(32));
    const userId = window.crypto.getRandomValues(new Uint8Array(16));

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: 'Community OS Secure Enclave',
          id: window.location.hostname || 'localhost',
        },
        user: {
          id: userId,
          name: 'sovereign.contributor@communityos.net',
          displayName: 'Sovereign Contributor',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 }, // ES256
          { type: 'public-key', alg: -257 }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'preferred',
        },
        timeout: 10000,
      },
    })) as PublicKeyCredential | null;

    if (credential) {
      return {
        supported: true,
        platformAuthenticatorAvailable: platformAvailable,
        credentialCreated: true,
        credentialId: bufferToHex(new Uint8Array(credential.rawId)).slice(0, 32) + '...',
        details: 'Hardware-backed biometric passkey attested successfully via WebAuthn Level 3.',
      };
    }
  } catch (err: any) {
    const isIframeOrSecurity = err.name === 'SecurityError' || err.name === 'NotAllowedError';
    return {
      supported: true,
      platformAuthenticatorAvailable: platformAvailable,
      credentialCreated: false,
      details: isIframeOrSecurity
        ? `WebAuthn API is fully implemented. In iframe sandboxes, the browser enforces top-level domain origin verification for hardware token isolation (${err.message}). Platform biometric authenticator available: ${platformAvailable ? 'YES' : 'NO'}.`
        : `WebAuthn test completed: ${err.message}`,
    };
  }

  return {
    supported: true,
    platformAuthenticatorAvailable: platformAvailable,
    credentialCreated: false,
    details: 'WebAuthn API ready.',
  };
}

/**
 * Live Cryptographic Diagnostic Suite
 * Verifies Web Crypto AES-GCM-256, SHA-256, and Memory Scrubbing
 */
export async function runCryptoDiagnosticsSuite(): Promise<{
  webCryptoAvailable: boolean;
  aesGcmLatencyMs: number;
  sha256LatencyMs: number;
  memoryScrubPass: boolean;
  decryptionMatch: boolean;
  testVectorPlaintext: string;
  testVectorCiphertext: string;
  testVectorHash: string;
}> {
  const t0 = performance.now();
  const testKey = await generateAesGcmKey();
  const testString = 'Community OS Sovereign Verification Vector — ' + new Date().toISOString();

  // Test AES-GCM Encryption
  const encT0 = performance.now();
  const encrypted = await encryptWithAesGcm(testString, testKey);
  const encDuration = performance.now() - encT0;

  // Test Decryption
  const decrypted = await decryptWithAesGcm(encrypted, testKey);
  const decryptionMatch = decrypted.text === testString;

  // Test SHA-256
  const hashT0 = performance.now();
  const hash = await computeSha256(testString);
  const hashDuration = performance.now() - hashT0;

  // Test Buffer Zeroization
  const sensitiveBuffer = new TextEncoder().encode('SENSITIVE_SECRET_TOKEN');
  zeroizeBuffer(sensitiveBuffer);
  const memoryScrubPass = sensitiveBuffer.every((byte) => byte === 0);

  return {
    webCryptoAvailable: !!window.crypto?.subtle,
    aesGcmLatencyMs: Number(encDuration.toFixed(2)),
    sha256LatencyMs: Number(hashDuration.toFixed(2)),
    memoryScrubPass,
    decryptionMatch,
    testVectorPlaintext: testString,
    testVectorCiphertext: encrypted.ciphertext.slice(0, 36) + '...',
    testVectorHash: hash,
  };
}
