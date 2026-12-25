import { router } from 'expo-router';
import { Pressable } from 'react-native';
import { useStore } from '../src/lib/store';
import { FEATURES, useTour } from '../src/tour';
import { Brand, Button, P, Screen } from '../src/ui';

export default function TourScreen() {
  const { t, model } = useStore();
  const tour = useTour(FEATURES);
  const leave = () => (model ? router.dismissTo('/(tabs)') : router.dismissTo('/'));
  return (
    <Screen footer={<Button title={t(tour.last ? 'letsGo' : 'next')} onPress={tour.last ? leave : tour.next} />}
      left={<Brand />} right={<Pressable accessibilityRole="button" onPress={leave} hitSlop={12} style={{ padding: 10 }}><P bold dim>{t('skip')}</P></Pressable>}>
      {tour.view}
    </Screen>
  );
}
