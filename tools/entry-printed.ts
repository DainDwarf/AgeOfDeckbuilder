import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** What the tool's entry, the file of that name under `tools/`, prints run under Node on those arguments. */
export function entryPrinted(entry: string, args: readonly string[]): string {
  const path = fileURLToPath(new URL(`./${entry}`, import.meta.url));
  return execFileSync(process.execPath, [path, ...args], { encoding: 'utf8' });
}
