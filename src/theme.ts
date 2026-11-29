import { Platform } from 'react-native';

// MATMI UI refresh (Figma "MATMI · UI Refresh v1"): brand blue + lime, ink outlines on a warm cream base.
export const colors = {
  white: '#FFFFFF', ink: '#111214', muted: '#6F727B', blue: '#4F63F6',
  lavender: '#EEF0FF', lime: '#DDF45A', paleLime: '#F4F9CF',
  cream: '#FAF8F2', paper: '#FFFDF7', night: '#0D0E10', caution: '#C8462F', cautionBg: '#FCEDE9',
  light: '#F3F1EA', line: '#E7E5DD', gray: '#ECEAE3', black: '#111214',
};

// Display face for headlines; the web font is loaded in app/_layout.tsx and falls back to the system font.
export const fonts = {
  display: Platform.OS === 'web' ? '"Bricolage Grotesque", Inter, system-ui, sans-serif' : undefined,
};
// Keep this a plain object (not StyleSheet.create): react-native-web applies plain objects inline,
// so it wins over the global body-font rule injected in app/_layout.tsx.
export const display = { fontFamily: fonts.display } as const;

export const dishImage = (id: string) => `/dishes/${id}.webp`;

// Dishes with a transparent render in public/dishes (3D scan renders + one AI render). Others show a plate card.
const renderedDishes = new Set(['tteokbokki', 'pho', 'pad-thai', 'nasi-goreng', 'langos', 'bibimbap']);
export const hasDishImage = (id: string) => renderedDishes.has(id);
