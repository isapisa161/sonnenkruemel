// Gemalte Karten: Bild liegt in karten/n<Position>.jpg. Neue immer HINTEN anfügen.
const KARTEN = [
"good things are growing quietly",
"soft days count too",
"you are doing better than you think",
"let it be easy today",
"little by little",
"today i choose slow",
"bloom at your own pace",
"be gentle with yourself",
"there is still time for everything you love",
"rest is part of the work",
"small joys are still joys",
"one thing at a time",
"you are allowed to take up space",
"breathe in. breathe out. begin again.",
"keep your heart soft",
"celebrate the tiny things",
"even the moon takes nights off",
"oh look, it’s you, sunshine",
"take the long way home",
"first, put the kettle on",
"curiosity looks good on you",
"even atoms need their space"
];
// Fragen für besondere Tage (Monat-Tag)
const FESTTAGE = {
"01-01":"Ein neues Jahr! Wie soll es sich anfühlen, wenn du an seinem Ende zurückschaust?",
"02-14":"Wen hast du lieb, und weiß dieser Mensch das?",
"03-20":"Frühlingsanfang! Was darf in dir gerade aufblühen?",
"06-21":"Der längste Tag des Jahres: Wofür hättest du gern immer so viel Licht?",
"12-24":"Welcher kleine Moment hat sich heute nach Zuhause angefühlt?",
"12-31":"Welche drei Momente aus diesem Jahr möchtest du für immer behalten?"
};
const FRAGEN = [
"Wofür warst du heute dankbar?","Was hat dich heute zum Lachen gebracht?","Welcher Geruch hat dich heute glücklich gemacht?","Wann warst du heute ganz im Moment?","Was hast du heute gut gemacht, ohne dass es jemand gesehen hat?","Welches Lied passt zu deinem heutigen Tag?",
"Wer hat deinen Tag ein bisschen schöner gemacht?","Was würdest du deinem Ich von heute Morgen sagen?","Welche Farbe hatte dein Tag?","Was hat dich heute überrascht?","Worauf freust du dich gerade?","Was darfst du heute Abend loslassen?",
"Was war heute das Leckerste?","Wann hast du dich zuletzt so richtig geborgen gefühlt?","Welche Kleinigkeit ist dir heute aufgefallen, die sonst alle übersehen?","Was hat dein Körper heute alles für dich getan?","Welches Kompliment würdest du dir heute selbst machen?","Wenn dein Tag ein Tier wäre, welches?",
"Was hast du heute gelernt?","Wovon möchtest du morgen ein bisschen mehr?","Welcher Mensch fehlt dir gerade, und was würdest du ihm erzählen?","Was hat dir heute Energie gegeben?","Was hat dir heute Energie genommen?","Wie klang dein Tag, wenn du ganz genau hinhörst?",
"Wozu hast du heute Nein gesagt, oder hättest es gern?","Was hat sich heute leicht angefühlt?","Welche Erinnerung wärmt dich immer wieder?","Was würdest du heute gern noch einmal erleben?","Wobei hast du heute die Zeit vergessen?","Was brauchst du gerade am meisten?",
"Welche freundliche Geste hast du heute gesehen oder selbst gemacht?","Wie sieht dein perfekter langsamer Morgen aus?","Was hättest du als Kind an deinem heutigen Tag toll gefunden?","Worüber machst du dir Sorgen, und wie groß ist es wirklich?","Was macht dein Zuhause gemütlich?","Welcher Satz von heute ist bei dir hängen geblieben?",
"Was hat dir der Himmel heute gezeigt?","Worauf bist du in dieser Woche stolz?","Was möchtest du dir selbst verzeihen?","Welches Essen schmeckt für dich nach Kindheit?","Wer bringt deine beste Seite zum Vorschein?","Wenn du morgen einen Tag geschenkt bekämst, was würdest du tun?",
"Was war heute schwer, und was hat dir dabei geholfen?","Welche Gewohnheit tut dir richtig gut?","Worüber hast du dich heute heimlich gefreut?","Welchen Ort möchtest du bald wieder besuchen?","Was fühlt sich gerade nach Neuanfang an?","Wie hast du dich heute um dich gekümmert?",
"Was ist die lustigste Sache, die dir je passiert ist?","Welche drei Dinge siehst du gerade, die du magst?","Was würdest du tun, wenn du keine Angst hättest?","Welche Jahreszeit bist du heute?","Wem möchtest du Danke sagen, und wofür?","Was hast du heute zum ersten Mal bemerkt?",
"Welche Berührung hat dir heute gutgetan?","Was macht dich auf ganz eigene Art besonders?","Welchen Traum trägst du schon lange mit dir herum?","Was hat dich heute beruhigt?","Welches Buch oder welcher Film fühlt sich an wie eine Decke?","Was kannst du heute einfach so sein lassen, wie es ist?",
"Wenn dein Herz heute einen Wetterbericht hätte, wie klänge er?","Was hast du in letzter Zeit geschafft, das früher unmöglich schien?","Wann hast du dich heute mutig gefühlt?","Was vermisst du, und was sagt dir das?","Welche kleine Freude kostet nichts?","Mit wem hast du zuletzt so richtig gelacht?",
"Was möchtest du an heute nicht vergessen?","Wobei darfst du dir helfen lassen?","Welche Superkraft hattest du heute?","Was bedeutet Ruhe für dich?","Welche Entscheidung hat dir gutgetan?","Was würde deine beste Freundin oder dein bester Freund heute über dich sagen?",
"Was hast du heute mit den Händen gemacht?","Welche Stimme hörst du besonders gern?","Was darf in deinem Leben mehr Platz bekommen?","Was darf in deinem Leben weniger Platz bekommen?","Welcher Sonnenstrahl war heute dabei, auch wenn es geregnet hat?","Welche Tradition liebst du?",
"Was würdest du in eine Schatzkiste für schwere Tage legen?","Wie möchtest du dich morgen Abend fühlen?","Worüber könntest du stundenlang erzählen?","Was hast du heute verschenkt: Zeit, ein Lächeln, ein Ohr?","Welches Kleidungsstück fühlt sich an wie eine Umarmung?","Was war heute genau richtig, so wie es war?",
"Wovor hast du dich gedrückt, und was steckt dahinter?","Welche Blume wärst du heute?","Wann hast du zuletzt etwas nur aus Spaß gemacht?","Was magst du an deinem Alltag?","Welcher Duft bringt dich sofort an einen anderen Ort?","Was hat dich diese Woche wachsen lassen?",
"Welche Frage würdest du gern mal gefragt werden?","Und wie lautet deine Antwort auf etwas, das dich schon lange beschäftigt?","Was hat dich heute zum Staunen gebracht?","Wenn du heute einen Titel geben könntest, wie hieße das Kapitel?","Wer hat dir etwas beigebracht, das du nie vergisst?","Was tut dir gut, das du viel zu selten machst?",
"Worin bist du geduldiger geworden?","Was wünschst du einem Menschen, den du magst?","Was hat heute länger gedauert als gedacht, und war das schlimm?","Welche Musik würdest du heute gern tanzen?","Was ist dein liebstes Geräusch?","Was würdest du heute in ein Marmeladenglas füllen und aufheben?",
"Wo in deinem Körper spürst du heute Ruhe?","Wo in deinem Körper spürst du heute Anspannung?","Welche kleine Verrücktheit gönnst du dir bald?","Wofür schätzen dich andere?","Welcher Moment heute war ganz still?","Was glaubst du heute, das du vor einem Jahr noch nicht geglaubt hast?",
"Welche Aussicht hat dir heute gefallen?","Was macht einen Tag für dich zu einem guten Tag?","Welche Nachricht hat dich gefreut?","Was möchtest du öfter laut aussprechen?","Welches Abenteuer im Miniformat könntest du diese Woche erleben?","Was schenkt dir Hoffnung?",
"Worüber hast du deine Meinung geändert?","Was war heute herrlich unperfekt?","Welcher Teil des Tages gehört nur dir?","Wenn du dir selbst eine Postkarte schicken würdest, was stünde drauf?","Was hat dir heute gezeigt, dass du nicht allein bist?","Welchen Gedanken nimmst du mit in den Schlaf?"
];
// Mini-Abenteuer: [Minuten, Aufgabe]
const ABENTEUER = [
[1,"Lass die Schultern fallen. Jetzt den Kiefer locker. Und noch einmal ausatmen."],
[1,"Schau aus dem Fenster und such dir den Punkt, der am weitesten weg ist."],
[1,"Trink ein paar Schlucke Wasser, ganz langsam, ohne nebenbei etwas zu tun."],
[1,"Finde drei Dinge in deiner Nähe, die orange oder rosa sind."],
[1,"Leg eine Hand auf dein Herz und spür zehn Schläge lang hin."],
[1,"Streck dich wie eine Katze, die gerade aufgewacht ist."],
[1,"Schließ die Augen und zähl fünf verschiedene Geräusche."],
[1,"Halte die Hände unter warmes Wasser und spür nur die Wärme."],
[1,"Sag dir einen Satz, den du sonst nur einer guten Freundin sagen würdest."],
[1,"Schließ einen Tab, den du heute wirklich nicht mehr brauchst."],
[1,"Stell beide Füße auf den Boden und lass die Schwerkraft kurz die Arbeit machen."],
[1,"Beobachte einen Schatten. Mehr nicht."],
[3,"Trink deinen Tee oder Kaffee, während das Handy in einem anderen Raum liegt."],
[3,"Hör ein Lied, das du liebst, und mach dabei nichts anderes."],
[3,"Tanz zu einem halben Lied. Niemand schaut zu."],
[3,"Creme deine Hände ein, als wären sie sehr berühmt."],
[3,"Schick jemandem eine Nachricht, in der nur etwas Nettes steht."],
[3,"Kritzel ein Tier, das es nicht gibt, und gib ihm einen Namen."],
[3,"Iss etwas Kleines so langsam, dass du jeden Bissen beschreiben könntest."],
[3,"Öffne das Fenster und atme die Luft von heute ein. Wonach riecht sie?"],
[3,"Such auf deinem Handy ein Foto, das dich zum Lächeln bringt."],
[3,"Räum genau eine kleine Ecke auf. Nur die eine, versprochen."],
[3,"Schreib alles auf einen Zettel, was im Kopf kreist. Dann dreh ihn um."],
[3,"Kreise langsam Schultern, Handgelenke und Fußgelenke."],
[3,"Schau den Wolken zu und finde eine, die wie ein Tier aussieht."],
[5,"Leg dich auf den Boden und tu ausnahmsweise gar nichts."],
[5,"Geh einmal um den Block und nimm absichtlich die langsame Spur."],
[5,"Lies ein paar Seiten in einem Buch, das nichts mit Arbeit zu tun hat."],
[5,"Mach dir etwas Warmes zu trinken und schau dem Dampf beim Tanzen zu."],
[5,"Kuschel dich in eine Decke. Fünf Minuten zählen als richtige Pause."],
[5,"Mach Pause ohne Bildschirm. Die Gleichungen laufen nicht weg."],
[5,"Such draußen etwas Kleines, das du sonst übersehen hättest."],
[5,"Ruf jemanden an, nur um kurz Hallo zu sagen."],
[5,"Male mit Farben, die du magst, ohne dass etwas dabei herauskommen muss."],
[5,"Leg für morgen etwas bereit, worüber du dich freuen wirst."],
[5,"Setz dich ans Fenster oder nach draußen und schau, wie sich das Licht verändert."]
];
// Satzanfänge für müde Tage
const SAETZE=["Heute war …","Am schönsten war …","Mir hat gutgetan, dass …","Ich bin froh, dass …","Morgen darf …","Gerade fühle ich …","Heute reicht mir, dass …","Ein bisschen stolz bin ich auf …","Gelächelt habe ich, als …","Ich lasse los, dass …"];
// Notfallkoffer: liebe Sätze, falls noch kein eigener hinterlegt ist
const LIEB=["Das ist gerade viel. Und du musst nicht alles auf einmal schaffen.","Du darfst jetzt kurz nur atmen. Der Rest wartet.","Du hast schon viele schwere Tage geschafft. Dieser darf auch vorbeigehen.","Sei jetzt so sanft zu dir, wie du es zu einer Freundin wärst.","Ein kleiner nächster Schritt reicht. Mehr verlangt gerade niemand."];
const ANKER="Schau dich um und finde fünf Dinge, die du sehen kannst. Dann vier, die du berühren kannst. Dann drei, die du hörst.";
