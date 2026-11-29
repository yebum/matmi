import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AllergenSelector } from '../src/components/AllergenSelector';
import { ComfortSlider } from '../src/components/ComfortSlider';
import { DishImage, Eyebrow, Screen, TagChip, display } from '../src/components/UI';
import { allergenLabel, foodCultures, sensitivityFields } from '../src/data/personalization';
import { getSupportedFood, type SupportedFood } from '../src/data/supportedFoods';
import { journeySummary } from '../src/features/foodJourney';
import { listMyReviews, type MyReview } from '../src/services/communityReviews';
import { useProfile } from '../src/store/ProfileContext';
import { colors as c } from '../src/theme';

type HistoryTab = 'Tried' | 'Reviews' | 'Saved';
const likeOptions = ['Fried food', 'Cheese', 'Beef', 'Crispy', 'Spicy'];
const summaryKeys = ['spicy', 'rich', 'strongAroma'] as const;

export default function MyMatmi() {
  const router = useRouter();
  const { profile, culture, setCulture, setSensitivity, toggleAllergen, toggleLike, toggleAvoid,
    triedFoodIds, myReviewIds, savedDishIds, matchFor } = useProfile();
  const [tab, setTab] = useState<HistoryTab>(savedDishIds.length ? 'Saved' : 'Tried');
  const [editing, setEditing] = useState(false);
  const [reviews, setReviews] = useState<MyReview[]>([]);
  const [reviewsState, setReviewsState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [retry, setRetry] = useState(0);
  const metrics = journeySummary({ triedFoodIds, myReviewIds });
  const selectedCulture = foodCultures.find(item => item.value === culture) ?? foodCultures[0];
  const reviewIdsKey = myReviewIds.join(',');

  useEffect(() => {
    if (tab !== 'Reviews') return;
    if (myReviewIds.length === 0) { setReviews([]); setReviewsState('ready'); return; }
    let active = true;
    setReviewsState('loading');
    listMyReviews(myReviewIds).then(items => {
      if (active) { setReviews(items); setReviewsState('ready'); }
    }).catch(() => { if (active) setReviewsState('error'); });
    return () => { active = false; };
  }, [tab, reviewIdsKey, retry]);

  const openFood = (id: string) => router.push({ pathname: '/food/[id]', params: { id } });
  const foodRow = (food: SupportedFood, note?: string) => {
    const score = matchFor(food).score;
    return <Pressable key={food.id} accessibilityRole="button" accessibilityLabel={`Open ${food.name}, ${food.country}`} onPress={() => openFood(food.id)} style={({ pressed }) => [s.foodRow, pressed && { opacity: 0.86 }]}>
      <View style={s.thumb}><DishImage id={food.id} width={56} height={44} /></View>
      <View style={s.foodCopy}><Text numberOfLines={1} style={s.foodName}>{food.name}</Text><Text numberOfLines={1} style={s.country}>{food.country} · {food.subtitle}{note ? ` · ${note}` : ''}</Text></View>
      <View style={[s.match, score < 80 && { backgroundColor: c.paleLime }]}><Text style={s.matchText}>{score}%</Text></View>
    </Pressable>;
  };
  const foodsFor = (ids: string[]) => [...new Set(ids)].map(getSupportedFood).filter((food): food is SupportedFood => !!food);
  const levels = summaryKeys.map(key => ({ key, field: sensitivityFields.find(item => item.key === key)!, value: profile.sensitivities[key] }));
  const heat = profile.sensitivities.spicy <= 3 ? 'Mild heat' : profile.sensitivities.spicy <= 6 ? 'Medium heat' : 'Loves heat';
  const texture = profile.sensitivities.unfamiliarTexture >= 6 ? 'open to new textures' : 'prefers familiar textures';
  const summary = `${heat}, ${texture}.${profile.allergens.length ? ` Flags ${profile.allergens.map(allergenLabel).join(', ').toLowerCase()}.` : ''}`;
  const empty = (text: string, cta: string, onPress: () => void) => <View style={s.empty}><Text style={s.emptyText}>{text}</Text><Pressable accessibilityRole="button" onPress={onPress}><Text style={s.link}>{cta}</Text></Pressable></View>;

  return <Screen nav="profile" scroll contentStyle={s.content}>
    <View style={s.header}><View style={{ flex: 1, gap: 4 }}><Text style={[s.title, display]}>My MATMI</Text><Text style={s.subtitle}>{selectedCulture.label} · your reference taste</Text></View>
      <View style={s.avatar}><Text style={s.avatarText}>{selectedCulture.code}</Text></View></View>
    <View style={s.profileCard}>
      <View style={s.cardHeader}><Eyebrow color={c.lime}>Your taste profile</Eyebrow>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: editing }} onPress={() => setEditing(value => !value)} style={s.editChip}><Text style={s.editChipText}>{editing ? 'Done' : 'Edit'}</Text></Pressable></View>
      <Text style={[s.profileSummary, display]}>{summary}</Text>
      <View style={s.levelChips}>{levels.map(item => <View key={item.key} style={s.levelChip}><Text style={s.levelText}>{item.field.shortLabel} {item.value}/10</Text></View>)}
        {profile.likes.slice(0, 2).map(item => <View key={item} style={s.levelChip}><Text style={s.levelText}>♥ {item}</Text></View>)}</View>
    </View>
    {editing && <View style={s.editPanel}>
      <Text style={s.editHeading}>FAMILIAR FOOD CULTURE</Text><View style={s.chips}>{foodCultures.map(item => <Pressable key={item.value} accessibilityRole="button" accessibilityState={{ selected: culture === item.value }} onPress={() => setCulture(item.value)}><TagChip title={item.label} blue={culture === item.value} /></Pressable>)}</View>
      {sensitivityFields.map(field => <ComfortSlider key={field.key} label={field.label} explanation={field.explanation} low={field.low} high={field.high} value={profile.sensitivities[field.key]} onChange={value => setSensitivity(field.key, value)} />)}
      <Text style={s.editHeading}>ALLERGIES TO FLAG</Text><AllergenSelector selected={profile.allergens} onToggle={toggleAllergen} /><Text style={s.disclaimer}>Recipes vary by restaurant. Always confirm allergies with the restaurant.</Text>
      <Text style={s.editHeading}>LIKES</Text><View style={s.chips}>{likeOptions.map(item => <Pressable accessibilityRole="button" accessibilityState={{ selected: profile.likes.includes(item) }} key={item} onPress={() => toggleLike(item)}><TagChip title={item} lime={profile.likes.includes(item)} /></Pressable>)}</View>
      <Text style={s.editHeading}>OTHER AVOIDS</Text><View style={s.chips}>{[...new Set([...profile.avoids, 'Strong fish smell'])].map(item => <Pressable accessibilityRole="button" accessibilityState={{ selected: profile.avoids.includes(item) }} key={item} onPress={() => toggleAvoid(item)}><TagChip title={`${profile.avoids.includes(item) ? '✓ ' : ''}${item}`} blue={profile.avoids.includes(item)} /></Pressable>)}</View>
    </View>}
    <View style={s.stats} accessibilityLabel={`${savedDishIds.length} saved, ${metrics.foodsTried} foods tried in ${metrics.countries} countries, ${metrics.reviewsShared} reviews shared`}>
      <View style={[s.stat, { backgroundColor: c.lavender }]}><Text style={[s.statValue, display]}>{savedDishIds.length}</Text><Text style={s.statLabel}>Saved</Text></View>
      <View style={[s.stat, { backgroundColor: c.paleLime }]}><Text style={[s.statValue, display]}>{metrics.foodsTried}</Text><Text style={s.statLabel}>Tried · {metrics.countries} {metrics.countries === 1 ? 'country' : 'countries'}</Text></View>
      <View style={s.stat}><Text style={[s.statValue, display]}>{metrics.reviewsShared}</Text><Text style={s.statLabel}>Reviews</Text></View>
    </View>
    <View style={s.tabs} accessibilityRole="tablist">
      {(['Saved', 'Tried', 'Reviews'] as const).map(item => <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: tab === item }} onPress={() => setTab(item)} style={[s.tab, tab === item && s.activeTab]}><Text style={[s.tabText, tab === item && s.activeTabText]}>{item}</Text></Pressable>)}
    </View>
    <View style={s.list}>
      {tab === 'Tried' && (foodsFor(triedFoodIds).length ? foodsFor(triedFoodIds).map(food => foodRow(food, 'Tried ✓')) : empty('No foods tried yet.', 'Try the sample menu →', () => router.push({ pathname: '/scanner', params: { mode: 'demo' } })))}
      {tab === 'Saved' && (foodsFor(savedDishIds).length ? foodsFor(savedDishIds).map(food => foodRow(food, triedFoodIds.includes(food.id) ? 'Tried ✓' : undefined)) : empty('No saved foods yet. Tap the bookmark on any Food Lens.', 'Explore dishes →', () => router.push('/home')))}
      {tab === 'Reviews' && (reviewsState === 'loading' ? <Text style={s.status}>Loading experiences…</Text>
        : reviewsState === 'error' ? empty('Reviews temporarily unavailable.', 'Retry →', () => setRetry(value => value + 1))
        : reviews.length ? reviews.map(review => {
          const food = getSupportedFood(review.foodId);
          if (!food) return null;
          return <View key={review.id} style={s.reviewRow}><Text style={s.reviewFood}>{food.name.toLocaleUpperCase()} · {food.country.toLocaleUpperCase()}</Text><Text numberOfLines={2} style={[s.reviewQuote, display]}>“{review.remindedOf}”</Text><Text style={s.reviewScore}>Liked it · {review.likingScore} / 10</Text></View>;
        }) : <View style={s.empty}><Text style={s.emptyText}>No experiences shared yet.</Text><Text style={s.status}>Your reviews help the next traveler.</Text></View>)}
    </View>
    <View style={s.about}><Text style={s.aboutTitle}>ABOUT MATMI</Text><Text style={s.aboutText}>Taste the world, one dish at a time.</Text></View>
  </Screen>;
}

