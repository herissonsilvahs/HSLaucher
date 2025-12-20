import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  Alert,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pickDirectory } from '@react-native-documents/picker';
import { pick } from '@react-native-documents/picker';
import { useAppStore } from '../store/useAppStore';
import { KNOWN_SYSTEMS, type SystemDefinition } from '../lib/systems';
import { safUriToPath } from '../lib/pathUtils';

interface AddSystemModalProps {
  visible: boolean;
  onClose: () => void;
  existingSystems: string[];
}

const SYSTEM_EMOJIS: Record<string, string> = {
  nes: '🎮', snes: '🕹️', n64: '🎲', gb: '🟢', gbc: '🔵', gba: '🟣',
  nds: '📱', genesis: '⚡', sms: '🔴', gg: '🟡', saturn: '🪐',
  dreamcast: '💿', psx: '💠', psp: '📀', atari2600: '🕹️', atari7800: '🎰',
  lynx: '🐱', neogeo: '👊', arcade: '🕹️', pce: '⚪', ngp: '🎮',
  wonderswan: '🦢', dos: '💾', scummvm: '🏴‍☠️',
};

type Step = 'select-system' | 'select-folder' | 'select-icon';

export function AddSystemModal({ visible, onClose, existingSystems }: AddSystemModalProps) {
  const insets = useSafeAreaInsets();
  const { addCustomSystem, setCustomIcon } = useAppStore();

  const [step, setStep] = useState<Step>('select-system');
  const [selectedSystem, setSelectedSystem] = useState<SystemDefinition | null>(null);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);

  const availableSystems = KNOWN_SYSTEMS.filter(
    (sys) => !existingSystems.includes(sys.id)
  );

  const resetState = useCallback(() => {
    setStep('select-system');
    setSelectedSystem(null);
    setSelectedPath(null);
    setSelectedIcon(null);
  }, []);

  const handleClose = useCallback(() => {
    resetState();
    onClose();
  }, [onClose, resetState]);

  const handleSelectSystem = useCallback((system: SystemDefinition) => {
    setSelectedSystem(system);
    setStep('select-folder');
  }, []);

  const handleSelectFolder = useCallback(async () => {
    try {
      const result = await pickDirectory({ requestLongTermAccess: true });
      if (result?.uri) {
        const realPath = safUriToPath(result.uri);
        setSelectedPath(realPath || result.uri);
        setStep('select-icon');
      }
    } catch (error) {
      const msg = (error as Error).message || '';
      if (!msg.includes('cancel') && !msg.includes('Cancel')) {
        Alert.alert('Erro', 'Não foi possível selecionar a pasta.');
      }
    }
  }, []);

  const handleSelectIcon = useCallback(async () => {
    try {
      const [result] = await pick({
        type: ['image/*'],
      });
      if (result?.uri) {
        setSelectedIcon(result.uri);
      }
    } catch (error) {
      const msg = (error as Error).message || '';
      if (!msg.includes('cancel') && !msg.includes('Cancel')) {
        Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
      }
    }
  }, []);

  const handleConfirm = useCallback(() => {
    if (!selectedSystem || !selectedPath) return;

    addCustomSystem({
      id: selectedSystem.id,
      name: selectedSystem.name,
      extensions: selectedSystem.extensions,
      romsPath: selectedPath,
      isCustom: true,
    });

    if (selectedIcon) {
      setCustomIcon(selectedSystem.id, selectedIcon);
    }

    handleClose();
  }, [selectedSystem, selectedPath, selectedIcon, addCustomSystem, setCustomIcon, handleClose]);

  const renderSystemItem = useCallback(({ item }: { item: SystemDefinition }) => {
    const emoji = SYSTEM_EMOJIS[item.id] || '🎮';
    return (
      <TouchableOpacity
        style={styles.systemItem}
        onPress={() => handleSelectSystem(item)}
        activeOpacity={0.7}
      >
        <View style={styles.systemIcon}>
          <Text style={styles.systemEmoji}>{emoji}</Text>
        </View>
        <View style={styles.systemInfo}>
          <Text style={styles.systemName}>{item.name}</Text>
          <Text style={styles.systemExtensions}>
            {item.extensions.slice(0, 3).join(', ')}
          </Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    );
  }, [handleSelectSystem]);

  const renderContent = () => {
    switch (step) {
      case 'select-system':
        return (
          <>
            <Text style={styles.title}>Selecione o Sistema</Text>
            <FlatList
              data={availableSystems}
              keyExtractor={(item) => item.id}
              renderItem={renderSystemItem}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          </>
        );

      case 'select-folder':
        return (
          <View style={styles.stepContent}>
            <View style={styles.selectedSystemBadge}>
              <Text style={styles.selectedSystemEmoji}>
                {SYSTEM_EMOJIS[selectedSystem?.id || ''] || '🎮'}
              </Text>
              <Text style={styles.selectedSystemName}>{selectedSystem?.name}</Text>
            </View>

            <Text style={styles.title}>Selecione a Pasta</Text>
            <Text style={styles.stepSubtitle}>
              Escolha a pasta que contém as ROMs de {selectedSystem?.name}
            </Text>

            <TouchableOpacity
              style={styles.folderButton}
              onPress={handleSelectFolder}
              activeOpacity={0.7}
            >
              <Text style={styles.folderButtonIcon}>📁</Text>
              <Text style={styles.folderButtonText}>Selecionar Pasta</Text>
            </TouchableOpacity>
          </View>
        );

      case 'select-icon':
        return (
          <View style={styles.stepContent}>
            <View style={styles.selectedSystemBadge}>
              <Text style={styles.selectedSystemEmoji}>
                {SYSTEM_EMOJIS[selectedSystem?.id || ''] || '🎮'}
              </Text>
              <Text style={styles.selectedSystemName}>{selectedSystem?.name}</Text>
            </View>

            <Text style={styles.title}>Ícone Personalizado</Text>
            <Text style={styles.stepSubtitle}>
              Opcional: escolha uma imagem para representar o sistema
            </Text>

            <View style={styles.iconPreviewContainer}>
              {selectedIcon ? (
                <Image source={{ uri: selectedIcon }} style={styles.iconPreview} />
              ) : (
                <View style={styles.iconPlaceholder}>
                  <Text style={styles.iconPlaceholderEmoji}>
                    {SYSTEM_EMOJIS[selectedSystem?.id || ''] || '🎮'}
                  </Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={styles.iconButton}
              onPress={handleSelectIcon}
              activeOpacity={0.7}
            >
              <Text style={styles.iconButtonIcon}>🖼️</Text>
              <Text style={styles.iconButtonText}>
                {selectedIcon ? 'Trocar Imagem' : 'Escolher Imagem'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirm}
              activeOpacity={0.8}
            >
              <Text style={styles.confirmButtonText}>Adicionar Sistema</Text>
            </TouchableOpacity>

            {!selectedIcon && (
              <TouchableOpacity
                style={styles.skipButton}
                onPress={handleConfirm}
                activeOpacity={0.7}
              >
                <Text style={styles.skipButtonText}>Usar emoji padrão</Text>
              </TouchableOpacity>
            )}
          </View>
        );
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          {step !== 'select-system' && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setStep(step === 'select-icon' ? 'select-folder' : 'select-system')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.backButtonText}>← Voltar</Text>
            </TouchableOpacity>
          )}
        </View>

        {renderContent()}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a24',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1a1a24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#888',
  },
  backButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  backButtonText: {
    fontSize: 15,
    color: '#00ff88',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  systemItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a24',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#2a2a3a',
  },
  systemIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#252532',
    alignItems: 'center',
    justifyContent: 'center',
  },
  systemEmoji: {
    fontSize: 22,
  },
  systemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  systemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  systemExtensions: {
    fontSize: 12,
    color: '#666',
  },
  chevron: {
    fontSize: 22,
    color: '#555',
  },
  stepContent: {
    flex: 1,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  selectedSystemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a24',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 20,
    gap: 8,
  },
  selectedSystemEmoji: {
    fontSize: 18,
  },
  selectedSystemName: {
    fontSize: 14,
    color: '#888',
    fontWeight: '500',
  },
  stepSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
  },
  folderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a24',
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 32,
    borderWidth: 2,
    borderColor: '#2a2a3a',
    borderStyle: 'dashed',
    gap: 12,
    width: '100%',
  },
  folderButtonIcon: {
    fontSize: 28,
  },
  folderButtonText: {
    fontSize: 17,
    color: '#00ff88',
    fontWeight: '600',
  },
  iconPreviewContainer: {
    marginBottom: 24,
  },
  iconPreview: {
    width: 100,
    height: 100,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#00ff88',
  },
  iconPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 20,
    backgroundColor: '#1a1a24',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#2a2a3a',
  },
  iconPlaceholderEmoji: {
    fontSize: 40,
  },
  iconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a2a3a',
    gap: 8,
    marginBottom: 24,
  },
  iconButtonIcon: {
    fontSize: 18,
  },
  iconButtonText: {
    fontSize: 15,
    color: '#888',
    fontWeight: '500',
  },
  confirmButton: {
    backgroundColor: '#00ff88',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 14,
    width: '100%',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0a0a0f',
    textAlign: 'center',
  },
  skipButton: {
    paddingVertical: 16,
  },
  skipButtonText: {
    fontSize: 14,
    color: '#666',
  },
});



