// Interactive video lesson, always in landscape. The film itself is built in video-src/.
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import * as Orientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { courseMissions } from '../../src/lib/logic';
import { useStore } from '../../src/lib/store';
import { C } from '../../src/ui';
import { hasVideo, videoPage } from '../../src/video';

type Message = { t: 'pos'; i: number } | { t: 'done' | 'next' | 'close' | 'error' };

export default function VideoScreen() {
  const params = useLocalSearchParams<{ id: string; c?: string }>();
  const id = Number(params.id);
  const fromList = params.c === 'R'; // opened from the video list, whatever course is chosen
  const { model, ready, videoAt, set } = useStore();
  const ok = hasVideo(fromList ? 'R' : model ?? 'L', id);
  const web = useRef<WebView<object>>(null);
  const following = fromList ? courseMissions('R')[courseMissions('R').indexOf(id) + 1] : undefined;

  useEffect(() => {
    if (!ready) return;
    if (!ok) { router.replace(`/lesson/${id}`); return; }
    Orientation.lockAsync(Orientation.OrientationLock.LANDSCAPE).catch(() => {});
    return () => { Orientation.lockAsync(Orientation.OrientationLock.PORTRAIT_UP).catch(() => {}); };
  }, [ready, ok, id]);

  // built once per lesson: saving the position must not reload the page
  const html = useMemo(
    () => (ready && ok ? videoPage(id, videoAt[id] ?? 0, !fromList ? 'Zur Mission' : following ? 'Nächstes Video' : 'Fertig') : null),
    [ready, ok, id],
  );

  const onMessage = (e: WebViewMessageEvent) => {
    let m: Message;
    try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (m.t === 'pos') { if (videoAt[id] !== -1) set({ videoAt: { ...videoAt, [id]: m.i } }); }
    else if (m.t === 'done') {
      set({ videoAt: { ...videoAt, [id]: -1 } }); // -1 = watched
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (m.t === 'next') {
      if (!fromList) router.replace(`/lesson/${id}?step=task`);
      else if (following) router.replace(`/video/${following}?c=R`);
      else router.back();
    } else if (m.t === 'close') router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#05081A' }}>
      <StatusBar hidden />
      {html ? (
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
          style={{ flex: 1, backgroundColor: '#05081A' }}
        />
      ) : <ActivityIndicator style={{ flex: 1 }} color={C.text} />}
    </View>
  );
}
