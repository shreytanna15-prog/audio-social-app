import { isApiError } from '@/core/api/errors';

/** Map createRequest privacy 403s to calm sheet copy. */
export function messageRequestPrivacyErrorMessage(
  error: unknown,
): string | null {
  if (!isApiError(error) || error.status !== 403) return null;
  const message = error.message.toLowerCase();
  if (message.includes('not accepting message requests')) {
    return 'This person isn’t accepting message requests.';
  }
  if (message.includes('only people this user follows')) {
    return 'Only people they follow can send a message request.';
  }
  return null;
}
