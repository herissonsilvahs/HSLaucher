import RNFS from 'react-native-fs';
import type { System, Rom } from '../types';
import {
  findSystemByFolderName,
  createSystemFromDefinition,
  isRomFile,
} from './systems';

export interface ScanResult {
  systems: System[];
  roms: Rom[];
  errors: string[];
}

export async function scanRomsDirectory(basePath: string): Promise<ScanResult> {
  const systems: System[] = [];
  const roms: Rom[] = [];
  const errors: string[] = [];

  try {
    const exists = await RNFS.exists(basePath);
    if (!exists) {
      errors.push(`Pasta não encontrada: ${basePath}`);
      return { systems, roms, errors };
    }

    const items = await RNFS.readDir(basePath);
    const directories = items.filter((item) => item.isDirectory());

    for (const dir of directories) {
      const systemDefinition = findSystemByFolderName(dir.name);

      if (systemDefinition) {
        const system = createSystemFromDefinition(systemDefinition, dir.path);
        systems.push(system);

        try {
          const systemRoms = await scanSystemRoms(system);
          roms.push(...systemRoms);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          errors.push(`Erro ao escanear ${system.name}: ${errorMessage}`);
        }
      }
    }

    return { systems, roms, errors };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    errors.push(`Erro ao acessar pasta base: ${errorMessage}`);
    return { systems, roms, errors };
  }
}

async function scanSystemRoms(system: System): Promise<Rom[]> {
  const roms: Rom[] = [];

  const items = await RNFS.readDir(system.romsPath);
  const files = items.filter((item) => item.isFile());

  for (const file of files) {
    if (isRomFile(file.name, system.id)) {
      const extension = getFileExtension(file.name);
      const romName = getCleanRomName(file.name);

      roms.push({
        id: `${system.id}_${file.name}`,
        name: romName,
        path: file.path,
        systemId: system.id,
        extension,
      });
    }
  }

  return roms;
}

function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot === -1) return '';
  return filename.substring(lastDot).toLowerCase();
}

function getCleanRomName(filename: string): string {
  let name = filename;
  
  const lastDot = name.lastIndexOf('.');
  if (lastDot !== -1) {
    name = name.substring(0, lastDot);
  }

  name = name
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*\[[^\]]*\]/g, '')
    .trim();

  return name || filename;
}

export async function countRomsInSystem(systemPath: string, systemId: string): Promise<number> {
  try {
    const exists = await RNFS.exists(systemPath);
    if (!exists) return 0;

    const items = await RNFS.readDir(systemPath);
    const files = items.filter((item) => item.isFile());

    let count = 0;
    for (const file of files) {
      if (isRomFile(file.name, systemId)) {
        count++;
      }
    }

    return count;
  } catch {
    return 0;
  }
}

export async function getDirectorySize(path: string): Promise<number> {
  try {
    const stat = await RNFS.stat(path);
    return stat.size;
  } catch {
    return 0;
  }
}

