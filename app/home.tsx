import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useAppSize } from '../src/components/ResponsiveShell';
import { Icon } from '../src/components/Icons';
import { DishImage, LimeArrowButton, LogoBadge, Screen, Sticker, display } from '../src/components/UI';
import { familiarAnchor } from '../src/data/catalog/familiar';
import { foodCultures } from '../src/data/personalization';
import { supportedFoods } from '../src/data/supportedFoods';
import { useProfile } from '../src/store/ProfileContext';
import { colors as c } from '../src/theme';

const CARD = 234;
const GAP = 16;

/** Dashed rims and specks behind the carousel: the bowl outline from the MATMI logo, not outer space. */
function Backdrop({ width }: { width: number }) {
  const specks = [[32, 170, 3], [width - 40, 190, 3], [30, 350, 2], [width - 34, 330, 2], [50, 640, 2], [width - 50, 660, 3]];
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <View style={[s.rim, { width: width + 180, height: width + 180, left: -90, top: 390 }]} />
    <View style={[s.rim, { width: width + 20, height: width + 20, left: -10, top: 470, opacity: 0.6 }]} />
    {specks.map(([x, y, size], i) => <View key={i} style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size, backgroundColor: 'rgba(255,255,255,0.8)' }} />)}
    <View style={{ position: 'absolute', right: 40, top: 128 }}><Icon name="sparkle" size={20} color={c.lime} /></View>
    <View style={{ position: 'absolute', left: 20, top: 300 }}><Icon name="sparkle" size={12} color={c.white} /></View>
  </View>;
}

