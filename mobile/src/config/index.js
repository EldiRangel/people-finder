import Constants from 'expo-constants';
import { Platform } from 'react-native';

// En desarrollo se usa la IP del servidor de Expo para que funcione en el celular.
const devHost = Constants.expoConfig?.hostUri?.split(':')[0];
const fallbackHost = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
const baseUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

export const API_URL = baseUrl || `http://${devHost || fallbackHost}:4000`;
export const SOCKET_URL = API_URL;
