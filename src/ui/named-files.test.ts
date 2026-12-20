import { expect, test } from 'vitest';
import { addressesOf } from './named-files';

test('the game asks for a file it names, and refuses to ask for one it does not name', () => {
  const at = addressesOf(new Set(['store/pack/named.png']));

  expect(() => at('store/pack/named.png')).not.toThrow();
  expect(() => at('store/pack/unnamed.png')).toThrow(
    'the game names no file store/pack/unnamed.png',
  );
});
