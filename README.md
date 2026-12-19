# NUSA Bayar — Nusantara Smart Payment

> **Satu Tempat, Semua Pembayaran.**

Aplikasi **simulasi** pembayaran digital multi-layanan berbasis web (client-side).
Mengintegrasikan pembayaran tagihan rutin, biaya kuliah (SPP), serta pengisian pulsa
dan paket data dalam satu platform.

---

## Identitas

| | |
|---|---|
| **Nama** | Muhammad Revanza Rifadil |
| **NIM** | 231011401952 |
| **Kelas** | 07TPLE018 (Sabtu) |
| **Mata Kuliah** | Pemrograman Web II |
| **Jenis Tugas** | Ujian Akhir Semester (UAS) |

> Catatan: `07TPLE018` adalah **kode kelas**, sedangkan NIM mahasiswa adalah
> `231011401952`. Brief awal sempat menuliskan `07TPLE018` sebagai NIM; penulisan
> ini telah dikonfirmasi dan dikoreksi agar identitas ditampilkan dengan benar.

---

## Deskripsi

NUSA Bayar (Nusantara Smart Payment) adalah aplikasi *frontend* yang mensimulasikan
pengalaman aplikasi *fintech* modern. Seluruh proses berjalan di sisi klien tanpa
*backend*: data transaksi, status pembayaran, profil, dan preferensi tema disimpan di
**LocalStorage** browser sehingga tetap ada setelah halaman di-*refresh*.

### Latar belakang

Masyarakat Indonesia memakai banyak kanal pembayaran berbeda untuk tagihan listrik,
air, internet, kuliah, hingga pulsa. NUSA Bayar menyatukan kebutuhan itu dalam satu
antarmuka yang konsisten dan mudah dipakai, dengan prioritas tampilan **mobile**.

### Tujuan

- Menyediakan satu tempat untuk berbagai jenis pembayaran (simulasi).
- Mendemonstrasikan penguasaan HTML5, CSS3, dan JavaScript ES6+ murni.
- Menunjukkan pengelolaan *state* dan persistensi data via LocalStorage tanpa *framework*.

---

## Teknologi

