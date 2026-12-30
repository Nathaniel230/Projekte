<?php
header("Access-Control-Allow-Origin: http://localhost:4200");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

// Eingaben pruefen (nur Zahlen bzw. erlaubte Einheiten)
$lat = filter_var($_GET['lat'] ?? null, FILTER_VALIDATE_FLOAT);
$lon = filter_var($_GET['lon'] ?? null, FILTER_VALIDATE_FLOAT);
$city = $_GET['city'] ?? 'Unknown';
$tempUnit = ($_GET['temperature_unit'] ?? '') === 'fahrenheit' ? 'fahrenheit' : 'celsius';
$windUnit = ($_GET['wind_speed_unit'] ?? '') === 'mph' ? 'mph' : 'kmh';
$precipUnit = ($_GET['precipitation_unit'] ?? '') === 'inch' ? 'inch' : 'mm';

if ($lat === false || $lon === false) {
    http_response_code(400);
    echo json_encode(['error' => 'lat and lon are required']);
    exit;
}

$apiUrl = "https://api.open-meteo.com/v1/forecast"
    . "?latitude=$lat&longitude=$lon"
    . "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation,weather_code"
    . "&daily=temperature_2m_max,temperature_2m_min,weather_code"
    . "&hourly=temperature_2m,weather_code"
    . "&temperature_unit=$tempUnit&wind_speed_unit=$windUnit&precipitation_unit=$precipUnit&timezone=auto";

$response = @file_get_contents($apiUrl);
$data = $response ? json_decode($response, true) : null;

if (!$data || !isset($data['current'])) {
    http_response_code(502);
    echo json_encode(['error' => 'Open-Meteo API not reachable']);
    exit;
}

// Aktuelle Werte in MySQL speichern (neu anlegen oder aktualisieren).
// Falls MySQL nicht laeuft, wird das Wetter trotzdem angezeigt.
try {
    require 'db.php';
    $stmt = $pdo->prepare("INSERT INTO weather_data
        (city_name, latitude, longitude, temperature, feels_like, humidity, wind_speed, precipitation, weather_code, fetched_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        ON DUPLICATE KEY UPDATE
            latitude = VALUES(latitude),
            longitude = VALUES(longitude),
            temperature = VALUES(temperature),
            feels_like = VALUES(feels_like),
            humidity = VALUES(humidity),
            wind_speed = VALUES(wind_speed),
            precipitation = VALUES(precipitation),
            weather_code = VALUES(weather_code),
            fetched_at = NOW()");
    $stmt->execute([
        $city,
        $lat,
        $lon,
        $data['current']['temperature_2m'],
        $data['current']['apparent_temperature'],
        $data['current']['relative_humidity_2m'],
        $data['current']['wind_speed_10m'],
        $data['current']['precipitation'],
        $data['current']['weather_code']
    ]);
} catch (PDOException $e) {
    error_log('Wetterapp: Speichern in MySQL fehlgeschlagen: ' . $e->getMessage());
}

echo $response;
