import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const memoryFallback = new Map<string, string>();

export async function setSecureItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      window.localStorage.setItem(`dearme_sec_${key}`, value);
    } catch {
      memoryFallback.set(key, value);
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

export async function getSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return window.localStorage.getItem(`dearme_sec_${key}`);
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  }
  return SecureStore.getItemAsync(key);
}

export async function deleteSecureItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      window.localStorage.removeItem(`dearme_sec_${key}`);
    } catch {
      memoryFallback.delete(key);
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}
