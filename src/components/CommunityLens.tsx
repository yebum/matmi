import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { FoodCulture } from '../data/personalization';
import { summarizeCommunity, type ExperienceReview } from '../features/communityLens';
import { listCommunityReviews } from '../services/communityReviews';
import { colors as c, display } from '../theme';

export function CommunityLens({ foodId, culture, onShare }: { foodId: string; culture: FoodCulture; onShare: () => void }) {
  const [reviews, setReviews] = useState<ExperienceReview[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  useFocusEffect(useCallback(() => {
    let active = true;
    setStatus('loading');
    listCommunityReviews(foodId, culture).then(items => { if (active) { setReviews(items); setStatus('ready'); } })
      .catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, [foodId, culture]));
  const summary = summarizeCommunity(reviews, foodId, culture);
  return <View style={s.card}>
    <View style={s.head}><Text style={s.eyebrow}>COMMUNITY LENS · {culture.toUpperCase()} DINERS</Text>{summary.demo && <View style={s.demoChip}><Text style={s.demoChipText}>Demo</Text></View>}</View>
    {status === 'loading' ? <View style={s.state}><ActivityIndicator color={c.blue} /><Text style={s.muted}>Loading community experiences…</Text></View>
      : status === 'error' ? <Text style={s.muted}>Community experiences are temporarily unavailable. Your Food Lens is still ready to explore.</Text>
      : summary.count === 0 ? <Text style={s.title}>Be the first {culture.toLowerCase()} traveler to share how this dish felt.</Text>
      : <>
        <Text style={s.count}>{summary.count} {summary.demo ? 'demo example' : 'review'}{summary.count === 1 ? '' : 's'}{summary.count < 3 ? ' · early signal from a small sample' : ''}</Text>
        {summary.demo && <Text style={s.demo}>Prototype examples only — not verified traveler feedback.</Text>}
        <View style={s.metrics}>
          <Metric label="Felt familiar" value={summary.familiarity} />
          <Metric label="Liked it" value={summary.liking} />
          <Metric label="MATMI fit" value={summary.accuracy} />
        </View>
        {summary.quotes.slice(0, 2).map((quote, index) => <View style={s.quote} key={`${index}-${quote}`}><Text style={[s.quoteText, display]}>“{quote}”</Text></View>)}
      </>}
    <Pressable accessibilityRole="button" onPress={onShare} style={({ pressed }) => [s.share, pressed && { opacity: 0.85 }]}><Text style={s.shareText}>Tried this? Share your experience</Text></Pressable>
  </View>;
}

function Metric({ label, value }: { label: string; value: number | null }) {
  return <View style={s.metric}><Text style={[s.metricValue, display]}>{value?.toFixed(1) ?? '—'}</Text><Text style={s.metricLabel}>{label}</Text></View>;
}

const s = StyleSheet.create({
  card: { borderRadius: 26, backgroundColor: c.lavender, padding: 18, gap: 11 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  eyebrow: { color: c.blue, fontSize: 11, fontWeight: '700', letterSpacing: 0.7, flexShrink: 1 },
  demoChip: { borderWidth: 1.5, borderColor: c.ink, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2, backgroundColor: c.white }, demoChipText: { color: c.ink, fontSize: 10, fontWeight: '700' },
  title: { color: c.ink, fontSize: 15, lineHeight: 21, fontWeight: '600' },
  state: { flexDirection: 'row', alignItems: 'center', gap: 8 }, muted: { color: c.muted, fontSize: 12, lineHeight: 18 },
  count: { color: c.ink, fontSize: 12, fontWeight: '600' }, demo: { color: c.blue, fontSize: 11, lineHeight: 16 },
  metrics: { flexDirection: 'row', gap: 8 }, metric: { flex: 1, minWidth: 0, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: c.white },
  metricValue: { color: c.ink, fontSize: 22, lineHeight: 26, fontWeight: '800' }, metricLabel: { color: c.muted, fontSize: 11, lineHeight: 14 },
  quote: { backgroundColor: c.white, borderRadius: 18, borderWidth: 1.5, borderColor: c.ink, padding: 14 }, quoteText: { color: c.ink, fontSize: 15, lineHeight: 20, fontWeight: '700' },
  share: { minHeight: 46, borderRadius: 15, borderWidth: 1.5, borderColor: c.ink, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  shareText: { color: c.ink, fontSize: 14, fontWeight: '600', textAlign: 'center' },
});
