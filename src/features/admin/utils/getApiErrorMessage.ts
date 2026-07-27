import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  const err = error as FetchBaseQueryError;
  if (err.data && typeof err.data === 'object' && 'message' in err.data) {
    return String((err.data as { message: string }).message);
  }
  return fallback;
}
