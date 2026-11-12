<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';

$db = (new Database())->getConnection();

$check = $db->query("SELECT COUNT(*) FROM skill_categories")->fetchColumn();
if ((int)$check > 0) {
    echo json_encode(["message" => "Skills existieren bereits"]);
    exit;
}

$categories = [
    ['Sprachen', '🌍', 'linear-gradient(135deg, #3b82f6, #60a5fa)', [
        'Englisch','Französisch','Spanisch','Italienisch','Portugiesisch','Niederländisch','Schwedisch','Norwegisch','Dänisch','Finnisch',
        'Polnisch','Tschechisch','Russisch','Ukrainisch','Griechisch','Türkisch','Arabisch','Hebräisch','Persisch','Hindi',
        'Urdu','Bengali','Chinesisch (Mandarin)','Kantonesisch','Japanisch','Koreanisch','Vietnamesisch','Thai','Indonesisch','Malaiisch',
        'Tagalog','Swahili','Afrikaans','Ungarisch','Rumänisch','Bulgarisch','Serbisch','Kroatisch','Slowenisch','Slowakisch',
        'Litauisch','Lettisch','Estnisch','Isländisch','Irisch','Walisisch','Katalanisch','Georgisch','Lateinisch','Gebärdensprache',
    ]],
    ['Programmierung', '💻', 'linear-gradient(135deg, #6366f1, #818cf8)', [
        'HTML','CSS','JavaScript','TypeScript','Python','Java','C','C++','C#','Go',
        'Rust','Swift','Kotlin','PHP','Ruby','R','MATLAB','SQL','MongoDB','Git',
        'Docker','Linux','React','Angular','Vue','Svelte','Node.js','Express','Django','Flask',
        'Spring Boot','.NET','REST APIs','GraphQL','WebSockets','AWS','Azure','Firebase','Kubernetes','CI/CD',
        'Unit Testing','Algorithmen','Datenstrukturen','Machine Learning','Regex','Bash/Shell','Cybersecurity','Blockchain','Figma','Assembly',
    ]],
    ['Sport & Fitness', '🏃', 'linear-gradient(135deg, #10b981, #34d399)', [
        'Schwimmen','Laufen','Radfahren','Fußball','Basketball','Volleyball','Tennis','Badminton','Tischtennis','Handball',
        'Boxen','Kickboxen','MMA','Judo','Karate','Taekwondo','Ringen','Klettern','Bouldern','Skifahren',
        'Snowboarden','Surfen','Skateboarden','Inlineskaten','Eislaufen','Yoga','Pilates','Turnen','Parkour','Backflip',
        'Handstand','Muscle-Up','Spagat','Seilspringen','Bogenschießen','Fechten','Golf','Rudern','Segeln','Tauchen',
        'Reiten','Tanzen','Breakdance','Akrobatik','Slackline','Trampolin','CrossFit','Gewichtheben','Marathon','Triathlon',
    ]],
    ['Musik', '🎵', 'linear-gradient(135deg, #8b5cf6, #c084fc)', [
        'Klavier','Gitarre','E-Gitarre','Bass','Schlagzeug','Violine','Cello','Kontrabass','Flöte','Klarinette',
        'Saxophon','Trompete','Posaune','Oboe','Harfe','Ukulele','Banjo','Mandoline','Akkordeon','Mundharmonika',
        'Didgeridoo','Synthesizer','DJ/Mixing','Beatboxing','Gesang','Songwriting','Musiktheorie','Notenlesen','Gehörbildung','Improvisation',
        'Komposition','Musikproduktion','Ableton','FL Studio','Logic Pro','Tontechnik','Dirigieren','Rap/Flow','Beatmaking','Sampling',
        'Mastering','Mixing','Looping','Fingerpicking','Cajon','Kalimba','Theremin','Whistling','A-cappella','Chorgesang',
    ]],
    ['Kochen & Backen', '🍳', 'linear-gradient(135deg, #f59e0b, #fbbf24)', [
        'Pasta selber machen','Sushi rollen','Brot backen','Pizza backen','Steak braten','Fisch filetieren','Messer schärfen','Soßen kochen','Curry kochen','Wok-Gerichte',
        'Dumplings','Ramen','Thai Curry','Paella','Risotto','Quiche','Crêpes','Kuchen backen','Torten dekorieren','Pralinen machen',
        'Marmelade kochen','Fermentieren','Sauerteig','Croissants','Macarons','Grillen','Räuchern','Sous-Vide','Meal Prep','Cocktails mixen',
        'Kaffee rösten','Latte Art','Gewürze mischen','Hummus','Guacamole','Dim Sum','Tapas','Fondue','Käse machen','Eis machen',
        'Schokolade temperieren','Naan backen','Kimchi','Kombucha','Pesto','Ravioli','Tiramisu','Chutneys','Smoothies','Einlegen',
    ]],
    ['Kreativ', '🎨', 'linear-gradient(135deg, #ef4444, #f87171)', [
        'Zeichnen','Malen (Acryl)','Aquarell','Ölmalerei','Kalligraphie','Lettering','Fotografieren','Bildbearbeitung','Videoschnitt','Animation',
        '3D-Modellierung','Illustration','Comic zeichnen','Origami','Töpfern','Nähen','Stricken','Häkeln','Sticken','Schmuck machen',
        'Holzarbeiten','Lederarbeiten','Kerzen gießen','Siebdruck','Linolschnitt','Graffiti/Street Art','Tattoo-Design','UX/UI Design','Webdesign','Logo-Design',
        'Typografie','Podcasting','Streaming','Blogging','Kreatives Schreiben','Poetry','Drehbuchschreiben','Buchbinden','Makramee','Mosaik',
        'Glasmalerei','Bildhauerei','Scrapbooking','Modellbau','Cosplay','Floristik','Interior Design','Upcycling','Handlettering','Drucken',
    ]],
];

foreach ($categories as $cat) {
    $stmt = $db->prepare("INSERT INTO skill_categories (name, icon, color) VALUES (:name, :icon, :color)");
    $stmt->execute([':name' => $cat[0], ':icon' => $cat[1], ':color' => $cat[2]]);
    $catId = $db->lastInsertId();

    $ins = $db->prepare("INSERT INTO skills (category_id, name) VALUES (:cid, :name)");
    foreach ($cat[3] as $skill) {
        $ins->execute([':cid' => $catId, ':name' => $skill]);
    }
}

echo json_encode(["message" => "Skills erstellt", "categories" => count($categories)]);
