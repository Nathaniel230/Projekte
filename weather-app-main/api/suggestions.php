<?php
header("Access-Control-Allow-Origin: http://localhost:4200");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

$city = $_GET['name'] ?? '';
$count = (int) ($_GET['count'] ?? 5);

$apiUrl = "https://geocoding-api.open-meteo.com/v1/search?name=" . urlencode($city) . "&count=$count";

$response = @file_get_contents($apiUrl);

if ($response === false) {
    http_response_code(502);
    echo json_encode(['error' => 'Geocoding API not reachable']);
    exit;
}

echo $response;
