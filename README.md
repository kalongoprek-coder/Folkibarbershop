# FÓLKI Barbershop — Bekasi

Website editorial FÓLKI dengan reservasi melalui konfirmasi WhatsApp dan satu panel maintenance privat. Tidak ada pembayaran online atau akun pelanggan.

## Menjalankan lokal

```bash
npm install
npm run dev
```

Tanpa environment Supabase, halaman publik memakai data lengkap `PLACEHOLDER` dari `src/data/fallbackConfig.js`. Panel admin hanya bisa digunakan setelah Supabase disiapkan.

Untuk memakai Supabase:

1. Buat project Supabase dan salin `.env.example` menjadi `.env.local`.
2. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dengan project URL dan anon/publishable key. Jangan gunakan service-role key.
3. Jalankan `supabase/schema.sql`, lalu migrasi `20261228154500_add_service_price_note.sql` dan `20261228155000_add_motion_video_support.sql` secara berurutan melalui SQL Editor. Terakhir jalankan `supabase/seed.sql`. Migrasi media memperbarui batas bucket untuk dukungan video; jangan melewati langkah ini pada setup baru.
4. Di Authentication > Providers/Settings, nonaktifkan public sign-up. Buat tepat satu akun email/password admin dari Dashboard (bukan dari halaman publik).
5. Pastikan email akun Auth adalah `prakosoagung556@gmail.com`, lalu jalankan `supabase/migrations/20261228162241_register_folki_admin.sql` melalui SQL Editor. Jalankan migrasi ini terpisah setelah akun dibuat; migrasi menghubungkan UUID Auth ke `admin_users`, tidak membuat akun atau password, dan gagal dengan pesan jelas jika akun belum dibuat.
6. Masuk dari `/admin/login` menggunakan kredensial akun Auth tersebut.
7. Ganti semua nilai awal `PLACEHOLDER` (termasuk nomor WhatsApp contoh `6280000000000`): jam buka, nomor WhatsApp admin, tautan Maps/Instagram/Google Review, skor/periode ulasan, alt text, serta semua gambar. Tambahkan paket potongan beserta isi dan harga yang sudah disetujui melalui tab Menu & Paket. Foto hero dapat diganti dari tab Pengaturan & Hero; pilih gambar JPEG/PNG/WebP maksimal 10 MB. Panel mengompresi ke WebP sebelum upload.

## Deploy ke Vercel

1. Hubungkan repositori ke Vercel dan tambahkan `NEXT_PUBLIC_SUPABASE_URL` serta `NEXT_PUBLIC_SUPABASE_ANON_KEY` pada Environment Variables untuk environment yang digunakan.
2. Pastikan anon/public key hanya memiliki hak sesuai RLS; halaman admin memakai Supabase Auth + `admin_users`, bukan secret key.
3. Deploy. `/` dibangun statis/ISR selama satu jam dan setiap perubahan terotorisasi meminta revalidasi langsung. `/admin` dan `/admin/login` tidak masuk cache publik.
4. Periksa deployment preview sebelum mengiklankan nomor WhatsApp dan alamat.

Sebelum promosi besar, periksa batas kuota, kemungkinan auto-pause, dan ketentuan komersial resmi Vercel serta Supabase yang berlaku saat itu. Saat pesan promo ramai, siapkan **Quick Replies** WhatsApp Business untuk pertanyaan jam, alamat, layanan, dan konfirmasi slot; konfirmasi akhir jadwal tetap manual.

## Perintah pemeriksaan

```bash
npm test
npm run lint
npm run build
```

## Barometer produk

- [PRD](./docs/PRD.md)
- [Design System](./docs/DESIGN_SYSTEM.md)
- [Architecture](./docs/ARCHITECTURE.md)
