LAPORAN
Topik: Proses Bisnis & Kebutuhan Sistem E-Commerce UMKM

1. Contoh Perusahaan menurut Klasifikasi E-Commerce

- C2C (Consumer-to-Consumer): OLX Indonesia
  Penjelasan: OLX mempertemukan penjual individu dengan pembeli individu. Platform bertindak sebagai perantara iklan/transaksi, sedangkan barang dijual langsung antar konsumen.

- B2C (Business-to-Consumer): ZALORA Indonesia
  Penjelasan: ZALORA menjual produk dari brand/perusahaan langsung ke konsumen akhir melalui katalog digital, keranjang belanja, dan checkout online.

------------------------------------------------------------
LAPORAN PEMBUATAN WEBSITE
Topik: Proses Bisnis & Kebutuhan Sistem E-Commerce UMKM
Tujuan: Mahasiswa mampu menganalisis proses bisnis UMKM, mengidentifikasi kebutuhan sistem E-Commerce, dan menyiapkan dasar untuk pengembangan website yang sudah dibuat.

STUDI KASUS BERDASARKAN WEBSITE YANG DIBUAT

2. Profil UMKM
- Nama usaha: SW Harum
- Jenis produk/jasa: Toko tembakau dan produk tingwe (Dewa Bacco dan varian rasa)
- Target pasar: Pelanggan dewasa penikmat tembakau, pembeli retail, dan komunitas pelanggan sekitar toko
- Kondisi saat ini:
  - Sudah memiliki website e-commerce berbasis halaman statis + JavaScript.
  - Menyediakan katalog produk, pencarian, filter kategori, wishlist, cart, checkout, dan halaman konfirmasi.
  - Sudah ada halaman admin untuk kelola produk dengan integrasi Firebase (Firestore + Storage).

3. Proses Bisnis Saat Ini (AS-IS)

Alur sebelum digitalisasi penuh (kondisi umum UMKM sejenis):
- Promosi: media sosial dan komunikasi langsung.
- Pemesanan: chat/telepon manual.
- Pembayaran: COD atau transfer, konfirmasi manual.
- Pengiriman: antar langsung/kurir lokal.
- Pencatatan: stok dan pesanan tidak terpusat.

Flowchart AS-IS:
Pelanggan -> Lihat promosi sosmed -> Chat/telepon -> Penjual cek stok manual -> Konfirmasi pesanan -> Pembayaran manual -> Pengiriman -> Selesai

4. Identifikasi Masalah
- Informasi produk belum terpusat jika hanya mengandalkan chat/sosmed.
- Proses pemesanan berulang di chat menyebabkan potensi salah input.
- Rekap pesanan tidak otomatis sehingga sulit evaluasi penjualan.
- Update katalog memerlukan proses manual yang kurang efisien.
- Pengalaman pelanggan kurang optimal karena belum ada alur checkout terstruktur.

5. Usulan Proses Bisnis (TO-BE)

Proses TO-BE yang diterapkan pada website SW Harum:
- Pelanggan membuka website -> melihat katalog produk.
- Pelanggan menggunakan pencarian/filter -> memilih produk.
- Pelanggan menambah produk ke keranjang.
- Pelanggan checkout (isi nama, WhatsApp, alamat, metode bayar).
- Sistem membuat data checkout dan menampilkan halaman konfirmasi pesanan.
- Admin mengelola katalog melalui halaman admin (tambah, ubah, hapus produk) dengan Firebase.

Flowchart TO-BE:
Pelanggan -> Beranda/Produk -> Cari & pilih produk -> Tambah ke cart -> Checkout -> Konfirmasi pesanan (after-checkout) -> Admin proses order

6. Kebutuhan Sistem

Fungsional (sesuai implementasi website):
- Menampilkan katalog produk (nama, kategori, harga, stok, deskripsi, gambar).
- Pencarian produk berdasarkan kata kunci.
- Filter produk berdasarkan kategori.
- Fitur wishlist produk.
- Fitur keranjang belanja (tambah, kurang, hapus item).
- Halaman checkout dengan form data pelanggan.
- Pilihan metode pembayaran (COD, transfer bank, e-wallet).
- Halaman konfirmasi setelah checkout berhasil.
- Halaman detail produk.
- Dashboard admin untuk CRUD produk (dengan upload gambar).
- Integrasi Firebase Firestore/Storage untuk data produk.

