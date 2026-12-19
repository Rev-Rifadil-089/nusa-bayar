/* =====================================================================
 * NUSA Bayar — storage.js
 * Lapisan utilitas LocalStorage yang aman: menangani data kosong,
 * JSON rusak, dan menjaga key tetap konsisten.
 * ===================================================================== */

const NUSA_STORE = (() => {
  'use strict';

  /* Key LocalStorage — terpusat agar konsisten dan tidak typo. */
  const KEY = {
    TRANSAKSI: 'nusa_transactions',
    PROFIL: 'nusa_user',
    TEMA: 'nusa_theme',
    TAGIHAN_LUNAS: 'nusa_bills_paid', // id tagihan yang sudah dibayar
    SPP_LUNAS: 'nusa_spp_paid',       // "nim::idCicilan" yang sudah dibayar
  };

  /* Cek ketersediaan LocalStorage (mode privat bisa memblokir). */
  function tersedia() {
    try {
      const t = '__nusa_test__';
      localStorage.setItem(t, '1');
      localStorage.removeItem(t);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* Baca & parse JSON dengan fallback bila kosong atau rusak. */
  function baca(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null || raw === undefined || raw === '') return fallback;
      const data = JSON.parse(raw);
      return (data === null || data === undefined) ? fallback : data;
    } catch (e) {
      // JSON rusak → kembalikan fallback, jangan sampai aplikasi crash.
      console.warn('[NUSA_STORE] Data rusak pada key "' + key + '", memakai nilai default.', e);
      return fallback;
    }
  }

  /* Tulis nilai sebagai JSON. Mengembalikan true bila berhasil. */
  function tulis(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('[NUSA_STORE] Gagal menyimpan key "' + key + '".', e);
      return false;
    }
  }

  function hapus(key) {
    try { localStorage.removeItem(key); return true; }
    catch (e) { return false; }
  }

  /* ---------- Transaksi ---------- */
  function getTransaksi() {
    const data = baca(KEY.TRANSAKSI, []);
    return Array.isArray(data) ? data : [];
  }
  function simpanTransaksi(list) {
    return tulis(KEY.TRANSAKSI, Array.isArray(list) ? list : []);
  }
  function tambahTransaksi(trx) {
    const list = getTransaksi();
    list.unshift(trx); // terbaru di atas
    simpanTransaksi(list);
    return trx;
  }
  function hapusSemuaTransaksi() {
    // Hanya menghapus riwayat transaksi, TIDAK menyentuh preferensi lain.
    return simpanTransaksi([]);
  }

  /* ---------- Profil pengguna ---------- */
  function getProfil() {
    const p = baca(KEY.PROFIL, null);
    if (!p || typeof p !== 'object') {
      // inisialisasi dari default lalu simpan
      const def = Object.assign({}, NUSA_DATA.PROFIL_DEFAULT);
      tulis(KEY.PROFIL, def);
      return def;
    }
    // lengkapi field yang mungkin hilang
    return Object.assign({}, NUSA_DATA.PROFIL_DEFAULT, p);
  }
  function simpanProfil(profil) {
    return tulis(KEY.PROFIL, profil);
  }

  /* ---------- Tema ---------- */
  function getTema() {
    const t = baca(KEY.TEMA, null);
    return (t === 'dark' || t === 'light') ? t : null;
  }
  function simpanTema(tema) {
    return tulis(KEY.TEMA, tema);
  }

  /* ---------- Status lunas tagihan ---------- */
  function getTagihanLunas() {
    const d = baca(KEY.TAGIHAN_LUNAS, []);
    return Array.isArray(d) ? d : [];
  }
  function tandaiTagihanLunas(id) {
    const d = getTagihanLunas();
    if (!d.includes(id)) { d.push(id); tulis(KEY.TAGIHAN_LUNAS, d); }
    return d;
  }
  function isTagihanLunas(id) {
    return getTagihanLunas().includes(id);
  }

  /* ---------- Status lunas SPP (per cicilan) ---------- */
  function keySpp(nim, idCicilan) { return nim + '::' + idCicilan; }
  function getSppLunas() {
    const d = baca(KEY.SPP_LUNAS, []);
    return Array.isArray(d) ? d : [];
  }
  function tandaiSppLunas(nim, idCicilan) {
    const d = getSppLunas();
    const k = keySpp(nim, idCicilan);
    if (!d.includes(k)) { d.push(k); tulis(KEY.SPP_LUNAS, d); }
    return d;
  }
  function isSppLunas(nim, idCicilan) {
    return getSppLunas().includes(keySpp(nim, idCicilan));
  }

  return {
    KEY, tersedia, baca, tulis, hapus,
    getTransaksi, simpanTransaksi, tambahTransaksi, hapusSemuaTransaksi,
    getProfil, simpanProfil,
    getTema, simpanTema,
    getTagihanLunas, tandaiTagihanLunas, isTagihanLunas,
    getSppLunas, tandaiSppLunas, isSppLunas,
  };
})();
