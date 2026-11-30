import { Platform } from 'react-native';

// MATMI UI v3 (Figma "MATMI · UI Refresh v3 · Explorer × MATMI"): the Explorer card layout on MATMI's own identity —
// brand blue + lime, ink outlines from the logo's line art, Poppins type.
export const colors = {
  white: '#FFFFFF', ink: '#111214', muted: '#6F727B', blue: '#4F63F6', blueDeep: '#2C37B5', blueLight: '#6A79FF',
  lavender: '#EEF0FF', periwinkle: '#B9C2FF', lime: '#DDF45A', paleLime: '#F4F9CF',
  cream: '#FAF8F2', paper: '#FFFDF7', night: '#0D0E10', caution: '#C8462F', cautionBg: '#FCEDE9',
  light: '#F3F1EA', line: '#E7E5DD', gray: '#ECEAE3', black: '#111214',
};

// Poppins is loaded in app/_layout.tsx; system fonts stand in until it arrives.
export const fonts = {
  display: Platform.OS === 'web' ? 'Poppins, system-ui, -apple-system, "Segoe UI", sans-serif' : undefined,
};
// Keep this a plain object (not StyleSheet.create): react-native-web applies plain objects inline,
// so it wins over the global body-font rule injected in app/_layout.tsx.
export const display = { fontFamily: fonts.display } as const;

// Screen backgrounds. react-native-web accepts CSS gradients through backgroundImage.
export const backgrounds = {
  blue: { backgroundColor: colors.blue, backgroundImage: 'linear-gradient(180deg, #6A79FF 0%, #4F63F6 45%, #2C37B5 100%)' } as object,
  lavender: { backgroundColor: colors.lavender, backgroundImage: 'linear-gradient(180deg, #EEF0FF 0%, #B9C2FF 100%)' } as object,
  scanner: { backgroundColor: colors.blue, backgroundImage: 'linear-gradient(180deg, #4F63F6 0%, #1E2690 100%)' } as object,
  cream: { backgroundColor: colors.cream } as object,
};

export const dishImage = (id: string) => `/dishes/${id}.webp`;

// Dishes with a transparent render in public/dishes (3D scan renders + one AI render). Others show a plate card.
const renderedDishes = new Set(['tteokbokki', 'pho', 'pad-thai', 'nasi-goreng', 'langos', 'bibimbap']);
export const hasDishImage = (id: string) => renderedDishes.has(id);

export const countryTint: Record<string, string> = { 'South Korea': '#FFE1DA', Vietnam: '#FFF1C9', Thailand: '#DDF0FF', Indonesia: '#FFE6C7', Hungary: '#E3F5D8' };
export const countryCode: Record<string, string> = { 'South Korea': 'KR', Vietnam: 'VN', Thailand: 'TH', Indonesia: 'ID', Hungary: 'HU' };
