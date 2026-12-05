// OpenPGP.js v4 modified the native ReadableStream in Firefox ESR 91.
// v6 expects native Web Streams or a polyfill provided by the caller.
import {
  encrypt as openpgpEncrypt,
  decrypt as openpgpDecrypt,
  createMessage as openpgpCreateMessage,
  readMessage as openpgpReadMessage,
  enums,
  SymEncryptedIntegrityProtectedDataPacket,
} from "openpgp/lightweight";

const AEAD_CHUNK_SIZE_BYTE = 12; // 256 KiB
const sessionKeyEncryption = {algorithm: 'aes256', aeadAlgorithm: 'gcm'} as const;
const sessionKeyEncryptionConfig = {
  aeadChunkSizeByte: AEAD_CHUNK_SIZE_BYTE,
  preferredCompressionAlgorithm: enums.compression.uncompressed,
};
const sessionKeyDecryptionConfig = {maxDecompressedMessageSize: 0, ignoreUnsupportedPackets: false};

export async function encrypt(data: Uint8Array, key: Uint8Array): Promise<Uint8Array> {
  return openpgpEncrypt({
    message: await openpgpCreateMessage({binary: data}),
    sessionKey: {data: key, ...sessionKeyEncryption},
    format: 'binary',
    config: sessionKeyEncryptionConfig,
  });
}

export async function encryptStream(stream: ReadableStream<Uint8Array>, key: Uint8Array): Promise<ReadableStream<Uint8Array>> {
  const encrypted = await openpgpEncrypt({
    message: await openpgpCreateMessage({binary: stream}),
    sessionKey: {data: key, ...sessionKeyEncryption},
    format: 'binary',
    config: sessionKeyEncryptionConfig,
  });
  if (!(encrypted instanceof ReadableStream)) {
    throw new Error('Expected an encrypted stream');
  }
  return encrypted;
}

export async function encryptStreamWithPassword(stream: ReadableStream<Uint8Array>, password: string): Promise<ReadableStream<Uint8Array>> {
  const encrypted = await openpgpEncrypt({
    message: await openpgpCreateMessage({binary: stream}),
    passwords: [password],
    format: 'binary',
    config: {aeadProtect: false}, // Keep the format compatible with gpg --symmetric.
  });
  if (!(encrypted instanceof ReadableStream)) {
    throw new Error('Expected an encrypted stream');
  }
  return encrypted;
}

export async function decrypt(encrypted: Uint8Array, key: Uint8Array): Promise<Uint8Array> {
  const message = await openpgpReadMessage({binaryMessage: encrypted, config: sessionKeyDecryptionConfig});
  checkSessionPacket(message.packets[0]);
  const {data} = await openpgpDecrypt({
    message,
    sessionKeys: [{data: key, algorithm: sessionKeyEncryption.algorithm}],
    format: 'binary',
    config: sessionKeyDecryptionConfig,
  });
  return data;
}

export async function decryptStream(encrypted: ReadableStream<Uint8Array>, key: Uint8Array): Promise<ReadableStream<Uint8Array>> {
  const message = await openpgpReadMessage({binaryMessage: encrypted, config: sessionKeyDecryptionConfig});
  checkSessionPacket(message.packets[0]);
  const {data} = await openpgpDecrypt({
    message,
    sessionKeys: [{data: key, algorithm: sessionKeyEncryption.algorithm}],
    format: 'binary',
    config: sessionKeyDecryptionConfig,
  });
  if (!(data instanceof ReadableStream)) {
    throw new Error('Expected a decrypted stream');
  }
  return data;
}

export async function decryptStreamWithPassword(encrypted: ReadableStream<Uint8Array>, password: string): Promise<ReadableStream<Uint8Array>> {
  // gpg-compatible CFB/MDC authenticates at EOF. Preserve the password streaming behavior.
  const config = {allowUnauthenticatedMessages: false, allowUnauthenticatedStream: true};
  const {data} = await openpgpDecrypt({
    message: await openpgpReadMessage({binaryMessage: encrypted, config}),
    passwords: [password],
    format: 'binary',
    config,
  });
  if (!(data instanceof ReadableStream)) {
    throw new Error('Expected a decrypted stream');
  }
  return data;
}

function checkSessionPacket(packet: unknown): void {
  // Check the chunk size before OpenPGP.js uses it to allocate a buffer.
  if (!(packet instanceof SymEncryptedIntegrityProtectedDataPacket)
      || !('version' in packet) || packet.version !== 2
      || !('cipherAlgorithm' in packet) || packet.cipherAlgorithm !== enums.symmetric.aes256
      || !('aeadAlgorithm' in packet) || packet.aeadAlgorithm !== enums.aead.gcm
      || !('chunkSizeByte' in packet) || packet.chunkSizeByte !== AEAD_CHUNK_SIZE_BYTE) {
    throw new Error('Unexpected v5 encryption profile');
  }
}
