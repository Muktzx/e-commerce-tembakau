# SW Harum — E-Commerce Tembakau & Produk Tingwe

Website e-commerce UMKM **SW Harum** (toko tembakau *Dewa Bacco* & produk tingwe) berbasis HTML, CSS, JavaScript, dan Firebase (Firestore, Storage, Hosting).

## Fitur Utama

### Pelanggan
- **Beranda** (`index.html`) responsif dengan toggle tema (*Mode Hangat*)
- **Katalog Produk** (`products.html`) dengan pencarian & filter kategori
- **Detail Produk** (`detail.html`)
- **Wishlist & Keranjang Belanja** (`cart.html`) tersimpan di `localStorage`
- **Checkout** (`checkout.html`) dengan form data pelanggan & pilihan pembayaran (COD, transfer bank, e-wallet)
- **Konfirmasi Pesanan** (`after-checkout.html`)
- **Autentikasi & Profil** (`register.html`, `login.html`, `profile.html`)

### Admin
- **Login Admin** (`admin-login.html`)
- **Dashboard & Kelola Produk** (`admin-dashboard.html`, `admin.html`) — CRUD produk & upload gambar ke Firebase

## Teknologi
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend / Layanan:** Firebase (Firestore, Storage, Hosting)
- **Aturan Keamanan:** `firestore.rules` & `storage.rules`

## Dokumentasi Tambahan
- `FIREBASE_SETUP_TUTORIAL.md` — Panduan konfigurasi Firebase
- `FLOWCHART.md` — Diagram alur sistem
- `laporan_e-commerce_umkm.md` — Analisis proses bisnis & kebutuhan sistem
- `prototype-wireframe.svg` — Wireframe antarmuka
