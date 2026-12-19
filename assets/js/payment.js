/* =====================================================================
 * NUSA Bayar — payment.js
 * Mesin pembayaran bersama: pilih metode (VA / QRIS / Teller),
 * tampilkan instruksi, konfirmasi simulasi, buat transaksi, cetak bukti.
 *
 * Dipakai oleh: Bayar Tagihan, SPP, Pulsa & Paket Data.
 * ===================================================================== */

const NUSA_PAY = (() => {
  'use strict';

  let countdownTimer = null;
  let sudahDiproses = false; // guard anti pembayaran ganda dalam satu sesi modal

  /* Hapus overlay pembayaran aktif. */
  function tutupOverlay() {
    if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
    const ov = NUSA.el('#pay-overlay');
    if (ov) {
      ov.classList.remove('pay-overlay--show');
      setTimeout(() => ov.remove(), 220);
    }
    document.removeEventListener('keydown', onEsc);
  }
  function onEsc(e) { if (e.key === 'Escape') tutupOverlay(); }

  /* ------------------------------------------------------------------
   * mulai(konteks)
   * konteks = {
   *   kategori, serviceLabel, target, detailHTML, items, amount,
   *   extra, cekGanda(), onBerhasil(trx), onSelesai()
   * }
   * ------------------------------------------------------------------ */
  function mulai(konteks) {
    // Cegah pembayaran ganda sebelum mulai.
    if (typeof konteks.cekGanda === 'function' && konteks.cekGanda()) {
      NUSA.toast('Tagihan ini sudah lunas dan tidak dapat dibayar ulang.', 'warning');
      return;
    }
    sudahDiproses = false;

    const host = NUSA.el('#pay-host');
    const overlay = NUSA.buat('div', { class: 'pay-overlay', id: 'pay-overlay' });
    const sheet = NUSA.buat('div', { class: 'pay-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Pembayaran' });
    overlay.appendChild(sheet);
    host.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('pay-overlay--show'));
    document.addEventListener('keydown', onEsc);
    overlay.addEventListener('click', e => { if (e.target === overlay) tutupOverlay(); });

    langkahMetode(sheet, konteks);
  }

  /* ---------- Langkah 1: pilih metode ---------- */
  function langkahMetode(sheet, konteks) {
    const bankBtns = NUSA_DATA.BANK.map(b =>
      '<button class="pay-bank" data-bank="' + b.kode + '">' +
        '<span class="pay-bank__nama">' + NUSA.esc(b.nama) + '</span>' +
        '<i class="fa-solid fa-chevron-right"></i></button>'
    ).join('');

    sheet.innerHTML =
      header('Pilih Metode Pembayaran') +
      '<div class="pay-body">' +
        ringkasan(konteks) +
        '<div class="pay-methods">' +
          '<div class="pay-method-group">' +
            '<p class="pay-method-title"><i class="fa-solid fa-building-columns"></i> Virtual Account</p>' +
            '<div class="pay-banks">' + bankBtns + '</div>' +
          '</div>' +
          '<button class="pay-method pay-method--qris" data-metode="qris">' +
            '<i class="fa-solid fa-qrcode"></i><span>QRIS</span><small>Scan & bayar instan</small></button>' +
          '<button class="pay-method pay-method--teller" data-metode="teller">' +
            '<i class="fa-solid fa-store"></i><span>Teller / Kasir</span><small>Bayar di gerai mitra</small></button>' +
        '</div>' +
      '</div>';

    sheet.querySelector('.pay-close').addEventListener('click', tutupOverlay);
    NUSA.els('.pay-bank', sheet).forEach(btn =>
      btn.addEventListener('click', () => langkahVA(sheet, konteks, btn.dataset.bank)));
    sheet.querySelector('[data-metode="qris"]').addEventListener('click', () => langkahQRIS(sheet, konteks));
    sheet.querySelector('[data-metode="teller"]').addEventListener('click', () => langkahTeller(sheet, konteks));
  }

  /* ---------- Langkah 2a: Virtual Account ---------- */
  function langkahVA(sheet, konteks, kodeBank) {
    const bank = NUSA_DATA.BANK.find(b => b.kode === kodeBank);
    const va = NUSA.nomorVA(bank.prefixVa);

    sheet.innerHTML =
      header('Virtual Account ' + bank.nama) +
      '<div class="pay-body">' +
        ringkasan(konteks) +
        '<div class="pay-va">' +
          '<p class="pay-va__label">Nomor Virtual Account</p>' +
          '<div class="pay-va__num"><span id="va-number">' + va + '</span>' +
            '<button class="btn btn--sm btn--ghost" id="btn-salin-va"><i class="fa-solid fa-copy"></i> Salin</button></div>' +
          '<p class="pay-va__bank">a.n. NUSA Bayar — ' + NUSA.esc(bank.nama) + '</p>' +
        '</div>' +
        instruksiVA(bank.nama) +
      '</div>' +
      footerKonfirmasi(konteks.amount);

    pasangNavigasi(sheet, konteks, () => prosesPembayaran(sheet, konteks, {
      metode: 'va', metodeLabel: 'Virtual Account ' + bank.nama, metodeDetail: 'VA ' + va,
    }));
    sheet.querySelector('#btn-salin-va').addEventListener('click', () => NUSA.salin(va));
  }

  /* ---------- Langkah 2b: QRIS ---------- */
  function langkahQRIS(sheet, konteks) {
    sheet.innerHTML =
      header('Pembayaran QRIS') +
      '<div class="pay-body">' +
        ringkasan(konteks) +
        '<div class="pay-qris">' +
          '<div class="pay-qris__canvas" id="qris-canvas"></div>' +
          '<p class="pay-qris__note">Simulasi. QR ini <strong>tidak</strong> menerima pembayaran sungguhan.</p>' +
          '<div class="pay-qris__timer">Berlaku: <span id="qris-countdown">05:00</span></div>' +
          '<p class="pay-qris__status" id="qris-status">Menunggu pembayaran…</p>' +
        '</div>' +
      '</div>' +
      footerKonfirmasi(konteks.amount, 'Konfirmasi Pembayaran (Simulasi)');

    // Render QR code (payload simulasi).
    const payload = 'NUSABAYAR|SIMULASI|' + (konteks.kategori || '') + '|' +
      (konteks.target || '') + '|' + konteks.amount + '|' + NUSA.idTransaksi();
    try {
      // qrcode.js (davidshimjs) global: QRCode
      new QRCode(sheet.querySelector('#qris-canvas'), {
        text: payload, width: 192, height: 192,
        colorDark: '#0f766e', colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M,
      });
    } catch (e) {
      sheet.querySelector('#qris-canvas').innerHTML =
        '<div class="pay-qris__fallback"><i class="fa-solid fa-qrcode"></i><p>QR gagal dibuat</p></div>';
    }

    // Countdown 5 menit.
    let sisa = 5 * 60;
    const elCd = sheet.querySelector('#qris-countdown');
    const elStatus = sheet.querySelector('#qris-status');
    const btnKonfirm = sheet.querySelector('#pay-konfirmasi');
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(() => {
      sisa--;
      const m = String(Math.floor(sisa / 60)).padStart(2, '0');
      const d = String(sisa % 60).padStart(2, '0');
      elCd.textContent = m + ':' + d;
      if (sisa <= 0) {
        clearInterval(countdownTimer); countdownTimer = null;
        elCd.textContent = '00:00';
        elStatus.textContent = 'QRIS kedaluwarsa. Ulangi pembayaran.';
        elStatus.classList.add('pay-qris__status--expired');
        if (btnKonfirm) { btnKonfirm.disabled = true; }
      }
    }, 1000);

    pasangNavigasi(sheet, konteks, () => {
      if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
      prosesPembayaran(sheet, konteks, {
        metode: 'qris', metodeLabel: 'QRIS', metodeDetail: 'QRIS NUSA Bayar',
      });
    });
  }

  /* ---------- Langkah 2c: Teller / Kasir ---------- */
  function langkahTeller(sheet, konteks) {
    const kode = NUSA.kodeTeller();
    const lokasi = NUSA_DATA.LOKASI_TELLER;
    const batas = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 jam

    sheet.innerHTML =
      header('Bayar via Teller / Kasir') +
      '<div class="pay-body">' +
        ringkasan(konteks) +
        '<div class="pay-teller">' +
          '<p class="pay-va__label">Kode Pembayaran</p>' +
          '<div class="pay-va__num"><span id="teller-kode">' + kode + '</span>' +
            '<button class="btn btn--sm btn--ghost" id="btn-salin-teller"><i class="fa-solid fa-copy"></i> Salin</button></div>' +
          '<p class="pay-teller__batas"><i class="fa-regular fa-clock"></i> Bayar sebelum ' + NUSA.tanggalWaktu(batas) + '</p>' +
          '<p class="pay-method-title" style="margin-top:14px"><i class="fa-solid fa-location-dot"></i> Lokasi kasir mitra</p>' +
          '<ul class="pay-teller__lokasi">' + lokasi.map(l => '<li>' + NUSA.esc(l) + '</li>').join('') + '</ul>' +
          '<ol class="pay-instruksi"><li>Tunjukkan kode pembayaran ke kasir mitra NUSA.</li>' +
          '<li>Sebutkan nominal tagihan dan lakukan pembayaran.</li>' +
          '<li>Simpan struk dari kasir sebagai bukti.</li></ol>' +
        '</div>' +
      '</div>' +
      footerKonfirmasi(konteks.amount, 'Konfirmasi Pembayaran (Simulasi)');

    pasangNavigasi(sheet, konteks, () => prosesPembayaran(sheet, konteks, {
      metode: 'teller', metodeLabel: 'Teller / Kasir', metodeDetail: 'Kode ' + kode,
    }));
    sheet.querySelector('#btn-salin-teller').addEventListener('click', () => NUSA.salin(kode));
  }

  /* ---------- Proses pembayaran → buat transaksi → bukti ---------- */
  async function prosesPembayaran(sheet, konteks, metodeInfo) {
    // Guard anti double submit.
    if (sudahDiproses) return;
    // Cek ulang status ganda tepat sebelum commit.
    if (typeof konteks.cekGanda === 'function' && konteks.cekGanda()) {
      NUSA.toast('Tagihan sudah lunas. Pembayaran dibatalkan.', 'warning');
      tutupOverlay();
      return;
    }
    sudahDiproses = true;

    NUSA.loading(true, 'Memproses pembayaran…');
    await NUSA.tunggu(900 + Math.random() * 600); // 0,9–1,5 dtk

    // Bangun objek transaksi — hanya dibuat SETELAH konfirmasi sukses.
    const trx = Object.assign({
      id: NUSA.idTransaksi(),
      tanggal: new Date().toISOString(),
      kategori: konteks.kategori,
      layanan: konteks.serviceLabel,
      target: konteks.target,
      deskripsi: konteks.deskripsi || konteks.serviceLabel,
      items: konteks.items || null,
      nominal: konteks.amount,
      metode: metodeInfo.metode,
      metodeLabel: metodeInfo.metodeLabel,
      metodeDetail: metodeInfo.metodeDetail,
      status: 'berhasil',
    }, konteks.extra || {});

    // 1) Tandai domain lunas (mencegah bayar ulang) — milik fitur pemanggil.
    if (typeof konteks.onBerhasil === 'function') konteks.onBerhasil(trx);
    // 2) Simpan transaksi ke LocalStorage.
    NUSA_STORE.tambahTransaksi(trx);

    NUSA.loading(false);
    NUSA.toast('Pembayaran berhasil!', 'sukses');
    langkahBukti(sheet, trx);

    // Refresh tampilan terkait (dashboard, riwayat, dsb.).
    if (typeof konteks.onSelesai === 'function') konteks.onSelesai(trx);
  }

  /* ---------- Langkah 3: bukti pembayaran ---------- */
  function langkahBukti(sheet, trx) {
    sheet.innerHTML =
      '<div class="pay-head pay-head--sukses">' +
        '<div class="pay-success-badge"><i class="fa-solid fa-check"></i></div>' +
        '<h3>Pembayaran Berhasil</h3>' +
        '<button class="pay-close" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button>' +
      '</div>' +
      '<div class="pay-body" id="struk-area">' + strukHTML(trx) + '</div>' +
      '<div class="pay-foot">' +
        '<button class="btn btn--ghost" id="btn-cetak"><i class="fa-solid fa-print"></i> Cetak Struk</button>' +
        '<button class="btn btn--primary" id="btn-selesai">Selesai</button>' +
      '</div>';

    sheet.querySelector('.pay-close').addEventListener('click', tutupOverlay);
    sheet.querySelector('#btn-selesai').addEventListener('click', tutupOverlay);
    sheet.querySelector('#btn-cetak').addEventListener('click', () => cetakStruk(trx));
  }

  /* HTML struk/bukti — dipakai di overlay dan di riwayat. */
  function strukHTML(trx) {
    let itemBaris = '';
    if (trx.items && trx.items.length) {
      itemBaris = '<div class="struk__items">' +
        trx.items.map(it => '<div class="struk__item"><span>' + NUSA.esc(it.deskripsi) +
          '</span><span>' + NUSA.rupiah(it.nominal) + '</span></div>').join('') +
        '</div>';
    }
    return '<div class="struk" id="struk-print">' +
      '<div class="struk__brand"><span class="struk__logo">N</span>' +
        '<div><strong>NUSA Bayar</strong><small>Nusantara Smart Payment</small></div></div>' +
      '<div class="struk__status"><i class="fa-solid fa-circle-check"></i> Transaksi Berhasil</div>' +
      baris('ID Transaksi', trx.id) +
      baris('Tanggal', NUSA.tanggalWaktu(trx.tanggal)) +
      baris('Layanan', trx.layanan) +
      baris('Tujuan / No.', trx.target) +
      (trx.deskripsi && trx.deskripsi !== trx.layanan ? baris('Keterangan', trx.deskripsi) : '') +
      itemBaris +
      baris('Metode', trx.metodeLabel) +
      baris('Detail', trx.metodeDetail) +
      '<div class="struk__total"><span>Total Bayar</span><strong>' + NUSA.rupiah(trx.nominal) + '</strong></div>' +
      '<p class="struk__note">Bukti ini adalah simulasi untuk keperluan tugas UAS. Tidak berlaku sebagai bukti pembayaran resmi.</p>' +
      '</div>';
  }
  function baris(label, nilai) {
    return '<div class="struk__row"><span>' + NUSA.esc(label) + '</span><span>' + NUSA.esc(nilai) + '</span></div>';
  }

  /* Cetak struk via window.print pada dokumen terisolasi. */
  function cetakStruk(trx) {
    const w = window.open('', '_blank', 'width=420,height=640');
    if (!w) { NUSA.toast('Popup diblokir browser. Izinkan popup untuk mencetak.', 'warning'); return; }
    w.document.write(
      '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Struk ' + trx.id + '</title>' +
      '<style>' + gayaCetak() + '</style></head><body>' + strukHTML(trx) +
      '</body></html>');
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 350);
  }

  function gayaCetak() {
    return 'body{font-family:system-ui,Segoe UI,Roboto,sans-serif;background:#fff;color:#111;padding:16px;}' +
      '.struk{max-width:360px;margin:0 auto;border:1px dashed #94a3b8;border-radius:12px;padding:18px;}' +
      '.struk__brand{display:flex;gap:10px;align-items:center;margin-bottom:10px;}' +
      '.struk__logo{width:34px;height:34px;border-radius:9px;background:#0f766e;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;}' +
      '.struk__brand small{display:block;color:#64748b;font-size:11px;}' +
      '.struk__status{color:#0f766e;font-weight:700;margin:8px 0 12px;}' +
      '.struk__row{display:flex;justify-content:space-between;gap:12px;font-size:13px;padding:4px 0;border-bottom:1px dotted #e2e8f0;}' +
      '.struk__row span:first-child{color:#64748b;}' +
      '.struk__item{display:flex;justify-content:space-between;font-size:12px;padding:3px 0;}' +
      '.struk__total{display:flex;justify-content:space-between;margin-top:12px;padding-top:10px;border-top:2px solid #0f766e;font-size:15px;}' +
      '.struk__total strong{color:#0f766e;}' +
      '.struk__note{margin-top:12px;font-size:10px;color:#94a3b8;line-height:1.4;}';
  }

  /* ---------- Potongan HTML bersama ---------- */
  function header(judul) {
    return '<div class="pay-head"><h3>' + NUSA.esc(judul) + '</h3>' +
      '<button class="pay-close" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>';
  }
  function ringkasan(konteks) {
    return '<div class="pay-ringkas">' +
      '<div class="pay-ringkas__row"><span>' + NUSA.esc(konteks.serviceLabel) + '</span>' +
      '<strong>' + NUSA.rupiah(konteks.amount) + '</strong></div>' +
      '<small>' + NUSA.esc(konteks.target || '') + '</small>' +
      (konteks.detailHTML || '') + '</div>';
  }
  function instruksiVA(namaBank) {
    return '<ol class="pay-instruksi">' +
      '<li>Buka aplikasi m-Banking / ATM ' + NUSA.esc(namaBank) + '.</li>' +
      '<li>Pilih menu Transfer → Virtual Account.</li>' +
      '<li>Masukkan nomor Virtual Account di atas.</li>' +
      '<li>Periksa nominal, lalu konfirmasi pembayaran.</li></ol>';
  }
  function footerKonfirmasi(amount, labelBtn) {
    return '<div class="pay-foot">' +
      '<button class="btn btn--ghost" id="pay-kembali">Kembali</button>' +
      '<button class="btn btn--primary" id="pay-konfirmasi">' +
        (labelBtn || 'Saya Sudah Bayar') + ' · ' + NUSA.rupiah(amount) + '</button></div>';
  }
  function pasangNavigasi(sheet, konteks, onKonfirmasi) {
    sheet.querySelector('.pay-close').addEventListener('click', tutupOverlay);
    const back = sheet.querySelector('#pay-kembali');
    if (back) back.addEventListener('click', () => langkahMetode(sheet, konteks));
    const ok = sheet.querySelector('#pay-konfirmasi');
    if (ok) ok.addEventListener('click', onKonfirmasi);
  }

  return { mulai, strukHTML, cetakStruk };
})();
