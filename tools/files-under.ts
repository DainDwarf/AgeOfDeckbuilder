import { readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Every file under a folder, at any depth, by its path from the folder with `/` between its parts. */
export function filesUnder(folder: string): string[] {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)).replaceAll('\\', '/'));
}
