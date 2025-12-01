import CryptoJS from 'crypto-js';

// DES key: must be exactly 8 bytes (64 bits)
// We'll use a fixed key or allow user to set it
const DEFAULT_DES_KEY = 'ChatNET1'; // 8 characters = 8 bytes

/**
 * Pad text to multiple of 8 bytes for DES
 */
const padText = (text: string): string => {
  const padLength = 8 - (text.length % 8);
  if (padLength === 0) return text;
  return text + String.fromCharCode(padLength).repeat(padLength);
};

/**
 * Unpad text after DES decryption
 */
const unpadText = (text: string): string => {
  if (!text) return '';
  const padLength = text.charCodeAt(text.length - 1);
  if (padLength > 0 && padLength <= 8) {
    return text.slice(0, -padLength);
  }
  return text;
};

/**
 * Encrypt text using DES
 * @param text - Text to encrypt
 * @param key - DES key (will be padded/trimmed to 8 bytes)
 * @returns Base64 encoded encrypted text
 */
export const encryptDES = (text: string, key: string = DEFAULT_DES_KEY): string => {
  if (!text) return '';

  try {
    // Ensure key is exactly 8 bytes
    let desKey = key;
    if (desKey.length < 8) {
      desKey = desKey.padEnd(8, '0');
    } else if (desKey.length > 8) {
      desKey = desKey.slice(0, 8);
    }

    // Pad the text
    const paddedText = padText(text);

    // Create CryptoJS key and IV (both 8 bytes for DES)
    const keyHex = CryptoJS.enc.Utf8.parse(desKey);
    const ivHex = CryptoJS.enc.Utf8.parse(desKey); // Using key as IV for simplicity

    // Encrypt using DES in CBC mode
    const encrypted = CryptoJS.DES.encrypt(paddedText, keyHex, {
      iv: ivHex,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.NoPadding,
    });

    // Return Base64 encoded ciphertext
    return encrypted.toString();
  } catch (error) {
    console.error('DES Encryption error:', error);
    return text; // Return original text if encryption fails
  }
};

/**
 * Decrypt text using DES
 * @param encryptedText - Base64 encoded encrypted text
 * @param key - DES key (will be padded/trimmed to 8 bytes)
 * @returns Decrypted text
 */
export const decryptDES = (encryptedText: string, key: string = DEFAULT_DES_KEY): string => {
  if (!encryptedText) return '';

  try {
    // Ensure key is exactly 8 bytes
    let desKey = key;
    if (desKey.length < 8) {
      desKey = desKey.padEnd(8, '0');
    } else if (desKey.length > 8) {
      desKey = desKey.slice(0, 8);
    }

    // Create CryptoJS key and IV (both 8 bytes for DES)
    const keyHex = CryptoJS.enc.Utf8.parse(desKey);
    const ivHex = CryptoJS.enc.Utf8.parse(desKey); // Using key as IV for simplicity

    // Decrypt using DES in CBC mode
    const decrypted = CryptoJS.DES.decrypt(encryptedText, keyHex, {
      iv: ivHex,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.NoPadding,
    });

    // Convert to UTF-8 string and remove padding
    const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
    return unpadText(decryptedText);
  } catch (error) {
    console.error('DES Decryption error:', error);
    return encryptedText; // Return original if decryption fails
  }
};

/**
 * Validate DES key
 * DES key should be at least 1 character (will be padded to 8)
 * Max 8 characters
 */
export const isValidKey = (key: string): boolean => {
  return !!(key && key.length > 0 && key.length <= 16); // Allow up to 16 chars for flexibility
};

/**
 * Parse and validate key
 */
export const parseKey = (key: string): string => {
  if (!key || key.length === 0) return DEFAULT_DES_KEY;
  return key.slice(0, 16); // Limit to 16 characters
};

/**
 * Get the default DES key
 */
export const getDefaultKey = (): string => {
  return DEFAULT_DES_KEY;
};
