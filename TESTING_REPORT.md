# Laporan Pengujian — NUSA Bayar

**Tanggal:** 19 Desember 2026
**Penguji:** dikerjakan dengan bantuan asisten; verifikasi akhir UI perlu dijalankan mahasiswa di browser.

## Ringkasan kejujuran laporan

Laporan ini membedakan dengan tegas antara:

- ✅ **TERVERIFIKASI OTOMATIS** — benar-benar dijalankan dan lulus (ada buktinya di bawah).
- 🔎 **PERLU VERIFIKASI MANUAL** — logikanya sudah ditinjau kode per-baris, tetapi **belum**
  dijalankan di browser sungguhan dalam sesi ini karena ekstensi browser otomatis tidak
  tersambung. Butir-butir ini sebaiknya Anda klik sendiri sekali sebelum pengumpulan.

Tidak ada hasil yang dikarang. Butir yang belum dijalankan di browser **tidak** diklaim lulus.

---

## A. Pengujian otomatis yang BENAR-BENAR dijalankan

### A.1 Pemeriksaan sintaks (`node --check`)

Keenam berkas JavaScript lulus pemeriksaan sintaks:

```
OK  assets/js/app.js
OK  assets/js/data.js
OK  assets/js/payment.js
OK  assets/js/spp.js
OK  assets/js/storage.js
OK  assets/js/utils.js
```

### A.2 Uji logika (Node, 36 asersi — semua lulus)

Modul `data.js`, `storage.js`, `utils.js`, `payment.js`, `spp.js` dimuat di sandbox
dengan *shim* LocalStorage lalu diuji:

| Kelompok | Asersi | Hasil |
|---|---|---|
| Validasi nomor pelanggan | PLN valid/tolak huruf/tolak pendek; Event alfanumerik | ✅ 4/4 |
| Validasi & deteksi HP | valid; tolak non-08; tolak <10 digit; deteksi Telkomsel/XL/Tri; null utk prefix asing | ✅ 7/7 |
| Format | Rupiah; pola ID transaksi; VA memakai prefix bank | ✅ 3/3 |
| Storage round-trip | tema tersimpan; transaksi terbaru di atas; JSON rusak → fallback `[]` | ✅ 3/3 |
| Guard bayar ganda | tandai & cek tagihan lunas; tandai & cek cicilan SPP lunas | ✅ 4/4 |
| Clear history selektif | transaksi kosong; tema & status lunas tetap ada | ✅ 3/3 |
| Data dummy minimum | PLN≥5, PDAM≥3, Internet≥3, Event, SPP≥3 NIM (6–8 cicilan), 6 provider, 5 pulsa, campuran lunas/belum | ✅ 11/11 |
| Kalkulasi SPP | total 3 cicilan terpilih = Rp8.850.000 | ✅ 1/1 |

**Total: 36 lulus, 0 gagal.** Penanganan JSON rusak terbukti: aplikasi mencetak
peringatan lalu memakai nilai default tanpa *crash*.

### A.3 Ketersediaan CDN

Ketiga dependensi CDN mengembalikan `HTTP 200` (Font Awesome 6.5.2, qrcode.js 1.0.0,
Chart.js 4.4.3). *Subresource integrity* pada Font Awesome dihapus agar tidak memblokir
*stylesheet* jika hash tidak cocok.

---

## B. Daftar 29 pengujian wajib (status)

