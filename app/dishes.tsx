import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { DishImage, PageHeader, Screen, display } from '../src/components/UI';
import { supportedFoods } from '../src/data/supportedFoods';
import { normalizeMenuText } from '../src/features/recognition';
import { useProfile } from '../src/store/ProfileContext';
import { colors as c } from '../src/theme';

const countries = ['All', 'South Korea', 'Vietnam', 'Thailand', 'Indonesia', 'Hungary'] as const;

export default function Dishes() {
  const router = useRouter();
  const { matchFor } = useProfile();
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState<(typeof countries)[number]>('All');
  const list = useMemo(() => {
    const q = normalizeMenuText(query);
    return supportedFoods
      .filter(food => country === 'All' || food.country === country)
      .filter(food => !q || [food.name, food.nativeName ?? '', food.subtitle, ...food.aliases].some(name => normalizeMenuText(name).includes(q)))
      .map(food => ({ food, score: matchFor(food).score }))
      .sort((a, b) => b.score - a.score);
  }, [query, country, matchFor]);
  return <Screen nav="home" scroll contentStyle={s.content}>
    <PageHeader title="Dishes MATMI knows" onBack={() => router.canGoBack() ? router.back() : router.push('/home')} />
    <Text style={[s.title, display]}>{supportedFoods.length} dishes, any way they’re written</Text>
    <Text style={s.lead}>Menus spell dishes many ways — Phở Bò, pho bo, 쌀국수. MATMI matches the native name, English spellings and common typos.</Text>
    <TextInput value={query} onChangeText={setQuery} placeholder="Search a dish or a menu spelling" placeholderTextColor={c.muted} style={s.search} accessibilityLabel="Search dishes" autoCorrect={false} />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips} style={s.chipRow}>
      {countries.map(item => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: country === item }} onPress={() => setCountry(item)} style={[s.chip, country === item && s.chipOn]}><Text style={[s.chipText, country === item && { color: c.white }]}>{item}</Text></Pressable>)}
    </ScrollView>
    <View style={s.list}>
      {list.map(({ food, score }) => <Pressable key={food.id} accessibilityRole="button" accessibilityLabel={`${food.name}, ${score}% match`} onPress={() => router.push({ pathname: '/food/[id]', params: { id: food.id } })} style={({ pressed }) => [s.row, pressed && { opacity: 0.86 }]}>
        <View style={s.thumb}><DishImage id={food.id} width={56} height={44} /></View>
        <View style={s.copy}><Text numberOfLines={1} style={s.name}>{food.name}{food.nativeName && food.nativeName !== food.name ? <Text style={s.native}>  {food.nativeName}</Text> : null}</Text>
          <Text numberOfLines={1} style={s.meta}>{food.country} · {food.subtitle}</Text></View>
        <View style={[s.match, score < 80 && { backgroundColor: c.paleLime }, score < 50 && { backgroundColor: c.gray }]}><Text style={s.matchText}>{score}%</Text></View>
      </Pressable>)}
      {!list.length && <Text style={s.empty}>No dish matches “{query}”.</Text>}
    </View>
  </Screen>;
}
const s = StyleSheet.create({
  content: { paddingHorizontal: 16, gap: 10 },
  title: { color: c.ink, fontSize: 26, lineHeight: 29, fontWeight: '800', letterSpacing: -0.6, marginTop: 8, paddingHorizontal: 4 },
  lead: { color: c.muted, fontSize: 13, lineHeight: 19, paddingHorizontal: 4 },
  search: { height: 48, borderRadius: 16, borderWidth: 1.5, borderColor: c.ink, backgroundColor: c.white, paddingHorizontal: 14, fontSize: 14, color: c.ink },
  chipRow: { marginHorizontal: -16, flexGrow: 0 }, chips: { paddingHorizontal: 16, gap: 6 },
  chip: { height: 32, borderRadius: 16, borderWidth: 1.5, borderColor: c.ink, backgroundColor: c.white, paddingHorizontal: 12, justifyContent: 'center' }, chipOn: { backgroundColor: c.ink },
  chipText: { color: c.ink, fontSize: 12, fontWeight: '600' },
  list: { gap: 8, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, backgroundColor: c.white, borderWidth: 1.5, borderColor: c.line, padding: 10, paddingRight: 14 },
  thumb: { width: 64, height: 56, borderRadius: 14, backgroundColor: c.cream, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: 3 }, name: { color: c.ink, fontSize: 15, fontWeight: '600' }, native: { color: c.muted, fontSize: 12, fontWeight: '500' },
  meta: { color: c.muted, fontSize: 11 },
  match: { backgroundColor: c.lime, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 }, matchText: { color: c.ink, fontSize: 12, fontWeight: '700' },
  empty: { color: c.muted, fontSize: 13, textAlign: 'center', paddingVertical: 24 },
});
