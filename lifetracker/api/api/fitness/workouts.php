<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $db->prepare("SELECT * FROM workouts WHERE user_id = :uid ORDER BY workout_date DESC, created_at DESC");
    $stmt->execute([':uid' => $userId]);
    $workouts = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($workouts as &$w) {
        $w['id'] = (int)$w['id'];
        $w['duration_minutes'] = (int)$w['duration_minutes'];

        $es = $db->prepare("SELECT * FROM workout_exercises WHERE workout_id = :wid");
        $es->execute([':wid' => $w['id']]);
        $exercises = $es->fetchAll(PDO::FETCH_ASSOC);
        foreach ($exercises as &$e) {
            $e['id'] = (int)$e['id'];
            $e['sets_count'] = (int)$e['sets_count'];
            $e['reps'] = (int)$e['reps'];
            $e['weight_kg'] = (float)$e['weight_kg'];
        }
        $w['exercises'] = $exercises;
    }

    echo json_encode($workouts);

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['name']) || empty($data['workout_date'])) {
        http_response_code(400);
        echo json_encode(["error" => "Name und Datum erforderlich"]);
        exit;
    }

    $stmt = $db->prepare("INSERT INTO workouts (user_id, name, duration_minutes, workout_date, notes) VALUES (:uid, :name, :dur, :date, :notes)");
    $stmt->execute([
        ':uid' => $userId,
        ':name' => $data['name'],
        ':dur' => $data['duration_minutes'] ?? 0,
        ':date' => $data['workout_date'],
        ':notes' => $data['notes'] ?? '',
    ]);
    $workoutId = $db->lastInsertId();

    $exercises = $data['exercises'] ?? [];
    $es = $db->prepare("INSERT INTO workout_exercises (workout_id, exercise_name, sets_count, reps, weight_kg) VALUES (:wid, :name, :sets, :reps, :weight)");
    foreach ($exercises as $ex) {
        $es->execute([
            ':wid' => $workoutId,
            ':name' => $ex['exercise_name'],
            ':sets' => $ex['sets_count'] ?? 0,
            ':reps' => $ex['reps'] ?? 0,
            ':weight' => $ex['weight_kg'] ?? 0,
        ]);
    }

    http_response_code(201);
    echo json_encode(["id" => (int)$workoutId, "message" => "Workout gespeichert"]);

} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        echo json_encode(["error" => "ID fehlt"]);
        exit;
    }
    $stmt = $db->prepare("DELETE FROM workouts WHERE id = :id AND user_id = :uid");
    $stmt->execute([':id' => $id, ':uid' => $userId]);
    echo json_encode(["message" => "Gelöscht"]);
}
