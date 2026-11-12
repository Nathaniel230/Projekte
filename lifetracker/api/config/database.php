<?php
// Verbindung zur MySQL-Datenbank "lifetracker" (XAMPP-Standard: Benutzer root ohne Passwort).
// Host und Port lassen sich per Umgebungsvariable ändern, z.B. DB_PORT=3307.
class Database {
    public function getConnection(): PDO {
        $host = getenv('DB_HOST') ?: 'localhost';
        $port = getenv('DB_PORT') ?: '3306';

        try {
            $conn = new PDO("mysql:host=$host;port=$port;dbname=lifetracker;charset=utf8mb4", 'root', '');
            $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            return $conn;
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["error" => "Datenbankverbindung fehlgeschlagen. Läuft MySQL?"]);
            exit;
        }
    }
}
