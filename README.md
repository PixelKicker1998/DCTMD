# DC/TMD – PWA für GitHub Pages

## Veröffentlichung

Die statische App wird über GitHub Pages per HTTPS bereitgestellt und von dieser Adresse als PWA installiert. Ein lokaler Server ist nicht erforderlich.

1. Den App-Ordner und den Pages-Workflow ohne private Schlüssel, Lizenzen oder Falldaten in das GitHub-Repository `pixelkicker1998/DCTMD` übertragen. Die Struktur beibehalten: .github/workflows/pages.yml liegt im Repository-Hauptverzeichnis, die App-Dateien liegen in dctmd-fragebogen/.
2. Unter Settings → Pages → Build and deployment → Source die Option GitHub Actions wählen.
3. Auf den Branch main pushen oder den Workflow „Publish questionnaire to GitHub Pages“ unter Actions manuell starten. Bei anderem Hauptbranch dessen Namen im Workflow anpassen.
4. Nach erfolgreichem Deployment die unter Settings → Pages angezeigte HTTPS-Adresse öffnen.

Der Workflow veröffentlicht nur die benötigten HTML-, CSS-, JavaScript-, Manifest-, Bild- und Icon-Dateien. Arbeitsdateien und Dokumentation werden nicht ausgeliefert. Fall-Exporte und Patientendaten gehören nicht ins Repository.

