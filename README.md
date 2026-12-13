# DC/TMD – PWA für GitHub Pages

## Veröffentlichung

Die statische App wird über GitHub Pages per HTTPS bereitgestellt und von dieser Adresse als PWA installiert. Ein lokaler Server ist nicht erforderlich.

1. Den Inhalt des Projektordners CMD in ein GitHub-Repository übertragen. Die Struktur beibehalten: .github/workflows/pages.yml liegt im Repository-Hauptverzeichnis, die App-Dateien liegen in dctmd-fragebogen/.
2. Unter Settings → Pages → Build and deployment → Source die Option GitHub Actions wählen.
3. Auf den Branch main pushen oder den Workflow „Publish questionnaire to GitHub Pages“ unter Actions manuell starten. Bei anderem Hauptbranch dessen Namen im Workflow anpassen.
4. Nach erfolgreichem Deployment die unter Settings → Pages angezeigte HTTPS-Adresse öffnen.

Der Workflow veröffentlicht nur die benötigten HTML-, CSS-, JavaScript-, Manifest-, Bild- und Icon-Dateien. Arbeitsdateien und Dokumentation werden nicht ausgeliefert. Fall-Exporte und Patientendaten gehören nicht ins Repository.

Der Workflow folgt der [GitHub-Dokumentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

Manifest, Assets und Service Worker verwenden relative Pfade. Die App funktioniert damit unter Projektadressen wie https://ACCOUNT.github.io/REPOSITORY/, Benutzerseiten und eigenen Domains. Der Offline-Cache ist auf den jeweiligen App-Pfad begrenzt.

## Installation und Offline-Nutzung

Auf dem iPad die veröffentlichte HTTPS-Adresse in Safari öffnen und Teilen → Zum Home-Bildschirm wählen. Der Installationsname ist **DCTMD**. Auf unterstützten Desktop-Browsern im Browsermenü App installieren wählen; in Safari auf dem Mac Zum Dock hinzufügen. „App installieren“ im Seitenmenü öffnet den vom Browser bereitgestellten Dialog oder zeigt die passende Anleitung. Bereits vorhandene Home-Bildschirm-Verknüpfungen behalten unter Umständen ihren bisherigen Namen; dieser kann auf dem Gerät in DCTMD umbenannt werden.

Nach dem ersten vollständigen Laden stehen die App-Dateien durch den Service Worker offline zur Verfügung. Beim nächsten Online-Aufruf werden aktuelle Dateien geladen. Eine wartende Service-Worker-Version wird aktiv, sobald alle geöffneten Fenster der bisherigen App geschlossen wurden.

Im Seitenmenü bestätigt „Offline einsatzbereit“, dass alle benötigten Dateien der aktiven App-Version im Cache liegen. Erst danach die App ohne Verbindung verwenden. Start, Fragebogen, Touch-Zeichnung, Logo, Scores, PDF-Druck und JSON-Import/-Export benötigen dann keine Internetverbindung. Der PDF-Druckdialog wird vom Betriebssystem bereitgestellt.

Die App startet direkt aus dem Cache, auch wenn eine Verbindung nur hängt. Neue Versionen werden vollständig im Hintergrund zwischengespeichert und beim nächsten Aktivieren übernommen. Bei jeder Veröffentlichung geänderter App-Dateien muss die Versionsnummer in sw.js erhöht werden. Cache und lokale Angaben dürfen nicht in den Website-Einstellungen gelöscht werden, wenn sie offline erhalten bleiben sollen.

Ein direktes Öffnen der HTML-Datei über file:// ist zur Ansicht möglich, unterstützt aber keine PWA-Installation. Die App registriert den Service Worker ausschließlich über HTTPS.

## Praxislogo

Wenn auf dem Gerät kein gültiges Logo hinterlegt ist, erscheint beim Start die Logoauswahl. Unterstützt werden PNG, JPEG oder WebP bis 5 MB; das Bild wird vor dem lokalen Speichern verkleinert. Das Logo erscheint in der App und im PDF-Dossier.

Es gibt keine Menüoption zum Ändern eines vorhandenen Logos. Sobald ein Logo gespeichert wurde, erscheint die Auswahl bei späteren Starts nicht mehr. Wird die App ohne Logo fortgesetzt, erscheint die Auswahl beim nächsten Start erneut. Ein neuer Patientenfall behält das Logo bei.

Das Logo ist eine lokale Geräteeinstellung und wird nicht auf GitHub hochgeladen oder mit anderen Geräten synchronisiert. Die App-Icons für Home-Bildschirm und Betriebssystem stammen aus dem Manifest; das Praxislogo ist das Branding innerhalb der App und im PDF.

Mit hinterlegtem Logo erscheint beim App-Start und nach dem Anlegen eines neuen Falls ein kurzer Logo-Splash, der automatisch ausblendet. Ohne Logo wird kein leerer Splash angezeigt. Die Einstellung „Bewegung reduzieren“ wird berücksichtigt.

## Aufnahme und Übergabe

Der Praxiskode **1402** öffnet die Aufnahme. Die App führt jeweils einen lokalen Fall. Bei einer anderen Person zuerst „Fallmanagement“ öffnen, den bisherigen Fall bei Bedarf als JSON sichern und „Neuen Fall beginnen“ wählen. Stammdatenänderungen in einem laufenden Fall behalten die Antworten und Befunde bei.

1. Das Personal erfasst Nachname, Vorname, Geburtsdatum und Aufnahmedatum. Geburtsort und Geschlecht sind optional. Das Aufnahmedatum ist mit dem lokalen Tagesdatum vorbelegt.
2. Unter „Fragebogen auswählen“ stehen „Beide Bögen“ (Voreinstellung), „CMD-Screening“ und „DC/TMD mit Achse II“ zur Wahl.
3. „Patient anlegen“ speichert die Aufnahme und zeigt die Kontrollansicht. Namen und Geburtsdatum abgleichen. Erst nach „An Patient übergeben“ das Gerät weitergeben.
4. Im Patiententeil sind ausschließlich die freigegebenen Fragen und die eigenen Antworten zugänglich. Ein Neuladen setzt einen laufenden Patientenbogen fort. Über das Seitenmenü kann das Team die Eingabe mit dem Code unterbrechen.
5. „Antworten prüfen“ zeigt auch optionale offene Felder. Nach „Abgeben“ ist die Rückkehr zu den Antworten gesperrt. Der Code öffnet die Untersuchung. Der freigeschaltete Praxiszugriff wird weder gespeichert noch exportiert.
6. „Patienteneingaben“ öffnet die Antworten schreibgeschützt. „Zur Untersuchung“ führt zum letzten Untersuchungsabschnitt zurück. Für Korrekturen durch den Patienten erneut über „Stammdaten und Übergabe“ freigeben. Vor dem Verlassen des Geräts im Menü „Praxisbereich sperren“ wählen.

## Fragebögen und Auswertung

Bei reinem Screening endet der Bogen nach verneinter Einstiegsfrage mit der Abgabe. Bei „Beide Bögen“ entfallen dann nur die weiteren Screeningfragen. Die ausführliche Untersuchung bleibt auch bei schmerzfreien Beschwerden verfügbar. GCPS und Schmerzzeichnung werden im kombinierten Ablauf einmal erhoben. Die vier PHQ-4-Antworten stammen dann aus den ersten beiden Fragen von PHQ-9 und GAD-7.

Die Patientenseiten enthalten den Würzburger Screeningbogen, allgemeine Fragen 1–21, SF 1–14, PHQ-9, GAD-7, PHQ-15, OBC, JFLS-20, PCS, PSS-10, OHIP-G 14, GCPS v2 und die Schmerzzeichnung. Symptomfragebogen und Schmerzzeichnung stammen vom International RDC/TMD Consortium Network, die GCPS von M. Von Korff, die deutsche DC/TMD-Übersetzung von A. Asendorf, L. Eberhard und O. Schierz (12/2018). GAD-7 nach Spitzer, Kroenke und Williams, deutsche Übersetzung nach Löwe et al., Pfizer. PSS nach Cohen et al., OHIP-G 14 nach IDZ (2005). Die Fragestellungen sind für die Bildschirmdarstellung teils sprachlich gekürzt.

Für FUA 1–12, TWES 2.0 und die Diagnosen ist der Untersucher zuständig. In den Befundtabellen setzt N ein Nein und J ein Ja. Erneutes Antippen derselben Wahl entfernt sie wieder. Ein Strich bezeichnet ein nicht vorgesehenes Feld. Die UKW-Flussdiagramme (12/18) sind unter „Diagnosen Achse I“ offline verfügbar. Antippen vergrößert die Ansicht. Bei numerischen Skalen und Häufigkeitsangaben hebt ein zweites Antippen die Auswahl auf.

### Vorschläge und Entscheidungswege

Im vollständigen DC/TMD-Bogen werden die Wege der beiden Würzburger Flussdiagramme für rechts und links unabhängig dargestellt. Blau zeigt den durchlaufenen Weg, eine gestrichelte Markierung eine offene Entscheidung und Grün einen Vorschlag. Die Tabelle unter jedem Diagramm nennt die zugrunde liegenden Kriterien. Der reine Screeningbogen verwendet keine automatische Diagnostik.

Bei Bedarf ergänzt der Untersucher die Seitenzuordnung früherer oder intermittierender Klemmen, die Palpationsdauer und die Beurteilung anderer Kopfschmerzursachen. Eine unbekannte Seite wird keinem Gelenk zugeschrieben. Für die passive Öffnung wird der vorzeichenbehaftete Overbite addiert. Eine ausdrücklich unterbrochene Messung wird hierfür nicht verwendet. Zum Abgleich der Kriterien siehe [DC/TMD, Schiffman et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4478082/).

„Übernehmen“ ergänzt die Auswahl der jeweiligen Gruppe. Eine konkurrierende Diskusverlagerung und „Keine“ werden dabei ersetzt. Alle Einträge lassen sich manuell ändern. Neue Befunde aktualisieren ausschließlich die Vorschläge und die Wege. Manuelle Entscheidungen sind erneut zu prüfen. Die Subluxation bleibt manuell, da die beiden UKW-Diagramme hierfür keinen Entscheidungsweg enthalten.

- Die beiden Screeningwerte verwenden A bis C.a und A bis C.d mit Grenzwerten 2 und 3. Fehlende Antworten werden bei Summenskalen nicht mit null aufgefüllt.
- Das Achse-II-Profil folgt den Bereichen des FUA-Auswertungsblatts. Die PCS hat rechnerisch 52 mögliche Punkte aus 13 Items, auch wenn die abgebildete Skala bei 50 endet. Der PSS-10-Bogen speichert 1–5. Das Profil verwendet 0–4 je Antwort mit Umkehrung der Items 4, 5, 7 und 8. Die beiden Rohsummen bleiben sichtbar.
- Der globale JFLS-20-Wert ist der Mittelwert der drei Teilskalen Kauen, Mobilität und Kommunikation. Höchstens 2, 1 bzw. 2 fehlende Antworten sind zulässig. Siehe [DC/TMD Scoring Manual, JFLS und OBC](https://ubwp.buffalo.edu/rdc-tmdinternational/wp-content/uploads/sites/58/2017/01/DC-TMD-Self-report-Instrument-Scoring-Manual_2017_01_09.pdf#page=8).
- Bei positiver Antwort auf PHQ-9-Frage 9 erscheint nach Freischaltung ein hervorgehobener Hinweis für das Team, auch bei unvollständiger Summe. Es erfolgt keine externe Benachrichtigung. Siehe [VA/DoD-Leitlinie, Anhang I](https://www.healthquality.va.gov/HEALTHQUALITY/guidelines/MH/mdd/VADODMDDCPGFinal508.pdf#page=130).

Das PDF-Dossier enthält eine auf die erste A4-Seite eingepasste Zusammenfassung mit Diagnosen, Balkenprofil, Schmerzzeichnung und Funktionsmaßen. Vorschläge erscheinen auf der ersten Seite nur bei noch unbearbeiteter Diagnosegruppe und sind gekennzeichnet. Das Radarprofil folgt im Anhang. Bei ausführlichen Bögen stehen die markierten Entscheidungswege für beide Seiten am Ende des Dossiers. Das Antwortprotokoll enthält die Stammdaten, ausgewählten Patientenbögen und klinischen Befunde. Verdeckte Folgeantworten bleiben gekennzeichnet. Ältere JSON-Fälle werden zur Prüfung in der Aufnahme geöffnet. Frühere SF 5–7 werden SF 8–10 zugeordnet. Abweichende Altfelder bleiben unter „Weitere gespeicherte Angaben“ erhalten. Vorhandene Befunde und Zuordnungen vor Übernahme prüfen.

Die automatischen Prüfungen laufen ab dem Projektordner mit `node tests/verify.cjs`, `node tests/diagnosis.cjs` und `node tests/offline.cjs`. Vor dem Praxiseinsatz sind Abgleich, Freigabe und klinische Validierung durch das verantwortliche Team erforderlich.


## Lokale Daten

GitHub Pages stellt ausschließlich die App-Dateien bereit. Patienteneingaben und Praxislogo werden im lokalen Browserspeicher abgelegt und von der Anwendung nicht an GitHub gesendet.

Beim Wechsel von einer lokalen Datei, einer bisherigen lokalen Adresse oder einer anderen Domain zur GitHub-Pages-Adresse wird ein anderer Speicherbereich verwendet. Bestehende Fälle vorher als JSON exportieren und an der neuen Adresse importieren. Das Logo dort einmalig auswählen. Löschen von Website-Daten entfernt auch die lokal gespeicherten Angaben und das Logo.

Der im JavaScript hinterlegte Praxiskode ist eine Bedienbarriere, keine serverseitige Authentifizierung. Medizinische Auswertungen und Diagnosen sind fachlich zu prüfen.
