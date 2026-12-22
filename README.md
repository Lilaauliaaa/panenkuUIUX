# Panenku — Sistem Informasi Manajemen Pertanian dan Hasil Panen (Kelompok 9)

Project Desain UI/UX Pemrograman Web (**STT Terpadu Nurul Fikri**) yang dibangun berdasarkan desain Figma (`LOGIN`, `DASHBOARD`, `DATA LAHAN`, `DATA TANAMAN`, `HASIL PANEN`, `PENJUALAN`) dan memenuhi seluruh aturan modul tugas.

## Struktur Project

```text
panenku-figma-app/
├── index.html          # Frontend (Tailwind CSS): Landing Page, Carousel, Promosi (Gambar, Multimedia, Text), Form Pemesanan
├── login.html          # Login User (Tailwind CSS) sesuai LOGIN.svg
├── wireframes.html     # Galeri 6 Wireframe Figma
├── admin/
│   ├── index.html      # Backend (AdminLTE 3 Bootstrap): Dashboard + 4 Modul Form CRUD & Pencarian sesuai Figma
│   └── app.js          # Logika CRUD + Pencarian Real-time (LocalStorage)
├── assets/
│   ├── img/            # Aset gambar lokal pertanian
│   └── js/store.js     # Shared data store Frontend <-> Backend
└── figma-exports/      # 6 file SVG asli dari Figma
```

## Kesesuaian dengan Modul
1. **Wireframe (Minimal 5):** 6 desain Figma tersedia di `figma-exports/` dan `wireframes.html`.
2. **Frontend (Tailwind CSS):** `index.html` (Landing page, Promosi Gambar/Multimedia/Text, Carousel, Form) + `login.html` (Login User).
3. **Backend (AdminLTE Bootstrap):** `admin/index.html` berisi **4 Form CRUD** (*Data Lahan, Data Tanaman, Hasil Panen, Penjualan*) beserta **4 Tabel List Data dengan Pencarian** (+ tabel *Aktivitas terbaru* di Dashboard).

## Akun Demo Login
- **Username:** `admin`
- **Password:** `admin123`
