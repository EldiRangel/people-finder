import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

export async function pickImage() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    Alert.alert('Permiso necesario', 'Necesitamos acceso a tus fotos para elegir una imagen.');
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [3, 4],
    quality: 0.7
  });

  if (result.canceled) return null;
  return result.assets[0];
}
