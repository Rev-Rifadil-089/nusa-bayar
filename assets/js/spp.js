/* =====================================================================
 * NUSA Bayar — spp.js
 * Fitur Biaya Kuliah / SPP: cari NIM, daftar cicilan, pilih beberapa,
 * kalkulasi total, bayar sekaligus. Status lunas persisten & tak bisa
 * dibayar ulang.
 * ===================================================================== */

const NUSA_SPP = (() => {
  'use strict';

  let nimAktif = null; // NIM yang sedang ditampilkan

  /* Ambil data mahasiswa + status lunas terbaru (gabung data statis + storage). */
  function ambilMahasiswa(nim) {
    const m = NUSA_DATA.SPP[nim];
    if (!m) return null;
    const cicilan = m.cicilan.map(c => ({
      ...c,
      status: (c.status === 'lunas' || NUSA_STORE.isSppLunas(nim, c.id)) ? 'lunas' : 'belum',
    }));
    return { ...m, nim, cicilan };
  }

  /* Render kerangka view SPP ke container. */
  function render(container) {
    container.innerHTML =
      '<div class="section-head"><h2><i class="fa-solid fa-graduation-cap"></i> Biaya Kuliah / SPP</h2>' +
      '<p class="section-sub">Cari data mahasiswa berdasarkan NIM lalu bayar cicilan.</p></div>' +
      '<form class="card form-cari" id="spp-form" novalidate>' +
        '<label class="field"><span class="field__label">NIM Mahasiswa</span>' +
          '<input type="text" id="spp-nim" class="input" inputmode="numeric" autocomplete="off" ' +
            'placeholder="Contoh: 231011401952" aria-describedby="spp-nim-err">' +
          '<small class="field__err" id="spp-nim-err" role="alert"></small></label>' +
        '<button type="submit" class="btn btn--primary btn--block"><i class="fa-solid fa-magnifying-glass"></i> Cari Data</button>' +
        '<p class="hint">Coba NIM: <button type="button" class="chip" data-nim="231011401952">231011401952</button>' +
          '<button type="button" class="chip" data-nim="231011402001">231011402001</button>' +
          '<button type="button" class="chip" data-nim="221011400777">221011400777</button></p>' +
      '</form>' +
      '<div id="spp-hasil" class="spp-hasil"></div>';

    const form = NUSA.el('#spp-form', container);
    const input = NUSA.el('#spp-nim', container);

    form.addEventListener('submit', e => { e.preventDefault(); cari(container, input.value); });
    NUSA.els('.chip', container).forEach(ch =>
      ch.addEventListener('click', () => { input.value = ch.dataset.nim; cari(container, ch.dataset.nim); }));

    // Jika sebelumnya ada NIM aktif, tampilkan lagi (kembali dari section lain).
    if (nimAktif) { input.value = nimAktif; tampilHasil(container, nimAktif); }
  }

  /* Cari NIM dengan loading + validasi. */
  async function cari(container, nimRaw) {
    const nim = (nimRaw || '').trim();
    const err = NUSA.el('#spp-nim-err', container);
    err.textContent = '';

    if (!nim) { err.textContent = 'NIM tidak boleh kosong.'; return; }
    if (!NUSA.hanyaAngka(nim)) { err.textContent = 'NIM hanya boleh berisi angka.'; return; }
    if (nim.length < 9) { err.textContent = 'NIM terlalu pendek.'; return; }

    const hasil = NUSA.el('#spp-hasil', container);
    hasil.innerHTML = skeleton();
    await NUSA.tunggu(800 + Math.random() * 500);

    const m = ambilMahasiswa(nim);
    if (!m) {
      nimAktif = null;
      hasil.innerHTML =
        '<div class="empty-state"><i class="fa-solid fa-user-xmark"></i>' +
        '<p><strong>NIM tidak terdaftar</strong></p>' +
        '<small>Pastikan NIM benar. Data mahasiswa tidak ditemukan.</small></div>';
      NUSA.toast('NIM tidak terdaftar', 'error');
      return;
    }
    nimAktif = nim;
    tampilHasil(container, nim);
  }

  /* Tampilkan data mahasiswa + daftar cicilan. */
  function tampilHasil(container, nim) {
    const m = ambilMahasiswa(nim);
    const hasil = NUSA.el('#spp-hasil', container);
    if (!m) { hasil.innerHTML = ''; return; }

    const baris = m.cicilan.map(c => {
      const lunas = c.status === 'lunas';
      return '<li class="cicilan ' + (lunas ? 'cicilan--lunas' : '') + '">' +
        '<label class="cicilan__pick">' +
          '<input type="checkbox" class="cicilan__cb" data-id="' + c.id + '" data-nominal="' + c.nominal + '"' +
            (lunas ? ' disabled' : '') + '>' +
          '<span class="checkmark"></span></label>' +
        '<div class="cicilan__info">' +
          '<strong>' + NUSA.esc(c.deskripsi) + '</strong>' +
          '<small>No. Tagihan: ' + NUSA.esc(c.noTagihan) + ' · Semester ' + c.semester + '</small>' +
        '</div>' +
        '<div class="cicilan__kanan">' +
          '<span class="cicilan__nominal">' + NUSA.rupiah(c.nominal) + '</span>' +
          '<span class="badge ' + (lunas ? 'badge--lunas' : 'badge--belum') + '">' +
            (lunas ? 'Lunas' : 'Belum') + '</span>' +
        '</div></li>';
    }).join('');

    const adaBelum = m.cicilan.some(c => c.status === 'belum');

    hasil.innerHTML =
      '<div class="card mhs-card">' +
        '<div class="mhs-card__avatar">' + inisial(m.nama) + '</div>' +
        '<div class="mhs-card__info"><strong>' + NUSA.esc(m.nama) + '</strong>' +
          '<small>' + NUSA.esc(m.nim) + ' · ' + NUSA.esc(m.prodi) + '</small>' +
          '<small>Kelas ' + NUSA.esc(m.kelas) + '</small></div>' +
      '</div>' +
      '<div class="card">' +
        '<p class="section-sub" style="margin:0 0 10px">Pilih cicilan yang akan dibayar</p>' +
        '<ul class="cicilan-list">' + baris + '</ul>' +
        (adaBelum ? '' : '<p class="hint" style="justify-content:center">Semua cicilan sudah lunas.</p>') +
      '</div>' +
      '<div class="spp-bar" id="spp-bar">' +
        '<div class="spp-bar__info"><small>Total terpilih</small>' +
          '<strong id="spp-total">Rp0</strong><small id="spp-count">0 cicilan</small></div>' +
        '<button class="btn btn--primary" id="spp-bayar" disabled>Bayar</button>' +
      '</div>';

    pasangKalkulasi(container, nim);
  }

  /* Hitung ulang total saat checkbox berubah. */
  function pasangKalkulasi(container, nim) {
    const cbs = NUSA.els('.cicilan__cb', container);
    const elTotal = NUSA.el('#spp-total', container);
    const elCount = NUSA.el('#spp-count', container);
    const btn = NUSA.el('#spp-bayar', container);

    function hitung() {
      let total = 0, n = 0;
      cbs.forEach(cb => { if (cb.checked) { total += Number(cb.dataset.nominal); n++; } });
      elTotal.textContent = NUSA.rupiah(total);
      elCount.textContent = n + ' cicilan';
      btn.disabled = n === 0;
      btn.textContent = n === 0 ? 'Bayar' : 'Bayar ' + NUSA.rupiah(total);
      return { total, n };
    }
    cbs.forEach(cb => cb.addEventListener('change', hitung));
    hitung();

    btn.addEventListener('click', () => {
      const terpilih = cbs.filter(cb => cb.checked).map(cb => cb.dataset.id);
      if (!terpilih.length) return;
      bayar(container, nim, terpilih);
    });
  }

  /* Jalankan pembayaran cicilan terpilih via mesin pembayaran bersama. */
  function bayar(container, nim, idList) {
    const m = ambilMahasiswa(nim);
    const items = m.cicilan.filter(c => idList.includes(c.id) && c.status === 'belum');
    if (!items.length) { NUSA.toast('Cicilan terpilih sudah lunas.', 'warning'); return; }
    const total = items.reduce((s, c) => s + c.nominal, 0);

    NUSA_PAY.mulai({
      kategori: 'spp',
      serviceLabel: 'Biaya Kuliah / SPP',
      target: m.nama + ' · ' + m.nim,
      deskripsi: items.length + ' cicilan — ' + m.nama,
      detailHTML: '<small>' + NUSA.esc(m.prodi) + '</small>',
      items: items.map(c => ({ deskripsi: c.deskripsi, noTagihan: c.noTagihan, nominal: c.nominal })),
      amount: total,
      extra: { nim: m.nim },
      cekGanda: () => items.every(c => NUSA_STORE.isSppLunas(nim, c.id)),
      onBerhasil: () => { items.forEach(c => NUSA_STORE.tandaiSppLunas(nim, c.id)); },
      onSelesai: () => {
        tampilHasil(container, nim);            // refresh daftar cicilan
        if (window.NUSA_APP) NUSA_APP.refreshGlobal();
      },
    });
  }

  /* ---------- Util tampilan ---------- */
  function inisial(nama) {
    return (nama || '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }
  function skeleton() {
    return '<div class="card"><div class="skeleton skeleton--line"></div>' +
      '<div class="skeleton skeleton--line short"></div></div>' +
      '<div class="card">' + Array(4).fill('<div class="skeleton skeleton--row"></div>').join('') + '</div>';
  }

  return { render };
})();
