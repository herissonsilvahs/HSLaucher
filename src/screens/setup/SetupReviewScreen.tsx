import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { AddSystemModal } from '../../components/AddSystemModal';
import type { System, RootStackParamList, SetupStackParamList } from '../../types';
import { KNOWN_SYSTEMS } from '../../lib/systems';

const SYSTEM_EMOJIS: Record<string, string> = {
  nes: '🎮', snes: '🕹️', n64: '🎲', gb: '🟢', gbc: '🔵', gba: '🟣',
  nds: '📱', genesis: '⚡', sms: '🔴', gg: '🟡', saturn: '🪐',
  dreamcast: '💿', psx: '💠', psp: '📀', atari2600: '🕹️', atari7800: '🎰',
  lynx: '🐱', neogeo: '👊', arcade: '🕹️', pce: '⚪', ngp: '🎮',
  wonderswan: '🦢', dos: '💾', scummvm: '🏴‍☠️',
};

export function SetupReviewScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<SetupStackParamList>>();
  const {
    pendingSystems,
    settings,
    addToBlacklist,
    confirmPendingSystems,
    completeSetup,
    getRomCount,
  } = useAppStore();

  const [showAddModal, setShowAddModal] = useState(false);

  const handleRemoveSystem = useCallback((system: System) => {
    Alert.alert(
      'Remover Sistema',
      `Deseja remover "${system.name}"?\n\nEle não aparecerá em scans futuros, mas você pode reativá-lo nas configurações.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => addToBlacklist(system.id),
        },
      ]
    );
  }, [addToBlacklist]);

  const handleFinish = useCallback(() => {
    confirmPendingSystems();
    completeSetup();
    const parent = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
    parent?.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  }, [confirmPendingSystems, completeSetup, navigation]);

  const renderSystemItem = useCallback(({ item }: { item: System }) => {
    const romCount = getRomCount(item.id);
    const customIcon = settings.customSystemIcons?.[item.id];
    const emoji = SYSTEM_EMOJIS[item.id] || '🎮';

    return (
      <View style={styles.systemItem}>
        <View style={styles.systemIcon}>
          {customIcon ? (
            <Image source={{ uri: customIcon }} style={styles.customIconImage} />
          ) : (
            <Text style={styles.systemEmoji}>{emoji}</Text>
          )}
        </View>

        <View style={styles.systemInfo}>
          <Text style={styles.systemName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.systemRomCount}>
            {romCount} {romCount === 1 ? 'ROM' : 'ROMs'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveSystem(item)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.removeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  }, [getRomCount, settings.customSystemIcons, handleRemoveSystem]);

  const renderEmptyState = useCallback(() => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📭</Text>
      <Text style={styles.emptyTitle}>Nenhum sistema encontrado</Text>
      <Text style={styles.emptyText}>
        Adicione sistemas manualmente usando o botão abaixo
      </Text>
    </View>
  ), []);

  const totalRoms = pendingSystems.reduce(
    (acc, sys) => acc + getRomCount(sys.id),
    0
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <View style={styles.header}>
        <View style={styles.stepIndicator}>
          <View style={[styles.stepDot, styles.stepDotCompleted]} />
          <View style={[styles.stepLine, styles.stepLineCompleted]} />
          <View style={[styles.stepDot, styles.stepDotCompleted]} />
          <View style={[styles.stepLine, styles.stepLineCompleted]} />
          <View style={[styles.stepDot, styles.stepDotActive]} />
        </View>
        <Text style={styles.stepText}>Passo 3 de 3</Text>
      </View>

      <View style={styles.titleContainer}>
        <Text style={styles.title}>Sistemas Encontrados</Text>
        <Text style={styles.subtitle}>
          {pendingSystems.length} sistemas · {totalRoms} ROMs
        </Text>
      </View>

      <FlatList
        data={pendingSystems}
        keyExtractor={(item) => item.id}
        renderItem={renderSystemItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.addButtonIcon}>+</Text>
          <Text style={styles.addButtonText}>Adicionar Sistema</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.finishButton}
          onPress={handleFinish}
          activeOpacity={0.8}
        >
          <Text style={styles.finishButtonText}>Concluir Setup</Text>
          <Text style={styles.finishButtonArrow}>→</Text>
        </TouchableOpacity>
      </View>

      <AddSystemModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        existingSystems={pendingSystems.map((s) => s.id)}
      />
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
  stepDotCompleted: {
    backgroundColor: '#00ff88',
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: '#2a2a3a',
    marginHorizontal: 4,
  },
  stepLineCompleted: {
    backgroundColor: '#00ff88',
  },
  stepText: {
    fontSize: 13,
    color: '#666',
  },
  titleContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
  },
  listContent: {
    paddingHorizontal: 24,
    flexGrow: 1,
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
    overflow: 'hidden',
  },
  systemEmoji: {
    fontSize: 22,
  },
  customIconImage: {
    width: 44,
    height: 44,
    borderRadius: 10,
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
  systemRomCount: {
    fontSize: 13,
    color: '#888',
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2a2a3a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    fontSize: 14,
    color: '#888',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#888',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 12,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#2a2a3a',
    borderStyle: 'dashed',
    gap: 8,
  },
  addButtonIcon: {
    fontSize: 20,
    color: '#00ff88',
  },
  addButtonText: {
    fontSize: 15,
    color: '#00ff88',
    fontWeight: '600',
  },
  finishButton: {
    backgroundColor: '#00ff88',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 14,
    gap: 8,
  },
  finishButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0a0a0f',
  },
  finishButtonArrow: {
    fontSize: 20,
    color: '#0a0a0f',
  },
});

