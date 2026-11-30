import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { detectSupportedFoods } from '../features/recognition';
import type { SupportedFood } from '../data/supportedFoods';
import { colors as c, display } from '../theme';
import { DishImage, LimeArrowButton, Sticker } from './UI';
import { familiarAnchor } from '../data/catalog/familiar';
import type { FoodCulture } from '../data/personalization';

// A printed street-food menu that stands in for the camera, so anyone can try the full flow.
// Each line goes through the same recognizer the OCR path uses; House Lemonade stays unmatched on purpose.
export const sampleMenu = [
  { name: 'Tteokbokki', price: '₩ 6,000' },
  { name: 'Phở Bò', price: '₫ 65k' },
  { name: 'Pad Thai', price: '฿ 90' },
  { name: 'Nasi Goreng', price: 'Rp 35k' },
  { name: 'Lángos', price: '1,800 Ft' },
  { name: 'House Lemonade', price: '1,200 Ft' },
];
const START_MS = 700;
const STEP_MS = 430;

// Remember a finished read for this visit, so coming back from Food Lens doesn't replay the scan.
let demoRead = false;

type Props = { matchFor: (food: SupportedFood) => { score: number }; onOpen: (id: string) => void; culture: FoodCulture };

export function SampleMenuScan({ matchFor, onOpen, culture }: Props) {
  const rows = useMemo(() => sampleMenu.map(row => ({ ...row, food: detectSupportedFoods(row.name)[0] as SupportedFood | undefined })), []);
  const [revealed, setRevealed] = useState(demoRead ? sampleMenu.length : 0);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const [height, setHeight] = useState(0);
  const sweep = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  const done = revealed >= rows.length;
  const found = rows.slice(0, revealed).map(row => row.food).filter((food): food is SupportedFood => !!food);
  const ranked = [...found].sort((a, b) => matchFor(b).score - matchFor(a).score);
  const activeFood = found.find(food => food.id === activeId);

  useEffect(() => {
    if (run === 0 && demoRead) return;
    setRevealed(0); setActiveId(null);
    sweep.setValue(0);
    const loop = Animated.loop(Animated.timing(sweep, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.quad), useNativeDriver: false }));
    loop.start();
    const timers = rows.map((_, index) => setTimeout(() => { setRevealed(index + 1); if (index === rows.length - 1) demoRead = true; }, START_MS + index * STEP_MS));
    return () => { loop.stop(); timers.forEach(clearTimeout); };
  }, [run]);

  // Follow the most recently recognized line; the last supported dish stays selected when reading ends.
  useEffect(() => {
    const latest = rows.slice(0, revealed).reverse().find(row => row.food)?.food;
    if (latest) setActiveId(latest.id);
  }, [revealed]);
  useEffect(() => {
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, friction: 6, tension: 90, useNativeDriver: false }).start();
  }, [activeId]);

  const onLayout = (event: LayoutChangeEvent) => setHeight(event.nativeEvent.layout.height);
  const scale = height ? Math.min(1, (height - 24) / 430) : 1;
  const lineY = sweep.interpolate({ inputRange: [0, 1], outputRange: [height * 0.12, height * 0.86] });

  return <View style={s.wrap}>
    <View style={s.viewport} onLayout={onLayout}>
      <View style={[s.menu, { transform: [{ rotate: '-4deg' }, { scale }] }]}>
        <Text style={[s.menuTitle, display]}>BUDAPEST NIGHT MARKET</Text>
        <Text style={s.menuSub}>STREET FOOD · MENU</Text>
        {rows.map((row, index) => {
          const seen = index < revealed;
          const food = seen ? row.food : undefined;
          const active = !!food && food.id === activeId;
          return <Pressable key={row.name} disabled={!food} accessibilityRole={food ? 'button' : undefined}
            accessibilityLabel={food ? `${food.name}, ${matchFor(food).score}% match` : undefined}
            onPress={() => food && onOpen(food.id)}
            style={[s.row, index === rows.length - 1 && { borderBottomWidth: 0 }, active && s.rowActive, food && !active && s.rowFound]}>
            <View style={s.rowLead}><Text style={[s.rowName, index === rows.length - 1 && { color: '#9B9584' }]}>{row.name}</Text>
              {food && <View style={[s.tag, active && s.tagActive]}><Text style={[s.tagText, active && { color: c.ink }]}>{matchFor(food).score}%{active ? ' match' : ''}</Text></View>}</View>
            <Text style={s.rowPrice}>{row.price}</Text>

            {active && <Animated.View pointerEvents="none" style={[s.pop, { opacity: pop, transform: [{ rotate: '4deg' }, { translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }, { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] }]}>
              <DishImage id={food.id} width={112} height={84} />
            </Animated.View>}
          </Pressable>;
        })}
      </View>
      {!done && height > 0 && <Animated.View pointerEvents="none" style={[s.sweep, { top: lineY }]}><View style={s.sweepGlow} /><View style={s.sweepLine} /></Animated.View>}
      <View style={s.status}><View style={[s.dot, done && { backgroundColor: c.lime }]} /><Text style={s.statusText}>{done ? 'Menu read · tap a dish to open it' : 'Reading the menu…'}</Text></View>
    </View>
    <View style={s.sheet}>
      <View style={s.sheetHeader}>
        <View style={{ flex: 1, gap: 2 }}><Text style={[s.sheetTitle, display]}>{found.length ? `${found.length} dishes found` : 'Looking for dishes'}</Text>
          {activeFood ? <View style={s.activeLine}><Text style={s.activeName}>{activeFood.name}</Text><Sticker small>≈ {familiarAnchor(activeFood.id, culture, activeFood.subtitle)}</Sticker></View> : <Text style={s.sheetHint}>Reading line by line…</Text>}
          {done && <Pressable accessibilityRole="button" onPress={() => setRun(value => value + 1)}><Text style={s.replay}>Scan again</Text></Pressable>}</View>
        {ranked[0] && <LimeArrowButton size={44} label={`Open ${ranked[0].name} Food Lens`} onPress={() => onOpen(ranked[0].id)} />}</View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.found}>
        {ranked.map(food => <Pressable key={food.id} accessibilityRole="button" accessibilityLabel={`Open ${food.name} Food Lens`} onPress={() => onOpen(food.id)} style={[s.foundCard, food.id === activeId && s.foundActive]}>
          <DishImage id={food.id} width={64} height={42} /><Text numberOfLines={1} style={s.foundName}>{food.name}</Text><Text style={s.foundScore}>{matchFor(food).score}%</Text>
        </Pressable>)}
        {!ranked.length && [0, 1, 2, 3].map(key => <View key={key} style={[s.foundCard, s.placeholder]} />)}
      </ScrollView>
    </View>
  </View>;
}

