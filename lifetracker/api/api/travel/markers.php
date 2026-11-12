<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$method = $_SERVER['REQUEST_METHOD'];

// GET = alle Marker holen
if ($method === 'GET') {
    $stmt = $db->prepare("SELECT * FROM travel_markers WHERE user_id = :user_id ORDER BY created_at DESC");
    $stmt->execute([':user_id' => $userId]);
    $markers = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($markers as &$m) {
        $m['id'] = (int)$m['id'];
        $m['lat'] = (float)$m['lat'];
        $m['lng'] = (float)$m['lng'];
    }

    echo json_encode($markers);
    exit;
}

// POST = neuen Marker erstellen
if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));

    if (!$data || !isset($data->name, $data->country, $data->lat, $data->lng)) {
        http_response_code(400);
        echo json_encode(["error" => "name, country, lat und lng sind erforderlich"]);
        exit;
    }

    $stmt = $db->prepare("INSERT INTO travel_markers (user_id, name, country, country_flag, lat, lng, visit_date, notes, type) VALUES (:user_id, :name, :country, :flag, :lat, :lng, :date, :notes, :type)");
    $stmt->execute([
        ':user_id' => $userId,
        ':name' => $data->name,
        ':country' => $data->country,
        ':flag' => $data->country_flag ?? '🏳️',
        ':lat' => $data->lat,
        ':lng' => $data->lng,
        ':date' => $data->date ?? '',
        ':notes' => $data->notes ?? '',
        ':type' => $data->type ?? 'city',
    ]);

    $id = (int)$db->lastInsertId();

    http_response_code(201);
    echo json_encode([
        "id" => $id,
        "name" => $data->name,
        "country" => $data->country,
        "country_flag" => $data->country_flag ?? '🏳️',
        "lat" => (float)$data->lat,
        "lng" => (float)$data->lng,
        "visit_date" => $data->date ?? '',
        "notes" => $data->notes ?? '',
        "type" => $data->type ?? 'city',
    ]);
    exit;
}

// DELETE = Marker löschen
if ($method === 'DELETE') {
    $markerId = $_GET['id'] ?? null;
    if (!$markerId) {
        http_response_code(400);
        echo json_encode(["error" => "id Parameter fehlt"]);
        exit;
    }

    $stmt = $db->prepare("DELETE FROM travel_markers WHERE id = :id AND user_id = :user_id");
    $stmt->execute([':id' => $markerId, ':user_id' => $userId]);

    echo json_encode(["message" => "Marker gelöscht"]);
    exit;
}
