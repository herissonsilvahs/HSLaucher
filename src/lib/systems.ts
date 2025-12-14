import type { System } from '../types';

export interface SystemDefinition {
  id: string;
  name: string;
  folderNames: string[];
  extensions: string[];
  retroarchCore?: string;
}

export const KNOWN_SYSTEMS: SystemDefinition[] = [
  {
    id: 'nes',
    name: 'Nintendo Entertainment System',
    folderNames: ['nes', 'famicom', 'fc'],
    extensions: ['.nes', '.zip', '.7z'],
    retroarchCore: 'fceumm',
  },
  {
    id: 'snes',
    name: 'Super Nintendo',
    folderNames: ['snes', 'sfc', 'supernintendo', 'super nintendo'],
    extensions: ['.smc', '.sfc', '.zip', '.7z'],
    retroarchCore: 'snes9x',
  },
  {
    id: 'n64',
    name: 'Nintendo 64',
    folderNames: ['n64', 'nintendo64', 'nintendo 64'],
    extensions: ['.n64', '.z64', '.v64', '.zip', '.7z'],
    retroarchCore: 'mupen64plus_next',
  },
  {
    id: 'gb',
    name: 'Game Boy',
    folderNames: ['gb', 'gameboy', 'game boy'],
    extensions: ['.gb', '.zip', '.7z'],
    retroarchCore: 'gambatte',
  },
  {
    id: 'gbc',
    name: 'Game Boy Color',
    folderNames: ['gbc', 'gameboycolor', 'game boy color'],
    extensions: ['.gbc', '.zip', '.7z'],
    retroarchCore: 'gambatte',
  },
  {
    id: 'gba',
    name: 'Game Boy Advance',
    folderNames: ['gba', 'gameboyadvance', 'game boy advance'],
    extensions: ['.gba', '.zip', '.7z'],
    retroarchCore: 'mgba',
  },
  {
    id: 'nds',
    name: 'Nintendo DS',
    folderNames: ['nds', 'ds', 'nintendods', 'nintendo ds'],
    extensions: ['.nds', '.zip', '.7z'],
    retroarchCore: 'desmume',
  },
  {
    id: 'genesis',
    name: 'Sega Genesis / Mega Drive',
    folderNames: ['genesis', 'megadrive', 'mega drive', 'md'],
    extensions: ['.md', '.gen', '.bin', '.zip', '.7z'],
    retroarchCore: 'genesis_plus_gx',
  },
  {
    id: 'sms',
    name: 'Sega Master System',
    folderNames: ['sms', 'mastersystem', 'master system'],
    extensions: ['.sms', '.zip', '.7z'],
    retroarchCore: 'genesis_plus_gx',
  },
  {
    id: 'gg',
    name: 'Sega Game Gear',
    folderNames: ['gg', 'gamegear', 'game gear'],
    extensions: ['.gg', '.zip', '.7z'],
    retroarchCore: 'genesis_plus_gx',
  },
  {
    id: 'saturn',
    name: 'Sega Saturn',
    folderNames: ['saturn', 'segasaturn', 'sega saturn'],
    extensions: ['.cue', '.iso', '.chd', '.zip'],
    retroarchCore: 'yabasanshiro',
  },
  {
    id: 'dreamcast',
    name: 'Sega Dreamcast',
    folderNames: ['dreamcast', 'dc'],
    extensions: ['.cdi', '.gdi', '.chd', '.cue'],
    retroarchCore: 'flycast',
  },
  {
    id: 'psx',
    name: 'PlayStation',
    folderNames: ['psx', 'ps1', 'playstation', 'psone'],
    extensions: ['.bin', '.cue', '.iso', '.pbp', '.chd'],
    retroarchCore: 'pcsx_rearmed',
  },
  {
    id: 'psp',
    name: 'PlayStation Portable',
    folderNames: ['psp', 'playstationportable'],
    extensions: ['.iso', '.cso', '.pbp'],
    retroarchCore: 'ppsspp',
  },
  {
    id: 'atari2600',
    name: 'Atari 2600',
    folderNames: ['atari2600', 'atari 2600', '2600'],
    extensions: ['.a26', '.bin', '.zip', '.7z'],
    retroarchCore: 'stella',
  },
  {
    id: 'atari7800',
    name: 'Atari 7800',
    folderNames: ['atari7800', 'atari 7800', '7800'],
    extensions: ['.a78', '.bin', '.zip', '.7z'],
    retroarchCore: 'prosystem',
  },
  {
    id: 'lynx',
    name: 'Atari Lynx',
    folderNames: ['lynx', 'atarilynx', 'atari lynx'],
    extensions: ['.lnx', '.zip', '.7z'],
    retroarchCore: 'handy',
  },
  {
    id: 'neogeo',
    name: 'Neo Geo',
    folderNames: ['neogeo', 'neo geo', 'ng'],
    extensions: ['.zip', '.7z'],
    retroarchCore: 'fbneo',
  },
  {
    id: 'arcade',
    name: 'Arcade',
    folderNames: ['arcade', 'mame', 'fba', 'fbneo'],
    extensions: ['.zip', '.7z'],
    retroarchCore: 'fbneo',
  },
  {
    id: 'pce',
    name: 'PC Engine / TurboGrafx-16',
    folderNames: ['pce', 'pcengine', 'pc engine', 'tg16', 'turbografx'],
    extensions: ['.pce', '.cue', '.chd', '.zip', '.7z'],
    retroarchCore: 'mednafen_pce',
  },
  {
    id: 'ngp',
    name: 'Neo Geo Pocket',
    folderNames: ['ngp', 'neogeopocket', 'neo geo pocket'],
    extensions: ['.ngp', '.ngc', '.zip', '.7z'],
    retroarchCore: 'mednafen_ngp',
  },
  {
    id: 'wonderswan',
    name: 'WonderSwan',
    folderNames: ['wonderswan', 'ws', 'wswan'],
    extensions: ['.ws', '.wsc', '.zip', '.7z'],
    retroarchCore: 'mednafen_wswan',
  },
  {
    id: 'dos',
    name: 'DOS',
    folderNames: ['dos', 'msdos', 'pc'],
    extensions: ['.exe', '.com', '.bat', '.conf'],
    retroarchCore: 'dosbox_pure',
  },
  {
    id: 'scummvm',
    name: 'ScummVM',
    folderNames: ['scummvm', 'scumm'],
    extensions: ['.scummvm'],
    retroarchCore: 'scummvm',
  },
];

export function findSystemByFolderName(folderName: string): SystemDefinition | undefined {
  const normalizedName = folderName.toLowerCase().trim();
  return KNOWN_SYSTEMS.find((system) =>
    system.folderNames.some((name) => name.toLowerCase() === normalizedName)
  );
}

export function getSystemExtensions(systemId: string): string[] {
  const system = KNOWN_SYSTEMS.find((s) => s.id === systemId);
  return system?.extensions ?? [];
}

export function isRomFile(filename: string, systemId: string): boolean {
  const extensions = getSystemExtensions(systemId);
  const lowerFilename = filename.toLowerCase();
  return extensions.some((ext) => lowerFilename.endsWith(ext.toLowerCase()));
}

export function createSystemFromDefinition(
  definition: SystemDefinition,
  romsPath: string
): System {
  return {
    id: definition.id,
    name: definition.name,
    extensions: definition.extensions,
    romsPath,
  };
}

