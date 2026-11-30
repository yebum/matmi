import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../src/components/Icons';
import { ActionBar, DishImage, Eyebrow, IconButton, PageHeader, Screen, Sticker, TagChip, display } from '../../src/components/UI';
import { familiarAnchor } from '../../src/data/catalog/familiar';
import { foodCultures, sensitivityFields } from '../../src/data/personalization';
import { getSupportedFood } from '../../src/data/supportedFoods';
import { useProfile } from '../../src/store/ProfileContext';
import { colors as c, liquidFor, soft } from '../../src/theme';
import { FoodModelPreview } from '../../src/components/FoodModelPreview';
import { AllergenWarning } from '../../src/components/AllergenWarning';
import { CommunityLens } from '../../src/components/CommunityLens';

const comfortKeys = ['spicy', 'rich', 'strongAroma'] as const;

export default function FoodDetail() {
  const router = useRouter();
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const fromDemo = from === 'demo';
  const dish = getSupportedFood(id);
  const { culture, profile, saveDishToTry, setSelectedDishId, savedDishIds, triedFoodIds, markFoodTried, matchFor, onboardingCompleted } = useProfile();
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
  const back = () => router.canGoBack() ? router.back() : fromDemo ? router.push({ pathname: '/scanner', params: { mode: 'demo' } }) : router.push('/home');
  const footer = <ActionBar
    left={{ icon: 'compare', label: 'Compare dishes', onPress: () => router.push('/compare' as never) }}
    main={{ label: tried ? 'Added to your journey' : 'I tried this', done: tried, onPress: () => markFoodTried(dish.id) }}
    right={{ icon: 'close', label: 'Close', onPress: back }} />;
  return <Screen scroll tone="blue" contentStyle={s.content} footer={footer}>
    <View style={s.header}>
      <IconButton icon="arrowLeft" label={fromDemo ? 'Back to the sample menu' : 'Back'} onPress={back} />
      {fromDemo && <Pressable accessibilityRole="button" onPress={back} style={s.crumb}><Text style={s.crumbText}>Sample menu demo</Text></Pressable>}
      <IconButton icon="bookmark" label={saved ? 'Saved' : 'Save dish'} tone={saved ? 'lime' : 'white'} filled={saved} onPress={() => saveDishToTry(dish.id)} />
    </View>
    <View style={s.stage}>
      <View style={s.halo}><View style={[s.disc, liquidFor(dish.id)]}><DishImage id={dish.id} width={156} height={124} /></View></View>
      <View style={s.sticker}><Sticker>≈ {familiarAnchor(dish.id, culture, dish.subtitle)}</Sticker></View>
    </View>
    <View style={s.titleBlock}>
      <Text style={[s.name, display]}>{dish.name}</Text>
      <Text style={s.subtitle}>{dish.nativeName && dish.nativeName !== dish.name ? `${dish.nativeName} · ` : ''}{dish.country} · {dish.category}</Text>
    </View>
    <View style={s.top}>
      <View style={s.matchCard}>
        <View pointerEvents="none" style={[s.deco, { right: -50, top: -60 }]} /><View pointerEvents="none" style={[s.deco, { left: 90, bottom: -90 }]} />
        <View style={s.matchLeft}><Text style={[s.matchNumber, display]}>{match.score}</Text><Text style={s.matchUnit}>% match</Text></View>
        <View style={{ flex: 1, gap: 3 }}><Text style={s.matchFit}>{fit}</Text><Text style={s.matchWhy}>{dish.subtitle}</Text></View>
      </View>
      <View style={s.familiar}>
        <View style={s.familiarHead}><View style={s.familiarIcon}><Text style={s.familiarIconText}>≈</Text></View><Text style={s.familiarTitle}>Make it familiar · {cultureLabel} taste</Text></View>
        <Text style={[s.comparison, display]}>{comparison}</Text>
        <Text style={s.context}>{dish.description}</Text>
      </View>
      <View style={s.tags}>{tags.map(tag => <TagChip key={tag} title={tag} />)}</View>
      <AllergenWarning conflicts={match.allergenConflicts} />
      {dish.hasModel && <View style={s.media}>
        <FoodModelPreview food={dish} height={210} compact />
      </View>}
    </View>
    <View style={s.body}>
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
      {fromDemo && <View style={s.nextCard}>
        <Eyebrow color={c.lime}>That’s the MATMI loop</Eyebrow>
        <Text style={[s.nextTitle, display]}>Menu → dish → “≈ something you know”.</Text>
        <Text style={s.nextBody}>{onboardingCompleted ? 'Now point your camera at a real menu, or open another dish from the sample.' : 'Scores here use a default taste. Set yours and every match updates.'}</Text>
        <View style={s.nextActions}>
          {!onboardingCompleted && <Pressable accessibilityRole="button" onPress={() => router.push('/culture')} style={[s.nextButton, s.nextPrimary]}><Text style={s.nextPrimaryText}>Set my taste · 30s</Text></Pressable>}
          <Pressable accessibilityRole="button" onPress={back} style={[s.nextButton, onboardingCompleted && s.nextPrimary]}><Text style={onboardingCompleted ? s.nextPrimaryText : s.nextText}>Back to sample menu</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/dishes' as never)} style={s.nextButton}><Text style={s.nextText}>All 60 dishes</Text></Pressable>
        </View>
      </View>}
    </View>
  </Screen>;
}
const s = StyleSheet.create({
  content: { paddingHorizontal: 0, paddingTop: 4 },
  missing: { color: c.ink, marginTop: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, zIndex: 2 },
  crumb: { height: 36, borderRadius: 18, backgroundColor: c.canvas, justifyContent: 'center', paddingHorizontal: 14 }, crumbText: { color: c.ink, fontSize: 12, fontWeight: '600' },
  nextCard: { borderRadius: 28, backgroundColor: c.ink, padding: 18, gap: 8 },
  nextTitle: { color: c.white, fontSize: 19, lineHeight: 25, fontWeight: '400' },
  nextBody: { color: 'rgba(255,255,255,0.82)', fontSize: 13, lineHeight: 19 },
  nextActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  nextButton: { height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', paddingHorizontal: 14 },
  nextPrimary: { backgroundColor: c.lime },
  nextText: { color: c.white, fontSize: 13, fontWeight: '600' }, nextPrimaryText: { color: c.ink, fontSize: 13, fontWeight: '600' },
  stage: { alignItems: 'center', marginTop: 10 },
  halo: { width: 204, height: 204, borderRadius: 102, backgroundColor: '#EEF1FF', alignItems: 'center', justifyContent: 'center' },
  disc: { width: 176, height: 176, borderRadius: 88, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  sticker: { position: 'absolute', top: 2, right: 18 },
  titleBlock: { alignItems: 'center', marginTop: 12, paddingHorizontal: 20, gap: 2 },
  top: { paddingHorizontal: 16, gap: 10, marginTop: 16 },
  matchCard: { borderRadius: 26, backgroundColor: c.blue, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, overflow: 'hidden' },
  deco: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.08)' },
  matchLeft: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  matchNumber: { color: c.white, fontSize: 48, lineHeight: 54, fontWeight: '400', letterSpacing: -1 },
  matchUnit: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '500' },
  matchFit: { color: c.white, fontSize: 14, fontWeight: '600' }, matchWhy: { color: 'rgba(255,255,255,0.8)', fontSize: 12, lineHeight: 17 },
  familiarHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  familiarIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: c.lime, alignItems: 'center', justifyContent: 'center' }, familiarIconText: { color: c.ink, fontSize: 16, fontWeight: '700', marginTop: -2 },
  familiarTitle: { color: c.ink, fontSize: 13, fontWeight: '600', flexShrink: 1 },
  body: { paddingHorizontal: 16, paddingTop: 12, gap: 10 },
  name: { color: c.ink, fontSize: 30, lineHeight: 38, fontWeight: '400', letterSpacing: -0.4, textAlign: 'center' },
  subtitle: { color: c.muted, fontSize: 13, lineHeight: 18, textAlign: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  media: { borderRadius: 26, overflow: 'hidden' },
  familiar: { borderRadius: 26, backgroundColor: c.canvas, padding: 16, gap: 10 },
  comparison: { color: c.ink, fontSize: 17, lineHeight: 24, fontWeight: '400' },
  context: { color: c.muted, fontSize: 12, lineHeight: 18 },
  card: { borderRadius: 26, backgroundColor: c.canvas, paddingHorizontal: 18, paddingVertical: 16, gap: 11 },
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
  ingredients: { minHeight: 62, borderRadius: 20, backgroundColor: c.canvas, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  ingredientsLabel: { color: c.ink, fontSize: 14, fontWeight: '600' }, ingredientsList: { color: c.muted, fontSize: 12 },
});
