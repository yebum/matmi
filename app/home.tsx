import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useAppSize } from '../src/components/ResponsiveShell';
import { Icon } from '../src/components/Icons';
import { ActionBar, DishImage, Screen, Sticker, display } from '../src/components/UI';
import { familiarAnchor } from '../src/data/catalog/familiar';
import { foodCultures } from '../src/data/personalization';
import { supportedFoods } from '../src/data/supportedFoods';
import { useProfile } from '../src/store/ProfileContext';
import { colors as c, liquidFor, softSmall } from '../src/theme';

const ITEM = 210;

export default function Home() {
  const router = useRouter();
  const { width } = useAppSize();
  const compact = width < 360;
  const { culture, matchFor, onboardingCompleted, savedDishIds, triedFoodIds } = useProfile();
  const code = foodCultures.find(item => item.value === culture)?.code ?? 'KR';
  const ranked = useMemo(() => [...supportedFoods].sort((a, b) => matchFor(b).score - matchFor(a).score).slice(0, 12), [matchFor]);
  const [active, setActive] = useState(0);
  const side = (width - ITEM) / 2;
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / ITEM);
    if (index !== active) setActive(Math.max(0, Math.min(ranked.length - 1, index)));
  };
  const open = (id: string) => router.push({ pathname: '/food/[id]', params: { id } });
  const current = ranked[active];
  const score = current ? matchFor(current).score : 0;
  const ring = compact ? 190 : 214;
  return <Screen tone="blue" scroll contentStyle={s.content} footer={<ActionBar
    left={{ icon: 'menu', label: 'Sample menu', onPress: () => router.push({ pathname: '/scanner', params: { mode: 'demo' } }) }}
    main={{ label: 'Scan a menu', onPress: () => router.push('/scanner') }}
    right={{ icon: 'search', label: `All ${supportedFoods.length} dishes`, onPress: () => router.push('/dishes' as never) }} />}>
    <View style={s.top}>
      <Pressable accessibilityRole="button" accessibilityLabel="Open My MATMI" onPress={() => router.push('/profile')} style={({ pressed }) => [s.round, pressed && s.pressed]}><Text style={s.roundText}>{code}</Text></Pressable>
      <View style={s.mode}><View style={s.modeDot}><Text style={s.modeDotText}>≈</Text></View><Text style={s.modeText}>Food Lens</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Saved dishes" onPress={() => router.push('/saved' as never)} style={({ pressed }) => [s.round, pressed && s.pressed]}><Icon name="bookmark" size={17} /></Pressable>
    </View>
    <Text style={s.sub}>{supportedFoods.length} dishes · 5 countries</Text>
    <Text style={[s.title, compact && s.titleCompact, display]}>What’s on the menu{'\n'}today?</Text>
    {!onboardingCompleted && <Pressable accessibilityRole="button" onPress={() => router.push('/culture')} style={({ pressed }) => [s.nudge, pressed && s.pressed]}>
      <View style={s.nudgeDot}><Icon name="sparkle" size={12} color={c.ink} /></View>
      <Text style={s.nudgeText}>Scores use a default taste. <Text style={{ color: c.blue, fontWeight: '600' }}>Set yours · 30s</Text></Text>
    </Pressable>}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} onScroll={onScroll} scrollEventThrottle={32}
      snapToInterval={ITEM} decelerationRate="fast" style={[s.carousel, { scrollSnapType: 'x mandatory' } as object]}
      contentContainerStyle={{ paddingHorizontal: side, paddingVertical: 14 }}>
      {ranked.map((food, index) => {
        const focused = index === active;
        return <Pressable key={food.id} accessibilityRole="button" accessibilityLabel={`${food.name}, ${matchFor(food).score}% match`} onPress={() => focused ? open(food.id) : setActive(index)}
          style={[{ width: ITEM, height: ring + 8, alignItems: 'center', justifyContent: 'center' }, { scrollSnapAlign: 'center' } as object]}>
          <View style={[s.halo, { width: ring, height: ring, borderRadius: ring }, !focused && { transform: [{ scale: 0.6 }], backgroundColor: 'transparent' }]}>
            <View style={[s.dish, liquidFor(food.id), { width: ring - 28, height: ring - 28, borderRadius: ring }]}>
              <DishImage id={food.id} width={ring - 52} height={(ring - 52) * 0.8} />
            </View>
          </View>
          {focused && <View style={s.sticker}><Sticker>≈ {familiarAnchor(food.id, culture, food.subtitle)}</Sticker></View>}
        </Pressable>;
      })}
    </ScrollView>
    {current && <View style={s.caption}>
      <Text style={[s.name, display]}>{current.name}</Text>
      <Text style={s.meta}>{current.country} · <Text style={s.metaScore}>{score}%</Text> match for you</Text>
      <View style={s.dots}>{ranked.slice(0, 6).map((food, index) => <View key={food.id} style={[s.dot, index === Math.min(active, 5) && s.dotOn]} />)}</View>
    </View>}
    <View style={s.cards}>
      <Pressable accessibilityRole="button" onPress={() => current && open(current.id)} style={({ pressed }) => [s.card, s.cardBlue, pressed && s.pressed]}>
        <View pointerEvents="none" style={[s.deco, { right: -40, top: -46 }]} /><View pointerEvents="none" style={[s.deco, { left: -36, bottom: -60 }]} />
        <View style={s.cardTop}><Text style={[s.cardTitle, { color: c.white }]}>Best match</Text><View style={s.cardArrow}><Icon name="arrowUpRight" size={14} /></View></View>
        <View style={s.cardBottom}><Text style={[s.cardNumber, { color: c.white }, display]}>{score}</Text><Text numberOfLines={1} style={[s.cardUnit, { color: 'rgba(255,255,255,0.8)' }]}>% · {current?.name}</Text></View>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => router.push('/profile')} style={({ pressed }) => [s.card, s.cardLilac, pressed && s.pressed]}>
        <View style={s.cardTop}><Text style={s.cardTitle}>Tried</Text><View style={s.cardArrow}><Icon name="arrowUpRight" size={14} /></View></View>
        <View style={s.cardBottom}><Text style={[s.cardNumber, display]}>{triedFoodIds.length}</Text><Text numberOfLines={1} style={s.cardUnit}>dishes · {savedDishIds.length} saved</Text></View>
      </Pressable>
    </View>
  </Screen>;
}
const s = StyleSheet.create({
  content: { paddingHorizontal: 0, paddingTop: 4, paddingBottom: 12 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.98 }] },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: c.canvas, alignItems: 'center', justifyContent: 'center' }, roundText: { color: c.ink, fontSize: 12, fontWeight: '600' },
  mode: { height: 40, borderRadius: 20, backgroundColor: c.canvas, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 6, paddingRight: 16 },
  modeDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: c.lime, alignItems: 'center', justifyContent: 'center' }, modeDotText: { color: c.ink, fontSize: 15, fontWeight: '700', marginTop: -2 },
  modeText: { color: c.ink, fontSize: 14, fontWeight: '500' },
  sub: { color: c.muted, fontSize: 12, textAlign: 'center', marginTop: 22 },
  title: { color: c.ink, fontSize: 30, lineHeight: 38, fontWeight: '400', letterSpacing: -0.4, textAlign: 'center', marginTop: 4 },
  titleCompact: { fontSize: 25, lineHeight: 32 },
  nudge: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', marginTop: 12, paddingVertical: 6, paddingLeft: 6, paddingRight: 14, borderRadius: 18, backgroundColor: c.white, ...softSmall },
  nudgeDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: c.lime, alignItems: 'center', justifyContent: 'center' },
  nudgeText: { color: c.ink, fontSize: 12 },
  carousel: { flexGrow: 0, marginTop: 6 },
  halo: { backgroundColor: '#EEF1FF', alignItems: 'center', justifyContent: 'center' },
  dish: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  sticker: { position: 'absolute', right: -6, top: 14 },
  caption: { alignItems: 'center', gap: 4 },
  name: { color: c.ink, fontSize: 22, lineHeight: 28, fontWeight: '500' },
  meta: { color: c.muted, fontSize: 13 }, metaScore: { color: c.blue, fontWeight: '600' },
  dots: { flexDirection: 'row', gap: 6, marginTop: 8 }, dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#D6DAEA' }, dotOn: { width: 22, backgroundColor: c.blue },
  cards: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginTop: 20 },
  card: { flex: 1, minHeight: 116, borderRadius: 26, padding: 16, justifyContent: 'space-between', overflow: 'hidden' },
  cardBlue: { backgroundColor: c.blue }, cardLilac: { backgroundColor: c.lilac },
  deco: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.08)' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: c.ink, fontSize: 14, fontWeight: '500' },
  cardArrow: { width: 30, height: 30, borderRadius: 15, backgroundColor: c.lime, alignItems: 'center', justifyContent: 'center' },
  cardBottom: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  cardNumber: { color: c.ink, fontSize: 34, lineHeight: 40, fontWeight: '400' },
  cardUnit: { color: c.ink, fontSize: 11, flexShrink: 1 },
});
