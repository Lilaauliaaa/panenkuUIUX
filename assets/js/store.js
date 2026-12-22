/**
 * Panenku — Shared Data Store (localStorage)
 * Sinkronisasi antara Frontend (Tailwind CSS) dan Backend (AdminLTE Bootstrap)
 */

(function (global) {
  const STORE_KEY = 'panenku_modul_data_v1';
  const AUTH_KEY = 'panenku_figma_user';

  const DEFAULT_DATA = {
    lahan: [
      { nama: 'Sawah Blok A1', luas: 2.5, lokasi: 'Desa Sukamaju', status: 'Aktif' },
      { nama: 'Kebun Timur B2', luas: 1.8, lokasi: 'Desa Cijayanti', status: 'Masa Tanam' },
      { nama: 'Greenhouse 01', luas: 0.6, lokasi: 'Kec. Megamendung', status: 'Aktif' }
    ],
    tanaman: [
      { nama: 'Padi Pandan Wangi', lokasi: 'Sawah Blok A1', tanggal: '2026-10-12', status: 'Siap Panen' },
      { nama: 'Jagung Manis Hibrida', lokasi: 'Kebun Timur B2', tanggal: '2026-11-05', status: 'Tumbuh' },
      { nama: 'Tomat Ceri Hidroponik', lokasi: 'Greenhouse 01', tanggal: '2026-11-20', status: 'Perawatan' }
    ],
    panen: [
      { komoditas: 'Padi Pandan Wangi', tanggal: '2026-12-02', jumlah: 1850, kualitas: 'Grade A' },
      { komoditas: 'Jagung Manis Hibrida', tanggal: '2026-12-08', jumlah: 920, kualitas: 'Grade A' },
      { komoditas: 'Tomat Ceri Hidroponik', tanggal: '2026-12-14', jumlah: 340, kualitas: 'Grade B' }
    ],
    penjualan: [
      { komoditas: 'Padi Pandan Wangi', pembeli: 'Pasar Tani Nusantara', tanggal: '2026-12-04', total: 14500000 },
      { komoditas: 'Jagung Manis Hibrida', pembeli: 'Koperasi Pangan Sejahtera', tanggal: '2026-12-10', total: 6440000 },
      { komoditas: 'Tomat Ceri Hidroponik', pembeli: 'FreshMart Depok', tanggal: '2026-12-15', total: 5100000 }
    ],
    aktivitas: [
      { kegiatan: 'Penjualan Padi Pandan Wangi ke Pasar Tani Nusantara', tanggal: '2026-12-04', status: 'Selesai' },
      { kegiatan: 'Pencatatan Hasil Panen Jagung Manis (920 kg)', tanggal: '2026-12-08', status: 'Tercatat' },
      { kegiatan: 'Pemeliharaan Tomat Ceri di Greenhouse 01', tanggal: '2026-12-14', status: 'Berjalan' }
    ]
  };

  function getData() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) {
        localStorage.setItem(STORE_KEY, JSON.stringify(DEFAULT_DATA));
        return JSON.parse(JSON.stringify(DEFAULT_DATA));
      }
      const parsed = JSON.parse(raw);
      return parsed && parsed.lahan ? parsed : JSON.parse(JSON.stringify(DEFAULT_DATA));
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Gagal menyimpan data:', e);
    }
  }

  function resetData() {
    const fresh = JSON.parse(JSON.stringify(DEFAULT_DATA));
    saveData(fresh);
    return fresh;
  }

  function formatRupiah(angka) {
    return 'Rp ' + (Number(angka) || 0).toLocaleString('id-ID');
  }

  function todayStr() {
    return new Date().toISOString().split('T')[0];
  }

  global.PanenkuStore = {
    getData: getData,
    saveData: saveData,
    resetData: resetData,
    formatRupiah: formatRupiah,
    todayStr: todayStr,
    getAuth: function () {
      try {
        return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
      } catch (e) {
        return null;
      }
    },
    setAuth: function (user) {
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    },
    clearAuth: function () {
      localStorage.removeItem(AUTH_KEY);
    }
  };
})(window);
