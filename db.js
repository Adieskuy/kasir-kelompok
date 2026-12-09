/* Koneksi MySQL. Sesuaikan jika user/password MySQL Anda berbeda. */
const mysql = require("mysql2/promise");

module.exports = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",   // XAMPP: kosong
  database: process.env.DB_NAME || "kasir_db",
  waitForConnections: true,
  connectionLimit: 5,
});
