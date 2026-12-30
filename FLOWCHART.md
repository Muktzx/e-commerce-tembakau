# Flowchart Alur E-Commerce SW Harum

## 1. Alur Utama User (Customer Journey)

```mermaid
graph TD
    A[👤 User Membuka Website] --> B{Halaman mana?}
    B -->|Pertama Kali| C[📍 index.html<br/>Homepage]
    B -->|Lihat Produk| D[📍 products.html<br/>Daftar Produk]
    
    C --> E[Baca Deskripsi<br/>SW Harum]
    E --> F[Klik 'Lihat Produk']
    F --> D
    
    D --> G[🔍 Filter & Search]
    G --> H{Pilihan}
    H -->|Lihat Detail| I[📍 detail.html<br/>Detail Produk]
    H -->|Lanjut Belanja| D
    
    I --> J{Aksi}
    J -->|Tambah Keranjang| K[➕ Item ke Cart<br/>localStorage]
    J -->|Tambah Wishlist| L[❤️ Item ke Wishlist<br/>localStorage]
    J -->|Kembali| D
    
    K --> M{Lanjut Belanja?}
    L --> M
    M -->|Ya| D
    M -->|Tidak| N[📍 cart.html<br/>Keranjang Belanja]
    
    N --> O[📋 Review Item<br/>Lihat Total Harga]
    O --> P{Aksi}
    P -->|Ubah Jumlah| N
    P -->|Hapus Item| N
    P -->|Lanjut| Q[📍 checkout.html<br/>Halaman Checkout]
    
    Q --> R[📝 Isi Form Checkout]
    R --> S[Pilih Metode Pembayaran]
    S --> T[📤 Submit Pesanan<br/>POST ke Server]
    
    T --> U{Pembayaran<br/>Berhasil?}
    U -->|✅ Ya| V[📍 after-checkout.html<br/>Konfirmasi Pesanan]
    U -->|❌ Tidak| W[Tampilkan Error<br/>Kembali ke Form]
    W --> R
    
    V --> X[🎉 Terima Kasih<br/>Nomor Order<br/>Instruksi Selanjutnya]
    X --> Y[🔄 Reset Cart<br/>Kembali ke Homepage]
```

---

## 2. Alur Data & Penyimpanan

```mermaid
graph LR
    A[App.js<br/>State Management] --> B{Data Source}
    
    B -->|Client Side| C[localStorage]
    C -->|Simpan| C1["🔹 Cart<br/>🔹 Wishlist<br/>🔹 Theme"]
    C -->|Load| C2["loadState()"]
    
    B -->|Server Side| D[Firebase]
    D -->|Firestore| D1["📦 Products<br/>📦 Orders"]
    D -->|Storage| D2["🖼️ Product Images"]
    
    B -->|Fallback| E[data.js<br/>Default Products]
    
    A --> F["🔧 Functions:<br/>- formatCurrency<br/>- saveState<br/>- loadState<br/>- getCategories"]
```

---

## 3. Alur Admin Dashboard

```mermaid
graph TD
    A[👨‍💼 Admin Login] --> B[📍 admin.html]
    
    B --> C[Lihat Daftar Produk<br/>dari Firestore]
    
    C --> D{Aksi Admin}
    
    D -->|Tambah| E[📝 Form Tambah Produk]
    D -->|Edit| F[✏️ Form Edit Produk]
    D -->|Hapus| G[🗑️ Konfirmasi Hapus]
    
    E --> H["🔄 INSERT ke Firestore<br/>+ Upload Gambar<br/>ke Storage"]
    F --> I["🔄 UPDATE Firestore<br/>+ Update Gambar<br/>di Storage"]
    G --> J["🔄 DELETE dari Firestore<br/>+ Hapus Gambar<br/>dari Storage"]
    
    H --> K[✅ Produk Tersimpan]
    I --> K
    J --> K
    
    K --> L{Lanjut?}
    L -->|Ya| D
    L -->|Tidak| M[🔙 Kembali ke List]
    M --> C
```

---

## 4. Alur File & Struktur

```mermaid
graph TD
    A["📱 index.html<br/>Homepage"] --> B["🎨 styles.css<br/>Styling Global"]
    
    C["📱 products.html<br/>Daftar Produk"] --> B
    D["📱 detail.html<br/>Detail Produk"] --> B
    E["📱 cart.html<br/>Keranjang"] --> B
    F["📱 checkout.html<br/>Checkout"] --> B
    G["📱 after-checkout.html<br/>Konfirmasi"] --> B
    H["👨‍💼 admin.html<br/>Admin Panel"] --> B
    
    A --> I["⚙️ app.js<br/>Main Logic"]
    C --> J["⚙️ shop.js<br/>Product Logic"]
    D --> K["⚙️ detail.js<br/>Detail Logic"]
    H --> L["⚙️ admin.js<br/>Admin Logic"]
    
    I --> M["📊 data.js<br/>Default Products"]
    J --> M
    
    I --> N["🔧 firebase-config.js<br/>Firebase Setup"]
    J --> N
    L --> N
    
    N --> O["🔥 firebase-service.js<br/>Firebase Methods"]
    O --> P["☁️ Firebase<br/>Firestore + Storage"]
    
    I --> Q["⚙️ Manage State<br/>- cart<br/>- wishlist<br/>- theme<br/>- search"]
```

