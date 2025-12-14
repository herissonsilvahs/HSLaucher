import { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { scanRomsDirectory } from '../../lib/scanner';
import { ensureStoragePermission } from '../../lib/permissions';
import type { SetupStackParamList } from '../../types';

export function SetupScanningScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<SetupStackParamList>>();
  const { settings, setPendingSystems, setRoms, setScanState } = useAppStore();
  
  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [spinAnim, pulseAnim]);

  useEffect(() => {
    const runScan = async () => {
      const hasPermission = await ensureStoragePermission();
      if (!hasPermission) {
        navigation.goBack();
        return;
      }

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

        setPendingSystems(filteredSystems);
        setRoms(filteredRoms);
        setScanState({
          isScanning: false,
          lastScanDate: new Date().toISOString(),
          scanErrors: result.errors,
        });

        setTimeout(() => {
          navigation.navigate('SetupReview');
        }, 500);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        setScanState({ isScanning: false, scanErrors: [errorMessage] });
        navigation.goBack();
      }
    };

    const timer = setTimeout(runScan, 800);
    return () => clearTimeout(timer);
  }, []);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      <View style={styles.header}>
        <View style={styles.stepIndicator}>
          <View style={[styles.stepDot, styles.stepDotCompleted]} />
          <View style={[styles.stepLine, styles.stepLineActive]} />
          <View style={[styles.stepDot, styles.stepDotActive]} />
          <View style={styles.stepLine} />
          <View style={styles.stepDot} />
        </View>
        <Text style={styles.stepText}>Passo 2 de 3</Text>
      </View>

      <View style={styles.content}>
        <Animated.View
          style={[
            styles.scannerContainer,
            {
              transform: [{ scale: pulseAnim }],
            },
          ]}
        >
          <Animated.Text
            style={[
              styles.scannerIcon,
              { transform: [{ rotate: spin }] },
            ]}
          >
            🔍
          </Animated.Text>
        </Animated.View>

        <Text style={styles.title}>Escaneando ROMs...</Text>
        <Text style={styles.subtitle}>
          Procurando sistemas e jogos na pasta selecionada
        </Text>

        <View style={styles.pathBox}>
          <Text style={styles.pathLabel}>Escaneando</Text>
          <Text style={styles.pathValue} numberOfLines={1}>
            {settings.romsBasePath}
          </Text>
        </View>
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
  stepDotCompleted: {
    backgroundColor: '#00ff88',
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: '#2a2a3a',
    marginHorizontal: 4,
  },
  stepLineActive: {
    backgroundColor: '#00ff88',
  },
  stepText: {
    fontSize: 13,
    color: '#666',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#12121a',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    borderWidth: 2,
    borderColor: '#00ff88',
  },
  scannerIcon: {
    fontSize: 48,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#888',
    textAlign: 'center',
    marginBottom: 40,
  },
  pathBox: {
    backgroundColor: '#12121a',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    borderWidth: 1,
    borderColor: '#1a1a24',
  },
  pathLabel: {
    fontSize: 11,
    color: '#666',
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  pathValue: {
    fontSize: 13,
    color: '#aaa',
    fontFamily: 'monospace',
  },
});

