# Portfolio Karunia Raharjo

Portfolio publik dan portal /admin berbasis Next.js, dengan Supabase Auth, Postgres, dan Storage.

## Lokal

1. Gunakan Node.js 22, lalu jalankan `npm ci` dan `npm run dev`.
2. Buka http://localhost:3000. Tanpa konfigurasi Supabase, beranda menampilkan konten awal dari lib/starter.json.
3. Untuk menguji build produksi, jalankan `npm run build` dan `npm start`.

## Hubungkan Supabase

1. Buat proyek Supabase khusus portfolio. Jalankan dua file SQL di supabase/migrations berurutan melalui SQL Editor, atau jalankan `supabase link --project-ref REF` dan `supabase db push`.
2. Di Authentication, nonaktifkan pendaftaran pengguna baru dan buat akun sendiri dengan email serta kata sandi. Tandai email tersebut terkonfirmasi saat membuat akun melalui Dashboard, lalu salin UID pengguna.
3. Tambahkan UID akun ke daftar admin melalui SQL Editor.

   ```sql
   insert into public.portfolio_admins (user_id) values ('UID-DARI-AUTHENTICATION');
   ```

4. Salin .env.example ke .env.local dan isi URL proyek serta publishable key dari dialog Connect. Mulai ulang Next.js. Buka /admin dan masuk dengan akun tadi. Jika akun disiapkan dengan kata sandi sementara, masukkan email di halaman login lalu pilih **Atur ulang kata sandi**.

## Rilis ke Vercel

Produksi: https://karuniaraharjo.vercel.app. Vercel mengikuti branch `portfolio-next` pada repositori GitHub. Push ke branch itu memicu build produksi. Branch `main` mengarahkan pengunjung GitHub Pages ke alamat produksi. Perubahan konten dari portal admin langsung dipublikasikan melalui Supabase.

Impor repositori ke Vercel dengan preset Next.js dan Node.js 22. Isi dua variabel dari .env.example pada lingkungan Production. Jalankan deploy setelah migrasi Supabase berhasil. Atur Site URL di Supabase Authentication ke alamat produksi dan tambahkan URL produksi yang diakhiri /admin ke Redirect URLs agar tautan pengaturan ulang kata sandi bekerja. Ganti DNS domain lama melalui Settings > Domains hanya jika Anda ingin memakai domain lama di Vercel.

## Kelola konten

Halaman Indonesia tersedia di / dan halaman English di /en. Isi kolom English di /admin dan pilih bahasa di pratinjau. Terjemahan bawaan dipakai untuk konten awal yang masih sama. Jika konten baru atau sudah diubah dan terjemahannya kosong, halaman English menampilkan teks Indonesia. Urutan, gambar, visibilitas, dan tautan dipakai bersama.

- Ubah konten di /admin. Simpan draf untuk menyimpan pekerjaan tanpa mengubah portfolio publik. Pratinjau mencakup perubahan yang belum disimpan.
- Publikasikan untuk menerbitkan satu versi lengkap dan memperbarui cache beranda. Jika Supabase gagal saat revalidasi berkala, Next.js mempertahankan halaman statis terakhir yang berhasil dibuat. Gambar baru yang disimpan di Supabase tetap memerlukan akses Storage.
- Urutan entri dan bagian di editor menentukan urutan publik. Perubahan bersamaan pada draf diperiksa berdasarkan revisi.
- Penyimpanan gambar memakai bucket privat. Gambar unggahan tersedia bagi publik setelah dirujuk oleh konten terbit. Melepas gambar dari konten memutus rujukan. File lama bisa dibersihkan melalui Storage Dashboard setelah memastikan file tidak digunakan di draf maupun versi terbit.
- Jangan masukkan service-role key ke aplikasi. Database membatasi perubahan berdasarkan UID admin dan pengunjung hanya dapat membaca versi terbit.

Seed berisi teks dan gambar dari portfolio lama serta satu entri proyek untuk portfolio ini. Untuk meregenerasi seed ketika menyiapkan instalasi baru, jalankan `node scripts/generate-seed.mjs`. Perubahan rutin setelah instalasi dilakukan dari portal admin.
