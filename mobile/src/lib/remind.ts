// Local reminders: one a day at the chosen time (next 30 days) and one in the evening before a streak breaks.
// They are planned again on every start and after every proof, so a day that is done stays quiet.
import { Platform } from 'react-native';
import { planned, type Reminders } from './logic';

// loaded lazily: a missing native module must never crash the app
const lib = (): typeof import('expo-notifications') | null => {
  if (Platform.OS === 'web') return null;
  try { return require('expo-notifications'); } catch { return null; }
};
const CHANNEL = 'goal';


/** Show reminders while the app is open, and call back when one is tapped */
export function listen(onTap: () => void) {
  const N = lib();
  if (!N) return () => {};
  try {
    N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });
    const s = N.addNotificationResponseReceivedListener(onTap);
    return () => s.remove();
  } catch { return () => {}; }
}

async function allowed(N: NonNullable<ReturnType<typeof lib>>, ask: boolean) {
  if (Platform.OS === 'android') await N.setNotificationChannelAsync(CHANNEL, { name: 'EntrepreneurAI', importance: N.AndroidImportance.HIGH });
  if ((await N.getPermissionsAsync()).granted) return true;
  return ask && (await N.requestPermissionsAsync()).granted;
}

/** A sample in five seconds, to see that reminders arrive */
export async function sample(title: string, body: string): Promise<boolean> {
  const N = lib();
  try {
    if (!N || !(await allowed(N, true))) return false;
    await N.scheduleNotificationAsync({ content: { title, body, sound: true }, trigger: { type: N.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CHANNEL } });
    return true;
  } catch { return false; }
}

// one run at a time, otherwise two parallel calls would schedule everything twice
let queue: Promise<unknown> = Promise.resolve();
/** Returns false when the user wants reminders but the phone does not allow them */
export function scheduleReminders(r: Reminders | null, ask = false): Promise<boolean> {
  const run = queue.then(async () => {
    const N = lib();
    if (!N) return false;
    try {
      await N.cancelAllScheduledNotificationsAsync();
      if (!r || r.hour === null) return true;
      if (!(await allowed(N, ask))) return false;
      for (const { date, title, body } of planned(r, new Date())) {
        await N.scheduleNotificationAsync({ content: { title, body, sound: true }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL } });
      }
      return true;
    } catch { return false; }
  });
  queue = run;
  return run;
}