Der Workflow folgt der [GitHub-Dokumentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

### Bindung an die Originaladresse

Der Pages-Workflow veröffentlicht ausschließlich aus `pixelkicker1998/DCTMD`. Die PWA ist unter [der Originaladresse](https://pixelkicker1998.github.io/DCTMD/) und deren `index.html` freigegeben. Parameter und Sprungmarken sind zulässig. Andere Hosts, abweichende Pfade, lokale Kopien und Einbettungen in fremde Seiten bleiben gesperrt. Die Sperrseite enthält einen Link zur Originaladresse.

Geprüft werden der tatsächliche Aufruf im Browser, die Herkunft des App-Skripts, die Lizenzfreigabe, der Versionsabgleich sowie Skriptadresse und Geltungsbereich des Service Workers. Die Adressprüfung benötigt keine Verbindung. Sie erkennt unveränderte Kopien an einer anderen Adresse. Sie kann weder das historische Quellrepository einer Datei beweisen noch eine gezielt veränderte Kopie zuverlässig verhindern.

## Installation und Offline-Nutzung

Auf dem iPad die veröffentlichte HTTPS-Adresse in Safari öffnen und Teilen → Zum Home-Bildschirm wählen. Der Installationsname ist **DCTMD**. Auf unterstützten Desktop-Browsern im Browsermenü App installieren wählen; in Safari auf dem Mac Zum Dock hinzufügen. „App installieren“ im Seitenmenü öffnet den vom Browser bereitgestellten Dialog oder zeigt die passende Anleitung. Bereits vorhandene Home-Bildschirm-Verknüpfungen behalten unter Umständen ihren bisherigen Namen; dieser kann auf dem Gerät in DCTMD umbenannt werden.

Nach dem ersten vollständigen Laden stehen die App-Dateien durch den Service Worker offline zur Verfügung. Beim nächsten Online-Aufruf werden aktuelle Dateien geladen. Eine wartende Service-Worker-Version wird aktiv, sobald alle geöffneten Fenster der bisherigen App geschlossen wurden.

Im Seitenmenü bestätigt „Offline einsatzbereit“, dass alle benötigten Dateien der aktiven App-Version im Cache liegen. Erst danach die App ohne Verbindung verwenden. Start, Fragebogen, Touch-Zeichnung, Logo, Scores, PDF-Druck und Import und Export von Falldateien benötigen dann keine Internetverbindung. Der PDF-Druckdialog wird vom Betriebssystem bereitgestellt.

Die App startet direkt aus dem Cache, auch wenn eine Verbindung nur hängt. Neue Versionen werden vollständig im Hintergrund zwischengespeichert und beim nächsten Aktivieren übernommen. Bei jeder Veröffentlichung geänderter App-Dateien muss die Versionsnummer in sw.js erhöht werden. Cache und lokale Angaben dürfen nicht in den Website-Einstellungen gelöscht werden, wenn sie offline erhalten bleiben sollen.

Die installierte Original-PWA kann aus ihrem Cache starten. Direkt über `file://` oder einen lokalen Entwicklungsserver geöffnete App-Kopien sind gesperrt. Der separate Lizenzgenerator bleibt lokal verwendbar.

### Versionsabgleich und Offline-Frist

Die installierte App und die [Originalseite](https://pixelkicker1998.github.io/DCTMD/) prüfen bei jedem Start, bei der Rückkehr in den Vordergrund und nach Wiederherstellung der Verbindung die Erreichbarkeit der Originalseite. Bei dauerhaft geöffneter App wird spätestens alle zwölf Stunden geprüft.

Nur eine erfolgreiche Antwort der Originalseite mit DCTMD-Titel und Manifest-Verweis zählt. Der Abruf umgeht den Offline-Cache und sendet weder Fallinhalte noch Praxiscode mit. Der kleine graue Eintrag am Ende des Seitenmenüs zeigt den letzten erfolgreichen Kontakt in Ortszeit einschließlich Sekunden. Ein Strich bedeutet, dass es bisher keine Bestätigung gab.

Nach 30 Tagen (720 Stunden) ohne erfolgreichen Kontakt zeigt die App ausschließlich „Es wird ein Update benötigt.“ Beim ersten Start dieser Version ohne vorhandenen Zeitstempel beginnt die Frist mit diesem Start. Die Sperre gilt auch für den Export. Sichern Sie Fälle rechtzeitig und planen Sie für offline genutzte Geräte regelmäßig eine Verbindung zur Originalseite ein.

Die gespeicherten Falldaten bleiben erhalten. Bei geöffneter Sperransicht wird der Kontakt einmal pro Minute erneut versucht. Sobald die Prüfung erfolgreich ist, startet die Anwendung wieder mit der üblichen Zugangskontrolle. Die Freigabe erfordert Erreichbarkeit, keinen Wechsel der Versionsnummer. Die Prüfung verwendet Gerätezeit und lokalen Browserspeicher. Sie ist kein manipulationssicherer Lizenzdienst.

## Praxislizenz

Die App verlangt eine gültige Datei mit der Endung `.dctmdlicense`. Neue Lizenzen (Format 2) enthalten die freigegebene Adresse als zusätzlich signiertes Feld `installation`. Bereits ausgestellte Lizenzen im Format 1 bleiben am Originalpfad gültig. Für diese Dateien erzwingt die Anwendung die Adresse lokal. Der Aktualisierungsvorgang behält hinterlegte Lizenzen und Fälle bei. Aktualisieren Sie die App vor der Ausgabe neuer Lizenzen, da ältere App-Versionen Format 2 noch nicht lesen können.

### Lizenz ausstellen

1. Öffnen Sie `DCTMD-Lizenzverwaltung/Lizenzgenerator.html` direkt als lokale Datei in einem aktuellen Browser. Das Werkzeug arbeitet offline und benötigt keinen Server.
2. Wählen Sie `Aussteller.dctmdkey` aus Ihrer privaten Lizenzverwaltung. Laden Sie den Ordner niemals auf GitHub hoch. Dieser private Schlüssel ist für die gesamte laufende Sitzung verfügbar. Schließen Sie die Seite nach Gebrauch. Bewahren Sie den Schlüssel getrennt vom Projekt auf und legen Sie eine verschlüsselte Sicherung an.
3. Wählen Sie das Praxislogo als PNG, JPEG oder WebP bis 5 MB. Der Generator speichert das Bild als PNG mit maximal 800 × 400 Pixeln unter Beibehaltung der Proportionen. Wählen Sie einen ersten und letzten gültigen Kalendertag. Voreingestellt ist ein Jahr ab heute.
4. Über „Lizenzdatei exportieren“ wird die signierte und gegengeprüfte Datei heruntergeladen. Geben Sie ausschließlich die `.dctmdlicense` an die Praxis. Der private Schlüssel darf niemals in ein öffentliches Repository, in die PWA oder auf ein Praxisgerät gelangen. Der Generator benötigt ihn nur zum Ausstellen.

### Aktivierung und Erneuerung

- Wählen Sie auf dem Startbildschirm die erhaltene Lizenz aus. Die App prüft und speichert sie lokal pro Browserprofil und Website. Stellen Sie den Praxiscode beim ersten Start danach wie gewohnt ein. Ein vorhandener Praxiscode bleibt erhalten.
- Die Lizenz gilt vom Beginn des ersten bis zum Ende des letzten Kalendertages nach lokaler Gerätezeit. Eine beim ersten Import noch nicht gültige Lizenz bleibt bis zum Starttag gesperrt. Die App prüft beim Start, bei der Rückkehr zur App und während des Betriebs. Eine neu eingelesene Lizenz setzt die Zugriffsfreigabe zurück.
- Im freigeschalteten Praxisbereich stehen unten im Seitenmenü das Ablaufdatum und „Lizenz erneuern“. Eine fehlerhafte, abgelaufene oder erst künftig gültige Ersatzdatei überschreibt keine aktive Lizenz. Nach Ablauf ist die Dateiauswahl wieder direkt auf dem Startbildschirm zugänglich.
- Die unabhängige 30-Tage-Frist für den Versionsabgleich bleibt bestehen. Hat diese Frist gegriffen, ist zunächst der Kontakt zur Originalseite erforderlich. Die Lizenzprüfung selbst kontaktiert keinen Server.
- Beim Sperren werden geöffnete Fallansichten und Dialoge geschlossen. Der gespeicherte Fall und der Praxiscode bleiben erhalten. Auch der Export ist bis zur Freigabe gesperrt. Halten Sie deshalb aktuelle Fallkopien außerhalb der App bereit.

### Format und Grenzen

Die UTF-8-JSON-Datei enthält die Formatversion `version`, eine zufällige Lizenzkennung `id`, das Bild `logo` als PNG-Daten-URL, `logoCode` als SHA-256 der PNG-Bytes, die Datumsfelder `validFrom` und `validUntil` im Format JJJJ-MM-TT sowie `periodCode` als SHA-256 über die UTF-8-Zeichenfolge `validFrom/validUntil` mit eingesetzten Datumswerten. Bei Format 2 gehört auch die vollständige HTTPS-Adresse `installation` zur signierten Nachricht. Die Signatur `signature` verwendet ECDSA mit P-256 und SHA-256. Die Anwendung enthält nur den öffentlichen Prüfschlüssel. Die Lizenz ist signiert und lesbar. Sie enthält keine Patientenangaben.

Eine Lizenz kann auf mehreren Geräten verwendet werden. Es gibt keine Gerätebindung oder Online-Sperrliste. Die Prüfung in einer rein lokalen Webanwendung kann Änderungen an der Geräteuhr oder am Programm selbst nicht zuverlässig verhindern. Bei Schlüsselverlust muss für neue Lizenzen ein neues Schlüsselpaar eingerichtet und der öffentliche Schlüssel sowohl im Generator als auch in der App aktualisiert werden. Ein Austausch des Prüfschlüssels macht bisherige Lizenzen ungültig. Nach jeder Änderung am eingebetteten Generatorskript muss auch sein CSP-Prüfwert aktualisiert werden.

## Praxiscode und Praxislogo

Beim ersten Start legt das Praxisteam einen vierstelligen Code fest und wiederholt ihn zur Bestätigung. Auch eine führende Null ist möglich. Wenn bereits ein lokaler Fall aus der bisherigen Version vorliegt, wird zur Umstellung einmalig der bisherige Praxiscode verlangt. Bei einer laufenden Patienteneingabe erfolgt diese Einrichtung erst beim nächsten Zugang zum Praxisbereich.

Der Code gilt für alle Fälle im jeweiligen Browserprofil unter derselben Adresse. Beim Anlegen eines neuen Falls bleibt er erhalten. Die App speichert getrennt vom Fall einen zufälligen Salt und einen Prüfwert mit PBKDF2-HMAC-SHA-256 und 600.000 Iterationen. Der Code lässt sich nicht in der App anzeigen. Bitte für das Praxisteam sicher hinterlegen. Die Prüfung benötigt eine Umgebung mit Web Crypto, etwa die installierte PWA oder die HTTPS-Seite. Sie funktioniert auch offline.

Das geprüfte Lizenzlogo erscheint beim Start, nach dem Anlegen eines Falls, im Praxisbereich und in den PDF-Berichten und Handreichungen. Ein Logowechsel erfordert eine neue Lizenzdatei. Das App-Icon für den Home-Bildschirm bleibt unverändert.

## Seitenmenü

„Fragebogen“, „Untersuchung“ und „Auswertung“ lassen sich aufklappen. Der aktive Bereich ist blau markiert. Im Praxisbereich führt „Fragebogen“ zu den Stammdaten, zur Übergabe und zu den einzelnen Patientenantworten in der Leseansicht. Im Patiententeil führt er zu den freigegebenen Eingabeseiten.

Bei einem Wechsel in „Untersuchung“ oder „Auswertung“ ist der Praxiscode erforderlich, auch über „Weiter“ und „Zurück“. Innerhalb eines freigeschalteten Bereichs genügt ein Klick auf den Unterpunkt. Für die Untersuchung muss FUA ausgewählt sein. In der Auswertung führt ein Klick zum Ergebnis, zu den verfügbaren Diagrammen oder zum Antwortprotokoll. Die Bestätigung des medizinischen Hinweises bleibt erforderlich.

## Aufnahme und Übergabe

Der bei der Einrichtung gewählte Praxiscode öffnet die Aufnahme. Die App führt jeweils einen lokalen Fall. Bei einer anderen Person zuerst „Fallmanagement“ öffnen, den bisherigen Fall bei Bedarf als DCTMD-Datei sichern und „Neuen Fall beginnen“ wählen. Stammdatenänderungen in einem laufenden Fall behalten die Antworten und Befunde bei.

1. Unter „Fragebögen auswählen“ markiert das Personal mindestens eines der drei Module Screening, FUA und Achse II. Alle sieben Kombinationen sind möglich. Eine spätere Änderung bewahrt die Eingaben im Fall und im DCTMD-Export. Die Auswertung zeigt nur die gewählten Module und Bögen.
2. Das Personal erfasst Nachname, Vorname, Geburtsdatum und Aufnahmedatum. Geburtsort und Geschlecht sind optional. Das Aufnahmedatum ist mit dem lokalen Tagesdatum vorbelegt.
3. „Patient anlegen“ speichert die Aufnahme und zeigt die Kontrollansicht. Namen und Geburtsdatum abgleichen. Erst nach „An Patient übergeben“ das Gerät weitergeben.
4. Im Patiententeil sind ausschließlich die freigegebenen Fragen und die eigenen Antworten zugänglich. Ein Neuladen setzt einen laufenden Patientenbogen fort. Über das Seitenmenü kann das Team die Eingabe mit dem Code unterbrechen.
5. „Antworten prüfen“ zeigt auch optionale offene Felder. Nach „Abgeben“ ist die Rückkehr zu den Antworten gesperrt. Der Code öffnet die Untersuchung oder bei abgewählter FUA direkt die Auswertung. Der freigeschaltete Praxiszugriff wird weder gespeichert noch exportiert.
6. „Antworten ansehen“ öffnet die schreibgeschützte Ansicht. „Patienteneingabe freigeben“ steht in Untersuchung, Auswertung und Leseansicht sowie im Seitenmenü bereit. Erst nach der Bestätigung „An Patient übergeben“ das Gerät weitergeben. Der Praxisbereich wird gesperrt. Die bisherigen Antworten und Befunde bleiben erhalten.
7. Für Korrekturen den Abschnitt in der Antwortübersicht öffnen und anschließend „Zur Übersicht“ wählen. Beim ausschließlichen Screening ohne Schmerzen wird direkt die Einstiegsfrage geöffnet. Nach „Abgeben“ und erneuter Codeeingabe kehrt das Team zum vorherigen Untersuchungsabschnitt oder zur Auswertung zurück. Nach Änderungen die bisherigen Diagnosen erneut prüfen.

## Sprachen

Im Seitenmenü „Sprachen“ wählen und mit dem Praxiscode bestätigen. Deutsch, Englisch, Spanisch, Französisch, Ukrainisch und Arabisch stehen offline zur Verfügung. Die Systemsprache gilt für Praxisbereich, Befunde, Auswertungen und Druckansichten. Sie bleibt im Browserprofil gespeichert. Die Patientensprache gilt für den aktiven Fragebogen einschließlich Antwortübersicht und Abschluss. Sie wird mit dem Fall gespeichert und beim Laden wiederhergestellt. Neue Fälle beginnen auf Deutsch.

Die Sprachwahl gibt während einer Patienteneingabe keinen Zugriff auf die Befunde frei. Freitexte, Namen, Zeichnung und Antwortwerte bleiben erhalten. Arabische Oberflächen verwenden Rechts-nach-links-Schrift. Die anatomische Orientierung bleibt unverändert.

Die fünf zusätzlichen Sprachfassungen sind Arbeitsübersetzungen der deutschen Bildschirmtexte. Für die Flussdiagramme verwenden sie beschriftete Vektorgrafiken mit den Entscheidungskriterien aus der Befundauswertung. Vor dem klinischen Einsatz sind die Übersetzungen einschließlich der Antwortskalen und der diagnostischen Beschriftungen fachlich und sprachlich zu prüfen. Eine Validierung dieser Sprachfassungen liegt nicht vor.

## Fragebögen und Auswertung

- **Screening** beginnt mit der Schmerzfrage. Bei Ja folgen Würzburger CMD-Screening, allgemeine Fragen 1–21, bisherige Behandlung und PHQ-4. Bei Nein endet nur dieses Modul. Weitere gewählte Module bleiben zugänglich.
- **FUA** umfasst die Patientenfragen SF 1–14 und anschließend die klinische Untersuchung einschließlich Diagnosen und Flussdiagrammen.
- **Achse II** öffnet eine Auswahl mit PHQ-9, GAD-7, PHQ-15, OBC, JFLS-20, PCS, PSS-10, OHIP-G 14, GCPS v2 und Schmerzzeichnung. Bei neuen Fällen und älteren Dateien ohne gespeicherte Auswahl sind alle zehn Einträge aktiv. Für einen Einzelbogen „Alle abwählen“, den gewünschten Bogen markieren und „Übernehmen“ wählen. „Auswahl ändern“ öffnet die Auswahl für diesen Fall erneut.

Bei bejahter Schmerzfrage gehören GCPS v2, Schmerzzeichnung und PHQ-4 zum Screening, unabhängig von der Auswahl für Achse II. Gemeinsam genutzte Fragen erscheinen nur einmal. Die ersten beiden Fragen von PHQ-9 und GAD-7 fließen jeweils in PHQ-4 ein, sofern der entsprechende Bogen ausgewählt ist. Das Screening fragt nur die übrigen PHQ-4-Fragen ab. Ohne aktives Screening wird PHQ-4 nur bei Auswahl beider Bögen berechnet.

Symptomfragebogen und Schmerzzeichnung stammen vom International RDC/TMD Consortium Network, die GCPS von M. Von Korff, die deutsche DC/TMD-Übersetzung von A. Asendorf, L. Eberhard und O. Schierz (12/2018). GAD-7 nach Spitzer, Kroenke und Williams, deutsche Übersetzung nach Löwe et al., Pfizer. PSS nach Cohen et al., OHIP-G 14 nach IDZ (2005). Die Fragestellungen sind für die Bildschirmdarstellung teils sprachlich gekürzt.

Für FUA 1–12, TWES 2.0 und die Diagnosen ist der Untersucher zuständig. In den Befundtabellen setzt N ein Nein und J ein Ja. Erneutes Antippen derselben Wahl entfernt sie wieder. Ein Strich bezeichnet ein nicht vorgesehenes Feld. Die UKW-Flussdiagramme (12/18) sind unter „Diagnosen Achse I“ offline verfügbar. Antippen vergrößert die Ansicht. Bei numerischen Skalen und Häufigkeitsangaben hebt ein zweites Antippen die Auswahl auf.

### Vorschläge und Entscheidungswege

Bei ausgewählter FUA werden die Wege der beiden Würzburger Flussdiagramme für rechts und links unabhängig dargestellt. Blaue Linien mit Ja und Nein zeigen den durchlaufenen Weg. Ausgelassene Zweige sind abgeblendet. Orange gestrichelte Rahmen markieren offene Entscheidungen, grüne Endpunkte die automatischen Vorschläge. Ein Häkchen kennzeichnet die Auswahl des Behandlers, sofern sie einem Endpunkt und einer Seite zugeordnet werden kann. Die vollständige Auswahl steht auf Seite 1. Manuelle Änderungen lassen den ermittelten Entscheidungsweg unverändert. Die Tabelle unter jedem Diagramm nennt die zugrunde liegenden Kriterien. Der reine Screeningbogen verwendet keine automatische Diagnostik.

Bei Bedarf ergänzt der Untersucher die Seitenzuordnung früherer oder intermittierender Klemmen, die Palpationsdauer und die Beurteilung anderer Kopfschmerzursachen. Eine unbekannte Seite wird keinem Gelenk zugeschrieben. Für die passive Öffnung wird der vorzeichenbehaftete Overbite addiert. Eine ausdrücklich unterbrochene Messung wird hierfür nicht verwendet. Zum Abgleich der Kriterien siehe [DC/TMD, Schiffman et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC4478082/).

„Übernehmen“ ergänzt die Auswahl der jeweiligen Gruppe. Eine konkurrierende Diskusverlagerung und „Keine“ werden dabei ersetzt. Alle Einträge lassen sich manuell ändern. Neue Befunde aktualisieren ausschließlich die Vorschläge und die Wege. Manuelle Entscheidungen sind erneut zu prüfen. Die Subluxation bleibt manuell, da die beiden UKW-Diagramme hierfür keinen Entscheidungsweg enthalten.

- Die beiden Screeningwerte verwenden A bis C.a und A bis C.d mit Grenzwerten 2 und 3. Fehlende Antworten werden bei Summenskalen nicht mit null aufgefüllt.
- Das Achse-II-Profil folgt den Bereichen des FUA-Auswertungsblatts. Die PCS hat rechnerisch 52 mögliche Punkte aus 13 Items, auch wenn die abgebildete Skala bei 50 endet. Der PSS-10-Bogen speichert 1–5. Das Profil verwendet 0–4 je Antwort mit Umkehrung der Items 4, 5, 7 und 8. Die beiden Rohsummen bleiben sichtbar.
- Der globale JFLS-20-Wert ist der Mittelwert der drei Teilskalen Kauen, Mobilität und Kommunikation. Höchstens 2, 1 bzw. 2 fehlende Antworten sind zulässig. Die Balken beruhen auf den ungerundeten Werten. Neben der ganzen Zahl steht der Mittelwert in Klammern. Bei periodischen Werten kennzeichnen Auslassungspunkte die begrenzte Anzeige. Siehe [DC/TMD Scoring Manual, JFLS und OBC](https://ubwp.buffalo.edu/rdc-tmdinternational/wp-content/uploads/sites/58/2017/01/DC-TMD-Self-report-Instrument-Scoring-Manual_2017_01_09.pdf#page=8).
- **OBC** summiert Fragen 1–21 mit jeweils 0–4 Punkten zu einem Gesamtwert von 0–84. Als zusätzliche praxisinterne Unterscores erscheinen „Schlafbruxismus“ aus Fragen 1–2 (0–8) und „Wachbruxismus“ aus Fragen 3–21 (0–76). Jede Summe erfordert alle zugehörigen Angaben. Fehlt beispielsweise Frage 2, bleiben Gesamtwert und Schlafwert offen. Der Wachwert kann trotzdem berechnet werden. Der [OBC-Fragebogen](https://www.aadsm.org/docs/Oral-Behavior-Checklist.pdf#page=1) erfasst auch die Schlafposition und weitere orale Gewohnheiten. Die Unterscores allein erlauben keine Bruxismusdiagnose.
- Bei positiver Antwort auf PHQ-9-Frage 9 erscheint nach Freischaltung ein hervorgehobener Hinweis für das Team, auch bei unvollständiger Summe. Es erfolgt keine externe Benachrichtigung. Siehe [VA/DoD-Leitlinie, Anhang I](https://www.healthquality.va.gov/HEALTHQUALITY/guidelines/MH/mdd/VADODMDDCPGFinal508.pdf#page=130).

## Werkzeuge

Im freigeschalteten Praxisbereich öffnet das Seitenmenü unter „Werkzeuge“ fünf lokale Werkzeuge. Nach der Dateiauswahl wird der Praxiscode einmal für die Auswahl abgefragt. Für verschlüsselte Dateien muss der Code beim Export derselbe gewesen sein. Der laufende Fall bleibt unverändert. „Andere Dateien“ und das Schließen des Fensters verwerfen die eingelesenen Daten und die Textänderungen.

**Eintrag generieren** öffnet eine Falldatei. Der Text enthält je nach Modulauswahl Datum, Untersucher, ausgewählte Symptome, Funktionsmaße, vom Behandler gewählte Diagnosen und berechenbare Scores. Unbestätigte Diagnosevorschläge werden ausgelassen. Name und Geburtsdatum stehen zur Kontrolle über dem Textfeld. Sie werden nicht automatisch mitkopiert. Den Text vor der Übernahme in die Patientenakte prüfen und nach Bedarf bearbeiten. Wenn der Browser die Zwischenablage sperrt, wird der Text für manuelles Kopieren markiert.

**Arztbrief** erstellt in der Systemsprache einen bearbeitbaren Volltext aus einer Falldatei. Name und Geburtsdatum erscheinen im Brief. Die Auswertung berücksichtigt die gewählten Module sowie die dokumentierte Diagnoseauswahl. Automatische Diagnosevorschläge werden nicht als Diagnosen übernommen. Text und Empfänger vor Verwendung prüfen. „Brief kopieren“ und „Arztbrief · PDF“ verwenden den aktuell bearbeiteten Text. Der PDF-Druck übernimmt ein hinterlegtes Praxislogo.

**Verlaufskontrolle** vergleicht mindestens zwei Dateien mit übereinstimmendem Vor- und Nachnamen und Geburtsdatum. Die Zuordnung vor Verwendung prüfen. Für FUA zählt das Untersuchungsdatum, ersatzweise und für alle anderen Module das Aufnahmedatum. Termine am selben Tag stehen in Auswahlreihenfolge. Identische Vergleichsdaten am selben Tag werden als mögliche Dubletten abgewiesen.

Über das Auswahlfeld oder den Namen in der Tabelle lässt sich die große Verlaufskurve wechseln. „Termine“ zeigt die Einzelwerte und den Unterschied zum direkten Vortermin. Der Abstand auf der horizontalen Achse entspricht jeweils einem Termin. Die Übersicht enthält pro Messgröße den ersten und letzten verfügbaren Wert, die Differenz, den arithmetischen Mittelwert, Minimum, Maximum und die Anzahl gültiger Messwerte. Fehlende Werte werden übersprungen und unterbrechen die Linie. Prozentänderungen erscheinen bei positivem Startwert und nicht negativem Endwert. Der GCPS-Grad bleibt eine Angabe je Termin. Es erfolgt keine automatische Einordnung als Besserung oder Verschlechterung.

„Verlaufsbericht · PDF“ öffnet den Druckdialog für die ausgewählte Kurve, die Messgrößenübersicht und die Einzelwerte. Dort „Als PDF sichern“ bzw. „Als PDF speichern“ wählen. Der Bericht enthält personenbezogene Angaben.

### Handreichungen

1. Einen Fall unter „Fallmanagement“ laden oder den aktuell geöffneten Fall verwenden. Unter „Untersuchung“ → „Diagnosen Achse I“ die Befunde prüfen und auswählen. Ein automatisch erzeugter Vorschlag muss erst übernommen werden. Bei abgewählter FUA bleiben ältere Befunde außen vor.
2. Unter „Werkzeuge“ → „Handreichungen“ den Praxiscode eingeben, den Hinweis bestätigen und die Person prüfen. Die deutschsprachigen Blätter gelten für Erwachsene ab 18 Jahren am Untersuchungsdatum, ersatzweise am Aufnahmedatum.
3. „Diagnose erklären“ erstellt pro ausgewähltem Befund eine Seite in einfacher Sprache mit einer schematischen Zeichnung. Gleiche Befunde beider Seiten stehen auf einem Blatt. Die Bezeichnung „Verdacht auf“ bleibt erhalten.
4. „Therapie“ zeigt 13 Themen. Die Vorauswahl bündelt die Themen der im Fall dokumentierten Diagnosen. Die Häkchen im Reiter „Diagnose erklären“ beeinflussen nur die Diagnoseblätter. Alle Therapiebausteine lassen sich einzeln an- und abwählen. Die Vorauswahl ist eine redaktionelle Hilfe für das Gespräch. Sie ist kein validierter Therapiealgorithmus. Individuelle Eignung, Risiken und Gegenanzeigen müssen vor der Ausgabe fachlich geprüft werden.
5. Bei „Eigenübungen“ lassen sich Ruheposition, kontrollierte Mundöffnung vor dem Spiegel, Kaumuskelmassage und eine Spatelübung einzeln wählen. Die Spatelübung wird nie automatisch markiert. Erst nach individueller Prüfung und Anleitung durch das Praxisteam aufnehmen. Zahl der Holzspatel, Haltedauer und Steigerungen legt die Praxis fest. Bei aktiviertem Baustein muss mindestens eine Übung ausgewählt sein. Die Handreichung zeigt jede gewählte Übung in drei Schritten mit Zeichnung. Der zusammenhängende Übungsteil steht am Ende des Plans.
6. Bei „Medikamente“ kann die Praxis optional Wirkstoffe für das Gespräch markieren. Ohne Auswahl erscheinen nur allgemeine Hinweise. Kein Wirkstoff ist vorausgewählt. Für das Handout ist jeweils nur eines der drei entzündungshemmenden Schmerzmittel Ibuprofen, Naproxen oder Voltaren Schmerzgel (Diclofenac zur äußeren Anwendung) auswählbar. Dies ist eine vorsorgliche Begrenzung der Auswahl in der App. Paracetamol bleibt separat auswählbar. Zum Wechseln die bisherige Auswahl aufheben. Das Werkzeug erstellt keine Dosierungsanweisung und prüft keine patientenspezifischen Gegenanzeigen oder Wechselwirkungen.
7. Unter „Vorschau“ die Inhalte lesen. „Handreichung · PDF“ öffnet den Druckdialog. Dort als PDF sichern. Das hinterlegte Praxislogo steht in Vorschau und PDF auf jeder Seite neben dem Titel. Personenname und Geburtsdatum entfallen. Die Auswahl wird beim Schließen verworfen. Es werden keine Falldaten an die verlinkten Quellen übermittelt.

**Grundlagen und Grenzen der Vorauswahl**

- Die [RCS-England/GIRFT-Leitlinie zu schmerzhaften Kieferfunktionsstörungen bei Erwachsenen, Version 1.1 von 2025](https://www.rcseng.ac.uk/-/media/FDS/Comprehensive-guideline-Management-of-painful-Temporomandibular-disorder-in-adults.pdf) bildet die Grundlage für die Erklärungen und konservativen Maßnahmen. Bei Muskelschmerz werden beispielsweise Entlastung, angeleitete Eigenübungen und Entspannung angeboten. Bei einer dokumentierten intermittierenden Klemme, einer Verlagerung ohne Reposition mit eingeschränkter Mundöffnung oder einer Subluxation entfallen Eigenübungen in der Vorauswahl.
- Bei einer vermuteten Diskusverlagerung mit Reposition ohne weitere Befunde ist nur Beobachtung markiert. Zur Einordnung von Gelenkgeräuschen und zu Selbsthilfe, Übungen und Medikamenten siehe [NIDCR](https://www.nidcr.nih.gov/health-info/tmd). Aufbissschienen und Medikamente bleiben zur individuellen Entscheidung offen. Siehe auch die [S2k-Leitlinie zu Okklusionsschienen, AWMF 083-051](https://register.awmf.org/de/leitlinien/detail/083-051).
- Die Übungen orientieren sich an den Patienteninformationen von [UCLH](https://www.uclh.nhs.uk/patients-and-visitors/patient-information-pages/temporomandibular-disorder), [Newcastle Hospitals](https://www.newcastle-hospitals.nhs.uk/resources/temporomandibular-disorders-tmd/) und [NHS Liverpool](https://www.uhliverpool.nhs.uk/patients-and-visitors/patient-leaflets/temporomandibular-joint-exercises-pif-370-v6pdf). Die Gegenüberstellung der Gelenkscheibe zeigt schematisch eine mögliche [Verlagerung nach vorne](https://www.msdmanuals.com/de/profi/zahn-mund-kieferkrankheiten/temporomandibul%C3%A4re-dysfunktionen/diskusverlagerung-des-inneren-kiefergelenks).
- Die [Patienteninformation der United Lincolnshire Hospitals zur Mundöffnung](https://www.ulh.nhs.uk/wp-content/uploads/2015/06/2495-How-to-Improve-Mouth-Opening-after-Infection-or-Surgery.pdf) beschreibt die Spatelübung nach Infektion oder Operation. Daraus wird keine allgemeine Indikation bei CMD abgeleitet.
- Die [Gebrauchsinformation zu Voltaren Schmerzgel](https://www.patienteninfo-service.de/a-z-liste/uv/voltaren-schmerzgel) führt CMD nicht ausdrücklich auf. Die Anwendung am Kiefer individuell ärztlich prüfen. Die kurzen Hinweise im Handout ersetzen die Gebrauchsinformation nicht. Siehe auch [NHS zur Kombination von Diclofenac mit anderen Schmerzmitteln](https://www.nhs.uk/medicines/diclofenac/taking-diclofenac-with-other-medicines-and-herbal-supplements/).
- Die Auswahl von Ibuprofen, Naproxen und Paracetamol bezieht sich auf den Abschnitt zu akuten Schmerzen der oben genannten RCS-Leitlinie und den [Evidenzüberblick der AAFP](https://www.aafp.org/pubs/afp/issues/2023/0100/temporomandibular-disorders.html). Die kurzen Sicherheitshinweise orientieren sich an den NHS-Informationen zu [Ibuprofen](https://www.nhs.uk/medicines/ibuprofen-for-adults/), [Naproxen](https://www.nhs.uk/medicines/naproxen/) und [Paracetamol](https://www.nhs.uk/medicines/paracetamol-for-adults/). Die Wirkstoffauswahl ersetzt weder die individuelle Beratung noch die vollständige Gebrauchsinformation.
- Hinweise zur Kiefersperre und zu dringlicher Hilfe orientieren sich an [NHS](https://www.nhs.uk/conditions/temporomandibular-disorder-tmd/) und [MSD Manual zur Kieferluxation](https://www.msdmanuals.com/de/heim/mund-und-zahnerkrankungen/akute-zahnbeschwerden/kieferluxation). Die Blätter enthalten keine Dosierungen oder Anweisungen zur Selbstreposition.

### Timeline mit Ereignissen

1. Im Praxisbereich „Werkzeuge“ → „Verlaufskontrolle“ → „Neue Timeline erstellen“ öffnen und mindestens zwei Falldateien derselben Person auswählen.
2. Unter „Ereignis hinzufügen“ Datum, Bezeichnung und optional eine Notiz eintragen. Das Datum ist zunächst auf den letzten Termin gesetzt. Auch Ereignisse zwischen den Terminen sind möglich. „Bearbeiten“ und „Entfernen“ stehen direkt am Eintrag.
3. Die nummerierten Markierungen im großen Diagramm entsprechen der Liste darunter. Zwischen zwei Terminen richtet sich die Position nach dem Zeitanteil innerhalb dieses Intervalls. Nahe beieinanderliegende Markierungen teilen sich eine Nummernspanne. Ereignisse verändern die Messwerte und die Statistik nicht. Der PDF-Bericht enthält die Markierungen und die Ereignisliste einschließlich Notizen.
4. „Timeline speichern“ wählen, den Praxiscode eingeben und „Timeline herunterladen“ anklicken. Die Datei heißt beispielsweise `AM.dctimeline`. Den Download vor dem Schließen prüfen.
5. Später „Werkzeuge“ → „Verlaufskontrolle“ → „Timeline laden“ öffnen und die Datei auswählen. Die ursprünglichen Einzeldateien werden nicht mehr benötigt. „Fälle hinzufügen“ übernimmt einen oder mehrere weitere Befunde. Die App prüft die komplette Auswahl, sortiert die Termine und berechnet die Ergebnisse neu. Bei einem Fehler bleibt der bisherige Verlauf erhalten.
6. Erneut speichern und die aktuelle Datei für die nächste Kontrolle verwenden. Änderungen erfolgen im Arbeitsspeicher. Die App überschreibt die Quelldateien nicht automatisch. Der separat geöffnete Einzelfall bleibt unverändert.

Eine `.dctimeline` enthält die vollständigen Fälle mit Antworten und Zeichnungen sowie die Ereignisse. Ihr gesamter Inhalt wird mit dem eingegebenen Praxiscode verschlüsselt, auch beim Einlesen alter Klartextfälle. Zum Öffnen wird derselbe Code benötigt. Der vierstellige Code hat nur 10.000 mögliche Werte. Dateien weiterhin in einem zugriffsgeschützten Bereich aufbewahren. Beim Teilen eines Verlaufs prüfen, ob der PDF-Bericht für den Zweck ausreicht.

### Scientific Summary

Eine oder mehrere Falldateien derselben oder verschiedener Personen auswählen. „CSV herunterladen“ speichert eine UTF-8-Datei mit BOM, Semikolon als Trennzeichen, Dezimalkomma und einer Kopfzeile mit sprachunabhängigen Variablennamen. Jede Datei ergibt eine Zeile in Auswahlreihenfolge, auch bei Duplikaten. „Kodierte Einzelantworten und Befunde ergänzen“ fügt zusätzliche Spalten für die erfassten strukturierten Angaben hinzu. Die Vorschau zeigt nur einen Ausschnitt. Bei einem Lesefehler erfolgt kein unvollständiger Export.

- `subject_id` gruppiert gleiche Vornamen, Nachnamen und Geburtsdaten innerhalb einer Auswahl. Die Kennung kann sich beim nächsten Export ändern. Unvollständige Identitäten erhalten jeweils eine eigene Kennung. Gleiche Stammdaten verschiedener Personen können zusammenfallen.
- `source_index` zählt ab 1. `visit_date` enthält das Datum im Format JJJJ-MM-TT, `age_years` das Alter an diesem Tag, `sex` den erfassten Code. `screening`, `fua`, `axis_ii` und `*_selected` kennzeichnen die gewählten Module und Bögen.
- Fehlende oder nicht berechenbare Werte bleiben leer. 0 ist ein Messwert. Millimeterangaben enden auf `_mm`. Die PSS-Teilsummen mit `_raw` sind Rohwerte. `dx_*` enthält die Behandlerauswahl, `suggested_*` die automatischen Vorschläge. Mehrere Codes sind durch | getrennt. `item_*` enthält numerische oder kodierte Antworten der gewählten Module.
- Namen, Geburtsdaten, Dateinamen, Freitexte, Logos und Zeichnungen werden nicht übernommen. Die CSV enthält unverschlüsselte Gesundheitsdaten, Alter und Termine und ist vertraulich zu behandeln.

## Berichte und Fallexport

- **CMD-Kurzbericht · PDF** enthält die Zusammenfassung und die zweite Übersichtsseite ohne Antwortprotokoll. Bei FUA erscheinen die markierten Flussdiagramme mit automatischen Vorschlägen für rechts und links auf Seite 2. Die Behandlerauswahl steht auf Seite 1. Bei fehlender Auswahl sind Vorschläge gekennzeichnet. Das Radarprofil erscheint bei gemeinsam ausgewählten GCPS und PHQ-4. Ohne FUA und ohne Radarprofil genügt eine Seite, gegebenenfalls mit Schmerzzeichnung.
- **Ausführlicher Bericht · PDF** ergänzt die Übersichtsseiten um Stammdaten und alle Antworten und Befunde der ausgewählten Module. Verdeckte Folgeantworten sind gekennzeichnet.
- **Fall speichern · DCTMD** exportiert den vollständigen Fall einschließlich der Schmerzzeichnung und früherer Angaben zu abgewählten Modulen und Bögen. Die Auswahl der Achse-II-Bögen wird mitgespeichert. Der Praxiscode, sein Prüfwert und das Praxislogo gehören zu den Geräteeinstellungen und sind in der Datei nicht enthalten.

Die DCTMD-Datei trägt die Initialen von Vorname und Nachname, etwa `FM.dctmd`. Ohne verwertbare Buchstaben lautet der Ersatzname `Fall.dctmd`. Bei gleichen Initialen vor dem Speichern auf mögliche Dateikonflikte achten.

Die Endung `.dctmd` kennzeichnet die weiterhin als JSON gespeicherten Fälle. Ältere `.json`-Dateien bleiben in der Fallverwaltung und allen Werkzeugen lesbar. Die installierte App registriert `.dctmd` und `.dctimeline` über den [Dateihandler im Web-App-Manifest](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/file_handlers). Das Öffnen aus dem Dateimanager hängt von Browser und Betriebssystem ab. Alternativ die Datei unter „Fallmanagement“ öffnen.

Ab Dateiversion 4 werden Vorname, Nachname und Geburtsdatum gemeinsam mit AES-256-GCM verschlüsselt. Jeder Export erhält einen neuen Salt und Initialisierungsvektor. Der Schlüssel wird aus dem Praxiscode mit PBKDF2-HMAC-SHA-256 und 600.000 Iterationen abgeleitet. Die übrigen Daten sind lesbar und in die Integritätsprüfung einbezogen. Manuelle Änderungen können den Import verhindern. Zum Laden muss derselbe Praxiscode eingerichtet sein. Ältere Klartextdateien lassen sich weiter einlesen. Erst ein neuer Export schützt die drei Felder in der neuen Datei.

### Einen Fall speichern und wieder laden

1. In der Auswertung oder unter „Fallmanagement“ auf „Fall speichern“ tippen. Den Praxiscode eingeben und anschließend „DCTMD-Datei herunterladen“ wählen. Vor dem Wechsel zu einem neuen Fall prüfen, ob der Browser den Download abgeschlossen hat. Je nach Browsereinstellung landet die Datei in den Downloads oder im gewählten Ordner.
2. Unter „Fallmanagement“ auf „Fall laden“ tippen und die gespeicherte Falldatei auswählen. Danach den Praxiscode eingeben.
3. Name und Geburtsdatum in der Vorschau prüfen. „Fall übernehmen“ ersetzt den lokalen Fall und öffnet die Aufnahme zur Kontrolle. Die Quelldatei bleibt erhalten. Bei Abbruch oder einem Fehler bleibt der bisherige Fall geöffnet.

Der Kopf der Übersichtsseiten und des Antwortprotokolls nennt die gewählten Module mit dem Status „offen“, „teilweise“ oder „ausgefüllt“. Darunter stehen die Fragebögen, zu denen Antworten vorliegen. Grundlage sind die eingeblendeten Felder des jeweiligen Moduls einschließlich der gemeinsamen Fragen. Die Schmerzzeichnung zählt nicht als Pflichtangabe. Der Status beschreibt den Eingabestand und ist keine klinische Freigabe.

Ältere JSON-Fälle werden zur Prüfung in der Aufnahme geöffnet. Frühere SF 5–7 werden SF 8–10 zugeordnet. Frühere „Beide Bögen“ entsprechen allen drei Modulen, „DC/TMD mit Achse II“ entspricht FUA und Achse II. Die allgemeinen Fragen 1–21 gehören jetzt zum Screening. Ältere Angaben bleiben im gespeicherten Fall erhalten. Vorhandene Befunde und Zuordnungen vor Übernahme prüfen.

Die automatischen Prüfungen laufen ab dem Projektordner mit `node tests/verify.cjs`, `node tests/case-tools.cjs`, `node tests/diagnosis.cjs`, `node tests/offline.cjs` und `node tests/version-check.cjs`. Vor dem Praxiseinsatz sind Abgleich, Freigabe und klinische Validierung durch das verantwortliche Team erforderlich.


## Lokale Daten

GitHub Pages stellt ausschließlich die App-Dateien bereit. Patienteneingaben und Praxislogo werden im lokalen Browserspeicher abgelegt und von der Anwendung nicht an GitHub gesendet.

Beim Wechsel von einer lokalen Datei, einer bisherigen lokalen Adresse oder einer anderen Domain zur GitHub-Pages-Adresse wird ein anderer Speicherbereich verwendet. Bestehende Fälle vorher als DCTMD-Datei exportieren und an der neuen Adresse importieren. Dort die Lizenz erneut einlesen und den Praxiscode einrichten. Löschen der Website-Daten entfernt auch den lokalen Fall, den Codeprüfwert und die Lizenz.

Der vierstellige Praxiscode hat nur 10.000 mögliche Werte. Bei Zugriff auf die Falldatei können diese offline durchprobiert werden. Die Datei enthält weiterhin Gesundheitsdaten und möglicherweise identifizierende Freitexte. Auch der lokale Fall im Browser und die PDF-Berichte bleiben unverschlüsselt. Geräte und Exporte entsprechend schützen. Medizinische Auswertungen und Diagnosen sind fachlich zu prüfen.
