import { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../store/useAppStore';
import { SystemCarousel } from '../components/SystemCarousel';
import { QuickStats } from '../components/QuickStats';
import { RecentGames } from '../components/RecentGames';
import { IconButton } from '../components/ui';
import { ensureStoragePermission } from '../lib/permissions';
import { scanRomsDirectory } from '../lib/scanner';
import { colors, spacing, typography } from '../theme';
import type { System, RootStackParamList } from '../types';

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    settings,
    systems,
    scan,
    setScanState,
    updateScanResults,
  } = useAppStore();

  const handleScan = useCallback(async () => {
    const hasPermission = await ensureStoragePermission();
    if (!hasPermission) return;

    setScanState({ isScanning: true, scanErrors: [] });

    try {
      const result = await scanRomsDirectory(settings.romsBasePath);

      const blacklist = settings.blacklistedSystems ?? [];
      const filteredSystems = result.systems.filter(
        (s) => !blacklist.includes(s.id)
      );
      const filteredRoms = result.roms.filter(
        (r) => !blacklist.includes(r.systemId)
      );

      updateScanResults(filteredSystems, filteredRoms, result.errors);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      setScanState({ isScanning: false, scanErrors: [errorMessage] });
    }
  }, [settings.romsBasePath, settings.blacklistedSystems, setScanState, updateScanResults]);

  const handleSystemPress = useCallback((system: System) => {
    navigation.navigate('SystemRoms', { systemId: system.id });
  }, [navigation]);

  const totalRoms = useAppStore((state) => state.roms.length);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bem-vindo ao</Text>
          <Text style={styles.title}>HSLaucher</Text>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon="🔄"
            onPress={handleScan}
            variant="filled"
            size="lg"
          />
          <IconButton
            icon="⚙️"
            onPress={() => {}}
            variant="filled"
            size="lg"
          />
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={scan.isScanning}
            onRefresh={handleScan}
            tintColor={colors.accent.primary}
            colors={[colors.accent.primary]}
          />
        }
      >
        <QuickStats />

        {systems.length > 0 ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Seus Sistemas</Text>
              <Text style={styles.sectionCount}>{systems.length}</Text>
            </View>
            <SystemCarousel
              systems={systems}
              onSystemPress={handleSystemPress}
            />
          </>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎮</Text>
            <Text style={styles.emptyTitle}>Nenhum sistema</Text>
            <Text style={styles.emptyText}>
              Puxe para baixo para escanear ROMs
            </Text>
          </View>
        )}

        <RecentGames />

        <View style={styles.pathSection}>
          <Text style={styles.pathLabel}>PASTA DE ROMS</Text>
          <Text style={styles.pathValue} numberOfLines={1}>
            {settings.romsBasePath}
          </Text>
        </View>

        <View style={{ height: insets.bottom + spacing.xxl }} />
      </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  greeting: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  title: {
    ...typography.h1,
    color: colors.accent.primary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  content: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text.primary,
  },
  sectionCount: {
    ...typography.caption,
    color: colors.text.tertiary,
    backgroundColor: colors.background.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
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
    ...typography.h2,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    ...typography.bodySmall,
    color: colors.text.tertiary,
  },
  pathSection: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.background.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  pathLabel: {
    ...typography.label,
    color: colors.text.tertiary,
    marginBottom: spacing.xs,
  },
  pathValue: {
    ...typography.bodySmall,
    color: colors.text.secondary,
    fontFamily: 'monospace',
  },
});
