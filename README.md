# Kasir Sederhana (Web + MySQL)

Proyek praktik version control (Git dan GitHub) untuk mata kuliah
Testing dan Implementasi Sistem.

## Fitur
- Daftar barang dan harga diambil dari database MySQL
- Keranjang, diskon 10% untuk belanja minimal Rp100.000
- Pembayaran, kembalian, dan struk
- Setiap transaksi disimpan ke MySQL, riwayat ditampilkan di halaman

## Kebutuhan
- Node.js 18 ke atas
- MySQL atau MariaDB (contoh: XAMPP)

## Cara Menjalankan
1. Nyalakan MySQL (XAMPP: klik Start pada MySQL).
2. Impor `database.sql` (phpMyAdmin: tab Import, atau `mysql -u root < database.sql`).
3. Jika user/password MySQL bukan `root` tanpa password, ubah `db.js`.
4. Di folder proyek:
```
npm install
npm run dev
```
5. Buka http://localhost:3000

## Cara Menjalankan Test
```
npm test
```

## Struktur File
- `index.html`, `style.css` : tampilan
- `kasir.js` : logika perhitungan (diuji)
- `app.js` : penghubung tampilan dengan API
- `server.js` : server Express dan API
- `db.js` : koneksi MySQL
- `database.sql` : skema tabel dan data awal
- `kasir.test.js` : pengujian otomatis

## Anggota Kelompok
- Nama B (Nim 1234567890)
- Nama C (Nim 0987654321)
Pengujian otomatis dijalankan dengan GitHub Actions.
