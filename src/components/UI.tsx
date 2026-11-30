import type { ReactNode } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { backgrounds, colors as c, countryTint, dishImage, display, hasDishImage, soft, softSmall } from '../theme';
import { getSupportedFood } from '../data/supportedFoods';
import { Icon, type IconName } from './Icons';

export type ScreenTone = keyof typeof backgrounds;
export function Screen({ children, nav, footer, scroll = true, contentStyle, dark = false, bleed = false, tone = 'cream' }: { children: ReactNode; nav?: 'home' | 'camera' | 'profile'; footer?: ReactNode; scroll?: boolean; contentStyle?: StyleProp<ViewStyle>; dark?: boolean; bleed?: boolean; tone?: ScreenTone }) {
  const insets = useSafeAreaInsets();
  // bleed: content starts under the status area (used by Food Lens, whose 3D stage runs to the top edge).
  const top = bleed ? 0 : Platform.OS === 'web' ? Math.max(16, insets.top) : insets.top;
  return <View style={[s.screen, backgrounds[tone], dark && { backgroundColor: c.night }, { paddingTop: top }, Platform.OS !== 'web' && { paddingBottom: insets.bottom }]}>
    {scroll ? <ScrollView style={s.body} contentContainerStyle={[s.content, s.scrollContent, contentStyle, nav && { paddingBottom: 24 }]} showsVerticalScrollIndicator={false}>{children}</ScrollView>
      : <View style={[s.body, s.content, contentStyle]}>{children}</View>}
    {footer ?? (nav && <FloatingBottomNav active={nav} />)}
  </View>;
}
export function PrimaryButton({ title, onPress, light = false, icon, tone = 'ink' }: { title: string; onPress: () => void; light?: boolean; icon?: IconName; tone?: 'blue' | 'lime' | 'ink' }) {
  const bg = light ? c.white : tone === 'lime' ? c.lime : tone === 'ink' ? c.ink : c.blue;
  const fg = light || tone === 'lime' ? c.ink : c.white;
  // v5: the main action is a black pill with a lime arrow circle on the right.
  const arrow = tone === 'ink' && !light;
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.primaryButton, { backgroundColor: bg }, arrow ? s.primaryInk : light ? softSmall : null, pressed && s.pressed]}>
    {icon && !arrow && <Icon name={icon} size={16} color={fg} />}<Text style={[s.primaryText, { color: fg }]}>{title}</Text>
    {arrow && <View style={s.primaryArrow}><Icon name={icon ?? 'arrowRight'} size={18} color={c.ink} /></View>}
  </Pressable>;
}
export function SecondaryButton({ title, onPress, icon }: { title: string; onPress: () => void; icon?: IconName }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.secondaryButton, pressed && s.pressed]}>{icon && <Icon name={icon} size={15} color={c.ink} />}<Text style={s.secondaryText}>{title}</Text></Pressable>;
}
export function IconButton({ icon, label, onPress, tone = 'white', filled = false }: { icon: IconName; label: string; onPress: () => void; tone?: 'white' | 'lime' | 'glass'; filled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [s.roundButton, tone === 'lime' && { backgroundColor: c.lime }, tone === 'glass' && s.glassButton, pressed && s.pressed]}>
    <Icon name={icon} size={17} color={tone === 'glass' ? c.white : c.ink} fill={filled} />
  </Pressable>;
}
export function PageHeader({ title, onBack, action }: { title: string; onBack: () => void; action?: ReactNode }) {
  return <View style={s.header}><View style={s.headerLeft}><IconButton icon="arrowLeft" label="Back" onPress={onBack} /><Text style={s.headerTitle}>{title}</Text></View>{action}</View>;
}
export function SetupProgress({ step }: { step: 1 | 2 }) {
  return <><View style={s.progress}><View style={[s.progressFill, { width: step === 1 ? 48 : 96 }]} /></View><Text style={s.step}>STEP {step} OF 2</Text></>;
}
export function Eyebrow({ children, color = c.blue, style }: { children: ReactNode; color?: string; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.eyebrow, { color }, style]}>{children}</Text>;
}
export function TagChip({ title, blue = false, lime = false }: { title: string; blue?: boolean; lime?: boolean }) {
  return <View style={[s.tag, blue && { backgroundColor: c.lavender }, lime && { backgroundColor: c.lime }]}><Text style={[s.tagText, blue && { color: c.blue }]}>{title}</Text></View>;
}
export function MatchBadge({ score, full = false }: { score: number; full?: boolean }) {
  return <View style={[s.match, score >= 80 ? { backgroundColor: c.lime } : score >= 60 ? { backgroundColor: c.paleLime } : { backgroundColor: c.gray }, full && { minWidth: 88, height: 32 }]}><Text style={[s.matchText, score < 50 && { color: c.muted }]}>{score}%{full ? ' MATCH' : ''}</Text></View>;
}
export function DishImage({ id, width, height, style }: { id: string; width: number; height: number; style?: StyleProp<ViewStyle> }) {
  const food = getSupportedFood(id);
  if (!hasDishImage(id)) {
    // No render yet: a soft plate with the dish initial, tinted by country.
    const size = Math.min(width, height * 1.2);
    return <View style={[{ width, height, alignItems: 'center', justifyContent: 'center' }, style]} accessibilityLabel={food?.name}>
      <View style={{ width: size, height: size * 0.62, borderRadius: size, ...softSmall, backgroundColor: countryTint[food?.country ?? ''] ?? c.lavender, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={[{ color: c.ink, fontSize: Math.max(10, size * 0.26), fontWeight: '800' }, display]}>{(food?.name ?? '?').slice(0, 1)}</Text>
      </View>
    </View>;
  }
  return <View style={[{ width, height, alignItems: 'center', justifyContent: 'center' }, style]}><Image source={{ uri: dishImage(id) }} resizeMode="contain" style={{ width, height }} accessibilityIgnoresInvertColors /></View>;
}
export function FoodCard({ children, onPress, style }: { children: ReactNode; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.foodCard, style, pressed && s.pressed]}>{children}</Pressable>;
}
export function PreferenceCard({ children }: { children: ReactNode }) { return <View style={s.preferenceCard}>{children}</View>; }
export function FloatingBottomNav({ active }: { active: 'home' | 'camera' | 'profile' }) {
  const router = useRouter();
  const items = [{ key: 'home', icon: 'home', label: 'Home', path: '/home' }, { key: 'camera', icon: 'camera', label: 'Scanner', path: '/scanner' }, { key: 'profile', icon: 'user', label: 'My MATMI', path: '/profile' }] as const;
  return <View style={[s.navArea, Platform.OS !== 'web' && { height: 72 }]}><View style={s.nav}>{items.map(item => <Pressable key={item.key} accessibilityRole="button" accessibilityLabel={item.label} accessibilityState={{ selected: active === item.key }} onPress={() => router.push(item.path)} style={[s.navItem, active === item.key && s.navActive]}>
    <Icon name={item.icon} size={22} color={active === item.key ? c.ink : c.white} />
  </Pressable>)}</View></View>;
}
export type BarAction = { icon: IconName; label: string; onPress: () => void };
/** v5 bottom bar: round side buttons around one black pill with a lime dot. */
export function ActionBar({ left, main, right }: { left?: BarAction; main: { label: string; onPress: () => void; done?: boolean }; right?: BarAction }) {
  const side = (a?: BarAction) => a ? <Pressable accessibilityRole="button" accessibilityLabel={a.label} onPress={a.onPress} style={({ pressed }) => [s.barSide, pressed && s.pressed]}><Icon name={a.icon} size={19} color={c.ink} /></Pressable> : <View style={{ width: 48 }} />;
  return <View style={[s.bar, Platform.OS !== 'web' && { paddingBottom: 12 }]}>
    {side(left)}
    <Pressable accessibilityRole="button" onPress={main.onPress} style={({ pressed }) => [s.barMain, pressed && s.pressed]}>
      {main.done ? <Icon name="check" size={14} color={c.lime} /> : <View style={s.barDot} />}<Text numberOfLines={1} style={s.barMainText}>{main.label}</Text>
    </Pressable>
    {side(right)}
  </View>;
}
/** Round "open" button: black circle with a lime arrow (v5). */
export function LimeArrowButton({ onPress, label, size = 62 }: { onPress: () => void; label: string; size?: number }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [{ width: size, height: size, borderRadius: size, backgroundColor: c.ink, alignItems: 'center', justifyContent: 'center' }, softSmall, pressed && s.pressed]}>
    <Icon name="arrowRight" size={size * 0.4} color={c.lime} />
  </Pressable>;
}
/** The real "matmi" logotype, cropped from the logo artwork, on a white pill. */
export function LogoBadge() {
  const w = 96, scale = w / 0.56, h = Math.round(scale * 0.15);
  return <View accessibilityRole="image" accessibilityLabel="MATMI" style={s.logoBadge}><View style={{ width: w, height: h, overflow: 'hidden' }}>
    <Image source={{ uri: '/brand/matmi-logo.webp' }} style={{ position: 'absolute', width: scale, height: scale, left: -0.22 * scale, top: -0.035 * scale }} />
  </View></View>;
}
/** Lime sticker, used for "≈ something you know". */
export function Sticker({ children, small = false }: { children: ReactNode; small?: boolean }) {
  return <View style={[s.sticker, small && { paddingHorizontal: 8, paddingVertical: 2 }]}><Text style={[s.stickerText, small && { fontSize: 11 }]}>{children}</Text></View>;
}
/** Country "plate": tinted circle. */
export function CountryPlate({ country, code, size = 54, selected = false, faded = false }: { country: string; code: string; size?: number; selected?: boolean; faded?: boolean }) {
  return <View style={[{ width: size, height: size, borderRadius: size, backgroundColor: selected ? c.lime : countryTint[country] ?? c.lavender, alignItems: 'center', justifyContent: 'center' }, faded && { backgroundColor: c.white, borderWidth: 1.5, borderColor: c.line, borderStyle: 'dashed' }]}>
    <Text style={[{ color: faded ? c.muted : c.ink, fontSize: size * 0.24, fontWeight: '700' }, display]}>{code}</Text>
  </View>;
}
export const textStyles = StyleSheet.create({ heading: { color: c.ink, fontSize: 30, lineHeight: 37, fontWeight: '400', letterSpacing: -0.5 }, body: { color: c.muted, fontSize: 14, lineHeight: 21 }, label: { color: c.blue, fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 0.9 } });
export { display };
const s = StyleSheet.create({
  screen: { flex: 1, minHeight: 0, backgroundColor: c.cream, maxWidth: 430, width: '100%', alignSelf: 'center' },
  body: { flex: 1, minHeight: 0 }, content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 }, scrollContent: { flexGrow: 1 },
  pressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
  primaryButton: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, backgroundColor: c.blue, width: '100%' }, primaryText: { color: c.white, fontSize: 16, fontWeight: '500' },
  primaryInk: { paddingLeft: 24, paddingRight: 56, shadowColor: '#17161B', shadowOpacity: 0.18, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } },
  primaryArrow: { position: 'absolute', right: 6, top: 6, width: 44, height: 44, borderRadius: 22, backgroundColor: c.lime, alignItems: 'center', justifyContent: 'center' },
  secondaryButton: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, backgroundColor: c.white, width: '100%', ...softSmall }, secondaryText: { color: c.ink, fontSize: 15, fontWeight: '600' },
  header: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  roundButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center', ...softSmall },
  glassButton: { backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 0 },
  headerTitle: { color: c.ink, fontSize: 16, fontWeight: '600', fontFamily: 'Poppins, system-ui, sans-serif' },
  progress: { width: 96, height: 5, borderRadius: 3, backgroundColor: c.line, marginTop: 18, marginBottom: 18 }, progressFill: { height: 5, borderRadius: 3, backgroundColor: c.blue }, step: { color: c.blue, fontSize: 11, lineHeight: 13, fontWeight: '700', letterSpacing: 0.9, marginBottom: 18 },
  eyebrow: { fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 0.9, textTransform: 'uppercase' },
  tag: { backgroundColor: c.canvas, borderRadius: 16, height: 32, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' }, tagText: { fontSize: 12, color: c.ink, fontWeight: '600' },
  match: { minWidth: 52, height: 26, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 13 }, matchText: { color: c.ink, fontSize: 12, fontWeight: '700' },
  foodCard: { borderRadius: 24, backgroundColor: c.white, padding: 15, ...soft }, preferenceCard: { minHeight: 254, borderRadius: 26, backgroundColor: c.white, ...soft, paddingHorizontal: 18, paddingTop: 22, paddingBottom: 20 },
  logoBadge: { alignSelf: 'flex-start', height: 44, paddingHorizontal: 10, borderRadius: 22, backgroundColor: c.white, justifyContent: 'center', ...softSmall },
  sticker: { alignSelf: 'flex-start', backgroundColor: c.lime, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4 },
  stickerText: { color: c.ink, fontSize: 12, fontWeight: '600' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, paddingTop: 12, paddingBottom: 18, backgroundColor: 'rgba(243,244,248,0.96)' },
  barSide: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center', ...softSmall },
  barMain: { minWidth: 156, height: 50, borderRadius: 25, backgroundColor: c.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 22, shadowColor: '#17161B', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
  barDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: c.lime }, barMainText: { color: c.white, fontSize: 14, fontWeight: '500' },
  navArea: { height: 84, alignItems: 'center', justifyContent: 'center' }, nav: { width: 236, height: 60, borderRadius: 30, padding: 6, backgroundColor: c.ink, shadowColor: '#17161B', shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, navItem: { width: 64, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' }, navActive: { backgroundColor: c.lime },
});
