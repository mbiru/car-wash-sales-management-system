CREATE DATABASE IF NOT EXISTS CWSMS;
USE CWSMS;

CREATE TABLE IF NOT EXISTS `Package` (
  PackageNumber INT AUTO_INCREMENT PRIMARY KEY,
  PackageName VARCHAR(100) NOT NULL,
  PackageDescription VARCHAR(255) NOT NULL,
  PackagePrice DECIMAL(10,2) NOT NULL CHECK (PackagePrice >= 0)
);

CREATE TABLE IF NOT EXISTS Car (
  PlateNumber VARCHAR(20) PRIMARY KEY,
  CarType VARCHAR(50) NOT NULL,
  CarSize VARCHAR(50) NOT NULL,
  DriverName VARCHAR(100) NOT NULL,
  PhoneNumber VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS ServicePackage (
  RecordNumber INT AUTO_INCREMENT PRIMARY KEY,
  ServiceDate DATE NOT NULL,
  PlateNumber VARCHAR(20) NOT NULL,
  PackageNumber INT NOT NULL,
  CONSTRAINT fk_service_car FOREIGN KEY (PlateNumber)
    REFERENCES Car(PlateNumber)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_service_package FOREIGN KEY (PackageNumber)
    REFERENCES `Package`(PackageNumber)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS Payment (
  PaymentNumber INT AUTO_INCREMENT PRIMARY KEY,
  AmountPaid DECIMAL(10,2) NOT NULL CHECK (AmountPaid >= 0),
  PaymentDate DATE NOT NULL,
  RecordNumber INT NOT NULL UNIQUE,
  CONSTRAINT fk_payment_service FOREIGN KEY (RecordNumber)
    REFERENCES ServicePackage(RecordNumber)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

INSERT INTO `Package` (PackageName, PackageDescription, PackagePrice)
SELECT 'Basic wash', 'Exterior hand wash', 5000
WHERE NOT EXISTS (
  SELECT 1 FROM `Package` WHERE PackageName = 'Basic wash'
);

INSERT INTO `Package` (PackageName, PackageDescription, PackagePrice)
SELECT 'Classic wash', 'Interior hand wash', 10000
WHERE NOT EXISTS (
  SELECT 1 FROM `Package` WHERE PackageName = 'Classic wash'
);

INSERT INTO `Package` (PackageName, PackageDescription, PackagePrice)
SELECT 'Premium wash', 'Exterior and Interior hand wash', 20000
WHERE NOT EXISTS (
  SELECT 1 FROM `Package` WHERE PackageName = 'Premium wash'
);
