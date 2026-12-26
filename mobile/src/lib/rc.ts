// Store purchases (RevenueCat). Only release builds have keys.
import { Platform } from 'react-native';
import Purchases from 'react-native-purchases';

export const STORE_KEY = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_RC_IOS_KEY : process.env.EXPO_PUBLIC_RC_ANDROID_KEY;

export async function openStore(userId: string) {
  if (!STORE_KEY) return false;
  if (await Purchases.isConfigured()) { if ((await Purchases.getAppUserID()) !== userId) await Purchases.logIn(userId); }
  else Purchases.configure({ apiKey: STORE_KEY, appUserID: userId });
  return true;
}

/** Plan according to the store itself: valid at once after a purchase, before the server has heard of it */
export async function storePlan(userId: string): Promise<{ plan: 'plus' | 'pro'; end: string } | null> {
  if (!(await openStore(userId))) return null;
  const active = (await Purchases.getCustomerInfo()).entitlements.active;
  const plan = active.pro ? 'pro' : active.plus ? 'plus' : null;
  return plan && { plan, end: active[plan].expirationDate ?? '2100-01-01' };
}
