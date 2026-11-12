<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $limit = $_GET['limit'] ?? 30;
    $stmt = $db->prepare("SELECT * FROM journal_entries WHERE user_id = :uid ORDER BY entry_date DESC LIMIT :lim");
    $stmt->bindValue(':uid', $userId, PDO::PARAM_INT);
    $stmt->bindValue(':lim', (int)$limit, PDO::PARAM_INT);
    $stmt->execute();
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as &$r) { $r['id'] = (int)$r['id']; }

    // streak
    $streak = 0;
    $checkDate = new DateTime();
    // check if today has entry, if not start from yesterday
    $todayCheck = $db->prepare("SELECT COUNT(*) FROM journal_entries WHERE user_id = :uid AND entry_date = :d");
    $todayCheck->execute([':uid' => $userId, ':d' => $checkDate->format('Y-m-d')]);
    if ((int)$todayCheck->fetchColumn() === 0) {
        $checkDate->modify('-1 day');
    }
    while (true) {
        $s = $db->prepare("SELECT COUNT(*) FROM journal_entries WHERE user_id = :uid AND entry_date = :d");
        $s->execute([':uid' => $userId, ':d' => $checkDate->format('Y-m-d')]);
        if ((int)$s->fetchColumn() > 0) { $streak++; $checkDate->modify('-1 day'); } else { break; }
    }

    echo json_encode(["entries" => $rows, "streak" => $streak]);

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['content']) || empty($data['entry_date'])) {
        http_response_code(400); echo json_encode(["error" => "Inhalt und Datum fehlen"]); exit;
    }
    $stmt = $db->prepare("INSERT INTO journal_entries (user_id, content, mood, entry_date) VALUES (:uid, :content, :mood, :date) ON DUPLICATE KEY UPDATE content = :content2, mood = :mood2");
    $stmt->execute([
        ':uid' => $userId, ':content' => $data['content'], ':mood' => $data['mood'] ?? '',
        ':date' => $data['entry_date'], ':content2' => $data['content'], ':mood2' => $data['mood'] ?? '',
    ]);
    $id = $db->lastInsertId() ?: 0;
    if (!$id) {
        $s = $db->prepare("SELECT id FROM journal_entries WHERE user_id = :uid AND entry_date = :d");
        $s->execute([':uid' => $userId, ':d' => $data['entry_date']]);
        $id = $s->fetchColumn();
    }
    http_response_code(201);
    echo json_encode(["id" => (int)$id]);

} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) { http_response_code(400); echo json_encode(["error" => "ID fehlt"]); exit; }
    $db->prepare("DELETE FROM journal_entries WHERE id = :id AND user_id = :uid")->execute([':id' => $id, ':uid' => $userId]);
    echo json_encode(["message" => "Gelöscht"]);
}
