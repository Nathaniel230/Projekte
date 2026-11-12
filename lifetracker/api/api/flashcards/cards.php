<?php
require_once __DIR__ . '/../../config/auth.php'; // CORS, Datenbank ($db), Login-Prüfung ($userId)

$method = $_SERVER['REQUEST_METHOD'];

// POST = neue Karte erstellen
if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"));

    if (!$data || !isset($data->deck_id, $data->front, $data->back)) {
        http_response_code(400);
        echo json_encode(["error" => "deck_id, front und back sind erforderlich"]);
        exit;
    }

    // Prüfen ob Deck dem User gehört
    $stmt = $db->prepare("SELECT id FROM decks WHERE id = :id AND user_id = :user_id");
    $stmt->execute([':id' => $data->deck_id, ':user_id' => $userId]);
    if ($stmt->rowCount() === 0) {
        http_response_code(403);
        echo json_encode(["error" => "Deck gehört nicht dir"]);
        exit;
    }

    $stmt = $db->prepare("INSERT INTO flashcards (deck_id, front, back) VALUES (:deck_id, :front, :back)");
    $stmt->execute([
        ':deck_id' => $data->deck_id,
        ':front' => $data->front,
        ':back' => $data->back,
    ]);

    $id = (int)$db->lastInsertId();

    http_response_code(201);
    echo json_encode([
        "id" => $id,
        "deck_id" => (int)$data->deck_id,
        "front" => $data->front,
        "back" => $data->back,
        "difficulty" => "new",
        "times_reviewed" => 0,
    ]);
    exit;
}

// PUT = Karte bewerten (review)
if ($method === 'PUT') {
    $data = json_decode(file_get_contents("php://input"));

    if (!$data || !isset($data->id, $data->result)) {
        http_response_code(400);
        echo json_encode(["error" => "id und result sind erforderlich"]);
        exit;
    }

    $result = $data->result; // 'wrong', 'okay', 'correct'
    $now = new DateTime();

    if ($result === 'wrong') {
        $difficulty = 'hard';
        $now->modify('+1 minute');
    } elseif ($result === 'okay') {
        $difficulty = 'okay';
        $now->modify('+10 minutes');
    } else {
        $difficulty = 'easy';
        $now->modify('+1 day');
    }

    $nextReview = $now->format('Y-m-d H:i:s');

    $stmt = $db->prepare("UPDATE flashcards SET difficulty = :difficulty, next_review = :next_review, times_reviewed = times_reviewed + 1 WHERE id = :id");
    $stmt->execute([
        ':difficulty' => $difficulty,
        ':next_review' => $nextReview,
        ':id' => $data->id,
    ]);

    echo json_encode(["message" => "Karte bewertet", "next_review" => $nextReview]);
    exit;
}

// DELETE = Karte löschen
if ($method === 'DELETE') {
    $cardId = $_GET['id'] ?? null;
    if (!$cardId) {
        http_response_code(400);
        echo json_encode(["error" => "id Parameter fehlt"]);
        exit;
    }

    // Prüfen ob Karte dem User gehört (über Deck)
    $stmt = $db->prepare("
        SELECT f.id FROM flashcards f
        JOIN decks d ON f.deck_id = d.id
        WHERE f.id = :card_id AND d.user_id = :user_id
    ");
    $stmt->execute([':card_id' => $cardId, ':user_id' => $userId]);
    if ($stmt->rowCount() === 0) {
        http_response_code(403);
        echo json_encode(["error" => "Karte gehört nicht dir"]);
        exit;
    }

    $stmt = $db->prepare("DELETE FROM flashcards WHERE id = :id");
    $stmt->execute([':id' => $cardId]);

    echo json_encode(["message" => "Karte gelöscht"]);
    exit;
}
