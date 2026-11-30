import { useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import { colors as c, soft } from '../theme';

const logoPath = '/brand/matmi-logo.webp';

export function MatmiLogo({ size = 252 }: { size?: number }) {
  const [failed, setFailed] = useState(false);
  if (Platform.OS !== 'web' || failed) return <Text accessibilityLabel="MATMI" style={s.fallback}>MATMI</Text>;
  return <Image source={{ uri: logoPath }} accessibilityLabel="MATMI" resizeMode="contain" onError={() => setFailed(true)} style={{ width: size, height: size }} />;
}

// Crop windows on the logo artwork (fractions of the square image).
// "bowl": the ramen bowl with "Taste The World"; "tight": the bowl alone, for small sizes.
const crops = {
  bowl: { x: 0.07, y: 0.22, w: 0.86, h: 0.7 },
  tight: { x: 0.19, y: 0.26, w: 0.62, h: 0.5 },
} as const;

/** The ramen-bowl emblem from the MATMI logo on a white disc with a soft shadow (v5 hero mark). */
export function LogoEmblem({ size = 240, crop = 'bowl', padding }: { size?: number; crop?: keyof typeof crops; padding?: number }) {
  const box = crops[crop];
  const pad = padding ?? Math.round(size * 0.05);
  const w = size - pad * 2;
  const h = Math.round(w * box.h / box.w);
  const scale = w / box.w;
  return <View accessibilityRole="image" accessibilityLabel="MATMI" style={[s.disc, { width: size, height: size, borderRadius: size / 2 }, size < 80 ? s.discSmall : soft]}>
    <View style={{ width: w, height: h, overflow: 'hidden', marginTop: crop === 'bowl' ? size * 0.02 : 0 }}>
      <Image source={{ uri: logoPath }} style={{ position: 'absolute', width: scale, height: scale, left: -box.x * scale, top: -box.y * scale }} />
    </View>
  </View>;
}

const s = StyleSheet.create({
  fallback: { color: c.ink, fontSize: 30, fontWeight: '700' },
  disc: { backgroundColor: c.white, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  discSmall: { shadowColor: '#3A44A8', shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
});
