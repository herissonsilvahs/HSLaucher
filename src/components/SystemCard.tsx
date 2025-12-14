import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import type { System } from '../types';
import { useAppStore } from '../store/useAppStore';

interface SystemCardProps {
  system: System;
  onPress?: () => void;
  customIcon?: string;
}

const SYSTEM_EMOJIS: Record<string, string> = {
  nes: '🎮', snes: '🕹️', n64: '🎲', gb: '🟢', gbc: '🔵', gba: '🟣',
  nds: '📱', genesis: '⚡', sms: '🔴', gg: '🟡', saturn: '🪐',
  dreamcast: '💿', psx: '💠', psp: '📀', atari2600: '🕹️', atari7800: '🎰',
  lynx: '🐱', neogeo: '👊', arcade: '🕹️', pce: '⚪', ngp: '🎮',
  wonderswan: '🦢', dos: '💾', scummvm: '🏴‍☠️',
};

export function SystemCard({ system, onPress, customIcon }: SystemCardProps) {
  const getRomCount = useAppStore((state) => state.getRomCount);
  const romCount = getRomCount(system.id);
  const emoji = SYSTEM_EMOJIS[system.id] || '🎮';

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        {customIcon ? (
          <Image source={{ uri: customIcon }} style={styles.customIcon} />
        ) : (
          <Text style={styles.iconText}>{emoji}</Text>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {system.name}
        </Text>
        <Text style={styles.romCount}>
          {romCount} {romCount === 1 ? 'ROM' : 'ROMs'}
        </Text>
      </View>

      <View style={styles.arrow}>
        <Text style={styles.arrowText}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a24',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a3a',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#252532',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconText: {
    fontSize: 24,
  },
  customIcon: {
    width: 48,
    height: 48,
    borderRadius: 10,
  },
  info: {
    flex: 1,
    marginLeft: 14,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  romCount: {
    fontSize: 13,
    color: '#888',
  },
  arrow: {
    marginLeft: 8,
  },
  arrowText: {
    fontSize: 24,
    color: '#555',
    fontWeight: '300',
  },
});
