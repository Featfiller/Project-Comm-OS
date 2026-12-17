import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateAesGcmKey, encryptWithAesGcm, decryptWithAesGcm, computeSha256,
  base64ToBuffer, bufferToBase64, runCryptoDiagnosticsSuite
} from '../src/services/cryptoService.ts';

test('diagnostic keys remain non-exportable and AES-GCM uses fresh 96-bit IVs', async () => {
  const key = await generateAesGcmKey();
  assert.equal(key.extractable, false);
  await assert.rejects(crypto.subtle.exportKey('raw', key));
  const text = 'Community OS • Nairobi';
  const payload = await encryptWithAesGcm(text, key);
  const second = await encryptWithAesGcm(text, key);
  assert.equal(base64ToBuffer(payload.iv).length, 12);
  assert.notEqual(payload.iv, second.iv);
  assert.notEqual(payload.ciphertext, second.ciphertext);
  assert.equal(payload.tagLength, 128);
  assert.equal((await decryptWithAesGcm(payload, key)).text, text);
  assert.ok(!('sha256Plaintext' in payload));
});

test('AES-GCM rejects corruption, wrong keys and unsupported parameters', async () => {
  const key = await generateAesGcmKey();
  const payload = await encryptWithAesGcm('test', key);
  const bytes = base64ToBuffer(payload.ciphertext);
  bytes[0] ^= 1;
  for (const change of [{ciphertext:bufferToBase64(bytes)}, {iv:'AA=='}, {tagLength:32}, {algo:'AES-CBC'}]) {
    await assert.rejects(decryptWithAesGcm({...payload,...change},key));
  }
  await assert.rejects(decryptWithAesGcm(payload, await generateAesGcmKey()));
});

test('SHA-256 known vector and local diagnostic round-trip', async () => {
  assert.equal(await computeSha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  const report = await runCryptoDiagnosticsSuite();
  assert.ok(report.memoryScrubPass && report.decryptionMatch);
});