| # | Pengujian | Status | Dasar |
|---|---|---|---|
| 1 | Navigasi seluruh section | 🔎 manual | router `navigasi()` + nav statis sudah ditinjau |
| 2 | Input tagihan valid | ✅ logika | A.2 validasi |
| 3 | Input tagihan tidak valid | ✅ logika | A.2 validasi |
| 4 | Nomor pelanggan tidak terdaftar | 🔎 manual | cabang *empty state* di `cekTagihan` |
| 5 | Tagihan lunas (tak bisa dibayar) | ✅ logika + 🔎 UI | guard `isTagihanLunas` (A.2) |
| 6 | Pencarian NIM valid | ✅ logika | `ambilMahasiswa` + A.2 |
| 7 | Pencarian NIM tidak terdaftar | ✅ logika | `ambilMahasiswa` → null → *empty state* |
| 8 | Pemilihan beberapa cicilan | 🔎 manual | `pasangKalkulasi` ditinjau |
| 9 | Kalkulasi total SPP | ✅ logika | A.2 (Rp8.850.000) |
| 10 | Pembayaran SPP | 🔎 manual | alur `bayar()` → `NUSA_PAY.mulai` |
| 11 | Validasi nomor HP | ✅ logika | A.2 |
| 12 | Deteksi provider | ✅ logika | A.2 |
| 13 | Pemilihan pulsa | 🔎 manual | `pilihOpsiPulsa` ditinjau |
| 14 | Pemilihan paket data | 🔎 manual | `pilihOpsiPulsa` ditinjau |
| 15 | Virtual Account | 🔎 manual | `langkahVA` + VA unik (A.2) |
| 16 | QRIS | 🔎 manual | `langkahQRIS` (perlu lihat QR + countdown di browser) |
| 17 | Teller/Kasir | 🔎 manual | `langkahTeller` |
| 18 | Pembayaran berhasil | 🔎 manual | `prosesPembayaran` → struk |
| 19 | Pencegahan pembayaran ganda | ✅ logika + 🔎 UI | guard A.2; `cekGanda` dicek dua kali |
| 20 | Penyimpanan LocalStorage | ✅ logika | A.2 round-trip |
| 21 | Persistensi setelah refresh | ✅ logika | data bertahan di store (A.2); konfirmasi F5 di browser |
| 22 | Riwayat transaksi | 🔎 manual | `renderRiwayat` |
| 23 | Filter riwayat | 🔎 manual | `filterRiwayat` |
| 24 | Clear history | ✅ logika + 🔎 UI | selektif (A.2) + dialog konfirmasi |
| 25 | Print struk | 🔎 manual | `cetakStruk` (butuh izin popup di browser) |
| 26 | Dark/light mode | ✅ logika + 🔎 UI | `simpanTema`/`getTema` (A.2) + atribut `data-theme` |
| 27 | Responsive mobile | 🔎 manual | CSS mobile-first (default) |
| 28 | Responsive tablet | 🔎 manual | belum ada breakpoint khusus tablet (lihat C) |
| 29 | Responsive desktop | 🔎 manual | breakpoint `min-width: 900px` (sidebar) |

---

## C. Catatan & keterbatasan jujur

1. **UI belum dijalankan live oleh asisten.** Ekstensi otomatisasi browser tidak
   tersambung saat sesi ini, sehingga butir 🔎 belum diklik langsung. Semuanya sudah
   ditinjau pada tingkat kode, tetapi **mohon jalankan sendiri** satu putaran penuh
   (ikuti `VIDEO_DEMO_SCRIPT.md`) sebelum pengumpulan.
2. **Tablet** memakai gaya mobile sampai lebar 900px, lalu beralih ke tata letak desktop.
   Tidak ada *horizontal scrolling*, tetapi jika diinginkan breakpoint tablet khusus
   (mis. 600–900px dua kolom), itu bisa ditambahkan.
3. **Cetak struk** membuka jendela baru; browser mungkin meminta izin popup. Toast akan
   memberi tahu jika popup diblokir.
4. **QRIS** hanya simulasi; QR tidak menerima pembayaran nyata (dinyatakan di UI & README).

## D. Cara memverifikasi sendiri (cepat)

```bash
cd nusa-bayar
python3 -m http.server 8000
# buka http://localhost:8000, aktifkan device toolbar (mobile)
```
Periksa juga **Console** (F12) — seharusnya tidak ada error merah saat alur normal.
Satu-satunya peringatan yang wajar muncul adalah jika LocalStorage sengaja berisi data rusak.
