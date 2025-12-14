import { Platform, PermissionsAndroid, Alert, Linking } from 'react-native';

export async function ensureStoragePermission(): Promise<boolean> {
  const hasPermission = await checkStoragePermission();
  if (hasPermission) {
    return true;
  }
  return requestStoragePermission();
}

export async function requestStoragePermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }

  const sdkInt = Platform.Version;

  if (sdkInt >= 33) {
    return requestAndroid13Permissions();
  } else if (sdkInt >= 30) {
    return requestManageStoragePermission();
  } else {
    return requestLegacyStoragePermission();
  }
}

async function requestAndroid13Permissions(): Promise<boolean> {
  try {
    const permissions = [
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO,
    ];

    const results = await PermissionsAndroid.requestMultiple(permissions);

    const allGranted = Object.values(results).every(
      (result) => result === PermissionsAndroid.RESULTS.GRANTED
    );

    if (!allGranted) {
      showPermissionDeniedAlert();
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error requesting Android 13 permissions:', error);
    return false;
  }
}

async function requestManageStoragePermission(): Promise<boolean> {
  try {
    Alert.alert(
      'Permissão Necessária',
      'Para acessar suas ROMs, o app precisa de permissão para gerenciar todos os arquivos. Você será direcionado às configurações.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Abrir Configurações',
          onPress: () => {
            Linking.openSettings();
          },
        },
      ]
    );
    return false;
  } catch (error) {
    console.error('Error requesting manage storage permission:', error);
    return false;
  }
}

async function requestLegacyStoragePermission(): Promise<boolean> {
  try {
    const readPermission = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      {
        title: 'Permissão de Leitura',
        message: 'O HSLaucher precisa acessar suas ROMs no armazenamento.',
        buttonPositive: 'Permitir',
        buttonNegative: 'Cancelar',
      }
    );

    if (readPermission !== PermissionsAndroid.RESULTS.GRANTED) {
      showPermissionDeniedAlert();
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error requesting legacy storage permission:', error);
    return false;
  }
}

function showPermissionDeniedAlert() {
  Alert.alert(
    'Permissão Negada',
    'Sem permissão de armazenamento, não é possível escanear suas ROMs. Você pode conceder a permissão nas configurações do app.',
    [
      {
        text: 'OK',
        style: 'default',
      },
      {
        text: 'Abrir Configurações',
        onPress: () => Linking.openSettings(),
      },
    ]
  );
}

export async function checkStoragePermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }

  const sdkInt = Platform.Version;

  try {
    if (sdkInt >= 33) {
      const results = await Promise.all([
        PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES),
        PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO),
        PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO),
      ]);
      return results.every((result) => result === true);
    } else {
      return PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
      );
    }
  } catch {
    return false;
  }
}
