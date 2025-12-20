import { useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  Image,
  Animated,
} from 'react-native';
import { colors, borderRadius, spacing, typography } from '../theme';
import type { System } from '../types';
import { useAppStore } from '../store/useAppStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.75;
const CARD_SPACING = spacing.lg;

interface SystemCarouselProps {
  systems: System[];
  onSystemPress: (system: System) => void;
}

const SYSTEM_BACKGROUNDS: Record<string, string[]> = {
  nes: ['#c41e3a', '#8b0000'],
  snes: ['#5c5c8a', '#3d3d5c'],
  n64: ['#006400', '#004d00'],
  gb: ['#8bac0f', '#306230'],
  gbc: ['#6a5acd', '#483d8b'],
  gba: ['#4169e1', '#27408b'],
  nds: ['#2f4f4f', '#1a2f2f'],
  genesis: ['#1a1a2e', '#0f0f1a'],
  psx: ['#2c3e50', '#1a252f'],
  psp: ['#34495e', '#2c3e50'],
  arcade: ['#8b4513', '#654321'],
  neogeo: ['#ffd700', '#b8860b'],
  dreamcast: ['#ff6600', '#cc5200'],
  saturn: ['#4a4a4a', '#2d2d2d'],
};

const SYSTEM_EMOJIS: Record<string, string> = {
  nes: '🎮', snes: '🕹️', n64: '🎲', gb: '🟢', gbc: '🔵', gba: '🟣',
  nds: '📱', genesis: '⚡', sms: '🔴', gg: '🟡', saturn: '🪐',
  dreamcast: '💿', psx: '💠', psp: '📀', atari2600: '🕹️', atari7800: '🎰',
  lynx: '🐱', neogeo: '👊', arcade: '🕹️', pce: '⚪', ngp: '🎮',
  wonderswan: '🦢', dos: '💾', scummvm: '🏴‍☠️',
};

export function SystemCarousel({ systems, onSystemPress }: SystemCarouselProps) {
  const scrollX = useRef(new Animated.Value(0)).current;
  const getRomCount = useAppStore((state) => state.getRomCount);
  const customIcons = useAppStore((state) => state.settings.customSystemIcons);

  const renderItem = useCallback(({ item, index }: { item: System; index: number }) => {
    const inputRange = [
      (index - 1) * (CARD_WIDTH + CARD_SPACING),
      index * (CARD_WIDTH + CARD_SPACING),
      (index + 1) * (CARD_WIDTH + CARD_SPACING),
    ];

    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.9, 1, 0.9],
      extrapolate: 'clamp',
    });

    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.6, 1, 0.6],
      extrapolate: 'clamp',
    });

    const romCount = getRomCount(item.id);
    const bgColors = SYSTEM_BACKGROUNDS[item.id] || ['#2a2a3a', '#1a1a24'];
    const emoji = SYSTEM_EMOJIS[item.id] || '🎮';
    const customIcon = customIcons?.[item.id];

    return (
      <Animated.View
        style={[
          styles.cardContainer,
          { transform: [{ scale }], opacity },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.card,
            { backgroundColor: bgColors[0] },
          ]}
          onPress={() => onSystemPress(item)}
          activeOpacity={0.9}
        >
          <View style={[styles.cardGradient, { backgroundColor: bgColors[1] }]} />
          
          <View style={styles.cardContent}>
            <View style={styles.iconContainer}>
              {customIcon ? (
                <Image source={{ uri: customIcon }} style={styles.customIcon} />
              ) : (
                <Text style={styles.emoji}>{emoji}</Text>
              )}
            </View>

            <View style={styles.textContainer}>
              <Text style={styles.systemName} numberOfLines={2}>
                {item.name}
              </Text>
              <View style={styles.statsRow}>
                <View style={styles.statBadge}>
                  <Text style={styles.statValue}>{romCount}</Text>
                  <Text style={styles.statLabel}>
                    {romCount === 1 ? 'jogo' : 'jogos'}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.playButton}>
              <Text style={styles.playIcon}>▶</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  }, [scrollX, getRomCount, customIcons, onSystemPress]);

  if (systems.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Animated.FlatList
        data={systems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + CARD_SPACING}
        decelerationRate="fast"
        contentContainerStyle={styles.listContent}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.lg,
  },
  listContent: {
    paddingHorizontal: (SCREEN_WIDTH - CARD_WIDTH) / 2,
  },
  cardContainer: {
    width: CARD_WIDTH,
    marginRight: CARD_SPACING,
  },
  card: {
    height: 200,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    opacity: 0.8,
  },
  cardContent: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  emoji: {
    fontSize: 32,
  },
  customIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  systemName: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  statValue: {
    ...typography.caption,
    color: colors.accent.primary,
    fontWeight: '700',
  },
  statLabel: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  playButton: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accent.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  playIcon: {
    color: colors.text.inverse,
    fontSize: 18,
    marginLeft: 2,
  },
});



