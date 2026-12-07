# Website Demi Bumi Palu

Vite + React, animasi dengan GSAP (ScrollTrigger, SplitText) dan scroll halus dengan Lenis.

## Jalankan di komputer

```powershell
npm install
npm run dev
```

Buka http://localhost:5173

## Ubah isi

Semua teks, foto, tim, kegiatan, dan kontak ada di `src/data.js`.
Foto ada di `public/img/`. Tampilan di `src/styles.css`, animasi di `src/App.jsx`.

## Deploy ke Vercel

Cara 1, lewat GitHub:
1. Buat repo baru di GitHub, lalu push folder ini.
2. Di vercel.com, pilih **Add New → Project**, lalu impor repo tersebut.
3. Vercel otomatis mengenali Vite: build `npm run build`, output `dist`. Klik **Deploy**.

Cara 2, lewat terminal:
```powershell
npx vercel
```
