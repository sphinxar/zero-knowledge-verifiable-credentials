import { RegistrationData } from './schema';

export class ValidationError extends Error {
  public field?: string;

  constructor(message: string, field?: string) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

/**
 * Validate user registration data with comprehensive checks
 */
export function validateRegistrationData(data: Record<string, unknown>): RegistrationData {
  // --- Full Name ---
  if (!data.full_name || typeof data.full_name !== 'string') {
    throw new ValidationError('Full name is required', 'full_name');
  }

  const fullName = (data.full_name as string).trim();

  if (fullName.length < 2) {
    throw new ValidationError('Name must be at least 2 characters', 'full_name');
  }

  if (fullName.length > 100) {
    throw new ValidationError('Name must be 100 characters or fewer', 'full_name');
  }

  // Allow letters (including accented), spaces, hyphens, apostrophes
  if (!/^[a-zA-ZÀ-ÿ\s'-]+$/.test(fullName)) {
    throw new ValidationError(
      'Name can only contain letters, spaces, hyphens and apostrophes',
      'full_name'
    );
  }

  // --- Email ---
  if (!data.email || typeof data.email !== 'string') {
    throw new ValidationError('Email is required', 'email');
  }

  const email = (data.email as string).trim().toLowerCase();

  // More thorough email regex
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  if (!emailRegex.test(email)) {
    throw new ValidationError('Please provide a valid email address', 'email');
  }

  // --- Birth Year ---
  if (data.birth_year === undefined || data.birth_year === null) {
    throw new ValidationError('Birth year is required', 'birth_year');
  }

  if (typeof data.birth_year !== 'number' || !Number.isInteger(data.birth_year)) {
    throw new ValidationError('Birth year must be a whole number', 'birth_year');
  }

  const birthYear = data.birth_year as number;
  const currentYear = new Date().getFullYear();

  if (birthYear < 1900) {
    throw new ValidationError('Birth year must be 1900 or later', 'birth_year');
  }

  if (birthYear > currentYear) {
    throw new ValidationError('Birth year cannot be in the future', 'birth_year');
  }

  if (birthYear > currentYear - 1) {
    throw new ValidationError('Must be at least 1 year old to register', 'birth_year');
  }

  return {
    full_name: fullName,
    birth_year: birthYear,
    email,
  };
}