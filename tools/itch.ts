import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'vite';
import { filesUnder } from './files-under.ts';
import { limitsPassed } from './itch-limits.ts';
import { buildVersion } from './version.ts';

const version = buildVersion();

await build({ base: './' });

const passed = limitsPassed(
  filesUnder('dist').map((path) => ({ path, bytes: statSync(join('dist', path)).size })),
);
if (passed.length > 0) {
  for (const limit of passed) console.error(limit);
  process.exitCode = 1;
} else {
  execFileSync(
    'butler',
    ['push', 'dist', 'daindwarf/age-of-deckbuilder:html', '--userversion', version],
    { stdio: 'inherit' },
  );
}
