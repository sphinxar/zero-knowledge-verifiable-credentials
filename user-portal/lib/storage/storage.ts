/**
 * Credential storage using browser localStorage.
 *
 * For this thesis prototype, credentials are stored as JSON strings
 * in localStorage. A production system would use encrypted storage
 * with a user-derived key (e.g., via Web Crypto API + passphrase).
 */

import { VerifiableCredential, validateVC } from '../vc/schema';

const STORAGE_KEY = 'user_portal_credential';

/**
 * Save a credential to localStorage
 */
export function saveCredential(vc: VerifiableCredential): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(vc));
}

/**
 * Load a credential from localStorage
 * Returns null if no credential is stored or if it's invalid.
 */
export function loadCredential(): VerifiableCredential | null {
  if (typeof window === 'undefined') return null;

  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  try {
    const parsed = JSON.parse(stored);
    return validateVC(parsed);
  } catch {
    // Invalid stored data — clear it
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

/**
 * Delete the stored credential
 */
export function deleteCredential(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Check if a credential exists in storage
 */
export function hasCredential(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(STORAGE_KEY) !== null;
}
