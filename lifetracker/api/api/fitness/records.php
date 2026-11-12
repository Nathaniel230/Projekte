<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $db->prepare("SELECT * FROM personal_records WHERE user_id = :uid ORDER BY exercise_name");
    $stmt->execute([':uid' => $userId]);
    $records = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($records as &$r) {
        $r['id'] = (int)$r['id'];
        $r['weight_kg'] = (float)$r['weight_kg'];
    }
    echo json_encode($records);

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['exercise_name']) || !isset($data['weight_kg'])) {
        http_response_code(400);
        echo json_encode(["error" => "Name und Gewicht erforderlich"]);
        exit;
    }
    $stmt = $db->prepare("INSERT INTO personal_records (user_id, exercise_name, weight_kg, record_date) VALUES (:uid, :name, :weight, :date)");
    $stmt->execute([
        ':uid' => $userId,
        ':name' => $data['exercise_name'],
        ':weight' => $data['weight_kg'],
        ':date' => $data['record_date'] ?? date('Y-m-d'),
    ]);
    http_response_code(201);
    echo json_encode(["id" => (int)$db->lastInsertId(), "message" => "Rekord gespeichert"]);

} elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['id'])) {
        http_response_code(400);
        echo json_encode(["error" => "ID fehlt"]);
        exit;
    }
    $stmt = $db->prepare("UPDATE personal_records SET exercise_name = :name, weight_kg = :weight, record_date = :date WHERE id = :id AND user_id = :uid");
    $stmt->execute([
        ':id' => $data['id'],
        ':uid' => $userId,
        ':name' => $data['exercise_name'],
        ':weight' => $data['weight_kg'],
        ':date' => $data['record_date'] ?? date('Y-m-d'),
    ]);
    echo json_encode(["message" => "Aktualisiert"]);

} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        http_response_code(400);
        echo json_encode(["error" => "ID fehlt"]);
        exit;
    }
    $stmt = $db->prepare("DELETE FROM personal_records WHERE id = :id AND user_id = :uid");
    $stmt->execute([':id' => $id, ':uid' => $userId]);
    echo json_encode(["message" => "Gelöscht"]);
}
