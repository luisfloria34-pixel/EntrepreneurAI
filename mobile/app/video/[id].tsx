// Interactive video lesson, always in landscape.
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import * as Orientation from 'expo-screen-orientation';
import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ImageBackground, PanResponder, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { lesson } from '../../src/content';
import { useStore } from '../../src/lib/store';
import { Button, C, P, Silver } from '../../src/ui';
import { videoFor } from '../../src/video';
import type { Step, Video } from '../../src/video/types';

const MONO = 'Courier';
const INK = '#161513';

/** Captions: short lines, the spoken words light up */
function chunks(text: string, max = 46) {
  const out: string[] = [];
  for (const word of text.split(' ')) {
    const last = out[out.length - 1];
    if (last !== undefined && (last + ' ' + word).length <= max) out[out.length - 1] = last + ' ' + word;
    else out.push(word);
  }
  return out;
}
const msPerChar = 68;

function Caption({ text, elapsed }: { text: string; elapsed: number }) {
  const parts = chunks(text);
  let start = 0, i = 0;
  while (i < parts.length - 1 && elapsed > start + parts[i].length * msPerChar) start += parts[i++].length * msPerChar;
  const words = parts[i].split(' ');
  let at = start;
  return (
    <View accessibilityLiveRegion="polite" style={{ alignSelf: 'center', maxWidth: '88%', backgroundColor: 'rgba(0,0,0,0.82)', borderRadius: 16, paddingHorizontal: 20, paddingVertical: 10 }}>
      <Text accessibilityLabel={text} style={{ fontSize: 22, lineHeight: 30, fontWeight: '800', textAlign: 'center', color: '#6F778A' }}>
        {words.map((w, n) => { const on = elapsed >= at; at += (w.length + 1) * msPerChar; return <Text key={n} style={on ? { color: '#FFFFFF' } : undefined}>{n ? ' ' : ''}{w}</Text>; })}
      </Text>
    </View>
  );
}

const Appear = ({ children }: { children: React.ReactNode }) => {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 350, useNativeDriver: true }).start(); }, [v]);
  return <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>{children}</Animated.View>;
};

const BonRow = ({ a, b, big }: { a: string; b: string; big?: boolean }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 }}>
    <Text style={{ color: INK, fontFamily: MONO, fontSize: big ? 21 : 16, fontWeight: '700' }}>{a}</Text>
    <Text style={{ color: INK, fontFamily: MONO, fontSize: big ? 21 : 16, fontWeight: '700' }}>{b}</Text>
  </View>
);

