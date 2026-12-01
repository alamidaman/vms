# PPAI Alam Idaman VMS – PHP Session Edition

## Kandungan
- PHP Session sebenar (`PPAI_VMS_SESSION`), cookie HttpOnly + SameSite=Lax, idle timeout 2 jam.
- Login disahkan oleh Google Apps Script sedia ada; token GAS disimpan di server dalam PHP session.
- Panggilan modul melalui `api.php`; token GAS tidak dihantar ke browser.
- Modul asal dikekalkan: Dashboard, Carian No Plate, Penduduk, Kenderaan, Pengurusan Perubahan, Senarai Pelawat (Pelawat/Delivery/Open House), Email Log dan Settings.
- Shared includes: `app/includes/header.php`, `nav.php`, `footer.php`.

## Pemasangan
1. Hosting mesti menyokong PHP 8.1+ dan extension cURL.
2. Upload semua kandungan folder ini ke `public_html` (atau subfolder yang sesuai). Pastikan struktur folder dikekalkan.
3. Salin aset asal ke `assets/logo.png` dan `assets/banner.jpg`. Fail asal HTML merujuk `../logo.png` dan `../banner.jpg`, tetapi aset tersebut tidak terdapat dalam fail yang dimuat naik dalam perbualan ini.
4. Semak URL GAS di `app/config.php` jika deployment berubah. Nilai awal diambil daripada fail yang diberikan:
   - Login/VMS API: `https://script.google.com/macros/s/AKfycbx9oBehFO9PApRCvdLTl7adSc4VRKfGvGOHJ5LsAVdnzQXEif0caZA_MJOZX3qKLFmLIA/exec`
   - Resident/EmailLog/Settings API: `https://script.google.com/macros/s/AKfycby9wbRoLvhfbOOS386zFsYE36vLdoyrGQ3eUq2V4hlZh0t2zKDUxkQK5bJQK319gzWScQ/exec`
5. Buka `https://domain-anda/` dan login.

## Aliran keselamatan
- Login: browser -> `api.php` -> GAS `doPost` action=login. PHP menyimpan token di `$_SESSION` dan regenerate session ID.
- Setiap halaman admin memanggil `require_login()`.
- `api.php` memeriksa PHP session dan menambah token GAS di server sebelum memanggil endpoint.
- `task=me` disemak dengan GAS; token GAS yang luput akan memusnahkan PHP session.
- Logout memanggil logout GAS dan memusnahkan PHP session.

## Nota keserasian backend
Fail login asal menyatakan endpoint `doPost` perlu memulangkan JSON bagi `action=login`. PHP bridge ini mengekalkan kontrak tersebut. Endpoint GET mesti menyokong parameter `callback` atau JSON biasa; bridge mengendalikan kedua-duanya. Ciri modul bergantung pada task/action yang sedia ada di Apps Script. Tiada perubahan dibuat kepada Google Sheets atau Apps Script.

## Semakan sebelum production
- Pastikan kedua-dua deployment GAS boleh diakses oleh sesiapa yang mempunyai URL (mengikut tetapan akses asal).
- Uji login, me, logout dan setiap modul pada hosting sebenar.
- Aktifkan HTTPS. Tetapan cookie Secure akan diaktifkan automatik apabila HTTPS dikesan.
- Jangan letakkan password atau token GAS dalam fail awam.
