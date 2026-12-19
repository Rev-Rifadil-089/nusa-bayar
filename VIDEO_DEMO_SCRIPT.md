# Naskah Video Demonstrasi — NUSA Bayar

**Durasi target:** maksimal 5 menit · **Format:** rekam layar (disarankan mode mobile
di DevTools, lebar ±390px, karena desain diprioritaskan untuk mobile).

**Persiapan sebelum merekam:**
- Buka `index.html` (lewat `python3 -m http.server` disarankan).
- Buka DevTools → *toggle device toolbar* → pilih iPhone/Pixel agar tampil mobile.
- Kosongkan dulu riwayat (menu Riwayat → Hapus Riwayat) agar demo bersih.
- Siapkan data dummy di bawah ini supaya tidak ragu saat merekam.

**Data dummy yang dipakai di demo:**
- Tagihan PLN belum lunas: `512000000011` (Agus Santoso)
- Tagihan PLN sudah lunas (untuk menunjukkan tidak bisa dibayar ulang): `512000000044`
- NIM SPP: `231011401952` (Muhammad Revanza Rifadil)
- Nomor HP pulsa: `081234567890` (otomatis terdeteksi Telkomsel)

---

## Bagian 1 — Perkenalan (0:00–0:25)

**Narasi:**
> "Assalamualaikum. Saya Muhammad Revanza Rifadil, NIM 231011401952, kelas 07TPLE018.
> Pada UAS Pemrograman Web II ini saya membuat **NUSA Bayar — Nusantara Smart Payment**,
> aplikasi simulasi pembayaran digital berbasis HTML, CSS, dan JavaScript murni dengan
> penyimpanan LocalStorage, tanpa backend dan tanpa framework."

**Aksi:** tampilkan halaman pembuka (Dashboard) dalam tampilan mobile.

---

## Bagian 2 — Dashboard (0:25–1:00)

**Narasi:**
> "Di Dashboard ada sapaan, saldo dompet simulasi, statistik jumlah transaksi dan total
> pengeluaran, akses cepat ke layanan, banner promo, grafik pengeluaran, dan transaksi
> terakhir. Aplikasi ini juga mendukung mode gelap."

**Aksi:**
1. Tunjuk bagian saldo dan statistik.
2. Klik ikon **bulan/matahari** di kanan atas → perlihatkan *dark mode* aktif, lalu balik lagi.
3. Tunjuk *bottom navigation* di bawah.

---

## Bagian 3 — Bayar Tagihan (1:00–2:00)

**Narasi:**
> "Pertama, pembayaran tagihan. Saya pilih PLN, masukkan nomor pelanggan, lalu cek tagihan."

**Aksi:**
1. Buka menu **Tagihan** → pilih kategori **PLN**.
2. Ketik `512000000011` → klik **Cek Tagihan** → tunjukkan *loading* lalu detail tagihan.
3. Klik **Bayar** → pilih **Virtual Account → BCA**.
4. Tunjukkan nomor VA, klik **Salin**, lalu klik **Saya Sudah Bayar**.
5. Perlihatkan **bukti pembayaran** dan tombol **Cetak Struk**.

**Opsional (menunjukkan pencegahan bayar ganda):**
> "Kalau saya cek lagi nomor yang sama, statusnya sudah Lunas dan tidak bisa dibayar ulang."
- Cek ulang `512000000011` → muncul badge **Lunas** + keterangan tidak dapat dibayar kembali.

---

## Bagian 4 — Biaya Kuliah / SPP (2:00–3:00)

**Narasi:**
> "Fitur unggulan: pembayaran SPP dengan banyak cicilan sekaligus."

**Aksi:**
1. Buka menu **SPP** → ketik NIM `231011401952` → **Cari Data**.
2. Tunjukkan data mahasiswa dan daftar cicilan (ada yang lunas, ada yang belum).
3. Centang beberapa cicilan yang **belum** lunas → tunjukkan **total otomatis** berubah.
4. Klik **Bayar** → pilih **QRIS**.
5. Tunjukkan **QR code** dan **countdown 5 menit** → klik **Konfirmasi Pembayaran**.
6. Perlihatkan struk berisi rincian beberapa cicilan.
7. Tunjukkan cicilan tadi kini berstatus **Lunas**.

---

## Bagian 5 — Isi Pulsa & Paket Data (3:00–3:45)

**Narasi:**
> "Selanjutnya pengisian pulsa. Saya cukup mengetik nomor, provider terdeteksi otomatis."

**Aksi:**
1. Buka menu **Pulsa** → ketik `081234567890` → tunjukkan **Telkomsel terdeteksi otomatis**.
2. Pilih nominal pulsa, mis. **Rp50.000**.
3. Di overlay pembayaran, pilih **Teller / Kasir** → tunjukkan kode & lokasi gerai.
4. Klik **Konfirmasi Pembayaran** → tunjukkan struk.
5. (Opsional) buka tab **Paket Data** dan tunjukkan pilihan paket.

---

## Bagian 6 — Riwayat & Persistensi (3:45–4:40)

**Narasi:**
> "Semua transaksi tadi tersimpan di Riwayat, dan karena memakai LocalStorage, data tetap
> ada walau halaman di-refresh."

**Aksi:**
1. Buka menu **Riwayat** → tunjukkan daftar transaksi PLN, SPP, dan pulsa tadi.
2. Gunakan **filter kategori** (mis. hanya SPP).
3. Klik salah satu transaksi → tunjukkan **detail/struk**.
4. **Refresh halaman (F5)** → tunjukkan riwayat tetap ada → inilah bukti persistensi LocalStorage.
5. (Opsional) klik **Hapus Riwayat** → tunjukkan **dialog konfirmasi** sebelum menghapus.

---

## Bagian 7 — Penutup (4:40–5:00)

**Narasi:**
> "Demikian demonstrasi NUSA Bayar. Aplikasi ini sepenuhnya client-side, responsif dengan
> prioritas mobile, dan seluruh pembayaran bersifat simulasi. Terima kasih.
> Wassalamualaikum."

**Aksi:** kembali ke Dashboard, perlihatkan statistik yang sudah bertambah.

---

### Checklist rekaman
- [ ] Tampilan mobile terlihat jelas
- [ ] Dark mode didemokan
- [ ] Alur bayar lengkap sampai struk (minimal 1 metode, idealnya VA + QRIS + Teller)
- [ ] Pencegahan bayar ganda ditampilkan
- [ ] Multi-cicilan SPP + total otomatis
- [ ] Deteksi provider otomatis
- [ ] Refresh membuktikan persistensi
- [ ] Durasi ≤ 5 menit
