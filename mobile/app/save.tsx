import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { redirectUrl, signInWithGoogle } from '../src/lib/auth';
import { useInfo } from '../src/legal';
import { isOffline } from '../src/lib/logic';
import { useStore } from '../src/lib/store';
import { supabase } from '../src/lib/supabase';
import { Benefit, Button, C, Card, Input, Logo, P, Screen, Text, Title } from '../src/ui';

export default function Save() {
  const { t } = useStore();
  const { phoneLogin } = useInfo();
  const [signin, setSignin] = useState(useLocalSearchParams<{ mode?: string }>().mode === 'signin');
  const [form, setForm] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [codeFor, setCodeFor] = useState(''); // e-mail waiting for its code
  const [code, setCode] = useState('');
  const [byPhone, setByPhone] = useState(false);
  const [phone, setPhone] = useState('+49');
  const done = () => router.replace('/');
  const validMail = /^\S+@\S+\.\S+$/.test(email.trim());

  const run = (job: () => Promise<void>) => async () => {
    if (!supabase) return setMsg(t('error'));
    setBusy(true); setMsg('');
    try { await job(); } catch (e) { setMsg(t(isOffline(e) ? 'offline' : 'error')); } finally { setBusy(false); }
  };

  const mailError = (e: { code?: string }) => t(isOffline(e) ? 'offline' : e.code === 'over_email_send_rate_limit' ? 'tooMany' : e.code === 'email_address_not_authorized' ? 'mailOff' : 'error');
  const askCode = (to: string, note = '') => { setCodeFor(to); setCode(''); setMsg(note); };
  const number = phone.replace(/[^+\d]/g, '').replace(/^00/, '+');
  const sms = codeFor.startsWith('+'); // the code screen serves e-mail and phone
  const sendSms = run(async () => {
    const { error } = await supabase!.auth.signInWithOtp({ phone: number });
    if (error) return setMsg(t(isOffline(error) ? 'offline' : error.code === 'over_sms_send_rate_limit' ? 'tooMany' : 'smsOff'));
    askCode(number, codeFor ? t('codeSent') : '');
  });
  const resend = sms ? sendSms : run(async () => {
    const { error } = await supabase!.auth.resend({ type: 'signup', email: codeFor });
    setMsg(error ? mailError(error) : t('codeSent'));
  });
  const confirm = run(async () => {
    const { error } = await supabase!.auth.verifyOtp(sms ? { phone: codeFor, token: code, type: 'sms' } : { email: codeFor, token: code, type: 'email' });
    if (error) return setMsg(t(isOffline(error) ? 'offline' : 'badCode'));
    done();
  });

  const byEmail = run(async () => {
    const creds = { email: email.trim(), password };
    const { data, error } = signin
      ? await supabase!.auth.signInWithPassword(creds)
      : await supabase!.auth.signUp({ ...creds, options: { emailRedirectTo: redirectUrl() } });
    if (error?.code === 'email_not_confirmed') { // never confirmed: send a fresh code
      const again = await supabase!.auth.resend({ type: 'signup', email: creds.email });
      return askCode(creds.email, again.error ? mailError(again.error) : '');
    }
    if (error) return setMsg(error.code === 'invalid_credentials' ? t('badLogin') : error.code === 'user_already_exists' ? t('exists') : mailError(error));
    if (data.session) return done();
    // Supabase answers a repeated sign-up with a user without identities and sends nothing
    if (data.user && !data.user.identities?.length) return setMsg(t('exists'));
    askCode(creds.email);
  });
  const reset = run(async () => {
    const { error } = await supabase!.auth.resetPasswordForEmail(email.trim(), { redirectTo: redirectUrl('?type=recovery') });
    setMsg(error ? mailError(error) : t('resetSent'));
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
      if (error) return setMsg(t(isOffline(error) ? 'offline' : 'providerOff'));
      done();
    } catch (e: any) { if (e?.code !== 'ERR_REQUEST_CANCELED') throw e; }
  });

  const link = (label: string, doc: string) => <Text accessibilityRole="link" onPress={() => router.push(`/legal?doc=${doc}`)} style={{ textDecorationLine: 'underline', color: C.text }}>{label}</Text>;
  const legal = <P dim small center>{link(t('terms'), 'terms')}  ·  {link(t('privacy'), 'privacy')}</P>;

  if (codeFor) return (
    <Screen back={() => { setCodeFor(''); setMsg(''); }} footer={<>
      <Button title={t('confirm')} disabled={busy || code.length < 6} onPress={confirm} />
      <Button variant="link" title={t('resend')} disabled={busy} onPress={resend} />
    </>}>
      <Title size={32}>{t('codeT')}</Title>
      <P dim>{t('codeSub')} {codeFor}</P>
      <Input placeholder={t('code')} value={code} onChangeText={(v: string) => setCode(v.replace(/\D/g, ''))} keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" maxLength={8} autoFocus />
      {msg ? <P>{msg}</P> : null}
    </Screen>
  );

  if (byPhone) return (
    <Screen back={() => { setByPhone(false); setMsg(''); }} footer={<>
      <Button title={t('sendCode')} disabled={busy || !/^\+[1-9]\d{7,14}$/.test(number)} onPress={sendSms} />
      {legal}
    </>}>
      <Title size={32}>{t('phoneT')}</Title>
      <Input value={phone} onChangeText={setPhone} keyboardType="phone-pad" textContentType="telephoneNumber" autoComplete="tel" autoFocus />
      <P dim small>{t('phoneSub')}</P>
      {msg ? <P>{msg}</P> : null}
    </Screen>
  );

  if (!form) return (
    <Screen back footer={<>
      {Platform.OS === 'ios' ? <Button title={t('apple')} disabled={busy} onPress={byApple} /> : null}
      <Button variant={Platform.OS === 'ios' ? 'ghost' : 'silver'} title={t('google')} disabled={busy} onPress={byGoogle} />
      <Button variant="ghost" title={t(signin ? 'signin' : 'emailBtn')} onPress={() => { setForm(true); setMsg(''); }} />
      {phoneLogin ? <Button variant="ghost" title={t('phoneBtn')} onPress={() => { setByPhone(true); setMsg(''); }} /> : null}
      <Button variant="link" title={t(signin ? 'toSignup' : 'haveAccount')} onPress={() => { setSignin(!signin); setMsg(''); }} />
      {signin ? null : <Button variant="link" title={t('later')} onPress={() => router.replace('/')} />}
      {legal}
    </>}>
      <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
        <View style={{ alignItems: 'center', gap: 12 }}><Logo size={52} /><Title size={32} center>{signin ? t('signin') : t('saveStreak')}</Title></View>
        {signin ? null : <Card style={{ gap: 14 }}>
          <Benefit icon="gift" title={t('trialT')} />
          <Benefit icon="shield" title={t('saveB0')} />
          <Benefit icon="chat" title={t('saveB1')} />
          <Benefit icon="users" title={t('saveB2')} />
        </Card>}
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
