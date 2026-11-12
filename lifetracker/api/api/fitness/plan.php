<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $db->prepare("SELECT * FROM week_plan WHERE user_id = :uid ORDER BY day_of_week");
    $stmt->execute([':uid' => $userId]);
    $plan = $stmt->fetchAll(PDO::FETCH_ASSOC);

    if (count($plan) === 0) {
        $defaults = [
            [0, 'Push Day', false],
            [1, 'Pull Day', false],
            [2, '', true],
            [3, 'Leg Day', false],
            [4, 'Oberkörper', false],
            [5, '', true],
            [6, '', true],
        ];
        $ins = $db->prepare("INSERT INTO week_plan (user_id, day_of_week, label, is_rest) VALUES (:uid, :day, :label, :rest)");
        foreach ($defaults as $d) {
            $ins->execute([':uid' => $userId, ':day' => $d[0], ':label' => $d[1], ':rest' => $d[2] ? 1 : 0]);
        }
        $stmt->execute([':uid' => $userId]);
        $plan = $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    foreach ($plan as &$p) {
        $p['id'] = (int)$p['id'];
        $p['day_of_week'] = (int)$p['day_of_week'];
        $p['is_rest'] = (bool)$p['is_rest'];
    }
    echo json_encode($plan);

} elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (!isset($data['day_of_week'])) {
        http_response_code(400);
        echo json_encode(["error" => "Tag fehlt"]);
        exit;
    }
    $stmt = $db->prepare("INSERT INTO week_plan (user_id, day_of_week, label, is_rest) VALUES (:uid, :day, :label, :rest) ON DUPLICATE KEY UPDATE label = :label2, is_rest = :rest2");
    $stmt->execute([
        ':uid' => $userId,
        ':day' => $data['day_of_week'],
        ':label' => $data['label'] ?? '',
        ':rest' => ($data['is_rest'] ?? false) ? 1 : 0,
        ':label2' => $data['label'] ?? '',
        ':rest2' => ($data['is_rest'] ?? false) ? 1 : 0,
    ]);
    echo json_encode(["message" => "Plan aktualisiert"]);
}
