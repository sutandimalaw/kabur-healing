// Semua tempat: Jakarta (layar awal) dan sepuluh tujuan.
// h(x,z) = tinggi tanah, warna(x,z,h,datar) = warna tanah, siap(d) = isi tempatnya.
const jarak = (x, z, a, b) => Math.hypot(x - a, z - b);
const cincin = (x, z, t, a = 78, b = 122) => t * halus(a, b, Math.hypot(x, z)) * (.55 + .9 * bukit(x * .045 + 3, z * .045));
const teksAsap = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = Math.sqrt(i / 60) * 38, g = x.createRadialGradient(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 0, 64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 24); g.addColorStop(0, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return new T3.CanvasTexture(c); })();
const asap = (d, x, y, z, w, n = 9, s = 1) => {
  n = Math.round(n * 1.8); const g = grup(d.g), b = [...Array(n)].map((_, i) => { const q = new T3.Sprite(new T3.SpriteMaterial({ map: teksAsap, color: w, transparent: true, depthWrite: false, fog: false, rotation: i * 1.7 })); g.add(q); return q; });
  d.tiap((dt, jam) => { const c = d.waktu === 'malam' ? .12 : .8; b.forEach((q, i) => { const t = (jam * .035 + i / n) % 1; q.position.set(x + t * t * 12 * s, y + t * 16 * s, z + Math.sin(i * 3) * t * 2.5 * s); q.scale.setScalar((1.6 + t * 11) * s); q.material.color.set(w).multiplyScalar(c); q.material.opacity = .62 * halus(0, .12, t) * halus(1, .45, t); q.material.rotation = i * 1.7 + jam * .03; }); });
};
const hujanBunga = (d, w, n = 130) => {
  const q = new T3.InstancedMesh(new T3.CircleGeometry(.09, 4), new T3.MeshBasicMaterial({ color: w, side: T3.DoubleSide }), n), o = new T3.Object3D(), b = [...Array(n)].map(() => [antara(-22, 22), antara(0, 9), antara(-22, 22), antara(0, 6)]);
  q.frustumCulled = false; d.g.add(q);
  d.tiap((dt, jam, px, py, pz) => { b.forEach((a, i) => { a[1] -= dt * .7; if (a[1] < 0) { a[1] = 9; } o.position.set(px + a[0] + Math.sin(jam + a[3]), py + a[1], pz + a[2] + Math.cos(jam * .7 + a[3])); o.rotation.set(jam + a[3], jam * 1.3 + a[3], 0); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.instanceMatrix.needsUpdate = true; });
};
const sebar = (d, n, L, syarat, s1 = .8, s2 = 1.3) => { const o = []; for (let i = 0; i < n * 14 && o.length < n; i++) { const x = antara(-L, L), z = antara(-L, L), y = d.y(x, z); if (syarat(x, z, y)) o.push([x, y - .06, z, antara(0, 6.3), antara(s1, s2)]); } return o; };
const kayuKe = (d, t, r = .4) => t.forEach(q => d.halang(q[0], q[2], r * q[4]));

const JAKARTA = {
  id: 'jakarta', nama: 'Jakarta', lat: -6.2, lon: 106.82, waktu: 'malam', azimut: .5, mulai: [0, 0, 0], h: () => 0, nada: [0, 3, 5, 7, 10], tanah: ['paving', 'aspal', 'batu', 'kerikil'], basah: .8, kabut: .8, ev: 1.05,
  langit: { malam: { sinar: '#ffc890', kuat: 2.1, tinggi: 38, isi: 1.5, tengah: '#5a4660', bawah: '#d98a5c', kabut: '#4a3c55' } }, lapis: (x, z) => z > -2.4 ? [0, '#8d857c'] : [1, '#4e5058'],
  siap(d) {
    // latar kota yang sengaja kabur, seperti foto dengan bukaan lebar
    const tk = tekstur('aset/t/kota.webp', true, true); tk.wrapS = tk.wrapT = T3.ClampToEdgeWrapping; const l = new T3.Mesh(new T3.CylinderGeometry(46, 46, 37, 40, 1, true, PI - 1.05, 2.1), new T3.MeshBasicMaterial({ map: tk, side: T3.BackSide, fog: false, toneMapped: false })); l.material.color.setScalar(1.05); l.scale.x = -1; l.position.set(0, 8.6, 0); d.g.add(l);
    kotak(d.s, 'polos:#a8a199', 0, -.02, -2.45, 90, .16, .22); for (let i = -12; i < 12; i++) kotak(d.s, 'polos:#d9d4c8', i * 3.4, .005, -6.4, 1.7, .012, .13);
    // lampu mobil yang lewat, bulat kabur
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.8, 'rgba(255,255,255,.6)'); g.addColorStop(.92, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const bt = new T3.CanvasTexture(c), L = [];
    for (let i = 0; i < 34; i++) { const j = i % 2, w = j ? '#ff4a30' : '#ffe2b0', s = new T3.Sprite(new T3.SpriteMaterial({ map: bt, color: w, transparent: true, depthWrite: false, fog: false, blending: T3.AdditiveBlending, opacity: .5 })), k = grup(d.g); const s2 = s.clone(); s2.position.x = 1.25; k.add(s, s2); for (const q of [s, s2]) q.scale.setScalar(j ? .62 : .8); k.position.set((i * 5.3) % 60 - 30, .75, -12 - j * 5 - (i % 3) * 2.2); L.push([k, j ? 1 : -1]); }
    d.tiap((dt, jam) => L.forEach(([k, a], i) => { k.position.x += a * dt * (.5 + 1.4 * Math.max(0, Math.sin(jam * .35 + i))); if (k.position.x > 30) k.position.x -= 60; if (k.position.x < -30) k.position.x += 60; }));
    const lp = new T3.PointLight('#ffb060', 26, 14, 1.8); lp.position.set(-2.2, 4, 1.6); d.g.add(lp); const lb = new T3.PointLight('#7aa0ff', 9, 10, 1.8); lb.position.set(3, 2.4, -2.2); d.g.add(lb);
  },
};

const TEMPAT = [
  {
    id: 'bandung', nama: 'Kebun Teh Ciwidey', pendek: 'Bandung', wilayah: 'Jawa Barat', lat: -7.17, lon: 107.37, moda: ['mobil'], waktu: 'pagi', azimut: 1, dingin: true,
    alias: 'bandung,ciwidey,kebun teh,lembang,rancabali,kawah putih,situ patenggang,puncak,bogor,cisarua,gunung mas,jawa barat,garut,pangalengan',
    pas: 'Cocok buat yang butuh hijau-hijau dan udara dingin.', ciri: 'bukit teh berundak dan danau yang tenang', nada: [0, 2, 4, 7, 9], air: { dalam: '#0d3a3c', dangkal: '#4d7a68', bening: .45, ombak: .35 }, suara: 'angin',
    mulai: [0, 36, PI], foto: [5, -5, 9, -24], jajan: [-8, 16], ngobrol: [7, 9], napas: [-9, -8], prangko: [[2, 26], [17, 20], [-18, 2], [16, -2], [-2, -10]],
    menu: [['Bandrek panas', 'Jahe dan gula arennya langsung hangat sampai ke perut.'], ['Batagor kuah', 'Kriuk di luar, kenyal di dalam. Macet tol langsung lupa.'], ['Stroberi segar', 'Asem, manis, dingin. Dipetik di kebun dekat sini.']],
    warga: ['Kang Ujang, pemetik teh', 'Wilujeng sumping! Dari Jakarta, ya? Kelihatan dari jalannya, buru-buru pisan.', 'Yang dipetik cuma pucuk mudanya. Yang tua dibiarkan, biar pohonnya kuat.', 'Kerja juga begitu. Ambil secukupnya, sisanya biarkan tumbuh besok.'],
    jalur: z => 4.5 * Math.sin(z / 11), h(x, z) {
      const dn = jarak(x, z * .9, 4, -40), l = Math.abs(x - this.jalur(z)); let t = .8 + 8.5 * halus(3, 34, l) * (.45 + bukit(x * .06, z * .06)) + cincin(x, z, 36, 62, 120);
      for (const [a, b] of [this.jajan, this.ngobrol, this.napas, [10, -21]]) t = campur(1, t, halus(3, 9, jarak(x, z, a, b)));
      return campur(-2.2, t, halus(17, 25, dn));
    },
    tanah: ['rumput', 'jalan', 'lereng', 'pasir'], batu: '#6f6a55', curam: .6, bumi: '#5a6b48', kabut: .8, langit: { pagi: { tinggi: 34 } }, rumput: { tinggi: .34, warna: ['#d8d8a8', '#a8b878'], bunga: .05, di(x, z, h) { return h < .55 ? 0 : Math.abs(x - 4.5 * Math.sin(z / 11)) < 1.35 && z > -13 ? 0 : 1; } },
    lapis(x, z, h, n) { const l = Math.abs(x - this.jalur(z)), r = bukit(x * .3, z * .3); if (h < .42) return [3, '#7a6a4c']; if (z > -13 && l < 1.9) { const k = halus(1.7, 1.0, l + r * .5 - .25); return [[1 - k, k, 0, 0], k > .5 ? '#94755a' : '#6f7d42']; } if (n < .5) return [2, '#6c6b4e']; return [0, h > 16 ? '#3f5a3a' : h > 7 ? '#4f6a38' : '#667a3c']; },
    siap(d) {
      const t = [], P = [this.jajan, this.ngobrol, this.napas, this.foto, this.mulai, ...this.prangko, [10, -21]];
      // barisan teh mengikuti ketinggian bukit
      const pt = mutu > 1 ? 3600 : mutu ? 2700 : 1300, dk0 = q => Math.abs(q[0] - this.jalur(q[2])); let semua = []; for (let z = -50; z < 56; z += .9) for (let x = -52; x < 52; x += .9) { const y = d.y(x, z), b = (y / .98) % 1; if (y > .98 && y < 12.5 && b < .6 && Math.abs(x - this.jalur(z)) > 2.3 && P.every(p => jarak(x, z, p[0], p[1]) > 2.6)) semua.push([x + antara(-.08, .08), y - .1, z + antara(-.08, .08), acak() * 6, antara(.86, 1.08)]); } semua.sort((a, b) => dk0(a) - dk0(b)); t.push(...semua.slice(0, pt));
      tanam(d.g, pohon.teh, t, false, 24);
      const c = sebar(d, 150, 92, (x, z, y) => y > 9 && Math.hypot(x, z) > 40, .9, 1.7); tanam(d.g, pohon.cemara, c, true, 60); const o = sebar(d, 26, 60, (x, z, y) => y > 6 && Math.hypot(x, z) > 34, .8, 1.3); tanam(d.g, pohon.oak, o, true, 60);
      const dk = [[-9.5, 27], [10.5, 31], [-12, 7], [13, 14], [-8, -14]].map(([x, z], i) => [x, d.y(x, z) - .05, z, i * 2, .85 + i % 2 * .2]); kayuKe(d, dk, .4); tanam(d.g, pohon.rindang, dk);
      gunung(d.s, -190, -300, 200, 105, 'jauh:#46573c'); gunung(d.s, 80, -390, 260, 135, 'jauh:#4c5c40'); gunung(d.s, 320, -140, 200, 100, 'jauh:#46573c'); gunung(d.s, -320, 40, 200, 100, 'jauh:#46573c');
      pinisi(d.s, 12, .75, -22.5, 1.9, .95); d.halang(12, -22.5, 4.5); d.halang(8.5, -21.5, 3); d.halang(16, -23.5, 3);
      kotak(d.s, 'papan:#7d6a54', 12, .5, -22.5, 14, .3, 5); for (let i = 0; i < 7; i++) for (const a of [-2.3, 2.3]) tabung(d.s, 'kayu:#5a4634', 5.5 + i * 2.15, -2.2, -22.5 + a, .11, .13, 2.75, 6);
      for (let i = 0; i < 4; i++) jukung(d.s, -13 + i * 3.1, -.08, -27 - i * .8, .4 + i * .12, ['#a8392f', '#d0a43c', '#3a6f8f', '#4c7a50'][i]);
      tanam(d.g, pohon.bunga, sebar(d, 110, 34, (x, z, y) => y > .55 && y < 2 && Math.abs(x - this.jalur(z)) > 1.7), false); tanam(d.g, q => batu(q, '#7d776a', 0, .1, 0, .5, .34, .45), sebar(d, 40, 34, (x, z, y) => y > .2 && y < 3 && Math.abs(x - this.jalur(z)) > 1.9, .3, 1), true);
      tanam(d.g, pohon.semak, sebar(d, 60, 40, (x, z, y) => y > .5 && y < 1.1 && Math.abs(x - this.jalur(z)) > 2.2 && P.every(p => jarak(x, z, p[0], p[1]) > 2.4), .6, 1.3));
    },
  },
  {
    id: 'borobudur', nama: 'Candi Borobudur', pendek: 'Borobudur', wilayah: 'Magelang, Jawa Tengah', lat: -7.608, lon: 110.204, moda: ['pesawat', 'mobil'], waktu: 'pagi', azimut: 1.1,
    alias: 'borobudur,magelang,yogyakarta,jogja,yogya,jogjakarta,candi,jawa tengah,malioboro,prambanan', pas: 'Cocok buat yang kepalanya berisik dan ingin hening.', ciri: 'candi Buddha terbesar di dunia, bisa dinaiki sampai puncak', nada: [0, 1, 3, 7, 8], suara: 'angin',
    mulai: [0, 38, PI], foto: [3, 18, 0, -18], jajan: [-13, 24], ngobrol: [9, 12], napas: [-15, 8], prangko: [[7, 30], [25, 4], [-24, -10], [0, -1.6], [0, -14.8]],
    menu: [['Kupat tahu Magelang', 'Kuah kacang gurih, tahu masih panas. Porsi pas buat naik tangga.'], ['Wedang ronde', 'Bola ketannya meleleh. Jahenya bikin mata melek.'], ['Getuk', 'Singkong halus manis. Sederhana tapi nempel di hati.']],
    warga: ['Bu Sri, pemandu', 'Sugeng rawuh. Candi ini dibangun sekitar abad ke-9, lho.', 'Ada 504 arca Buddha dan 72 stupa berlubang di teras atas. Coba dihitung kalau kuat.', 'Naiknya pelan-pelan saja. Orang dulu memutarinya sambil merenung, tidak ada yang mengejar deadline.'],
    h(x, z) { return .25 * bukit(x * .1, z * .1) * halus(24, 32, jarak(x, z, 0, -18)) + 2.2 * halus(36, 60, Math.hypot(x, z)) * bukit(x * .06, z * .06) + cincin(x, z, 13, 85, 125); },
    tanah: ['rumput', 'jalan', 'batu', 'paving'], bumi: '#5d6e45', kabut: 1.1, langit: { pagi: { tinggi: 24 } }, rumput: { tinggi: .2, bunga: .03, warna: ['#e4e4b0', '#b8c888'], di: (x, z) => (Math.abs(x) < 2.6 && z > 3) || Math.max(Math.abs(x), Math.abs(z + 18)) < 25 ? 0 : 1 },
    bahan: Object.fromEntries('#8f8a80 #9a958a #a39e92 #aca799 #b3ada0 #bab4a6 #c1bbad #7f7a70 #6f6a61 #d2ccbe #c7c1b2 #8a857b #a29d91 #a8a296 #b5afa1'.split(' ').map(w => [w, 'candi'])),
    ke: { '#cbb694': [3, '#a39a8b'], '#c4b592': [1, '#a3957c'], '#5d9a55': [0, '#55683a'], '#83b750': [0, '#6f7e40'], '#75ab49': [0, '#64753a'] },
    warna: (x, z, h) => (Math.abs(x) < 2.3 && z > 4) ? '#cbb694' : Math.max(Math.abs(x), Math.abs(z + 18)) < 24.5 ? '#c4b592' : h > 4 ? '#5d9a55' : bukit(x * .2, z * .2) > .5 ? '#83b750' : '#75ab49',
    undak: [[20, 1.35], [17, 1.35], [14, 1.35], [11, 1.35], [8.4, .8, 1], [6, .8, 1], [3.8, .8, 1]],
    lantai(x, z) { // undakan persegi, lalu tiga teras bundar, dengan tangga di empat sisi
      const a = Math.abs(x), b = Math.abs(z + 18), k = Math.max(a, b), r = Math.hypot(a, b); if (k > 22) return -9; let t = 0;
      for (const [R, n, bundar] of this.undak) { const q = bundar ? r : k; if (q <= R) t += n; else { if (Math.min(a, b) < 1.5 && q < R + 1.6) t += n * (1 - (q - R) / 1.6); break; } } return t || -9;
    },
    siap(d) {
      const s = d.s, g = grup(s, 0, 0, -18), w = ['#8f8a80', '#9a958a', '#a39e92', '#aca799', '#b3ada0', '#bab4a6', '#c1bbad']; let y = 0; const pagar = [];
      this.undak.forEach(([R, n, bundar], i) => {
        if (bundar) { tabung(g, w[i], 0, y, 0, R, R + .1, n, 40); tabung(g, '#7f7a70', 0, y + n - .12, 0, R + .12, R + .12, .1, 40); }
        else { kotak(g, w[i], 0, y, 0, R * 2, n, R * 2); kotak(g, '#7f7a70', 0, y + n - .16, 0, R * 2 + .3, .14, R * 2 + .3); kotak(g, '#7f7a70', 0, y, 0, R * 2 + .3, .16, R * 2 + .3);
          for (let k = -R + .6; k <= R - .5; k += 1.6) if (Math.abs(k) > 2) for (let e = 0; e < 4; e++) { const c = Math.cos(e * PI / 2), v = Math.sin(e * PI / 2); pagar.push([k * c + (R - .25) * v, y + n, -18 - k * v + (R - .25) * c, e * PI / 2, 1]); const q = grup(g, 0, y, 0, e * PI / 2); kotak(q, '#6f6a61', k, .28, R + .02, .7, .75, .08); } }
        for (let e = 0; e < 4; e++) { const q = grup(g, 0, y, 0, e * PI / 2); for (let k = 0; k < 5; k++) kotak(q, k % 2 ? '#d2ccbe' : '#c7c1b2', 0, 0, R + 1.45 - k * .32, 2.8, n * (k + 1) / 5, .34); if (!bundar) for (const a of [-1.65, 1.65]) kotak(q, '#7f7a70', a, 0, R + .7, .3, n * .85, 1.7); }
        y += n;
      });
      tanam(d.g, q => { kotak(q, '#8a857b', 0, 0, 0, .5, .4, .4); putar(q, '#a29d91', 0, .4, 0, [[.24, 0], [.24, .16], [.12, .3], [.04, .4], [0, .75]], 7); }, pagar);
      const st = [[7.1, 16, 5.4 + .8], [4.9, 12, 5.4 + 1.6]].flatMap(([r, n, y]) => [...Array(n)].map((_, i) => { const a = (i + .5) / n * PI * 2; d.halang(Math.sin(a) * r, -18 + Math.cos(a) * r, .62); return [Math.sin(a) * r, y, -18 + Math.cos(a) * r, a]; }));
      const profil = [[.78, 0], [.82, .14], [.7, .2], [.72, .6], [.6, 1], [.36, 1.28], [.2, 1.36], [.2, 1.56], [.09, 1.62], [.05, 2.3], [0, 2.4]];
      tanam(d.g, q => { putar(q, '#a8a296', 0, 0, 0, profil, 12); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const a = (i + j * .5) / 9 * PI * 2, r = [.72, .69, .6][j]; kotak(q, 'polos:#1d1b18', Math.sin(a) * r, .3 + j * .27, Math.cos(a) * r, .15, .17, .05, a, 0, PI / 4); } }, st);
      const b = grup(g, 0, y, 0); putar(b, '#b5afa1', 0, 0, 0, profil.map(([r, t]) => [r * 2.7, t * 2.35]), 20); d.halang(0, -18, 2.35);
      gunung(s, -120, -330, 210, 150, 'jauh:#4d5a4c', { kawah: .12, lengkung: 1.9 }); gunung(s, 110, -390, 240, 165, 'jauh:#4d5a4c', { lengkung: 1.8 }); asap(d, -120, 132, -330, '#efe9e2', 9, 2.4);
      const t = sebar(d, 46, 58, (x, z) => jarak(x, z, 0, -18) > 34 && Math.abs(x) > 6 && Math.hypot(x, z) > 27); kayuKe(d, t); tanam(d.g, pohon.rindang, t.slice(0, 26), true, 70); tanam(d.g, pohon.kelapa, t.slice(26), true, 70); tanam(d.g, pohon.tajuk, sebar(d, mutu ? 420 : 160, 118, (x, z, y) => Math.hypot(x, z) > 66, 3, 6), false, 80);
      tanam(d.g, pohon.bunga, [...Array(26)].map((_, i) => [i % 2 ? 2.9 : -2.9, 0, 5 + i * 1.3, i, 1]), false);
    },
  },
  {
    id: 'bromo', nama: 'Gunung Bromo', pendek: 'Bromo', wilayah: 'Jawa Timur', lat: -7.942, lon: 112.953, moda: ['pesawat', 'mobil'], waktu: 'pagi', azimut: 1.3, dingin: true,
    alias: 'bromo,gunung bromo,probolinggo,malang,batu malang,surabaya,semeru,tengger,jawa timur,lautan pasir', pas: 'Cocok buat yang ingin teriak sekeras-kerasnya.', ciri: 'lautan pasir dan kawah aktif yang bisa didaki', nada: [0, 1, 5, 7, 8], suara: 'angin',
    mulai: [2, 40, PI], foto: [4, 14, -6, -24], jajan: [-11, 25], ngobrol: [12, 20], napas: [14, 2], prangko: [[-3, 30], [23, 12], [-24, 14], [-8, 4], [-12, -18]],
    menu: [['Bakso malang', 'Kuahnya mengepul melawan angin gunung. Juara.'], ['Jagung bakar', 'Pedas manis, sedikit gosong. Justru itu enaknya.'], ['Wedang jahe', 'Satu teguk, jari yang beku hidup lagi.']],
    warga: ['Pak Tar, penyewa kuda', 'Selamat datang di lautan pasir. Itu yang berasap kawah Bromo, tingginya 2.329 meter.', 'Yang bergaris-garis di sebelahnya Gunung Batok. Banyak yang salah kira itu Bromo.', 'Mau teriak? Silakan. Di sini tidak ada bos yang dengar, cuma kuda saya.'],
    h(x, z) {
      const r = jarak(x, z, -12, -40), q = jarak(x, z, 30, -66), a = Math.atan2(x - 30, z + 66), a2 = Math.atan2(x + 12, z + 40); let t = .5 * bukit(x * .09, z * .09) + .12 * Math.sin(z * .9 + Math.sin(x * .2) * 2);
      if (r < 8) t += campur(3.4, 9.5, halus(1.5, 8, r)); else if (r < 27) { const u = 1 - (r - 8) / 19; t += 9.5 * Math.pow(u, 1.15) * (1 + (.34 * punggung(a2 * 5.1, r * .045) - .13) * halus(8, 13, r) * halus(27, 20, r) * halus(.12, .3, Math.abs(a2 - .12))); }
      if (q < 30) t += 27 * Math.pow(1 - q / 30, .85) * (1 + (.42 * punggung(a * 4.3 + 9, q * .03) - .16)) * halus(30, 25, q);
      return t + cincin(x, z, 38, 82, 125);
    },
    kasar: .4, tanah: ['gurun', 'kerikil', 'tebing', 'kering'], bumi: '#6d6558', kabut: 1.5, kabutTurun: .07, langit: { pagi: { tinggi: 20 } }, rumput: { banyak: .8, tinggi: .5, warna: ['#fff0b0', '#e6d090'], di: (x, z, h) => h > 2.2 ? .25 * +(jarak(x, z, -12, -40) > 30) : halus(.56, .72, bukit(x * .13 + 4, z * .13)) * .7 }, curam: .62, batu: '#6b6156',
    ke: { '#e0a63c': [1, '#8f8252'], '#8d8379': [0, '#6c695f'], '#a1968c': [0, '#7f7c70'], '#857a72': [2, '#6d6259'], '#8d9a5c': [3, '#7d7c52'], '#6f7f4d': [2, '#5f6242'], '#7f9361': [3, '#747350'], '#b8a48c': [0, '#8c8675'], '#ab9781': [0, '#7f7a6a'] },
    warna: (x, z, h, n) => { const r = jarak(x, z, -12, -40), q = jarak(x, z, 30, -66); return r < 7.5 ? (r < 3 ? '#e0a63c' : '#8d8379') : r < 27 && h > 1 ? (n > .86 ? '#a1968c' : '#857a72') : q < 30 && h > 1.4 ? (n > .72 ? '#8d9a5c' : '#6f7f4d') : h > 5 ? '#7f9361' : bukit(x * .25, z * .25) > .55 ? '#b8a48c' : '#ab9781'; },
    siap(d) {
      const s = d.s; for (let i = 0; i < 46; i++) { const r = 27.5 - i * .43, a = .12, x = -12 + Math.sin(a) * r, z = -40 + Math.cos(a) * r; kotak(s, 'candi:' + (i % 2 ? '#a89f93' : '#9c9387'), x, d.y(x, z) - .12, z, 2, .2, .46, a); if (i % 3 === 0) for (const b of [-1.1, 1.1]) tabung(s, 'logam:#8a8478', x + b, d.y(x + b, z) - .1, z, .025, .03, .95, 8); }
      asap(d, -12, 5, -40, '#f4efe8', 14, 1.1); gunung(s, 60, -420, 260, 190, 'jauh:#5c5b52', { lengkung: 1.9 }); asap(d, 60, 172, -420, '#efe6dc', 7, 2.6);
      // Pura Luhur Poten
      for (const w of ['#6d655f', '#5c5550', '#7d746d']) bahanTempat[w] = 'candi'; bahanTempat['#3d3733'] = 'ijuk'; const g = grup(s, 25, d.y(25, -14), -14, -.5); kotak(g, '#6d655f', 0, -.3, 0, 12, .7, 9); for (const a of [-5.8, 5.8]) kotak(g, '#5c5550', a, 0, 0, .4, 1.6, 9); kotak(g, '#5c5550', 0, 0, -4.3, 12, 1.6, .4); for (const a of [-1.6, 1.6]) for (let i = 0; i < 4; i++) kotak(g, '#5c5550', a * (1 + .12 * i), i, 4.3, 1.5 - i * .3, 1, 1); for (let i = 0; i < 3; i++) limas(g, '#3d3733', 0, 1.6 + i * 1.1, -1.8, 3 - i * .7, 3 - i * .7, .9, .3); kotak(g, '#7d746d', 0, 0, -1.8, 1.6, 1.7, 1.6); d.dinding(25, -14, 6, 5.4);
      [[-16, 32, .5, '#8f2f28'], [-19.5, 28, .7, '#3a5f7c'], [18, 32, -.6, '#b8953c'], [-21, 21, 1.2, '#46604a']].forEach(([x, z, r, w]) => { jip(s, x, d.y(x, z), z, r, w); d.halang(x, z, 1.9); });
      [[14.5, 18, 2.2], [16.5, 21, 2.8], [2, -6, 1], [-18, 4, -1]].forEach(([x, z, r], i) => { hewan(d.g, i % 2 ? 'kuda2' : 'kuda', x, d.y(x, z), z, r); d.halang(x, z, .9); });
      tanam(d.g, pohon.rumput, sebar(d, 160, 62, (x, z, y) => y < 2 && Math.abs(x) > 5, 1, 1.9), false); tanam(d.g, q => batu(q, '#7d736b', 0, .1, 0, .5, .35, .45), sebar(d, 60, 60, (x, z, y) => y < 6 && Math.abs(x) > 4, .4, 1.4));
      tanam(d.g, pohon.cemara, sebar(d, 90, 120, (x, z, y) => y > 4 && Math.hypot(x, z) > 80 && z > -40, .8, 1.4), false, 90);
    },
  },
  {
    id: 'bali', nama: 'Pura Tanah Lot', pendek: 'Bali', wilayah: 'Tabanan, Bali', lat: -8.621, lon: 115.087, moda: ['pesawat', 'mobil'], waktu: 'sore', azimut: 3.75,
    alias: 'bali,tanah lot,denpasar,kuta,canggu,ubud,uluwatu,seminyak,nusa dua,nusa penida,bedugul,kintamani,sanur,jimbaran,tabanan', pas: 'Cocok buat yang butuh senja dan suara ombak.', ciri: 'pura di atas karang, saat matahari turun ke laut', nada: [0, 1, 3, 7, 8], air: { dalam: '#0c4256', dangkal: '#4f9a94', bening: .3, ombak: 1 }, suara: 'laut',
    mulai: [0, 40, PI], foto: [4, -3, 0, -32], jajan: [-14, 20], ngobrol: [9, 8], napas: [-14, 2], prangko: [[4, 29], [22, 14], [-24, 13], [0, -14], [0, -31.5]],
    menu: [['Kelapa muda', 'Dingin, segar, langsung dari batoknya.'], ['Sate lilit', 'Wangi serai dan daun jeruk. Satu tusuk tidak pernah cukup.'], ['Pisang rai', 'Pisang rebus berbalut kelapa parut. Lembut sekali.']],
    warga: ['Bli Komang, penjaga pantai', 'Om swastiastu! Pas sekali datangnya, laut lagi surut.', 'Kalau pasang, pura itu terpisah dari daratan. Sekarang bisa jalan kaki ke karangnya.', 'Matahari di sini tidak pernah lembur. Jam enam lewat, ya pulang.'],
    h(x, z) {
      const r = jarak(x, z, 0, -33) + bukit(x * .4, z * .4) * 1.6, pantai = -9 + 3.5 * Math.sin(x * .09) + 3 * bukit(x * .08, 4); let t = campur(-2.6, 2.4 + .3 * bukit(x * .1, z * .1), halus(pantai - 7, pantai + 6, z));
      t += halus(26, 44, Math.abs(x)) * 5 * halus(pantai - 3, pantai + 2, z) * bukit(x * .07 + 2, z * .07);
      if (z < -4 && z > -38) t = Math.max(t, campur(.34, -2.5, halus(3.4, 9, Math.abs(x - 1.2 * Math.sin(z * .2)))));
      t = Math.max(t, campur(6.4, -2.5, halus(10.4, 13.4, r + 1.6 * punggung(x * .16, z * .16) - .6)));
      if (Math.abs(x) < 1.7 && z < -18 && z > -30) t = campur(.34, 6.4, klem((-19.5 - z) / 8.5, 0, 1));
      return t + 16 * halus(70, 120, z) * bukit(x * .05, z * .05);
    },
    tanah: ['rumput', 'jalan', 'tebing', 'pasir'], batu: '#5a5048', curam: .7, bumi: '#64754a', kabut: .55, langit: { sore: { tinggi: 9 } }, rumput: { tinggi: .24, bunga: .05, warna: ['#e8e8b0', '#b4c480'], di: (x, z, h) => z > -9 && h > 1.9 && !(Math.abs(x) < 2 && z > 2) ? 1 : z < -20 && h > 5.8 ? .8 : 0 },
    ke: { '#c9b48e': [1, '#a08c6c'], '#6fa24c': [0, '#5f7038'], '#6d6159': [2, '#5f544b'], '#574d49': [2, '#4a413b'], '#c2a87c': [3, '#9c8560'], '#ecd6a4': [3, '#c4ab7e'], '#d9c7a5': [1, '#a89a80'], '#7d6e60': [2, '#665a4c'], '#7eb84d': [0, '#66783a'] }, bahan: { '#8f8177': 'candi', '#b5533a': 'bata', '#2f2926': 'ijuk', '#8c8076': 'candi', '#b8603f': 'bata', '#d98a5b': 'bata' },
    warna: (x, z, h, n) => z < -19 && h > .7 ? (Math.abs(x) < 1.6 && z > -28.5 ? '#c9b48e' : h > 5.6 && n > .8 ? '#6fa24c' : n > .6 ? '#6d6159' : '#574d49') : h < 1.7 ? (h < .1 ? '#c2a87c' : '#ecd6a4') : Math.abs(x) < 1.8 && z > 2 ? '#d9c7a5' : n < .75 ? '#7d6e60' : '#7eb84d',
    siap(d) {
      const s = d.s, y = 6.3; const meru = (x, z, n, l) => { kotak(s, '#8f8177', x, y, z, l * .8, .9, l * .8); kotak(s, '#b5533a', x, y + .9, z, l * .6, .9, l * .6); for (let i = 0; i < n; i++) { const w = l * (1.15 - i * .75 / n); limas(s, '#2f2926', x, y + 1.6 + i * .95, z, w, w, .75, .3, .12); kotak(s, '#c98f3e', x, y + 2.25 + i * .95, z, w * .38, .4, w * .38); } kerucut(s, '#e8b84a', x, y + 1.5 + n * .95, z, .16, .7, 6); d.halang(x, z, l * .6); };
      meru(3.4, -36, 5, 3.4); meru(-3.6, -36.5, 3, 2.8); meru(-.4, -39.5, 2, 2.4);
      const gapura = (x, yy, z, w, sk = 1) => { for (const a of [-1, 1]) { const g = grup(s, x + a * 1.15 * sk, yy, z, 0, sk); for (let i = 0; i < 6; i++) kotak(g, i % 2 ? '#d98a5b' : w, a * (.95 - i * .14), i * .8, 0, 1.9 - i * .28, .8, 1.2 - i * .12); for (let i = 1; i < 5; i++) kotak(g, '#8c8076', a * (1.85 - i * .28), i * .8 + .5, 0, .3, .45, .5); d.dinding(x + a * 2.2 * sk, z, 1 * sk, .7 * sk); } };
      gapura(0, d.y(0, 15) - .1, 15, '#b8603f'); 
      for (const a of [-1, 1]) for (let i = 0; i < 4; i++) { const x = a * (5.2 + (i % 2) * .4), z = 32 - i * 9; if (z < 4) continue; const g = grup(s, x, d.y(x, z), z, a > 0 ? PI : 0); let p = [0, 0, 0]; for (let k = 1; k < 8; k++) { const q = [Math.pow(k / 7, 3) * 2.1, k * .95 - Math.pow(k / 7, 4) * 1.4, 0]; batang(g, k % 2 ? '#e9d27a' : '#d3b655', p, q, .07); kotak(g, '#f6eeb8', q[0], q[1] - .45, 0, .05, .45, .2); p = q; } kotak(g, '#fff7d4', p[0], p[1] - 1.1, 0, .12, 1.1, .12); bola(g, '#e8b84a', p[0], p[1] - 1.2, 0, .18); }
      payung(s, -2.6, y - .1, -31.5, '#d0a43c'); payung(s, 2.8, y - .1, -31.2, '#ffffff', '#d0a43c'); payung(s, -4, d.y(-4, 14), 14, '#d0a43c'); payung(s, 4, d.y(4, 14), 14, '#d0a43c');
      [[-19, -2, '#d8372b'], [-24, 3, '#2b6cb8'], [-28, 7, '#4aa04c']].forEach(([x, z, w], i) => { payung(s, x, d.y(x, z), z, w === '#d8372b' ? '#94423a' : w === '#2b6cb8' ? '#3f6785' : '#5c7a52'); kotak(s, '#ffffff', x + 1.2, d.y(x + 1.2, z) + .2, z, .8, .14, 2, .3); });
      [[-24, -22, .5, '#ffffff'], [26, -26, -.8, '#2b9fd8'], [36, -44, 1, '#ffd23c']].forEach(a => padatkan(jukung(d.g, a[0], -.05, a[1], a[2], a[3])));
      const t = sebar(d, 42, 56, (x, z, q) => q > 1.9 && z > -4 && Math.abs(x) > 8 && [this.jajan, this.ngobrol, this.napas, ...this.prangko].every(p => jarak(x, z, p[0], p[1]) > 4)); kayuKe(d, t); tanam(d.g, pohon.kelapa, t.slice(0, 27), true, 60); tanam(d.g, pohon.rindang, t.slice(27), true, 60); tanam(d.g, pohon.tajuk, sebar(d, 200, 118, (x, z, y) => y > 3 && z > 58, 2.4, 4.6), false, 90); tanam(d.g, pohon.bunga, sebar(d, 90, 34, (x, z, q) => q > 2 && z > 0 && Math.abs(x) > 3), false);
      tanam(d.g, pohon.semak, [[-6, -38], [6, -38], [5, -32], [-6, -33], [2, -41]].map(([x, z], i) => [x, y, z, i, 1.2]));
    },
  },
  {
    id: 'labuanbajo', nama: 'Pulau Padar', pendek: 'Labuan Bajo', wilayah: 'Nusa Tenggara Timur', lat: -8.655, lon: 119.575, moda: ['pesawat', 'kapal'], waktu: 'siang', azimut: .7,
    alias: 'labuan bajo,labuhan bajo,padar,pulau padar,komodo,pulau komodo,ntt,flores,pink beach,nusa tenggara timur', pas: 'Cocok buat yang ingin pemandangan lega sejauh mata memandang.', ciri: 'punggung bukit, tiga teluk, dan komodo', nada: [0, 2, 5, 7, 9], air: { dalam: '#0a4a6e', dangkal: '#4fb0b4', bening: .22, ombak: .8 }, suara: 'laut',
    mulai: [9, 40, PI], foto: [-5, -9, -13, -40], jajan: [15, 23], ngobrol: [12.5, 34], napas: [9.6, 9], prangko: [[6, 37], [8, 19], [-2, 0], [-8, -22], [-11, -33]],
    menu: [['Ikan kuah asam', 'Asam segar, ikannya baru turun dari perahu.'], ['Kopi Manggarai', 'Pahitnya jujur, wanginya panjang.'], ['Pisang goreng sambal', 'Manis ketemu pedas. Aneh sebentar, lalu ketagihan.']],
    warga: ['Ibu Maria, ranger', 'Selamat datang! Komodo itu bisa sampai tiga meter, jadi jaga jarak, ya.', 'Dari atas kelihatan tiga teluk: pasirnya ada yang putih, hitam, dan merah muda.', 'Komodo bisa diam berjam-jam tanpa merasa bersalah. Tirulah dia, minimal akhir pekan.'],
    tulang: z => 13 * Math.sin((z + 4) / 24), h(x, z) {
      const s = this.tulang(z), l = (12.5 + 6.5 * Math.sin(z / 8.5 + (x > s ? 0 : 1.3))) * (z > 18 ? 1.25 : 1), t = 1.7 + 10.5 * halus(26, -32, z) + 1.6 * Math.sin(z / 6); const d = Math.abs(x - s) / l;
      let r = -3 + (t + 3) * Math.exp(-d * d * 1.05) * halus(-68, -50, z) * halus(66, 50, z);
      for (const [a, b, q, w] of [[-62, -66, 20, 26], [50, -80, 26, 30], [84, -20, 22, 24], [-86, 10, 26, 26], [0, -112, 30, 32], [70, 60, 16, 22]]) r = Math.max(r, -3 + (w + 3) * Math.exp(-Math.pow(jarak(x, z, a, b) / q, 2)) * (.45 + 1.25 * punggung(x * .03 + 4, z * .03)));
      return r;
    },
    tanah: ['kering', 'jalan', 'tebing', 'pasir'], batu: '#8a7454', curam: .66, bumi: '#8a8050', kabut: .6, rumput: { banyak: 1.1, tinggi: .42, warna: ['#fff2a8', '#d8d48a'], di: (x, z, h) => h < 1.35 || (Math.abs(x - 13 * Math.sin((z + 4) / 24)) < 1.1 && Math.abs(z) < 50) ? 0 : .9 },
    ke: { '#c9b98c': [3, '#b3a078'], '#f3b3ab': [3, '#d9a294'], '#f7ecd0': [3, '#d8c7a0'], '#d8b483': [1, '#a88a64'], '#a4824f': [2, '#8a7250'], '#c5b552': [0, '#a3924c'], '#a7ab4a': [0, '#8c8a46'] },
    warna(x, z, h, n) { return h < 1.15 ? (h < -.5 ? '#c9b98c' : x < this.tulang(z) ? '#f3b3ab' : '#f7ecd0') : Math.abs(x - this.tulang(z)) < 1.2 && Math.abs(z) < 50 ? '#d8b483' : n < .68 ? '#a4824f' : bukit(x * .3, z * .3) > .52 ? '#c5b552' : '#a7ab4a'; },
    siap(d) {
      const s = d.s; for (let z = 22; z > -30; z -= .8) { const x = this.tulang(z), y = d.y(x, z); kotak(s, 'papan:#a08664', x, y - .06, z, 1.7, .13, .24); }
      const p = [pinisi(d.g, 27, -.35, 4, 2.6, 1.05), pinisi(d.g, -33, -.35, -14, .6, .9), pinisi(d.g, 34, -.35, -36, -1.9, .9)]; p.forEach(padatkan); d.tiap((dt, j) => p.forEach((g, i) => { g.rotation.z = Math.sin(j * .8 + i) * .025; g.position.y = -.35 + Math.sin(j + i) * .08; }));
      const k = [hewan(d.g, 'komodo', 19.5, d.y(19.5, 19), 19, -2), hewan(d.g, 'komodo', -4, d.y(-4, 33), 33, 1)]; d.halang(19.5, 19, 1.4); d.halang(-4, 33, 1.4); d.tiap((dt, j) => k.forEach((g, i) => g.children[0].rotation.y = Math.sin(j * .5 + i * 2) * .1));
      tanam(d.g, pohon.semak, sebar(d, 60, 48, (x, z, y) => y > 1.6 && Math.abs(x - this.tulang(z)) > 2.5, .5, 1.2)); tanam(d.g, pohon.rumput, sebar(d, 300, 50, (x, z, y) => y > 1.4 && Math.abs(x - this.tulang(z)) > 1.6, .9, 1.7), false); tanam(d.g, q => batu(q, '#8d7f6a', 0, .1, 0, .6, .5, .55), sebar(d, 40, 50, (x, z, y) => y > .5 && Math.abs(x - this.tulang(z)) > 4, .5, 1.5));
      const t = sebar(d, 16, 46, (x, z, y) => y > 1.2 && y < 3 && Math.abs(x - this.tulang(z)) > 6 && z > 0 && jarak(x, z, ...this.ngobrol) > 5 && jarak(x, z, ...this.jajan) > 5 && jarak(x, z, 13, 33) > 4, .8, 1); kayuKe(d, t); tanam(d.g, pohon.kelapa, t);
    },
  },
  {
    id: 'rajaampat', nama: 'Raja Ampat', pendek: 'Raja Ampat', wilayah: 'Papua Barat Daya', lat: -.56, lon: 130.52, moda: ['pesawat', 'kapal'], waktu: 'siang', azimut: .6,
    alias: 'raja ampat,wayag,piaynemo,misool,waisai,sorong,papua,jayapura', pas: 'Cocok buat yang ingin hilang sinyal total.', ciri: 'gugusan pulau karst di air sebening kaca', nada: [0, 2, 4, 7, 9], air: { dalam: '#0b6b7c', dangkal: '#6fd0c4', bening: .16, ombak: .45 }, suara: 'laut',
    mulai: [0, 42, PI], foto: [0, -20, 0, -48], jajan: [-11, 27], ngobrol: [9, 21], napas: [-10, 16.5], prangko: [[6, 34], [17, 27], [-17, 22], [0, 0], [13, -8]],
    menu: [['Papeda kuah kuning', 'Kenyal, hangat, ikannya segar. Diputar dulu pakai garpu kayu.'], ['Kelapa muda', 'Baru jatuh dari pohon, langsung dibelah.'], ['Ikan bakar', 'Bumbunya cuma garam, jeruk, dan laut.']],
    warga: ['Kaka Yosef, pemilik homestay', 'Selamat datang di Raja Ampat! Di sini ada lebih dari 1.500 pulau kecil.', 'Sekitar tiga perempat jenis karang keras dunia hidup di perairan sini. Injak karang jangan, ya.', 'Sinyal? Ada. Sinyal ikan. Kalau bos telepon, bilang saja lagi di bawah laut.'],
    h: (x, z) => { const r = jarak(x * .92, z, 0, 28) + bukit(x * .12, z * .12) * 7; return Math.max(campur(1.35 + .25 * bukit(x * .2, z * .2), -1.7, halus(17, 28, r)), -1.7 + 1.1 * bukit(x * .07, z * .07) - .9 * halus(30, 80, Math.hypot(x, z))); },
    tanah: ['rumput', 'pasir', 'tebing', 'pasir'], batu: '#8a8168', curam: .5, bumi: '#0b6b7c', kabut: .55, rumput: { tinggi: .26, warna: ['#e8ecb0', '#b8cc88'], di: (x, z, h) => h > 1.22 ? halus(.44, .56, bukit(x * .25, z * .25)) : 0 },
    ke: { '#9dbd62': [0, '#74823f'], '#e2cc9a': [1, '#cdb88c'], '#e8d7ab': [3, '#d8c8a0'], '#ff7f6e': [2, '#8a6a58'], '#ffa65c': [2, '#8a7a58'], '#c678b8': [2, '#75606e'], '#2f9c94': [2, '#52706a'], '#efe3bd': [3, '#e0d4b2'] },
    warna: (x, z, h) => h > 1.15 ? (bukit(x * .25, z * .25) > .5 ? '#9dbd62' : '#e2cc9a') : h > -.6 ? '#e8d7ab' : bukit(x * .35, z * .35) > .56 ? ['#ff7f6e', '#ffa65c', '#c678b8', '#2f9c94'][Math.floor(kisi(Math.floor(x), Math.floor(z)) * 4)] : '#efe3bd',
    lantai: (x, z) => (Math.abs(x) < 1.35 && z < 14 && z > -18) || (Math.abs(x) < 4.6 && z <= -16 && z > -24.5) || (Math.abs(z + 8) < 1.3 && Math.abs(x) < 18) ? 1.25 : -9,
    siap(d) {
      const s = d.s, papan = (x, z, l, p) => kotak(s, '#b98a56', x, 1.1, z, l, .13, p); for (let z = 13.7; z > -18; z -= .46) { kotak(s, (Math.round(z * 2) % 3) ? 'papan:#a58a68' : 'papan:#947a5c', 0, 1.1, z, 2.7, .13, .4); }
      for (let z = -16.2; z > -24.6; z -= .46) kotak(s, (Math.round(z * 2) % 3) ? 'papan:#ad9270' : 'papan:#9c8262', 0, 1.12, z, 9.2, .13, .4); for (let x = -18; x < 18.1; x += .46) if (Math.abs(x) > 1.4) kotak(s, 'papan:#9c8262', x, 1.1, -8, .4, .13, 2.6);
      for (let z = 12; z > -25; z -= 4) for (const a of [-1.2, 1.2]) tabung(s, '#7a5a3a', a, -2, z, .11, .11, 3.9, 6);
      for (const x of [-15, -9, 9, 15]) { d.dinding(x, -12.3, 2.3, 2.6); const g = grup(s, x, 1.25, -12.3); kotak(g, '#a87a48', 0, -.1, 0, 5, .16, 5.6); kotak(g, 'papan:#b8996c', 0, 0, -.4, 4, 2.3, 3.8); kotak(g, '#7a5236', 0, 0, 1.52, 1, 1.8, .06); kotak(g, '*#ffe3a0', 1.35, .9, 1.52, .7, .7, .05); kotak(g, '*#ffe3a0', -1.35, .9, 1.52, .7, .7, .05); limas(g, 'ijuk:#8a7250', 0, 2.1, -.2, 5.8, 6, 2.5, .16); for (const a of [-2.2, 2.2]) for (const b of [-2.4, 2.4]) tabung(g, '#7a5a3a', a, -3.4, b, .12, .12, 3.4, 6); }
      const hijau = [], kecil = []; const pulau = (x, z, r, t) => { // karst: kaki tergerus ombak, dinding kapur, puncak lebat
        const G = haluskanNormal(new T3.IcosahedronGeometry(1, 7)), p = G.attributes.position, sd = x * .37 + z * .71, v = new T3.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.max(0, v.y), k = .74 + .5 * bukit(v.x * 1.5 + sd, v.z * 1.5 + v.y * .7), c = v.y < .2 ? .8 + .2 * halus(.02, .2, Math.abs(v.y - .02)) : 1, g = 1 + .12 * (punggung(v.x * 2.3 + sd, v.z * 2.3 + v.y * 1.4) - .4); p.setXYZ(i, v.x * r * k * c * g * 1.12, a > 0 ? Math.pow(a, .8) * t * k * (.8 + .35 * g) - .1 : v.y * 3, v.z * r * k * c * g * 1.12); } G.computeVertexNormals(); const m = taruh(s, G, 'karst:#a39c86', x, 0, z); const n = G.attributes.normal, L = r > 11 ? hijau : kecil;
        for (let i = 0; i < p.count; i += r > 11 ? 3 : 2) { const y = p.getY(i); if (y > t * .3 && (n.getY(i) > .16 || kisi(i, x) > .72)) L.push([x + p.getX(i), y - .15, z + p.getZ(i), i, (r > 11 ? 1.75 : 1.05) * antara(.7, 1.3)]); } };
      [[-10, -44, 6, 11], [9, -46, 7, 14], [0, -62, 8, 17], [-25, -36, 5, 9], [25, -34, 6, 11], [-38, -54, 9, 16], [22, -64, 8, 13], [40, -52, 9, 18], [-20, -72, 9, 14], [-44, -22, 7, 12], [46, -16, 8, 13], [54, 10, 7, 11], [-52, 8, 8, 13], [-60, -84, 14, 24], [62, -86, 15, 26], [4, -98, 14, 24], [-34, -108, 13, 22], [34, -108, 13, 20], [-78, -30, 12, 20], [80, -32, 13, 22]].forEach(a => pulau(...a)); tanam(d.g, pohon.tajuk, kecil, true, 60); tanam(d.g, pohon.tajuk, hijau, false, 90);
      const p = [jukung(d.g, 7, -.05, -20, .3, '#d0a43c'), jukung(d.g, -8, -.05, -21, -.4, '#94423a'), pinisi(d.g, -24, -.35, -20, .7, .8)]; p.forEach(padatkan); d.tiap((dt, j) => p.forEach((g, i) => g.rotation.z = Math.sin(j + i * 2) * .035));
      // ikan berputar di bawah dermaga
      const ikan = [...Array(18)].map((_, i) => { const g = grup(d.g); bola(g, ['cat:#d8a83c', 'cat:#c46a3c', 'cat:#3a68a8'][i % 3], 0, 0, 0, .03, .08, .16); kerucut(g, ['cat:#d8a83c', 'cat:#c46a3c', 'cat:#3a68a8'][i % 3], 0, -.05, -.2, .06, .1, 4).rotation.x = 1.57; return padatkan(g); }); d.tiap((dt, j) => ikan.forEach((g, i) => { const a = j * .35 + i * .5, r = 4 + i % 4 * 1.3; g.position.set(Math.sin(a) * r, -.35 - i % 3 * .16, -12 + Math.cos(a) * r * 1.4); g.rotation.y = a + PI / 2; }));
      const t = sebar(d, 24, 26, (x, z, y) => this.h(x, z) > 1 && Math.abs(x) > 4 && [this.jajan, this.ngobrol, this.napas, ...this.prangko].every(q => jarak(x, z, q[0], q[1]) > 3.4)); kayuKe(d, t); tanam(d.g, pohon.kelapa, t); tanam(d.g, pohon.semak, sebar(d, 26, 26, (x, z, y) => this.h(x, z) > 1.1 && Math.abs(x) > 3)); 
    },
  },
  {
    id: 'toba', nama: 'Danau Toba', pendek: 'Danau Toba', wilayah: 'Samosir, Sumatera Utara', lat: 2.62, lon: 98.82, moda: ['pesawat', 'kapal'], waktu: 'sore', azimut: 2.2,
    alias: 'toba,danau toba,samosir,parapat,medan,balige,tomok,sumatera utara,sumut,berastagi,silangit', pas: 'Cocok buat yang ingin duduk lama tanpa ditanya kapan nikah.', ciri: 'danau raksasa dan rumah Batak', nada: [0, 2, 4, 5, 7], air: { dalam: '#0d3c56', dangkal: '#4f8a86', bening: .4, ombak: .4 }, suara: 'danau',
    mulai: [0, 40, PI], foto: [0, -9, 0, -50], jajan: [-14, 26], ngobrol: [8, 16], napas: [13, -7], prangko: [[4, 30], [23, 24], [-25, 10], [-10, -8], [0, 4]],
    menu: [['Mie gomak', 'Mi lidi dengan kuah andaliman. Lidah agak kesetrum, enak.'], ['Kopi Sidikalang', 'Pekat dan harum. Diminum pelan sambil lihat danau.'], ['Lapet', 'Kue beras isi kelapa dan gula merah, masih hangat dari daun pisang.']],
    warga: ['Opung Tiur, penenun ulos', 'Horas! Horas! Horas! Jauh kali kau datang.', 'Danau ini terbentuk dari letusan gunung raksasa, sekitar 74 ribu tahun lalu.', 'Lihatlah, dari yang meledak pun bisa jadi setenang ini. Kau juga nanti begitu.'],
    h: (x, z) => { const p = -12 + 3 * Math.sin(x * .1); let t = campur(-2.6, 1.2 + .25 * bukit(x * .1, z * .1), halus(p - 6, p + 4, z)); t += 9 * halus(34, 66, z) * bukit(x * .06, z * .06) + 5 * halus(32, 60, Math.abs(x)) * halus(p - 4, p + 8, z); return t + 58 * halus(84, 134, Math.hypot(x, z)) * (.45 + punggung(x * .013 + 2, z * .013) * .75); },
    tanah: ['rumput', 'jalan', 'lereng', 'pasir'], batu: '#66684c', curam: .42, bumi: '#56674a', kabut: 1, langit: { sore: { tinggi: 16 } }, rumput: { tinggi: .26, bunga: .05, warna: ['#e8e8b0', '#b8c884'], di: (x, z, h) => h < .75 || (Math.abs(x) < 2.6 && z > -9) ? 0 : 1 },
    ke: { '#cbb583': [3, '#93835f'], '#59795f': [2, '#5a6249'], '#6b9263': [0, '#566841'], '#cfb48a': [1, '#a08a6c'], '#87b84e': [0, '#6f7e40'], '#74a746': [0, '#62743a'] }, bahan: { '#5b4a3c': 'ijuk', '#35291f': 'ijuk', '#a63d28': 'kayu' },
    warna: (x, z, h, n) => h < .55 ? '#cbb583' : h > 22 ? (n < .7 ? '#59795f' : '#6b9263') : Math.abs(x) < 2.4 && z > -9 ? '#cfb48a' : bukit(x * .2, z * .2) > .52 ? '#87b84e' : '#74a746',
    siap(d) {
      const s = d.s, rumah = (x, z, ry, sk = 1) => {
        const g = grup(s, x, d.y(x, z), z, ry, sk); for (const a of [-1.6, 0, 1.6]) for (const b of [-2.6, 0, 2.6]) tabung(g, '#6b4128', a, 0, b, .17, .2, 1.4, 6); kotak(g, '#7a3b26', 0, 1.3, 0, 4, .35, 6.4); kotak(g, '#8c3a26', 0, 1.65, 0, 3.8, 1.5, 6);
        for (const b of [-1, 1]) { for (let i = 0; i < 7; i++) kotak(g, ['#f4ecdc', '#23201e', '#c8322b'][i % 3], -1.65 + i * .55, 1.75, b * 3.03, .4, .32, .05); kotak(g, '#23201e', 0, 2.2, b * 3.03, 3.6, .1, .05); kotak(g, '#f4ecdc', 0, 2.75, b * 3.03, 3.6, .12, .05); kain(g, '#a63d28', [[-2.1, 3.1, b * 3.2], [2.1, 3.1, b * 3.2], [0, 6.3, b * 4.3]]); kain(g, '#f4ecdc', [[-1, 3.5, b * 3.4], [1, 3.5, b * 3.4], [0, 5.1, b * 3.98]]); }
        const v = [], N = 14; for (let i = 0; i < N; i++) for (const sd of [-1, 1]) { const q = k => { const t = k / N * 2 - 1, a = Math.abs(t); return [[0, 4.6 + 2.9 * Math.pow(a, 2.1), t * 5.2], [sd * 2.6, 2.95 + .5 * a * a, t * 4]]; }, [a, b] = q(i), [c, e] = q(i + 1); v.push(...a, ...b, ...c, ...c, ...b, ...e); } const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.Float32BufferAttribute(v, 3)); taruh(g, G, '#5b4a3c', 0, 0, 0); for (let i = 0; i < N; i++) { const q = k => { const t = k / N * 2 - 1; return [0, 4.65 + 2.9 * Math.pow(Math.abs(t), 2.1), t * 5.2]; }; batang(g, '#35291f', q(i), q(i + 1), .13); }
        kotak(g, '#6b4128', 0, 0, 3.6, 1, .5, .9); kotak(g, '#6b4128', 0, 0, 3.3, 1, 1, .5);
      };
      [[-10.5, 14, PI / 2], [-11, 4.5, PI / 2], [12.5, 6.2, -PI / 2], [16.5, 16.4, -PI / 2]].forEach(([x, z, r]) => { rumah(x, z, r); d.dinding(x, z, 3.6, 2.1); });
      // ulos dijemur
      for (const [x, z] of [[4, 21], [-6, 21.5]]) { for (const a of [-1.6, 1.6]) tabung(s, '#6b4128', x + a, d.y(x, z), z, .06, .06, 1.9, 5); batang(s, '#6b4128', [x - 1.6, d.y(x, z) + 1.85, z], [x + 1.6, d.y(x, z) + 1.85, z], .04); [['#a8262b', -1], ['#23201e', 0], ['#7a1f3a', 1]].forEach(([w, a]) => { kotak(s, w, x + a, d.y(x, z) + .5, z, .85, 1.35, .05); for (let i = 0; i < 4; i++) kotak(s, '#f1e3c6', x + a, d.y(x, z) + .65 + i * .32, z, .86, .05, .07); }); d.dinding(x, z, 1.7, .2); }
      const p = [jukung(d.g, -9, -.05, -19, 1, '#d8372b'), jukung(d.g, 7, -.05, -21, .4, '#ffffff')], f = grup(d.g, 24, -.3, -44, -1.1); lambung(f, '#ffffff', '#d8372b', 6.5, 2, 1.4); kotak(f, '#ffffff', 0, 1.2, -.5, 3, 1.6, 8); kotak(f, '#2b6cb8', 0, 1.9, -.5, 3.05, .6, 7.4); kotak(f, '#ffffff', 0, 2.8, 0, 2.6, 1.3, 5); kotak(f, '#d8372b', 0, 4.1, 0, 3, .15, 5.6); [...p, f].forEach(padatkan); d.tiap((dt, j) => { f.position.x = 24 + Math.sin(j * .05) * 14; });
      [[27, 13, 1], [29, 16, 2.4]].forEach(a => { hewan(d.g, 'kerbau', a[0], d.y(a[0], a[1]), a[1], a[2]); d.halang(a[0], a[1], 1); });
      const t = sebar(d, 44, 60, (x, z, y) => y > .9 && y < 8 && Math.abs(x) > 5 && [[-10, 9], [15, 12], this.jajan, this.ngobrol, this.napas, ...this.prangko].every((q, i) => jarak(x, z, q[0], q[1]) > (i < 2 ? 12 : 4))); kayuKe(d, t); tanam(d.g, pohon.cemara, t.slice(0, 26)); tanam(d.g, pohon.rindang, t.slice(26)); tanam(d.g, pohon.bunga, sebar(d, 80, 40, (x, z, y) => y > 1 && Math.abs(x) > 3), false);
      tanam(d.g, pohon.cemara, sebar(d, mutu ? 260 : 100, 122, (x, z, y) => y > 5 && y < 42 && Math.hypot(x, z) > 78, .8, 1.5), false, 90);
    },
  },
  {
    id: 'kyoto', nama: 'Fushimi Inari', pendek: 'Kyoto', wilayah: 'Kyoto, Jepang', lat: 34.967, lon: 135.773, moda: ['pesawat', 'kereta'], waktu: 'pagi', azimut: .9, dingin: true,
    alias: 'kyoto,jepang,japan,tokyo,osaka,fushimi inari,nara,sakura,hokkaido,torii', pas: 'Cocok buat yang butuh jalan pelan di tempat yang rapi.', ciri: 'lorong gerbang torii dan sakura yang gugur', nada: [0, 2, 3, 7, 8], suara: 'angin',
    mulai: [0, 40, PI], foto: [0, 29.5, 0, 10], jajan: [-12, 27], ngobrol: [8, 25], napas: [-11, 10], prangko: [[1, 35], [20, 27], [-20, 14], [8.6, 5], [-7, -26]],
    menu: [['Matcha hangat', 'Pahit lembut. Diminum pelan, dua tangan memegang cawan.'], ['Dango', 'Tiga bola kenyal, saus kecap manis.'], ['Udon', 'Kuahnya bening tapi rasanya dalam.']],
    warga: ['Haruka, penjaga kedai', 'Yokoso! Ada sekitar sepuluh ribu gerbang torii di gunung ini.', 'Patung rubahnya dipercaya sebagai pembawa pesan dewa Inari.', 'Di sini orang tidak buru-buru sampai puncak. Yang penting tiap gerbang dilewati.'],
    jalur: z => 9 * Math.sin((z - 20) / -13) * halus(24, 12, z), h(x, z) { const l = Math.abs(x - this.jalur(z)), n = 7.5 * halus(14, -38, z); return n + 6 * halus(5, 24, l) * halus(16, -4, z) * bukit(x * .07 + 1, z * .07) + .2 * bukit(x * .2, z * .2) + cincin(x, z, 34, 60, 115) + 3 * halus(32, 56, Math.abs(x)) * bukit(x * .06, z * .06); },
    tanah: ['hutan', 'paving', 'lereng', 'rumput'], batu: '#5f5d4e', curam: .55, bumi: '#4f5f42', kabut: 1.5, langit: { pagi: { tinggi: 30 } }, rumput: { banyak: .8, tinggi: .22, bunga: .03, warna: ['#e4ecb0', '#a8bc80'], di(x, z) { return Math.abs(x - 9 * Math.sin((z - 20) / -13) * halus(24, 12, z)) < 2.9 ? 0 : z < -8 ? .35 : .9; } },
    ke: { '#c9c3b8': [1, '#a19c92'], '#bdb6aa': [1, '#98938a'], '#5f9a68': [0, '#4a5a38'], '#8bbb62': [0, '#6c7a44'], '#7bae58': [0, '#5f7040'] }, bahan: { '#c8401c': 'cat', '#23201e': 'cat', '#c23a22': 'cat', '#4a5560': 'sirap', '#b9b2a5': 'candi', '#a29c91': 'lumut', '#7a4a2c': 'papan' },
    warna(x, z, h, n) { return Math.abs(x - this.jalur(z)) < (z > 18 ? 2.6 : 1.7) && z > -44 ? ((Math.floor(z * 1.1) & 1) ? '#c9c3b8' : '#bdb6aa') : h > 12 ? '#5f9a68' : bukit(x * .2, z * .2) > .5 ? '#8bbb62' : '#7bae58'; },
    siap(d) {
      const s = d.s, torii = g => { for (const a of [-1.55, 1.55]) { tabung(g, '#c8401c', a, .3, 0, .15, .17, 3.3, 8); tabung(g, '#23201e', a, -.4, 0, .21, .21, .8, 8); } kotak(g, '#c8401c', 0, 2.75, 0, 3.7, .22, .2); for (const e of [-1, 1]) { bidang(g, '#c8401c', (u, v) => [campur(-2.12, 2.12, u), 3.45 + v * .22 + .14 * Math.pow(Math.abs(u * 2 - 1), 3), e * .13], 14, 1); bidang(g, '#23201e', (u, v) => [campur(-2.3, 2.3, u), 3.66 + v * .13 + .16 * Math.pow(Math.abs(u * 2 - 1), 3), e * .2 * (1 - v * .9)], 14, 1); } bidang(g, '#23201e', (u, v) => [campur(-2.3, 2.3, u), 3.665 + .16 * Math.pow(Math.abs(u * 2 - 1), 3), (v - .5) * .4], 14, 1); kotak(g, '#23201e', 0, 2.97, .02, .4, .48, .12); };
      const t = []; for (let z = 11; z > -40; z -= 1.75) { const x = this.jalur(z), a = Math.atan2(this.jalur(z + .5) - this.jalur(z - .5), 1); t.push([x, d.y(x, z) - .1, z, a, 1]); for (const b of [-1, 1]) d.halang(x + b * 1.55 * Math.cos(a), z - b * 1.55 * Math.sin(a), .3); } tanam(d.g, torii, t);
      const T = grup(s, 0, d.y(0, 20), 20, 0, 1.9); torii(T); for (const b of [-2.95, 2.95]) d.halang(b, 20, .5);
      // pagoda lima susun
      const g = grup(s, -21, d.y(-21, -9) - .4, -9, .3, 1.15); kotak(g, '#b9b2a5', 0, 0, 0, 7, .9, 7); for (let i = 0; i < 5; i++) { const l = 4.6 - i * .5, y = .9 + i * 2.7; kotak(g, '#f4ead8', 0, y, 0, l, 1.8, l); for (const a of [-1, 1]) for (const b of [-1, 1]) kotak(g, '#c23a22', a * l / 2, y, b * l / 2, .24, 1.8, .24); kotak(g, '#c23a22', 0, y + 1.5, 0, l + .2, .25, l + .2); for (const a of [0, PI / 2]) kotak(g, '#7a4a2c', 0, y, 0, 1, 1.4, l + .06, a); limas(g, '#4a5560', 0, y + 1.62, 0, l + 3.1, l + 3.1, 1.15, .4, .42); for (let k = 0; k < 9; k++) for (const e of [0, PI / 2]) { const q = grup(g, 0, y + 1.6, 0, e); kotak(q, '#c23a22', campur(-l / 2 - 1.2, l / 2 + 1.2, k / 8), .02, 0, .08, .1, l + 2.9); } } tabung(g, '#c8a24a', 0, 14.6, 0, .07, .1, 4, 6); for (let i = 0; i < 5; i++) tabung(g, '#c8a24a', 0, 15.4 + i * .45, 0, .32 - i * .04, .32 - i * .04, .1, 8); d.dinding(-21, -9, 4.4, 4.4);
      // rubah penjaga
      for (const a of [-1, 1]) { const x = a * 5, z = 21, q = grup(s, x, d.y(x, z), z, a * -.3); kotak(q, '#a29c91', 0, 0, 0, 1, 1.02, 1); kotak(q, '#a29c91', 0, -.1, 0, 1.25, .3, 1.25); hewan(d.g, 'rubah', x, d.y(x, z) - .02, z, a * -.3); d.halang(x, z, .8); }
      const lt = []; for (let i = 0; i < 9; i++) for (const a of [-1, 1]) { const z = 38 - i * 2.1; if (Math.abs(z - 21) < 1.6) continue; lt.push([a * 3.6, d.y(a * 3.6, z), z, 0, 1]); d.halang(a * 3.6, z, .4); } tanam(d.g, lentera, lt); kolamCahaya(d, lt, 2.6);
      const ok = (x, z) => Math.abs(x - this.jalur(z)) > 5 && jarak(x, z, -21, -9) > 8 && [this.jajan, this.ngobrol, this.napas, this.foto, ...this.prangko].every(q => jarak(x, z, q[0], q[1]) > 3.5);
      const a = sebar(d, 40, 52, (x, z) => ok(x, z) && z > -14 && Math.hypot(x - 0, z - 34) > 6, .8, 1.15); kayuKe(d, a); tanam(d.g, pohon.sakura, a, true, 60); const b = sebar(d, 90, 80, (x, z) => ok(x, z) && (z < -12 || Math.hypot(x, z) > 50), 1.1, 1.9); kayuKe(d, b); tanam(d.g, pohon.cemara, b.slice(0, 50), true, 60); tanam(d.g, pohon.oak, b.slice(50), true, 60); tanam(d.g, pohon.cemara, sebar(d, 160, 120, (x, z) => Math.hypot(x, z) > 70, .9, 1.6), false, 90); hujanBunga(d, '#f3c4d0');
      hewan(d.g, 'rusa', 15, d.y(15, 19), 19, -1); hewan(d.g, 'rusa', 17, d.y(17, 21.5), 21.5, 2.4); d.halang(15, 19, .7); d.halang(17, 21.5, .7);
    },
  },
  {
    id: 'paris', nama: 'Menara Eiffel', pendek: 'Paris', wilayah: 'Paris, Prancis', lat: 48.858, lon: 2.294, moda: ['pesawat', 'kereta'], waktu: 'malam', azimut: .9, dingin: true, batas: [27, 58],
    alias: 'paris,prancis,perancis,france,eiffel,menara eiffel,eropa,champ de mars', pas: 'Cocok buat yang ingin merasa jadi tokoh utama film.', ciri: 'taman malam di bawah menara yang berkelip', nada: [0, 2, 4, 7, 11], suara: 'kota',
    mulai: [0, 42, PI], foto: [0, 13.5, 0, -28], jajan: [-9, 26], ngobrol: [9, 20], napas: [-8, 6], prangko: [[4, 33], [20, 8], [-21, 14], [0, -2], [0, -28]],
    menu: [['Croissant mentega', 'Remahnya jatuh ke mana-mana. Itu tandanya enak.'], ['Cokelat panas', 'Kental seperti puding, pas buat malam yang dingin.'], ['Crêpe pisang', 'Tipis, hangat, dilipat segitiga.']],
    warga: ['Camille, pelukis jalanan', 'Bonsoir! Menara ini tingginya 330 meter, selesai dibangun tahun 1889.', 'Dulu banyak seniman yang protes karena dianggap jelek. Sekarang semua orang memotretnya.', 'Jadi kalau revisimu ditolak hari ini, tenang. Menara Eiffel juga pernah begitu.'],
    tanah: ['rumput', 'kerikil', 'batu', 'paving'], bumi: '#2f343c', kabut: 1.2, basah: .35, langit: { malam: { sinar: '#b4c4f0', kuat: 1.1, isi: 1.5, atas: '#0a1430', tengah: '#25355f', bawah: '#8a6a5c', kabut: '#2c3350', awan: .5 } }, rumput: { tinggi: .13, warna: ['#dce4b0', '#b4c488'], di(x, z) { const a = Math.abs(x); return a > 25 || (a > 10.6 && a < 16) || (a < 2.3 && z > -14.5) || Math.abs(z - 20) < 2.1 || Math.abs(z + 2) < 2.1 || Math.max(a, Math.abs(z + 28)) < 15.5 || Math.hypot(x - 20, z - 24) < 5 ? 0 : 1; } },
    ke: { '#8d8a94': [3, '#77757a'], '#dccba8': [1, '#a89a80'], '#6fae55': [0, '#4c6034'], '#7dbb5e': [0, '#54683a'] }, bahan: { '#5d6b7d': 'sirap', '#eadfca': 'pasirbatu', '#f0e6d4': 'pasirbatu', '#e2d5be': 'pasirbatu', '#cbbda4': 'pasirbatu', '#cfc4b0': 'pasirbatu', '#2d3a44': 'logam', '#8494a8': 'kaca', '#5a6b80': 'kaca' },
    h: () => .02, warna: (x, z) => { const a = Math.abs(x); return a > 27 ? '#8d8a94' : a > 11.6 && a < 15.5 || (a < 2 && z > -14) || Math.abs(z - 20) < 1.8 || Math.abs(z + 2) < 1.8 || Math.max(a, Math.abs(z + 28)) < 15 ? '#dccba8' : ((Math.floor(z / 2.4) & 1) ? '#6fae55' : '#7dbb5e'); },
    siap(d) {
      const s = d.s, g = grup(s, 0, 0, -28), w = 'sorot:#8a6a4a', w2 = 'sorot:#745638'; const L = y => y < 9 ? campur(9.5, 5.6, Math.pow(y / 9, .8)) : 5.6 * Math.exp(-(y - 9) / 14.5) + .25, tb = y => y < 20 ? campur(2.1, .8, y / 20) : 0;
      const Y = [0, 2.2, 4.4, 6.6, 9, 11.5, 14, 16.5, 19.5];
      for (const a of [-1, 1]) for (const b of [-1, 1]) { kotak(g, '#cfc4b0', a * 9.5, 0, b * 9.5, 4, .9, 4); d.dinding(a * 9.5, -28 + b * 9.5, 2.1, 2.1); for (let i = 0; i < Y.length - 1; i++) { const y = Y[i], n = Y[i + 1], t = tb(y) / 1.5, u = tb(n) / 1.5, l = L(y), m = L(n), sd = [[1, 1], [1, -1], [-1, -1], [-1, 1]]; sd.forEach(([p, q], k) => { const [e, f] = sd[(k + 1) % 4], A = (P, Q, r, yy, c) => [a * r + P * c, yy + .8, b * r + Q * c]; batang(g, w, A(p, q, l, y, t), A(p, q, m, n, u), .17, 4); batang(g, w2, A(p, q, l, y, t), A(e, f, m, n, u), .075, 3); batang(g, w2, A(e, f, l, y, t), A(p, q, m, n, u), .075, 3); }); } }
      for (let i = 0; i < 13; i++) { const y = 19.5 + i * 1.75, n = y + 1.75, l = L(y) + .75 - i * .05, m = L(n) + .75 - (i + 1) * .05, sd = [[1, 1], [1, -1], [-1, -1], [-1, 1]]; sd.forEach(([p, q], k) => { const [e, f] = sd[(k + 1) % 4]; batang(g, w, [p * l, y + .8, q * l], [p * m, n + .8, q * m], .13, 4); batang(g, w2, [p * l, y + .8, q * l], [e * m, n + .8, f * m], .06, 3); batang(g, w2, [e * l, y + .8, f * l], [p * m, n + .8, q * m], .06, 3); }); }
      for (const [y, l] of [[9.4, 15.4], [19.8, 7]]) { kotak(g, w, 0, y, 0, l, .9, l); kotak(g, '*#ffd98a', 0, y + .35, 0, l + .06, .16, l + .06); kotak(g, w2, 0, y + .9, 0, l + .8, .18, l + .8); } tabung(g, w, 0, 43, 0, .9, .7, 1.6, 8); tabung(g, w2, 0, 44.4, 0, .1, .2, 5, 5); bola(g, '*#fff3c8', 0, 45.2, 0, .5);
      for (let e = 0; e < 4; e++) { const q = grup(g, 0, 0, 0, e * PI / 2); for (let i = 0; i < 12; i++) { const f = k => { const a = k / 12 * PI; return [Math.cos(a) * 7.4, 1.6 + Math.sin(a) * 7.2, 7.6 - Math.sin(a) * 1]; }; batang(q, w, f(i), f(i + 1), .2, 4); } }
      const kl = [...Array(150)].map((_, i) => { const y = antara(1, 42), l = y < 20 ? L(y) + tb(y) * .6 : L(y) + .6, sd = i % 4, r = antara(-1, 1), v = y < 19 ? (r > 0 ? 1 : -1) * (l - acak() * tb(y)) : r * l, m = new T3.Mesh(geo.batu, mat('*#fff6cf')); m.position.set(sd < 2 ? v : (sd === 2 ? l : -l), y + .8, -28 + (sd < 2 ? (sd ? l : -l) : v)); d.g.add(m); return m; }); d.tiap((dt, j) => kl.forEach((m, i) => m.scale.setScalar(.03 + .15 * Math.max(0, Math.sin(j * 3 + i * 1.7)))));
      const p = []; for (let z = 40; z > -12; z -= 5.4) for (const x of [-17.5, -10.2, 10.2, 17.5]) if ([this.jajan, this.ngobrol, this.napas, ...this.prangko].every(q => jarak(x, z, q[0], q[1]) > 3)) p.push([x, 0, z, x + z, .95]); kayuKe(d, p); tanam(d.g, pohon.oak, p, true, 60);
      const lp = []; for (let z = 38; z > -12; z -= 7) for (const x of [-3, 3]) { lp.push([x, 0, z]); d.halang(x, z, .25); } tanam(d.g, q => { tabung(q, '#2d3a44', 0, 0, 0, .06, .12, 2.9, 6); bola(q, '*#ffeab0', 0, 3.1, 0, .23, .28, .23); kerucut(q, '#2d3a44', 0, 3.3, 0, .2, .25, 6); }, lp); kolamCahaya(d, lp, 5);
      for (const a of [-1, 1]) for (let i = 0; i < 10; i++) { const z = 56 - i * 12, x = a * 38, c = ['#eadfca', '#f0e6d4', '#e2d5be'][i % 3], q = grup(s, x, 0, z, a > 0 ? -PI / 2 : PI / 2); kotak(q, c, 0, 0, 0, 11.6, 11, 10); limas(q, '#5d6b7d', 0, 11, 0, 11.8, 10.2, 3.2, .74); for (let y = 0; y < 4; y++) { kotak(q, '#cbbda4', 0, y * 2.7 + 2.6, 5.05, 11.6, .16, .2); for (let k = 0; k < 5; k++) { kotak(q, acak() < .6 ? '*#ffdd91' : '#5a6b80', -4.4 + k * 2.2, y * 2.7 + .7, 5.03, .95, 1.6, .05); } } for (let k = 0; k < 3; k++) { kotak(q, '#5d6b7d', -3.6 + k * 3.6, 11.5, 4.3, 1.3, 1.7, 1); kotak(q, acak() < .6 ? '*#ffdd91' : '#8494a8', -3.6 + k * 3.6, 11.8, 4.83, .8, 1.1, .05); } }
      // komidi putar
      const kp = grup(d.g, 20, 0, 24), pt = grup(kp); tabung(pt, '#c8322b', 0, 0, 0, 3.7, 3.8, .35, 20); tabung(pt, '#f7ecd2', 0, .35, 0, .9, .9, 3, 12); for (let i = 0; i < 12; i++) { const m = taruh(pt, new T3.CylinderGeometry(.2, 4.2, 1.5, 2, 1, true, i / 12 * PI * 2, PI / 6), i % 2 ? '#ffffff' : '#c8322b', 0, 4.1, 0); bola(pt, '*#ffe9a8', Math.sin(i / 6 * PI) * 4.1, 3.3, Math.cos(i / 6 * PI) * 4.1, .12); } bola(pt, '#e8b84a', 0, 5, 0, .3); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, x = Math.sin(a) * 2.7, z = Math.cos(a) * 2.7; tabung(pt, '#e8b84a', x, .35, z, .04, .04, 3, 5); const k = grup(pt, x, .85, z, a + PI / 2, .7); const c = ['#ffffff', '#ffd23c', '#7fc4e8'][i % 3]; bola(k, c, 0, .5, 0, .28, .3, .6); batang(k, c, [0, .6, .4], [0, 1.15, .75], .14); bola(k, c, 0, 1.2, .9, .13, .13, .27); for (const b of [-.35, .4]) for (const e of [-.15, .15]) batang(k, c, [e, .4, b], [e, -.05, b + .2], .06); } padatkan(pt); d.tiap(dt => pt.rotation.y += dt * .4); d.halang(20, 24, 4.4);
      const kv = grup(s, 11.4, 0, 21.3, -2.4); for (const a of [-.4, .4]) batang(kv, '#8a5a36', [a, 0, .2], [0, 2, 0], .04); batang(kv, '#8a5a36', [0, 0, -.6], [0, 1.9, 0], .04); kotak(kv, '#ffffff', 0, .85, .15, 1, .8, .05); kotak(kv, '#8a6a4c', 0, .95, .19, .12, .6, .02); kotak(kv, '#3d62a3', 0, 1.35, .18, .9, .25, .01);
      tanam(d.g, pohon.bunga, [...Array(70)].map((_, i) => [(i % 2 ? 1 : -1) * 2.6, 0, 40 - i * .74, i, 1]).filter(a => Math.abs(a[2] - 20) > 2.4 && Math.abs(a[2] + 2) > 2.4 && a[2] > -12), false);
    },
  },
  {
    id: 'giza', nama: 'Piramida Giza', pendek: 'Mesir', wilayah: 'Giza, Mesir', lat: 29.979, lon: 31.134, moda: ['pesawat', 'mobil'], waktu: 'sore', azimut: 1.2,
    alias: 'mesir,kairo,cairo,giza,egypt,piramida,piramid,sphinx,gurun,afrika', pas: 'Cocok buat yang merasa masalahnya sudah ribuan tahun.', ciri: 'piramida, Sphinx, dan unta di gurun', nada: [0, 1, 4, 5, 7], suara: 'angin',
    mulai: [0, 40, PI], foto: [6, 14, -4, -20], jajan: [-13, 25], ngobrol: [10, 21], napas: [15, 4], prangko: [[4, 31], [24, 16], [-24, 10], [-7, 0], [16, -20]],
    menu: [['Koshari', 'Nasi, lentil, pasta, saus tomat. Ramai tapi akur semua.'], ['Falafel', 'Renyah hijau di dalam. Dicelup saus wijen.'], ['Teh mint', 'Manis dan dingin di tenggorokan, padahal panas.']],
    warga: ['Omar, pemandu unta', 'Ahlan wa sahlan! Piramida ini umurnya sekitar 4.500 tahun.', 'Selama ribuan tahun, Piramida Agung jadi bangunan tertinggi di dunia.', 'Dibangunnya puluhan tahun, sahabat. Jadi target kuartalmu itu santai saja.'],
    h: (x, z) => .7 * bukit(x * .07, z * .07) + .1 * Math.sin(x * .8 + Math.sin(z * .25) * 3) + 7 * halus(50, 100, Math.hypot(x, z)) * bukit(x * .035, z * .035) + 2.5 * halus(26, 50, Math.abs(x)) * bukit(x * .06, z * .06),
    tanah: ['gurun', 'jalan', 'tebing', 'pasir'], curam: .5, bumi: '#b8935c', kabut: .7, langit: { sore: { tinggi: 19, tengah: '#a8a8a8', atas: '#40699a' } }, ke: { '#e9c98f': [1, '#c0a072'], '#e6b873': [3, '#c49c66'], '#dda962': [0, '#b98f5a'] }, rumput: { banyak: .4, tinggi: .4, warna: ['#fff0b0', '#e0c890'], di: (x, z) => halus(.63, .75, bukit(x * .11 + 8, z * .11)) * .5 },
    bahan: { '#dcae6c': 'pasirbatu', '#d3a462': 'pasirbatu', '#e2b777': 'pasirbatu', '#f6e6c6': 'pasirbatu', '#fff3da': 'pasirbatu', '#d9a864': 'tebing', '#c89650': 'tebing' },
    warna: (x, z, h) => Math.abs(x - 2 * Math.sin(z * .1)) < 1.8 && z > -6 ? '#e9c98f' : bukit(x * .12, z * .12) > .5 ? '#e6b873' : '#dda962',
    siap(d) {
      const s = d.s, pir = (x, z, l, t, tutup) => { // undakan balok yang sudah aus
        const n = Math.round(t * 1.7), g = grup(s, x, 0, z), w = ['pasirbatu:#c09a62', 'pasirbatu:#b48f5a', 'pasirbatu:#c8a46c']; for (let i = 0; i < n; i++) { const b = l * (1 - i / n), h = t / n, p = tutup && i > n * .78; kotak(g, p ? 'plester:#d8c39a' : w[(i * 7) % 3], antara(-.05, .05), i * h - .4, antara(-.05, .05), b * 2 + (p ? .3 : 0), h + .02, b * 2 + (p ? .3 : 0)); if (!p && l > 10) for (let k = 0; k < b * 1.5; k++) { const e = Math.floor(acak() * 4), q = grup(g, 0, i * h - .4, 0, e * PI / 2), u = antara(-b, b); kotak(q, w[k % 3], u, h, b - .42 * l / n, antara(.7, 1.5), h * antara(.3, .7), .5); } } kerucut(g, w[0], 0, t - .5, 0, l / n * 1.3, t / n, 4, PI / 4); d.dinding(x, z, l + .3, l + .3); };
      pir(-24, -44, 17, 24, 1); pir(28, -72, 25, 36); pir(-76, -74, 15, 19); for (let i = 0; i < 3; i++) pir(-52 + i * 9, -26 + i * 2, 3.4, 4.5);
      d.dinding(5, -14, 3.3, 7.5); hewan(d.g, 'sphinx', 5, d.y(5, -12) - .25, -11.4, 0, 1.12); kotak(s, 'pasirbatu:#b48f5a', 5, d.y(5, -14) - .5, -14.6, 6.4, .75, 14.6);
      [[13, 20, -.8], [15.5, 23.5, -.3], [-17, 5, 1.2], [-20, 8, 1.5]].forEach(([x, z, r]) => { hewan(d.g, 'unta', x, d.y(x, z), z, r); d.halang(x, z, 1.1); });
      const k = [0, 1, 2].map(i => hewan(d.g, 'unta', 0, 0, 0, 0)); d.tiap((dt, j) => k.forEach((q, i) => { const x = ((j * .7 + 60 - i * 4.5) % 90) - 45, z = -27.5; q.position.set(x, d.y(x, z), z); q.rotation.y = PI / 2; q.children[0].rotation.x = Math.sin(j * 2 + i) * .02; }));
      for (const [x, z, c] of [[-19, 19, '#8f3a30'], [21, 27, '#3a6a6c']]) { const q = grup(s, x, d.y(x, z), z); for (let i = 0; i < 10; i++) taruh(q, new T3.CylinderGeometry(.1, 3, 2.6, 2, 1, true, i / 10 * PI * 2, PI / 5), 'polos:' + (i % 2 ? '#e8dcc2' : c), 0, 2.6, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; tabung(q, '#8a5a36', Math.sin(a) * 2.8, 0, Math.cos(a) * 2.8, .05, .05, 1.4, 5); } bola(q, '#c8322b', .8, .15, .3, .5, .18, .5); bola(q, '#ffd23c', -.7, .15, .5, .5, .18, .5); d.halang(x, z, 3); }
      const t = [[-20, 24], [-22, 28], [-17, 31], [20, 33], [25, 23], [27, 26], [19, 1], [21, -2], [12, 34]].map(([x, z], i) => [x, d.y(x, z) - .1, z, i * 1.3, .85 + i % 3 * .12]); kayuKe(d, t); tanam(d.g, pohon.kelapa, t); tanam(d.g, q => batu(q, '#c79a5c', 0, .1, 0, .5, .4, .45), sebar(d, 70, 60, x => Math.abs(x) > 4, .4, 1.5));
    },
  },
];

