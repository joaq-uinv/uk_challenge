// Base types for User DTOs
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DELETED = 'deleted',
}

// Email validation regex (more strict than default)
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Name validation regex (allows letters, spaces, hyphens, apostrophes)
export const NAME_REGEX = /^[a-zA-ZÀ-ÿ\s\-']+$/;

// Phone number validation regex (10-15 digits, optionally starting with +)
export const PHONE_REGEX = /^[\+]?[1-9][\d]{9,14}$/;
