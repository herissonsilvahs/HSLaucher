import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppSettings, System, Rom } from '../types';

interface ScanState {
  isScanning: boolean;
  lastScanDate: string | null;
  scanErrors: string[];
}

interface AppState {
  settings: AppSettings;
  systems: System[];
  roms: Rom[];
  isLoading: boolean;
  isHydrated: boolean;
  scan: ScanState;
  pendingSystems: System[];

  setRomsPath: (path: string) => void;
  completeSetup: () => void;
  setSystems: (systems: System[]) => void;
  setRoms: (roms: Rom[]) => void;
  setLoading: (loading: boolean) => void;
  setHydrated: (hydrated: boolean) => void;
  resetSettings: () => void;
  setScanState: (scanState: Partial<ScanState>) => void;
  updateScanResults: (systems: System[], roms: Rom[], errors: string[]) => void;
  getRomsBySystem: (systemId: string) => Rom[];
  getRomCount: (systemId: string) => number;
  
  setPendingSystems: (systems: System[]) => void;
  addToBlacklist: (systemId: string) => void;
  removeFromBlacklist: (systemId: string) => void;
  isBlacklisted: (systemId: string) => boolean;
  setCustomIcon: (systemId: string, iconPath: string) => void;
  removeCustomIcon: (systemId: string) => void;
  addCustomSystem: (system: System) => void;
  removeSystem: (systemId: string) => void;
  confirmPendingSystems: () => void;
}

const defaultSettings: AppSettings = {
  romsBasePath: '',
  setupCompleted: false,
  theme: 'dark',
  blacklistedSystems: [],
  customSystemIcons: {},
  viewMode: 'grid',
};

const defaultScanState: ScanState = {
  isScanning: false,
  lastScanDate: null,
  scanErrors: [],
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,
      systems: [],
      roms: [],
      isLoading: false,
      isHydrated: false,
      scan: defaultScanState,
      pendingSystems: [],

      setRomsPath: (path: string) =>
        set((state) => ({
          settings: { ...state.settings, romsBasePath: path },
        })),

      completeSetup: () =>
        set((state) => ({
          settings: { ...state.settings, setupCompleted: true },
        })),

      setSystems: (systems: System[]) => set({ systems }),

      setRoms: (roms: Rom[]) => set({ roms }),

      setLoading: (loading: boolean) => set({ isLoading: loading }),

      setHydrated: (hydrated: boolean) => set({ isHydrated: hydrated }),

      resetSettings: () =>
        set({
          settings: defaultSettings,
          systems: [],
          roms: [],
          scan: defaultScanState,
          pendingSystems: [],
        }),

      setScanState: (scanState: Partial<ScanState>) =>
        set((state) => ({
          scan: { ...state.scan, ...scanState },
        })),

      updateScanResults: (systems: System[], roms: Rom[], errors: string[]) =>
        set({
          systems,
          roms,
          scan: {
            isScanning: false,
            lastScanDate: new Date().toISOString(),
            scanErrors: errors,
          },
        }),

      getRomsBySystem: (systemId: string) => {
        const state = get();
        return state.roms.filter((rom) => rom.systemId === systemId);
      },

      getRomCount: (systemId: string) => {
        const state = get();
        return state.roms.filter((rom) => rom.systemId === systemId).length;
      },

      setPendingSystems: (systems: System[]) => set({ pendingSystems: systems }),

      addToBlacklist: (systemId: string) =>
        set((state) => ({
          settings: {
            ...state.settings,
            blacklistedSystems: [...state.settings.blacklistedSystems, systemId],
          },
          pendingSystems: state.pendingSystems.filter((s) => s.id !== systemId),
        })),

      removeFromBlacklist: (systemId: string) =>
        set((state) => ({
          settings: {
            ...state.settings,
            blacklistedSystems: state.settings.blacklistedSystems.filter(
              (id) => id !== systemId
            ),
          },
        })),

      isBlacklisted: (systemId: string) => {
        const state = get();
        return state.settings.blacklistedSystems.includes(systemId);
      },

      setCustomIcon: (systemId: string, iconPath: string) =>
        set((state) => ({
          settings: {
            ...state.settings,
            customSystemIcons: {
              ...state.settings.customSystemIcons,
              [systemId]: iconPath,
            },
          },
        })),

      removeCustomIcon: (systemId: string) =>
        set((state) => {
          const { [systemId]: _, ...rest } = state.settings.customSystemIcons;
          return {
            settings: {
              ...state.settings,
              customSystemIcons: rest,
            },
          };
        }),

      addCustomSystem: (system: System) =>
        set((state) => ({
          pendingSystems: [...state.pendingSystems, { ...system, isCustom: true }],
        })),

      removeSystem: (systemId: string) =>
        set((state) => ({
          pendingSystems: state.pendingSystems.filter((s) => s.id !== systemId),
        })),

      confirmPendingSystems: () =>
        set((state) => ({
          systems: state.pendingSystems,
        })),
    }),
    {
      name: 'hslaucher-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        settings: state.settings,
        systems: state.systems,
        roms: state.roms,
        scan: {
          lastScanDate: state.scan.lastScanDate,
          scanErrors: [],
          isScanning: false,
        },
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          if (!state.settings.blacklistedSystems) {
            state.settings.blacklistedSystems = [];
          }
          if (!state.settings.customSystemIcons) {
            state.settings.customSystemIcons = {};
          }
          state.setHydrated(true);
        }
      },
    }
  )
);
