import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { themeVariables } from '@ceao/themes';

const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');

test('styles use theme names, never fixed colours', () => {
  expect(css.match(/#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(/gi)).toBeNull();
});

test('every name used in the styles exists in the theme', () => {
  const known = new Set(themeVariables('playful').map(([name]) => name));
  const used = [...css.matchAll(/var\((--[a-z-]+)/g)].map((match) => match[1]!);
  expect(used.filter((name) => !known.has(name))).toEqual([]);
});
