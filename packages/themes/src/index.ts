// A theme is only a set of named values. Components use the names, never fixed colours.
export interface Theme {
  background: string; surface: string; text: string; textSoft: string;
  action: string; actionHover: string; onAction: string;
  highlight: string; onHighlight: string;
  good: string; goodSurface: string; bad: string; badSurface: string;
  font: string; corner: string; cornerSmall: string; motion: string;
}

export const themes = {
  playful: {
    background: '#e6eeff', surface: '#ffffff', text: '#1a1f4d', textSoft: '#555b85',
    action: '#2b45e0', actionHover: '#1f36bd', onAction: '#ffffff',
    highlight: '#ffca3a', onHighlight: '#1a1f4d',
    good: '#17694a', goodSurface: '#d9f2e5', bad: '#b02a21', badSurface: '#fde5e2',
    font: 'ui-rounded, "SF Pro Rounded", "Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif',
    corner: '22px', cornerSmall: '16px', motion: '200ms',
  },
} satisfies Record<string, Theme>;

export type ThemeName = keyof typeof themes;

/** Turns `textSoft` into `--text-soft`, and so on. */
export function themeVariables(name: ThemeName): [string, string][] {
  return Object.entries(themes[name]).map(([key, value]) => [
    `--${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, value,
  ]);
}
