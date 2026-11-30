import type { ReactNode } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { colors as c, backgrounds, display } from '../theme';
import { Icon, type IconName } from './Icons';
import { LogoBadge } from './UI';

// MATMI is a phone app. On tablets and desktops it runs inside a phone-sized frame (exactly 430 wide, the
// width every screen is designed for), and wide screens add a side panel that explains the product and
// starts the camera-free demo — the path most desktop visitors (e.g. from the portfolio) will take.
export const FRAME_WIDTH = 430;
const steps: { icon: IconName; title: string; body: string }[] = [
  { icon: 'camera', title: 'Point at a menu', body: 'Reads Latin, Hangul and Thai menus — typos and missing accents included.' },
  { icon: 'sparkle', title: 'Make it familiar', body: 'Each dish is explained through a food you already know: Lángos ≈ hotteok, but savory.' },
  { icon: 'check', title: 'Match your taste', body: 'Heat, richness, aroma and allergens become one Taste Match score.' },
];

export function ResponsiveShell({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  if (width < 760) return <>{children}</>;
  const showPanel = width >= 1080;
  const frameHeight = Math.min(900, height - 48);
  return <View style={[s.root, backgrounds.lavender]}>
    <View pointerEvents="none" style={[s.rim, { width: 900, height: 900, left: width / 2 - 450 + (showPanel ? 220 : 0), top: height / 2 - 450 }]} />
    <View pointerEvents="none" style={[s.rim, { width: 640, height: 640, left: width / 2 - 320 + (showPanel ? 220 : 0), top: height / 2 - 320, opacity: 0.7 }]} />
    {showPanel && <View style={s.panel}>
      <LogoBadge />
      <Text style={[s.title, display]}>Unfamiliar food,{'\n'}made <Text style={s.titleAccent}>familiar.</Text></Text>
      <Text style={s.lead}>MATMI reads a restaurant menu and explains each dish through food you already know — 60 dishes from Korea, Vietnam, Thailand, Indonesia and Hungary.</Text>
      <View style={s.steps}>{steps.map((step, index) => <View key={step.title} style={s.step}>
        <View style={s.stepIcon}><Icon name={step.icon} size={18} color={c.ink} /></View>
        <View style={{ flex: 1, gap: 2 }}><Text style={s.stepTitle}>{index + 1}. {step.title}</Text><Text style={s.stepBody}>{step.body}</Text></View>
      </View>)}</View>
      <View style={s.actions}>
        <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/scanner', params: { mode: 'demo' } })} style={({ pressed }) => [s.primary, pressed && s.pressed]}><Icon name="play" size={13} color={c.ink} /><Text style={s.primaryText}>Try the sample menu</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.push('/dishes' as never)} style={({ pressed }) => [s.secondary, pressed && s.pressed]}><Text style={s.secondaryText}>Browse 60 dishes</Text></Pressable>
      </View>
      <Text style={s.note}>No camera on this computer? The sample menu runs the same recognizer. On your phone, point the camera at a real menu.</Text>
    </View>}
    <View style={[s.frame, { width: FRAME_WIDTH, height: frameHeight }]}>{children}</View>
  </View>;
}

const s = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 72, overflow: 'hidden' },
  rim: { position: 'absolute', borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(79,99,246,0.22)' },
  panel: { width: 380, gap: 18 },
  title: { color: c.ink, fontSize: 44, lineHeight: 52, fontWeight: '700', letterSpacing: -1 },
  titleAccent: { color: c.blue },
  lead: { color: c.muted, fontSize: 15, lineHeight: 24 },
  steps: { gap: 14, marginTop: 4 },
  step: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  stepIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.lime, borderWidth: 2, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  stepTitle: { color: c.ink, fontSize: 15, fontWeight: '600' }, stepBody: { color: c.muted, fontSize: 13, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  primary: { height: 50, borderRadius: 25, backgroundColor: c.lime, borderWidth: 2.5, borderColor: c.ink, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20 }, primaryText: { color: c.ink, fontSize: 15, fontWeight: '600' },
  secondary: { height: 50, borderRadius: 25, backgroundColor: c.white, borderWidth: 2, borderColor: c.ink, justifyContent: 'center', paddingHorizontal: 20 }, secondaryText: { color: c.ink, fontSize: 15, fontWeight: '600' },
  pressed: { opacity: 0.86, transform: [{ scale: 0.98 }] },
  note: { color: c.muted, fontSize: 12, lineHeight: 18, maxWidth: 360 },
  frame: { borderRadius: 46, borderWidth: 3, borderColor: c.ink, overflow: 'hidden', backgroundColor: c.cream, shadowColor: '#1E2690', shadowOpacity: 0.28, shadowRadius: 60, shadowOffset: { width: 0, height: 30 } },
});

/** The size the app actually renders at: the phone frame on wide screens, the window on phones. */
export function useAppSize() {
  const { width, height } = useWindowDimensions();
  return width < 760 ? { width, height } : { width: FRAME_WIDTH, height: Math.min(900, height - 48) };
}