Non-Fungsional:
- Responsif untuk desktop dan mobile.
- Performa ringan karena berbasis HTML/CSS/JS vanilla.
- Keamanan dasar: validasi form input dan rules Firebase.
- Ketersediaan data produk secara real-time melalui backend Firebase.
- Usability: navigasi sederhana (Beranda, Produk, Keranjang, Checkout, Admin).

7. Rencana Pembuatan Website (Realisasi Proyek)

Platform yang digunakan pada tugas ini:
- Frontend: HTML5, CSS3, JavaScript
- Backend-as-a-Service: Firebase (Firestore + Storage)

Alasan pemilihan:
- Cepat dikembangkan untuk tugas akademik.
- Struktur sederhana, mudah dipahami dan diuji.
- Firebase mempermudah pengelolaan data produk tanpa membuat server sendiri.

Tahapan yang dilakukan:
- Mendesain halaman utama dan identitas brand SW Harum.
- Membuat modul data produk dan utilitas cart/wishlist.
- Membangun alur produk -> cart -> checkout -> konfirmasi.
- Menambahkan halaman admin untuk kelola produk.
- Menyambungkan aplikasi ke Firebase.

8. Desain Awal Website (UI/UX)

Sitemap website (sesuai proyek):
- index.html (Beranda)
- products.html (Katalog Produk)
- detail.html (Detail Produk)
- cart.html (Keranjang)
- checkout.html (Checkout)
- after-checkout.html (Konfirmasi)
- admin.html (Admin Produk)

Struktur menu utama:
Beranda | Produk | Keranjang | Checkout | Admin

Wireframe sederhana:
- Homepage:
  [Header + Navigasi]
  [Hero SW Harum]
  [Highlight produk]
  [Katalog ringkas]
  [Wishlist dan keranjang ringkas]

- Halaman produk:
  [Search]
  [Filter kategori]
  [Grid produk]
  [Aksi: wishlist, tambah keranjang, lihat detail]

- Halaman checkout:
  [Form pelanggan]
  [Pilih metode pembayaran]
  [Ringkasan total pesanan]

9. Progress Pembuatan Website

Progress yang sudah ada (berdasarkan file proyek):
- Halaman beranda, produk, keranjang, checkout, detail, admin, dan konfirmasi sudah dibuat.
- Alur cart dan checkout sudah berjalan di sisi frontend.
- Data keranjang/wishlist menggunakan localStorage.
- Konfirmasi order menggunakan sessionStorage.
- Integrasi Firebase untuk kelola produk tersedia.

10. Fitur/Menu yang Akan Dibangun

Fitur yang sudah dibangun:
- Home
- Produk
- Detail Produk
- Keranjang
- Checkout
- Konfirmasi Pesanan
- Admin Produk

Pengembangan lanjutan yang disarankan:
- Manajemen order end-to-end (status: baru, diproses, dikirim, selesai)
- Login admin dan autentikasi pengguna
- Integrasi pembayaran otomatis (payment gateway)
- Riwayat transaksi pelanggan
- Laporan penjualan periodik

11. Dokumentasi Awal

Dokumentasi yang dapat dilampirkan dari proyek ini:
- Screenshot halaman Beranda (index.html)
- Screenshot halaman Produk (products.html)
- Screenshot halaman Keranjang (cart.html)
- Screenshot halaman Checkout (checkout.html)
- Screenshot halaman Admin (admin.html)
- Screenshot halaman Konfirmasi (after-checkout.html)

Catatan observasi implementasi:
- Branding dan konten bisnis sudah menyesuaikan UMKM SW Harum.
- Alur pembelian dari pilih produk sampai checkout sudah terstruktur.
- Sistem sudah siap dijadikan dasar pengembangan tahap lanjutan.

12. Manfaat Penggunaan Website E-Commerce bagi UMKM SW Harum
- Katalog produk menjadi terpusat dan mudah diakses pelanggan.
- Proses pemesanan lebih cepat dibanding chat manual.
- Pengalaman pelanggan lebih baik karena ada alur cart dan checkout.
- Admin lebih mudah update produk tanpa mengubah banyak file.
- Menjadi fondasi digital untuk pengembangan bisnis lebih luas.

Penutup
Laporan ini sudah disesuaikan dengan studi kasus website yang memang dibuat pada proyek ini, yaitu website e-commerce SW Harum. Dokumen dapat langsung digunakan sebagai laporan tugas dan tinggal ditambahkan screenshot bukti implementasi dari setiap halaman.
