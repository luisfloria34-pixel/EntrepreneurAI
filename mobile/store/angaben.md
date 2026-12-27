# Angaben für die Stores, gegen den Code geprüft (27.12.2026)

Vor jedem Eintragen kurz abgleichen: Telefon-Anmeldung ist aus (`app_info.phone_login`). Wird sie eingeschaltet, kommt „Telefonnummer“ dazu.

## Apple: App-Datenschutz (steht so schon in App Store Connect)
Alles „App-Funktionalität“, mit der Person verknüpft, kein Tracking.

| Datentyp | Woher im Code |
|---|---|
| Name | `profiles.display_name` |
| E-Mail-Adresse | Anmeldung (Supabase Auth) |
| Benutzer-ID | Supabase, RevenueCat |
| Einkaufsverlauf | RevenueCat, `subscriptions` |
| Sonstige Finanzinformationen | selbst eingetragene Einnahmen (`earnings`), Ziel |
| Fotos und Videos | Beweisfotos (Speicher `proofs`, nur eigene lesbar) |
| Sonstige Benutzerinhalte | Notizen, Community-Beiträge, Fragen an den Coach |
| Produktinteraktion | Fortschritt, XP, Streak, Prüfungen |
| Sonstige Datentypen | Altersgruppe, Sprache |

## Google: Datensicherheit
- Werden Daten erhoben? Ja. Bei der Übertragung verschlüsselt? Ja. Löschen möglich? Ja: in der App und unter https://app.entrepreneurai.workers.dev/de/konto-loeschen
- Weitergabe an Dritte: Nein, wenn Supabase, Groq und RevenueCat als Auftragsverarbeiter gelten. Verträge dazu prüfen lassen.

| Google-Kategorie | Pflicht oder freiwillig | Zweck |
|---|---|---|
| Personenbezogen: Name | freiwillig | App-Funktionen |
| Personenbezogen: E-Mail, Nutzer-IDs | freiwillig (Lernen geht ohne Konto) | App-Funktionen, Kontoverwaltung |
| Finanzdaten: Kaufverlauf | freiwillig | App-Funktionen |
| Finanzdaten: Sonstige (Einnahmen, Ziel) | freiwillig | App-Funktionen |
| Fotos | freiwillig | App-Funktionen |
| Nachrichten: Sonstige In-App-Nachrichten (Coach) | freiwillig | App-Funktionen |
| App-Aktivitäten: Interaktionen, nutzergenerierte Inhalte | freiwillig | App-Funktionen |

Nicht erhoben: Standort, Kontakte, Kalender, Gesundheit, Werbe-ID, Absturzberichte.

## Google: Zielgruppe und Inhalt
- Altersgruppen: 13–15, 16–17, 18 und älter. Nicht „unter 13“ (sonst gelten die Regeln für Familien).
- Werbung: Nein. KI-Inhalte: Ja (Coach, Stimmen). Nutzerinhalte: Ja, mit Melden und Blockieren.
- Finanzfunktionen: keine Kredite, kein Handel, keine Zahlungen zwischen Nutzern.

## Altersfreigabe, Fragebogen
Gewalt, Sexuelles, Drogen, Glücksspiel, Schimpfwörter: Nein. Nutzer-Inhalte oder Community: Ja. KI-Chat: Ja. Käufe in der App: Ja. Standort teilen: Nein.
Apple zeigt damit zurzeit 13+ (Brasilien 16+, Südkorea 15+).

## Offen vor dem Einreichen
- Prüfer-Konto: braucht Pro und bestandene Prüfungen, sonst sperrt die Tagesregel (`gate`) den Rest.
- Anmelden mit Apple: beim Löschen des Kontos wird das Apple-Token widerrufen, sobald in Supabase `APPLE_TEAM_ID`, `APPLE_KEY_ID` und `APPLE_PRIVATE_KEY` stehen.
- `claim_test_pro()` gibt bis `app_info.beta_until` jedem Konto Pro (höchstens 100). Vor dem Store-Start `beta_until` auf die Vergangenheit setzen.
- `runtimeVersion` steht auf `sdkVersion`. Seit der letzten APK gab es keine nativen Änderungen. Mit dem nächsten vollen Build auf `appVersion` umstellen und bei jeder nativen Änderung `version` erhöhen. Nicht vorher: die installierte Beta bekäme sonst keine Updates mehr.
- Eigene Freischalt-Codes in der iPhone-App verbietet Apple (3.1.1). Die Aktion für die ersten 100 daher über die E-Mail zuordnen.

## Stand Apple und RevenueCat
- 8 Abos in App Store Connect, eine Gruppe, überall außer China. Stufen: Pro Jahr, Pro Monat, Plus Jahr, Plus Monat. Es fehlen noch je ein Screenshot für die Prüfung und die Texte in vier Sprachen.
- −30 % und −50 % gelten genau in Euro-Ländern und den USA. In einigen anderen Ländern rundet Apple (Kanada Plus rund 23 %, dort steht in der Flammen-Karte trotzdem 30 %).
- RevenueCat iOS: Rechte `plus`, `pro`; Offerings `default`, `off30`, `off50`. Android folgt, sobald die App in der Play Console steht.
