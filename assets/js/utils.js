/* =====================================================================
 * NUSA Bayar — utils.js
 * Fungsi bantu umum: format, validasi, DOM, toast, modal, loading.
 * ===================================================================== */

const NUSA = (() => {
  'use strict';

  /* ---------- Format ---------- */
  function rupiah(n) {
    const angka = Number(n) || 0;
    return 'Rp' + angka.toLocaleString('id-ID');
  }

  function tanggalPanjang(iso) {
    const d = (iso instanceof Date) ? iso : new Date(iso);
    if (isNaN(d)) return '-';
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function tanggalWaktu(iso) {
    const d = (iso instanceof Date) ? iso : new Date(iso);
    if (isNaN(d)) return '-';
    return d.toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }) + ' WIB';
  }

  /* ---------- Generator ID ---------- */
  function idTransaksi() {
    const d = new Date();
    const tgl = '' + d.getFullYear() +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0');
    const rnd = Math.floor(100000 + Math.random() * 900000);
    return 'NB' + tgl + rnd;
  }

  /* Nomor VA unik: prefix bank + 11 digit acak dari waktu+random. */
  function nomorVA(prefixBank) {
    const base = (Date.now().toString().slice(-7)) +
      String(Math.floor(1000 + Math.random() * 9000));
    return (prefixBank || '00000') + base;
  }

  function kodeTeller() {
    const rnd = Math.floor(100000000 + Math.random() * 900000000);
    return 'TLR-' + rnd;
  }

  /* ---------- Validasi ---------- */
  function hanyaAngka(str) { return /^[0-9]+$/.test(str); }
  function alfanumerik(str) { return /^[A-Za-z0-9]+$/.test(str); }

  /* Validasi nomor pelanggan sesuai metadata kategori. */
  function validasiNoPelanggan(kategori, nomor) {
    const meta = NUSA_DATA.KATEGORI_TAGIHAN[kategori];
    if (!meta) return { ok: false, pesan: 'Kategori tidak dikenal.' };
    const n = (nomor || '').trim();
    if (!n) return { ok: false, pesan: 'Nomor pelanggan tidak boleh kosong.' };
    if (meta.numerik && !hanyaAngka(n)) {
      return { ok: false, pesan: 'Nomor ' + meta.label + ' hanya boleh berisi angka.' };
    }
    if (!meta.numerik && !alfanumerik(n)) {
      return { ok: false, pesan: 'Kode hanya boleh huruf dan angka.' };
    }
    if (n.length < meta.minLen || n.length > meta.maxLen) {
      return { ok: false, pesan: 'Panjang nomor harus ' + meta.minLen + '–' + meta.maxLen + ' karakter.' };
    }
    return { ok: true, nomor: n };
  }

  /* Validasi nomor HP: diawali 08, 10–13 digit, hanya angka. */
  function validasiNoHP(nomor) {
    const n = (nomor || '').trim();
    if (!n) return { ok: false, pesan: 'Nomor HP tidak boleh kosong.' };
    if (!hanyaAngka(n)) return { ok: false, pesan: 'Nomor HP hanya boleh berisi angka.' };
    if (!n.startsWith('08')) return { ok: false, pesan: 'Nomor HP harus diawali 08.' };
    if (n.length < 10 || n.length > 13) return { ok: false, pesan: 'Nomor HP harus 10–13 digit.' };
    return { ok: true, nomor: n };
  }

  /* Deteksi provider dari prefix 4 digit nomor HP. */
  function deteksiProvider(nomor) {
    const p4 = (nomor || '').substring(0, 4);
    return NUSA_DATA.PROVIDER.find(pr => pr.prefix.includes(p4)) || null;
  }

  /* ---------- DOM helper ---------- */
  function el(sel, root) { return (root || document).querySelector(sel); }
  function els(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

  /* Buat elemen dengan atribut & anak. */
  function buat(tag, attrs, html) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(k => {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'dataset') Object.assign(node.dataset, attrs[k]);
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (html !== undefined) node.innerHTML = html;
    return node;
  }

  /* Escape HTML untuk mencegah injeksi dari input pengguna. */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ---------- Toast notification ---------- */
  let toastTimer = null;
  function toast(pesan, tipe) {
    tipe = tipe || 'info'; // info | sukses | error | warning
    const host = el('#toast-host');
    if (!host) return;
    const ikon = { sukses: 'fa-circle-check', error: 'fa-circle-xmark', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' }[tipe] || 'fa-circle-info';
    const t = buat('div', { class: 'toast toast--' + tipe, role: 'status' },
      '<i class="fa-solid ' + ikon + '"></i><span>' + esc(pesan) + '</span>');
    host.appendChild(t);
    requestAnimationFrame(() => t.classList.add('toast--show'));
    setTimeout(() => {
      t.classList.remove('toast--show');
      setTimeout(() => t.remove(), 300);
    }, 3200);
  }

  /* ---------- Loading overlay global ---------- */
  function loading(tampil, teks) {
    const ov = el('#loading-overlay');
    if (!ov) return;
    el('#loading-text').textContent = teks || 'Memproses…';
    ov.classList.toggle('is-active', !!tampil);
    ov.setAttribute('aria-hidden', tampil ? 'false' : 'true');
  }

  /* ---------- Modal ---------- */
  /* opsi: { judul, isiHTML, tombolOk, tombolBatal, onOk, onBatal, lebar } */
  function modal(opsi) {
    opsi = opsi || {};
    const host = el('#modal-host');
    if (!host) return;

    const overlay = buat('div', { class: 'modal-overlay' });
    const kotak = buat('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': opsi.judul || 'Dialog' });
    if (opsi.lebar) kotak.style.maxWidth = opsi.lebar;

    const adaBatal = opsi.tombolBatal !== false;
    kotak.innerHTML =
      '<div class="modal__head"><h3 class="modal__title">' + esc(opsi.judul || '') + '</h3>' +
      '<button class="modal__close" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>' +
      '<div class="modal__body">' + (opsi.isiHTML || '') + '</div>' +
      '<div class="modal__foot">' +
      (adaBatal ? '<button class="btn btn--ghost" data-act="batal">' + esc(opsi.tombolBatal || 'Batal') + '</button>' : '') +
      '<button class="btn btn--primary" data-act="ok">' + esc(opsi.tombolOk || 'OK') + '</button>' +
      '</div>';

    overlay.appendChild(kotak);
    host.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('modal-overlay--show'));

    function tutup() {
      overlay.classList.remove('modal-overlay--show');
      setTimeout(() => overlay.remove(), 220);
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') { tutup(); if (opsi.onBatal) opsi.onBatal(); } }
    document.addEventListener('keydown', onKey);

    kotak.querySelector('.modal__close').addEventListener('click', () => { tutup(); if (opsi.onBatal) opsi.onBatal(); });
    overlay.addEventListener('click', e => { if (e.target === overlay) { tutup(); if (opsi.onBatal) opsi.onBatal(); } });

    const btnOk = kotak.querySelector('[data-act="ok"]');
    btnOk.addEventListener('click', () => {
      const lanjut = opsi.onOk ? opsi.onOk(kotak) : undefined;
      if (lanjut !== false) tutup();
    });
    const btnBatal = kotak.querySelector('[data-act="batal"]');
    if (btnBatal) btnBatal.addEventListener('click', () => { tutup(); if (opsi.onBatal) opsi.onBatal(); });

    setTimeout(() => btnOk.focus(), 60);
    return { tutup, kotak };
  }

  /* Dialog konfirmasi ringkas (Promise<boolean>). */
  function konfirmasi(judul, pesanHTML, opsi) {
    opsi = opsi || {};
    return new Promise(resolve => {
      modal({
        judul: judul,
        isiHTML: '<p>' + pesanHTML + '</p>',
        tombolOk: opsi.tombolOk || 'Ya, lanjutkan',
        tombolBatal: opsi.tombolBatal || 'Batal',
        onOk: () => resolve(true),
        onBatal: () => resolve(false),
      });
    });
  }

  /* ---------- Salin ke clipboard ---------- */
  function salin(teks) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(teks)
        .then(() => { toast('Berhasil disalin', 'sukses'); return true; })
        .catch(() => { fallbackSalin(teks); return true; });
    }
    fallbackSalin(teks);
    return Promise.resolve(true);
  }
  function fallbackSalin(teks) {
    const ta = buat('textarea');
    ta.value = teks; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('Berhasil disalin', 'sukses'); }
    catch (e) { toast('Gagal menyalin', 'error'); }
    ta.remove();
  }

  /* Delay util untuk simulasi loading. */
  function tunggu(ms) { return new Promise(r => setTimeout(r, ms)); }

  return {
    rupiah, tanggalPanjang, tanggalWaktu,
    idTransaksi, nomorVA, kodeTeller,
    hanyaAngka, alfanumerik, validasiNoPelanggan, validasiNoHP, deteksiProvider,
    el, els, buat, esc,
    toast, loading, modal, konfirmasi, salin, tunggu,
  };
})();
