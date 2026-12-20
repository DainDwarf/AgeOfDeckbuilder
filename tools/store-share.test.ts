import { expect, test } from 'vitest';
import { askedPainted, namedOf } from '../src/ui/named-files';
import { storeHeld } from './store-share';

const PACKS: Readonly<Record<string, readonly string[]>> = {
  'store/kit': ['panel.png', 'banner.png', 'spare.png', 'License.txt'],
  'store/icons': ['sword.svg', 'shield.svg', 'readme.md'],
  'store/stone': ['marble.jpg', 'licence.txt'],
  'store/fonts': ['face.woff2', 'OFL.txt'],
  'store/sfx': ['click.ogg', 'other.ogg', 'LICENSE'],
};

test('a build holds what its game asks for once its textures are painted ahead, a file another list names among it, and the papers of every pack the game names a file from, a pack drawn into a sheet whole among them', () => {
  const named = namedOf({
    sheets: [
      { key: 'kit', files: ['store/kit/panel.png', 'store/kit/banner.png'], side: 64 },
      {
        key: 'icons',
        files: [],
        rasterised: { files: ['store/icons/sword.svg'], side: 16 },
        side: 64,
      },
    ],
    wholes: [
      { key: 'menu', file: 'store/kit/banner.png' },
      { key: 'marble', file: 'store/stone/marble.jpg' },
    ],
    fonts: [{ file: 'store/fonts/face.woff2', weight: '400' }],
    others: ['store/sfx/click.ogg'],
  });
  const asked = askedPainted(named, new Set(['kit', 'icons', 'marble']));

  expect(asked).toEqual(
    new Set(['store/kit/banner.png', 'store/fonts/face.woff2', 'store/sfx/click.ogg']),
  );
  expect(storeHeld(named.files, asked, (pack) => PACKS[pack])).toEqual(
    new Set([
      ...asked,
      'store/kit/License.txt',
      'store/icons/readme.md',
      'store/stone/licence.txt',
      'store/fonts/OFL.txt',
      'store/sfx/LICENSE',
    ]),
  );
});
