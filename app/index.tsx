import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { MatmiLogo } from '../src/components/MatmiLogo';
import { DishImage, PrimaryButton, Screen, SecondaryButton, display, textStyles } from '../src/components/UI';
import { getSupportedFood } from '../src/data/supportedFoods';
import { useProfile } from '../src/store/ProfileContext';
import { colors as c } from '../src/theme';

const stickers = [
  { id: 'pho', x: 0.04, y: 0.7, rotate: '5deg' },
  { id: 'langos', x: 0.5, y: 0.77, rotate: '-4deg' },
  { id: 'pad-thai', x: 0.27, y: 0.87, rotate: '2deg' },
] as const;

export default function Welcome() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { matchFor, onboardingCompleted } = useProfile();
  const heroWidth = Math.min(430, width) - 32;
  const heroHeight = Math.round(Math.min(430, heroWidth * 1.2));
  const disc = Math.round(heroHeight * 0.63);
  return <Screen contentStyle={s.root}>
    <View>
      <View style={[s.hero, { height: heroHeight }]}>
        <View style={[s.orbit, { width: heroWidth + 22, height: heroWidth + 22, borderRadius: heroWidth, left: -11, top: -6 }]} />
        <View style={[s.disc, { width: disc, height: disc, borderRadius: disc / 2, left: (heroWidth - disc) / 2, top: heroHeight * 0.09 }]}><MatmiLogo size={disc * 0.66} /></View>
        {stickers.map(item => {
          const food = getSupportedFood(item.id);
          if (!food) return null;
          return <View key={item.id} style={[s.sticker, { left: heroWidth * item.x, top: heroHeight * item.y - 20, transform: [{ rotate: item.rotate }] }]}>
            <DishImage id={food.id} width={40} height={30} /><Text style={s.stickerName}>{food.name}</Text>
            <View style={s.stickerMatch}><Text style={s.stickerMatchText}>{matchFor(food).score}%</Text></View>
          </View>;
        })}
      </View>
      <Text style={[s.title, display]}>Turn unfamiliar food into a <Text style={{ color: c.blue }}>familiar</Text> one.</Text>
      <Text style={[textStyles.body, s.description]}>Scan a local menu and understand each dish through foods you already know.</Text>
    </View>
    <View style={s.actions}>
      <PrimaryButton title="Get started" onPress={() => router.push(onboardingCompleted ? '/home' : '/culture')} />
      <SecondaryButton title="Try a sample menu" icon="play" onPress={() => router.push({ pathname: '/scanner', params: { mode: 'demo' } })} />
      <Pressable accessibilityRole="button" onPress={() => router.push('/home')} style={s.existing}><Text style={s.existingText}>No camera or sign-up needed · <Text style={s.existingLink}>I already have a profile</Text></Text></Pressable>
    </View>
  </Screen>;
}
const s = StyleSheet.create({
  root: { justifyContent: 'space-between', paddingHorizontal: 16 },
  hero: { borderRadius: 36, backgroundColor: c.blue, overflow: 'hidden', marginTop: 4, marginBottom: 26 },
  orbit: { position: 'absolute', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.35)', borderStyle: 'dashed' },
  disc: { position: 'absolute', backgroundColor: c.white, alignItems: 'center', justifyContent: 'center' },
  sticker: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: c.white, borderWidth: 1.5, borderColor: c.ink, borderRadius: 16, paddingLeft: 6, paddingRight: 8, paddingVertical: 5 },
  stickerName: { color: c.ink, fontSize: 12, fontWeight: '600' },
  stickerMatch: { backgroundColor: c.lime, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 }, stickerMatchText: { color: c.ink, fontSize: 11, fontWeight: '700' },
  title: { color: c.ink, fontSize: 34, lineHeight: 36, fontWeight: '800', letterSpacing: -1, marginBottom: 12, paddingHorizontal: 8 },
  description: { maxWidth: 340, paddingHorizontal: 8 },
  actions: { gap: 10, paddingTop: 24, paddingHorizontal: 4 },
  existing: { minHeight: 30, alignItems: 'center', justifyContent: 'center' }, existingText: { color: c.muted, fontSize: 12, fontWeight: '500', textAlign: 'center' },
  existingLink: { color: c.ink, textDecorationLine: 'underline' },
});
