// Interactive video lesson, always in landscape. The film itself is built in video-src/.
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import * as Orientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Dimensions, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { courseMissions, levelOf, mayOpen, MODELS, type Model } from '../../src/lib/logic';
import { usePlan } from '../../src/lib/plan';
import { useStore } from '../../src/lib/store';
import { C, goBack, Pressable, Text } from '../../src/ui';
import { hasVideo, isClean, videoPage } from '../../src/video';

type Message = { t: 'pos'; i: number } | { t: 'sub'; s: string } | { t: 'dark'; on: boolean } | { t: 'done' | 'next' | 'close' | 'error' };

/** Turns the phone upright and waits until it has happened (at most a second) */
async function turnUpright() {
  // never wait forever: the way out must work even if the phone does not answer
  await Promise.race([Orientation.lockAsync(Orientation.OrientationLock.PORTRAIT_UP).catch(() => {}), new Promise((r) => setTimeout(r, 800))]);
  for (let i = 0; i < 20; i++) {
    const { width, height } = Dimensions.get('window');
    if (height > width) break;
    await new Promise((r) => setTimeout(r, 50));
  }
  await new Promise((r) => setTimeout(r, 120)); // let the rotation settle
}

export default function VideoScreen() {
  const params = useLocalSearchParams<{ id: string; c?: string }>();
  const id = Number(params.id);
  const listed = MODELS.find((m) => m === params.c) as Model | undefined; // opened from the video list of this course
  const { ready, videoAt, lang, sub, filmDark, model, done, set } = useStore();
  const plan = usePlan();
  const open = !id || done.includes(id) || mayOpen(plan, levelOf(id), !listed || listed === (model ?? 'L'));
  const ok = hasVideo(id);
  const web = useRef<WebView<object>>(null);
  const following = listed ? courseMissions(listed)[courseMissions(listed).indexOf(id) + 1] : undefined;

  // Changing screens while the phone rotates can freeze iOS. So: end the film, rotate, and only then navigate.
  const [leaving, setLeaving] = useState(false);
  const left = useRef(false);
  const leave = useCallback((go: () => void) => {
    if (left.current) return;
    left.current = true;
    setLeaving(true);
    turnUpright().then(go);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!open) { leave(() => router.replace('/paywall')); return; }
    if (!ok) { router.replace(`/lesson/${id}`); return; }
    Orientation.lockAsync(Orientation.OrientationLock.LANDSCAPE).catch(() => {});
    // safety net for exits that did not go through leave()
    return () => { if (!left.current) Orientation.lockAsync(Orientation.OrientationLock.PORTRAIT_UP).catch(() => {}); };
  }, [ready, ok, open]);
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => { leave(goBack); return true; });
    return () => back.remove();
  }, [leave]);

  // built once per lesson: saving the position must not reload the page
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    if (!ready || !ok || !open) return;
    let current = true;
    setHtml(null);
    videoPage(id, videoAt[id] ?? 0, !listed ? 'Zur Mission' : following ? 'Nächstes Video' : 'Fertig', lang, sub, filmDark).then((page) => { if (current) setHtml(page); }).catch(() => { if (current) leave(goBack); });
    return () => { current = false; };
  }, [ready, ok, open, id, lang]);

  const onMessage = (e: WebViewMessageEvent) => {
    if (left.current) return;
    let m: Message;
    try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (m.t === 'pos') { if (videoAt[id] !== -1) set({ videoAt: { ...videoAt, [id]: m.i } }); }
    else if (m.t === 'sub') set({ sub: m.s }); // the page has already switched
    else if (m.t === 'dark') set({ filmDark: m.on });
    else if (m.t === 'done') {
      set({ videoAt: { ...videoAt, [id]: -1 } }); // -1 = watched
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (m.t === 'next') {
      if (!listed) leave(() => router.replace(`/lesson/${id}?step=task`));
      else if (following) router.setParams({ id: String(following) }); // stays in landscape
      else leave(goBack);
    } else if (m.t === 'close') leave(goBack);
  };

  const back = !isClean(id) ? '#05081A' : filmDark ? '#0A0B0E' : '#FFFFFF';
  return (
    <View style={{ flex: 1, backgroundColor: back }}>
      <StatusBar hidden />
      {leaving ? null : html ? (
        <WebView<object>
          key={id}
          ref={web}
          source={{ html }}
          originWhitelist={['*']}
          onShouldStartLoadWithRequest={(r) => r.url.startsWith('about:') || r.url.startsWith('data:')}
          onMessage={onMessage}
          onContentProcessDidTerminate={() => web.current?.reload()}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          scrollEnabled={false}
          bounces={false}
          overScrollMode="never"
          textZoom={100}
          contentInsetAdjustmentBehavior="never"
          style={{ flex: 1, backgroundColor: back }}
        />
      ) : (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator color={C.sub} />
          <Pressable accessibilityRole="button" accessibilityLabel="✕" onPress={() => leave(goBack)} style={{ position: 'absolute', top: 16, left: 60, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.sub, fontSize: 22 }}>✕</Text></Pressable>
        </View>
      )}
    </View>
  );
}
