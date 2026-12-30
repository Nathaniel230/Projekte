<?php
require 'db.php';

$cities = [
    ['name' => 'Zurich, Switzerland', 'lat' => 47.3769, 'lon' => 8.5417],
    ['name' => 'Geneva, Switzerland', 'lat' => 46.2044, 'lon' => 6.1432],
    ['name' => 'Basel, Switzerland', 'lat' => 47.5596, 'lon' => 7.5886],
    ['name' => 'Bern, Switzerland', 'lat' => 46.9480, 'lon' => 7.4474],
    ['name' => 'Lausanne, Switzerland', 'lat' => 46.5197, 'lon' => 6.6323],
    ['name' => 'Winterthur, Switzerland', 'lat' => 47.5006, 'lon' => 8.7240],
    ['name' => 'Lucerne, Switzerland', 'lat' => 47.0502, 'lon' => 8.3093],
    ['name' => 'St. Gallen, Switzerland', 'lat' => 47.4245, 'lon' => 9.3767],
    ['name' => 'Lugano, Switzerland', 'lat' => 46.0037, 'lon' => 8.9511],
    ['name' => 'Biel, Switzerland', 'lat' => 47.1368, 'lon' => 7.2467],
    ['name' => 'Thun, Switzerland', 'lat' => 46.7580, 'lon' => 7.6280],
    ['name' => 'Aarau, Switzerland', 'lat' => 47.3925, 'lon' => 8.0442],
    ['name' => 'Schaffhausen, Switzerland', 'lat' => 47.6960, 'lon' => 8.6340],
    ['name' => 'Chur, Switzerland', 'lat' => 46.8499, 'lon' => 9.5329],
    ['name' => 'Fribourg, Switzerland', 'lat' => 46.8065, 'lon' => 7.1620],
    ['name' => 'Neuchatel, Switzerland', 'lat' => 46.9920, 'lon' => 6.9310],
    ['name' => 'Zug, Switzerland', 'lat' => 47.1724, 'lon' => 8.5173],
    ['name' => 'Davos, Switzerland', 'lat' => 46.8027, 'lon' => 9.8360],
    ['name' => 'Interlaken, Switzerland', 'lat' => 46.6863, 'lon' => 7.8632],
    ['name' => 'Montreux, Switzerland', 'lat' => 46.4312, 'lon' => 6.9107],
    ['name' => 'Sion, Switzerland', 'lat' => 46.2330, 'lon' => 7.3607],
    ['name' => 'Locarno, Switzerland', 'lat' => 46.1709, 'lon' => 8.7994],
    ['name' => 'Bellinzona, Switzerland', 'lat' => 46.1955, 'lon' => 9.0234],
    ['name' => 'Solothurn, Switzerland', 'lat' => 47.2088, 'lon' => 7.5372],
    ['name' => 'Baden, Switzerland', 'lat' => 47.4734, 'lon' => 8.3064],
];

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

foreach ($cities as $city) {
    $apiUrl = "https://api.open-meteo.com/v1/forecast"
        . "?latitude={$city['lat']}&longitude={$city['lon']}"
        . "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation,weather_code"
        . "&timezone=auto";

    $response = file_get_contents($apiUrl);
    $data = json_decode($response, true);

    if ($data && isset($data['current'])) {
        $stmt->execute([
            $city['name'],
            $city['lat'],
            $city['lon'],
            $data['current']['temperature_2m'],
            $data['current']['apparent_temperature'],
            $data['current']['relative_humidity_2m'],
            $data['current']['wind_speed_10m'],
            $data['current']['precipitation'],
            $data['current']['weather_code']
        ]);
        echo "Saved: {$city['name']}\n";
    } else {
        echo "Failed: {$city['name']}\n";
    }
}

echo "\nDone! All cities saved.";
