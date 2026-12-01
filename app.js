/* Tampilan Kasir Sederhana. Memakai fungsi dari kasir.js dan API dari server (MySQL) */
let keranjang = [];
let hargaBarang = {};   // { nama: harga }, diambil dari database
const $ = (id) => document.getElementById(id);
const judul = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());

async function panggilApi(url, opsi) {
  const res = await fetch(url, opsi);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Terjadi kesalahan");
  return data;
}

// ==============================================================
// BAGIAN 1: DAFTAR BARANG (dari database)
// ==============================================================
async function muatBarang() {
  try {
    const daftar = await panggilApi("/api/barang");
    hargaBarang = {};
    daftar.forEach((b) => { hargaBarang[b.nama] = b.harga; });
    $("daftar-barang").innerHTML = daftar.map((b) =>
      `<button class="item" data-nama="${b.nama}">
         <span class="nm">${judul(b.nama)}</span>
         <span class="hg">${formatRupiah(b.harga)}</span>
       </button>`).join("");
    $("status").textContent = "";
  } catch (e) {
    $("status").textContent = "Gagal memuat barang: " + e.message +
      " (jalankan lewat 'npm run dev' dan pastikan MySQL menyala)";
  }
}

// ==============================================================
// BAGIAN 2: KERANJANG
// ==============================================================
function tambahBarang(nama) {
  const item = keranjang.find((i) => i.nama === nama);
  if (item) item.jumlah++; else keranjang.push({ nama, jumlah: 1 });
  render();
}

function ubahJumlah(nama, delta) {
  const item = keranjang.find((i) => i.nama === nama);
  item.jumlah += delta;
  if (item.jumlah <= 0) keranjang = keranjang.filter((i) => i !== item);
  render();
}

function renderKeranjang() {
  if (keranjang.length === 0) {
    $("keranjang").innerHTML = '<p class="kosong">Keranjang masih kosong.</p>';
    return;
  }
  $("keranjang").innerHTML = keranjang.map((i) =>
    `<div class="baris">
       <div class="info"><strong>${judul(i.nama)}</strong>
         <small>${i.jumlah} x ${formatRupiah(hargaBarang[i.nama])} = ${formatRupiah(hitungSubtotal(hargaBarang[i.nama], i.jumlah))}</small></div>
       <div class="qty">
         <button data-aksi="kurang" data-nama="${i.nama}">-</button>
         <span>${i.jumlah}</span>
         <button data-aksi="tambah" data-nama="${i.nama}">+</button>
       </div>
     </div>`).join("");
}

// ==============================================================
// BAGIAN 3: RINGKASAN DAN DISKON
// ==============================================================
function renderRingkasan() {
  const total = hitungTotal(keranjang, hargaBarang);
  const diskon = hitungDiskon(total);
  $("total").textContent = formatRupiah(total);
  $("diskon").textContent = "-" + formatRupiah(diskon);
  $("total-bayar").textContent = formatRupiah(total - diskon);
  if (total === 0) $("info-diskon").textContent = "";
  else if (diskon > 0) $("info-diskon").textContent = `Diskon ${PERSEN_DISKON}% aktif.`;
  else $("info-diskon").textContent =
    `Belanja ${formatRupiah(BATAS_DISKON - total)} lagi untuk diskon ${PERSEN_DISKON}%.`;
  return total - diskon;
}

// ==============================================================
// BAGIAN 4: PEMBAYARAN, STRUK, DAN RIWAYAT (disimpan ke database)
// ==============================================================
function renderPembayaran(totalBayar) {
  const uang = Number($("uang").value) || 0;
  const bisa = keranjang.length > 0 && uang >= totalBayar;
  $("kembalian").textContent = formatRupiah(bisa ? hitungKembalian(totalBayar, uang) : 0);
  $("btn-bayar").disabled = !bisa;
  $("pesan").textContent = keranjang.length > 0 && uang > 0 && !bisa
    ? "Uang kurang " + formatRupiah(totalBayar - uang) : "";
}

async function prosesBayar() {
  try {
    const t = await panggilApi("/api/transaksi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: keranjang, uang: Number($("uang").value) }),
    });
    const baris = (kiri, kanan) => kiri.padEnd(32 - kanan.length) + kanan;
    const teks = ["        STRUK BELANJA", `No. ${t.id}  ${new Date(t.waktu).toLocaleString("id-ID")}`, "-".repeat(32)];
    keranjang.forEach((i) => {
      teks.push(judul(i.nama));
      teks.push(baris(`  ${i.jumlah} x ${formatRupiah(hargaBarang[i.nama])}`,
        formatRupiah(hitungSubtotal(hargaBarang[i.nama], i.jumlah))));
    });
    teks.push("-".repeat(32), baris("Total", formatRupiah(t.total)),
      baris("Diskon", formatRupiah(t.diskon)), baris("Total Bayar", formatRupiah(t.totalBayar)),
      baris("Uang", formatRupiah(t.uang)), baris("Kembalian", formatRupiah(t.kembalian)),
      "-".repeat(32), "      Terima kasih!");
    $("struk-isi").textContent = teks.join("\n");
    $("struk").showModal();
    muatRiwayat();
  } catch (e) {
    $("pesan").textContent = e.message;
  }
}

async function muatRiwayat() {
  try {
    const daftar = await panggilApi("/api/transaksi");
    $("riwayat").innerHTML = daftar.length === 0
      ? '<p class="kosong">Belum ada transaksi.</p>'
      : daftar.map((r) => `<div class="baris"><span>No. ${r.id} &middot; ${new Date(r.waktu).toLocaleString("id-ID")}</span><strong>${formatRupiah(r.total_bayar)}</strong></div>`).join("");
  } catch (e) {
    $("riwayat").innerHTML = '<p class="kosong">Riwayat tidak dapat dimuat.</p>';
  }
}

function transaksiBaru() {
  keranjang = [];
  $("uang").value = "";
  $("struk").close();
  render();
}

// ==============================================================
// PROGRAM UTAMA
// ==============================================================
function render() {
  renderKeranjang();
  renderPembayaran(renderRingkasan());
}

$("daftar-barang").addEventListener("click", (e) => {
  const tombol = e.target.closest(".item");
  if (tombol) tambahBarang(tombol.dataset.nama);
});
$("keranjang").addEventListener("click", (e) => {
  const tombol = e.target.closest("button[data-aksi]");
  if (tombol) ubahJumlah(tombol.dataset.nama, tombol.dataset.aksi === "tambah" ? 1 : -1);
});
$("uang").addEventListener("input", render);
$("btn-kosongkan").addEventListener("click", transaksiBaru);
$("btn-bayar").addEventListener("click", prosesBayar);
$("btn-baru").addEventListener("click", transaksiBaru);

muatBarang();
muatRiwayat();
render();
