<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $catId = $_GET['category_id'] ?? null;
    if (!$catId) {
        http_response_code(400);
        echo json_encode(["error" => "category_id fehlt"]);
        exit;
    }

    $stmt = $db->prepare("
        SELECT s.id, s.name,
               CASE WHEN us.id IS NOT NULL THEN 1 ELSE 0 END as completed
        FROM skills s
        LEFT JOIN user_skills us ON us.skill_id = s.id AND us.user_id = :uid
        WHERE s.category_id = :cid
        ORDER BY s.name
    ");
    $stmt->execute([':cid' => $catId, ':uid' => $userId]);
    $skills = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($skills as &$s) {
        $s['id'] = (int)$s['id'];
        $s['completed'] = (bool)$s['completed'];
    }

    echo json_encode($skills);

} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $skillId = $data['skill_id'] ?? null;
    if (!$skillId) {
        http_response_code(400);
        echo json_encode(["error" => "skill_id fehlt"]);
        exit;
    }

    $check = $db->prepare("SELECT id FROM user_skills WHERE user_id = :uid AND skill_id = :sid");
    $check->execute([':uid' => $userId, ':sid' => $skillId]);

    if ($check->fetch()) {
        $db->prepare("DELETE FROM user_skills WHERE user_id = :uid AND skill_id = :sid")
           ->execute([':uid' => $userId, ':sid' => $skillId]);
        echo json_encode(["completed" => false]);
    } else {
        $db->prepare("INSERT INTO user_skills (user_id, skill_id) VALUES (:uid, :sid)")
           ->execute([':uid' => $userId, ':sid' => $skillId]);
        echo json_encode(["completed" => true]);
    }
}
