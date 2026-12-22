/**
 * Panenku — Backend AdminLTE Controller
 * Sesuai Desain Figma (Dashboard + 4 Modul CRUD + Pencarian Real-time)
 */

(function () {
  let state = PanenkuStore.getData();

  function showToast(msg) {
    const toast = document.getElementById('admin-toast');
    document.getElementById('admin-toast-text').innerHTML = '<i class="fas fa-check-circle mr-1"></i> ' + msg;
    toast.className = 'alert alert-success alert-dismissible fade show';
    setTimeout(function () {
      toast.classList.add('d-none');
    }, 3500);
  }

  function addActivity(kegiatan, status) {
    state.aktivitas.unshift({
      kegiatan: kegiatan,
      tanggal: PanenkuStore.todayStr(),
      status: status || 'Selesai'
    });
    if (state.aktivitas.length > 15) {
      state.aktivitas = state.aktivitas.slice(0, 15);
    }
  }

  function openPage(page) {
    const target = ['dashboard', 'lahan', 'tanaman', 'panen', 'penjualan'].includes(page) ? page : 'dashboard';
    document.querySelectorAll('.page-section').forEach(function (sec) {
      sec.classList.toggle('active', sec.id === 'page-' + target);
    });
    document.querySelectorAll('[data-page]').forEach(function (el) {
      if (el.classList.contains('nav-link')) {
        el.classList.toggle('active', el.getAttribute('data-page') === target);
      }
    });
    if (window.location.hash !== '#' + target) {
      history.replaceState(null, '', '#' + target);
    }
  }

  document.querySelectorAll('[data-page]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      openPage(this.getAttribute('data-page'));
    });
  });

  document.querySelectorAll('.figma-kpi-box[data-jump]').forEach(function (card) {
    card.addEventListener('click', function () {
      openPage(this.getAttribute('data-jump'));
    });
  });

  // Cek user login
  const auth = PanenkuStore.getAuth();
  if (auth && auth.role) {
    document.getElementById('admin-badge').textContent = auth.role;
    document.getElementById('dash-role-pill').textContent = auth.role;
    document.getElementById('welcome-title').textContent = 'Selamat Datang, ' + auth.role;
  }

  document.getElementById('btn-keluar').addEventListener('click', function () {
    PanenkuStore.clearAuth();
    window.location.href = '../login.html';
  });

  document.getElementById('btn-reset-demo').addEventListener('click', function () {
    if (confirm('Kembalikan semua data ke contoh demo awal?')) {
      state = PanenkuStore.resetData();
      renderAll();
      showToast('Data demo berhasil dipulihkan.');
    }
  });

  // Default dates
  const today = PanenkuStore.todayStr();
  document.getElementById('tanaman-tanggal').value = today;
  document.getElementById('panen-tanggal').value = today;
  document.getElementById('penjualan-tanggal').value = today;

  // ================= DASHBOARD =================
  function renderDashboard() {
    const totalHa = state.lahan.reduce((s, x) => s + (Number(x.luas) || 0), 0);
    const totalKg = state.panen.reduce((s, x) => s + (Number(x.jumlah) || 0), 0);
    const totalRp = state.penjualan.reduce((s, x) => s + (Number(x.total) || 0), 0);

    document.getElementById('kpi-lahan').textContent = state.lahan.length + ' (' + totalHa.toFixed(1) + ' Ha)';
    document.getElementById('kpi-tanaman').textContent = state.tanaman.length + ' Jenis';
    document.getElementById('kpi-panen').textContent = totalKg.toLocaleString('id-ID') + ' kg';
    document.getElementById('kpi-penjualan').textContent = PanenkuStore.formatRupiah(totalRp);

    const q = document.getElementById('search-aktivitas').value.trim().toLowerCase();
    const list = state.aktivitas.filter(a => !q || a.kegiatan.toLowerCase().includes(q) || a.status.toLowerCase().includes(q));
    document.getElementById('tbody-aktivitas').innerHTML = list.length ? list.map((a, i) => `
      <tr>
        <td class="text-center">${i + 1}</td>
        <td>${a.kegiatan}</td>
        <td>${a.tanggal}</td>
        <td><span class="badge badge-success">${a.status}</span></td>
      </tr>
    `).join('') : '<tr><td colspan="4" class="text-center text-muted">Tidak ada aktivitas ditemukan.</td></tr>';
  }

  // ================= CRUD 1: DATA LAHAN =================
  function renderLahan() {
    const q = document.getElementById('search-lahan').value.trim().toLowerCase();
    const rows = state.lahan
      .map((item, idx) => ({ item, idx }))
      .filter(r => !q || r.item.nama.toLowerCase().includes(q) || r.item.lokasi.toLowerCase().includes(q) || r.item.status.toLowerCase().includes(q));

    document.getElementById('tbody-lahan').innerHTML = rows.length ? rows.map((r, n) => `
      <tr>
        <td class="text-center">${n + 1}</td>
        <td><strong>${r.item.nama}</strong></td>
        <td>${Number(r.item.luas).toFixed(1)} Ha</td>
        <td>${r.item.lokasi}</td>
        <td><span class="badge badge-success">${r.item.status}</span></td>
        <td class="text-center">
          <button type="button" class="btn btn-xs btn-info mr-1" onclick="editLahan(${r.idx})">Edit</button>
          <button type="button" class="btn btn-xs btn-danger" onclick="deleteLahan(${r.idx})">Hapus</button>
        </td>
      </tr>
    `).join('') : '<tr><td colspan="6" class="text-center text-muted">Data lahan tidak ditemukan.</td></tr>';
  }

  function resetFormLahan() {
    document.getElementById('form-lahan').reset();
    document.getElementById('lahan-edit-index').value = '';
    document.getElementById('title-form-lahan').textContent = 'Tambah Data Lahan';
    document.getElementById('btn-submit-lahan').textContent = '+ Simpan Lahan';
    document.getElementById('btn-cancel-lahan').classList.add('d-none');
  }

  document.getElementById('btn-cancel-lahan').addEventListener('click', resetFormLahan);
  document.getElementById('form-lahan').addEventListener('submit', function (e) {
    e.preventDefault();
    const idx = document.getElementById('lahan-edit-index').value;
    const item = {
      nama: document.getElementById('lahan-nama').value.trim(),
      luas: parseFloat(document.getElementById('lahan-luas').value) || 0,
      lokasi: document.getElementById('lahan-lokasi').value.trim(),
      status: document.getElementById('lahan-status').value
    };
    if (idx !== '') {
      state.lahan[Number(idx)] = item;
      addActivity('Memperbarui data lahan: ' + item.nama, 'Diperbarui');
      showToast('Data lahan berhasil diperbarui.');
    } else {
      state.lahan.unshift(item);
      addActivity('Menambah data lahan: ' + item.nama, 'Tersimpan');
      showToast('Data lahan berhasil disimpan.');
    }
    PanenkuStore.saveData(state);
    resetFormLahan();
    renderAll();
  });

  window.editLahan = function (idx) {
    const item = state.lahan[idx];
    if (!item) return;
    document.getElementById('lahan-edit-index').value = idx;
    document.getElementById('lahan-nama').value = item.nama;
    document.getElementById('lahan-luas').value = item.luas;
    document.getElementById('lahan-lokasi').value = item.lokasi;
    document.getElementById('lahan-status').value = item.status;
    document.getElementById('title-form-lahan').textContent = 'Edit Data Lahan';
    document.getElementById('btn-submit-lahan').textContent = 'Update Lahan';
    document.getElementById('btn-cancel-lahan').classList.remove('d-none');
  };

  window.deleteLahan = function (idx) {
    if (!confirm('Hapus data lahan ini?')) return;
    const removed = state.lahan.splice(idx, 1)[0];
    if (removed) addActivity('Menghapus data lahan: ' + removed.nama, 'Dihapus');
    PanenkuStore.saveData(state);
    resetFormLahan();
    renderAll();
    showToast('Data lahan dihapus.');
  };

  // ================= CRUD 2: DATA TANAMAN =================
  function renderTanaman() {
    const q = document.getElementById('search-tanaman').value.trim().toLowerCase();
    const rows = state.tanaman
      .map((item, idx) => ({ item, idx }))
      .filter(r => !q || r.item.nama.toLowerCase().includes(q) || r.item.lokasi.toLowerCase().includes(q) || r.item.status.toLowerCase().includes(q));

    document.getElementById('tbody-tanaman').innerHTML = rows.length ? rows.map((r, n) => `
      <tr>
        <td class="text-center">${n + 1}</td>
        <td><strong>${r.item.nama}</strong></td>
        <td>${r.item.lokasi}</td>
        <td>${r.item.tanggal}</td>
        <td><span class="badge badge-info">${r.item.status}</span></td>
        <td class="text-center">
          <button type="button" class="btn btn-xs btn-info mr-1" onclick="editTanaman(${r.idx})">Edit</button>
          <button type="button" class="btn btn-xs btn-danger" onclick="deleteTanaman(${r.idx})">Hapus</button>
        </td>
      </tr>
    `).join('') : '<tr><td colspan="6" class="text-center text-muted">Data tanaman tidak ditemukan.</td></tr>';
  }

  function resetFormTanaman() {
    document.getElementById('form-tanaman').reset();
    document.getElementById('tanaman-tanggal').value = today;
    document.getElementById('tanaman-edit-index').value = '';
    document.getElementById('title-form-tanaman').textContent = 'Tambah Data Tanaman';
    document.getElementById('btn-submit-tanaman').textContent = '+ Simpan Tanaman';
    document.getElementById('btn-cancel-tanaman').classList.add('d-none');
  }

  document.getElementById('btn-cancel-tanaman').addEventListener('click', resetFormTanaman);
  document.getElementById('form-tanaman').addEventListener('submit', function (e) {
    e.preventDefault();
    const idx = document.getElementById('tanaman-edit-index').value;
    const item = {
      nama: document.getElementById('tanaman-nama').value.trim(),
      lokasi: document.getElementById('tanaman-lokasi').value.trim(),
      tanggal: document.getElementById('tanaman-tanggal').value,
      status: document.getElementById('tanaman-status').value
    };
    if (idx !== '') {
      state.tanaman[Number(idx)] = item;
      addActivity('Memperbarui data tanaman: ' + item.nama, 'Diperbarui');
      showToast('Data tanaman berhasil diperbarui.');
    } else {
      state.tanaman.unshift(item);
      addActivity('Menambah data tanaman: ' + item.nama, 'Tersimpan');
      showToast('Data tanaman berhasil disimpan.');
    }
    PanenkuStore.saveData(state);
    resetFormTanaman();
    renderAll();
  });

  window.editTanaman = function (idx) {
    const item = state.tanaman[idx];
    if (!item) return;
    document.getElementById('tanaman-edit-index').value = idx;
    document.getElementById('tanaman-nama').value = item.nama;
    document.getElementById('tanaman-lokasi').value = item.lokasi;
    document.getElementById('tanaman-tanggal').value = item.tanggal;
    document.getElementById('tanaman-status').value = item.status;
    document.getElementById('title-form-tanaman').textContent = 'Edit Data Tanaman';
    document.getElementById('btn-submit-tanaman').textContent = 'Update Tanaman';
    document.getElementById('btn-cancel-tanaman').classList.remove('d-none');
  };

  window.deleteTanaman = function (idx) {
    if (!confirm('Hapus data tanaman ini?')) return;
    const removed = state.tanaman.splice(idx, 1)[0];
    if (removed) addActivity('Menghapus data tanaman: ' + removed.nama, 'Dihapus');
    PanenkuStore.saveData(state);
    resetFormTanaman();
    renderAll();
    showToast('Data tanaman dihapus.');
  };

  // ================= CRUD 3: HASIL PANEN =================
  function renderPanen() {
    const q = document.getElementById('search-panen').value.trim().toLowerCase();
    const rows = state.panen
      .map((item, idx) => ({ item, idx }))
      .filter(r => !q || r.item.komoditas.toLowerCase().includes(q) || r.item.kualitas.toLowerCase().includes(q));

    document.getElementById('tbody-panen').innerHTML = rows.length ? rows.map((r, n) => `
      <tr>
        <td class="text-center">${n + 1}</td>
        <td><strong>${r.item.komoditas}</strong></td>
        <td>${r.item.tanggal}</td>
        <td>${Number(r.item.jumlah).toLocaleString('id-ID')} kg</td>
        <td><span class="badge badge-warning">${r.item.kualitas}</span></td>
        <td class="text-center">
          <button type="button" class="btn btn-xs btn-info mr-1" onclick="editPanen(${r.idx})">Edit</button>
          <button type="button" class="btn btn-xs btn-danger" onclick="deletePanen(${r.idx})">Hapus</button>
        </td>
      </tr>
    `).join('') : '<tr><td colspan="6" class="text-center text-muted">Data hasil panen tidak ditemukan.</td></tr>';
  }

  function resetFormPanen() {
    document.getElementById('form-panen').reset();
    document.getElementById('panen-tanggal').value = today;
    document.getElementById('panen-edit-index').value = '';
    document.getElementById('title-form-panen').textContent = 'Catatan Hasil Panen';
    document.getElementById('btn-submit-panen').textContent = '+ Simpan Panen';
    document.getElementById('btn-cancel-panen').classList.add('d-none');
  }

  document.getElementById('btn-cancel-panen').addEventListener('click', resetFormPanen);
  document.getElementById('form-panen').addEventListener('submit', function (e) {
    e.preventDefault();
    const idx = document.getElementById('panen-edit-index').value;
    const item = {
      komoditas: document.getElementById('panen-komoditas').value.trim(),
      tanggal: document.getElementById('panen-tanggal').value,
      jumlah: parseInt(document.getElementById('panen-jumlah').value, 10) || 0,
      kualitas: document.getElementById('panen-kualitas').value
    };
    if (idx !== '') {
      state.panen[Number(idx)] = item;
      addActivity('Memperbarui hasil panen: ' + item.komoditas, 'Diperbarui');
      showToast('Data hasil panen berhasil diperbarui.');
    } else {
      state.panen.unshift(item);
      addActivity('Mencatat hasil panen ' + item.komoditas + ' (' + item.jumlah + ' kg)', 'Tercatat');
      showToast('Data hasil panen berhasil disimpan.');
    }
    PanenkuStore.saveData(state);
    resetFormPanen();
    renderAll();
  });

  window.editPanen = function (idx) {
    const item = state.panen[idx];
    if (!item) return;
    document.getElementById('panen-edit-index').value = idx;
    document.getElementById('panen-komoditas').value = item.komoditas;
    document.getElementById('panen-tanggal').value = item.tanggal;
    document.getElementById('panen-jumlah').value = item.jumlah;
    document.getElementById('panen-kualitas').value = item.kualitas;
    document.getElementById('title-form-panen').textContent = 'Edit Hasil Panen';
    document.getElementById('btn-submit-panen').textContent = 'Update Panen';
    document.getElementById('btn-cancel-panen').classList.remove('d-none');
  };

  window.deletePanen = function (idx) {
    if (!confirm('Hapus data hasil panen ini?')) return;
    const removed = state.panen.splice(idx, 1)[0];
    if (removed) addActivity('Menghapus hasil panen: ' + removed.komoditas, 'Dihapus');
    PanenkuStore.saveData(state);
    resetFormPanen();
    renderAll();
    showToast('Data hasil panen dihapus.');
  };

  // ================= CRUD 4: PENJUALAN =================
  function renderPenjualan() {
    const q = document.getElementById('search-penjualan').value.trim().toLowerCase();
    const rows = state.penjualan
      .map((item, idx) => ({ item, idx }))
      .filter(r => !q || r.item.komoditas.toLowerCase().includes(q) || r.item.pembeli.toLowerCase().includes(q));

    document.getElementById('tbody-penjualan').innerHTML = rows.length ? rows.map((r, n) => `
      <tr>
        <td class="text-center">${n + 1}</td>
        <td><strong>${r.item.komoditas}</strong></td>
        <td>${r.item.pembeli}</td>
        <td>${r.item.tanggal}</td>
        <td><strong>${PanenkuStore.formatRupiah(r.item.total)}</strong></td>
        <td class="text-center">
          <button type="button" class="btn btn-xs btn-info mr-1" onclick="editPenjualan(${r.idx})">Edit</button>
          <button type="button" class="btn btn-xs btn-danger" onclick="deletePenjualan(${r.idx})">Hapus</button>
        </td>
      </tr>
    `).join('') : '<tr><td colspan="6" class="text-center text-muted">Data penjualan tidak ditemukan.</td></tr>';
  }

  function resetFormPenjualan() {
    document.getElementById('form-penjualan').reset();
    document.getElementById('penjualan-tanggal').value = today;
    document.getElementById('penjualan-edit-index').value = '';
    document.getElementById('title-form-penjualan').textContent = 'Catatan Transaksi Penjualan';
    document.getElementById('btn-submit-penjualan').textContent = '+ Simpan Penjualan';
    document.getElementById('btn-cancel-penjualan').classList.add('d-none');
  }

  document.getElementById('btn-cancel-penjualan').addEventListener('click', resetFormPenjualan);
  document.getElementById('form-penjualan').addEventListener('submit', function (e) {
    e.preventDefault();
    const idx = document.getElementById('penjualan-edit-index').value;
    const item = {
      komoditas: document.getElementById('penjualan-komoditas').value.trim(),
      pembeli: document.getElementById('penjualan-pembeli').value.trim(),
      tanggal: document.getElementById('penjualan-tanggal').value,
      total: parseInt(document.getElementById('penjualan-total').value, 10) || 0
    };
    if (idx !== '') {
      state.penjualan[Number(idx)] = item;
      addActivity('Memperbarui transaksi penjualan: ' + item.komoditas, 'Diperbarui');
      showToast('Data penjualan berhasil diperbarui.');
    } else {
      state.penjualan.unshift(item);
      addActivity('Penjualan ' + item.komoditas + ' ke ' + item.pembeli, 'Selesai');
      showToast('Data penjualan berhasil disimpan.');
    }
    PanenkuStore.saveData(state);
    resetFormPenjualan();
    renderAll();
  });

  window.editPenjualan = function (idx) {
    const item = state.penjualan[idx];
    if (!item) return;
    document.getElementById('penjualan-edit-index').value = idx;
    document.getElementById('penjualan-komoditas').value = item.komoditas;
    document.getElementById('penjualan-pembeli').value = item.pembeli;
    document.getElementById('penjualan-tanggal').value = item.tanggal;
    document.getElementById('penjualan-total').value = item.total;
    document.getElementById('title-form-penjualan').textContent = 'Edit Transaksi Penjualan';
    document.getElementById('btn-submit-penjualan').textContent = 'Update Penjualan';
    document.getElementById('btn-cancel-penjualan').classList.remove('d-none');
  };

  window.deletePenjualan = function (idx) {
    if (!confirm('Hapus transaksi penjualan ini?')) return;
    const removed = state.penjualan.splice(idx, 1)[0];
    if (removed) addActivity('Menghapus transaksi penjualan: ' + removed.komoditas, 'Dihapus');
    PanenkuStore.saveData(state);
    resetFormPenjualan();
    renderAll();
    showToast('Data penjualan dihapus.');
  };

  // Search listeners
  document.getElementById('search-aktivitas').addEventListener('input', renderDashboard);
  document.getElementById('search-lahan').addEventListener('input', renderLahan);
  document.getElementById('search-tanaman').addEventListener('input', renderTanaman);
  document.getElementById('search-panen').addEventListener('input', renderPanen);
  document.getElementById('search-penjualan').addEventListener('input', renderPenjualan);

  function renderAll() {
    renderDashboard();
    renderLahan();
    renderTanaman();
    renderPanen();
    renderPenjualan();
  }

  const hashPage = (window.location.hash || '').replace('#', '');
  openPage(hashPage || 'dashboard');
  renderAll();
})();
