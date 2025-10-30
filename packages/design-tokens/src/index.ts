export type ThemeName = "light" | "dark";

export type ColorToken =
  | "background"
  | "foreground"
  | "primary"
  | "primary-foreground"
  | "muted"
  | "muted-foreground"
  | "accent"
  | "accent-foreground"
  | "destructive"
  | "destructive-foreground"
  | "border"
  | "input"
  | "ring";

export type RadiusToken = "sm" | "md" | "lg" | "xl";

export const radii: Record<RadiusToken, string> = {
  sm: "0.5rem",
  md: "0.75rem",
  lg: "1rem",
  xl: "1.5rem"
};

export const lightTheme: Record<ColorToken, string> & {
  "surface-glass-start": string;
  "surface-glass-end": string;
} = {
  background: "220 38% 98%",
  foreground: "224 14% 16%",
  primary: "258 90% 66%",
  "primary-foreground": "0 0% 100%",
  muted: "220 14% 92%",
  "muted-foreground": "224 14% 36%",
  accent: "199 85% 65%",
  "accent-foreground": "210 40% 14%",
  destructive: "0 72% 56%",
  "destructive-foreground": "0 0% 100%",
  border: "222 25% 84%",
  input: "222 25% 84%",
  ring: "258 90% 66%",
  "surface-glass-start": "210 50% 100%",
  "surface-glass-end": "210 40% 92%"
};

export const darkTheme: Record<ColorToken, string> & {
  "surface-glass-start": string;
  "surface-glass-end": string;
} = {
  background: "222 47% 8%",
  foreground: "210 40% 96%",
  primary: "258 93% 68%",
  "primary-foreground": "0 0% 100%",
  muted: "222 36% 12%",
  "muted-foreground": "213 27% 78%",
  accent: "199 100% 60%",
  "accent-foreground": "210 40% 10%",
  destructive: "0 72% 60%",
  "destructive-foreground": "0 0% 100%",
  border: "218 32% 17%",
  input: "218 32% 17%",
  ring: "258 93% 68%",
  "surface-glass-start": "224 45% 18%",
  "surface-glass-end": "224 47% 12%"
};

export const typography = {
  fonts: {
    sans: "'Inter', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace"
  }
};

export const spacing = {
  gutter: "2.5rem",
  section: "4rem"
};

export const shadows = {
  glow: "0 20px 60px -20px rgba(88, 86, 214, 0.55)",
  glass: "0 12px 45px -18px rgba(15, 23, 42, 0.35)"
};

export const tokens = {
  radii,
  spacing,
  typography,
  themes: {
    light: lightTheme,
    dark: darkTheme
  }
};

export const themeNames: ThemeName[] = ["light", "dark"];

export function getThemeTokens(theme: ThemeName) {
  return tokens.themes[theme];
}
