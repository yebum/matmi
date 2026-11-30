import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Icon } from '../src/components/Icons';
import { CountryPlate, DishImage, IconButton, Screen, display } from '../src/components/UI';
import { familiarAnchor } from '../src/data/catalog/familiar';
import { supportedFoods } from '../src/data/supportedFoods';
import { normalizeMenuText } from '../src/features/recognition';
import { useProfile } from '../src/store/ProfileContext';
import { backgrounds, colors as c, countryCode } from '../src/theme';
import { useAppSize } from '../src/components/ResponsiveShell';

const countries = [
  { value: 'All', label: 'All', code: 'ALL' },
  { value: 'South Korea', label: 'Korea', code: 'KR' }, { value: 'Vietnam', label: 'Vietnam', code: 'VN' },
  { value: 'Thailand', label: 'Thailand', code: 'TH' }, { value: 'Indonesia', label: 'Indonesia', code: 'ID' },
  { value: 'Hungary', label: 'Hungary', code: 'HU' },
] as const;

export default function Dishes() {
  const router = useRouter();
  const { matchFor, culture } = useProfile();
  const { width } = useAppSize();
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState<(typeof countries)[number]['value']>('All');
  const list = useMemo(() => {
    const q = normalizeMenuText(query);
    return supportedFoods
      .filter(food => country === 'All' || food.country === country)
      .filter(food => !q || [food.name, food.nativeName ?? '', food.subtitle, ...food.aliases].some(name => normalizeMenuText(name).includes(q)))
      .map(food => ({ food, score: matchFor(food).score }))
      .sort((a, b) => b.score - a.score);
  }, [query, country, matchFor]);
  const label = countries.find(item => item.value === country)?.label ?? 'All';
  return <Screen nav="home" scroll bleed contentStyle={s.content}>
    <View style={[s.band, backgrounds.blue]}>
      <View style={s.bandTop}>
        <IconButton icon="arrowLeft" label="Back" onPress={() => router.canGoBack() ? router.back() : router.push('/home')} />
        <Icon name="sparkle" size={18} color={c.lime} />
      </View>
      <Text style={[s.title, width < 360 && { fontSize: 22, lineHeight: 28 }, display]}>{supportedFoods.length} dishes,{'\n'}<Text style={{ color: c.lime }}>any way they’re written</Text></Text>
      <View style={s.search}>
        <Icon name="search" size={18} color={c.ink} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Phở Bò, pho bo, 쌀국수…" placeholderTextColor={c.muted} style={s.input} accessibilityLabel="Search dishes" autoCorrect={false} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.plateRow} contentContainerStyle={s.plates}>
        {countries.map(item => <Pressable key={item.value} accessibilityRole="button" accessibilityState={{ selected: country === item.value }} onPress={() => setCountry(item.value)} style={s.plateItem}>
          <CountryPlate country={item.value} code={item.code} selected={country === item.value} />
          <Text style={[s.plateLabel, country === item.value && { color: c.white, fontWeight: '600' }]}>{item.label}</Text>
        </Pressable>)}
      </ScrollView>
    </View>
    <View style={s.listHead}><Text style={[s.listTitle, display]}>{label} · {list.length} dishes</Text><Text style={s.listHint}>Best match first</Text></View>
    <View style={s.grid}>
      {list.map(({ food, score }) => <Pressable key={food.id} accessibilityRole="button" accessibilityLabel={`${food.name}, ${score}% match`} onPress={() => router.push({ pathname: '/food/[id]', params: { id: food.id } })} style={({ pressed }) => [s.card, pressed && { transform: [{ scale: 0.98 }] }]}>
        <Text style={[s.big, display]}>{score}</Text>
        <DishImage id={food.id} width={128} height={84} style={s.cardImage} />
        <Text numberOfLines={1} style={[s.name, display]}>{food.name}</Text>
        <Text numberOfLines={1} style={s.sub}>≈ {familiarAnchor(food.id, culture, food.subtitle)}</Text>
        <View style={[s.match, score < 80 && { backgroundColor: c.paleLime }]}><Text style={s.matchText}>{score}% match</Text></View>
        <Text style={s.code}>{countryCode[food.country]}</Text>
      </Pressable>)}
      {!list.length && <Text style={s.empty}>No dish matches “{query}”.</Text>}
    </View>
  </Screen>;
}
const s = StyleSheet.create({
  content: { paddingHorizontal: 0, paddingTop: 0 },
  band: { borderBottomLeftRadius: 40, borderBottomRightRadius: 40, paddingHorizontal: 22, paddingTop: 28, paddingBottom: 20, gap: 14 },
  bandTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: c.white, fontSize: 26, lineHeight: 32, fontWeight: '700' },
  search: { height: 48, borderRadius: 24, backgroundColor: c.white, borderWidth: 2, borderColor: c.ink, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  input: { flex: 1, height: 44, fontSize: 14, color: c.ink, outlineStyle: 'none' } as object,
  plateRow: { marginHorizontal: -22, flexGrow: 0 }, plates: { paddingHorizontal: 22, gap: 12 },
  plateItem: { alignItems: 'center', gap: 6 },
  plateLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '500' },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 22, paddingTop: 22, paddingBottom: 52 },
  listTitle: { color: c.ink, fontSize: 16, fontWeight: '600' }, listHint: { color: c.muted, fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, columnGap: 12, rowGap: 56 },
  card: { width: '47%', flexGrow: 1, minHeight: 178, borderRadius: 28, backgroundColor: c.white, borderWidth: 2, borderColor: c.ink, paddingHorizontal: 14, paddingTop: 54, paddingBottom: 14, gap: 3 },
  cardImage: { position: 'absolute', top: -44, alignSelf: 'center' },
  big: { position: 'absolute', right: 8, top: 40, fontSize: 60, lineHeight: 64, fontWeight: '700', color: c.lavender, letterSpacing: -2 },
  name: { color: c.ink, fontSize: 16, fontWeight: '600' },
  sub: { color: c.muted, fontSize: 11 },
  match: { alignSelf: 'flex-start', marginTop: 8, backgroundColor: c.lime, borderWidth: 1.2, borderColor: c.ink, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }, matchText: { color: c.ink, fontSize: 11, fontWeight: '600' },
  code: { position: 'absolute', right: 14, bottom: 16, color: c.muted, fontSize: 10, fontWeight: '600' },
  empty: { color: c.muted, fontSize: 13, textAlign: 'center', paddingVertical: 24, width: '100%' },
});
