import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { SupportedFood } from '../data/supportedFoods';
import { findAvailableModel, type AvailableModel } from '../features/modelAssets';
import { colors as c, dishImage, hasDishImage } from '../theme';
import { DishImage } from './UI';
import { Icon } from './Icons';

type ViewerElement = HTMLElement & { canActivateAR: boolean; activateAR: () => Promise<void> };
type ARStatusEvent = Event & { detail?: { status?: string } };
const fallback = "AR isn't available on this device. You can still explore the dish in 3D.";

function isIOSDevice(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function FoodModelPreview({ food, height = 330, compact = false }: { food: SupportedFood; height?: number; compact?: boolean }) {
  const [resolved, setResolved] = useState<{ foodId: string; asset: AvailableModel | null } | null>(null);
  const [stage, setStage] = useState<'checking' | 'loading' | 'ready' | 'error'>('checking');
  const [arAvailable, setArAvailable] = useState(false);
  const [retry, setRetry] = useState(0);
  const hostRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ViewerElement | null>(null);
  const asset = resolved?.foodId === food.id ? resolved.asset : null;

  useEffect(() => {
    let active = true;
    setResolved(null); setStage('checking'); setArAvailable(false);
    // Only the five scanned dishes have a GLB; skip the network probe for the rest.
    (food.hasModel ? findAvailableModel(food) : Promise.resolve(null)).then(found => {
      if (!active) return;
      setResolved({ foodId: food.id, asset: found });
      if (found) setStage('loading');
    });
    return () => { active = false; };
  }, [food.id]);

  useEffect(() => {
    if (!asset) return;
    let active = true;
    let element: ViewerElement | null = null;
    const onLoad = () => { if (!active || !element) return; setStage('ready'); setArAvailable(element.canActivateAR && (!isIOSDevice() || !!asset.iosSrc)); };
    const onError = () => { if (active) setStage('error'); };
    const onARStatus = (event: Event) => { if ((event as ARStatusEvent).detail?.status === 'failed') setArAvailable(false); };
    import('@google/model-viewer').then(() => {
      if (!active || !hostRef.current) return;
      element = document.createElement('model-viewer') as ViewerElement;
      element.style.width = '100%'; element.style.height = '100%'; element.style.display = 'block';
      element.setAttribute('src', asset.src);
      element.setAttribute('alt', `Interactive 3D preview of ${food.name}`);
      element.setAttribute('camera-controls', '');
      element.setAttribute('shadow-intensity', '1');
      element.setAttribute('shadow-softness', '0.9');
      element.setAttribute('camera-orbit', '30deg 62deg auto');
      element.setAttribute('field-of-view', '26deg');
      element.setAttribute('interaction-prompt', 'none');
      element.setAttribute('auto-rotate', '');
      element.setAttribute('auto-rotate-delay', '2500');
      element.setAttribute('rotation-per-second', '14deg');
      element.style.setProperty('--poster-color', 'transparent');
      element.setAttribute('ar', '');
      element.setAttribute('ar-modes', 'webxr scene-viewer quick-look');
      if (asset.iosSrc) element.setAttribute('ios-src', asset.iosSrc);
      element.addEventListener('load', onLoad);
      element.addEventListener('error', onError);
      element.addEventListener('ar-status', onARStatus);
      hostRef.current.appendChild(element);
      viewerRef.current = element;
    }).catch(() => { if (active) setStage('error'); });
    return () => {
      active = false;
      if (element) {
        element.removeEventListener('load', onLoad);
        element.removeEventListener('error', onError);
        element.removeEventListener('ar-status', onARStatus);
        element.remove();
      }
      viewerRef.current = null;
    };
  }, [asset?.src, asset?.iosSrc, food.name, retry]);

  const showPoster = stage !== 'ready';
  return <View style={[s.stage, compact && s.compactStage, { height }]}>
    <View pointerEvents="none" style={s.turntable} />
    {showPoster && <View pointerEvents="none" style={s.posterWrap}>{hasDishImage(food.id) ? <Image source={{ uri: dishImage(food.id) }} resizeMode="contain" style={s.poster} accessibilityLabel={`${food.name}`} /> : <DishImage id={food.id} width={250} height={180} />}</View>}
    {asset && <div ref={hostRef} style={{ position: 'absolute', inset: 0, opacity: stage === 'ready' ? 1 : 0, transition: 'opacity .5s ease' }} />}
    <View style={s.bar} pointerEvents="box-none">
      {stage === 'error' ? <Pressable accessibilityRole="button" onPress={() => { setStage('loading'); setRetry(value => value + 1); }} style={s.pill}><Text style={s.pillText}>3D unavailable · Try again</Text></Pressable>
        : asset ? <View style={s.pill}><Icon name="rotate" size={12} color={c.blue} /><Text style={s.pillText}>{stage === 'ready' ? 'Drag to rotate' : 'Loading 3D…'}</Text></View> : null}
      {stage === 'ready' && arAvailable && <Pressable accessibilityRole="button" onPress={() => viewerRef.current?.activateAR().catch(() => setArAvailable(false))} style={[s.pill, s.arPill]}><Text style={[s.pillText, { color: c.ink }]}>View in AR</Text></Pressable>}
    </View>
    {stage === 'ready' && !arAvailable && <Text accessibilityLabel={fallback} style={s.srOnly}>{fallback}</Text>}
  </View>;
}

const s = StyleSheet.create({
  stage: { width: '100%', overflow: 'hidden', borderBottomLeftRadius: 40, borderBottomRightRadius: 40, backgroundColor: c.lavender, backgroundImage: 'radial-gradient(90% 80% at 50% 58%, #FFFFFF 0%, #EEF0FF 62%)' } as object,
  compactStage: { borderRadius: 0, backgroundColor: '#4F63F6', backgroundImage: 'linear-gradient(160deg, #6A79FF 0%, #2C37B5 100%)' } as object,
  turntable: { position: 'absolute', left: '14%', right: '14%', bottom: '17%', height: 64, borderRadius: 200, borderWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(79,99,246,0.45)' },
  posterWrap: { position: 'absolute', left: 0, right: 0, top: 54, bottom: 40, alignItems: 'center', justifyContent: 'center' },
  poster: { width: '78%', height: '100%' },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 14, flexDirection: 'row', justifyContent: 'center', gap: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: c.white, borderRadius: 13, paddingHorizontal: 10, height: 26 },
  arPill: { backgroundColor: c.lime, borderWidth: 1.5, borderColor: c.ink },
  pillText: { color: c.blue, fontSize: 11, fontWeight: '600' },
  srOnly: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
});
