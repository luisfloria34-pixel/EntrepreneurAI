// Daily local reminder of the user's goal (next 30 days, renewed on every app start).
import { Platform } from 'react-native';
import { dayKey, goalStats, type Goal } from './logic';

// loaded lazily: a missing native module must never crash the app
const lib = (): typeof import('expo-notifications') | null => {
  if (Platform.OS === 'web') return null;
  try { return require('expo-notifications'); } catch { return null; }
};

// one run at a time, otherwise two parallel calls would schedule everything twice
let queue: Promise<unknown> = Promise.resolve();
export function scheduleReminders(goal: Goal | null, hour: number | null, title: string, body: string, ask = false): Promise<boolean> {
  const run = queue.then(() => schedule(goal, hour, title, body, ask));
  queue = run;
  return run;
}

/** Returns false when the user wants reminders but the phone does not allow them */
async function schedule(goal: Goal | null, hour: number | null, title: string, body: string, ask = false): Promise<boolean> {
  const N = lib();
  if (!N) return false;
  try {
    await N.cancelAllScheduledNotificationsAsync();
    if (!goal || hour === null) return true;
    if (Platform.OS === 'android') await N.setNotificationChannelAsync('goal', { name: 'Goal', importance: N.AndroidImportance.DEFAULT });
    let { granted } = await N.getPermissionsAsync();
    if (!granted && ask) ({ granted } = await N.requestPermissionsAsync());
    if (!granted) return false;
    const now = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hour, 0, 0);
      const day = dayKey(date);
      if (date <= now || day > goal.end) continue;
      await N.scheduleNotificationAsync({
        content: { title, body: body.replace('{g}', goal.text).replace('{n}', String(goalStats(goal, 0, day).daysLeft)) },
        trigger: { type: N.SchedulableTriggerInputTypes.DATE, date, channelId: 'goal' },
      });
    }
    return true;
  } catch { return false; }
}

