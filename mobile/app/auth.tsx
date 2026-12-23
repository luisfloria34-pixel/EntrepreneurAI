import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { exchange } from '../src/lib/auth';
import { useStore } from '../src/lib/store';
import { supabase } from '../src/lib/supabase';
import { Button, H, Input, P, Screen } from '../src/ui';

// target of e-mail confirmation, password reset and OAuth links
export default function AuthCallback() {
  const { t } = useStore();
  const { code, type } = useLocalSearchParams<{ code?: string; type?: string }>();
  const [state, setState] = useState<'wait' | 'password' | 'failed'>('wait');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!code) return setState('failed');
    exchange(code).then((ok) => (!ok ? setState('failed') : type === 'recovery' ? setState('password') : router.replace('/')));
  }, [code, type]);

  const save = async () => {
    const { error } = await supabase!.auth.updateUser({ password });
    if (error) return setMsg(t('error'));
    router.replace('/');
  };

  if (state === 'password') return (
    <Screen footer={<Button title={t('save')} disabled={password.length < 8} onPress={save} />}>
      <H>{t('newPassword')}</H>
      <Input placeholder={t('password')} value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
      {msg ? <P>{msg}</P> : null}
    </Screen>
  );
  return (
    <Screen footer={state === 'failed' ? <Button title={t('signin')} onPress={() => router.replace('/save?mode=signin')} /> : undefined}>
      <H>{state === 'failed' ? t('error') : '…'}</H>
    </Screen>
  );
}