const s = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingBottom: 32, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4, paddingTop: 4, marginBottom: 6 },
  title: { color: c.ink, fontSize: 30, lineHeight: 32, fontWeight: '800', letterSpacing: -0.9 }, subtitle: { color: c.muted, fontSize: 12 },
  avatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: c.lime, borderWidth: 1.5, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' }, avatarText: { color: c.ink, fontSize: 14, fontWeight: '700' },
  profileCard: { borderRadius: 28, backgroundColor: c.ink, padding: 18, gap: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  editChip: { backgroundColor: c.lime, borderRadius: 14, paddingHorizontal: 12, height: 28, justifyContent: 'center' }, editChipText: { color: c.ink, fontSize: 12, fontWeight: '600' },
  profileSummary: { color: c.white, fontSize: 19, lineHeight: 24, fontWeight: '700' },
  levelChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, levelChip: { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 }, levelText: { color: c.white, fontSize: 11, fontWeight: '600' },
  editPanel: { borderRadius: 24, backgroundColor: c.white, borderWidth: 1.5, borderColor: c.line, padding: 16, gap: 11 },
  editHeading: { color: c.muted, fontSize: 10, fontWeight: '700', letterSpacing: 0.6, marginTop: 6 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, disclaimer: { color: c.muted, fontSize: 11, lineHeight: 16 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, minWidth: 0, borderRadius: 18, borderWidth: 1.5, borderColor: c.line, backgroundColor: c.white, paddingHorizontal: 14, paddingVertical: 12 },
  statValue: { color: c.ink, fontSize: 26, lineHeight: 30, fontWeight: '800' }, statLabel: { color: c.muted, fontSize: 11, fontWeight: '600' },
  tabs: { flexDirection: 'row', backgroundColor: c.white, borderWidth: 1.5, borderColor: c.line, borderRadius: 18, padding: 4, gap: 4 },
  tab: { flex: 1, minWidth: 0, minHeight: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, activeTab: { backgroundColor: c.ink }, tabText: { color: c.muted, fontSize: 13, fontWeight: '600' }, activeTabText: { color: c.white },
  list: { gap: 8, minHeight: 80 },
  foodRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, backgroundColor: c.white, borderWidth: 1.5, borderColor: c.line, padding: 10, paddingRight: 14 },
  thumb: { width: 64, height: 56, borderRadius: 14, backgroundColor: c.cream, alignItems: 'center', justifyContent: 'center' },
  foodCopy: { flex: 1, minWidth: 0, gap: 3 }, foodName: { color: c.ink, fontSize: 15, fontWeight: '600' }, country: { color: c.muted, fontSize: 11 },
  match: { backgroundColor: c.lime, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 }, matchText: { color: c.ink, fontSize: 12, fontWeight: '700' },
  empty: { minHeight: 88, justifyContent: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 20, borderWidth: 1.5, borderColor: c.line, borderStyle: 'dashed' }, emptyText: { color: c.ink, fontSize: 13, fontWeight: '500' }, link: { color: c.blue, fontSize: 12, fontWeight: '700' }, status: { color: c.muted, fontSize: 12, lineHeight: 18, paddingVertical: 4 },
  reviewRow: { borderRadius: 20, backgroundColor: c.white, borderWidth: 1.5, borderColor: c.line, padding: 14, gap: 6 }, reviewFood: { color: c.blue, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 }, reviewQuote: { color: c.ink, fontSize: 15, lineHeight: 20, fontWeight: '700' }, reviewScore: { color: c.muted, fontSize: 11 },
  about: { paddingVertical: 11, borderTopWidth: 1, borderTopColor: c.line, marginTop: 8 }, aboutTitle: { color: c.muted, fontSize: 10, fontWeight: '700', marginBottom: 4 }, aboutText: { color: c.ink, fontSize: 12 },
});
