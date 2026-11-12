<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$cats = $db->query("SELECT * FROM skill_categories ORDER BY id")->fetchAll(PDO::FETCH_ASSOC);

foreach ($cats as &$cat) {
    $cat['id'] = (int)$cat['id'];

    $total = $db->prepare("SELECT COUNT(*) FROM skills WHERE category_id = :cid");
    $total->execute([':cid' => $cat['id']]);
    $cat['total'] = (int)$total->fetchColumn();

    $done = $db->prepare("SELECT COUNT(*) FROM user_skills us JOIN skills s ON us.skill_id = s.id WHERE s.category_id = :cid AND us.user_id = :uid");
    $done->execute([':cid' => $cat['id'], ':uid' => $userId]);
    $cat['completed'] = (int)$done->fetchColumn();
}

echo json_encode($cats);
