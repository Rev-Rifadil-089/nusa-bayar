/* =====================================================================
 * NUSA Bayar — Nusantara Smart Payment
 * data.js — Seluruh data dummy aplikasi (client-side, simulasi).
 * Semua data di sini bersifat fiktif untuk keperluan simulasi UAS.
 * ===================================================================== */

/* Dibungkus dalam satu namespace global agar tidak mencemari window. */
const NUSA_DATA = (() => {
  'use strict';

  /* ---- Identitas mahasiswa / pemilik aplikasi (profil simulasi) ---- */
  const PROFIL_DEFAULT = {
    nama: 'Muhammad Revanza Rifadil',
    nim: '231011401952',
    kelas: '07TPLE018',
    email: 'revanza@student.nusabayar.id', // email simulasi, bukan email asli
    saldo: 7500000, // saldo dompet simulasi (Rp)
  };

  /* ---- Daftar bank untuk Virtual Account ---- */
  const BANK = [
    { kode: 'BCA', nama: 'BCA', prefixVa: '39010' },
    { kode: 'BNI', nama: 'BNI', prefixVa: '98810' },
    { kode: 'MANDIRI', nama: 'Mandiri', prefixVa: '88010' },
    { kode: 'BRI', nama: 'BRI', prefixVa: '77770' },
    { kode: 'CIMB', nama: 'CIMB Niaga', prefixVa: '45010' },
    { kode: 'PERMATA', nama: 'Permata', prefixVa: '85110' },
  ];

  /* ---- Lokasi teller / kasir simulasi ---- */
  const LOKASI_TELLER = [
    'Gerai NUSA Point — Mal Nusantara Lt. 1, Jakarta',
    'Loket Mitra NUSA — Jl. Merdeka No. 10, Bandung',
    'Kasir NUSA Swalayan — Jl. Pahlawan No. 45, Surabaya',
    'NUSA Counter — Terminal Pembayaran Kota, Semarang',
  ];

  /* =================================================================
   * A. DATA TAGIHAN
   * Setiap tagihan: id, nama, alamat/periode, pokok, denda, total,
   * jatuhTempo, status ('belum'|'lunas').
   * ================================================================= */

  const TAGIHAN = {
    pln: [
      { id: '512000000011', nama: 'Agus Santoso',     alamat: 'Jl. Melati No. 12, Jakarta Selatan', periode: 'Desember 2026', pokok: 185000, denda: 0,     jatuhTempo: '2026-12-20', status: 'belum' },
      { id: '512000000022', nama: 'Dewi Lestari',     alamat: 'Jl. Kenanga No. 7, Bekasi',          periode: 'Desember 2026', pokok: 342000, denda: 5000,  jatuhTempo: '2026-12-18', status: 'belum' },
      { id: '512000000033', nama: 'Rizky Ananda',     alamat: 'Jl. Cempaka No. 3, Depok',           periode: 'Desember 2026', pokok: 98000,  denda: 0,     jatuhTempo: '2026-12-25', status: 'belum' },
      { id: '512000000044', nama: 'Siti Rahmawati',   alamat: 'Jl. Anggrek No. 21, Tangerang',      periode: 'November 2026', pokok: 210000, denda: 0,     jatuhTempo: '2026-11-20', status: 'lunas' },
      { id: '512000000055', nama: 'Bambang Wijaya',   alamat: 'Jl. Mawar No. 9, Bogor',             periode: 'Desember 2026', pokok: 455000, denda: 10000, jatuhTempo: '2026-12-15', status: 'belum' },
    ],
    pdam: [
      { id: '20250011', nama: 'Hendra Gunawan', alamat: 'Jl. Sudirman No. 4, Jakarta',   periode: 'Desember 2026', pokok: 76000,  denda: 0,    jatuhTempo: '2026-12-22', status: 'belum' },
      { id: '20250022', nama: 'Maya Putri',     alamat: 'Jl. Diponegoro No. 18, Bandung', periode: 'Desember 2026', pokok: 124000, denda: 3000, jatuhTempo: '2026-12-19', status: 'belum' },
      { id: '20250033', nama: 'Joko Prasetyo',  alamat: 'Jl. Gatot Subroto No. 2, Solo',  periode: 'November 2026', pokok: 68000,  denda: 0,    jatuhTempo: '2026-11-21', status: 'lunas' },
    ],
    internet: [
      { id: '880100001', nama: 'Nusantara Net — Fitri H.', alamat: 'Paket Home 50 Mbps', periode: 'Desember 2026', pokok: 325000, denda: 0,     jatuhTempo: '2026-12-20', status: 'belum' },
      { id: '880100002', nama: 'Nusantara Net — Andi P.',  alamat: 'Paket Home 100 Mbps', periode: 'Desember 2026', pokok: 450000, denda: 7500,  jatuhTempo: '2026-12-17', status: 'belum' },
      { id: '880100003', nama: 'Nusantara Net — Lina M.',  alamat: 'Paket Home 30 Mbps', periode: 'November 2026', pokok: 275000, denda: 0,     jatuhTempo: '2026-11-20', status: 'lunas' },
    ],
    event: [
      { id: 'SEM2026A', nama: 'Seminar Nasional Teknologi 2026',   alamat: 'Tiket Reguler · 20 Des 2026', periode: 'Batch 1', pokok: 150000, denda: 0, jatuhTempo: '2026-12-19', status: 'belum' },
      { id: 'WS2026B',  nama: 'Workshop UI/UX Fundamental',        alamat: 'Tiket Mahasiswa · 22 Des 2026', periode: 'Batch 1', pokok: 75000,  denda: 0, jatuhTempo: '2026-12-21', status: 'belum' },
      { id: 'EXPO26C',  nama: 'Nusantara Dev Expo',                alamat: 'Tiket VIP · 28 Des 2026',      periode: 'Batch 2', pokok: 250000, denda: 0, jatuhTempo: '2026-12-27', status: 'belum' },
    ],
  };

  /* Metadata kategori tagihan (label, ikon, aturan validasi nomor). */
  const KATEGORI_TAGIHAN = {
    pln:      { label: 'PLN',           ikon: 'fa-bolt',          minLen: 11, maxLen: 12, numerik: true,  placeholder: 'Contoh: 512000000011' },
    pdam:     { label: 'PDAM',          ikon: 'fa-droplet',       minLen: 8,  maxLen: 10, numerik: true,  placeholder: 'Contoh: 20250011' },
    internet: { label: 'Internet',      ikon: 'fa-wifi',          minLen: 8,  maxLen: 12, numerik: true,  placeholder: 'Contoh: 880100001' },
    event:    { label: 'Seminar/Event', ikon: 'fa-ticket',        minLen: 5,  maxLen: 12, numerik: false, placeholder: 'Contoh: SEM2026A' },
  };

  /* =================================================================
   * B. DATA SPP / BIAYA KULIAH
   * Minimal 3 NIM dummy, tiap mahasiswa 6-8 cicilan.
   * Setiap cicilan: id, noTagihan, deskripsi, semester, nominal, status.
   * ================================================================= */

  const SPP = {
    '231011401952': {
      nama: 'Muhammad Revanza Rifadil',
      prodi: 'Teknik Informatika',
      kelas: '07TPLE018',
      cicilan: [
        { id: 'C-01', noTagihan: 'SPP2024-1952-01', deskripsi: 'SPP Semester 1', semester: 1, nominal: 3500000, status: 'lunas' },
        { id: 'C-02', noTagihan: 'SPP2024-1952-02', deskripsi: 'SPP Semester 2', semester: 2, nominal: 3500000, status: 'lunas' },
        { id: 'C-03', noTagihan: 'SPP2025-1952-03', deskripsi: 'SPP Semester 3', semester: 3, nominal: 3750000, status: 'lunas' },
        { id: 'C-04', noTagihan: 'SPP2025-1952-04', deskripsi: 'SPP Semester 4', semester: 4, nominal: 3750000, status: 'belum' },
        { id: 'C-05', noTagihan: 'SPP2026-1952-05', deskripsi: 'SPP Semester 5', semester: 5, nominal: 4000000, status: 'belum' },
        { id: 'C-06', noTagihan: 'SPP2026-1952-06', deskripsi: 'SPP Semester 6', semester: 6, nominal: 4000000, status: 'belum' },
        { id: 'C-07', noTagihan: 'SPP2026-1952-07', deskripsi: 'Biaya Praktikum Semester 6', semester: 6, nominal: 850000, status: 'belum' },
      ],
    },
    '231011402001': {
      nama: 'Putri Maharani',
      prodi: 'Sistem Informasi',
      kelas: '05SIFP001',
      cicilan: [
        { id: 'C-01', noTagihan: 'SPP2025-2001-01', deskripsi: 'SPP Semester 1', semester: 1, nominal: 3600000, status: 'lunas' },
        { id: 'C-02', noTagihan: 'SPP2025-2001-02', deskripsi: 'SPP Semester 2', semester: 2, nominal: 3600000, status: 'lunas' },
        { id: 'C-03', noTagihan: 'SPP2026-2001-03', deskripsi: 'SPP Semester 3', semester: 3, nominal: 3800000, status: 'belum' },
        { id: 'C-04', noTagihan: 'SPP2026-2001-04', deskripsi: 'SPP Semester 4', semester: 4, nominal: 3800000, status: 'belum' },
        { id: 'C-05', noTagihan: 'SPP2026-2001-05', deskripsi: 'Biaya Kemahasiswaan', semester: 4, nominal: 500000, status: 'belum' },
        { id: 'C-06', noTagihan: 'SPP2026-2001-06', deskripsi: 'Biaya Wisuda (Tahap 1)', semester: 4, nominal: 1250000, status: 'belum' },
      ],
    },
    '221011400777': {
      nama: 'Dimas Aryaputra',
      prodi: 'Teknik Elektro',
      kelas: '07TELP012',
      cicilan: [
        { id: 'C-01', noTagihan: 'SPP2023-0777-01', deskripsi: 'SPP Semester 1', semester: 1, nominal: 3400000, status: 'lunas' },
        { id: 'C-02', noTagihan: 'SPP2023-0777-02', deskripsi: 'SPP Semester 2', semester: 2, nominal: 3400000, status: 'lunas' },
        { id: 'C-03', noTagihan: 'SPP2024-0777-03', deskripsi: 'SPP Semester 3', semester: 3, nominal: 3600000, status: 'lunas' },
        { id: 'C-04', noTagihan: 'SPP2024-0777-04', deskripsi: 'SPP Semester 4', semester: 4, nominal: 3600000, status: 'lunas' },
        { id: 'C-05', noTagihan: 'SPP2025-0777-05', deskripsi: 'SPP Semester 5', semester: 5, nominal: 3800000, status: 'belum' },
        { id: 'C-06', noTagihan: 'SPP2025-0777-06', deskripsi: 'SPP Semester 6', semester: 6, nominal: 3800000, status: 'belum' },
        { id: 'C-07', noTagihan: 'SPP2026-0777-07', deskripsi: 'SPP Semester 7', semester: 7, nominal: 4000000, status: 'belum' },
        { id: 'C-08', noTagihan: 'SPP2026-0777-08', deskripsi: 'Biaya Tugas Akhir', semester: 7, nominal: 2500000, status: 'belum' },
      ],
    },
  };

  /* =================================================================
   * C. PULSA & PAKET DATA
   * ================================================================= */

  /* Deteksi provider dari prefix 4 digit (0 + 3 digit). */
  const PROVIDER = [
    { kode: 'telkomsel', nama: 'Telkomsel',       ikon: 'fa-signal',      warna: '#e60012', prefix: ['0811','0812','0813','0821','0822','0852','0853','0851'] },
    { kode: 'xl',        nama: 'XL Axiata',        ikon: 'fa-signal',      warna: '#0066b3', prefix: ['0817','0818','0819','0859','0877','0878'] },
    { kode: 'indosat',   nama: 'Indosat Ooredoo',  ikon: 'fa-signal',      warna: '#ffd400', prefix: ['0814','0815','0816','0855','0856','0857','0858'] },
    { kode: 'tri',       nama: 'Tri (3)',          ikon: 'fa-signal',      warna: '#ec008c', prefix: ['0895','0896','0897','0898','0899'] },
    { kode: 'smartfren', nama: 'Smartfren',        ikon: 'fa-signal',      warna: '#e2231a', prefix: ['0881','0882','0883','0884','0885','0886','0887','0888','0889'] },
    { kode: 'axis',      nama: 'Axis',             ikon: 'fa-signal',      warna: '#652d86', prefix: ['0831','0832','0833','0838'] },
  ];

  /* Nominal pulsa (harga = nominal + biaya admin kecil). */
  const PULSA = [
    { nominal: 10000,  harga: 11500 },
    { nominal: 25000,  harga: 26500 },
    { nominal: 50000,  harga: 51000 },
    { nominal: 100000, harga: 100500 },
    { nominal: 200000, harga: 199000 },
  ];

  /* Paket data simulasi. */
  const PAKET_DATA = [
    { id: 'PD-1', nama: 'Mini',      kuota: '2 GB',   masaAktif: '7 hari',  harga: 15000 },
    { id: 'PD-2', nama: 'Hemat',     kuota: '5 GB',   masaAktif: '30 hari', harga: 35000 },
    { id: 'PD-3', nama: 'Reguler',   kuota: '12 GB',  masaAktif: '30 hari', harga: 60000 },
    { id: 'PD-4', nama: 'Produktif', kuota: '25 GB',  masaAktif: '30 hari', harga: 95000 },
    { id: 'PD-5', nama: 'Unlimited', kuota: '50 GB+', masaAktif: '30 hari', harga: 150000 },
  ];

  /* ---- Promo banner dashboard ---- */
  const PROMO = [
    { judul: 'Cashback 20% Pulsa', sub: 'Maks Rp10.000 untuk pengisian pertama', ikon: 'fa-gift' },
    { judul: 'Bayar SPP Tanpa Admin', sub: 'Khusus pembayaran via Virtual Account', ikon: 'fa-graduation-cap' },
    { judul: 'Gratis Biaya PDAM', sub: 'Setiap transaksi di atas Rp100.000', ikon: 'fa-droplet' },
  ];

  /* ---- Label kategori untuk riwayat ---- */
  const LABEL_KATEGORI = {
    pln: 'PLN', pdam: 'PDAM', internet: 'Internet', event: 'Seminar/Event',
    spp: 'Biaya Kuliah', pulsa: 'Pulsa', paket: 'Paket Data',
  };

  return {
    PROFIL_DEFAULT, BANK, LOKASI_TELLER,
    TAGIHAN, KATEGORI_TAGIHAN, SPP,
    PROVIDER, PULSA, PAKET_DATA,
    PROMO, LABEL_KATEGORI,
  };
})();
