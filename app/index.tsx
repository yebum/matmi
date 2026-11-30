import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppSize } from '../src/components/ResponsiveShell';
import { Icon } from '../src/components/Icons';
import { MatmiLogo } from '../src/components/MatmiLogo';
import { DishImage, Screen, Sticker, display } from '../src/components/UI';
import { familiarAnchor } from '../src/data/catalog/familiar';
import { getSupportedFood } from '../src/data/supportedFoods';
import { useProfile } from '../src/store/ProfileContext';
import { colors as c } from '../src/theme';

// Dishes orbiting the logo bowl, each with its "≈ familiar" sticker — the product in one picture.
const orbit = [
  { id: 'pho', x: 0.0, y: 0.66, rotate: '-5deg' },
  { id: 'langos', x: 0.46, y: 0.75, rotate: '4deg' },
  { id: 'pad-thai', x: 0.1, y: 0.86, rotate: '-2deg' },
] as const;

export default function Welcome() {
  const router = useRouter();
  const { width, height } = useAppSize();
  const { onboardingCompleted, culture } = useProfile();
  const w = Math.min(430, width);
  const compact = w < 360 || height < 700;
  // Keep the call to action above the fold on short phones: the stage gives way first.
  const stage = Math.round(Math.min(440, w * 1.12, height * (compact ? 0.42 : 0.5)));
  const disc = Math.round(Math.min(w * 0.6, stage * 0.62));
  return <Screen tone="blue" contentStyle={s.root}>
    <View>
      <View style={[s.stage, { height: stage }]}>
        <View pointerEvents="none" style={[s.rim, { width: w + 60, height: w + 60, left: -30 - 16, top: 0 }]} />
        <View style={[s.disc, { width: disc, height: disc, borderRadius: disc, left: (w - 32 - disc) / 2, top: stage * 0.04 }]}><MatmiLogo size={disc * 0.66} /></View>
        <View style={{ position: 'absolute', right: 18, top: 30 }}><Icon name="sparkle" size={20} color={c.lime} /></View>
        {(compact ? orbit.slice(0, 2) : orbit).map((item, index) => {
          const food = getSupportedFood(item.id);
          if (!food) return null;
          // Two chips on short/narrow phones, pinned to opposite edges so they never overlap.
          const place = compact ? (index === 0 ? { left: 0, top: stage * 0.62 - 22 } : { right: 0, top: stage * 0.8 - 22 }) : { left: Math.max(0, Math.min((w - 32) * item.x, w - 32 - 200)), top: stage * item.y - 22 };
          return <View key={item.id} style={[s.chip, place, { transform: [{ rotate: item.rotate }] }]}>
            <DishImage id={food.id} width={44} height={32} />
            <View><Text style={s.chipName}>{food.name}</Text><Text style={s.chipLike}>≈ {familiarAnchor(food.id, culture, food.subtitle)}</Text></View>
          </View>;
        })}
      </View>
      <Text style={[s.title, compact && s.titleCompact, display]}>Unfamiliar food,{'\n'}made <Text style={{ color: c.lime }}>familiar.</Text></Text>
      <Text style={s.lead}>Point your camera at a menu. MATMI explains each dish through foods you already know.</Text>
    </View>
    <View style={s.actions}>
      <Pressable accessibilityRole="button" onPress={() => router.push(onboardingCompleted ? '/home' : '/culture')} style={({ pressed }) => [s.primary, pressed && s.pressed]}><Text style={s.primaryText}>Get started</Text><Icon name="arrowRight" size={18} color={c.ink} /></Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/scanner', params: { mode: 'demo' } })} style={({ pressed }) => [s.secondary, pressed && s.pressed]}><Icon name="play" size={13} color={c.white} /><Text style={s.secondaryText}>Try a sample menu</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.push('/home')} style={s.existing}><Text style={s.existingText}>No camera or sign-up needed · <Text style={s.existingLink}>I already have a profile</Text></Text></Pressable>
    </View>
  </Screen>;
}
const s = StyleSheet.create({
  root: { justifyContent: 'space-between', paddingHorizontal: 16 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
  stage: { marginTop: 4 },
  rim: { position: 'absolute', borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.22)' },
  disc: { position: 'absolute', backgroundColor: c.white, borderWidth: 2.5, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  chip: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.white, borderWidth: 2, borderColor: c.ink, borderRadius: 18, paddingLeft: 6, paddingRight: 12, paddingVertical: 5 },
  chipName: { color: c.ink, fontSize: 12, fontWeight: '600' }, chipLike: { color: c.blue, fontSize: 10, fontWeight: '600' },
  title: { color: c.white, fontSize: 34, lineHeight: 41, fontWeight: '700', marginTop: 6, paddingHorizontal: 8 },
  titleCompact: { fontSize: 27, lineHeight: 33 },
  lead: { color: 'rgba(255,255,255,0.8)', fontSize: 14, lineHeight: 21, marginTop: 10, paddingHorizontal: 8, maxWidth: 360 },
  actions: { gap: 10, paddingTop: 22, paddingHorizontal: 4 },
  primary: { height: 56, borderRadius: 28, backgroundColor: c.lime, borderWidth: 2.5, borderColor: c.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, primaryText: { color: c.ink, fontSize: 16, fontWeight: '600' },
  secondary: { height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.55)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, secondaryText: { color: c.white, fontSize: 15, fontWeight: '600' },
  existing: { minHeight: 30, alignItems: 'center', justifyContent: 'center' }, existingText: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '500', textAlign: 'center' },
  existingLink: { color: c.white, textDecorationLine: 'underline' },
});