// Tujuan yang belum ada di peta: jujur bilang belum ada, lalu tawarkan yang suasananya paling dekat.
const MIRIP = {
  labuanbajo: 'lombok,mandalika,gili trawangan,rinjani,sumba,sumbawa,kupang,alor,phuket,krabi,maladewa,maldives,hawaii,santorini,yunani',
  rajaampat: 'belitung,bangka,wakatobi,derawan,bunaken,manado,ambon,banda neira,togean,karimunjawa,kepulauan seribu,pulau seribu,pulau tidung,ha long,vietnam,filipina,palawan,kendari,morotai,ternate',
  bali: 'pangandaran,anyer,pelabuhan ratu,ujung genteng,parangtritis,gunung kidul,banyuwangi,sawarna,carita,aceh,sabang,lampung',
  toba: 'maninjau,padang,bukittinggi,singkarak,palembang,jambi,riau,pekanbaru,batam,toraja,makassar,samarinda,balikpapan,banjarmasin,pontianak,swiss,selandia baru,new zealand,interlaken,kerinci',
  bandung: 'dieng,wonosobo,tawangmangu,malino,sukabumi,cameron highlands,malaysia,kuala lumpur,purwokerto,baturraden,ungaran,bandungan',
  bromo: 'ijen,merapi,merbabu,papandayan,islandia,iceland,krakatau,gede pangrango,prau,slamet,sumbing',
  borobudur: 'solo,surakarta,semarang,angkor wat,kamboja,siem reap,thailand,bangkok,india,taj mahal,trowulan',
  kyoto: 'korea,seoul,jeju,cina,china,beijing,taiwan,hong kong,hongkong,shanghai,singapura,singapore,busan',
  paris: 'london,inggris,amsterdam,belanda,roma,italia,venesia,barcelona,spanyol,jerman,berlin,new york,amerika,praha,milan,wina,istanbul,turki,los angeles,sydney,australia',
  giza: 'dubai,arab saudi,mekkah,makkah,madinah,umroh,petra,yordania,maroko,abu dhabi,qatar,doha',
};
const SUASANA = { bali: 'pantai,laut,ombak,senja,sunset', bandung: 'dingin,adem,sejuk,hijau,dekat,kebun', bromo: 'gunung,teriak,muncak,mendaki', borobudur: 'hening,sejarah,tenang,merenung', rajaampat: 'snorkeling,diving,pulau,tanpa sinyal,jauh', toba: 'danau,duduk', paris: 'romantis,kota', kyoto: 'bunga,luar negeri', labuanbajo: 'bukit,kapal' };
