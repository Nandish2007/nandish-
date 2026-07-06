-- LifeLink MySQL Schema (reference — primary DB is MongoDB)
CREATE DATABASE IF NOT EXISTS lifelink;
USE lifelink;

CREATE TABLE IF NOT EXISTS users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) UNIQUE DEFAULT NULL,
  phone         VARCHAR(20)  UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('donor','recipient','hospital','admin') DEFAULT 'donor',
  age           TINYINT UNSIGNED DEFAULT NULL,
  gender        ENUM('male','female','other') DEFAULT NULL,
  blood_group   ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') DEFAULT NULL,
  latitude      DECIMAL(10,8) DEFAULT 0,
  longitude     DECIMAL(11,8) DEFAULT 0,
  city          VARCHAR(100) DEFAULT '',
  state         VARCHAR(100) DEFAULT '',
  is_verified   TINYINT(1) DEFAULT 0,
  is_active     TINYINT(1) DEFAULT 1,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS donors (
  donor_id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id            INT NOT NULL UNIQUE,
  blood_group        ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') DEFAULT NULL,
  organ_consent      TINYINT(1) DEFAULT 0,
  last_donation_date DATE DEFAULT NULL,
  total_donations    INT DEFAULT 0,
  is_available       TINYINT(1) DEFAULT 1,
  created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS hospitals (
  hospital_id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id             INT NOT NULL UNIQUE,
  hospital_name       VARCHAR(200) NOT NULL,
  registration_number VARCHAR(100) UNIQUE NOT NULL,
  type                ENUM('government','private','ngo','blood_bank') NOT NULL,
  city                VARCHAR(100) NOT NULL,
  state               VARCHAR(100) NOT NULL,
  is_verified         TINYINT(1) DEFAULT 0,
  created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS requests (
  request_id     INT AUTO_INCREMENT PRIMARY KEY,
  requested_by   INT NOT NULL,
  type           ENUM('blood','plasma','platelets','organ') NOT NULL,
  blood_group    ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') DEFAULT NULL,
  organ_type     VARCHAR(50) DEFAULT NULL,
  urgency        ENUM('critical','urgent','normal') DEFAULT 'normal',
  patient_name   VARCHAR(100) DEFAULT '',
  contact_phone  VARCHAR(20) NOT NULL,
  latitude       DECIMAL(10,8) DEFAULT 0,
  longitude      DECIMAL(11,8) DEFAULT 0,
  city           VARCHAR(100) DEFAULT '',
  status         ENUM('open','in_progress','fulfilled','cancelled') DEFAULT 'open',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (requested_by) REFERENCES users(user_id)
);
