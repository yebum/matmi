import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppSize } from '../src/components/ResponsiveShell';
import { LogoEmblem } from '../src/components/MatmiLogo';
import { LogoBadge, PrimaryButton, Screen, display } from '../src/components/UI';
import { familiarAnchor } from '../src/data/catalog/familiar';
import { getSupportedFood } from '../src/data/supportedFoods';
import { useProfile } from '../src/store/ProfileContext';
import { colors as c, softSmall } from '../src/theme';

// v5 welcome: the logo's ramen bowl as the hero, one dish and its "≈ familiar" anchor beside it.
export default function Welcome() {
  const router = useRouter();
  const { width, height } = useAppSize();
  const { onboardingCompleted, culture } = useProfile();
  const w = Math.min(430, width);
  const compact = w < 360 || height < 700;
  // Keep the call to action above the fold on short phones: the emblem gives way first.
  const disc = Math.round(Math.min(250, w * 0.62, height * (compact ? 0.3 : 0.34)));
  const pho = getSupportedFood('pho');
  return <Screen tone="lavender" contentStyle={s.root}>
    <View>
      <View style={s.top}>
        <LogoBadge />
        <Pressable accessibilityRole="button" onPress={() => router.push('/home')} style={({ pressed }) => [s.have, pressed && s.pressed]}><Text style={s.haveText}>I have a profile</Text></Pressable>
      </View>
      <Text style={[s.title, compact && s.titleCompact, display]}>Unfamiliar food,{'\n'}<Text style={{ color: c.blue }}>made familiar.</Text></Text>
    </View>
    <View style={[s.stage, { height: disc + 40 }]}>
      <View pointerEvents="none" style={[s.glow, { width: disc * 0.7, top: disc - 18 }]} />
      <LogoEmblem size={disc} />
      {pho && <>
        <View style={[s.bubble, { left: Math.max(0, (w - 32) / 2 - disc / 2 - 34), top: disc * 0.06 }]}><Text style={s.bubbleText}>≈ {familiarAnchor(pho.id, culture, pho.subtitle)}?</Text></View>
        <View style={[s.chip, { right: Math.max(0, (w - 32) / 2 - disc / 2 - 30), top: disc * 0.62 }]}><Text style={s.chipText}>{pho.name}</Text></View>
      </>}
    </View>
    <View>
      <Text style={s.lead}>Point at any menu. Each dish is matched{'\n'}to something you already eat.</Text>
      <View style={s.actions}>
        <PrimaryButton title="Get started" onPress={() => router.push(onboardingCompleted ? '/home' : '/culture')} />
        <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/scanner', params: { mode: 'demo' } })} style={s.sample}><Text style={s.sampleText}>Try a sample menu</Text></Pressable>
        <Text style={s.note}>No camera or sign-up needed for the sample.</Text>
      </View>
    </View>
  </Screen>;
}
const s = StyleSheet.create({
  root: { justifyContent: 'space-between', paddingHorizontal: 16 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  have: { height: 36, borderRadius: 18, backgroundColor: c.white, justifyContent: 'center', paddingHorizontal: 14, ...softSmall }, haveText: { color: c.ink, fontSize: 12, fontWeight: '500' },
  title: { color: c.ink, fontSize: 38, lineHeight: 46, fontWeight: '400', letterSpacing: -0.6, marginTop: 26, paddingHorizontal: 6 },
  titleCompact: { fontSize: 30, lineHeight: 37, marginTop: 16 },
  stage: { alignItems: 'center', justifyContent: 'flex-start', marginTop: 8 },
  glow: { position: 'absolute', height: 34, borderRadius: 40, backgroundColor: 'rgba(126,137,255,0.28)', filter: 'blur(16px)' } as object,
  bubble: { position: 'absolute', backgroundColor: c.white, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9, ...softSmall },
  bubbleText: { color: c.ink, fontSize: 13, fontWeight: '600' },
  chip: { position: 'absolute', backgroundColor: c.lime, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 8 },
  chipText: { color: c.ink, fontSize: 13, fontWeight: '600' },
  lead: { color: c.muted, fontSize: 14, lineHeight: 22, textAlign: 'center' },
  actions: { gap: 6, paddingTop: 18, paddingHorizontal: 4, alignItems: 'stretch' },
  sample: { minHeight: 40, alignItems: 'center', justifyContent: 'center' }, sampleText: { color: c.blue, fontSize: 14, fontWeight: '500', textDecorationLine: 'underline' },
  note: { color: c.muted, fontSize: 11, textAlign: 'center' },
});
