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

## Fragebogen und Dossier

Der Patiententeil umfasst neun Abschnitte. Der Behandlerbereich sowie das Speichern und Laden von Fällen verlangen den Praxiskode 1402.

Nach dem Entsperren enthält die Seitenleiste „Patienteneingaben“ zum Ein- und Ausblenden der bisherigen Patientenabschnitte. Diese können während der Untersuchung erneut geöffnet werden; „Zur Untersuchung“ führt zurück in den Behandlerbereich. Die Fallaktionen liegen im separaten Popup „Fallmanagement“ neben der Seitenleiste und behalten ihre Codeabfrage bei.

Die A4-Druckvorlage beginnt mit einem einseitigen Abstract: Scores, Radarprofil, Schmerzzeichnung, Funktionsmaße, Beschwerden und Diagnosen. Auf der folgenden Seite beginnt „Explizite Antworten“ mit den Eingaben des Patienten- und Untersucherbogens. Leere Felder sind ausgewiesen, gespeicherte Antworten ausgeblendeter Folgefragen bleiben nachvollziehbar. Im Druckdialog A4 bei 100 % verwenden und Browser-Kopf- und Fußzeilen ausschalten.

Der PDF-Knopf erstellt eine separate Druckansicht, lädt deren Bilder vollständig und misst den Abstract. Dieser wird bei Bedarf proportional in den ersten A4-Druckbereich eingepasst; es werden keine Abstract-Inhalte abgeschnitten. Danach beginnt das Antwortprotokoll auf einer neuen Seite. Frage-Antwort-Blöcke ersetzen die Tabelle, klinische Einzelbefunde werden je Region mit beschrifteten Ja-/Nein-/Offen-Feldern zusammengefasst. Auch bei Skalierung enthält der Anhang die vollständigen Angaben in normaler Textgröße.

Numerische Skalen im Antwortprotokoll und die Scores im Abstract besitzen Zehn-Segment-Balken plus exakten Zahlenwert. PHQ-Einzelwerte bleiben dabei auf ihre Originalskala von 0 bis 3 bezogen; die Balken sind proportional normiert. Nicht beantwortete Skalen erhalten keinen Null-Balken. Redundante „Antwort“-Beschriftungen entfallen.

Der PHQ-4-Gesamtwert im Abstract besitzt zwölf Segmente, genau eines je Punkt. Wiederkehrende Befunde aus Bewegungsuntersuchung, Geräuschen und Palpation werden im Antwortprotokoll als Kreuztabellen je Seite und Untersuchungsart dargestellt: Regionen/Befunde in den Zeilen, Antwortkriterien in den Spalten. Ja, Nein und nicht beantwortet („Offen“) bleiben ausdrücklich unterscheidbar. Auf kleinen Bildschirmen können die Tabellen horizontal gescrollt werden; im PDF passen sie in die Seitenbreite.

Texteingaben verwenden die normale Tastatur, Zählwerte den Ziffernblock und Millimeterwerte die Dezimaltastatur. Dezimalkommas werden für die Berechnung in Punkte umgewandelt. Messwerte, die negativ sein können, besitzen eine Vorzeichen-Taste. Datumseingaben verwenden die native Datumsauswahl. Die konkrete Tastaturdarstellung wird vom Betriebssystem bestimmt.

## Lokale Daten

GitHub Pages stellt ausschließlich die App-Dateien bereit. Patienteneingaben und Praxislogo werden im lokalen Browserspeicher abgelegt und von der Anwendung nicht an GitHub gesendet.

Beim Wechsel von einer lokalen Datei, einer bisherigen lokalen Adresse oder einer anderen Domain zur GitHub-Pages-Adresse wird ein anderer Speicherbereich verwendet. Bestehende Fälle vorher als JSON exportieren und an der neuen Adresse importieren. Das Logo dort einmalig auswählen. Löschen von Website-Daten entfernt auch die lokal gespeicherten Angaben und das Logo.

Der im JavaScript hinterlegte Praxiskode ist eine Bedienbarriere, keine serverseitige Authentifizierung. Medizinische Auswertungen und Diagnosen sind fachlich zu prüfen.
