/**
 * Privacy Guardian 2.5 - AES Encryption Module
 * HIPAA-compliant local data encryption using Web Crypto API
 */

class EncryptionManager {
  constructor() {
    this.algorithm = 'AES-GCM';
    this.keyLength = 256;
    this.ivLength = 12; // 96 bits for GCM
    this.tagLength = 128; // 128 bits for GCM
    this.sessionKey = null;
  }

  /**
   * Initialize encryption with a new session key
   */
  async initialize() {
    try {
      this.sessionKey = await this.generateSessionKey();
      console.log('[PG 2.5 Encryption] Session key generated');
      return true;
    } catch (error) {
      console.error('[PG 2.5 Encryption] Failed to initialize:', error);
      return false;
    }
  }

  /**
   * Generate a new AES-256 key for the session
   */
  async generateSessionKey() {
    return await crypto.subtle.generateKey(
      {
        name: this.algorithm,
        length: this.keyLength
      },
      false, // Not extractable for security
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Encrypt sensitive data
   * @param {string} plaintext - Data to encrypt
   * @returns {Promise<string>} - Base64 encoded encrypted data
   */
  async encrypt(plaintext) {
    if (!this.sessionKey) {
      throw new Error('Encryption not initialized');
    }

    if (!plaintext || typeof plaintext !== 'string') {
      throw new Error('Invalid plaintext data');
    }

    try {
      // Generate random IV
      const iv = crypto.getRandomValues(new Uint8Array(this.ivLength));
      
      // Convert plaintext to bytes
      const encoder = new TextEncoder();
      const data = encoder.encode(plaintext);
      
      // Encrypt the data
      const encrypted = await crypto.subtle.encrypt(
        {
          name: this.algorithm,
          iv: iv,
          tagLength: this.tagLength
        },
        this.sessionKey,
        data
      );
      
      // Combine IV and encrypted data
      const combined = new Uint8Array(iv.length + encrypted.byteLength);
      combined.set(iv);
      combined.set(new Uint8Array(encrypted), iv.length);
      
      // Return as base64
      return this.arrayBufferToBase64(combined);
      
    } catch (error) {
      console.error('[PG 2.5 Encryption] Encryption failed:', error);
      throw new Error('Encryption failed');
    }
  }

  /**
   * Decrypt sensitive data
   * @param {string} encryptedData - Base64 encoded encrypted data
   * @returns {Promise<string>} - Decrypted plaintext
   */
  async decrypt(encryptedData) {
    if (!this.sessionKey) {
      throw new Error('Encryption not initialized');
    }

    if (!encryptedData || typeof encryptedData !== 'string') {
      throw new Error('Invalid encrypted data');
    }

    try {
      // Convert from base64
      const combined = this.base64ToArrayBuffer(encryptedData);
      
      // Extract IV and encrypted data
      const iv = combined.slice(0, this.ivLength);
      const encrypted = combined.slice(this.ivLength);
      
      // Decrypt the data
      const decrypted = await crypto.subtle.decrypt(
        {
          name: this.algorithm,
          iv: iv,
          tagLength: this.tagLength
        },
        this.sessionKey,
        encrypted
      );
      
      // Convert back to string
      const decoder = new TextDecoder();
      return decoder.decode(decrypted);
      
    } catch (error) {
      console.error('[PG 2.5 Encryption] Decryption failed:', error);
      throw new Error('Decryption failed');
    }
  }

  /**
   * Securely store encrypted data in Chrome storage
   * @param {string} key - Storage key
   * @param {any} data - Data to encrypt and store
   */
  async secureStore(key, data) {
    try {
      const serialized = JSON.stringify(data);
      const encrypted = await this.encrypt(serialized);
      
      await chrome.storage.local.set({
        [`encrypted_${key}`]: encrypted,
        [`encrypted_${key}_timestamp`]: Date.now()
      });
      
      console.log(`[PG 2.5 Encryption] Securely stored: ${key}`);
      
    } catch (error) {
      console.error('[PG 2.5 Encryption] Secure store failed:', error);
      throw error;
    }
  }

  /**
   * Retrieve and decrypt data from Chrome storage
   * @param {string} key - Storage key
   * @returns {Promise<any>} - Decrypted data
   */
  async secureRetrieve(key) {
    try {
      const result = await chrome.storage.local.get([
        `encrypted_${key}`,
        `encrypted_${key}_timestamp`
      ]);
      
      const encrypted = result[`encrypted_${key}`];
      const timestamp = result[`encrypted_${key}_timestamp`];
      
      if (!encrypted) {
        return null;
      }
      
      // Check if data is too old (session-limited)
      const maxAge = 24 * 60 * 60 * 1000; // 24 hours
      if (timestamp && (Date.now() - timestamp > maxAge)) {
        await this.secureDelete(key);
        return null;
      }
      
      const decrypted = await this.decrypt(encrypted);
      return JSON.parse(decrypted);
      
    } catch (error) {
      console.error('[PG 2.5 Encryption] Secure retrieve failed:', error);
      return null;
    }
  }

  /**
   * Securely delete encrypted data
   * @param {string} key - Storage key
   */
  async secureDelete(key) {
    try {
      await chrome.storage.local.remove([
        `encrypted_${key}`,
        `encrypted_${key}_timestamp`
      ]);
      
      console.log(`[PG 2.5 Encryption] Securely deleted: ${key}`);
      
    } catch (error) {
      console.error('[PG 2.5 Encryption] Secure delete failed:', error);
    }
  }

  /**
   * Clear all session data (called on extension shutdown)
   */
  async clearSession() {
    try {
      // Get all storage keys
      const allData = await chrome.storage.local.get();
      const encryptedKeys = Object.keys(allData).filter(key => 
        key.startsWith('encrypted_')
      );
      
      if (encryptedKeys.length > 0) {
        await chrome.storage.local.remove(encryptedKeys);
        console.log('[PG 2.5 Encryption] Session data cleared');
      }
      
      // Clear session key
      this.sessionKey = null;
      
    } catch (error) {
      console.error('[PG 2.5 Encryption] Session clear failed:', error);
    }
  }

  /**
   * Generate secure hash for data integrity
   * @param {string} data - Data to hash
   * @returns {Promise<string>} - SHA-256 hash
   */
  async generateHash(data) {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    return this.arrayBufferToBase64(hashBuffer);
  }

  /**
   * Utility: Convert ArrayBuffer to Base64
   */
  arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Utility: Convert Base64 to ArrayBuffer
   */
  base64ToArrayBuffer(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  /**
   * Get encryption status for compliance reporting
   */
  getStatus() {
    return {
      initialized: !!this.sessionKey,
      algorithm: this.algorithm,
      keyLength: this.keyLength,
      compliance: 'HIPAA/GDPR Compatible'
    };
  }
}

// Export singleton instance
export const encryptionManager = new EncryptionManager();
