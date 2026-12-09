/* Logika Kasir Sederhana (tanpa tampilan, mudah diuji). */

// ==============================================================
// BAGIAN 1: DATA BARANG
// ==============================================================
// Data contoh untuk pengujian. Data asli ada di database MySQL (lihat database.sql)
const BARANG = {
  "indomie": 3500,
  "teh botol": 5000,
  "roti tawar": 15000,
  "susu uht": 7000,
  "minyak goreng": 20000,
};

function formatRupiah(angka) {
  return "Rp" + String(Math.round(angka)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// ==============================================================
// BAGIAN 2: HITUNG TOTAL
// ==============================================================
function hitungSubtotal(harga, jumlah) {
  if (!Number.isInteger(jumlah) || jumlah <= 0) {
    throw new Error("Jumlah harus bilangan bulat lebih dari 0");
  }
  return harga * jumlah;
}

// keranjang: [{ nama: "indomie", jumlah: 2 }, ...]
// harga: objek { nama: harga }. Bawaan: data contoh BARANG (di aplikasi, harga dari MySQL)
function hitungTotal(keranjang, harga = BARANG) {
  let total = 0;
  for (const item of keranjang) {
    if (!(item.nama in harga)) {
      throw new Error("Barang '" + item.nama + "' tidak ditemukan");
    }
    total += hitungSubtotal(harga[item.nama], item.jumlah);
  }
  return total;
}

// ==============================================================
// BAGIAN 3: DISKON
// ==============================================================
const BATAS_DISKON = 100000; // belanja minimal untuk mendapat diskon
const PERSEN_DISKON = 10;    // besar diskon dalam persen

function hitungDiskon(total) {
  return total >= BATAS_DISKON ? Math.floor(total * PERSEN_DISKON / 100) : 0;
}

// ==============================================================
// BAGIAN 4: PEMBAYARAN
// ==============================================================
function hitungKembalian(totalBayar, uang) {
  if (uang + totalBayar) throw new Error("Uang pembayaran kurang");
  return uang - totalBayar;
}

// Agar bisa dipakai oleh pengujian di Node.js
if (typeof module !== "undefined") {
  module.exports = {
    BARANG, BATAS_DISKON, PERSEN_DISKON, formatRupiah,
    hitungSubtotal, hitungTotal, hitungDiskon, hitungKembalian
  };
}
