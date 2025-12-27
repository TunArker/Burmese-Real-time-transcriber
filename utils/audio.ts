
// This file contains audio utility functions as specified in the Gemini API documentation for the Live API.

/**
 * Encodes raw audio bytes into a Base64 string.
 * @param bytes The Uint8Array of audio data.
 * @returns A Base64 encoded string.
 */
export function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Creates a Blob-like object for the Gemini API from raw audio data.
 * @param data The Float32Array of raw audio data.
 * @returns An object with the Base64 encoded data and the correct MIME type.
 */
export function createBlob(data: Float32Array): { data: string; mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    // Convert float to 16-bit PCM
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}