- **HTML5** — struktur semantik, atribut ARIA.
- **CSS3** — *custom properties*, Grid, Flexbox, *dark/light mode*, animasi ringan.
- **Vanilla JavaScript (ES6+)** — modular, tanpa *framework*.
- **LocalStorage** — penyimpanan transaksi, status, profil, dan tema.
- **Library via CDN:**
  - [Font Awesome 6.5](https://fontawesome.com/) — ikon.
  - [qrcode.js](https://github.com/davidshimjs/qrcodejs) — pembuatan QR untuk QRIS.
  - [Chart.js 4](https://www.chartjs.org/) — grafik ringkasan pengeluaran.

Tidak menggunakan *backend*. Tidak menggunakan React / Vue / Angular.

---

## Struktur Folder

```
nusa-bayar/
├── index.html              # Shell aplikasi (SPA)
├── README.md
├── VIDEO_DEMO_SCRIPT.md    # Naskah video demonstrasi
├── TESTING_REPORT.md       # Laporan pengujian
├── assets/
│   ├── css/
│   │   └── style.css       # Seluruh gaya (mobile-first + dark mode)
│   ├── js/
│   │   ├── data.js         # Data dummy (tagihan, SPP, provider, dll.)
│   │   ├── storage.js      # Utilitas LocalStorage yang aman
│   │   ├── utils.js        # Format, validasi, toast, modal, loading
│   │   ├── payment.js      # Mesin pembayaran (VA / QRIS / Teller) + struk
│   │   ├── spp.js          # Fitur Biaya Kuliah / SPP multi-cicilan
│   │   └── app.js          # Router SPA, Dashboard, Tagihan, Pulsa, Riwayat
│   └── images/
└── screenshots/
    ├── mobile.png          # (tambahkan hasil tangkapan layar Anda)
    └── desktop.png
```

---

## Daftar Fitur

**Lima section utama:**

1. **Dashboard** — sapaan, saldo simulasi, statistik transaksi, akses cepat layanan,
   banner promo, grafik pengeluaran per kategori, dan transaksi terakhir.
2. **Bayar Tagihan** — PLN, PDAM, Internet, Seminar/Event. Cek tagihan, validasi nomor,
   *loading state*, detail tagihan, lalu pembayaran.
3. **Biaya Kuliah / SPP** — cari NIM, lihat 6–8 cicilan per mahasiswa, status lunas/belum,
   pilih beberapa cicilan sekaligus, kalkulasi total otomatis.
4. **Isi Pulsa & Paket Data** — 6 provider, deteksi otomatis dari prefix nomor, pilihan
   pulsa (Rp10rb–Rp200rb) dan paket data.
5. **Riwayat Transaksi** — daftar transaksi, filter kategori, detail, cetak struk,
   hapus riwayat dengan konfirmasi.

**Tiga metode pembayaran simulasi:** Virtual Account (6 bank, nomor VA unik + salin),
QRIS (QR + *countdown* 5 menit), Teller/Kasir (kode + lokasi gerai).

**Fitur pendukung:** toast, modal konfirmasi, *loading spinner*, *skeleton loading*,
validasi *real-time*, *empty/error state*, *dark/light mode*, profil pengguna, cetak
struk, statistik, animasi transisi, navigasi keyboard (Esc), HTML semantik + ARIA.

---

## Cara Menjalankan

**Paling sederhana:** buka file `index.html` langsung di browser (klik dua kali).

Agar LocalStorage dan CDN berjalan paling andal, disarankan lewat server lokal ringan:

```bash
cd nusa-bayar
python3 -m http.server 8000
# lalu buka http://localhost:8000 di browser
```

> Perlu koneksi internet saat pertama dibuka untuk memuat Font Awesome, qrcode.js, dan
> Chart.js dari CDN.

---

## Penjelasan Simulasi Pembayaran

Seluruh pembayaran bersifat **tiruan (simulasi)** dan **tidak memproses uang sungguhan**:

- Nomor Virtual Account, kode Teller, dan QR QRIS dibuat sebagai data tiruan.
- QR **tidak** dapat menerima pembayaran nyata.
- Transaksi hanya disimpan **setelah** konfirmasi pembayaran simulasi berhasil.
- Pembayaran ganda dicegah: tagihan/cicilan yang sudah lunas tidak bisa dibayar ulang.

## Penjelasan LocalStorage

| Key | Isi |
|---|---|
| `nusa_transactions` | Daftar transaksi berhasil (array JSON) |
| `nusa_user` | Profil pengguna simulasi (nama, NIM, kelas, saldo) |
| `nusa_theme` | Preferensi tema (`light` / `dark`) |
| `nusa_bills_paid` | ID tagihan yang sudah dibayar |
| `nusa_spp_paid` | Cicilan SPP yang sudah dibayar (`NIM::idCicilan`) |

Semua baca/tulis melewati util di `storage.js` yang menangani data kosong dan JSON
rusak (kembali ke nilai default, aplikasi tidak *crash*). **Hapus Riwayat** hanya
menghapus `nusa_transactions`, tidak menyentuh tema maupun profil.

---

## Data Dummy

- **PLN** 5 pelanggan · **PDAM** 3 · **Internet** 3 · **Seminar/Event** 3 (campuran lunas & belum).
- **SPP**: 3 NIM dummy, masing-masing 6–8 cicilan.
  - `231011401952` — Muhammad Revanza Rifadil (Teknik Informatika)
  - `231011402001` — Putri Maharani (Sistem Informasi)
  - `221011400777` — Dimas Aryaputra (Teknik Elektro)
- **Provider pulsa**: Telkomsel, XL, Indosat, Tri, Smartfren, Axis.

Semua nama, nomor, dan nominal bersifat fiktif untuk keperluan tugas.

---

## Screenshot

Tambahkan tangkapan layar Anda ke `screenshots/mobile.png` dan `screenshots/desktop.png`,
lalu akan tampil di sini:

| Mobile | Desktop |
|---|---|
| ![Mobile](screenshots/mobile.png) | ![Desktop](screenshots/desktop.png) |

---

## Link

- **Repository GitHub:** https://github.com/Rev-Rifadil-089/nusa-bayar
- **Demo (GitHub Pages):** https://rev-rifadil-089.github.io/nusa-bayar/

---

*Dibuat untuk UAS Pemrograman Web II. Aplikasi ini adalah simulasi edukatif dan bukan
layanan pembayaran resmi.*
