import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

async function getItem(key) {
  if (isWeb) return localStorage.getItem(key);
  return SecureStore.getItemAsync(key);
}

async function setItem(key, value) {
  if (isWeb) return localStorage.setItem(key, value);
  return SecureStore.setItemAsync(key, value);
}

async function removeItem(key) {
  if (isWeb) return localStorage.removeItem(key);
  return SecureStore.deleteItemAsync(key);
}

export const saveTokens = async (accessToken, refreshToken) => {
  await setItem('accessToken', accessToken);
  if (refreshToken) await setItem('refreshToken', refreshToken);
};

export const getAccessToken = () => getItem('accessToken');
export const getRefreshToken = () => getItem('refreshToken');

export const clearTokens = async () => {
  await removeItem('accessToken');
  await removeItem('refreshToken');
};
