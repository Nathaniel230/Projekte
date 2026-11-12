<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $db->prepare("SELECT * FROM savings_goals WHERE user_id = :uid ORDER BY created_at DESC");
    $stmt->execute([':uid' => $userId]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as &$r) {
        $r['id'] = (int)$r['id'];
        $r['target_amount'] = (float)$r['target_amount'];
        $r['current_amount'] = (float)$r['current_amount'];
    }
    echo json_encode($rows);

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['name']) || empty($data['target_amount'])) {
        http_response_code(400); echo json_encode(["error" => "Name und Ziel fehlen"]); exit;
    }
    $stmt = $db->prepare("INSERT INTO savings_goals (user_id, name, target_amount, icon) VALUES (:uid, :name, :target, :icon)");
    $stmt->execute([':uid' => $userId, ':name' => $data['name'], ':target' => $data['target_amount'], ':icon' => $data['icon'] ?? '💰']);
    http_response_code(201);
    echo json_encode(["id" => (int)$db->lastInsertId()]);

} elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['id'])) { http_response_code(400); echo json_encode(["error" => "ID fehlt"]); exit; }
    $stmt = $db->prepare("UPDATE savings_goals SET current_amount = :amount WHERE id = :id AND user_id = :uid");
    $stmt->execute([':amount' => $data['current_amount'], ':id' => $data['id'], ':uid' => $userId]);
    echo json_encode(["message" => "Aktualisiert"]);

} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) { http_response_code(400); echo json_encode(["error" => "ID fehlt"]); exit; }
    $db->prepare("DELETE FROM savings_goals WHERE id = :id AND user_id = :uid")->execute([':id' => $id, ':uid' => $userId]);
    echo json_encode(["message" => "Gelöscht"]);
}
