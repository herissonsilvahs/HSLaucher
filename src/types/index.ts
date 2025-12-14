export interface System {
  id: string;
  name: string;
  extensions: string[];
  romsPath: string;
  icon?: string;
  customIcon?: string;
  isCustom?: boolean;
}

export interface Rom {
  id: string;
  name: string;
  path: string;
  systemId: string;
  extension: string;
}

export interface AppSettings {
  romsBasePath: string;
  setupCompleted: boolean;
  theme: 'dark' | 'light';
  blacklistedSystems: string[];
  customSystemIcons: Record<string, string>;
  viewMode: 'grid' | 'list';
}

export type SetupStep = 'folder' | 'scanning' | 'review';

export type RootStackParamList = {
  SetupWizard: undefined;
  Home: undefined;
  SystemRoms: { systemId: string };
};

export type SetupStackParamList = {
  SetupFolder: undefined;
  SetupScanning: undefined;
  SetupReview: undefined;
};
