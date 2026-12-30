# Tutorial Aktifkan Firestore Write, Storage Upload, dan Bucket

Dokumen ini mengikuti struktur web kamu saat ini: admin tambah produk dari `admin.html`, data ke Firestore, gambar ke Storage.

## 1) Aktifkan Firestore dan pasang rules

1. Buka Firebase Console.
2. Pilih project: `e-commerce-7d5a0`.
3. Masuk ke **Firestore Database**.
4. Jika belum ada database, klik **Create database**.
5. Pilih region terdekat.
6. Buka tab **Rules**.
7. Copy isi file `firestore.rules` dari project ini, lalu paste ke editor Rules.
8. Klik **Publish**.

## 2) Aktifkan Storage dan pastikan bucket benar

1. Di Firebase Console, buka **Storage**.
2. Jika belum aktif, klik **Get started** lalu lanjutkan sampai bucket dibuat.
3. Bucket default normalnya bernama salah satu berikut:
   - `e-commerce-7d5a0.appspot.com`
   - `e-commerce-7d5a0.firebasestorage.app`
4. Pastikan nilai `storageBucket` di `firebase-config.js` sama dengan bucket yang muncul di Storage.

Jika upload gagal dengan error bucket, coba ubah `storageBucket` di `firebase-config.js` ke:
- `e-commerce-7d5a0.appspot.com`

## 3) Pasang Storage Rules agar upload gambar diizinkan

1. Masuk ke **Storage**.
2. Buka tab **Rules**.
3. Copy isi file `storage.rules` dari project ini.
4. Paste ke editor Rules.
5. Klik **Publish**.

## 3b) Jika muncul "To use Storage, upgrade your project's pricing plan"

Jika tampilan Storage meminta upgrade pricing plan, artinya upload file ke Firebase Storage belum bisa dipakai di plan saat ini.

Kamu tetap bisa lanjut jualan web dengan cara ini:

1. Upload gambar produk ke layanan lain (contoh: Imgur, Cloudinary, atau Google Drive public link).
2. Di `admin.html`, isi kolom **Atau URL gambar**.
3. Jangan pilih file pada input **Gambar produk**.
4. Klik **Simpan Produk**.

Catatan:
- Sistem admin di proyek ini sudah dibuat fallback: jika upload file gagal karena Storage/billing dan URL gambar diisi, produk tetap akan tersimpan memakai URL gambar.
- Kalau kolom URL kosong, simpan produk akan ditolak dan menampilkan panduan di halaman admin.

## 3c) Saran tempat upload gambar yang paling aman

Kalau kamu tidak bisa pakai Firebase Storage, pilih salah satu ini:

1. **Cloudinary** - paling cocok untuk web karena link gambar langsung bisa dipakai.
2. **Imgur** - mudah dipakai untuk tugas atau demo.
3. **Firebase Storage** - pilihan terbaik kalau plan sudah mendukung upload.

### Cara pakai Cloudinary di project ini

1. Buka Cloudinary dan buat akun.
2. Masuk ke **Dashboard**.
3. Salin **Cloud name**.
4. Masuk ke **Settings** > **Upload**.
5. Buat **Upload preset** baru.
6. Ubah preset menjadi **Unsigned**.
7. Salin nama preset itu ke `firebase-config.js`.
8. Isi variabel berikut:
   - `window.CLOUDINARY_CLOUD_NAME`
   - `window.CLOUDINARY_UPLOAD_PRESET`
9. Buka `admin.html`.
10. Upload gambar lewat form admin.

Jika Cloudinary aktif, web ini akan mengirim file gambar langsung ke Cloudinary dan menyimpan link hasil upload ke Firestore.

### Kenapa Google Drive sering tidak muncul?

Link Google Drive biasa bukan direct image URL. Website butuh link gambar langsung, bukan link halaman preview.

Kalau kamu tetap mau pakai Drive, pastikan link yang dipasang benar-benar direct image, misalnya hasil publikasi yang bisa dibuka langsung sebagai file gambar. Namun, untuk web toko, Cloudinary atau Firebase Storage jauh lebih stabil.

### Format link yang benar

Yang bisa dipakai di kolom URL gambar adalah link seperti:

- `https://res.cloudinary.com/.../image/upload/...`
- `https://i.imgur.com/...jpg`
- `https://firebasestorage.googleapis.com/...`

Yang biasanya tidak cocok:

- Link preview Google Drive biasa
- Link folder Google Drive
- Link yang butuh login dulu

## 4) Uji dari website

1. Buka `admin.html`.
2. Isi form produk.
3. Pilih file gambar (jpg/png/webp).
4. Klik **Simpan Produk**.
5. Cek hasil di `products.html`.

## 5) Cek cepat kalau masih error

### A. Firestore permission denied
- Cek Rules Firestore sudah dipublish.
- Cek koleksi yang dipakai adalah `products`.

### B. Storage unauthorized / permission denied
- Cek Rules Storage sudah dipublish.
- Pastikan file yang diupload adalah gambar.
- Pastikan ukuran file < 5MB.

### C. Bucket not found / object-not-found
- Cek `storageBucket` di `firebase-config.js`.
- Samakan dengan bucket default yang tampil di halaman Storage.

## 6) Catatan keamanan

Rules di file ini dibuat untuk kebutuhan tugas/demo agar write/upload langsung jalan.
Untuk production, sebaiknya pakai Firebase Auth dan batasi write hanya admin.
