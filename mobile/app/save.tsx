import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { redirectUrl, signInWithGoogle } from '../src/lib/auth';
import { useStore } from '../src/lib/store';
import { supabase } from '../src/lib/supabase';
import { Button, C, H, Input, Logo, P, Screen, Title } from '../src/ui';

export default function Save() {
  const { t } = useStore();
  const [signin, setSignin] = useState(useLocalSearchParams<{ mode?: string }>().mode === 'signin');
  const [form, setForm] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const done = () => router.replace('/');
  const validMail = /^\S+@\S+\.\S+$/.test(email.trim());

  const run = (job: () => Promise<void>) => async () => {
    if (!supabase) return setMsg(t('error'));
    setBusy(true); setMsg('');
    try { await job(); } catch { setMsg(t('error')); } finally { setBusy(false); }
  };

  const byEmail = run(async () => {
    const creds = { email: email.trim(), password };
    const { data, error } = signin
      ? await supabase!.auth.signInWithPassword(creds)
      : await supabase!.auth.signUp({ ...creds, options: { emailRedirectTo: redirectUrl() } });
    if (error) return setMsg(t(error.code === 'invalid_credentials' ? 'badLogin' : error.code === 'email_not_confirmed' ? 'notConfirmed' : error.code === 'user_already_exists' ? 'exists' : 'error'));
    if (!data.session) return setMsg(t('checkMail'));
    done();
  });
  const reset = run(async () => {
    const { error } = await supabase!.auth.resetPasswordForEmail(email.trim(), { redirectTo: redirectUrl('?type=recovery') });
    setMsg(t(error ? 'error' : 'resetSent'));
  });
  const byGoogle = run(async () => {
    const r = await signInWithGoogle();
    if (r === 'ok') return done();
    if (r !== 'cancel') setMsg(t(r === 'off' ? 'providerOff' : 'error'));
  });
  const byApple = run(async () => {
    try {
      const raw = Crypto.randomUUID();
      const nonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw);
      const c = await AppleAuthentication.signInAsync({ requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL], nonce });
      const { error } = await supabase!.auth.signInWithIdToken({ provider: 'apple', token: c.identityToken!, nonce: raw });
      if (error) return setMsg(t('providerOff'));
      done();
    } catch (e: any) { if (e?.code !== 'ERR_REQUEST_CANCELED') throw e; }
  });

  const link = (label: string, doc: string) => <Text accessibilityRole="link" onPress={() => router.push(`/legal?doc=${doc}`)} style={{ textDecorationLine: 'underline', color: C.text }}>{label}</Text>;
  const legal = <P dim small center>{link(t('terms'), 'terms')}  ·  {link(t('privacy'), 'privacy')}</P>;

  if (!form) return (
    <Screen back footer={<>
      {Platform.OS === 'ios' ? <Button title={t('apple')} disabled={busy} onPress={byApple} /> : null}
      <Button variant={Platform.OS === 'ios' ? 'ghost' : 'silver'} title={t('google')} disabled={busy} onPress={byGoogle} />
      <Button variant="ghost" title={t(signin ? 'signin' : 'emailBtn')} onPress={() => { setForm(true); setMsg(''); }} />
      <Button variant="link" title={t(signin ? 'toSignup' : 'haveAccount')} onPress={() => { setSignin(!signin); setMsg(''); }} />
      {signin ? null : <Button variant="link" title={t('later')} onPress={() => router.replace('/')} />}
      {legal}
    </>}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Logo /><H size={24}>{signin ? t('signin') : t('saveStreak')}</H></View>
        {signin ? null : <P dim center>{t('saveSub')}</P>}
        {msg ? <P center>{msg}</P> : null}
      </View>
    </Screen>
  );
  return (
    <Screen back={() => { setForm(false); setMsg(''); }} footer={<>
      <Button title={signin ? t('signin') : t('register')} disabled={busy || !validMail || password.length < (signin ? 1 : 8)} onPress={byEmail} />
      {signin ? <Button variant="link" title={t('forgot')} disabled={busy || !validMail} onPress={reset} /> : null}
      <Button variant="link" title={t(signin ? 'toSignup' : 'toSignin')} onPress={() => { setSignin(!signin); setMsg(''); }} />
      {legal}
    </>}>
      <Title size={32}>{signin ? t('signin') : t('register')}</Title>
      <Input placeholder={t('email')} value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" />
      <Input placeholder={t('password')} value={password} onChangeText={setPassword} secureTextEntry autoComplete={signin ? 'current-password' : 'new-password'} />
      {msg ? <P>{msg}</P> : null}
    </Screen>
  );
}
