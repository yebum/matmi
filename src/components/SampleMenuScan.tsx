import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { detectSupportedFoods } from '../features/recognition';
import { supportedFoods, type SupportedFood } from '../data/supportedFoods';
import { colors as c, display, liquidFor, soft } from '../theme';
import { DishImage, LimeArrowButton, Sticker } from './UI';
import { Icon } from './Icons';
import { LogoEmblem } from './MatmiLogo';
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
  const pop = useRef(new Animated.Value(1)).current;
  const done = revealed >= rows.length;
  const found = rows.slice(0, revealed).map(row => row.food).filter((food): food is SupportedFood => !!food);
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
    Animated.spring(pop, { toValue: 1, friction: 7, tension: 90, useNativeDriver: false }).start();
  }, [activeId]);

  const onLayout = (event: LayoutChangeEvent) => setHeight(event.nativeEvent.layout.height);
  const lineY = sweep.interpolate({ inputRange: [0, 1], outputRange: [40, Math.max(60, height - 10)] });
  const total = rows.filter(row => row.food).length;

  return <View style={s.wrap}>
    <View style={s.head}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[s.title, display]}>{done ? <>Found <Text style={{ color: c.blue }}>{found.length}</Text> of {rows.length} dishes</> : 'Reading the menu…'}</Text>
        <Text style={s.hint}>{done ? 'Tap a line to open its Food Lens.' : `${found.length} of ${total} dishes so far`}</Text>
      </View>
      <LogoEmblem size={52} crop="tight" padding={3} />
    </View>
    <View style={s.menu} onLayout={onLayout}>
      <Text style={s.menuTitle}>BUDAPEST NIGHT MARKET</Text>
      {rows.map((row, index) => {
        const seen = index < revealed;
        const food = seen ? row.food : undefined;
        const active = !!food && food.id === activeId;
        const missing = seen && !row.food;
        return <Pressable key={row.name} disabled={!food} accessibilityRole={food ? 'button' : undefined}
          accessibilityLabel={food ? `${food.name}, ${matchFor(food).score}% match, open Food Lens` : undefined}
          onPress={() => food && onOpen(food.id)}
          style={({ pressed }) => [s.row, food && s.rowFound, active && s.rowActive, pressed && { opacity: 0.85 }]}>
          <View style={s.rowLead}>
            <Text numberOfLines={1} style={[s.rowName, (!seen || missing) && s.rowDim]}>{row.name}</Text>
            {food ? <Text numberOfLines={1} style={s.rowLike}>≈ {familiarAnchor(food.id, culture, food.subtitle)}</Text>
              : missing ? <Text style={[s.rowLike, s.rowDim]}>not in MATMI yet</Text> : null}
          </View>
          <Text style={[s.rowPrice, (!seen || missing) && s.rowDim]}>{row.price}</Text>
          {food && <View style={[s.rowGo, active && { backgroundColor: c.ink }]}><Icon name="arrowRight" size={12} color={active ? c.lime : c.ink} /></View>}
        </Pressable>;
      })}
      {!done && height > 0 && <Animated.View pointerEvents="none" style={[s.sweep, { top: lineY }]}><View style={s.sweepGlow} /><View style={s.sweepLine} /></Animated.View>}
    </View>
    {activeFood ? <Animated.View style={[s.sheet, { opacity: pop, transform: [{ translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
      <View style={[s.sheetDish, liquidFor(activeFood.id)]}><DishImage id={activeFood.id} width={74} height={58} /></View>
      <View style={{ flex: 1, gap: 4, minWidth: 0 }}>
        <Text numberOfLines={1} style={[s.sheetName, display]}>{activeFood.name}</Text>
        <Text style={s.sheetMeta}>{activeFood.country} · {matchFor(activeFood).score}% match</Text>
        <Sticker small>≈ {familiarAnchor(activeFood.id, culture, activeFood.subtitle)}</Sticker>
      </View>
      <LimeArrowButton size={48} label={`Open ${activeFood.name} Food Lens`} onPress={() => onOpen(activeFood.id)} />
    </Animated.View> : <View style={[s.sheet, s.sheetEmpty]}><Text style={s.hint}>Matching each line against {supportedFoods.length} dishes…</Text></View>}
    {done && <Pressable accessibilityRole="button" onPress={() => setRun(value => value + 1)} style={s.replay}><Text style={s.replayText}>Scan again</Text></Pressable>}
  </View>;
}

const s = StyleSheet.create({
  wrap: { gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8 },
  title: { color: c.ink, fontSize: 25, lineHeight: 32, fontWeight: '400', letterSpacing: -0.3 },
  hint: { color: c.muted, fontSize: 13 },
  menu: { borderRadius: 28, backgroundColor: c.white, paddingHorizontal: 10, paddingTop: 16, paddingBottom: 10, gap: 6, overflow: 'hidden', ...soft },
  menuTitle: { color: c.muted, fontSize: 11, fontWeight: '600', letterSpacing: 2, textAlign: 'center', marginBottom: 4 },
  row: { minHeight: 50, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 6 },
  rowFound: { backgroundColor: c.canvas }, rowActive: { backgroundColor: c.lime },
  rowLead: { flex: 1, minWidth: 0 },
  rowName: { color: c.ink, fontSize: 15, fontWeight: '600' }, rowLike: { color: c.blue, fontSize: 11, marginTop: 1 },
  rowDim: { color: '#A3A7B3' },
  rowPrice: { color: c.ink, fontSize: 13, fontWeight: '500' },
  rowGo: { width: 26, height: 26, borderRadius: 13, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center' },
  sweep: { position: 'absolute', left: 0, right: 0, height: 54, marginTop: -52 },
  sweepGlow: { flex: 1, backgroundImage: 'linear-gradient(rgba(79,99,246,0), rgba(79,99,246,0.12))' } as object,
  sweepLine: { height: 2, backgroundColor: c.blue },
  sheet: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 28, backgroundColor: c.white, padding: 12, paddingRight: 14, ...soft },
  sheetEmpty: { minHeight: 98, justifyContent: 'center' },
  sheetDish: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  sheetName: { color: c.ink, fontSize: 19, lineHeight: 24, fontWeight: '500' }, sheetMeta: { color: c.muted, fontSize: 12 },
  replay: { alignSelf: 'center', minHeight: 32, justifyContent: 'center' }, replayText: { color: c.blue, fontSize: 13, fontWeight: '500' },
});
