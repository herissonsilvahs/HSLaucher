import { View, Text, StyleSheet } from 'react-native';
import { colors, borderRadius, spacing, typography } from '../theme';
import { useAppStore } from '../store/useAppStore';

export function QuickStats() {
  const systems = useAppStore((state) => state.systems);
  const roms = useAppStore((state) => state.roms);
  const lastScanDate = useAppStore((state) => state.scan.lastScanDate);

  const stats = [
    {
      icon: '🎮',
      value: systems.length,
      label: 'Sistemas',
    },
    {
      icon: '💿',
      value: roms.length,
      label: 'Jogos',
    },
  ];

  return (
    <View style={styles.container}>
      {stats.map((stat, index) => (
        <View key={index} style={styles.statCard}>
          <Text style={styles.icon}>{stat.icon}</Text>
          <Text style={styles.value}>{stat.value}</Text>
          <Text style={styles.label}>{stat.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  icon: {
    fontSize: 24,
    marginBottom: spacing.sm,
  },
  value: {
    ...typography.h2,
    color: colors.accent.primary,
    marginBottom: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
});



