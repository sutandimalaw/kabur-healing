# Kabur Sebentar

Game jalan-jalan 3D di browser untuk yang suntuk sepulang kerja. Pilih karakter, ketik tujuan, lihat perjalanannya di peta, lalu jalan kaki di sepuluh tempat wisata.

## Menjalankan di komputer

Tidak perlu instalasi atau proses build, cukup server statis:

```
npx serve .
```

## Menayangkan di Vercel

Impor repositori ini di Vercel, pilih Framework Preset "Other", kosongkan Build Command, lalu Deploy. Pengaturannya sudah ada di `vercel.json`.

Gamenya tayang di https://kabur-healing.vercel.app. Kalau alamatnya berubah, ganti juga `og:url` dan `og:image` di `index.html`, supaya gambar pratinjau tetap muncul saat tautan dibagikan.

## Isi

- `index.html`, `gaya.css`: layar dan tampilan
- `permainan.js`: alur permainan
- `tempat.js`: isi sepuluh tempat
- `mesin.js`: dunia 3D
- `peta.js`: garis pantai
- `aset/`, `huruf/`, `pustaka/`: model, tekstur, huruf, three.js

Data pemain (cap dan album) hanya disimpan di browser masing-masing. Jumlah kunjungan dihitung dengan Vercel Web Analytics, tanpa cookie.

Sumber bahan: [LISENSI-ASET.md](LISENSI-ASET.md)
