<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$uid = $userId;

$stmt = $db->prepare("SELECT id, username, email, level, created_at FROM users WHERE id = :id");
$stmt->execute([':id' => $uid]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    http_response_code(404);
    echo json_encode(["error" => "Benutzer nicht gefunden"]);
    exit;
}

// Calculate XP from all modules
$xp = 0;

// Countries: 5 XP each (unique countries from travel_markers)
$s = $db->prepare("SELECT COUNT(DISTINCT country) FROM travel_markers WHERE user_id = :uid");
$s->execute([':uid' => $uid]);
$xp += (int)$s->fetchColumn() * 5;

// Cities: 1 XP each (travel markers)
$s = $db->prepare("SELECT COUNT(*) FROM travel_markers WHERE user_id = :uid");
$s->execute([':uid' => $uid]);
$xp += (int)$s->fetchColumn();

// Workouts: 1 XP per unique day with a workout
$s = $db->prepare("SELECT COUNT(DISTINCT workout_date) FROM workouts WHERE user_id = :uid");
$s->execute([':uid' => $uid]);
$xp += (int)$s->fetchColumn();

// Flashcards: 1 XP per study session (cards with times_reviewed > 0)
$s = $db->prepare("SELECT COUNT(*) FROM flashcards f JOIN decks d ON f.deck_id = d.id WHERE d.user_id = :uid AND f.times_reviewed > 0");
$s->execute([':uid' => $uid]);
$xp += (int)$s->fetchColumn();

// Skills: 1 XP per completed skill
$s = $db->prepare("SELECT COUNT(*) FROM user_skills WHERE user_id = :uid");
$s->execute([':uid' => $uid]);
$xp += (int)$s->fetchColumn();

// Journal: 1 XP per entry
$s = $db->prepare("SELECT COUNT(*) FROM journal_entries WHERE user_id = :uid");
$s->execute([':uid' => $uid]);
$xp += (int)$s->fetchColumn();

// Level = total XP (1 XP = 1 Level as requested)
$level = $xp;

// Update level in DB
$db->prepare("UPDATE users SET level = :level WHERE id = :uid")->execute([':level' => $level, ':uid' => $uid]);

echo json_encode(["user" => [
    "id" => (int)$user['id'],
    "username" => $user['username'],
    "email" => $user['email'],
    "level" => $level,
    "xp" => $xp,
    "created_at" => $user['created_at'],
]]);
