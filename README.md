# Hanss X Delora

Proyek ini adalah platform dApp cross-chain (Swap & Bridge) yang menggunakan **pnpm** workspace (monorepo). Proyek ini terdiri dari dua layanan utama:
1. **Frontend (React + Vite, Tailwind)** di folder `artifacts/hanss-x-delora`
2. **Backend (API Server)** di folder `artifacts/api-server`

## Prasyarat
Pastikan sistem Anda sudah menginstall hal berikut:
- **Node.js** (versi LTS disarankan)
- **pnpm** (Jika belum punya, bisa install via `npm i -g pnpm`)
- **npx** (Bawaan dari npm)

## Cara Menjalankan Proyek secara Lokal

Berikut adalah cara termudah dan tercepat untuk menjalankan aplikasi (frontend dan backend) secara bersamaan di terminal.

### Langkah 1: Install Dependensi
Buka terminal interaktif Anda pada direktori _root_ proyek (`Hanss-Delora-Cross`), kemudian jalankan perintah untuk mengunduh semua packages:
```bash
pnpm install
```

### Langkah 2: Menjalankan Frontend dan Backend
Anda dapat menjalankan kedua _server_ sekaligus tanpa perlu membuka banyak terminal. Eksekusi perintah berikut di root folder Anda:
```bash
npx concurrently "cd artifacts/api-server && PORT=5000 npx pnpm run dev" "cd artifacts/hanss-x-delora && PORT=5173 BASE_PATH=/ npx pnpm run dev"
```

Alternatif jika tanpa npx (bisa dengan mengeksekusi ini jika *concurrently* belum terinstall secara global):
```bash
# Terminal 1 (Backend API):
cd artifacts/api-server
PORT=5000 pnpm run dev

# Terminal 2 (Frontend React):
cd artifacts/hanss-x-delora
PORT=5173 BASE_PATH=/ pnpm run dev
```

### Langkah 3: Buka Browser
Setelah *scripts* berjalan, Anda dapat berinteraksi dengan aplikasi melewati:
- **Frontend DApp (Visual antarmuka):** [http://localhost:5173](http://localhost:5173) 
- **Backend Server proxy:** Log akan menampilkan status API proxy yang berjalan di port `5000`.

---

## Catatan Tambahan
- Aplikasi ini sudah dioptimasi sehingga tidak menggunakan animasi berbasis library eksternal DOM seperti `anime.js`. Elemen-elemen akan termuat seketika dan stabil. 
- Jika port bentrok atau gagal *binding* pastikan tidak ada aplikasi (seperti React instance lain, Docker, dsb) yang menempati port *5173* atau *5000* Anda.
