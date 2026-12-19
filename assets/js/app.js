/* =====================================================================
 * NUSA Bayar — app.js
 * Controller SPA: routing antar-section, Dashboard, Bayar Tagihan,
 * Pulsa & Paket Data, Riwayat, tema, profil, statistik.
 * ===================================================================== */

const NUSA_APP = (() => {
  'use strict';

  let viewAktif = 'dashboard';
  let chartInstance = null;
  let tagihanState = { kategori: null, tagihan: null }; // konteks bayar tagihan
  let pulsaState = { nomor: null, provider: null, tab: 'pulsa', pilihan: null };
  let filterRiwayat = 'semua';

  const el = NUSA.el, els = NUSA.els, esc = NUSA.esc;

  /* ================= INIT ================= */
  function init() {
    if (!NUSA_STORE.tersedia()) {
      NUSA.toast('LocalStorage tidak tersedia. Data tidak akan tersimpan.', 'warning');
    }
    terapkanTema(temaAwal());
    bindNav();
    bindTopbar();
    navigasi('dashboard');
    window.addEventListener('hashchange', () => {
      const v = location.hash.replace('#', '');
      if (v && v !== viewAktif) navigasi(v);
    });
    const vHash = location.hash.replace('#', '');
    if (vHash) navigasi(vHash);
  }

  /* ================= NAVIGASI ================= */
  function bindNav() {
    els('[data-nav]').forEach(btn =>
      btn.addEventListener('click', () => navigasi(btn.dataset.nav)));
  }

  function navigasi(view) {
    const valid = ['dashboard', 'tagihan', 'spp', 'pulsa', 'riwayat'];
    if (!valid.includes(view)) view = 'dashboard';
    viewAktif = view;
    if (location.hash.replace('#', '') !== view) {
      history.replaceState(null, '', '#' + view);
    }

    // Tandai nav aktif (bottom-nav + sidebar).
    els('[data-nav]').forEach(b => b.classList.toggle('is-active', b.dataset.nav === view));

    const container = el('#view');
    container.classList.remove('view--in');
    const render = {
      dashboard: renderDashboard,
      tagihan: renderTagihan,
      spp: (c) => NUSA_SPP.render(c),
      pulsa: renderPulsa,
      riwayat: renderRiwayat,
    }[view];
    render(container);
    // Animasi masuk ringan + scroll ke atas.
    requestAnimationFrame(() => container.classList.add('view--in'));
    el('#main-scroll').scrollTop = 0;
  }

  /* refresh lintas-section setelah transaksi. */
  function refreshGlobal() {
    perbaruiSaldoTopbar();
    if (viewAktif === 'dashboard') renderDashboard(el('#view'));
    if (viewAktif === 'riwayat') renderRiwayat(el('#view'));
  }

  /* ================= TOPBAR / PROFIL / TEMA ================= */
  function bindTopbar() {
    el('#btn-tema').addEventListener('click', toggleTema);
    el('#btn-profil').addEventListener('click', bukaProfil);
    perbaruiSaldoTopbar();
  }

  function perbaruiSaldoTopbar() {
    const p = NUSA_STORE.getProfil();
    const node = el('#topbar-saldo');
    if (node) node.textContent = NUSA.rupiah(p.saldo);
  }

  function temaAwal() {
    const simpan = NUSA_STORE.getTema();
    if (simpan) return simpan;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function terapkanTema(tema) {
    document.documentElement.setAttribute('data-theme', tema);
    const ikon = el('#btn-tema i');
    if (ikon) ikon.className = tema === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  }
  function toggleTema() {
    const baru = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    terapkanTema(baru);
    NUSA_STORE.simpanTema(baru);
  }

  function bukaProfil() {
    const p = NUSA_STORE.getProfil();
    NUSA.modal({
      judul: 'Profil Pengguna',
      isiHTML:
        '<div class="profil-view"><div class="profil-view__avatar">' +
          esc(p.nama.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()) + '</div>' +
          '<div><strong>' + esc(p.nama) + '</strong><small>' + esc(p.nim) + '</small></div></div>' +
        '<label class="field"><span class="field__label">Nama</span>' +
          '<input class="input" id="pf-nama" value="' + esc(p.nama) + '"></label>' +
        '<div class="grid-2">' +
          '<label class="field"><span class="field__label">NIM</span>' +
            '<input class="input" id="pf-nim" value="' + esc(p.nim) + '"></label>' +
          '<label class="field"><span class="field__label">Kelas</span>' +
            '<input class="input" id="pf-kelas" value="' + esc(p.kelas) + '"></label></div>' +
        '<label class="field"><span class="field__label">Saldo simulasi (Rp)</span>' +
          '<input class="input" id="pf-saldo" inputmode="numeric" value="' + p.saldo + '"></label>',
      tombolOk: 'Simpan',
      onOk: (kotak) => {
        const baru = {
          nama: el('#pf-nama', kotak).value.trim() || p.nama,
          nim: el('#pf-nim', kotak).value.trim() || p.nim,
          kelas: el('#pf-kelas', kotak).value.trim() || p.kelas,
          saldo: Math.max(0, parseInt(el('#pf-saldo', kotak).value, 10) || p.saldo),
        };
        NUSA_STORE.simpanProfil(Object.assign({}, p, baru));
        perbaruiSaldoTopbar();
        if (viewAktif === 'dashboard') renderDashboard(el('#view'));
        NUSA.toast('Profil diperbarui', 'sukses');
      },
    });
  }

  /* ================= STATISTIK ================= */
  function statistik() {
    const trx = NUSA_STORE.getTransaksi();
    const total = trx.reduce((s, t) => s + (Number(t.nominal) || 0), 0);
    const perKategori = {};
    trx.forEach(t => { perKategori[t.kategori] = (perKategori[t.kategori] || 0) + Number(t.nominal); });
    return { jumlah: trx.length, totalPengeluaran: total, perKategori, trx };
  }

  /* ================= DASHBOARD ================= */
  function renderDashboard(container) {
    const p = NUSA_STORE.getProfil();
    const st = statistik();
    const jam = new Date().getHours();
    const sapa = jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 19 ? 'Selamat sore' : 'Selamat malam';

    const quick = [
      { nav: 'tagihan', ikon: 'fa-file-invoice-dollar', label: 'Bayar Tagihan' },
      { nav: 'spp', ikon: 'fa-graduation-cap', label: 'Biaya Kuliah' },
      { nav: 'pulsa', ikon: 'fa-mobile-screen', label: 'Pulsa & Data' },
      { nav: 'riwayat', ikon: 'fa-clock-rotate-left', label: 'Riwayat' },
    ].map(q => '<button class="quick" data-nav="' + q.nav + '">' +
      '<span class="quick__ikon"><i class="fa-solid ' + q.ikon + '"></i></span>' +
      '<span>' + q.label + '</span></button>').join('');

    const promo = NUSA_DATA.PROMO.map(pr =>
      '<div class="promo"><div class="promo__ikon"><i class="fa-solid ' + pr.ikon + '"></i></div>' +
      '<div><strong>' + esc(pr.judul) + '</strong><small>' + esc(pr.sub) + '</small></div></div>').join('');

    const terakhir = st.trx.slice(0, 4);
    const listTerakhir = terakhir.length
      ? terakhir.map(itemRiwayatHTML).join('')
      : '<div class="empty-state empty-state--sm"><i class="fa-solid fa-receipt"></i>' +
        '<small>Belum ada transaksi. Mulai pembayaran pertama Anda.</small></div>';

    container.innerHTML =
      '<div class="dash-hero">' +
        '<div class="dash-hero__top"><div><small>' + sapa + ',</small><h2>' + esc(p.nama.split(' ')[0]) + '</h2></div>' +
          '<div class="dash-hero__badge">' + esc(p.kelas) + '</div></div>' +
        '<div class="dash-hero__saldo"><small>Saldo Dompet Simulasi</small>' +
          '<strong>' + NUSA.rupiah(p.saldo) + '</strong></div>' +
        '<div class="dash-hero__stat">' +
          '<div><small>Transaksi</small><b>' + st.jumlah + '</b></div>' +
          '<div><small>Total Pengeluaran</small><b>' + NUSA.rupiah(st.totalPengeluaran) + '</b></div>' +
        '</div>' +
      '</div>' +
      '<div class="dash-section"><h3 class="dash-title">Layanan</h3>' +
        '<div class="quick-grid">' + quick + '</div></div>' +
      '<div class="dash-section"><h3 class="dash-title">Promo</h3>' +
        '<div class="promo-scroll">' + promo + '</div></div>' +
      (st.jumlah ? '<div class="dash-section"><h3 class="dash-title">Ringkasan Pengeluaran</h3>' +
        '<div class="card chart-card"><canvas id="chart-kategori" height="200"></canvas></div></div>' : '') +
      '<div class="dash-section"><div class="dash-title-row"><h3 class="dash-title">Transaksi Terakhir</h3>' +
        (st.jumlah ? '<button class="link-btn" data-nav="riwayat">Lihat semua</button>' : '') + '</div>' +
        '<div class="riwayat-list">' + listTerakhir + '</div></div>';

    // Re-bind nav untuk tombol yang baru dirender.
    bindNavDalam(container);
    // Klik item transaksi → detail.
    bindItemRiwayat(container);
    // Chart.
    if (st.jumlah) gambarChart(st.perKategori);
  }

  function gambarChart(perKategori) {
    if (typeof Chart === 'undefined') return;
    const canvas = el('#chart-kategori');
    if (!canvas) return;
    if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
    const labels = Object.keys(perKategori).map(k => NUSA_DATA.LABEL_KATEGORI[k] || k);
    const data = Object.values(perKategori);
    const warna = ['#0f766e', '#10b981', '#14b8a6', '#0891b2', '#059669', '#f59e0b', '#64748b'];
    const temaDark = document.documentElement.getAttribute('data-theme') === 'dark';
    chartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: { labels, datasets: [{ data, backgroundColor: warna, borderWidth: 0 }] },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '62%',
        plugins: { legend: { position: 'bottom', labels: { color: temaDark ? '#cbd5e1' : '#334155', padding: 14, font: { size: 12 } } } },
      },
    });
  }

  /* ================= BAYAR TAGIHAN ================= */
  function renderTagihan(container) {
    const kat = NUSA_DATA.KATEGORI_TAGIHAN;
    const kartu = Object.keys(kat).map(k =>
      '<button class="kat-card' + (tagihanState.kategori === k ? ' is-active' : '') + '" data-kat="' + k + '">' +
        '<i class="fa-solid ' + kat[k].ikon + '"></i><span>' + esc(kat[k].label) + '</span></button>').join('');

    container.innerHTML =
      '<div class="section-head"><h2><i class="fa-solid fa-file-invoice-dollar"></i> Bayar Tagihan</h2>' +
        '<p class="section-sub">Pilih kategori lalu masukkan nomor pelanggan.</p></div>' +
      '<div class="kat-grid">' + kartu + '</div>' +
      '<div id="tagihan-form-wrap"></div>' +
      '<div id="tagihan-hasil"></div>';

    els('.kat-card', container).forEach(c =>
      c.addEventListener('click', () => pilihKategori(container, c.dataset.kat)));

    if (tagihanState.kategori) pilihKategori(container, tagihanState.kategori, true);
  }

  function pilihKategori(container, kategori, pertahankan) {
    tagihanState.kategori = kategori;
    if (!pertahankan) tagihanState.tagihan = null;
    els('.kat-card', container).forEach(c => c.classList.toggle('is-active', c.dataset.kat === kategori));
    const meta = NUSA_DATA.KATEGORI_TAGIHAN[kategori];

    el('#tagihan-form-wrap', container).innerHTML =
      '<form class="card form-cari" id="tagihan-form" novalidate>' +
        '<label class="field"><span class="field__label">Nomor Pelanggan ' + esc(meta.label) + '</span>' +
          '<input type="text" class="input" id="tg-nomor" autocomplete="off" ' +
            'placeholder="' + esc(meta.placeholder) + '" aria-describedby="tg-err">' +
          '<small class="field__err" id="tg-err" role="alert"></small></label>' +
        '<button type="submit" class="btn btn--primary btn--block"><i class="fa-solid fa-magnifying-glass"></i> Cek Tagihan</button>' +
        contohNomor(kategori) +
      '</form>';
    el('#tagihan-hasil', container).innerHTML = '';

    const form = el('#tagihan-form', container);
    const input = el('#tg-nomor', container);
    form.addEventListener('submit', e => { e.preventDefault(); cekTagihan(container, kategori, input.value); });
    els('.chip', container).forEach(ch => ch.addEventListener('click', () => {
      input.value = ch.dataset.no; cekTagihan(container, kategori, ch.dataset.no);
    }));
  }

  function contohNomor(kategori) {
    const belum = NUSA_DATA.TAGIHAN[kategori].filter(t => t.status === 'belum' && !NUSA_STORE.isTagihanLunas(t.id)).slice(0, 2);
    if (!belum.length) return '';
    return '<p class="hint">Contoh: ' + belum.map(t => '<button type="button" class="chip" data-no="' + t.id + '">' + t.id + '</button>').join('') + '</p>';
  }

  async function cekTagihan(container, kategori, nomorRaw) {
    const err = el('#tg-err', container);
    err.textContent = '';
    const v = NUSA.validasiNoPelanggan(kategori, nomorRaw);
    if (!v.ok) { err.textContent = v.pesan; return; }

    const hasil = el('#tagihan-hasil', container);
    hasil.innerHTML = '<div class="card"><div class="skeleton skeleton--line"></div><div class="skeleton skeleton--line short"></div></div>';
    await NUSA.tunggu(800 + Math.random() * 600);

    const tg = NUSA_DATA.TAGIHAN[kategori].find(t => t.id === v.nomor);
    if (!tg) {
      hasil.innerHTML = '<div class="empty-state"><i class="fa-solid fa-circle-question"></i>' +
        '<p><strong>Nomor tidak terdaftar</strong></p><small>Tagihan untuk nomor ' + esc(v.nomor) + ' tidak ditemukan.</small></div>';
      NUSA.toast('Nomor pelanggan tidak terdaftar', 'error');
      return;
    }

    const lunas = tg.status === 'lunas' || NUSA_STORE.isTagihanLunas(tg.id);
    const total = tg.pokok + (tg.denda || 0);
    tagihanState.tagihan = tg;

    hasil.innerHTML =
      '<div class="card tagihan-detail">' +
        '<div class="tagihan-detail__head"><div>' +
          '<strong>' + esc(tg.nama) + '</strong><small>' + esc(tg.alamat) + '</small></div>' +
          '<span class="badge ' + (lunas ? 'badge--lunas' : 'badge--belum') + '">' + (lunas ? 'Lunas' : 'Belum') + '</span></div>' +
        '<div class="tagihan-detail__rows">' +
          rowKV('No. Pelanggan', tg.id) +
          rowKV('Periode', tg.periode) +
          rowKV('Jatuh Tempo', NUSA.tanggalPanjang(tg.jatuhTempo)) +
          rowKV('Tagihan Pokok', NUSA.rupiah(tg.pokok)) +
          (tg.denda ? rowKV('Denda', NUSA.rupiah(tg.denda)) : '') +
        '</div>' +
        '<div class="tagihan-detail__total"><span>Total Tagihan</span><strong>' + NUSA.rupiah(total) + '</strong></div>' +
        (lunas
          ? '<div class="notice notice--ok"><i class="fa-solid fa-circle-check"></i> Tagihan ini sudah lunas dan tidak dapat dibayar kembali.</div>'
          : '<button class="btn btn--primary btn--block" id="btn-bayar-tagihan"><i class="fa-solid fa-wallet"></i> Bayar ' + NUSA.rupiah(total) + '</button>') +
      '</div>';

    if (!lunas) {
      el('#btn-bayar-tagihan', container).addEventListener('click', () => bayarTagihan(container, kategori, tg, total));
    }
  }

  function bayarTagihan(container, kategori, tg, total) {
    NUSA_PAY.mulai({
      kategori: kategori,
      serviceLabel: (NUSA_DATA.KATEGORI_TAGIHAN[kategori].label) + ' — ' + tg.nama,
      target: 'No. ' + tg.id,
      deskripsi: NUSA_DATA.KATEGORI_TAGIHAN[kategori].label + ' · ' + tg.periode,
      amount: total,
      extra: { noPelanggan: tg.id },
      cekGanda: () => NUSA_STORE.isTagihanLunas(tg.id),
      onBerhasil: () => NUSA_STORE.tandaiTagihanLunas(tg.id),
      onSelesai: () => {
        cekTagihan(container, kategori, tg.id); // refresh jadi lunas
        refreshGlobal();
      },
    });
  }

  /* ================= PULSA & PAKET DATA ================= */
  function renderPulsa(container) {
    const grid = NUSA_DATA.PROVIDER.map(pr =>
      '<div class="prov' + (pulsaState.provider && pulsaState.provider.kode === pr.kode ? ' is-active' : '') + '" data-prov="' + pr.kode + '">' +
        '<span class="prov__dot" style="background:' + pr.warna + '"></span>' +
        '<span class="prov__nama">' + esc(pr.nama) + '</span></div>').join('');

    container.innerHTML =
      '<div class="section-head"><h2><i class="fa-solid fa-mobile-screen"></i> Isi Pulsa & Paket Data</h2>' +
        '<p class="section-sub">Masukkan nomor HP, provider terdeteksi otomatis.</p></div>' +
      '<form class="card form-cari" id="pulsa-form" novalidate>' +
        '<label class="field"><span class="field__label">Nomor HP</span>' +
          '<input type="tel" class="input" id="ps-nomor" inputmode="numeric" autocomplete="off" ' +
            'placeholder="08xxxxxxxxxx" value="' + esc(pulsaState.nomor || '') + '" aria-describedby="ps-err">' +
          '<small class="field__err" id="ps-err" role="alert"></small>' +
          '<small class="field__ok" id="ps-prov"></small></label>' +
      '</form>' +
      '<div class="dash-title-row" style="margin:4px 0 8px"><span class="section-sub">Atau pilih provider:</span></div>' +
      '<div class="prov-grid">' + grid + '</div>' +
      '<div id="pulsa-opsi"></div>';

    const input = el('#ps-nomor', container);
    input.addEventListener('input', () => {
      input.value = input.value.replace(/[^0-9]/g, '');
      deteksiRealtime(container, input.value);
    });
    els('.prov', container).forEach(p => p.addEventListener('click', () => {
      pulsaState.provider = NUSA_DATA.PROVIDER.find(x => x.kode === p.dataset.prov);
      els('.prov', container).forEach(x => x.classList.toggle('is-active', x === p));
      tampilOpsiPulsa(container);
    }));

    if (pulsaState.nomor) { deteksiRealtime(container, pulsaState.nomor); }
    if (pulsaState.provider) tampilOpsiPulsa(container);
  }

  function deteksiRealtime(container, nomor) {
    pulsaState.nomor = nomor;
    const elProv = el('#ps-prov', container);
    const elErr = el('#ps-err', container);
    elErr.textContent = '';
    const prov = NUSA.deteksiProvider(nomor);
    if (nomor.length >= 4 && prov) {
      pulsaState.provider = prov;
      elProv.innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + esc(prov.nama);
      els('.prov', container).forEach(x => x.classList.toggle('is-active', x.dataset.prov === prov.kode));
      tampilOpsiPulsa(container);
    } else {
      elProv.textContent = '';
      if (nomor.length >= 4 && !prov) { el('#pulsa-opsi', container).innerHTML = ''; }
    }
  }

  function tampilOpsiPulsa(container) {
    const wrap = el('#pulsa-opsi', container);
    const aktif = pulsaState.tab || 'pulsa';

    const pulsaBtn = NUSA_DATA.PULSA.map(p =>
      '<button class="opsi-card" data-tipe="pulsa" data-id="' + p.nominal + '">' +
        '<strong>' + NUSA.rupiah(p.nominal) + '</strong><small>Harga ' + NUSA.rupiah(p.harga) + '</small></button>').join('');
    const paketBtn = NUSA_DATA.PAKET_DATA.map(p =>
      '<button class="opsi-card" data-tipe="paket" data-id="' + p.id + '">' +
        '<strong>' + esc(p.nama) + ' · ' + esc(p.kuota) + '</strong>' +
        '<small>' + esc(p.masaAktif) + ' · ' + NUSA.rupiah(p.harga) + '</small></button>').join('');

    wrap.innerHTML =
      '<div class="tabs"><button class="tab' + (aktif === 'pulsa' ? ' is-active' : '') + '" data-tab="pulsa">Pulsa</button>' +
        '<button class="tab' + (aktif === 'paket' ? ' is-active' : '') + '" data-tab="paket">Paket Data</button></div>' +
      '<div class="opsi-grid">' + (aktif === 'pulsa' ? pulsaBtn : paketBtn) + '</div>';

    els('.tab', wrap).forEach(t => t.addEventListener('click', () => {
      pulsaState.tab = t.dataset.tab; tampilOpsiPulsa(container);
    }));
    els('.opsi-card', wrap).forEach(c => c.addEventListener('click', () => pilihOpsiPulsa(c.dataset.tipe, c.dataset.id)));
  }

  function pilihOpsiPulsa(tipe, id) {
    const vHP = NUSA.validasiNoHP(pulsaState.nomor || '');
    if (!vHP.ok) { NUSA.toast(vHP.pesan, 'error'); el('#ps-err').textContent = vHP.pesan; return; }
    if (!pulsaState.provider) { NUSA.toast('Provider belum terdeteksi.', 'warning'); return; }

    let label, harga, deskripsi, extra;
    if (tipe === 'pulsa') {
      const p = NUSA_DATA.PULSA.find(x => x.nominal === Number(id));
      label = 'Pulsa ' + NUSA.rupiah(p.nominal);
      deskripsi = 'Pulsa ' + NUSA.rupiah(p.nominal) + ' — ' + pulsaState.provider.nama;
      harga = p.harga; extra = { nominalPulsa: p.nominal };
    } else {
      const p = NUSA_DATA.PAKET_DATA.find(x => x.id === id);
      label = 'Paket ' + p.nama + ' ' + p.kuota;
      deskripsi = p.nama + ' ' + p.kuota + ' / ' + p.masaAktif + ' — ' + pulsaState.provider.nama;
      harga = p.harga; extra = { paket: p.id };
    }

    NUSA_PAY.mulai({
      kategori: tipe === 'pulsa' ? 'pulsa' : 'paket',
      serviceLabel: label + ' — ' + pulsaState.provider.nama,
      target: vHP.nomor,
      deskripsi: deskripsi,
      detailHTML: '<small>Provider: ' + esc(pulsaState.provider.nama) + '</small>',
      amount: harga,
      extra: Object.assign({ provider: pulsaState.provider.kode }, extra),
      onSelesai: () => refreshGlobal(),
    });
  }

  /* ================= RIWAYAT ================= */
  function renderRiwayat(container) {
    const trx = NUSA_STORE.getTransaksi();
    const kategoriAda = Array.from(new Set(trx.map(t => t.kategori)));
    const filterBtn = ['semua'].concat(kategoriAda).map(k =>
      '<button class="filter-chip' + (filterRiwayat === k ? ' is-active' : '') + '" data-filter="' + k + '">' +
        (k === 'semua' ? 'Semua' : esc(NUSA_DATA.LABEL_KATEGORI[k] || k)) + '</button>').join('');

    const terfilter = filterRiwayat === 'semua' ? trx : trx.filter(t => t.kategori === filterRiwayat);

    container.innerHTML =
      '<div class="section-head"><h2><i class="fa-solid fa-clock-rotate-left"></i> Riwayat Transaksi</h2>' +
        '<p class="section-sub">' + trx.length + ' transaksi tersimpan.</p></div>' +
      (trx.length ? '<div class="filter-row">' + filterBtn + '</div>' : '') +
      '<div class="riwayat-list">' +
        (terfilter.length
          ? terfilter.map(itemRiwayatHTML).join('')
          : '<div class="empty-state"><i class="fa-solid fa-receipt"></i><p><strong>Belum ada transaksi</strong></p>' +
            '<small>Transaksi yang berhasil akan muncul di sini.</small></div>') +
      '</div>' +
      (trx.length ? '<button class="btn btn--danger btn--block" id="btn-clear"><i class="fa-solid fa-trash"></i> Hapus Riwayat</button>' : '');

    els('.filter-chip', container).forEach(b => b.addEventListener('click', () => {
      filterRiwayat = b.dataset.filter; renderRiwayat(container);
    }));
    bindItemRiwayat(container);
    const clr = el('#btn-clear', container);
    if (clr) clr.addEventListener('click', clearRiwayat);
  }

  async function clearRiwayat() {
    const ya = await NUSA.konfirmasi('Hapus Riwayat Transaksi',
      'Semua riwayat transaksi akan dihapus permanen. Preferensi tema dan profil <strong>tidak</strong> ikut terhapus. Lanjutkan?',
      { tombolOk: 'Ya, hapus' });
    if (!ya) return;
    NUSA_STORE.hapusSemuaTransaksi();
    NUSA.toast('Riwayat transaksi dihapus', 'sukses');
    filterRiwayat = 'semua';
    renderRiwayat(el('#view'));
  }

  function itemRiwayatHTML(t) {
    const ikon = {
      pln: 'fa-bolt', pdam: 'fa-droplet', internet: 'fa-wifi', event: 'fa-ticket',
      spp: 'fa-graduation-cap', pulsa: 'fa-mobile-screen', paket: 'fa-database',
    }[t.kategori] || 'fa-receipt';
    return '<button class="riwayat-item" data-trx="' + esc(t.id) + '">' +
      '<span class="riwayat-item__ikon"><i class="fa-solid ' + ikon + '"></i></span>' +
      '<span class="riwayat-item__info"><strong>' + esc(t.layanan) + '</strong>' +
        '<small>' + esc(t.target) + ' · ' + NUSA.tanggalWaktu(t.tanggal) + '</small></span>' +
      '<span class="riwayat-item__kanan"><strong>' + NUSA.rupiah(t.nominal) + '</strong>' +
        '<span class="badge badge--lunas">Berhasil</span></span></button>';
  }

  function bindItemRiwayat(container) {
    els('.riwayat-item', container).forEach(it => it.addEventListener('click', () => {
      const trx = NUSA_STORE.getTransaksi().find(x => x.id === it.dataset.trx);
      if (trx) detailTransaksi(trx);
    }));
  }

  function detailTransaksi(trx) {
    NUSA.modal({
      judul: 'Detail Transaksi',
      isiHTML: NUSA_PAY.strukHTML(trx),
      tombolOk: 'Cetak Struk',
      tombolBatal: 'Tutup',
      onOk: () => { NUSA_PAY.cetakStruk(trx); return false; }, // jangan tutup otomatis
    });
  }

  /* ================= util ================= */
  function rowKV(k, v) { return '<div class="kv"><span>' + esc(k) + '</span><span>' + esc(v) + '</span></div>'; }
  function bindNavDalam(container) {
    els('[data-nav]', container).forEach(btn => btn.addEventListener('click', () => navigasi(btn.dataset.nav)));
  }

  return { init, navigasi, refreshGlobal };
})();

/* Bootstrap setelah DOM siap. */
document.addEventListener('DOMContentLoaded', () => {
  window.NUSA_APP = NUSA_APP;
  NUSA_APP.init();
});
