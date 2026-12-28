# Bis zum Store

## Beta
- Build: `eas build --profile beta --platform all`. Pro ist darin kostenlos, Kauf aus.
- Tabelle `app_info`: `beta_until` beendet die Gratis-Phase, höchstens 100 Konten. `phone_login` auf `on` zeigt Telefon-Anmeldung (vorher Twilio-Upgrade). `operator_*` ist das Impressum.
- Angebot erste 100 (Website-Anmeldung plus Story-Repost): 1 Woche Plus, kein Monat Pro. Plätze vergibt der Inhaber im Dashboard `/admin`. Startet nach der Start-Mail, `start_trial()` gibt 7 statt 3 Tage.
- Apple: TestFlight. Externe Tester brauchen eine kurze Beta-Prüfung.
- Google: geschlossener Test.

## Fertig im Code
- 10 Modelle, 3 Stufen, 73 Lektionen, 74 Filme, 5 Sprachen (Stimme Deutsch, Englisch)
- Konto löschen, KI-Erlaubnis, Melden, Blockieren, Käufe wiederherstellen, Altersabfrage
- Datenbank mit Zugriffsregeln, getestet

## Nur du, am PC
1. **Alten Groq-Schlüssel löschen**, neuen in Supabase eintragen: Edge Functions → Secrets → `GROQ_API_KEY`
2. Supabase → Auth: Google- und Apple-Zugang, eigener Mail-Versand (SMTP), Schutz vor geleakten Passwörtern an
3. EAS → Environment variables → production: `EXPO_PUBLIC_RC_IOS_KEY`, `EXPO_PUBLIC_RC_ANDROID_KEY`
4. App Store Connect und Play Console: App anlegen, Abos Plus 14,99 / 119,99 und Pro 29,99 / 239,99 (Monat / Jahr). Flammen-Rabatt aufs Jahr: −30 % (7 Tage und Prüfung 1) Plus 83,99, Pro 167,99; −50 % (30 Tage) Plus 59,99, Pro 119,99
5. RevenueCat: Abos verbinden, Rechte `plus` und `pro`.
   Produkte: `plus_monthly`, `plus_yearly`, `pro_monthly`, `pro_yearly` (alle vier ins Offering "default"). Flammen-Rabatt: `plus_yearly_off30`, `pro_yearly_off30` (Offering "off30") und `plus_yearly_off50`, `pro_yearly_off50` (Offering "off50"), gleiche Abo-Gruppe. **Ohne diese vier verspricht die App einen Rabatt, den es nicht gibt: vor dem Start anlegen.** Alle acht geben das Recht `plus` oder `pro`.
   Webhook: https://knlfhkqkftdwhtxjsvnr.supabase.co/functions/v1/revenuecat-webhook (läuft schon). Als Authorization ein eigenes Geheimwort, dasselbe in Supabase als `REVENUECAT_WEBHOOK_SECRET`.
6. Öffentliche Webseite für Datenschutz und Konto-Löschung. Beide Stores verlangen einen Link.
7. `eas build --profile production --platform all`, dann `eas submit`

## Bilder für den Store
- 8 Bilder in 5 Sprachen: Apple 1320 x 2868, Google 1080 x 2160, dazu Banner 1024 x 500. Neu machen: `store/bilder/` (cap.py nimmt die App auf, comp.py setzt die Bilder).
- Werbung: `apple-ads.md`

## Apple: einplanen
- 99 € im Jahr, auch ohne Umsatz. Läuft die Mitgliedschaft ab, verschwindet die App aus dem Store.
- Geld kommt bis zu 45 Tage nach Ende des Apple-Monats. Vorher nichts davon ausgeben.
- EU-Händlerangaben: Adresse (oder Postfach), Telefon, E-Mail stehen öffentlich auf der App-Seite. App Store Connect → Business → Compliance. Vorher Geschäftsadresse und eigene Nummer besorgen. Fürs Impressum reicht ein Postfach nicht, es braucht eine ladungsfähige Anschrift.
- Erstattung entscheidet Apple. Der Server beendet Plus oder Pro dann sofort (`revenuecat-webhook`).
- Kleine Fehler: `update.yml` (ohne Prüfung). Neue Funktionen: neuer Store-Build mit Prüfung.
- Mindestens einmal im Jahr ein Update einreichen.

## Google: früh anfangen
Privates Entwicklerkonto, nach dem 13.11.2023 erstellt: Test mit mindestens 12 Personen, 14 Tage am Stück, vor der Freigabe.
Quelle: https://support.google.com/googleplay/android-developer/answer/14151465

## Apple: Fragen zur Altersfreigabe
- Nutzer-Inhalte und Community: Ja. Zählt als Social-Media-Funktion, Pflichtfrage seit September 2026.
- KI-Chat: Ja
- Kauf im App: Ja
- Standort teilen, Dating: Nein
Quellen: https://developer.apple.com/news/?id=tlur8uvi, https://developer.apple.com/news/?id=yxkh08us

## Datenangaben (Apple Privacy, Google Data safety)
| Daten | Wofür | Mit Person verknüpft |
|---|---|---|
| E-Mail, Telefonnummer, Name | Konto (SMS über Twilio) | ja |
| Fotos, Notizen (Beweise) | App-Funktion | ja |
| Beiträge, Chat-Nachrichten | App-Funktion | ja |
| Käufe | Abo | ja |
| Fortschritt, Ziel, Einnahmen-Einträge | App-Funktion | ja |

Kein Tracking, keine Werbung, kein Verkauf von Daten. Chat geht an Groq (USA), nur nach Erlaubnis.

## Notiz für Prüfer (englisch, bei Apple einfügen)
> Learning app for beginners. Lessons work without an account. Films are always landscape, with an English or German voice and subtitles in five languages. The AI coach needs an account, age input and explicit consent. Community posts can be reported, authors blocked. Account deletion: Profile → Settings → Delete account. No income claims are made; prices in lessons are examples. Demo account: (hier Testkonto eintragen)

## Vor dem Start prüfen lassen
- Rechtstexte, Steuer- und Gewerbe-Aussagen (Anwalt, Steuerberater)
- Französisch, Spanisch, Portugiesisch (Muttersprachler)
- Alles einmal auf echtem iPhone und Android

## Eine Lektion pro Tag (27.12.2026)
- Nach jedem Film gibt es eine Aufgabe bis Mitternacht. Ohne Beweisfoto bleibt alles Weitere gesperrt, mit Beweisfoto öffnet die nächste Lektion am nächsten Tag (`gate` in `src/lib/logic.ts`).
- Für Apple und Google wichtig: Prüfer müssen alles sehen können. Das Prüfer-Konto braucht deshalb einen weit fortgeschrittenen Stand (Prüfungen bestanden), und die Notiz an die Prüfer muss die Tagessperre erklären.

## Flammen-Schutz und Flamme zu zweit (28.12.2026)
- Braucht `supabase/migrations/0018_shield_friends.sql`. Solange die nicht live ist, zeigt die App beides nicht (`duo` im Store). Danach erscheint es beim nächsten Start von selbst.
- Datenschutztext in der App ist ergänzt (Name, Flamme, letzter aktiver Tag für verbundene Freunde). Die Angaben in den Stores vor dem Einreichen damit abgleichen.