---

## 5. Alur Fitur Tambahan

```mermaid
graph TD
    A["🌙 Theme Toggle"] --> B["loadState('theme')"]
    B --> C{"Dark atau<br/>Light?"}
    C -->|Dark| D["Terapkan Dark Mode<br/>+ Simpan ke localStorage"]
    C -->|Light| E["Terapkan Light Mode<br/>+ Simpan ke localStorage"]
    
    F["🔍 Search & Filter"] --> G["Input Search Text"]
    G --> H["Filter Products<br/>Berdasarkan Nama"]
    H --> I["Filter Products<br/>Berdasarkan Category"]
    I --> J["Render Grid Produk<br/>Hasil Filter"]
    
    K["❤️ Wishlist"] --> L["Add/Remove dari<br/>localStorage"]
    L --> M["Tampilkan di<br/>wishlist-list"]
    
    N["💰 Pricing & Currency"] --> O["formatCurrency()"]
    O --> P["Format Rp.xxxxx<br/>Locale: id-ID"]
```

---

## 6. Tabel Mapping File & Fungsi

| File | Tujuan | Main Functions |
|------|--------|-----------------|
| `index.html` | Homepage utama | - |
| `products.html` | Halaman daftar produk | Render grid produk |
| `detail.html` | Detail satu produk | Tampil detail, add to cart |
| `cart.html` | Keranjang belanja | Review cart, update qty |
| `checkout.html` | Form checkout | Submit pesanan |
| `after-checkout.html` | Konfirmasi sukses | Terima kasih + order info |
| `admin.html` | Dashboard admin | CRUD produk |
| `app.js` | Logic utama | State mgmt, format, filter |
| `shop.js` | Logic shop | Product rendering |
| `detail.js` | Logic detail | Product detail, add cart |
| `admin.js` | Logic admin | CRUD operations |
| `data.js` | Default data | Fallback products |
| `firebase-config.js` | Konfigurasi Firebase | Init Firebase |
| `firebase-service.js` | Service Firebase | CRUD Firestore + Storage |
| `styles.css` | Styling global | Responsive design |

---

## 7. Alur Data Flow Lengkap

```mermaid
graph LR
    A["👤 User Input"] --> B["JavaScript Handler"]
    B --> C{"Local atau<br/>Cloud?"}
    
    C -->|Local| D["localStorage<br/>- cart<br/>- wishlist<br/>- theme"]
    
    C -->|Cloud| E["Firebase API"]
    E --> F{"Read atau<br/>Write?"}
    
    F -->|Read| G["Query Firestore<br/>products collection"]
    G --> H["Get JSON Data"]
    
    F -->|Write| I["Add/Update/Delete<br/>Firestore docs"]
    I --> J["Upload/Delete<br/>Storage images"]
    
    H --> K["Update UI<br/>Render DOM"]
    J --> K
    D --> K
    
    K --> L["👤 User Lihat Hasil"]
```

---

## 8. Security & Rules

```mermaid
graph TD
    A["firestore.rules"] --> B["Kontrol akses<br/>Firestore"]
    B --> C{"User autentik?"}
    C -->|Ya| D["Baca products:<br/>Public read"]
    C -->|Admin| E["Tulis/Update:<br/>Admin only"]
    
    F["storage.rules"] --> G["Kontrol akses<br/>Firebase Storage"]
    G --> H{"User autentik?"}
    H -->|Ya| I["Baca images:<br/>Public read"]
    H -->|Admin| J["Upload/Delete:<br/>Admin only"]
```

---

## Ringkasan Alur

1. **User Landing** → Homepage (index.html)
2. **Browse** → Products (products.html) + Filter + Search
3. **Detail** → Product detail (detail.html)
4. **Add** → Cart / Wishlist (localStorage)
5. **Review** → Cart (cart.html)
6. **Checkout** → Form (checkout.html)
7. **Payment** → Process order
8. **Confirm** → After checkout (after-checkout.html)
9. **Admin** → Manage products (admin.html + Firebase)

**Data Storage:**
- 🔹 **Client:** localStorage (cart, wishlist, theme)
- ☁️ **Server:** Firebase Firestore (products, orders) + Storage (images)
- 📦 **Fallback:** data.js (default products)
