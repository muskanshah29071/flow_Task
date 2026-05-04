import { Platform } from 'react-native';

export const DEFAULT_API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  Platform.select({
    android: 'http://10.0.2.2:3001',
    ios: 'http://localhost:3001',
    default: 'http://localhost:3001',
  });

/** Matches backend GET/POST /progress (also available under /api/v1/progress). */
const PROGRESS_PATH = '/progress';

function parseErrorMessage(payload) {
  if (payload?.error?.message) {
    return payload.error.message;
  }
  if (payload?.message) {
    return payload.message;
  }
  return null;
}

export async function saveProgress(clientId, progress) {
  const response = await fetch(`${DEFAULT_API_URL}${PROGRESS_PATH}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ clientId, progress }),
  });

  const text = await response.text();
  let payload = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    throw new Error('Invalid response from server');
  }

  if (!response.ok) {
    throw new Error(parseErrorMessage(payload) || 'Unable to sync progress');
  }

  return payload.progress ?? null;
}

export async function loadProgress(clientId) {
  const query = new URLSearchParams({ clientId }).toString();
  const response = await fetch(`${DEFAULT_API_URL}${PROGRESS_PATH}?${query}`);

  const text = await response.text();
  let payload = {};
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    throw new Error('Invalid response from server');
  }

  if (!response.ok) {
    throw new Error(parseErrorMessage(payload) || 'Unable to load progress');
  }

  return payload.progress ?? null;
}
