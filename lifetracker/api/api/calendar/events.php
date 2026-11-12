<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $month = $_GET['month'] ?? date('Y-m');
    $stmt = $db->prepare("SELECT * FROM calendar_events WHERE user_id = :uid AND DATE_FORMAT(event_date, '%Y-%m') = :month ORDER BY event_date, event_time");
    $stmt->execute([':uid' => $userId, ':month' => $month]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as &$r) { $r['id'] = (int)$r['id']; }
    echo json_encode($rows);

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['title']) || empty($data['event_date'])) {
        http_response_code(400); echo json_encode(["error" => "Titel und Datum fehlen"]); exit;
    }
    $stmt = $db->prepare("INSERT INTO calendar_events (user_id, title, description, event_date, event_time, color) VALUES (:uid, :title, :desc, :date, :time, :color)");
    $stmt->execute([
        ':uid' => $userId, ':title' => $data['title'], ':desc' => $data['description'] ?? '',
        ':date' => $data['event_date'], ':time' => $data['event_time'] ?? '', ':color' => $data['color'] ?? '#6366f1',
    ]);
    http_response_code(201);
    echo json_encode(["id" => (int)$db->lastInsertId()]);

} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) { http_response_code(400); echo json_encode(["error" => "ID fehlt"]); exit; }
    $db->prepare("DELETE FROM calendar_events WHERE id = :id AND user_id = :uid")->execute([':id' => $id, ':uid' => $userId]);
    echo json_encode(["message" => "Gelöscht"]);
}
