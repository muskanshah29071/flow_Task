import AsyncStorage from '@react-native-async-storage/async-storage';

export const PROGRESS_KEY = '@multi_step_flow/progress';
export const CLIENT_ID_KEY = '@multi_step_flow/client_id';

function randomSuffix() {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export async function getOrCreateClientId() {
  let id = await AsyncStorage.getItem(CLIENT_ID_KEY);
  if (!id) {
    id = `client_${randomSuffix()}`;
    await AsyncStorage.setItem(CLIENT_ID_KEY, id);
  }
  return id;
}

export async function saveLocalProgress(progress) {
  await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export async function loadLocalProgress() {
  try {
    const value = await AsyncStorage.getItem(PROGRESS_KEY);
    if (!value) {
      return null;
    }
    return JSON.parse(value);
  } catch {
    return null;
  }
}
