// Gemeinsame Fragen für das Brett-Duell und das Tablet-Duell
const ZN=[['Polare Zone','#5fd3f3','polar'],['Gemäßigte Zone','#a3d94a','sommer'],['Subtropen','#ffb347','sahara'],['Tropen','#19d38f','tropen']];
// Leichte Fragen: [Hinweis, Zone, Erklärung]
const EASY=[
 ['Hier leben Eisbären.',0,'Eisbären leben in der Arktis. Das ist das Gebiet am Nordpol.'],
 ['Im Winter bleibt es hier viele Wochen lang dunkel.',0,'Das nennt man Polarnacht. Die Sonne geht dann nicht auf.'],
 ['Hier wachsen Moose und Flechten, aber keine Bäume.',0,'Für Bäume ist es in der polaren Zone zu kalt.'],
 ['Forscher wohnen hier in Stationen auf dem Eis.',0,'Zum Beispiel in der Antarktis.'],
 ['Hier siehst du Pinguine auf dem Eis.',0,'Diese Pinguine leben in der Antarktis, am Südpol.'],
 ['Hier liegt Sachsen.',1,'Ganz Deutschland liegt in der gemäßigten Zone.'],
 ['Hier gibt es Frühling, Sommer, Herbst und Winter. Alle vier sind gut zu erkennen.',1,'Die vier Jahreszeiten sind typisch für die gemäßigte Zone.'],
 ['Im Herbst werden hier die Blätter bunt und fallen ab.',1,'Laubwälder sind typisch für die gemäßigte Zone.'],
 ['Im Wald leben Rehe, Füchse und Igel.',1,'Diese Tiere kennst du aus unseren Wäldern.'],
 ['Es ist meist nicht sehr heiß und nicht sehr kalt. Regen gibt es das ganze Jahr.',1,'„Gemäßigt“ heißt: nicht extrem.'],
 ['Hier liegt die Sahara.',2,'Die Sahara ist die größte heiße Wüste der Erde. Sie liegt im Norden von Afrika.'],
 ['Es regnet fast nie. Am Tag ist es sehr heiß.',2,'So ist es in der Wüste Sahara.'],
 ['Dromedare tragen hier Lasten durch die Wüste.',2,'Ein Dromedar ist ein Kamel mit einem Höcker. Es kommt lange ohne Wasser aus.'],
 ['In Oasen wachsen hier Dattelpalmen.',2,'Eine Oase ist ein Ort in der Wüste, an dem es Wasser gibt.'],
 ['Hier siehst du hohe Sanddünen, Felsen und kaum Pflanzen.',2,'So sieht es in der Sahara aus. Sie besteht aus Sand, Steinen und Felsen.'],
 ['Hier wächst der Regenwald. Manche Bäume sind 60 Meter hoch.',3,'Der tropische Regenwald braucht Wärme und viel Regen.'],
 ['Hier wächst Kakao für unsere Schokolade.',3,'Kakao braucht das ganze Jahr Wärme und viel Regen.'],
 ['Durch diese Zone geht der Äquator.',3,'Die Tropen liegen auf beiden Seiten vom Äquator.'],
 ['Es ist im Januar genauso heiß wie im Juli.',3,'In den Tropen gibt es keinen kalten Winter.'],
 ['Fast jeden Tag regnet es stark, oft mit Gewitter.',3,'So ist es im tropischen Regenwald.']
];
// Schwere Fragen: z = Zone ist die Antwort, d = Januar/Juli/Regen, o = eigene Antworten (die erste ist richtig), b = Bild
const WS='Diese Werte passen zu einer Wetterstation. In welcher Zone steht sie?';
const HARD=[
 {q:WS,d:['−25 °C','+3 °C','wenig Schnee'],z:0,w:'Sogar im Juli sind es nur 3 °C. Das passt nur zur polaren Zone.'},
 {q:WS,d:['+1 °C','+19 °C','das ganze Jahr'],z:1,w:'Kühler Winter, warmer Sommer, immer wieder Regen: gemäßigte Zone.'},
 {q:WS,d:['+13 °C','+37 °C','fast nie'],z:2,w:'Sehr heißer Sommer und fast kein Regen: Das ist die Sahara in den Subtropen.'},
 {q:WS,d:['+26 °C','+27 °C','fast jeden Tag'],z:3,w:'Es ist immer gleich heiß und regnet sehr viel: Tropen.'},
 {q:'Im Koffer sind: leichte Kleidung, ein Regenschutz und ein Mückennetz für den Regenwald. Wohin geht die Reise?',z:3,w:'Im tropischen Regenwald ist es heiß und nass. Dort gibt es viele Mücken.'},
 {q:'Im Koffer sind: viel Wasser, Sonnenschutz, ein Tuch gegen den Sand und eine Jacke für die kalte Nacht. Wohin geht die Reise?',z:2,w:'In der Sahara ist es am Tag heiß. In der Nacht kann es kalt werden.'},
 {q:'Du reist von Sachsen nach Süden bis zum Äquator. Welche Zone kommt nach der gemäßigten Zone?',z:2,w:'Die Reihenfolge ist: gemäßigte Zone, Subtropen, Tropen.'},
 {q:'Warum ist es am Äquator so heiß?',o:['Die Sonne steht mittags sehr hoch.','Der Äquator ist viel näher an der Sonne.','Dort gibt es viele Vulkane.'],b:3,w:'Die Sonnenstrahlen treffen dort steil auf die Erde. So wärmen sie stärker.'},
 {q:'Warum trifft ein Eisbär in der Natur nie einen Pinguin?',o:['Eisbären leben im Norden, Pinguine im Süden.','Pinguine schlafen den ganzen Winter.','Eisbären haben Angst vor Pinguinen.'],b:0,w:'Eisbären leben in der Arktis. In der Antarktis gibt es keine Eisbären.'},
 {q:'Was ist ein Polartag?',o:['Die Sonne geht nicht unter.','Die Sonne geht nicht auf.','Es schneit 24 Stunden.'],b:0,w:'Im Sommer ist es am Pol auch in der Nacht hell.'},
 {q:'Warum wachsen in der polaren Zone keine Bäume?',o:['Es ist zu kalt und der Sommer ist zu kurz.','Tiere fressen alle Bäume.','Es regnet dort zu viel.'],b:0,w:'Bäume brauchen genug Wärme und Zeit zum Wachsen.'},
 {q:'Was passiert, wenn der Regenwald abgeholzt wird?',o:['Viele Tiere verlieren ihren Lebensraum.','Es wachsen sofort neue große Bäume.','Es wird dort so kalt wie am Pol.'],b:3,w:'Im Regenwald leben sehr viele Tierarten und Pflanzenarten.'},
 {q:'Was ist die richtige Reihenfolge vom Pol zum Äquator?',o:['Polar – Gemäßigt – Subtropen – Tropen','Polar – Subtropen – Gemäßigt – Tropen','Gemäßigt – Polar – Tropen – Subtropen'],b:1,w:'Vom Pol zum Äquator wird es immer wärmer.'},
 {q:'Was ist eine Oase?',o:['Ein Ort in der Wüste mit Wasser','Ein starker Sandsturm','Ein Zelt aus Stoff'],b:2,w:'In der Oase gibt es Wasser. Deshalb können dort Pflanzen wachsen und Menschen leben.'},
 {q:'Warum wird es in der Sahara in der Nacht oft kalt?',o:['Es gibt kaum Wolken. Die Wärme geht schnell weg.','In der Nacht fällt dort viel Schnee.','Der Wind kommt direkt vom Südpol.'],b:2,w:'Wolken halten Wärme fest wie eine Decke. In der Sahara fehlt diese Decke.'},
 {q:'Warum tragen viele Menschen in der Sahara lange, weite Kleidung?',o:['Sie schützt vor Sonne und Sand.','Sie hält den Regen ab.','Es ist dort den ganzen Tag kalt.'],b:2,w:'Der Stoff macht Schatten auf der Haut. Luft kann unter die Kleidung.'},
 {q:'In Deutschland ist es Juli und Sommer. Was ist dann in Australien?',o:['Winter','Auch Sommer','Frühling'],b:1,w:'Australien liegt auf der Südhalbkugel. Dort sind die Jahreszeiten umgekehrt.'}
];
