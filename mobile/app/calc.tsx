import { useState } from 'react';
import { Text } from 'react-native';
import { useStore } from '../src/lib/store';
import { C, Input, P, Screen, Silver, Title } from '../src/ui';

const num = (v: string) => Math.max(0, Number(v.replace(',', '.')) || 0);

export default function Calc() {
  const { t, lang } = useStore();
  const [material, setMaterial] = useState('2');
  const [hours, setHours] = useState('0,5');
  const [wage, setWage] = useState('16');
  const price = num(material) + num(hours) * num(wage);
  return (
    <Screen back>
      <Title size={32}>{t('calc')}</Title>
      {([['material', material, setMaterial], ['time', hours, setHours], ['wage', wage, setWage]] as const).map(([k, v, s]) => (
        <ViewField key={k} label={t(k)} value={v} onChange={s} />
      ))}
      <Silver style={{ borderRadius: 22, padding: 18, gap: 4 }}>
        <Text style={{ color: C.ink, fontWeight: '700' }}>{t('minPrice')}</Text>
        <Text style={{ color: C.ink, fontSize: 40, fontWeight: '800' }}>{price.toLocaleString(lang, { style: 'currency', currency: 'EUR' })}</Text>
      </Silver>
      <P dim small>{t('taxNote')}</P>
    </Screen>
  );
}

const ViewField = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <>
    <P bold>{label}</P>
    <Input value={value} onChangeText={onChange} keyboardType="decimal-pad" maxLength={7} accessibilityLabel={label} />
  </>
);