const s = StyleSheet.create({
  wrap: { flex: 1, minHeight: 0, gap: 10 },
  viewport: { flex: 1, minHeight: 250, borderRadius: 32, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: '#211C17', backgroundImage: 'radial-gradient(120% 80% at 50% 30%, #3A342B, #16130F)' } as object,
  menu: { width: 290, backgroundColor: c.paper, borderRadius: 6, paddingHorizontal: 22, paddingTop: 24, paddingBottom: 14, shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 22, shadowOffset: { width: 0, height: 18 } },
  menuTitle: { color: '#2A2620', fontSize: 21, lineHeight: 24, fontWeight: '800', textAlign: 'center' },
  menuSub: { color: '#8A8474', fontSize: 10, letterSpacing: 2, textAlign: 'center', marginTop: 4, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 6, marginHorizontal: -6, borderBottomWidth: 1, borderBottomColor: '#CFC9B8', borderStyle: 'dotted', borderRadius: 8 },
  rowFound: { backgroundColor: 'rgba(79,99,246,0.06)' },
  rowActive: { backgroundColor: 'rgba(221,244,90,0.35)', borderWidth: 1.5, borderColor: c.ink, borderStyle: 'solid', marginVertical: 1 },
  activeLine: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 2 }, activeName: { color: c.ink, fontSize: 12, fontWeight: '600' },
  rowName: { color: '#2A2620', fontSize: 15, fontWeight: '600' }, rowPrice: { color: '#7A7465', fontSize: 15, fontWeight: '500' },
  rowLead: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  tag: { backgroundColor: c.blue, borderRadius: 9, paddingHorizontal: 6, paddingVertical: 2 },
  tagActive: { backgroundColor: c.lime, borderWidth: 1.2, borderColor: c.ink },
  tagText: { color: c.white, fontSize: 10, fontWeight: '700' },
  pop: { position: 'absolute', right: -44, bottom: 18 },
  sweep: { position: 'absolute', left: 0, right: 0, height: 64, marginTop: -62 },
  sweepGlow: { flex: 1, backgroundImage: 'linear-gradient(rgba(221,244,90,0), rgba(221,244,90,0.22))' } as object,
  sweepLine: { height: 2, backgroundColor: c.lime },
  status: { position: 'absolute', top: 14, zIndex: 4, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(17,18,20,0.72)', borderRadius: 14, paddingHorizontal: 11, paddingVertical: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: c.white }, statusText: { color: c.white, fontSize: 12, fontWeight: '600' },
  sheet: { borderRadius: 30, backgroundColor: c.white, borderWidth: 2, borderColor: c.ink, padding: 16, gap: 12 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetTitle: { color: c.ink, fontSize: 17, fontWeight: '700' }, sheetHint: { color: c.muted, fontSize: 12 }, replay: { color: c.blue, fontSize: 12, fontWeight: '600' },
  found: { gap: 8 },
  foundCard: { width: 78, minHeight: 96, borderRadius: 20, backgroundColor: c.cream, padding: 8, alignItems: 'center', gap: 2 },
  foundActive: { backgroundColor: c.lavender, borderWidth: 2, borderColor: c.ink },
  foundName: { color: c.ink, fontSize: 12, fontWeight: '600', maxWidth: 66 }, foundScore: { color: c.blue, fontSize: 11, fontWeight: '700' },
  placeholder: { backgroundColor: c.gray, opacity: 0.6 },
});
