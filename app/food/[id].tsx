import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Icon } from '../../src/components/Icons';
import { Eyebrow, IconButton, PageHeader, PrimaryButton, Screen, TagChip, display } from '../../src/components/UI';
import { foodCultures, sensitivityFields } from '../../src/data/personalization';
import { getSupportedFood } from '../../src/data/supportedFoods';
import { useProfile } from '../../src/store/ProfileContext';
import { colors as c } from '../../src/theme';
import { FoodModelPreview } from '../../src/components/FoodModelPreview';
import { AllergenWarning } from '../../src/components/AllergenWarning';
import { CommunityLens } from '../../src/components/CommunityLens';

const comfortKeys = ['spicy', 'rich', 'strongAroma'] as const;

function MatchRing({ score }: { score: number }) {
  const r = 34, length = 2 * Math.PI * r;
  return <View style={s.ring} accessibilityLabel={`${score}% taste match`}>
    <Svg width={80} height={80} viewBox="0 0 80 80" style={{ position: 'absolute' }}>
      <Circle cx={40} cy={40} r={r} stroke={c.lavender} strokeWidth={8} fill="none" />
      <Circle cx={40} cy={40} r={r} stroke={score >= 50 ? c.blue : c.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={`${length * score / 100} ${length}`} transform="rotate(-90 40 40)" />
    </Svg>
    <Text style={[s.ringScore, display]}>{score}</Text><Text style={s.ringLabel}>MATCH</Text>
  </View>;
}

export default function FoodDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const dish = getSupportedFood(id);
  const { culture, profile, saveDishToTry, setSelectedDishId, savedDishIds, triedFoodIds, markFoodTried, matchFor } = useProfile();
  useEffect(() => { if (dish) setSelectedDishId(dish.id); }, [dish?.id]);
  if (!dish) return <Screen><PageHeader title="Food Lens" onBack={() => router.back()} /><Text style={s.missing}>Dish unavailable.</Text></Screen>;
  const comparison = dish.comparisons[culture] ?? dish.comparisons.default;
  const match = matchFor(dish);
  const cautions = [...new Set([...match.warnings, ...dish.cautions])];
  const saved = savedDishIds.includes(dish.id);
  const tried = triedFoodIds.includes(dish.id);
  const cultureLabel = foodCultures.find(item => item.value === culture)?.value ?? culture;
  const fit = match.allergenConflicts.length ? 'Check allergens first' : match.score >= 75 ? 'Strong fit for you' : match.score >= 50 ? 'Worth a try' : 'Consider first';
  const tags = [...dish.tasteTags, ...dish.textureTags].slice(0, 4);
  const back = () => router.canGoBack() ? router.back() : router.push('/home');
  return <Screen nav="camera" scroll bleed contentStyle={s.content}>
    <View>
      <FoodModelPreview food={dish} height={340} />
      <View style={s.stageHeader} pointerEvents="box-none">
        <IconButton icon="back" label="Back" onPress={back} />
        <IconButton icon="bookmark" label={saved ? 'Saved' : 'Save dish'} tone={saved ? 'lime' : 'white'} filled={saved} onPress={() => saveDishToTry(dish.id)} />
      </View>
    </View>
    <View style={s.body}>
      <View style={s.titleRow}>
        <View style={s.titleBlock}>
          <Eyebrow>{dish.country} · {dish.category}</Eyebrow>
          <Text style={[s.name, display]}>{dish.name}</Text>
          <Text style={s.subtitle}>{dish.subtitle}{dish.nativeName && dish.nativeName !== dish.name ? ` · ${dish.nativeName}` : ''} · {fit}</Text>
        </View>
        <MatchRing score={match.score} />
      </View>
      <View style={s.tags}>{tags.map((tag, index) => <TagChip key={tag} title={tag} lime={index === 1} />)}</View>
      <AllergenWarning conflicts={match.allergenConflicts} />
      <View style={s.familiar}>
        <Eyebrow color={c.lime}>Make it familiar · for {cultureLabel} taste</Eyebrow>
        <Text style={[s.comparison, display]}>{comparison}</Text>
        <Text style={s.context}>{dish.description}</Text>
      </View>
      <View style={s.card}>
        <View style={s.cardHeader}><Text style={s.cardTitle}>Taste vs. your comfort</Text>
          <View style={s.legend}><View style={s.legendDish} /><Text style={s.legendText}>Dish</Text><View style={s.legendYou} /><Text style={s.legendText}>You</Text></View></View>
        {comfortKeys.map(key => {
          const field = sensitivityFields.find(item => item.key === key)!;
          const value = dish.sensoryProfile[key];
          const you = profile.sensitivities[key];
          return <View key={key} style={s.bar} accessibilityLabel={`${field.shortLabel}: dish ${value} of 10, your comfort ${you} of 10`}>
            <Text style={s.barLabel}>{field.shortLabel}</Text>
            <View style={s.track}><View style={[s.trackFill, { width: `${Math.max(4, value * 10)}%` }, value > you && { backgroundColor: c.caution }]} /><View style={[s.trackYou, { left: `${you * 10}%` }]} /></View>
            <Text style={s.barValue}>{value}</Text>
          </View>;
        })}
      </View>
      <View style={s.card}>
        <Text style={[s.cardTitle, display, { fontSize: 17 }]}>Why it matches you</Text>
        {match.positiveReasons.length === 0 && <Text style={s.reasonText}>A new taste to explore based on your profile.</Text>}
        {match.positiveReasons.slice(0, 3).map(reason => <View key={reason} style={s.reason}><View style={s.reasonIcon}><Icon name="check" size={12} /></View><Text style={s.reasonText}>{reason}</Text></View>)}
        {cautions.length > 0 && <View style={s.caution}>{cautions.map(item => <View key={item} style={s.cautionRow}><Icon name="warn" size={15} color={c.caution} /><Text style={s.cautionText}>{item}</Text></View>)}</View>}
      </View>
      <CommunityLens foodId={dish.id} culture={culture} onShare={() => router.push(`/review/${dish.id}` as never)} />
      <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/ingredients/[id]', params: { id: dish.id } })} style={({ pressed }) => [s.ingredients, pressed && { opacity: 0.85 }]}>
        <View style={{ flex: 1, gap: 3 }}><Text style={s.ingredientsLabel}>Typical ingredients</Text><Text numberOfLines={1} style={s.ingredientsList}>{dish.ingredients.join(' · ')}</Text></View>
        <Icon name="chevron" size={16} />
      </Pressable>
      <View style={s.tryButton}><PrimaryButton title={tried ? 'Added to your Food Journey' : 'I tried this'} icon="check" tone={tried ? 'lime' : 'blue'} onPress={() => markFoodTried(dish.id)} /></View>
    </View>
  </Screen>;
}
const s = StyleSheet.create({
  content: { paddingHorizontal: 0, paddingTop: 0 },
  missing: { color: c.ink, marginTop: 20 },
  stageHeader: { position: 'absolute', top: 16, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' },
  body: { paddingHorizontal: 16, paddingTop: 18, gap: 10 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, paddingHorizontal: 4 },
  titleBlock: { flex: 1, minWidth: 0, gap: 6 },
  name: { color: c.ink, fontSize: 36, lineHeight: 38, fontWeight: '800', letterSpacing: -1 },
  subtitle: { color: c.muted, fontSize: 12, lineHeight: 17 },
  ring: { width: 80, height: 80, alignItems: 'center', justifyContent: 'center' },
  ringScore: { color: c.ink, fontSize: 22, lineHeight: 24, fontWeight: '800' }, ringLabel: { color: c.muted, fontSize: 9, fontWeight: '700', letterSpacing: 0.6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 4, marginBottom: 4 },
  familiar: { borderRadius: 26, backgroundColor: c.ink, padding: 18, gap: 8 },
  comparison: { color: c.white, fontSize: 19, lineHeight: 24, fontWeight: '700' },
  context: { color: '#B9BBC3', fontSize: 12, lineHeight: 18 },
  card: { borderRadius: 26, backgroundColor: c.white, borderWidth: 1.5, borderColor: c.line, paddingHorizontal: 18, paddingVertical: 16, gap: 11 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: c.ink, fontSize: 14, fontWeight: '700' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 5 }, legendDish: { width: 10, height: 6, borderRadius: 3, backgroundColor: c.blue }, legendYou: { width: 2, height: 10, backgroundColor: c.ink, marginLeft: 6 }, legendText: { color: c.muted, fontSize: 11 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  barLabel: { width: 86, color: c.ink, fontSize: 12, fontWeight: '600' },
  track: { flex: 1, height: 16, justifyContent: 'center' },
  trackFill: { position: 'absolute', left: 0, height: 8, borderRadius: 4, backgroundColor: c.blue },
  trackYou: { position: 'absolute', width: 2, height: 16, marginLeft: -1, backgroundColor: c.ink },
  barValue: { width: 18, textAlign: 'right', color: c.muted, fontSize: 12, fontWeight: '600' },
  reason: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  reasonIcon: { width: 20, height: 20, borderRadius: 10, backgroundColor: c.lime, alignItems: 'center', justifyContent: 'center' },
  reasonText: { color: c.ink, fontSize: 13, lineHeight: 18, fontWeight: '500', flexShrink: 1 },
  caution: { borderRadius: 14, backgroundColor: c.cautionBg, paddingHorizontal: 12, paddingVertical: 10, gap: 6, marginTop: 2 },
  cautionRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' }, cautionText: { color: c.caution, fontSize: 12, lineHeight: 17, flex: 1 },
  ingredients: { minHeight: 62, borderRadius: 18, borderWidth: 1.5, borderColor: c.line, backgroundColor: c.white, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  ingredientsLabel: { color: c.ink, fontSize: 14, fontWeight: '600' }, ingredientsList: { color: c.muted, fontSize: 12 },
  tryButton: { marginTop: 4, marginBottom: 6 },
});
