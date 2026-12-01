/* Server Kasir: menyajikan halaman dan API ke MySQL. Jalankan: npm run dev */
const express = require("express");
const path = require("path");
const db = require("./db");
const { hitungTotal, hitungDiskon, hitungKembalian } = require("./kasir.js");

const PORT = 3000;
const app = express();
app.use(express.json());

// Hanya file tampilan yang boleh diakses browser (db.js dan server.js tidak)
app.get(["/", "/index.html"], (req, res) => res.sendFile(path.join(__dirname, "index.html")));
["style.css", "kasir.js", "app.js"].forEach((f) =>
  app.get("/" + f, (req, res) => res.sendFile(path.join(__dirname, f))));

// Daftar barang dari database
app.get("/api/barang", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, nama, harga FROM barang ORDER BY id");
    res.json(rows);
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: "Database tidak dapat diakses. Pastikan MySQL menyala." });
  }
});

// Riwayat 5 transaksi terakhir
app.get("/api/transaksi", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, waktu, total_bayar FROM transaksi ORDER BY id DESC LIMIT 5");
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: "Database tidak dapat diakses." });
  }
});

// Simpan transaksi. Total dihitung ulang di server memakai harga dari database.
app.post("/api/transaksi", async (req, res) => {
  const { items, uang } = req.body;
  if (!Array.isArray(items) || items.length === 0 || !Number.isInteger(uang)) {
    return res.status(400).json({ error: "Data transaksi tidak valid" });
  }

  let conn;
  try {
    const [barang] = await db.query("SELECT id, nama, harga FROM barang");
    const harga = {}, idBarang = {};
    barang.forEach((b) => { harga[b.nama] = b.harga; idBarang[b.nama] = b.id; });

    let total, diskon, totalBayar, kembalian;
    try {
      total = hitungTotal(items, harga);
      diskon = hitungDiskon(total);
      totalBayar = total - diskon;
      kembalian = hitungKembalian(totalBayar, uang);
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }

    conn = await db.getConnection();
    await conn.beginTransaction();
    const [hasil] = await conn.query(
      "INSERT INTO transaksi (total, diskon, total_bayar, uang, kembalian) VALUES (?, ?, ?, ?, ?)",
      [total, diskon, totalBayar, uang, kembalian]);
    for (const i of items) {
      await conn.query(
        "INSERT INTO detail_transaksi (transaksi_id, barang_id, jumlah, harga_satuan, subtotal) VALUES (?, ?, ?, ?, ?)",
        [hasil.insertId, idBarang[i.nama], i.jumlah, harga[i.nama], harga[i.nama] * i.jumlah]);
    }
    await conn.commit();
    res.status(201).json({ id: hasil.insertId, total, diskon, totalBayar, uang, kembalian, waktu: new Date() });
  } catch (e) {
    if (conn) await conn.rollback();
    console.error(e.message);
    res.status(500).json({ error: "Gagal menyimpan transaksi ke database." });
  } finally {
    if (conn) conn.release();
  }
});

app.listen(PORT, () => console.log(`Kasir berjalan di http://localhost:${PORT}`));
