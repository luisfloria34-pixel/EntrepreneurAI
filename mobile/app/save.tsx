import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform } from 'react-native';
import { useStore } from '../src/lib/store';
import { supabase } from '../src/lib/supabase';
import { Button, H, Input, Logo, P, Screen } from '../src/ui';

export default function Save() {
  const { t, ageBand } = useStore();
  const signin = useLocalSearchParams<{ mode?: string }>().mode === 'signin';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const after = () => (ageBand || signin ? router.replace('/(tabs)') : router.replace('/age'));

  const byEmail = async () => {
    if (!supabase) return setMsg(t('error'));
    const creds = { email: email.trim(), password };
    const { data, error } = signin ? await supabase.auth.signInWithPassword(creds) : await supabase.auth.signUp(creds);
    if (error) return setMsg(t('error'));
    if (!data.session) return setMsg(t('checkMail'));
    after();
  };
  const byApple = async () => {
    if (!supabase) return setMsg(t('error'));
    try {
      const raw = Crypto.randomUUID();
      const nonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw);
      const c = await AppleAuthentication.signInAsync({ requestedScopes: [], nonce });
      const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: c.identityToken!, nonce: raw });
      if (error) return setMsg(t('error'));
      after();
    } catch (e: any) { if (e?.code !== 'ERR_REQUEST_CANCELED') setMsg(t('error')); }
  };

  return (
    <Screen footer={<>
      {Platform.OS === 'ios' ? <Button title={t('apple')} onPress={byApple} /> : null}
      <Button title={signin ? t('signin') : t('register')} disabled={!email.includes('@') || password.length < 8} onPress={byEmail} />
      <Button ghost title={t('later')} onPress={() => router.replace(signin ? '/' : '/(tabs)')} />
    </>}>
      <Logo size={72} />
      <H>{signin ? t('signin') : t('saveStreak')}</H>
      {signin ? null : <P dim>{t('saveSub')}</P>}
      <Input placeholder={t('email')} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Input placeholder={t('password')} value={password} onChangeText={setPassword} secureTextEntry />
      {msg ? <P>{msg}</P> : null}
    </Screen>
  );
}
