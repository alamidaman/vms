# PPAI Alam Idaman VMS — GitHub Pages Edition

Versi statik untuk GitHub Pages. Tiada PHP diperlukan.

## Deploy

1. Extract ZIP ini.
2. Upload **semua kandungan di dalam folder** `PPAI_Alam_Idaman_VMS_GitHub` ke root repository `alamidaman/vms` (bukan ke dalam `admin/`).
3. Pastikan `index.html`, `admin/`, `assets/` dan `app/` berada sebaris di root repository.
4. Commit ke branch `main`.
5. Buka `https://alamidaman.github.io/vms/` atau `https://alamidaman.github.io/vms/admin/`.

## Modul

- Login / Logout
- Dashboard
- Carian No Plate
- Penduduk
- Kenderaan
- Pengurusan Perubahan
- Senarai Pelawat (Pelawat, Delivery dan Open House)
- Email Log
- Settings

## Integrasi

Kod modul asal HTML/JavaScript dikekalkan dan menggunakan deployment Google Apps Script yang telah digunakan dalam sumber asal. Panggilan GET menggunakan JSONP untuk mengelakkan sekatan CORS. Login POST masih memerlukan deployment GAS memulangkan JSON yang mengandungi `success` dan `token`.

## Had keselamatan GitHub Pages

GitHub Pages ialah hosting statik. Tiada PHP Session atau penyimpanan token di server. Token login disimpan dalam `sessionStorage` browser dan dihantar kepada Apps Script bagi setiap permintaan. Apps Script perlu mengesahkan token dan kebenaran bagi setiap action. Jangan anggap ini setara keselamatan PHP Session.

## Aset

`assets/logo.svg` dan `assets/banner.svg` ialah aset pengganti sementara kerana fail logo/banner asal tidak disertakan dalam bahan sumber yang diterima. Boleh gantikan dengan imej rasmi kemudian.

## Penting

Upload ke **root repository**, bukan ke `admin/`. Jika diletakkan di `admin/`, GitHub Pages boleh memaparkan README atau struktur yang salah dan URL modul tidak sepadan.
