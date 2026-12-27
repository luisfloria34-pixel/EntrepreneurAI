// Interactive video lesson, always in landscape. The film itself is built in video-src/.
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import * as Orientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, BackHandler, Dimensions, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { courseMissions, dayKey, gate, givesTask, levelOf, mayOpen, MODELS, openTask, type Model } from '../../src/lib/logic';
import { usePlan } from '../../src/lib/plan';
import { useStore } from '../../src/lib/store';
import { C, goBack, Pressable, Text } from '../../src/ui';
import { hasVideo, videoPage } from '../../src/video';

type Message = { t: 'pos'; i: number } | { t: 'sub'; s: string; load?: boolean; i?: number; go?: boolean } | { t: 'dark'; on: boolean } | { t: 'rate'; r: number } | { t: 'done' | 'next' | 'close' | 'error' | 'beat' };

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
  const { ready, videoAt, lang, sub, filmDark, filmRate, model, done, exams, proofs, due, set } = useStore();
  const plan = usePlan();
  const x = { course: listed ?? model ?? 'L', done, exams, proofs, due };
  const paid = !id || done.includes(id) || mayOpen(plan, levelOf(id), !listed || listed === (model ?? 'L'));
  const free = (film: number) => videoAt[film] === -1 || gate(film, x, dayKey()) === 'open';
  const allowed = useRef<number | null>(null); // decided once per film: finishing it must not close it
  if (ready && paid && free(id)) allowed.current = id;
  const open = paid && allowed.current === id;
  const task = givesTask(id, x) && gate(id, x, dayKey()) === 'open';
  const ok = hasVideo(id);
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
    if (!open) { leave(() => router.replace(paid ? `/lesson/${id}` : '/paywall')); return; }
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
  const [turn, setTurn] = useState(0); // a new number builds the page again: other voice, or iOS ended the page
  const from = useRef<{ id: number; i: number; go: boolean; sub: string | null } | null>(null);
  const beat = useRef(0), revived = useRef(0), scene = useRef(0);
  useEffect(() => {
    if (!ready || !ok || !open) return;
    let current = true;
    setHtml(null);
    const at = from.current?.id === id ? from.current : null;
    from.current = null;
    scene.current = at?.i ?? Math.max(0, videoAt[id] ?? 0);
    beat.current = Date.now() + 8000; // time to load
    videoPage(id, at?.i ?? videoAt[id] ?? 0, !listed || task ? 'Zur Mission' : following && free(following) ? 'Nächstes Video' : 'Fertig', lang, at ? at.sub : sub, filmDark, at?.go, filmRate).then((page) => { if (current) setHtml(page); }).catch(() => { if (current) leave(goBack); });
    return () => { current = false; };
  }, [ready, ok, open, id, lang, turn]);

  // iOS may end the page when memory runs short, and reload() of a page made from text stays empty:
  // build it again at the same scene. If it keeps dying, leave instead of showing a dead screen.
  const revive = () => {
    if (left.current) return;
    if (++revived.current > 2) return leave(goBack);
    from.current = { id, i: scene.current, go: false, sub };
    setTurn((n) => n + 1);
  };
  const reviveRef = useRef(revive);
  reviveRef.current = revive;
  useEffect(() => {
    if (!html) return;
    const wake = AppState.addEventListener('change', () => { beat.current = Date.now() + 4000; });
    const id = setInterval(() => { if (AppState.currentState === 'active' && Date.now() - beat.current > 8000) reviveRef.current(); }, 2000);
    return () => { wake.remove(); clearInterval(id); };
  }, [html]);

  const onMessage = (e: WebViewMessageEvent) => {
    if (left.current) return;
    let m: Message;
    try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    beat.current = Math.max(beat.current, Date.now());
    if (m.t === 'pos') { scene.current = m.i; if (videoAt[id] !== -1) set({ videoAt: { ...videoAt, [id]: m.i } }); }
    else if (m.t === 'sub') {
      set({ sub: m.s });
      if (m.load) { from.current = { id, i: m.i ?? 0, go: !!m.go, sub: m.s }; setTurn((n) => n + 1); } // the other voice; otherwise the page has switched by itself
    }
    else if (m.t === 'dark') set({ filmDark: m.on });
    else if (m.t === 'rate') set({ filmRate: m.r });
    else if (m.t === 'done') {
      // -1 = watched; the task counts from now until the end of the day
      set({ videoAt: { ...videoAt, [id]: -1 }, ...(task && !openTask(x) ? { due: { id, day: dayKey() } } : {}) });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (m.t === 'next') {
      if (!listed || task) leave(() => router.replace(`/lesson/${id}?step=task`));
      else if (following && free(following)) router.setParams({ id: String(following) }); // stays in landscape
      else leave(goBack);
    } else if (m.t === 'close') leave(goBack);
  };

  const messageRef = useRef(onMessage);
  messageRef.current = onMessage;
  const back = filmDark ? '#0A0B0E' : '#FFFFFF';
  // the page weighs almost a megabyte: hand it over once, not on every change of the app state
  const film = useMemo(() => html ? (
    <WebView<object>
      key={`${id}-${turn}`}
      source={{ html }}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={(r) => r.url.startsWith('about:') || r.url.startsWith('data:')}
      onMessage={(e) => messageRef.current(e)}
      onContentProcessDidTerminate={() => reviveRef.current()}
      onRenderProcessGone={() => { reviveRef.current(); return true; }}
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      textZoom={100}
      contentInsetAdjustmentBehavior="never"
      style={{ flex: 1, backgroundColor: back }}
    />
  ) : null, [html]);
  return (
    <View style={{ flex: 1, backgroundColor: back }}>
      <StatusBar hidden />
      {leaving ? null : film ?? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator color={C.sub} />
          <Pressable accessibilityRole="button" accessibilityLabel="✕" onPress={() => leave(goBack)} style={{ position: 'absolute', top: 16, left: 60, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: C.sub, fontSize: 22 }}>✕</Text></Pressable>
        </View>
      )}
    </View>
  );
}
