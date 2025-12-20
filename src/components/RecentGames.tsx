import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors, borderRadius, spacing, typography } from '../theme';
import { useAppStore } from '../store/useAppStore';
import type { Rom } from '../types';

interface RecentGamesProps {
  onRomPress?: (rom: Rom) => void;
}

export function RecentGames({ onRomPress }: RecentGamesProps) {
  const roms = useAppStore((state) => state.roms);
  const recentRoms = roms.slice(0, 6);

  if (recentRoms.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Jogos Recentes</Text>
        <TouchableOpacity>
          <Text style={styles.seeAll}>Ver todos</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {recentRoms.map((rom) => (
          <TouchableOpacity
            key={rom.id}
            style={styles.gameCard}
            onPress={() => onRomPress?.(rom)}
            activeOpacity={0.8}
          >
            <View style={styles.gameCover}>
              <Text style={styles.gameEmoji}>🎮</Text>
            </View>
            <Text style={styles.gameName} numberOfLines={2}>
              {rom.name}
            </Text>
            <Text style={styles.gameSystem}>{rom.systemId.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h3,
    color: colors.text.primary,
  },
  seeAll: {
    ...typography.bodySmall,
    color: colors.accent.primary,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  gameCard: {
    width: 100,
  },
  gameCover: {
    width: 100,
    height: 100,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  gameEmoji: {
    fontSize: 32,
  },
  gameName: {
    ...typography.caption,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  gameSystem: {
    fontSize: 10,
    color: colors.text.tertiary,
    fontWeight: '600',
  },
});



