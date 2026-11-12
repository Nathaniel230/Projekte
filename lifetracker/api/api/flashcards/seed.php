<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$stmt = $db->prepare("SELECT COUNT(*) FROM decks WHERE user_id = :uid");
$stmt->execute([':uid' => $userId]);
if ((int)$stmt->fetchColumn() > 0) {
    echo json_encode(["message" => "Decks existieren bereits"]);
    exit;
}

$decks = [
    [
        'name' => 'Hauptstädte Europas',
        'color' => 'linear-gradient(135deg, #3b82f6, #60a5fa)',
        'cards' => [
            ['Deutschland', 'Berlin'],
            ['Frankreich', 'Paris'],
            ['Spanien', 'Madrid'],
            ['Italien', 'Rom'],
            ['Portugal', 'Lissabon'],
            ['Österreich', 'Wien'],
            ['Schweiz', 'Bern'],
            ['Polen', 'Warschau'],
            ['Tschechien', 'Prag'],
            ['Niederlande', 'Amsterdam'],
            ['Belgien', 'Brüssel'],
            ['Schweden', 'Stockholm'],
            ['Norwegen', 'Oslo'],
            ['Dänemark', 'Kopenhagen'],
            ['Griechenland', 'Athen'],
        ]
    ],
    [
        'name' => 'Programmierung',
        'color' => 'linear-gradient(135deg, #6366f1, #818cf8)',
        'cards' => [
            ['Was ist eine Variable?', 'Ein benannter Speicherplatz für Daten'],
            ['Was bedeutet API?', 'Application Programming Interface'],
            ['Was ist ein Array?', 'Eine geordnete Sammlung von Elementen'],
            ['Was ist eine Schleife?', 'Code der wiederholt ausgeführt wird (for, while)'],
            ['Was ist ein Boolean?', 'Ein Datentyp mit nur zwei Werten: true oder false'],
            ['Was bedeutet HTTP?', 'HyperText Transfer Protocol'],
            ['Was ist eine Funktion?', 'Ein wiederverwendbarer Codeblock mit optionalen Parametern'],
            ['Was ist SQL?', 'Structured Query Language – Sprache für Datenbankabfragen'],
            ['Was ist Git?', 'Ein verteiltes Versionskontrollsystem'],
            ['Was ist CSS?', 'Cascading Style Sheets – Gestaltungssprache für Webseiten'],
            ['Was ist ein Interface?', 'Ein Vertrag der Methoden und Properties definiert'],
            ['Was ist Rekursion?', 'Eine Funktion die sich selbst aufruft'],
            ['Was bedeutet DOM?', 'Document Object Model – Baumstruktur einer Webseite'],
            ['Was ist TypeScript?', 'JavaScript mit statischer Typisierung'],
            ['Was ist ein Callback?', 'Eine Funktion die als Argument übergeben und später aufgerufen wird'],
        ]
    ],
    [
        'name' => 'Englisch Vokabeln',
        'color' => 'linear-gradient(135deg, #10b981, #34d399)',
        'cards' => [
            ['achieve', 'erreichen, erzielen'],
            ['determination', 'Entschlossenheit'],
            ['sustainable', 'nachhaltig'],
            ['comprehensive', 'umfassend'],
            ['inevitable', 'unvermeidlich'],
            ['significant', 'bedeutsam'],
            ['acknowledge', 'anerkennen'],
            ['persuade', 'überzeugen'],
            ['sufficient', 'ausreichend'],
            ['enormous', 'riesig, gewaltig'],
            ['genuine', 'echt, aufrichtig'],
            ['reluctant', 'widerwillig, zögerlich'],
            ['approximately', 'ungefähr, circa'],
            ['consequence', 'Konsequenz, Folge'],
            ['thoroughly', 'gründlich, sorgfältig'],
        ]
    ],
    [
        'name' => 'Französisch Vokabeln',
        'color' => 'linear-gradient(135deg, #ef4444, #f87171)',
        'cards' => [
            ['bonjour', 'Guten Tag'],
            ['merci beaucoup', 'Vielen Dank'],
            ["s'il vous plaît", 'Bitte (höflich)'],
            ['comment allez-vous?', 'Wie geht es Ihnen?'],
            ['au revoir', 'Auf Wiedersehen'],
            ["je m'appelle...", 'Ich heiße...'],
            ['excusez-moi', 'Entschuldigen Sie'],
            ['combien ça coûte?', 'Wie viel kostet das?'],
            ["aujourd'hui", 'heute'],
            ['demain', 'morgen'],
            ['toujours', 'immer'],
            ['peut-être', 'vielleicht'],
            ['comprendre', 'verstehen'],
            ['la bibliothèque', 'die Bibliothek'],
            ['le développement', 'die Entwicklung'],
        ]
    ],
];

foreach ($decks as $deck) {
    $stmt = $db->prepare("INSERT INTO decks (user_id, name, color) VALUES (:uid, :name, :color)");
    $stmt->execute([':uid' => $userId, ':name' => $deck['name'], ':color' => $deck['color']]);
    $deckId = $db->lastInsertId();

    $stmt = $db->prepare("INSERT INTO flashcards (deck_id, front, back) VALUES (:did, :front, :back)");
    foreach ($deck['cards'] as $card) {
        $stmt->execute([':did' => $deckId, ':front' => $card[0], ':back' => $card[1]]);
    }
}

echo json_encode(["message" => "Beispiel-Decks erstellt", "count" => count($decks)]);
