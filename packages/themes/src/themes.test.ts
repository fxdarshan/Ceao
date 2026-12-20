import { expect, test } from 'vitest';
import { themes, themeVariables, type Theme } from './index.ts';

function brightness(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [low, high] = [brightness(a), brightness(b)].sort((x, y) => x - y) as [number, number];
  return (high + 0.05) / (low + 0.05);
}
const pairs: [keyof Theme, keyof Theme][] = [
  ['text', 'background'], ['text', 'surface'], ['textSoft', 'background'], ['textSoft', 'surface'],
  ['onAction', 'action'], ['onAction', 'actionHover'], ['onHighlight', 'highlight'],
  ['good', 'goodSurface'], ['bad', 'badSurface'],
];

test.each(Object.entries(themes))('%s: text is readable', (_name, theme) => {
  for (const [front, back] of pairs) {
    expect(contrast(theme[front], theme[back]), `${front} on ${back}`).toBeGreaterThanOrEqual(4.5);
  }
});

test('names become CSS variables', () => {
  expect(Object.fromEntries(themeVariables('playful'))['--text-soft']).toBe(themes.playful.textSoft);
});
