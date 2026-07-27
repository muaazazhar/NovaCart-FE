import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  const err = error as FetchBaseQueryError;
  if (err.data && typeof err.data === 'object' && 'message' in err.data) {
    const message = (err.data as { message: string | string[] }).message;
    if (Array.isArray(message)) {
      return message.filter(Boolean).join(', ') || fallback;
    }
    if (typeof message === 'string' && message.trim()) {
      return message;
    }
  }
  return fallback;
}
