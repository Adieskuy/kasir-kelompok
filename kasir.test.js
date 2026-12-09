// Pengujian otomatis. Jalankan dengan: node --test
const test = require("node:test");
const assert = require("node:assert");
const { formatRupiah, hitungSubtotal, hitungTotal, hitungDiskon, hitungKembalian } = require("./kasir.js");

// --- Data barang ---
test("format rupiah", () => {
  assert.strictEqual(formatRupiah(15000), "Rp15.000");
  assert.strictEqual(formatRupiah(1500000), "Rp1.500.000");
});

// --- Hitung total ---
test("subtotal", () => assert.strictEqual(hitungSubtotal(3500, 2), 7000));
test("subtotal jumlah nol error", () => assert.throws(() => hitungSubtotal(3500, 0)));
test("total beberapa barang", () => {
  assert.strictEqual(hitungTotal([{ nama: "indomie", jumlah: 2 }, { nama: "teh botol", jumlah: 1 }]), 12000);
});
test("total barang tidak ada error", () => {
  assert.throws(() => hitungTotal([{ nama: "barang-ngawur", jumlah: 1 }]));
});

test("total memakai daftar harga dari database", () => {
  assert.strictEqual(hitungTotal([{ nama: "kopi", jumlah: 3 }], { kopi: 4000 }), 12000);
});

// --- Diskon ---
test("diskon di bawah batas", () => assert.strictEqual(hitungDiskon(99999), 0));
test("diskon tepat batas", () => assert.strictEqual(hitungDiskon(100000), 10000));
test("diskon di atas batas", () => assert.strictEqual(hitungDiskon(200000), 20000));

// --- Pembayaran ---
test("kembalian", () => assert.strictEqual(hitungKembalian(12000, 20000), 8000));
test("uang pas", () => assert.strictEqual(hitungKembalian(12000, 12000), 0));
test("uang kurang error", () => assert.throws(() => hitungKembalian(12000, 10000)));
// --- Kasus batas tambahan ---
test("diskon sedikit di atas batas", () => assert.strictEqual(hitungDiskon(100001), 10000));
test("subtotal jumlah desimal error", () => assert.throws(() => hitungSubtotal(3500, 1.5)));
test("total keranjang kosong", () => assert.strictEqual(hitungTotal([]), 0));
