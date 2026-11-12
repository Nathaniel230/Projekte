<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';

$data = json_decode(file_get_contents("php://input"));

if (!$data || !isset($data->email, $data->password)) {
    http_response_code(400);
    echo json_encode(["error" => "email und password sind erforderlich"]);
    exit;
}

$db = (new Database())->getConnection();

$stmt = $db->prepare("SELECT * FROM users WHERE email = :email");
$stmt->execute([':email' => $data->email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user || !password_verify($data->password, $user['password_hash'])) {
    http_response_code(401);
    echo json_encode(["error" => "Ungültige Anmeldedaten"]);
    exit;
}

session_start();
$_SESSION['user_id'] = $user['id'];

echo json_encode([
    "message" => "Login erfolgreich",
    "user" => [
        "id" => (int)$user['id'],
        "username" => $user['username'],
        "email" => $user['email'],
        "level" => (int)$user['level'],
    ]
]);
