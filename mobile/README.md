# EntrepreneurAI v2

Expo app (iOS + Android), Supabase backend. Languages: de, en, fr, es, pt.

## Setup
    npm install && cp .env.example .env   # fill in public values
    supabase link --project-ref <ref> && supabase db push
    supabase secrets set GROQ_API_KEY=... REVENUECAT_WEBHOOK_SECRET=...
    supabase functions deploy coach delete-account revenuecat-webhook
    npx expo start   # purchases and Apple sign-in need a dev build

## Checks
    npm run typecheck && npm test
    PGURL=... sh supabase/tests/run.sh   # fresh local Postgres only

## Open before release
- [ ] Revoke the old Groq key (was bundled in v1)
- [ ] Sign in with Apple: token revocation on account deletion
- [ ] Supabase Auth: redirect URLs `entrepreneurai://**` (+ `exp://**` for testing only)
- [ ] Supabase Auth: Google client id/secret, Apple client ids `com.luisfloria.entrepreneurai,host.exp.Exponent` (remove host.exp.Exponent before release)
- [ ] Parent consent: manual today (set profiles.parent_consent_at)
- [ ] Home screen widgets (iOS, Android)
- [ ] Remaining design screens
- [ ] Fill blocked_words, moderate reports
- [ ] RevenueCat products: entitlements `plus`, `pro`
- [ ] Legal texts checked by a lawyer; native speaker check of fr/es/pt
- [ ] Test on real devices

## react-native-purchases stays at 11.1.1
CocoaPods takes no new packages since 2 December 2026. 11.1.1 is the last version whose iOS part (PurchasesHybridCommon 20.16.0) is there; 12.x breaks the iOS build. Update only together with an Expo SDK that installs it through Swift Package Manager.
