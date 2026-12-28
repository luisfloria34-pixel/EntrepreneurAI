import { useLocalSearchParams } from 'expo-router';
import { useInfo } from '../src/legal';
import { useStore } from '../src/lib/store';
import { H, P, Screen } from '../src/ui';

// DRAFT texts (de + en). Have them checked by a lawyer before release.
const docs = (OPERATOR: ReturnType<typeof useInfo>) => ({
  imprint: {
    de: `Angaben gemäß § 5 DDG\n\n${OPERATOR.name}\n${OPERATOR.street}\n${OPERATOR.city}\n\nE-Mail: ${OPERATOR.email}`,
    en: `Legal notice\n\n${OPERATOR.name}\n${OPERATOR.street}\n${OPERATOR.city}\n\nEmail: ${OPERATOR.email}`,
  },
  privacy: {
    de: `Verantwortlich: ${OPERATOR.name}, ${OPERATOR.street}, ${OPERATOR.city}, ${OPERATOR.email}.\n\nDaten: E-Mail oder Telefonnummer bzw. Apple- oder Google-Anmeldung, Fortschritt, Beweisfotos und -notizen, Ziel, Einnahmen-Einträge, Avatar (Erinnerungen laufen nur auf deinem Gerät), Community-Beiträge, Flamme zu zweit (verbundene Freunde sehen deinen Namen, deine Flamme und deinen letzten aktiven Tag), Abo-Status, Coach-Nutzungszähler, deine Angabe, woher du uns kennst.\n\nDienste: Supabase (Datenbank, Hosting, EU Frankfurt), Twilio (SMS-Codes, USA, nur bei Telefon-Anmeldung), Groq (KI-Antworten auf deine Chat-Nachrichten, USA, nur nach Erlaubnis), RevenueCat (Abos, USA), Apple und Google (Zahlung).\n\nZweck: App bereitstellen (Art. 6 Abs. 1 b DSGVO), KI-Coach nach Einwilligung (Art. 6 Abs. 1 a). Unter 16 nur mit Zustimmung der Eltern.\n\nLöschung: jederzeit in der App unter Profil → Einstellungen. Rechte: Auskunft, Berichtigung, Löschung, Widerspruch, Übertragbarkeit, Beschwerde bei der Aufsichtsbehörde.`,
    en: `Controller: ${OPERATOR.name}, ${OPERATOR.street}, ${OPERATOR.city}, ${OPERATOR.email}.\n\nData: email or phone number, Apple or Google sign-in, progress, proof photos and notes, goal, earnings entries, avatar (reminders run only on your device), community posts, shared flame (connected friends see your name, your flame and your last active day), subscription status, coach usage count, how you heard about us.\n\nProviders: Supabase (database, hosting, EU Frankfurt), Twilio (SMS codes, USA, phone sign-in only), Groq (AI replies, USA, only with permission), RevenueCat (subscriptions, USA), Apple and Google (payment).\n\nPurpose: providing the app (Art. 6(1)(b) GDPR), AI coach with consent (Art. 6(1)(a)). Under 16 only with parental consent.\n\nDeletion: any time in the app under Profile → Settings. Rights: access, rectification, erasure, objection, portability, complaint to a supervisory authority.`,
  },
  terms: {
    de: `Lern-App für Einsteiger. Keine Rechts-, Steuer- oder Finanzberatung, kein Einkommensversprechen. KI-Antworten können falsch sein.\n\nUnter 18: Verkäufe und Käufe nur mit Zustimmung der Eltern.\n\nCommunity: keine Beleidigungen, keine Kontaktdaten, keine Werbung, keine illegalen oder sexuellen Inhalte. Verstöße führen zu Löschung oder Sperre.\n\nAbos verlängern sich automatisch und werden über Apple bzw. Google verwaltet und gekündigt.\n\nAnbieter: ${OPERATOR.name}, ${OPERATOR.email}.`,
    en: `Learning app for beginners. No legal, tax or financial advice, no promise of income. AI replies can be wrong.\n\nUnder 18: selling and buying only with parental consent.\n\nCommunity: no insults, contact data, advertising, illegal or sexual content. Violations lead to removal or a ban.\n\nSubscriptions renew automatically and are managed and cancelled through Apple or Google.\n\nProvider: ${OPERATOR.name}, ${OPERATOR.email}.`,
  },
});

export default function Legal() {
  const { t, lang } = useStore();
  const DOCS = docs(useInfo());
  const { doc = 'imprint' } = useLocalSearchParams<{ doc: keyof typeof DOCS }>();
  const d = DOCS[doc] ?? DOCS.imprint;
  return (
    <Screen sheet back>
      <H>{t(doc)}</H>
      <P>{lang === 'de' ? d.de : d.en}</P>
    </Screen>
  );
}