function Scene({ blocks }: { blocks: Step[] }) {
  const lines = blocks.filter((b) => b[0] === 'line' || b[0] === 'total') as ['line' | 'total', string, string][];
  const box = { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(170,190,240,0.25)', backgroundColor: 'rgba(20,34,72,0.85)', paddingHorizontal: 16, paddingVertical: 10 };
  return (
    <View style={{ gap: 8 }}>
      {blocks.map((b, n) => {
        if (b[0] === 'tag') return (
          <Appear key={n}><View style={{ alignSelf: 'center', backgroundColor: '#FFF', borderRadius: 8, paddingHorizontal: 26, paddingVertical: 14, alignItems: 'center' }}>
            <Text style={{ color: INK, fontFamily: MONO, fontSize: 15 }}>{b[1]}</Text><Text style={{ color: INK, fontSize: 56, fontWeight: '800' }}>{b[2]}</Text>
          </View></Appear>
        );
        if (b[0] === 'card') return <Appear key={n}><View style={box}><Text style={{ color: C.text, fontSize: 16, fontWeight: '800' }}>{b[1]}</Text><Text style={{ color: C.soft, fontSize: 16 }}>{b[2]}</Text></View></Appear>;
        if (b[0] === 'row') return (
          <Appear key={n}><View style={[box, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
            <Text style={{ color: C.text, fontSize: 16, flex: 1 }}>{b[1]}</Text>
            <View style={{ borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3, backgroundColor: b[3] ? '#1F7A4D' : '#444B5E' }}><Text style={{ color: '#FFF', fontWeight: '800', fontSize: 14 }}>{b[2]}{b[3] ? ' ✓' : ''}</Text></View>
          </View></Appear>
        );
        if (b[0] === 'msg') return (
          <Appear key={n}><View style={{ alignSelf: b[2] ? 'flex-end' : 'flex-start', maxWidth: '90%', borderRadius: 18, borderBottomLeftRadius: b[2] ? 18 : 4, backgroundColor: b[2] ? C.navy : '#161F3B', paddingHorizontal: 16, paddingVertical: 10 }}>
            <Text style={{ color: C.text, fontSize: 17 }}>{b[1]}</Text>
          </View></Appear>
        );
        return null;
      })}
      {lines.length ? (
        <Appear><View style={{ backgroundColor: '#FFF', padding: 14 }}>
          {lines.map((l, n) => l[0] === 'line' ? <Appear key={n}><BonRow a={l[1]} b={l[2]} /></Appear> : (
            <Appear key={n}><View style={{ borderTopWidth: 2, borderStyle: 'dashed', borderColor: INK, marginTop: 6, paddingTop: 4 }}><BonRow a={l[1]} b={l[2]} big /></View></Appear>
          ))}
        </View></Appear>
      ) : null}
    </View>
  );
}

/** Drag or tap the track; −/+ for fine steps */
function PriceSlider({ min, max, value, onChange }: { min: number; max: number; value: number; onChange: (v: number) => void }) {
  const width = useRef(1);
  const left = useRef(0);
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v))));
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => { left.current = e.nativeEvent.pageX - e.nativeEvent.locationX; set(min + (e.nativeEvent.locationX / width.current) * (max - min)); },
    onPanResponderMove: (_e, g) => set(min + ((g.moveX - left.current) / width.current) * (max - min)),
  })).current;
  const step = (d: number, label: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => set(value + d)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#FFF', fontSize: 24, fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      {step(-1, '−')}
      <View {...pan.panHandlers} onLayout={(e) => { width.current = e.nativeEvent.layout.width; }} style={{ flex: 1, height: 44, justifyContent: 'center' }}>
        <View pointerEvents="none" style={{ height: 10, borderRadius: 5, backgroundColor: C.idle }}>
          <Silver style={{ height: 10, borderRadius: 5, width: `${((value - min) / (max - min)) * 100}%` }} />
        </View>
      </View>
      {step(1, '+')}
    </View>
  );
}

export default function VideoScreen() {
  const params = useLocalSearchParams<{ id: string; c?: string }>();
  const id = Number(params.id);
  const fromList = params.c === 'R'; // opened from the video list: always the German Reselling video
  const { t, lang, model, ready } = useStore();
  const video = fromList ? videoFor('R', 'de', id) : videoFor(model ?? 'L', lang, id);
  // wait for the saved state, else a cold start picks the wrong course
  useEffect(() => {
    if (!ready) return;
    Orientation.lockAsync(Orientation.OrientationLock.LANDSCAPE).catch(() => {});
    return () => { Orientation.lockAsync(Orientation.OrientationLock.PORTRAIT_UP).catch(() => {}); Speech.stop(); };
  }, [ready]);
  useEffect(() => { if (ready && !video) router.replace(`/lesson/${id}`); }, [ready, video, id]);
  return ready && video ? <Player id={id} video={video} title={lesson(fromList ? 'de' : lang, id, t)?.title ?? ''} mission={!fromList || (model === 'R' && lang === 'de')} /> : null;
}

