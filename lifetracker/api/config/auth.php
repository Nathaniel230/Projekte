<?php
// Wird von allen geschützten Endpunkten eingebunden:
// CORS-Header, Datenbankverbindung ($db) und Login-Prüfung ($userId) an einem Ort.
require_once __DIR__ . '/cors.php';
require_once __DIR__ . '/database.php';

session_start();

// Nicht eingeloggt -> 401 und abbrechen
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(["error" => "Nicht eingeloggt"]);
    exit;
}

$userId = $_SESSION['user_id'];
$db = (new Database())->getConnection();
