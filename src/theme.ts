import { Platform } from 'react-native';

// MATMI UI v5 "Clean" (Figma "MATMI · UI v5 · Clean"): MATMI blue + lime on a light canvas, no ink outlines.
// Depth comes from fills and soft blue-tinted shadows; type is lighter; one black pill + lime arrow per screen.
export const colors = {
  white: '#FFFFFF', ink: '#17161B', muted: '#6F727B', blue: '#4F63F6', blueDeep: '#2C37B5', blueLight: '#6A79FF',
  lavender: '#EEF0FF', lilac: '#DAD9FB', periwinkle: '#B9C2FF', lime: '#DDF45A', paleLime: '#F1F8C9',
  canvas: '#F3F4F8', cream: '#F3F4F8', paper: '#FFFFFF', night: '#0D0E10', caution: '#C8462F', cautionBg: '#FFF1EA',
  light: '#F3F4F8', line: '#E6E8F0', gray: '#ECEEF4', black: '#17161B',
};

// Poppins is loaded in app/_layout.tsx; system fonts stand in until it arrives.
export const fonts = {
  display: Platform.OS === 'web' ? 'Poppins, system-ui, -apple-system, "Segoe UI", sans-serif' : undefined,
};
// Keep this a plain object (not StyleSheet.create): react-native-web applies plain objects inline,
// so it wins over the global body-font rule injected in app/_layout.tsx.
export const display = { fontFamily: fonts.display } as const;

/** Soft blue-tinted shadow that replaces the v3 ink outline. */
export const soft = { shadowColor: '#3A44A8', shadowOpacity: 0.09, shadowRadius: 22, shadowOffset: { width: 0, height: 8 } } as const;
export const softSmall = { shadowColor: '#3A44A8', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } } as const;

// Screen backgrounds. The tone names are kept from v3 so screens don't need to change their props.
export const backgrounds = {
  blue: { backgroundColor: colors.white } as object,
  lavender: { backgroundColor: colors.canvas } as object,
  scanner: { backgroundColor: colors.canvas } as object,
  cream: { backgroundColor: colors.canvas } as object,
  white: { backgroundColor: colors.white } as object,
};

/** Round "liquid" backdrop for a dish: stacked radial blobs in blue, periwinkle and lime. */
const liquids = [
  'radial-gradient(circle at 20% 80%, #DDF45A 0%, rgba(221,244,90,0) 55%), radial-gradient(circle at 85% 70%, #6F7DFF 0%, rgba(111,125,255,0) 55%), radial-gradient(circle at 35% 15%, #FFFFFF 0%, rgba(255,255,255,0) 45%), #C8D0FF',
  'radial-gradient(circle at 20% 80%, #EAF7A8 0%, rgba(234,247,168,0) 50%), radial-gradient(circle at 85% 30%, #8C97FF 0%, rgba(140,151,255,0) 50%), radial-gradient(circle at 40% 20%, #FFFFFF 0%, rgba(255,255,255,0) 40%), #DDE2FF',
  'radial-gradient(circle at 20% 30%, #A9B4FF 0%, rgba(169,180,255,0) 55%), radial-gradient(circle at 80% 80%, #DDF45A 0%, rgba(221,244,90,0) 50%), radial-gradient(circle at 60% 15%, #FFFFFF 0%, rgba(255,255,255,0) 40%), #E8F6B0',
];
export const liquid = (seed = 0) => ({ backgroundColor: '#C8D0FF', backgroundImage: liquids[Math.abs(seed) % liquids.length] } as object);
export const liquidFor = (id: string) => liquid([...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0));

export const dishImage = (id: string) => `/dishes/${id}.webp`;

// Dishes with a transparent render in public/dishes (3D scan renders + one AI render). Others show a plate card.
const renderedDishes = new Set(['tteokbokki', 'pho', 'pad-thai', 'nasi-goreng', 'langos', 'bibimbap']);
export const hasDishImage = (id: string) => renderedDishes.has(id);

export const countryTint: Record<string, string> = { 'South Korea': '#FFE1DA', Vietnam: '#FFF1C9', Thailand: '#DDF0FF', Indonesia: '#FFE6C7', Hungary: '#E3F5D8' };
export const countryCode: Record<string, string> = { 'South Korea': 'KR', Vietnam: 'VN', Thailand: 'TH', Indonesia: 'ID', Hungary: 'HU' };
