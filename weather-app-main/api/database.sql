-- Datenbank für die Weather App (in phpMyAdmin importieren oder:
--   C:\xampp\mysql\bin\mysql.exe -u root < database.sql)
CREATE DATABASE IF NOT EXISTS wetterapp CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE wetterapp;

CREATE TABLE IF NOT EXISTS weather_data (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    city_name     VARCHAR(255)  NOT NULL,
    latitude      DECIMAL(10,6) NOT NULL,
    longitude     DECIMAL(10,6) NOT NULL,
    temperature   DECIMAL(5,2),
    feels_like    DECIMAL(5,2),
    humidity      INT,
    wind_speed    DECIMAL(5,2),
    precipitation DECIMAL(5,2),
    weather_code  INT,
    fetched_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_city_name (city_name)
);
