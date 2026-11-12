<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$method = $_SERVER['REQUEST_METHOD'];

// GET = alle Decks mit Karten holen
if ($method === 'GET') {
    $stmt = $db->prepare("SELECT * FROM decks WHERE user_id = :user_id ORDER BY created_at DESC");
    $stmt->execute([':user_id' => $userId]);
    $decks = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($decks as &$deck) {
        $stmt2 = $db->prepare("SELECT * FROM flashcards WHERE deck_id = :deck_id ORDER BY created_at ASC");
        $stmt2->execute([':deck_id' => $deck['id']]);
        $deck['cards'] = $stmt2->fetchAll(PDO::FETCH_ASSOC);

        $deck['id'] = (int)$deck['id'];
        foreach ($deck['cards'] as &$card) {
            $card['id'] = (int)$card['id'];
            $card['deck_id'] = (int)$card['deck_id'];
            $card['times_reviewed'] = (int)$card['times_reviewed'];
        }
    }

    echo json_encode($decks);
    exit;
}

// POST = neues Deck erstellen
if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));

    if (!$data || !isset($data->name)) {
        http_response_code(400);
        echo json_encode(["error" => "name ist erforderlich"]);
        exit;
    }

    $color = $data->color ?? 'linear-gradient(135deg, #6366f1, #818cf8)';

    $stmt = $db->prepare("INSERT INTO decks (user_id, name, color) VALUES (:user_id, :name, :color)");
    $stmt->execute([
        ':user_id' => $userId,
        ':name' => $data->name,
        ':color' => $color,
    ]);

    $id = (int)$db->lastInsertId();

    http_response_code(201);
    echo json_encode(["id" => $id, "name" => $data->name, "color" => $color, "cards" => []]);
    exit;
}

// DELETE = Deck löschen
if ($method === 'DELETE') {
    $deckId = $_GET['id'] ?? null;
    if (!$deckId) {
        http_response_code(400);
        echo json_encode(["error" => "id Parameter fehlt"]);
        exit;
    }

    $stmt = $db->prepare("DELETE FROM decks WHERE id = :id AND user_id = :user_id");
    $stmt->execute([':id' => $deckId, ':user_id' => $userId]);

    echo json_encode(["message" => "Deck gelöscht"]);
    exit;
}
