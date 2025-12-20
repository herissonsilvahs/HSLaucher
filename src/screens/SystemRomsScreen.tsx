import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppStore } from '../store/useAppStore';
import { IconButton } from '../components/ui';
import { colors, borderRadius, spacing, typography } from '../theme';
import type { Rom, RootStackParamList } from '../types';

type SystemRomsScreenProps = NativeStackScreenProps<RootStackParamList, 'SystemRoms'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_COLUMNS = 3;
const GRID_SPACING = spacing.md;
const GRID_ITEM_WIDTH = (SCREEN_WIDTH - spacing.xl * 2 - GRID_SPACING * (GRID_COLUMNS - 1)) / GRID_COLUMNS;

const SYSTEM_EMOJIS: Record<string, string> = {
  nes: '🎮', snes: '🕹️', n64: '🎲', gb: '🟢', gbc: '🔵', gba: '🟣',
  nds: '📱', genesis: '⚡', sms: '🔴', gg: '🟡', saturn: '🪐',
  dreamcast: '💿', psx: '💠', psp: '📀', atari2600: '🕹️', atari7800: '🎰',
  lynx: '🐱', neogeo: '👊', arcade: '🕹️', pce: '⚪', ngp: '🎮',
  wonderswan: '🦢', dos: '💾', scummvm: '🏴‍☠️',
};

const SYSTEM_COLORS: Record<string, string> = {
  nes: '#c41e3a',
  snes: '#5c5c8a',
  n64: '#006400',
  gb: '#8bac0f',
  gbc: '#6a5acd',
  gba: '#4169e1',
  nds: '#2f4f4f',
  genesis: '#1a1a2e',
  psx: '#2c3e50',
  psp: '#34495e',
  arcade: '#8b4513',
  neogeo: '#ffd700',
  dreamcast: '#ff6600',
  saturn: '#4a4a4a',
};

export function SystemRomsScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<SystemRomsScreenProps['route']>();
  const { systemId } = route.params;

  const systems = useAppStore((state) => state.systems);
  const getRomsBySystem = useAppStore((state) => state.getRomsBySystem);
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  const system = useMemo(
    () => systems.find((s) => s.id === systemId),
    [systems, systemId]
  );

  const roms = useMemo(() => getRomsBySystem(systemId), [getRomsBySystem, systemId]);

  const filteredRoms = useMemo(() => {
    if (!searchQuery) return roms;
    const query = searchQuery.toLowerCase();
    return roms.filter((rom) => rom.name.toLowerCase().includes(query));
  }, [roms, searchQuery]);

  const handleRomPress = useCallback((rom: Rom) => {
    Alert.alert(
      rom.name,
      `Abrir em emulador?\n\nPath: ${rom.path}`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Abrir', style: 'default' },
      ]
    );
  }, []);

  const toggleViewMode = useCallback(() => {
    setViewMode((prev) => (prev === 'grid' ? 'list' : 'grid'));
  }, []);

  const emoji = SYSTEM_EMOJIS[systemId] || '🎮';
  const accentColor = SYSTEM_COLORS[systemId] || colors.accent.primary;

  const renderGridItem = useCallback(({ item }: { item: Rom }) => (
    <TouchableOpacity
      style={styles.gridItem}
      onPress={() => handleRomPress(item)}
      activeOpacity={0.8}
    >
      <View style={[styles.gridCover, { borderColor: accentColor }]}>
        <Text style={styles.gridEmoji}>{emoji}</Text>
      </View>
      <Text style={styles.gridName} numberOfLines={2}>
        {item.name}
      </Text>
    </TouchableOpacity>
  ), [handleRomPress, emoji, accentColor]);

  const renderListItem = useCallback(({ item }: { item: Rom }) => (
    <TouchableOpacity
      style={styles.listItem}
      onPress={() => handleRomPress(item)}
      activeOpacity={0.8}
    >
      <View style={[styles.listIcon, { backgroundColor: accentColor }]}>
        <Text style={styles.listEmoji}>{emoji}</Text>
      </View>
      <View style={styles.listInfo}>
        <Text style={styles.listName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.listExt}>{item.extension.toUpperCase()}</Text>
      </View>
      <Text style={styles.listArrow}>›</Text>
    </TouchableOpacity>
  ), [handleRomPress, emoji, accentColor]);

  if (!system) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Sistema não encontrado</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: accentColor }]}>
        <View style={styles.headerLeft}>
          <IconButton
            icon="←"
            onPress={() => navigation.goBack()}
            variant="filled"
            size="md"
          />
        </View>
        <View style={styles.headerCenter}>
          <Text style={styles.headerEmoji}>{emoji}</Text>
          <View>
            <Text style={styles.headerTitle}>{system.name}</Text>
            <Text style={styles.headerSubtitle}>
              {roms.length} {roms.length === 1 ? 'jogo' : 'jogos'}
            </Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <IconButton
            icon={viewMode === 'grid' ? '☰' : '▦'}
            onPress={toggleViewMode}
            variant="filled"
            size="md"
          />
        </View>
      </View>

      <FlatList
        data={filteredRoms}
        keyExtractor={(item) => item.id}
        renderItem={viewMode === 'grid' ? renderGridItem : renderListItem}
        numColumns={viewMode === 'grid' ? GRID_COLUMNS : 1}
        key={viewMode}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
        columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📂</Text>
            <Text style={styles.emptyTitle}>Nenhum jogo</Text>
            <Text style={styles.emptyText}>
              Nenhum arquivo encontrado neste sistema
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 2,
  },
  headerLeft: {
    marginRight: spacing.md,
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerEmoji: {
    fontSize: 32,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.text.primary,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  headerRight: {
    marginLeft: spacing.md,
  },
  listContent: {
    padding: spacing.xl,
  },
  gridRow: {
    gap: GRID_SPACING,
    marginBottom: GRID_SPACING,
  },
  gridItem: {
    width: GRID_ITEM_WIDTH,
  },
  gridCover: {
    width: GRID_ITEM_WIDTH,
    height: GRID_ITEM_WIDTH,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    borderWidth: 2,
  },
  gridEmoji: {
    fontSize: 32,
  },
  gridName: {
    ...typography.caption,
    color: colors.text.primary,
    textAlign: 'center',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  listIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listEmoji: {
    fontSize: 20,
  },
  listInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  listName: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '500',
  },
  listExt: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  listArrow: {
    fontSize: 24,
    color: colors.text.tertiary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl * 2,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
  errorText: {
    ...typography.body,
    color: colors.status.error,
    textAlign: 'center',
    marginTop: spacing.xxxl,
  },
});



