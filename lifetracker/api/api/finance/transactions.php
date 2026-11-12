<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $month = $_GET['month'] ?? date('Y-m');
    $stmt = $db->prepare("SELECT * FROM transactions WHERE user_id = :uid AND DATE_FORMAT(transaction_date, '%Y-%m') = :month ORDER BY transaction_date DESC, created_at DESC");
    $stmt->execute([':uid' => $userId, ':month' => $month]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as &$r) {
        $r['id'] = (int)$r['id'];
        $r['amount'] = (float)$r['amount'];
    }
    echo json_encode($rows);

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['amount']) || empty($data['type']) || empty($data['category']) || empty($data['transaction_date'])) {
        http_response_code(400); echo json_encode(["error" => "Felder fehlen"]); exit;
    }
    $stmt = $db->prepare("INSERT INTO transactions (user_id, amount, type, category, description, transaction_date) VALUES (:uid, :amount, :type, :cat, :desc, :date)");
    $stmt->execute([
        ':uid' => $userId, ':amount' => $data['amount'], ':type' => $data['type'],
        ':cat' => $data['category'], ':desc' => $data['description'] ?? '', ':date' => $data['transaction_date'],
    ]);
    http_response_code(201);
    echo json_encode(["id" => (int)$db->lastInsertId()]);

} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) { http_response_code(400); echo json_encode(["error" => "ID fehlt"]); exit; }
    $db->prepare("DELETE FROM transactions WHERE id = :id AND user_id = :uid")->execute([':id' => $id, ':uid' => $userId]);
    echo json_encode(["message" => "Gelöscht"]);
}