function Player({ id, video, title, mission }: { id: number; video: Video; title: string; mission: boolean }) {
  const { t, videoPos, set } = useStore();
  const insets = useSafeAreaInsets();
  const short = useWindowDimensions().height < 400; // small phones: tighter answers
  const saved = videoPos[id] ?? 0;
  const [i, setI] = useState(saved > 0 && saved < video.length ? saved : -1); // -1 = start card
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [price, setPrice] = useState(0);
  const mistakes = useRef(0);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const side = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const step: Step | undefined = started ? video[i] : undefined;
  const ended = started && i >= video.length;

  const go = (n: number) => {
    setPicked(null); setElapsed(0);
    const s = video[n];
    if (s?.[0] === 'price') setPrice(s[4]);
    setI(n);
    set({ videoPos: { ...videoPos, [id]: n >= video.length ? -1 : n } });
  };
  const start = (n: number) => { mistakes.current = 0; setStarted(true); go(n); };

  // scene changes advance by themselves; speech and caption run together
  useEffect(() => {
    if (!step || paused) return;
    if (step[0] === 'ask' || step[0] === 'price' || step[0] === 'next') return;
    if (step[0] !== 'say') {
      const wait = setTimeout(() => go(i + 1), step[0] === 'clear' ? 150 : 550);
      return () => clearTimeout(wait);
    }
    let timed = false, spoken = !sound, gone = false;
    const done = () => { if (!gone && timed && spoken) { gone = true; setTimeout(() => go(i + 1), 450); } };
    const begin = Date.now();
    setElapsed(0);
    const tick = setInterval(() => setElapsed(Date.now() - begin), 90);
    const min = setTimeout(() => { timed = true; done(); }, 900 + step[1].length * msPerChar);
    const fallback = setTimeout(() => { spoken = true; done(); }, 2500 + step[1].length * 130);
    if (sound) Speech.speak(step[1].replace(/€/g, ' Euro'), { language: 'de-DE', onDone: () => { spoken = true; done(); }, onError: () => { spoken = true; done(); } });
    return () => { gone = true; clearInterval(tick); clearTimeout(min); clearTimeout(fallback); Speech.stop(); };
  }, [i, started, paused, sound]);

  // everything shown since the last 'clear'
  const blocks = useMemo(() => {
    const seen = video.slice(0, Math.max(0, Math.min(i + 1, video.length)));
    const from = seen.map((s) => s[0]).lastIndexOf('clear') + 1;
    return seen.slice(from).filter((s) => ['tag', 'card', 'row', 'line', 'total', 'msg'].includes(s[0]));
  }, [i, video]);

  // answer order is mixed but stable per question
  const order = useMemo(() => [0, 1, 2].map((k) => (k + i + id) % 3), [i, id]);

  const answer = (n: number) => {
    setPicked(n);
    if (n !== 0) mistakes.current += 1;
    Haptics.notificationAsync(n === 0 ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
  };
  const chip = (label: string, onPress: () => void, a11y = label) => (
    <Pressable accessibilityRole="button" accessibilityLabel={a11y} onPress={onPress} style={{ minWidth: 44, height: 36, borderRadius: 18, borderWidth: 1, borderColor: '#2B4A8C', backgroundColor: '#0A1022', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 }}>
      <Text style={{ color: C.text, fontWeight: '800', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );

  let panel: React.ReactNode = null;
  if (step?.[0] === 'ask') {
    const [, question, right, w1, w2, why, tip] = step;
    const options = [right, w1, w2];
    panel = (
      <View style={{ gap: short ? 6 : 8 }}>
        <Text accessibilityRole="header" style={{ color: C.text, fontSize: 21, fontWeight: '800' }}>{question}</Text>
        {order.map((n) => (
          <Pressable key={n} accessibilityRole="button" disabled={picked === 0} onPress={() => answer(n)}
            style={{ borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, paddingHorizontal: 14, paddingVertical: short ? 6 : 10, borderColor: picked === n ? (n === 0 ? '#3ECF8E' : C.danger) : C.navy, backgroundColor: picked === n ? (n === 0 ? '#0E2A22' : '#2A1016') : '#0A1022' }}>
            <Text style={{ color: C.text, fontSize: 16, fontWeight: '700' }}>{options[n]}</Text>
          </Pressable>
        ))}
        {picked === null ? null : <Text accessibilityLiveRegion="polite" style={{ color: C.text, fontSize: 15 }}><Text style={{ fontWeight: '800' }}>{t(picked === 0 ? 'right' : 'wrong')} </Text>{picked === 0 ? why : tip}</Text>}
        {picked === 0 ? <Button title={t('next')} onPress={() => go(i + 1)} /> : null}
      </View>
    );
  } else if (step?.[0] === 'price') {
    const [, question, min, max, , from, to, why] = step;
    const ok = price >= from && price <= to;
    panel = (
      <View style={{ gap: 10 }}>
        <Text accessibilityRole="header" style={{ color: C.text, fontSize: 19, fontWeight: '800' }}>{question}</Text>
        <Text style={{ color: C.text, fontSize: 40, fontWeight: '800', textAlign: 'center' }}>{price} €</Text>
        <PriceSlider min={min} max={max} value={price} onChange={setPrice} />
        <Text accessibilityLiveRegion="polite" style={{ color: ok ? '#3ECF8E' : C.warn, fontSize: 15, fontWeight: '700', textAlign: 'center' }}>{ok ? why : t(price > to ? 'tooHigh' : 'tooLow')}</Text>
        <Button title={t('next')} disabled={!ok} onPress={() => go(i + 1)} />
      </View>
    );
  } else if (step?.[0] === 'next') panel = <Button title={t('next')} onPress={() => go(i + 1)} />;

  return (
    <ImageBackground source={require('../../assets/bg.jpg')} style={{ flex: 1, backgroundColor: C.bg }} resizeMode="cover" imageStyle={{ width: '100%', height: '100%' }}>
      <StatusBar hidden />
      <View style={{ flex: 1, paddingTop: Math.max(insets.top, 10), paddingBottom: Math.max(insets.bottom, 10), paddingLeft: Math.max(insets.left, 16), paddingRight: Math.max(insets.right, 16), gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {chip('✕', () => router.back(), t('back'))}
          <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: C.idle, overflow: 'hidden' }}>
            <Silver style={{ height: 8, width: `${(Math.max(0, started ? i : saved) / video.length) * 100}%` }} />
          </View>
          {chip(sound ? t('soundOn') : t('soundOff'), () => setSound(!sound))}
          {chip(paused ? t('play') : t('pause'), () => setPaused(!paused))}
        </View>

        {!started ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <Text accessibilityRole="header" style={{ color: C.text, fontSize: 32, fontWeight: '800', textAlign: 'center' }}>{title}</Text>
            <P dim center>{t('videoHint')}</P>
            <View style={{ width: 300, gap: 8 }}>
              <Button title={t(i > 0 ? 'resume' : 'play')} onPress={() => start(Math.max(0, i))} />
              {i > 0 ? <Button variant="link" title={t('fromStart')} onPress={() => start(0)} /> : null}
            </View>
          </View>
        ) : ended ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <Text accessibilityRole="header" style={{ color: C.text, fontSize: 36, fontWeight: '800' }}>{t('videoDone')}</Text>
            <P dim center>{t('mistakesN').replace('{n}', String(mistakes.current))}</P>
            <View style={{ width: 300, gap: 8 }}>
              <Button title={t(mission ? 'toMission' : 'next')} onPress={() => (mission ? router.replace(`/lesson/${id}?step=task`) : router.back())} />
              <Button variant="link" title={t('againBtn')} onPress={() => start(0)} />
            </View>
          </View>
        ) : (
          <View style={{ flex: 1, flexDirection: 'row', gap: 20 }}>
            {blocks.length || !panel ? (
              <ScrollView ref={scroll} onContentSizeChange={() => scroll.current?.scrollToEnd()} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
                <View style={{ width: '100%', maxWidth: panel ? undefined : 520, alignSelf: 'center' }}><Scene blocks={blocks} /></View>
              </ScrollView>
            ) : null}
            {panel ? (
              <ScrollView ref={side} onContentSizeChange={() => { if (picked !== null) side.current?.scrollToEnd(); }} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
                <View style={{ width: '100%', maxWidth: 520, alignSelf: 'center' }}>{panel}</View>
              </ScrollView>
            ) : null}
          </View>
        )}
        {started && !ended && !panel ? (
          <View style={{ minHeight: 52, justifyContent: 'flex-end' }}>{step?.[0] === 'say' ? <Caption text={step[1]} elapsed={elapsed} /> : null}</View>
        ) : null}
      </View>
    </ImageBackground>
  );
}
