// Antwortreihenfolge und Nummerierung der Würzburger Patientenbögen.
const frequency = ['Überhaupt nicht','An einzelnen Tagen','An mehr als der Hälfte der Tage','Beinahe jeden Tag'];
const twoWeeks = 'Wie oft fühlten Sie sich im Verlauf der letzten zwei Wochen durch die folgenden Beschwerden beeinträchtigt?';
const instruments = [
  {
    key:'mood', name:'PHQ-9', title:'Wohlbefinden', intro:twoWeeks, answers:frequency,
    items:[
      'Wenig Interesse oder Freude an Ihren Tätigkeiten',
      'Niedergeschlagenheit, Schwermut oder Hoffnungslosigkeit',
      'Schwierigkeiten ein- oder durchzuschlafen oder vermehrter Schlaf',
      'Müdigkeit oder Gefühl, keine Energie zu haben',
      'Verminderter Appetit oder übermäßiges Bedürfnis zu essen',
      'Schlechte Meinung von sich selbst, Gefühl, ein Versager zu sein oder die Familie enttäuscht zu haben',
      'Schwierigkeiten, sich auf etwas zu konzentrieren, z. B. beim Zeitunglesen oder Fernsehen',
      'Waren Ihre Bewegungen oder Ihre Sprache so verlangsamt, dass es auch anderen auffallen würde? Oder waren Sie im Gegenteil „zappelig“ oder ruhelos und hatten dadurch einen stärkeren Bewegungsdrang als sonst?',
      'Gedanken, dass Sie lieber tot wären oder sich Leid zufügen möchten'
    ]
  },{
    key:'gad', name:'GAD-7', title:'Anspannung und Sorgen', intro:twoWeeks, answers:frequency,
    items:[
      'Nervosität, Ängstlichkeit oder Anspannung',
      'Nicht in der Lage sein, Sorgen zu stoppen oder zu kontrollieren',
      'Übermäßige Sorgen bezüglich verschiedener Angelegenheiten',
      'Schwierigkeiten zu entspannen',
      'Rastlosigkeit, sodass Stillsitzen schwerfällt',
      'Schnelle Verärgerung oder Gereiztheit',
      'Gefühl der Angst, so als würde etwas Schlimmes passieren'
    ]
  },{
    key:'body', name:'PHQ-15', title:'Körperliche Beschwerden',
    intro:'Wie stark fühlten Sie sich im Verlauf der letzten vier Wochen durch die folgenden Beschwerden beeinträchtigt?',
    answers:['Nicht beeinträchtigt','Wenig beeinträchtigt','Stark beeinträchtigt'],
    items:[
      'Bauchschmerzen','Rückenschmerzen','Schmerzen in Armen, Beinen oder Gelenken (Knie, Hüften usw.)',
      'Menstruationsschmerzen oder andere Probleme mit der Menstruation','Kopfschmerzen','Schmerzen im Brustbereich',
      'Schwindel','Ohnmachtsanfälle','Herzklopfen oder Herzrasen','Kurzatmigkeit','Schmerzen oder Probleme beim Geschlechtsverkehr',
      'Verstopfung, nervöser Darm oder Durchfall','Übelkeit, Blähungen oder Verdauungsbeschwerden',
      'Müdigkeit oder Gefühl, keine Energie zu haben','Schwierigkeiten ein- oder durchzuschlafen oder vermehrter Schlaf'
    ]
  },{
    key:'obc', name:'OBC', title:'Gewohnheiten',
    intro:'Wie oft haben Sie im letzten Monat die folgenden Aktivitäten ausgeführt? Falls die Häufigkeit variiert, wählen Sie bitte die höhere Option aus.',
    night:['Nie','Unter 1 Nacht im Monat','1–3 Nächte im Monat','1–3 Nächte pro Woche','4–7 Nächte pro Woche'],
    answers:['Nie','Selten','Manchmal','Häufig','Immer'],
    headings:{1:'Während des Schlafs',3:'Während der Wachphase'},
    items:[
      'Pressen oder Knirschen mit den Zähnen während des Schlafs, basierend auf den verfügbaren Informationen',
      'Schlafen in einer Position, die Druck auf den Kiefer ausübt (z. B. auf dem Bauch oder der Seite)',
      'Im Wachzustand mit den Zähnen knirschen','Im Wachzustand mit den Zähnen pressen',
      'Pressen, Berühren oder Zusammenhalten der Zähne außer beim Essen (Kontakt zwischen Ober- und Unterkieferzähnen)',
      'Anspannen oder Verspannen der Muskulatur ohne Pressen oder Aufeinanderlegen der Zähne',
      'Den Kiefer halten oder nach vorn oder zur Seite schieben','Die Zunge kraftvoll gegen die Zähne pressen',
      'Die Zunge zwischen die Zahnreihen schieben','Auf Zunge, Wange oder Lippen beißen oder kauen, mit Zunge, Wange oder Lippen spielen',
      'Den Kiefer in einer starren oder angespannten Position halten, um ihn zu versteifen oder zu schützen',
      'Objekte wie Haare, Pfeife, Bleistift, Stifte, Finger oder Fingernägel zwischen den Zähnen halten oder darauf beißen',
      'Kaugummikauen','Spielen von Musikinstrumenten, bei denen der Mund oder Kiefer beansprucht wird (z. B. Holz-, Blechblas- und Streichinstrumente)',
      'Die Hand gegen den Kiefer lehnen, wie beim Abstützen des Kinns in der Hand','Einseitiges Kauen von Nahrung',
      'Zwischenmahlzeiten (Nahrungsmittel, die Kauen erfordern)','Anhaltendes Sprechen (z. B. Lehrtätigkeit, Verkauf, Kundenservice)',
      'Singen','Gähnen','Halten des Telefons zwischen Kopf und Schultern'
    ]
  },{
    key:'jfls', name:'JFLS-20', title:'Kieferfunktion',
    intro:'Wie stark waren Sie im letzten Monat eingeschränkt? Wählen Sie 10, wenn Sie etwas wegen Schmerzen oder Schwierigkeiten ganz vermieden haben. Bei anderen Gründen lassen Sie die Zeile frei.',
    items:[
      'Kauen zäher Nahrung','Kauen harten Brotes','Kauen von Hühnchen (z. B. nach Zubereitung im Backofen)',
      'Kauen von Kräckern oder Keksen','Kauen weicher Speisen (z. B. Nudeln, weiche Früchte, gekochtes Gemüse, Fisch)',
      'Essen weicher Nahrung, die nicht gekaut werden muss (z. B. Kartoffelpüree, Suppen, Pudding, pürierte Nahrung)',
      'Den Mund weit genug öffnen, um von einem Apfel abzubeißen','Den Mund weit genug öffnen, um in ein Sandwich zu beißen',
      'Den Mund weit genug öffnen, um zu sprechen','Den Mund weit genug öffnen, um aus einer Tasse zu trinken',
      'Schlucken','Gähnen','Sprechen','Singen','Ein fröhliches Gesicht machen','Ein ärgerliches Gesicht machen',
      'Stirnrunzeln','Küssen','Lächeln','Lachen'
    ]
  },{
    key:'pcs', name:'PCS', title:'Gedanken bei Schmerzen',
    intro:'Wie stark treffen diese Gedanken und Gefühle auf Sie zu, wenn Sie Schmerzen haben?',
    answers:['Trifft überhaupt nicht zu','Trifft eher nicht zu','Teils, teils','Trifft eher zu','Trifft immer zu'],
    items:[
      'Ich mache mir ständig Sorgen, ob die Schmerzen wohl jemals wieder aufhören werden.',
      'Ich denke, ich kann nicht mehr.','Der Zustand ist schrecklich und ich denke, dass es nie mehr besser wird.',
      'Der Zustand ist furchtbar und droht mich zu überwältigen.','Ich habe das Gefühl, ich halte es nicht mehr aus.',
      'Ich bekomme Angst, dass die Schmerzen noch stärker werden.','Ich denke ständig an andere Situationen, in denen ich Schmerzen hatte.',
      'Ich wünsche mir verzweifelt, dass die Schmerzen weggehen.','Ich kann nicht aufhören, an die Schmerzen zu denken.',
      'Ich denke ständig daran, wie sehr es schmerzt.','Ich denke ständig daran, wie sehr ich mir ein Ende der Schmerzen herbeiwünsche.',
      'Es gibt nichts, was ich tun kann, um die Schmerzen zu lindern.','Ich mache mir Sorgen, dass die Schmerzen auf etwas Schlimmes hindeuten.'
    ]
  },{
    key:'pss', name:'PSS-10', title:'Stress im Alltag',
    intro:'Wie oft haben Sie im letzten Monat so gedacht oder gefühlt?',
    answers:['Nie','Fast nie','Manchmal','Ziemlich oft','Sehr oft'], start:1,
    items:[
      'Wie oft waren Sie aufgewühlt, weil etwas unerwartet passiert ist?',
      'Wie oft hatten Sie das Gefühl, nicht in der Lage zu sein, die wichtigen Dinge in Ihrem Leben kontrollieren zu können?',
      'Wie oft haben Sie sich nervös und gestresst gefühlt?',
      'Wie oft waren Sie zuversichtlich, dass Sie fähig sind, Ihre persönlichen Probleme zu bewältigen?',
      'Wie oft hatten Sie das Gefühl, dass sich die Dinge zu Ihren Gunsten entwickeln?',
      'Wie oft hatten Sie den Eindruck, nicht all Ihren anstehenden Aufgaben gewachsen zu sein?',
      'Wie oft waren Sie in der Lage, ärgerliche Situationen in Ihrem Leben zu beeinflussen?',
      'Wie oft hatten Sie das Gefühl, alles im Griff zu haben?',
      'Wie oft haben Sie sich über Dinge geärgert, über die Sie keine Kontrolle hatten?',
      'Wie oft hatten Sie das Gefühl, dass sich so viele Schwierigkeiten angehäuft haben, dass Sie diese nicht überwinden konnten?'
    ]
  },{
    key:'ohip', name:'OHIP-G 14', title:'Mundgesundheit im Alltag',
    intro:'Bitte denken Sie an den vergangenen Monat und wählen Sie jeweils die passende Häufigkeit.',
    answers:['Sehr oft','Oft','Ab und zu','Kaum','Nie'], reverse:true,
    headings:{1:'Hatten Sie aufgrund von Problemen mit Ihren Zähnen, im Mundbereich oder mit Ihrem Zahnersatz …',
      5:'Ist es aufgrund dieser Probleme vorgekommen, …',13:'Hatten Sie im vergangenen Monat …'},
    items:[
      'Schwierigkeiten, bestimmte Worte auszusprechen?','das Gefühl, Ihr Geschmackssinn war beeinträchtigt?',
      'den Eindruck, dass Ihr Leben ganz allgemein weniger zufriedenstellend war?','Schwierigkeiten zu entspannen?',
      'dass Sie sich angespannt gefühlt haben?','dass Sie Ihre Mahlzeiten unterbrechen mussten?',
      'dass es Ihnen unangenehm war, bestimmte Nahrungsmittel zu essen?','dass Sie anderen Menschen gegenüber eher reizbar gewesen sind?',
      'dass es Ihnen schwergefallen ist, Ihren alltäglichen Beschäftigungen nachzugehen?',
      'dass Sie vollkommen unfähig waren, etwas zu tun?','dass Sie sich ein wenig verlegen gefühlt haben?',
      'dass Ihre Ernährung unbefriedigend gewesen ist?','Schmerzen im Mundbereich?',
      'ein Gefühl der Unsicherheit in Zusammenhang mit Ihren Zähnen, Ihrem Mund oder Ihrem Zahnersatz?'
    ]
  }
];
