-- Database Kasir Sederhana (MySQL / MariaDB)
CREATE DATABASE IF NOT EXISTS kasir_db CHARACTER SET utf8mb4;
USE kasir_db;

-- Tabel barang: master data barang dan harga
CREATE TABLE IF NOT EXISTS barang (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  nama  VARCHAR(100) NOT NULL UNIQUE,
  harga INT NOT NULL CHECK (harga > 0)
);

-- Tabel transaksi: satu baris per struk
CREATE TABLE IF NOT EXISTS transaksi (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  waktu       DATETIME DEFAULT CURRENT_TIMESTAMP,
  total       INT NOT NULL,
  diskon      INT NOT NULL,
  total_bayar INT NOT NULL,
  uang        INT NOT NULL,
  kembalian   INT NOT NULL
);

-- Tabel detail_transaksi: barang apa saja dalam satu transaksi
CREATE TABLE IF NOT EXISTS detail_transaksi (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  transaksi_id INT NOT NULL,
  barang_id    INT NOT NULL,
  jumlah       INT NOT NULL CHECK (jumlah > 0),
  harga_satuan INT NOT NULL,
  subtotal     INT NOT NULL,
  FOREIGN KEY (transaksi_id) REFERENCES transaksi(id),
  FOREIGN KEY (barang_id) REFERENCES barang(id)
);

-- Data awal
INSERT IGNORE INTO barang (nama, harga) VALUES
  ('indomie', 3500),
  ('teh botol', 5000),
  ('roti tawar', 15000),
  ('susu uht', 7000),
  ('minyak goreng', 20000),
  ('kopi sachet', 2000),
  ('air mineral', 4000);