export default function Home() {
  const router = useRouter();
  const { width } = useAppSize();
  const compact = width < 360;
  const { culture, matchFor, onboardingCompleted } = useProfile();
  const code = foodCultures.find(item => item.value === culture)?.code ?? 'KR';
  const ranked = useMemo(() => [...supportedFoods].sort((a, b) => matchFor(b).score - matchFor(a).score).slice(0, 12), [matchFor]);
  const [active, setActive] = useState(0);
  const side = (width - CARD) / 2;
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / (CARD + GAP));
    if (index !== active) setActive(Math.max(0, Math.min(ranked.length - 1, index)));
  };
  const open = (id: string) => router.push({ pathname: '/food/[id]', params: { id } });
  const current = ranked[active];
  return <Screen tone="blue" nav="home" scroll contentStyle={s.content}>
    <Backdrop width={width} />
    <View style={s.top}>
      <View style={s.brand}><LogoBadge /><Text style={s.tagline}>Taste The World</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Open My MATMI" onPress={() => router.push('/profile')} style={s.avatar}><Text style={s.avatarText}>{code}</Text></Pressable>
    </View>
    <Text style={[s.title, compact && s.titleCompact, display]}>Unfamiliar food,{'\n'}made <Text style={{ color: c.lime }}>familiar.</Text></Text>
    <View style={[s.actions, compact && { gap: 8 }]}>
      <Pressable accessibilityRole="button" onPress={() => router.push('/scanner')} style={({ pressed }) => [s.scan, compact && s.pillCompact, pressed && s.pressed]}><Icon name="camera" size={16} color={c.ink} /><Text style={s.scanText}>Scan a menu</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/scanner', params: { mode: 'demo' } })} style={({ pressed }) => [s.sample, compact && s.pillCompact, pressed && s.pressed]}><Icon name="play" size={12} color={c.white} /><Text style={s.sampleText}>Sample menu</Text></Pressable>
    </View>
    {!onboardingCompleted && <Pressable accessibilityRole="button" onPress={() => router.push('/culture')} style={({ pressed }) => [s.nudge, pressed && s.pressed]}>
      <View style={s.nudgeDot}><Icon name="sparkle" size={14} color={c.ink} /></View>
      <Text style={s.nudgeText}><Text style={{ fontWeight: '600' }}>Scores use a default taste.</Text> Set yours in 30 seconds →</Text>
    </Pressable>}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} onScroll={onScroll} scrollEventThrottle={32}
      snapToInterval={CARD + GAP} decelerationRate="fast" style={[s.carousel, { scrollSnapType: 'x mandatory' } as object]}
      contentContainerStyle={{ paddingHorizontal: side, gap: GAP, paddingTop: 96 }}>
      {ranked.map((food, index) => {
        const score = matchFor(food).score;
        const focused = index === active;
        return <Pressable key={food.id} accessibilityRole="button" accessibilityLabel={`${food.name}, ${score}% match`} onPress={() => open(food.id)}
          style={[s.cardWrap, { scrollSnapAlign: 'center' } as object, !focused && { opacity: 0.85, transform: [{ scale: 0.92 }] }]}>
          <View style={[s.card, !focused && { backgroundColor: c.lavender }]}>
            <Text style={[s.bigNumber, display]}>{score}</Text>
            <Text style={s.bigLabel}>% MATCH</Text>
            <Text numberOfLines={1} style={s.eyebrow}>{food.country.toUpperCase()} · {food.category}</Text>
            <Text numberOfLines={1} style={[s.name, display]}>{food.name}</Text>
            <Sticker>≈ {familiarAnchor(food.id, culture, food.subtitle)}</Sticker>
            <Text numberOfLines={3} style={s.desc}>{food.description}</Text>
          </View>
          <DishImage id={food.id} width={210} height={150} style={s.hero} />
        </Pressable>;
      })}
    </ScrollView>
    <View style={s.next}>
      {current && <LimeArrowButton label={`Open ${current.name} Food Lens`} onPress={() => open(current.id)} />}
      <Text style={s.caption}>Your {ranked.length} best matches · <Text onPress={() => router.push('/dishes' as never)} style={s.link}>all {supportedFoods.length} dishes →</Text></Text>
    </View>
  </Screen>;
}
const s = StyleSheet.create({
  content: { paddingHorizontal: 0, paddingTop: 4 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.98 }] },
  rim: { position: 'absolute', borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.22)' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tagline: { color: c.lime, fontSize: 12, fontWeight: '500' },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: c.lime, borderWidth: 2, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' }, avatarText: { color: c.ink, fontSize: 13, fontWeight: '700' },
  title: { color: c.white, fontSize: 33, lineHeight: 40, fontWeight: '700', paddingHorizontal: 24, marginTop: 30 },
  titleCompact: { fontSize: 27, lineHeight: 33, marginTop: 22 },
  pillCompact: { paddingHorizontal: 12, height: 40 },
  nudge: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 24, marginTop: 14, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.35)' },
  nudgeDot: { width: 26, height: 26, borderRadius: 13, backgroundColor: c.lime, borderWidth: 1.5, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  nudgeText: { flex: 1, color: c.white, fontSize: 12, lineHeight: 17 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 24, marginTop: 18 },
  scan: { height: 44, borderRadius: 22, backgroundColor: c.lime, borderWidth: 2, borderColor: c.ink, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16 }, scanText: { color: c.ink, fontSize: 13, fontWeight: '600' },
  sample: { height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.5)', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16 }, sampleText: { color: c.white, fontSize: 13, fontWeight: '600' },
  carousel: { flexGrow: 0, marginTop: 4 },
  cardWrap: { width: CARD },
  card: { height: 300, borderRadius: 34, backgroundColor: c.white, borderWidth: 2.5, borderColor: c.ink, paddingHorizontal: 20, paddingTop: 92, overflow: 'hidden', shadowColor: '#0A1060', shadowOpacity: 0.3, shadowRadius: 30, shadowOffset: { width: 0, height: 16 } },
  hero: { position: 'absolute', top: -86, alignSelf: 'center' },
  bigNumber: { position: 'absolute', right: 10, bottom: 8, fontSize: 118, lineHeight: 120, fontWeight: '700', color: c.lavender, letterSpacing: -4 },
  bigLabel: { position: 'absolute', right: 20, bottom: 14, fontSize: 10, fontWeight: '600', color: c.blue, letterSpacing: 0.6 },
  eyebrow: { color: c.blue, fontSize: 10, fontWeight: '600', letterSpacing: 0.8 },
  name: { color: c.ink, fontSize: 28, lineHeight: 36, fontWeight: '700', marginBottom: 8 },
  desc: { color: c.muted, fontSize: 12, lineHeight: 18, marginTop: 10, maxWidth: 170 },
  next: { alignItems: 'center', marginTop: -36, gap: 10 },
  caption: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '500' }, link: { color: c.lime, fontWeight: '600' },
});
