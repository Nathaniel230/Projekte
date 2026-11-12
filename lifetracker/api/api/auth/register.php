<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';

$data = json_decode(file_get_contents("php://input"));

if (!$data || !isset($data->username, $data->email, $data->password)) {
    http_response_code(400);
    echo json_encode(["error" => "username, email und password sind erforderlich"]);
    exit;
}

$db = (new Database())->getConnection();

$stmt = $db->prepare("SELECT id FROM users WHERE email = :email OR username = :username");
$stmt->execute([':email' => $data->email, ':username' => $data->username]);
if ($stmt->rowCount() > 0) {
    http_response_code(409);
    echo json_encode(["error" => "Username oder E-Mail existiert bereits"]);
    exit;
}

$hash = password_hash($data->password, PASSWORD_BCRYPT);

$stmt = $db->prepare("INSERT INTO users (username, email, password_hash) VALUES (:username, :email, :password_hash)");
$stmt->execute([
    ':username' => $data->username,
    ':email' => $data->email,
    ':password_hash' => $hash,
]);

$userId = $db->lastInsertId();

session_start();
$_SESSION['user_id'] = $userId;

http_response_code(201);
echo json_encode([
    "message" => "Registrierung erfolgreich",
    "user" => [
        "id" => (int)$userId,
        "username" => $data->username,
        "email" => $data->email,
        "level" => 1,
    ]
]);
