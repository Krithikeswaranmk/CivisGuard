import { argon2id } from "hash-wasm";

export const VAULT_CRYPTO_CONFIG = {
    iterations: 4,
    memorySize: 65536, // in KB
    parallelism: 1,
    hashLength: 32,
};

export class VaultCrypto {
    /**
     * Derives a master key from a password and salt using Argon2id.
     */
    static async deriveMasterKey(password: string, saltBase64: string): Promise<Uint8Array> {
        const salt = this.base64ToArrayBuffer(saltBase64);

        const hash = await argon2id({
            password: password,
            salt: salt,
            parallelism: VAULT_CRYPTO_CONFIG.parallelism,
            iterations: VAULT_CRYPTO_CONFIG.iterations,
            memorySize: VAULT_CRYPTO_CONFIG.memorySize,
            hashLength: VAULT_CRYPTO_CONFIG.hashLength,
            outputType: "binary",
        });

        return hash as Uint8Array;
    }

    /**
     * Encrypts data using AES-256-GCM.
     */
    static async encrypt(data: string, key: Uint8Array) {
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const cryptoKey = await window.crypto.subtle.importKey(
            "raw",
            key,
            "AES-GCM",
            false,
            ["encrypt"]
        );

        const encoded = new TextEncoder().encode(data);
        const encryptedBuffer = await window.crypto.subtle.encrypt(
            { name: "AES-GCM", iv },
            cryptoKey,
            encoded
        );

        const combined = new Uint8Array(encryptedBuffer);
        const ciphertext = combined.slice(0, -16);
        const authTag = combined.slice(-16);

        return {
            encryptedData: this.arrayBufferToBase64(ciphertext),
            iv: this.arrayBufferToBase64(iv),
            authTag: this.arrayBufferToBase64(authTag),
        };
    }

    /**
     * Decrypts data using AES-256-GCM.
     */
    static async decrypt(encryptedBase64: string, ivBase64: string, authTagBase64: string, key: Uint8Array): Promise<string> {
        const iv = this.base64ToArrayBuffer(ivBase64);
        const authTag = this.base64ToArrayBuffer(authTagBase64);
        const ciphertext = this.base64ToArrayBuffer(encryptedBase64);

        const combined = new Uint8Array(ciphertext.length + authTag.length);
        combined.set(ciphertext);
        combined.set(authTag, ciphertext.length);

        const cryptoKey = await window.crypto.subtle.importKey(
            "raw",
            key,
            "AES-GCM",
            false,
            ["decrypt"]
        );

        const decrypted = await window.crypto.subtle.decrypt(
            { name: "AES-GCM", iv },
            cryptoKey,
            combined
        );

        return new TextDecoder().decode(decrypted);
    }

    /**
     * Generates a random salt for Argon2id.
     */
    static generateSalt(): string {
        const salt = window.crypto.getRandomValues(new Uint8Array(16));
        return this.arrayBufferToBase64(salt);
    }

    /**
     * Helper to convert ArrayBuffer to Base64.
     */
    private static arrayBufferToBase64(buffer: Uint8Array): string {
        return btoa(String.fromCharCode(...buffer));
    }

    /**
     * Helper to convert Base64 to ArrayBuffer.
     */
    private static base64ToArrayBuffer(base64: string): Uint8Array {
        const binaryString = atob(base64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes;
    }
}
