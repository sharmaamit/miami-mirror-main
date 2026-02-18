/**
 * Generate a unique confirmation number for applications
 * Format: CSA-YYYYMMDD-XXXXXX (e.g., CSA-20260125-A3B9C2)
 */
export const generateConfirmationNumber = (): string => {
  const prefix = 'CSA';
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  
  // Generate a random 6-character alphanumeric code
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluding confusing characters like 0, O, I, 1
  let randomCode = '';
  for (let i = 0; i < 6; i++) {
    randomCode += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return `${prefix}-${dateStr}-${randomCode}`;
};

/**
 * Get confirmation number from localStorage if it exists
 */
export const getConfirmationNumber = (): string | null => {
  try {
    return localStorage.getItem('condo_application_confirmation_number');
  } catch (error) {
    console.error('Error getting confirmation number:', error);
    return null;
  }
};

/**
 * Save confirmation number to localStorage
 */
export const saveConfirmationNumber = (confirmationNumber: string): void => {
  try {
    localStorage.setItem('condo_application_confirmation_number', confirmationNumber);
  } catch (error) {
    console.error('Error saving confirmation number:', error);
  }
};

/**
 * Check if an application is in progress
 */
export const hasApplicationInProgress = (): boolean => {
  try {
    const applicationData = localStorage.getItem('condo_application_data');
    return !!applicationData;
  } catch (error) {
    console.error('Error checking application status:', error);
    return false;
  }
};

/**
 * Clear application data (for discarding application)
 */
export const clearApplicationData = (): void => {
  try {
    localStorage.removeItem('condo_application_data');
    localStorage.removeItem('condo_application_last_saved');
    localStorage.removeItem('condo_application_completed_steps');
    localStorage.removeItem('condo_application_confirmation_number');
    localStorage.removeItem('condo_application_submitted');
  } catch (error) {
    console.error('Error clearing application data:', error);
  }
};

const SUBMITTED_KEY = 'condo_application_submitted';

/**
 * Check if the application has been submitted (locked state)
 */
export const isApplicationSubmitted = (): boolean => {
  try {
    return localStorage.getItem(SUBMITTED_KEY) === 'true';
  } catch (error) {
    console.error('Error checking submitted status:', error);
    return false;
  }
};

/**
 * Mark application as submitted (locked)
 */
export const setApplicationSubmitted = (): void => {
  try {
    localStorage.setItem(SUBMITTED_KEY, 'true');
  } catch (error) {
    console.error('Error setting submitted status:', error);
  }
};

/**
 * Unlock application for editing (after valid staff code)
 */
export const clearApplicationSubmitted = (): void => {
  try {
    localStorage.removeItem(SUBMITTED_KEY);
  } catch (error) {
    console.error('Error clearing submitted status:', error);
  }
};

/**
 * Validate unlock code. Staff sends code via email to allow applicant to edit.
 * Uses VITE_APPLICATION_UNLOCK_CODE from env, or a default for development.
 */
export const validateUnlockCode = (code: string): boolean => {
  const trimmed = code?.trim().toUpperCase();
  if (!trimmed) return false;
  const expected = (import.meta.env.VITE_APPLICATION_UNLOCK_CODE as string)?.trim().toUpperCase();
  if (expected) return trimmed === expected;
  // Development fallback - in production set VITE_APPLICATION_UNLOCK_CODE
  return trimmed === 'UNLOCK';
};
