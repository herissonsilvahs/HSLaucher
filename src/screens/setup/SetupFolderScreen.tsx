import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { pickDirectory } from '@react-native-documents/picker';
import { useAppStore } from '../../store/useAppStore';
import { safUriToPath, getDisplayPath } from '../../lib/pathUtils';
import type { SetupStackParamList } from '../../types';

export function SetupFolderScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<SetupStackParamList>>();
  const { setRomsPath } = useAppStore();

  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [displayPath, setDisplayPath] = useState<string | null>(null);

  const handleSelectFolder = async () => {
    try {
      const result = await pickDirectory({
        requestLongTermAccess: true,
      });

      if (result?.uri) {
        const realPath = safUriToPath(result.uri);
        
        if (realPath) {
          setSelectedPath(realPath);
          setDisplayPath(realPath);
        } else {
          setSelectedPath(result.uri);
          setDisplayPath(getDisplayPath(result.uri));
          Alert.alert(
            'Aviso',
            'Não foi possível converter o caminho. O scan pode não funcionar corretamente.'
          );
        }
      }
    } catch (error) {
      const errorMessage = (error as Error).message || '';
      if (errorMessage.includes('cancel') || errorMessage.includes('Cancel')) {
        return;
      }
      Alert.alert('Erro', 'Não foi possível selecionar a pasta.');
    }
  };

  const handleContinue = () => {
    if (selectedPath) {
      setRomsPath(selectedPath);
      navigation.navigate('SetupScanning');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <View style={styles.header}>
        <View style={styles.stepIndicator}>
          <View style={[styles.stepDot, styles.stepDotActive]} />
          <View style={styles.stepLine} />
          <View style={styles.stepDot} />
          <View style={styles.stepLine} />
          <View style={styles.stepDot} />
        </View>
        <Text style={styles.stepText}>Passo 1 de 3</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Onde estão suas ROMs?</Text>
        <Text style={styles.subtitle}>
          Selecione a pasta principal que contém as subpastas de cada sistema
        </Text>

        <View style={styles.selectorContainer}>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={handleSelectFolder}
            activeOpacity={0.7}
          >
            <Text style={styles.selectButtonIcon}>📁</Text>
            <Text style={styles.selectButtonText}>
              {selectedPath ? 'Alterar pasta' : 'Selecionar pasta'}
            </Text>
          </TouchableOpacity>

          {displayPath && (
            <View style={styles.pathPreview}>
              <Text style={styles.pathPreviewLabel}>Pasta selecionada</Text>
              <Text style={styles.pathPreviewValue} numberOfLines={2}>
                {displayPath}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>📂 Estrutura esperada</Text>
          <Text style={styles.infoText}>
            /Roms{'\n'}
            ├── NES/{'\n'}
            ├── SNES/{'\n'}
            ├── GBA/{'\n'}
            └── PSX/
          </Text>
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity
          style={[styles.continueButton, !selectedPath && styles.continueButtonDisabled]}
          onPress={handleContinue}
          disabled={!selectedPath}
          activeOpacity={0.8}
        >
          <Text style={styles.continueButtonText}>Continuar</Text>
          <Text style={styles.continueButtonArrow}>→</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2a2a3a',
  },
  stepDotActive: {
    backgroundColor: '#00ff88',
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: '#2a2a3a',
    marginHorizontal: 4,
  },
  stepText: {
    fontSize: 13,
    color: '#666',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#888',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  selectorContainer: {
    marginBottom: 32,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a24',
    borderRadius: 16,
    paddingVertical: 24,
    borderWidth: 2,
    borderColor: '#2a2a3a',
    borderStyle: 'dashed',
    gap: 12,
  },
  selectButtonIcon: {
    fontSize: 28,
  },
  selectButtonText: {
    fontSize: 17,
    color: '#00ff88',
    fontWeight: '600',
  },
  pathPreview: {
    backgroundColor: '#12121a',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#00ff88',
  },
  pathPreviewLabel: {
    fontSize: 11,
    color: '#00ff88',
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  pathPreviewValue: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 20,
  },
  infoBox: {
    backgroundColor: '#12121a',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1a1a24',
  },
  infoTitle: {
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
    fontFamily: 'monospace',
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  continueButton: {
    backgroundColor: '#00ff88',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 14,
    gap: 8,
  },
  continueButtonDisabled: {
    backgroundColor: '#1a3a2a',
  },
  continueButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0a0a0f',
  },
  continueButtonArrow: {
    fontSize: 20,
    color: '#0a0a0f',
  },
});



