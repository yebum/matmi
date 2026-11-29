import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Icon } from '../src/components/Icons';
import { DishImage, Eyebrow, Screen, display } from '../src/components/UI';
import { foodCultures } from '../src/data/personalization';
import { supportedFoods } from '../src/data/supportedFoods';
import { colors as c } from '../src/theme';
import { useMenuImageInput } from '../src/components/MenuImageInput';
import { useProfile } from '../src/store/ProfileContext';

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

export default function Home() {
  const router = useRouter();
  const { culture, matchFor } = useProfile();
  const picker = useMenuImageInput(() => router.push({ pathname: '/scanner', params: { mode: 'photo' } }));
  const code = foodCultures.find(item => item.value === culture)?.code ?? 'KR';
  const ranked = [...supportedFoods].sort((a, b) => matchFor(b).score - matchFor(a).score);
  return <Screen nav="home" scroll contentStyle={s.content}>{picker.inputs}
    <View style={s.top}><Text style={s.greeting}>{greeting()}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Open My MATMI" onPress={() => router.push('/profile')} style={s.avatar}><Text style={s.avatarText}>{code}</Text></Pressable></View>
    <Text style={[s.title, display]}>{'What are we\ntrying today?'}</Text>
    <View style={s.scan}>
      <View style={s.scanTop}>
        <View style={s.scanCopy}><Eyebrow color={c.lime}>Menu Lens</Eyebrow><Text style={[s.scanTitle, display]}>{'Point at a menu.\nGet the taste.'}</Text></View>
        <View style={s.viewfinder}>
          <Svg width={112} height={112} viewBox="0 0 120 120" style={{ position: 'absolute' }}><Path d="M2 24V12A10 10 0 0 1 12 2h12M96 2h12a10 10 0 0 1 10 10v12M118 96v12a10 10 0 0 1-10 10H96M24 118H12A10 10 0 0 1 2 108V96" fill="none" stroke={c.lime} strokeWidth={3} strokeLinecap="round" /></Svg>
          <DishImage id="tteokbokki" width={92} height={64} />
        </View>
      </View>
      <View style={s.scanActions}>
        <Pressable accessibilityRole="button" onPress={() => router.push('/scanner')} style={({ pressed }) => [s.scanButton, pressed && s.pressed]}><Text style={s.scanButtonText}>Scan a menu</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={picker.openUpload} style={({ pressed }) => [s.uploadButton, pressed && s.pressed]}><Icon name="image" size={16} color={c.white} /><Text style={s.uploadText}>Upload photo</Text></Pressable>
      </View>
    </View>
    {picker.error && <Text style={s.error}>{picker.error}</Text>}
    <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/scanner', params: { mode: 'demo' } })} style={({ pressed }) => [s.demo, pressed && s.pressed]}>
      <View style={s.menuGlyph}>{[30, 22, 30, 26].map((w, i) => <View key={i} style={[s.menuLine, { width: w }, i === 1 && { backgroundColor: c.blue }]} />)}</View>
      <View style={s.demoCopy}><Text style={s.demoTitle}>No menu nearby?</Text><Text style={s.demoText}>Try our sample street-food menu</Text></View>
      <View style={s.tryChip}><Text style={s.tryText}>Try</Text><Icon name="play" size={11} /></View>
    </Pressable>
    <View style={s.sectionHeader}><Text style={[s.sectionTitle, display]}>Best matches for you</Text><Pressable accessibilityRole="link" onPress={() => router.push('/dishes' as never)}><Text style={s.sectionLink}>All {supportedFoods.length} dishes →</Text></Pressable></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.carousel} contentContainerStyle={s.carouselContent}>
      {ranked.slice(0, 10).map(food => {
        const score = matchFor(food).score;
        return <Pressable key={food.id} accessibilityRole="button" accessibilityLabel={`${food.name}, ${score}% match`} onPress={() => router.push({ pathname: '/food/[id]', params: { id: food.id } })} style={({ pressed }) => [s.dish, pressed && s.pressed]}>
          <DishImage id={food.id} width={124} height={88} style={s.dishImage} />
          <Text style={s.dishName}>{food.name}</Text><Text numberOfLines={1} style={s.dishMeta}>{food.subtitle}</Text>
          <View style={[s.dishMatch, score < 80 && { backgroundColor: c.paleLime }]}><Text style={s.dishMatchText}>{score}%</Text></View>
        </Pressable>;
      })}
    </ScrollView>
  </Screen>;
}
const s = StyleSheet.create({
  content: { paddingHorizontal: 16 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, paddingTop: 4 },
  greeting: { color: c.muted, fontSize: 13 },
  avatar: { width: 40, height: 40, borderRadius: 14, backgroundColor: c.lime, borderWidth: 1.5, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' }, avatarText: { color: c.ink, fontSize: 13, fontWeight: '700' },
  title: { color: c.ink, fontSize: 30, lineHeight: 32, fontWeight: '800', letterSpacing: -0.9, paddingHorizontal: 4, marginTop: 6, marginBottom: 18 },
  scan: { borderRadius: 30, backgroundColor: c.ink, padding: 20, gap: 18 },
  scanTop: { flexDirection: 'row', justifyContent: 'space-between' }, scanCopy: { flex: 1, gap: 8, paddingTop: 2 },
  scanTitle: { color: c.white, fontSize: 24, lineHeight: 26, fontWeight: '800', letterSpacing: -0.5 },
  viewfinder: { width: 112, height: 112, alignItems: 'center', justifyContent: 'center' },
  scanActions: { flexDirection: 'row', gap: 8 },
  scanButton: { flex: 1, height: 48, borderRadius: 15, backgroundColor: c.lime, alignItems: 'center', justifyContent: 'center' }, scanButtonText: { color: c.ink, fontSize: 14, fontWeight: '600' },
  uploadButton: { flex: 1, height: 48, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.12)', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }, uploadText: { color: c.white, fontSize: 14, fontWeight: '600' },
  error: { color: c.caution, fontSize: 12, marginTop: 10, paddingHorizontal: 4 },
  demo: { marginTop: 12, borderRadius: 22, backgroundColor: c.paper, borderWidth: 1.5, borderColor: c.ink, borderStyle: 'dashed', padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuGlyph: { width: 46, height: 56, borderRadius: 8, backgroundColor: c.white, borderWidth: 1.5, borderColor: c.ink, paddingHorizontal: 7, paddingVertical: 9, gap: 5 },
  menuLine: { height: 3, borderRadius: 2, backgroundColor: c.line },
  demoCopy: { flex: 1, gap: 3 }, demoTitle: { color: c.ink, fontSize: 14, fontWeight: '600' }, demoText: { color: c.muted, fontSize: 12 },
  tryChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: c.lime, borderRadius: 16, borderWidth: 1.5, borderColor: c.ink, paddingHorizontal: 12, height: 32 }, tryText: { color: c.ink, fontSize: 12, fontWeight: '600' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 4, marginTop: 24, marginBottom: 12 },
  sectionTitle: { color: c.ink, fontSize: 18, fontWeight: '700', letterSpacing: -0.3 }, sectionLink: { color: c.blue, fontSize: 12, fontWeight: '600' },
  carousel: { marginHorizontal: -16, flexGrow: 0 }, carouselContent: { paddingHorizontal: 16, gap: 10 },
  dish: { width: 150, borderRadius: 24, backgroundColor: c.white, borderWidth: 1.5, borderColor: c.line, paddingTop: 10, paddingHorizontal: 12, paddingBottom: 12 },
  dishImage: { alignSelf: 'center', marginBottom: 4 },
  dishName: { color: c.ink, fontSize: 15, fontWeight: '600' }, dishMeta: { color: c.muted, fontSize: 11, marginTop: 2 },
  dishMatch: { position: 'absolute', right: 10, top: 10, backgroundColor: c.lime, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 3 }, dishMatchText: { color: c.ink, fontSize: 11, fontWeight: '700' },
});
