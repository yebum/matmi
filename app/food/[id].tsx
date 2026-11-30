import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../src/components/Icons';
import { DishImage, Eyebrow, IconButton, PageHeader, PrimaryButton, Screen, Sticker, TagChip, display } from '../../src/components/UI';
import { familiarAnchor } from '../../src/data/catalog/familiar';
import { foodCultures, sensitivityFields } from '../../src/data/personalization';
import { getSupportedFood } from '../../src/data/supportedFoods';
import { useProfile } from '../../src/store/ProfileContext';
import { colors as c, hasDishImage } from '../../src/theme';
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
  return <Screen nav="camera" scroll tone="lavender" contentStyle={s.content}>
    <View style={s.header}>
      <IconButton icon="arrowLeft" label={fromDemo ? 'Back to the sample menu' : 'Back'} onPress={back} />
      {fromDemo && <Pressable accessibilityRole="button" onPress={back} style={s.crumb}><Text style={s.crumbText}>Sample menu demo</Text></Pressable>}
      <IconButton icon="bookmark" label={saved ? 'Saved' : 'Save dish'} tone={saved ? 'lime' : 'white'} filled={saved} onPress={() => saveDishToTry(dish.id)} />
    </View>
    <View style={s.stage}>
      <View pointerEvents="none" style={s.rim} />
      <View style={s.steam}><Icon name="steam" size={30} color={c.blue} /></View>
      {hasDishImage(dish.id) ? <DishImage id={dish.id} width={300} height={220} style={s.hero} /> : <DishImage id={dish.id} width={210} height={130} style={[s.hero, { marginBottom: -50 }]} />}
    </View>
    <View style={s.sheet}>
      <Text style={[s.bigNumber, display]}>{match.score}</Text>
      <Text style={s.bigLabel}>% TASTE MATCH</Text>
      <Eyebrow>{dish.country} · {dish.category}</Eyebrow>
      <Text style={[s.name, display]}>{dish.name}</Text>
      <Text style={s.subtitle}>{dish.subtitle}{dish.nativeName && dish.nativeName !== dish.name ? ` · ${dish.nativeName}` : ''} · {fit}</Text>
      <View style={s.tags}>{tags.map((tag, index) => <TagChip key={tag} title={tag} lime={index === 1} />)}</View>
      <AllergenWarning conflicts={match.allergenConflicts} />
      <View style={s.familiar}>
        <Eyebrow color={c.lime}>Make it familiar · for {cultureLabel} taste</Eyebrow>
        <Sticker>≈ {familiarAnchor(dish.id, culture, dish.subtitle)}</Sticker>
        <Text style={[s.comparison, display]}>{comparison}</Text>
        <Text style={s.context}>{dish.description}</Text>
      </View>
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
      <View style={s.tryButton}><PrimaryButton title={tried ? 'Added to your Food Journey' : 'I tried this'} icon="check" tone={tried ? 'lime' : 'blue'} onPress={() => markFoodTried(dish.id)} /></View>
    </View>
  </Screen>;
}
const s = StyleSheet.create({
  content: { paddingHorizontal: 0, paddingTop: 4 },
  missing: { color: c.ink, marginTop: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, zIndex: 2 },
  crumb: { height: 32, borderRadius: 16, backgroundColor: c.white, borderWidth: 1.5, borderColor: c.ink, justifyContent: 'center', paddingHorizontal: 12 }, crumbText: { color: c.ink, fontSize: 12, fontWeight: '600' },
  nextCard: { borderRadius: 28, backgroundColor: c.blue, borderWidth: 2.5, borderColor: c.ink, padding: 18, gap: 8, backgroundImage: 'linear-gradient(160deg, #6A79FF 0%, #2C37B5 100%)' } as object,
  nextTitle: { color: c.white, fontSize: 19, lineHeight: 25, fontWeight: '700' },
  nextBody: { color: 'rgba(255,255,255,0.82)', fontSize: 13, lineHeight: 19 },
  nextActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  nextButton: { height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.6)', justifyContent: 'center', paddingHorizontal: 14 },
  nextPrimary: { backgroundColor: c.lime, borderColor: c.ink, borderWidth: 2 },
  nextText: { color: c.white, fontSize: 13, fontWeight: '600' }, nextPrimaryText: { color: c.ink, fontSize: 13, fontWeight: '600' },
  stage: { height: 200, alignItems: 'center', justifyContent: 'flex-end', zIndex: 1 },
  rim: { position: 'absolute', left: -20, right: -20, bottom: 10, height: 110, borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(79,99,246,0.3)' },
  steam: { position: 'absolute', left: 70, top: 6 },
  hero: { marginBottom: -70, transform: [{ rotate: '-8deg' }] },
  sheet: { marginHorizontal: 16, borderRadius: 40, backgroundColor: c.white, borderWidth: 2.5, borderColor: c.ink, paddingHorizontal: 22, paddingTop: 92, paddingBottom: 22, gap: 8, overflow: 'hidden' },
  bigNumber: { position: 'absolute', right: 8, top: 36, fontSize: 150, lineHeight: 160, fontWeight: '700', color: c.lavender, letterSpacing: -6 },
  bigLabel: { position: 'absolute', right: 22, top: 26, fontSize: 10, fontWeight: '600', color: c.blue, letterSpacing: 0.6 },
  body: { paddingHorizontal: 16, paddingTop: 12, gap: 10 },
  name: { color: c.ink, fontSize: 42, lineHeight: 50, fontWeight: '700', letterSpacing: -1 },
  subtitle: { color: c.muted, fontSize: 12, lineHeight: 17, marginTop: -4 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4, marginBottom: 4 },
  media: { borderRadius: 28, overflow: 'hidden', borderWidth: 2, borderColor: c.ink, marginTop: 4 },
  familiar: { borderRadius: 26, backgroundColor: c.ink, padding: 18, gap: 10, marginTop: 4 },
  comparison: { color: c.white, fontSize: 19, lineHeight: 24, fontWeight: '700' },
  context: { color: '#B9BBC3', fontSize: 12, lineHeight: 18 },
  card: { borderRadius: 26, backgroundColor: c.white, borderWidth: 2, borderColor: c.ink, paddingHorizontal: 18, paddingVertical: 16, gap: 11 },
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
