// Alur permainan: pilih karakter -> ketik tujuan -> peta -> jalan-jalan.
const $ = id => document.getElementById(id);
const el = (tag, isi = {}, ...anak) => { const e = Object.assign(document.createElement(tag), isi); e.append(...anak); return e; };
const IK = {
  foto: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/>', jajan: '<path d="M3 11h18a9 9 0 0 1-18 0zM8 20h8M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>',
  ngobrol: '<path d="M4 4h16v12h-9l-5 4v-4H4zM8 9h8M8 12h5"/>', napas: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2"/>', prangko: '<path d="M5 3h14v18H5zM8 6.500h8v8H8zM8 18h5"/>',
  sudah: '<path d="M4 12.500l5 5L20 6.500"/>', waktu: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', bunyi: '<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>', bisu: '<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>',
  peta: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>', paspor: '<path d="M5 3h14v18H5z"/><circle cx="12" cy="10" r="3.500"/><path d="M9 17h6"/>', lompat: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  l: '<circle cx="12" cy="7" r="4"/><path d="M5 21v-4a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v4"/>', p: '<circle cx="12" cy="7" r="4"/><path d="M8 7c0 4-1 5-2 6M16 7c0 4 1 5 2 6M12 13l-6 8h12z"/>',
};
const ikon = n => { const s = el('span'); s.innerHTML = `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>`; return s.firstChild; };
const CAP = {
  bandung: 'M14 44c8-14 14-14 18-6 5-12 12-12 18 6zM18 38c4-4 8-4 11 0M36 37c4-4 7-4 10 0', borobudur: 'M12 46h40M17 46v-6h30v6M22 40v-6h20v6M26 34c0-9 4-9 6-15 2 6 6 6 6 15', bromo: 'M10 46l13-20h9l13 20M34 32l8-8 12 22M25 21c-2-5 5-5 3-10',
  bali: 'M18 46h28M22 46v-7h20v7M17 39h30l-5-6H22zM21 32h22l-4-5H25zM25 26h14l-7-10z', labuanbajo: 'M12 40h40l-6 8H18zM32 38V14L18 36M35 38V18l12 18', rajaampat: 'M10 44c0-16 14-18 16-4M24 44c0-28 18-28 18 0M40 44c0-14 12-14 14 0M8 49h48',
  toba: 'M12 18c8 10 32 10 40 0L44 36H20zM22 36v11h20V36M32 47v-7', kyoto: 'M11 19c12 3 30 3 42 0M15 27h34M21 21v27M43 21v27M32 22v5', paris: 'M32 11v9M32 20c-1 14-6 22-13 28M32 20c1 14 6 22 13 28M25 36h14M22 43h20', giza: 'M8 47l17-27 17 27zM35 36l7-11 14 22H42M25 20v27',
};
const gambarCap = t => `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="30"/><circle cx="32" cy="32" r="26" stroke-width="1.200"/><path d="${CAP[t.id]}"/></svg>`;

/* ---------- simpanan di browser pemain ---------- */
const KUNCI = 'kabur-sebentar-1';
const simpan = { cap: {}, album: [], orang: { g: 'l', gaya: 'rapi', baju: '#2f5d8c' }, bisu: false };
try { const s = JSON.parse(localStorage.getItem(KUNCI) || '{}'); Object.assign(simpan, s, { orang: { ...simpan.orang, ...s.orang } }); } catch { }
const catat = () => { try { localStorage.setItem(KUNCI, JSON.stringify(simpan)); } catch { simpan.album.splice(4); try { localStorage.setItem(KUNCI, JSON.stringify(simpan)); } catch { } } };
const tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- suara, semuanya dibuat langsung oleh browser ---------- */
const bunyi = { ac: null, tempat: null };
function hidupkanBunyi() {
  if (bunyi.ac) { bunyi.ac.resume?.(); return; }
  try {
    const ac = bunyi.ac = new (window.AudioContext || window.webkitAudioContext)(), u = bunyi.utama = ac.createGain(); u.gain.value = simpan.bisu ? 0 : .55; u.connect(ac.destination);
    const gema = ac.createDelay(1), balik = ac.createGain(); gema.delayTime.value = .38; balik.gain.value = .36; gema.connect(balik).connect(gema); gema.connect(u); bunyi.gema = gema;
    const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), q = b.getChannelData(0); let a = 0; for (let i = 0; i < q.length; i++) { a = (a + (Math.random() * 2 - 1) * .05) / 1.02; q[i] = a * 3; }
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true; const f = bunyi.saring = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; const g = bunyi.latar = ac.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(u); s.start();
    const lagu = () => { setTimeout(lagu, 450 + Math.random() * 1500); if (document.hidden || simpan.bisu || !bunyi.tempat) return; const n = bunyi.tempat.nada, k = n[Math.floor(Math.random() * n.length)] + 12 * Math.floor(Math.random() * 2); petik(196 * Math.pow(2, k / 12), .1, 2.4); if (Math.random() < .25) petik(98 * Math.pow(2, n[0] / 12), .09, 3.4); }; lagu();
  } catch { bunyi.ac = null; }
}
function petik(f, v = .12, d = 1.2, tunda = 0, jenis = 'triangle') { const ac = bunyi.ac; if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + tunda; o.type = jenis; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(bunyi.utama); g.connect(bunyi.gema); o.start(t); o.stop(t + d); }
const senang = () => [523, 659, 784, 1047].forEach((f, i) => petik(f, .12, .7, i * .09)), klik = () => petik(660, .08, .16);
function suaraTempat(t) { bunyi.tempat = t; if (!bunyi.ac) return; bunyi.saring.frequency.value = { laut: 620, danau: 380, angin: 300, kota: 210 }[t?.suara] || 260; }

/* ---------- dunia yang sedang dibuka ---------- */
let D = null, pemain = null, layar = 'muat', kerja = null;
const kam = { yaw: 0, pitch: .24, jauh: 7.2, target: new T3.Vector3(), mode: 'ikut' }, jalanKe = { titik: null, jalur: [], habis: null };
const orangLibur = dingin => { const o = simpan.orang; return { g: o.g, gaya: o.gaya, baju: o.baju, dingin, syal: dingin ? '#8f3b32' : null, ransel: true, topi: o.gaya === 'topi', kacamata: o.gaya === 'kacamata', jilbab: { '#2f5d8c': '#a9b7bd', '#a8392f': '#d8cbb8', '#c9962e': '#5d6b58', '#3f6b4c': '#d9cdb4', '#b5647c': '#ded3cf' }[o.baju] }; };
const orangKantor = () => { const o = simpan.orang; return { g: o.g, gaya: o.gaya, kantor: true, kacamata: o.gaya === 'kacamata', jilbab: '#6f8299' }; };
function buang() { if (!D) return; adegan.remove(D.g); D.g.traverse(m => { if (m.geometry && !m.geometry.awet && !m.isSkinnedMesh) m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); }); D = null; }

// Berkas berat dimuat dulu, baru dunianya dibangun sekaligus.
let muatKe = 0;
const lapisDari = t => (x, z, h, n) => { const w = t.warna(x, z, h, n), k = t.ke[w] || [0, w]; return n < (t.curam ?? .74) && k[0] !== 3 && !k[2] ? [2, t.batu || '#7d7466'] : k; };
const siapkanTempat = t => Promise.all([siapkanBahan(), muatLapis(t.tanah), siapkanHewan(), siapkanOrang(modelOrang(simpan.orang), ...(t.id === 'jakarta' ? [] : ['pria', 'wanita', 'bapak', 'ibu']))]);
async function muatDunia(t, waktu) {
  const ini = ++muatKe; await siapkanTempat(t); if (ini !== muatKe) return false; buang(); benih = 7 + t.id.length * 131; bahanTempat = t.bahan || {}; t.lapis ||= lapisDari(t);
  const d = D = { t, g: grup(adegan), hal: [], din: [], gerak: [], warga: [], prangko: [], label: [], waktu: waktu || t.waktu, jam: 0 };
  d.s = grup(d.g); d.tiap = f => d.gerak.push(f); d.halang = (x, z, r) => d.hal.push([x, z, r]); d.dinding = (x, z, a, b) => d.din.push([x, z, a, b]);
  d.y = (x, z) => t.lantai ? Math.max(t.h(x, z), t.lantai(x, z)) : t.h(x, z);
  if (t.id !== 'jakarta') {
    const [jx, jz] = t.jajan, a = Math.sign(jx), wx = jx + a * 2.1; warung(d.s, wx, d.y(wx, jz), jz, -a * PI / 2, ['#8f3b2f', '#35597a', '#4c6b48', '#a8652f'][t.id.length % 4]); d.dinding(wx, jz, 1, 1.75);
    const [nx, nz] = t.napas, hadap = Math.atan2(t.foto[2] - nx, t.foto[3] - nz); bangku(d.s, nx, d.y(nx, nz) - .02, nz, hadap); d.arahNapas = hadap;
  }
  t.siap(d); if (!t.air && t.bumi) { const m = taruh(d.s, new T3.CircleGeometry(1400, 48), 'polos:' + t.bumi, 0, -1.5, 0, -PI / 2); }
  padatkan(d.s); d.g.add(bikinTanah(t)); bikinPeta(t); if (t.rumput) d.g.add(bikinRumput(t)); if (t.air) d.g.add(bikinAir(t));
  if (t.id !== 'jakarta') isiKegiatan(d);
  U.basah.value = t.basah || 0; aturWaktu(d.waktu, t.azimut, t); gantiOrang(t.id === 'jakarta' ? orangKantor() : orangLibur(t.dingin));
  pemain.x = t.mulai[0]; pemain.z = t.mulai[1]; pemain.arah = t.mulai[2]; pemain.y = d.y(pemain.x, pemain.z); pemain.vy = 0; pemain.b.r.position.set(pemain.x, pemain.y, pemain.z); pemain.b.r.rotation.y = pemain.arah;
  kam.yaw = pemain.arah + PI; kam.pitch = .13; kam.jauh = jauhAwal(); kam.mode = 'ikut'; kam.target.set(pemain.x, pemain.y + 1.4, pemain.z); jalanKe.titik = null; jalanKe.jalur = []; await teksturSiap(); return ini === muatKe;
}
const jauhAwal = () => kanvas.clientWidth < kanvas.clientHeight ? 5.4 : 4.6;
function gantiOrang(o) { const l = pemain; pemain = { x: 0, z: 0, y: 0, vy: 0, arah: 0, ...(l || {}), b: bikinOrang(o) }; if (l) l.b.r.removeFromParent(); adegan.add(pemain.b.r); pemain.b.r.position.set(pemain.x, pemain.y, pemain.z); pemain.b.r.rotation.y = pemain.arah; }

const NAMA = { foto: 'Foto', jajan: 'Jajan', ngobrol: 'Ngobrol', napas: 'Tarik napas', prangko: 'Cari 5 prangko' };
const AJAK = { foto: 'Foto di sini', jajan: 'Lihat menu', ngobrol: 'Sapa', napas: 'Duduk dulu' };
function isiKegiatan(d) {
  const t = d.t; kerja = { foto: 0, jajan: 0, ngobrol: 0, napas: 0, prangko: 0, ambil: [], selesai: false };
  const tambah = (o, x, z, a) => { const b = bikinOrang(o); b.r.position.set(x, d.y(x, z), z); b.r.rotation.y = a; d.g.add(b.r); d.warga.push(b); return b; }, KL = { paris: '#fff0e4', kyoto: '#f6dcc4', rajaampat: '#9a6e54', labuanbajo: '#b58a6c', giza: '#d3a47e' }[t.id];
  const [jx, jz] = t.jajan, sj = Math.sign(jx); d.penjual = tambah({ g: 'p', tua: true, gaya: t.id === 'paris' || t.id === 'kyoto' || t.id === 'bali' ? 'kuncir' : 'hijab', baju: '#7b3b42', jilbab: '#a5836a', dingin: t.dingin, kulit: KL }, jx + sj * 2.9, jz, -sj * PI / 2);
  const [nx, nz] = t.ngobrol, sn = Math.sign(nx), cewek = /Bu |Ibu|Opung|Haruka|Camille/.test(t.warga[0]); d.lawan = tambah({ g: cewek ? 'p' : 'l', tua: !/Haruka|Camille|Yosef|Omar|Bli/.test(t.warga[0]), gaya: cewek ? 'kuncir' : 'topi', topi: !cewek && t.id !== 'bali', baju: t.id === 'bali' ? '#e8e4da' : '#5b7355', dingin: t.dingin, kulit: KL, rambut: t.id === 'paris' ? '#d0a070' : null }, nx + sn * 1.5, nz, -sn * PI / 2); d.halang(nx + sn * 1.5, nz, .4);
  // turis lain yang mondar-mandir
  for (let i = 0, n = 0; i < 80 && n < (mutu ? 4 : 2); i++) { const x = antara(-20, 20), z = antara(4, 34); if (!bebas(x, z, .6)) continue; n++; const cw = n % 2; const b = tambah({ g: cw ? 'p' : 'l', gaya: cw ? (n === 1 ? 'panjang' : 'hijab') : 'rapi', baju: ['#a85a44', '#3f6f86', '#8a6a9a', '#7c8450'][n - 1], topi: n === 4, dingin: t.dingin, ransel: n > 2 ? '#6b4636' : null, jilbab: '#cfc4b4', kulit: n > 2 ? '#f0cdb0' : null }, x, z, 0); b.turis = { x, z, tx: x, tz: z, tunggu: antara(1, 5), a: antara(0, 6) }; }
  t.prangko.forEach(([x, z], i) => { const g = grup(d.g, x, d.y(x, z) + 1.1, z), w = ['*#c8502e', '*#2f5d9c', '*#d8a32e', '*#3d8a5c', '*#b8517c'][i]; kotak(g, '*#f6efe0', 0, -.24, 0, .4, .5, .02); for (const s of [-1, 1]) { kotak(g, w, 0, -.18, s * .012, .31, .38, .004); kain(g, '*#f6efe0', [[-.12, -.1, s * .016], [.0, .1, s * .016], [.12, -.1, s * .016]]); bola(g, '*#f6efe0', .07, .1, s * .013, .035, .035, .003); } padatkan(g); d.prangko.push({ g, x, z, i, ada: true }); });
  const wadah = $('label'); wadah.replaceChildren(); d.label = ['foto', 'jajan', 'ngobrol', 'napas'].map(k => { const e = el('span', { textContent: NAMA[k] }), g = grup(d.g, t[k][0], d.y(t[k][0], t[k][1]) + .05, t[k][1]); const c = new T3.Mesh(new T3.RingGeometry(.53, .56, 48), new T3.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); c.rotation.x = -PI / 2; c.position.y = .06; if (k !== 'napas') g.add(c); wadah.append(e); return { k, e, x: t[k][0], z: t[k][1], g }; });
}

/* ---------- tabrakan dan cari jalan ---------- */
function bebas(x, z, r = .32, lx, lz) {
  const t = D.t; if (t.batas ? Math.abs(x) > t.batas[0] || Math.abs(z) > t.batas[1] : x * x + z * z > 3400) return false;
  for (const [a, b, q] of D.hal) { const k = Math.hypot(x - a, z - b); if (k < q + r && !(lx !== undefined && Math.hypot(lx - a, lz - b) < k + .0001)) return false; }
  for (const [a, b, p, q] of D.din) { if (Math.abs(x - a) < p + r && Math.abs(z - b) < q + r && !(lx !== undefined && Math.abs(lx - a) < p + r && Math.abs(lz - b) < q + r)) return false; }
  return !(t.air && D.y(x, z) < -.35);
}
function bisaKe(x0, z0, x1, z1) { // naik terlalu curam atau menabrak = tidak bisa
  if (!bebas(x1, z1, .32, x0, z0)) return false; const l = Math.hypot(x1 - x0, z1 - z0) || 1, ux = (x1 - x0) / l * .5, uz = (z1 - z0) / l * .5; const a = D.y(x0, z0); return D.y(x0 + ux, z0 + uz) - a < .62 && D.y(x1, z1) - a < .62 + l * 1.05;
}
function lurus(x0, z0, x1, z1) { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(l / .4)); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; if (!bisaKe(campur(x0, x1, a), campur(z0, z1, a), campur(x0, x1, b), campur(z0, z1, b))) return false; } return true; }
function cariJalan(x0, z0, x1, z1) {
  if (lurus(x0, z0, x1, z1)) return [[x1, z1]];
  const N = 121, O = 60, id = (x, z) => (z + O) * N + x + O, dari = new Int32Array(N * N).fill(-1), g = new Float32Array(N * N).fill(1e9), h = [];
  const masuk = (f, i) => { let c = h.push([f, i]) - 1; while (c) { const p = (c - 1) >> 1; if (h[p][0] <= h[c][0]) break;[h[p], h[c]] = [h[c], h[p]]; c = p; } };
  const keluar = () => { const a = h[0], b = h.pop(); if (h.length) { h[0] = b; let c = 0; for (; ;) { let k = c * 2 + 1; if (k >= h.length) break; if (h[k + 1] && h[k + 1][0] < h[k][0]) k++; if (h[c][0] <= h[k][0]) break;[h[c], h[k]] = [h[k], h[c]]; c = k; } } return a; };
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = Math.round(x0) + a, z = Math.round(z0) + b; if (Math.max(Math.abs(x), Math.abs(z)) <= O && lurus(x0, z0, x, z)) { const i = id(x, z); g[i] = Math.hypot(x - x0, z - z0); masuk(g[i], i); } }
  while (h.length) {
    const [, i] = keluar(), x = i % N - O, z = Math.floor(i / N) - O;
    if (Math.hypot(x - x1, z - z1) < 1.5 && lurus(x, z, x1, z1)) { const p = [[x1, z1]]; let k = i; while (k >= 0) { p.unshift([k % N - O, Math.floor(k / N) - O]); k = dari[k]; } const o = []; let a = [x0, z0], j = 0; while (j < p.length) { let m = Math.min(p.length - 1, j + 14); while (m > j && !lurus(a[0], a[1], ...p[m])) m--; o.push(p[m]); a = p[m]; j = m + 1; } return o; }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const X = x + a, Z = z + b; if (Math.max(Math.abs(X), Math.abs(Z)) > O) continue; const n = id(X, Z), c = g[i] + Math.hypot(a, b); if (c < g[n] - .001 && lurus(x, z, X, Z)) { g[n] = c; dari[n] = i; masuk(c + Math.hypot(X - x1, Z - z1), n); } }
  }
  return null;
}
function pergiKe(k, x, z, habis) { const j = cariJalan(pemain.x, pemain.z, x, z); if (!j) { petunjuk('Jalannya tertutup. Coba dekati dari sisi lain.'); return false; } jalanKe.titik = k; jalanKe.jalur = j; jalanKe.habis = habis; jalanKe.macet = 0; gambarDaftar(); return true; }
const berhentiAuto = () => { if (jalanKe.jalur.length) { jalanKe.jalur = []; jalanKe.titik = null; gambarDaftar(); } };

/* ---------- kendali ---------- */
const tekan = new Set(), stik = { x: 0, y: 0 };
addEventListener('keydown', e => {
  if (e.target.matches?.('input') || layar !== 'jalan' || $('tirai').classList.contains('buka')) { if (e.key === 'Escape' && layar === 'bidik') tutupBidik(); if (layar === 'bidik' && e.code === 'Enter' && e.target === document.body) jepret(); return; }
  const k = e.code; if (/^(Arrow|Space)/.test(k) && !(k === 'Space' && e.target.matches?.('button'))) e.preventDefault(); tekan.add(k); if (/^(Key[WASD]|Arrow)/.test(k)) berhentiAuto(); if (k === 'Space' && !e.repeat && !e.target.matches?.('button')) lompat(); if (k === 'KeyE' && !e.repeat) $('aksi').hidden || $('aksi').click();
});
addEventListener('keyup', e => tekan.delete(e.code)); addEventListener('blur', () => tekan.clear());
function lompat() { if (pemain.tanah) { pemain.vy = 4.6; pemain.tanah = false; petik(330, .05, .2); } }
const jari = new Map(); let geser = 0, cubit = 0;
kanvas.addEventListener('pointerdown', e => { jari.set(e.pointerId, [e.clientX, e.clientY]); geser = 0; cubit = 0; try { kanvas.setPointerCapture(e.pointerId); } catch { } document.activeElement?.blur?.(); });
kanvas.addEventListener('pointermove', e => {
  const l = jari.get(e.pointerId); if (!l) return; const dx = e.clientX - l[0], dy = e.clientY - l[1]; jari.set(e.pointerId, [e.clientX, e.clientY]);
  if (jari.size === 2) { const [a, b] = [...jari.values()], c = Math.hypot(a[0] - b[0], a[1] - b[1]); if (cubit) kam.jauh = klem(kam.jauh * cubit / c, 2, 11); cubit = c; geser = 99; return; }
  geser += Math.abs(dx) + Math.abs(dy); if (geser > 6 && layar !== 'awal') { kam.yaw -= dx * .006; kam.pitch = klem(kam.pitch + dy * .004, -.25, 1.25); kam.pegang = 2; }
});
kanvas.addEventListener('pointerup', e => { jari.delete(e.pointerId); if (geser < 7 && layar === 'jalan') ketukTanah(e.clientX, e.clientY); }); kanvas.addEventListener('pointercancel', e => jari.delete(e.pointerId));
kanvas.addEventListener('wheel', e => { e.preventDefault(); kam.jauh = klem(kam.jauh * (1 + Math.sign(e.deltaY) * .1), 2, 11); }, { passive: false });
function ketukTanah(cx, cy) {
  const r = kanvas.getBoundingClientRect(), v = new T3.Vector3((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2, .5).unproject(kamera).sub(kamera.position).normalize(), p = kamera.position.clone();
  for (let i = 0; i < 260; i++) { p.addScaledVector(v, .3); if (p.y < D.y(p.x, p.z)) { if (bebas(p.x, p.z)) { if (pergiKe('tanah', p.x, p.z)) klik(); } else petunjuk('Tidak bisa ke situ.'); return; } }
}
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') document.body.classList.add('sentuh'); }, true); if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('sentuh');
{ const s = $('stik'), i = s.firstElementChild; let id = null; const g = e => { const r = s.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 46, y = (e.clientY - r.top - r.height / 2) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stik.x = x; stik.y = y; i.style.transform = `translate(${x * 38}px,${y * 38}px)`; berhentiAuto(); }; s.addEventListener('pointerdown', e => { id = e.pointerId; try { s.setPointerCapture(id); } catch { } g(e); }); s.addEventListener('pointermove', e => e.pointerId === id && g(e)); const l = () => { id = null; stik.x = stik.y = 0; i.style.transform = ''; }; s.addEventListener('pointerup', l); s.addEventListener('pointercancel', l); }

/* ---------- putaran utama ---------- */
let lalu = performance.now(), lambat = 0, rasio = Math.min(devicePixelRatio || 1, mutu > 1 ? 1.5 : 1.6), ukuran = '';
function ukur() { const l = kanvas.clientWidth, t = kanvas.clientHeight, k = l + 'x' + t + 'x' + rasio; if (k === ukuran || !l || !t) return; ukuran = k; lukis.setPixelRatio(rasio); lukis.setSize(l, t, false); kamera.aspect = l / t; kamera.updateProjectionMatrix(); }
const putarKe = (a, b, t) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return a + d * t; };
function langkah(dt) {
  const p = pemain; let mx = 0, mz = 0, laju = 0; const boleh = layar === 'jalan' && !$('tirai').classList.contains('buka') && p.b.pose !== 'duduk';
  if (boleh) {
    const a = k => tekan.has(k) ? 1 : 0; let sx = a('KeyD') + a('ArrowRight') - a('KeyA') - a('ArrowLeft') + stik.x, sy = a('KeyS') + a('ArrowDown') - a('KeyW') - a('ArrowUp') + stik.y; const l = Math.hypot(sx, sy);
    if (l > .12) { const c = Math.cos(kam.yaw), s = Math.sin(kam.yaw), n = Math.min(1, l) / l; sx *= n; sy *= n; mx = sx * c + sy * s; mz = -sx * s + sy * c; laju = (a('ShiftLeft') || a('ShiftRight') || Math.hypot(stik.x, stik.y) > .9 ? 4.4 : 2) * Math.min(1, l); const u = Math.hypot(mx, mz); mx /= u; mz /= u; }
    else if (jalanKe.jalur.length) {
      const [tx, tz] = jalanKe.jalur[0], q = Math.hypot(tx - p.x, tz - p.z);
      if (q < .22) { jalanKe.jalur.shift(); if (!jalanKe.jalur.length) { const f = jalanKe.habis; jalanKe.titik = null; gambarDaftar(); f?.(); } } else { mx = (tx - p.x) / q; mz = (tz - p.z) / q; laju = Math.min(4, q / dt); }
    }
  }
  const ax = p.x, az = p.z; jalanKe.tembus = Math.max(0, (jalanKe.tembus || 0) - dt); // jalan otomatis yang tersangkut boleh menembus sebentar
  if (laju) { const s = laju * dt; for (const [dx, dz] of [[mx, mz], [mx, 0], [0, mz]]) if ((dx || dz) && ((jalanKe.tembus > 0 && jalanKe.jalur.length) || bisaKe(p.x, p.z, p.x + dx * s, p.z + dz * s))) { p.x += dx * s; p.z += dz * s; break; } p.arah = putarKe(p.arah, Math.atan2(mx, mz), 1 - Math.exp(-dt * 11)); }
  const v = Math.hypot(p.x - ax, p.z - az) / dt; if (jalanKe.jalur.length && laju && v < .5) { jalanKe.macet += dt; if (jalanKe.macet > .9) { jalanKe.tembus = .7; const t = jalanKe.jalur.at(-1), k = jalanKe.titik, h = jalanKe.habis; jalanKe.macet = 0; berhentiAuto(); pergiKe(k, t[0], t[1], h); } }
  if (p.b.pose !== 'duduk') { const t = D.y(p.x, p.z); p.vy -= 15 * dt; p.y += p.vy * dt; if (p.y <= t || (p.vy <= 0 && p.y - t < .45)) { p.y = p.y < t ? campur(p.y, t, 1 - Math.exp(-dt * 20)) : Math.max(t, p.y - dt * 6); if (t - p.y > .8) p.y = t - .3; p.vy = 0; p.tanah = true; } }
  p.b.kecepatan = laju ? v : 0; p.b.r.position.set(p.x, p.y, p.z); p.b.r.rotation.y = p.arah; return laju;
}
function aturKamera(dt, laju) {
  const p = pemain, l = Math.min(1, dt * 9), lebar = kanvas.clientWidth, tinggi = kanvas.clientHeight;
  if (layar === 'awal' || layar === 'muat') {
    const tk = lebar < tinggi; kamera.position.set(.25 + Math.sin(D.jam * .13) * .12, 1.42, tk ? 4.3 : 3.5); kamera.lookAt(0, tk ? 1.02 : 1.12, 0); kamera.fov = 34; const w = lebar > 720 && lebar > tinggi * .95; const sy = w ? 0 : tinggi * .17; kamera.setViewOffset(lebar, tinggi, w ? -lebar * .2 : 0, sy, lebar, tinggi); return;
  }
  kamera.fov = lebar < tinggi ? 58 : 48; const naik = $('tirai').className === 'buka' ? .2 : 0; kam.naik = campur(kam.naik || 0, naik, Math.min(1, dt * 6)); kamera.setViewOffset(lebar, tinggi, 0, kam.naik * tinggi, lebar, tinggi); // naikkan pemain supaya tidak tertutup dialog
  kam.pegang = Math.max(0, (kam.pegang || 0) - dt); if (laju && !kam.pegang && kam.mode === 'ikut') { const d = Math.atan2(Math.sin(p.arah + PI - kam.yaw), Math.cos(p.arah + PI - kam.yaw)); if (Math.abs(d) < 2.5) kam.yaw += d * Math.min(1, dt * (jalanKe.jalur.length ? 1.7 : .7)); }
  if (kam.mode === 'napas' && !tenang) kam.yaw += dt * .06;
  const c = kam.mode === 'bidik' ? 1.25 : 1.42; kam.target.lerp(new T3.Vector3(p.x, p.y + c, p.z), l);
  let j = kam.jauh; const cp = Math.cos(kam.pitch); const arah = new T3.Vector3(Math.sin(kam.yaw) * cp, Math.sin(kam.pitch), Math.cos(kam.yaw) * cp);
  // kamera maju kalau ada bangunan atau pohon yang menghalangi
  for (let k = 1; k <= j; k += .4) { const x = kam.target.x + arah.x * k, z = kam.target.z + arah.z * k, y = kam.target.y + arah.y * k - p.y, akhir = k > j - 1.6; if ((y < 3.6 && D.din.some(([a, b, c, e]) => Math.abs(x - a) < c + .3 && Math.abs(z - b) < e + .3)) || (y < 5 && D.hal.some(([a, b, r]) => Math.hypot(x - a, z - b) < (akhir ? Math.max(r + .3, .9) : r > .9 ? r : 0)))) { j = Math.max(1.7, k - .5); break; } }
  const q = kam.target.clone().addScaledVector(arah, j), min = Math.max(D.y(q.x, q.z), D.t.air ? .1 : -9) + .4; if (q.y < min) q.y = min; kamera.position.lerp(q, Math.min(1, dt * 14)); if (kamera.position.distanceTo(q) > 25) kamera.position.copy(q);
  kamera.lookAt(kam.target.x, kam.target.y + (kam.mode === 'bidik' ? -.2 : .25), kam.target.z);
}
function bingkai(skr) {
  requestAnimationFrame(bingkai); const nyata = (skr - lalu) / 1000, dt = klem(nyata, .001, .05); lalu = skr; if (!D || layar === 'peta') return;
  ukur(); if (layar === 'jalan' && !document.hidden && nyata < .5) { lambat = campur(lambat, nyata > .031 ? 1 : 0, .02); if (lambat > .75) { lambat = 0; ringankan(); } }
  satu(dt); gambarDunia();
}
// Kalau gambarnya tersendat, kurangi beban sedikit demi sedikit
function ringankan() { if (rasio > 1) rasio = Math.max(1, rasio - .3); else if (mutu > 1) mutu = 1; else if (matahari.shadow.mapSize.x > 1100) { matahari.shadow.mapSize.set(1024, 1024); matahari.shadow.map?.dispose(); matahari.shadow.map = null; } else if (rasio > .7) rasio = Math.max(.7, rasio - .15); }
function satu(dt) {
  D.jam += dt; U.jam.value = D.jam; const p = pemain, laju = langkah(dt); gerakOrang(p.b, dt); for (const f of D.gerak) f(dt, D.jam, p.x, p.y, p.z);
  for (const w of D.warga) { const q = w.turis; if (q && layar !== 'bidik') { q.tunggu -= dt; w.kecepatan = 0; if (q.tunggu < 0) { const l = Math.hypot(q.tx - q.x, q.tz - q.z); if (l < .3) { q.tunggu = antara(2, 7); q.tx = klem(q.x + antara(-9, 9), -26, 26); q.tz = klem(q.z + antara(-9, 9), 2, 38); w.pose = acak() < .3 ? 'peace' : ''; } else { const ux = (q.tx - q.x) / l, uz = (q.tz - q.z) / l, X = q.x + ux * dt * 1.25, Z = q.z + uz * dt * 1.25; if (bisaKe(q.x, q.z, X, Z) && Math.hypot(X - p.x, Z - p.z) > 1) { q.x = X; q.z = Z; w.kecepatan = 1.25; q.a = putarKe(q.a, Math.atan2(ux, uz), dt * 6); } else { q.tx = q.x; q.tz = q.z; } } } w.r.position.set(q.x, D.y(q.x, q.z), q.z); w.r.rotation.y = q.a; } w.r.visible = Math.hypot(w.r.position.x - p.x, w.r.position.z - p.z) < 60; if (w.r.visible) gerakOrang(w, dt); }
  if (D.lawan) { D.lawan.pose = Math.hypot(D.lawan.r.position.x - p.x, D.lawan.r.position.z - p.z) < 9 && !kerja.ngobrol ? ($('tirai').classList.contains('buka') ? 'ngobrol' : 'lambai') : D.t.id === 'bandung' ? 'petik' : ''; }
  for (const q of D.prangko) if (q.ada) { q.g.rotation.y += dt * 1.8; q.g.position.y = D.y(q.x, q.z) + 1.05 + Math.sin(D.jam * 2 + q.i) * .1; if (layar === 'jalan' && Math.hypot(q.x - p.x, q.z - p.z) < 1.25 && Math.abs(q.g.position.y - p.y) < 3) { q.ada = false; q.g.visible = false; kerja.ambil.push(q.i); petik(784, .12, .5); petik(1175, .1, .7, .09); if (kerja.ambil.length === 5) beres('prangko', 'Lima prangko lengkap.'); else { petunjuk(`Prangko ${kerja.ambil.length} dari 5`); gambarMeter(); gambarDaftar(); } } }
  aturKamera(dt, laju); if (layar === 'awal') kamera.updateProjectionMatrix();
  lampu.position.set(p.x + 1.2, p.y + 3, p.z + .8); const mx = -Math.sin(kam.yaw), mz = -Math.cos(kam.yaw), pj = layar === 'awal' ? 0 : 15; U.pusat.value.set(p.x + mx * pj, p.y, p.z + mz * pj); const ks = 60 / matahari.shadow.mapSize.x; matahari.target.position.set(Math.round((p.x + mx * pj) / ks) * ks, p.y, Math.round((p.z + mz * pj) / ks) * ks); matahari.position.copy(matahari.target.position).addScaledVector(arahSinar, 110);
  if (bunyi.ac) { const v = { laut: .34 + .2 * Math.sin(D.jam * .7), danau: .16 + .07 * Math.sin(D.jam * .5), angin: .16 + .1 * Math.sin(D.jam * .31), kota: .13 }[D.t.suara] || .18; bunyi.latar.gain.value = campur(bunyi.latar.gain.value, v, .03); }
  if (layar === 'jalan') gambarLabel(); else if (layar === 'bidik') for (const q of D.label) q.g.visible = false;
}
const vL = new T3.Vector3(); let dekat = null;
function gambarLabel() {
  const l = kanvas.clientWidth, t = kanvas.clientHeight; let n = null, nj = 2.1;
  for (const q of D.label) { const r = Math.hypot(q.x - pemain.x, q.z - pemain.z); q.g.visible = !kerja[q.k] && layar === 'jalan'; vL.set(q.x, D.y(q.x, q.z) + 2.75, q.z).project(kamera); const ada = !kerja[q.k] && vL.z < 1 && Math.abs(vL.x) < .97 && Math.abs(vL.y) < .97 && $('tirai').className === '' && !(l <= 720 && (1 - vL.y) / 2 * t < 205) && !(l > 720 && vL.x < 340 / l - 1 && vL.y > 1 - 760 / t); q.e.style.visibility = ada ? '' : 'hidden'; if (ada) q.e.style.transform = `translate(${((vL.x + 1) / 2 * l).toFixed(1)}px,${((1 - vL.y) / 2 * t).toFixed(1)}px) translate(-50%,-100%)`; if (r < nj) { nj = r; n = q.k; } }
  if (n !== dekat) { dekat = n; const a = $('aksi'); a.hidden = !n; if (n) a.textContent = n === 'ngobrol' ? 'Sapa ' + D.t.warga[0].split(',')[0] : AJAK[n]; }
}

/* ---------- HUD ---------- */
let jedaPetunjuk = 0; function petunjuk(s, lama = 3800) { $('petunjuk').textContent = s; clearTimeout(jedaPetunjuk); jedaPetunjuk = setTimeout(() => $('petunjuk').textContent = '', lama); }
const suntuk = () => 100 - 20 * (kerja.foto + kerja.jajan + kerja.ngobrol + kerja.napas) - 4 * kerja.ambil.length;
function gambarMeter() { const s = suntuk(); $('namaTempat').textContent = D.t.nama; $('isiMeter').style.width = s + '%'; $('kataMeter').textContent = `Suntuk ${s}%, ` + (s > 80 ? 'kepikiran kerjaan' : s > 60 ? 'bahu mulai turun' : s > 40 ? 'napas mulai panjang' : s > 0 ? 'hampir lupa hari apa' : 'plong!'); }
function gambarDaftar() { if (!kerja) return; $('daftar').replaceChildren(...Object.keys(NAMA).map(k => { const b = el('button', { type: 'button', id: 'ke-' + k, className: (kerja[k] ? 'beres' : '') + (jalanKe.titik === k ? ' dituju' : '') }, ikon(kerja[k] ? 'sudah' : k), el('span', { textContent: k === 'prangko' && !kerja[k] ? `Prangko ${kerja.ambil.length}/5` : k === 'prangko' ? 'Prangko lengkap' : NAMA[k] })); b.title = kerja[k] ? 'Sudah' : 'Antar ke sini'; b.onclick = () => { b.blur(); antar(k); }; return b; })); }
function antar(k) {
  klik(); if (k !== 'prangko') { const [x, z] = D.t[k]; if (Math.hypot(x - pemain.x, z - pemain.z) < .6) return kegiatan(k); if (pergiKe(k, x, z)) petunjuk('Jalan santai ke tempat ' + NAMA[k].toLowerCase() + '.'); return; }
  const s = D.prangko.filter(q => q.ada).sort((a, b) => Math.hypot(a.x - pemain.x, a.z - pemain.z) - Math.hypot(b.x - pemain.x, b.z - pemain.z)); if (s.length) { if (pergiKe('prangko', s[0].x, s[0].z)) petunjuk('Menuju prangko terdekat.'); } else petunjuk('Semua prangko sudah kamu temukan.');
}
function beres(k, kata) { if (!kerja[k]) { kerja[k] = 1; senang(); petunjuk(kata + ' Suntuk turun 20%.'); gambarMeter(); gambarDaftar(); } if (!kerja.selesai && suntuk() === 0) { kerja.selesai = true; simpan.cap[D.t.id] = 1; catat(); const t = D.t; setTimeout(() => { if (D?.t === t) tamat(); }, 1500); } }
function kegiatan(k) { berhentiAuto(); klik(); ({ foto: () => bukaBidik(true), jajan, ngobrol, napas })[k](); }
$('aksi').onclick = () => { $('aksi').blur(); if (dekat) kegiatan(dekat); };
$('lompat').append(ikon('lompat')); $('lompat').onclick = lompat;
const alat = (n, nama, f) => { const b = el('button', { type: 'button', className: 'bulat', id: 'alat-' + n, title: nama }, ikon(n)); b.setAttribute('aria-label', nama); b.onclick = () => { b.blur(); klik(); f(b); }; $('alat').append(b); return b; };
alat('foto', 'Foto dari sini', () => bukaBidik(false)); alat('waktu', 'Ganti waktu', () => { const k = Object.keys(WAKTU); D.waktu = k[(k.indexOf(D.waktu) + 1) % 4]; aturWaktu(D.waktu, D.t.azimut, D.t); petunjuk('Sekarang ' + WAKTU[D.waktu].nama.toLowerCase() + ' hari.', 1800); });
const tbBunyi = alat('bunyi', 'Suara nyala atau mati', () => { simpan.bisu = !simpan.bisu; if (bunyi.utama) bunyi.utama.gain.value = simpan.bisu ? 0 : .55; gambarBunyi(); catat(); }); const gambarBunyi = () => tbBunyi.replaceChildren(ikon(simpan.bisu ? 'bisu' : 'bunyi')); gambarBunyi();
alat('peta', 'Ganti tujuan', () => tanyaPulang());

/* ---------- lembar dialog ---------- */
let tutupLembar = null;
function lembar(isi, { tengah = false, lebar = false, tutup = null } = {}) { const t = $('tirai'), i = $('isiTirai'); tekan.clear(); i.replaceChildren(...isi); i.className = 'lembar' + (lebar ? ' lebar' : ''); t.className = 'buka' + (tengah ? ' tengah' : ''); i.scrollTop = 0; tutupLembar = tutup; i.focus({ preventScroll: true }); }
function tutup() { $('tirai').className = ''; const f = tutupLembar; tutupLembar = null; f?.(); }
$('tirai').addEventListener('click', e => { if (e.target === $('tirai') && $('tirai').classList.contains('tengah')) tutup(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && $('tirai').classList.contains('buka')) tutup(); });
const tombol = (s, f, c = 'utama') => { const b = el('button', { type: 'button', className: c, textContent: s }); b.onclick = () => { klik(); f(b); }; return b; };
const judul = s => el('h2', { textContent: s }), kata = (s, c = 'besar') => el('p', { textContent: s, className: c });
const hadapKe = (x, z) => { pemain.arah = Math.atan2(x - pemain.x, z - pemain.z); };

function jajan() { const m = el('div', { className: 'menu' }), p = D.penjual.r.position; hadapKe(p.x, p.z); D.t.menu.forEach(([n, r]) => m.append(tombol(n, () => { pemain.b.pose = 'makan'; lembar([judul(n), kata(r), tombol('Enak!', tutup)], { tutup: () => { pemain.b.pose = ''; beres('jajan', n + ' habis.'); } }); }, ''))); lembar([judul('Mau jajan apa?'), m, el('div', { className: 'kaki' }, tombol('Nanti dulu', tutup, 'tipis'))]); }
function ngobrol() { const [nama, ...isi] = D.t.warga, p = D.lawan.r.position; hadapKe(p.x, p.z); let i = 0; const satu = () => lembar([judul(nama), kata(isi[i]), tombol(i < isi.length - 1 ? 'Terus?' : 'Terima kasih!', () => { if (++i < isi.length) satu(); else { tutup(); beres('ngobrol', 'Obrolan hangat.'); } })]); satu(); }
function napas() {
  const [x, z] = D.t.napas; pemain.x = x; pemain.z = z; pemain.y = D.y(x, z); pemain.arah = D.arahNapas; pemain.b.pose = 'duduk'; kam.mode = 'napas'; kam.yaw = D.arahNapas + PI - .45; kam.pitch = .14; kam.jauh = 4.4;
  const b = el('i', { textContent: 'Siap?' }), n = kata('Ikuti lingkarannya, tiga kali napas saja.'), k = tombol('Sudah cukup', tutup, 'tipis'); let hidup = true, ke = 0, jd;
  lembar([el('div', { className: 'napas' }, b, n, k)], { tutup: () => { hidup = false; clearTimeout(jd); pemain.b.pose = ''; kam.mode = 'ikut'; if (ke > 0) beres('napas', 'Napas lebih panjang.'); } });
  const tahap = i => { if (!hidup) return; if (i === 9) { tutup(); return; } const [s, u, l] = [['Tarik', 1, 4], ['Tahan', 1, 2], ['Buang', .62, 5]][i % 3]; if (i % 3 === 0) { ke++; petik(262, .1, 3); } if (i % 3 === 2) petik(196, .1, 4); b.textContent = s; b.style.setProperty('--lama', l + 's'); b.style.scale = u; n.textContent = `Napas ke-${ke} dari 3`; jd = setTimeout(() => tahap(i + 1), l * 1000); }; jd = setTimeout(() => tahap(0), 1300);
}

/* ---------- kamera foto ---------- */
const POSE = [['lambai', 'Melambai'], ['peace', 'Dua jari'], ['bebas', 'Bebas!'], ['lompat', 'Lompat']]; let poseKini = 'lambai', simpanUnduh = null, sebelum = null;
simpanUnduh = { // unduh kartu pos langsung dari browser; di HP buka menu bagikan kalau tersedia
  async save({ filename, data }) {
    const f = new File([data], filename, { type: 'image/jpeg' }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f], title: 'Kabur Sebentar' });
    const u = URL.createObjectURL(data), a = el('a', { href: u, download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  },
};
const gambarPose = () => $('pose').replaceChildren(...POSE.map(([k, n]) => { const b = tombol(n, () => { poseKini = k; pemain.b.pose = k; gambarPose(); }, ''); b.setAttribute('aria-pressed', k === poseKini); return b; }));
function bukaBidik(diTitik) {
  berhentiAuto(); sebelum = { jauh: kam.jauh, pitch: kam.pitch }; const f = D.t.foto; kam.mode = 'bidik'; if (diTitik) { pemain.x = f[0]; pemain.z = f[1]; kam.yaw = Math.atan2(f[0] - f[2], f[1] - f[3]); } kam.jauh = kanvas.clientWidth < kanvas.clientHeight ? 4.6 : 3.9; kam.pitch = .03; pemain.arah = kam.yaw + .15; pemain.b.pose = poseKini; gambarPose(); pindah('bidik');
}
function tutupBidik() { kam.mode = 'ikut'; Object.assign(kam, sebelum); pemain.b.pose = ''; pindah('jalan'); }
$('batalFoto').onclick = tutupBidik; $('jepret').onclick = () => jepret();
function jepret() {
  gambarDunia(); const tegak = kanvas.clientWidth < kanvas.clientHeight, W = tegak ? 720 : 960, H = tegak ? 940 : 660, c = el('canvas', { width: W, height: H }), x = c.getContext('2d'), s = lukis.domElement, fw = W - 56, fh = H - 150, r = fw / fh; let sw = s.width, sh = sw / r; const pakai = s.height * .8; if (sh > pakai) { sh = pakai; sw = sh * r; }
  x.fillStyle = '#f7f3ea'; x.fillRect(0, 0, W, H); x.drawImage(s, (s.width - sw) / 2, klem((1 - vL.set(pemain.x, pemain.y, pemain.z).project(kamera).y) / 2 * s.height - sh * .94, 0, s.height - sh), sw, sh, 28, 28, fw, fh);
  
  x.fillStyle = '#23292b'; x.font = '600 42px "Barlow Condensed",sans-serif'; x.fillText(D.t.nama, 28, H - 52, W - 250); x.font = '600 21px Figtree,sans-serif'; const tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); x.fillText('Kabur sebentar dari Jakarta, ' + tgl, 28, H - 21, W - 250);
  x.save(); x.translate(W - 122, H - 108); x.rotate(-.16); x.strokeStyle = '#b8472c'; x.scale(2.5, 2.5); x.translate(-32, -32); x.lineWidth = 2.6; x.lineCap = x.lineJoin = 'round'; x.fillStyle = '#ffffffd9'; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill(); x.stroke(); x.stroke(new Path2D(CAP[D.t.id])); x.restore();
  const besar = c.toDataURL('image/jpeg', .9), k = el('canvas', { width: 420, height: Math.round(420 * H / W) }); k.getContext('2d').drawImage(c, 0, 0, k.width, k.height); simpan.album.unshift({ t: D.t.id, g: k.toDataURL('image/jpeg', .74) }); simpan.album.splice(12); catat();
  $('kilat').className = ''; void $('kilat').offsetWidth; $('kilat').className = 'jadi'; petik(1800, .05, .06, 0, 'square'); petik(900, .05, .08, .07, 'square');
  const g = el('img', { src: besar, className: 'kartu', alt: 'Kartu pos dari ' + D.t.nama }), kaki = el('div', { className: 'kaki' }, tombol('Simpan ke album', tutup), tombol('Foto ulang', () => { simpan.album.shift(); catat(); tutupLembar = null; $('tirai').className = ''; }, 'tipis'));
  if (simpanUnduh) kaki.append(tombol('Unduh', async b => { try { const biner = await new Promise(o => c.toBlob(o, 'image/jpeg', .92)); await simpanUnduh.save({ filename: `kabur-ke-${D.t.id}.jpg`, data: biner }); b.textContent = 'Terunduh'; } catch { b.textContent = 'Tidak jadi diunduh'; } }, 'tipis'));
  lembar([g, kaki], { tengah: true, tutup: () => { tutupBidik(); beres('foto', 'Foto masuk album.'); } });
}

/* ---------- paspor, tamat, pulang ---------- */
function paspor() {
  const n = Object.keys(simpan.cap).length, c = el('div', { className: 'cap' }); TEMPAT.forEach(t => { const f = el('figure', { className: simpan.cap[t.id] ? 'dapat' : '' }); f.innerHTML = gambarCap(t); f.append(el('figcaption', { textContent: t.pendek })); c.append(f); });
  const isi = [judul('Paspor kaburmu'), kata(n ? `${n} dari ${TEMPAT.length} cap terkumpul. Cap didapat saat suntukmu habis di satu tempat.` : 'Masih kosong. Habiskan suntukmu di satu tempat untuk dapat cap pertama.', ''), c];
  if (simpan.album.length) { const a = el('div', { className: 'album' }); simpan.album.forEach(q => { const t = TEMPAT.find(t => t.id === q.t); if (t && /^data:image\/jpeg/.test(q.g)) a.append(el('img', { src: q.g, alt: 'Foto di ' + t.nama })); }); isi.push(judul('Album'), a); } isi.push(el('div', { className: 'kaki' }, tombol('Tutup', tutup), tombol('Sumber bahan', sumber, 'tipis'))); lembar(isi, { tengah: true, lebar: true });
}
function sumber() {
  lembar([judul('Sumber bahan'), ...['Tubuh, pakaian, dan rambut: MakeHuman (CC0).', 'Tekstur tanah, batu, kayu, dan rumput: Poly Haven (CC0).', 'Tekstur daun: ez-tree (MIT).', 'Huruf: Figtree dan Barlow Condensed (OFL).', 'Garis pantai di peta: Natural Earth.', 'Mesin 3D: three.js (MIT).'].map(s => kata(s, '')), kata('Gerakan jalan dan lari: The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.', ''), el('div', { className: 'kaki' }, tombol('Kembali ke paspor', paspor))], { tengah: true });
}
function tamat() {
  if (layar !== 'jalan' || $('tirai').classList.contains('buka')) { const t = D.t; setTimeout(() => { if (D?.t === t) tamat(); }, 1200); return; } senang(); const f = el('div', { className: 'cap' }), g = el('figure', { className: 'dapat' }); g.style.gridColumn = '1/-1'; g.innerHTML = gambarCap(D.t); g.firstChild.style.cssText = 'width:140px;height:140px'; f.append(g); const n = Object.keys(simpan.cap).length;
  lembar([f, judul('Suntuk 0%. Plong!'), kata(n < TEMPAT.length ? `Cap ${D.t.pendek} masuk paspormu. Tinggal ${TEMPAT.length - n} tempat lagi.` : 'Semua cap terkumpul. Kamu resmi ahli kabur sebentar.'), el('div', { className: 'kaki' }, tombol('Kabur ke tempat lain', () => { tutupLembar = null; tutup(); pulang(true); }), tombol('Masih mau di sini', tutup, 'tipis'), tombol('Lihat paspor', paspor, 'tipis'))], { tengah: true });
}
function tanyaPulang() { lembar([judul('Mau pindah tempat?'), kata('Suntuk yang sudah turun di sini akan diulang kalau kamu kembali. Cap dan foto tetap tersimpan.', ''), el('div', { className: 'kaki' }, tombol('Ganti tujuan', () => { tutup(); pulang(true); }), tombol('Lihat paspor', paspor, 'tipis'), tombol('Tetap di sini', tutup, 'tipis'))], { tengah: true }); }
async function pulang(keTujuan) { clearTimeout(jdNotif); $('notif').className = ''; tirai(true); await muatDunia(JAKARTA); suaraTempat(null); pindah('awal'); langkahAwal(keTujuan ? 2 : 1); tirai(false); }
const tirai = a => { $('gelap').className = a ? 'ada' : ''; };
$('bukaPaspor').append(ikon('paspor')); $('bukaPaspor').onclick = () => { klik(); paspor(); };

/* ---------- notifikasi kantor ---------- */
let jdNotif = 0; const PESAN = [['Grup Kantor', 'Guys, ada waktu 5 menit?'], ['Pak Bos', 'Revisi dikit ya, dikit aja kok.'], ['Grup Kantor', 'Yang belum isi absen siapa nih?'], ['Klien', 'Bisa minta versi yang lebih "wah"?'], ['Pak Bos', 'Kamu masih online?']];
function siapkanNotif() { clearTimeout(jdNotif); jdNotif = setTimeout(() => { if (layar !== 'jalan' || $('tirai').classList.contains('buka')) return siapkanNotif(); const [a, b] = PESAN[Math.floor(Math.random() * PESAN.length)], n = $('notif'); n.replaceChildren(el('b', { textContent: a }), el('p', { textContent: b }), tombol('Bisukan', () => { n.className = ''; petunjuk('Dibisukan sampai hari kerja berikutnya.'); }, '')); n.className = 'ada'; petik(880, .05, .15); petik(700, .05, .2, .12); jdNotif = setTimeout(() => n.className = '', 11000); }, 32000); }

/* ---------- layar awal ---------- */
const GAYA = { l: [['rapi', 'Rapi'], ['topi', 'Topi'], ['kacamata', 'Kacamata']], p: [['panjang', 'Terurai'], ['kuncir', 'Kuncir'], ['hijab', 'Hijab']] }, BAJU = [['#2f5d8c', 'Biru'], ['#a8392f', 'Merah'], ['#c9962e', 'Kuning'], ['#3f6b4c', 'Hijau'], ['#b5647c', 'Merah muda']];
function gambarPilihan(libur) {
  const o = simpan.orang; if (!GAYA[o.g].some(([k]) => k === o.gaya)) o.gaya = GAYA[o.g][0][0]; if (!BAJU.some(([k]) => k === o.baju)) o.baju = BAJU[0][0];
  const p = (b, a) => { b.setAttribute('aria-pressed', a); return b; }, ubah = (k, v, l) => { o[k] = v; catat(); hidupkanBunyi(); klik(); gambarPilihan(l); pemain.b.pose = 'lambai'; clearTimeout(ubah.t); ubah.t = setTimeout(() => { if (layar === 'awal') pemain.b.pose = ''; }, 1600); };
  $('gender').replaceChildren(...[['l', 'Laki-laki'], ['p', 'Perempuan']].map(([k, n]) => { const b = p(el('button', { type: 'button', id: 'g-' + k }, ikon(k), n), o.g === k); b.onclick = () => { ubah('g', k, false); $('g-' + k).focus(); }; return b; }));
  $('gayaOrang').replaceChildren(...GAYA[o.g].map(([k, n]) => { const b = p(el('button', { type: 'button', id: 's-' + k, textContent: n }), o.gaya === k); b.onclick = () => { ubah('gaya', k, k === 'topi'); $('s-' + k).focus(); }; return b; }));
  $('bajuOrang').replaceChildren(...BAJU.map(([k, n]) => { const b = p(el('button', { type: 'button', id: 'b-' + k.slice(1), title: n }), o.baju === k); b.setAttribute('aria-label', n); b.style.background = k; b.onclick = () => { ubah('baju', k, true); $('b-' + k.slice(1)).focus(); }; return b; }));
  if (D) { const n = ++muatKe; siapkanOrang(modelOrang(o)).then(async () => { if (n !== muatKe || D?.t.id !== 'jakarta') return; const l = pemain.b; gantiOrang(libur ? orangLibur(false) : orangKantor()); if (teksturJalan) { const b = pemain.b; b.r.visible = false; adegan.add(l.r); await teksturSiap(); l.r.removeFromParent(); b.r.visible = true; } }); }
}
function langkahAwal(n) { $('pilih').hidden = n !== 1; $('tujuan').hidden = n !== 2; $('kabar').textContent = ''; $('ketikTujuan').value = ''; gambarSaran(); if (n === 2 && !document.body.classList.contains('sentuh')) $('ketikTujuan').focus(); }
$('keTujuan').onclick = () => { hidupkanBunyi(); klik(); langkahAwal(2); }; $('kembali').onclick = () => { klik(); langkahAwal(1); };
const bersih = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\b(ke|di|mau|pengen|ingin|aku|saya|pergi|jalan jalan|liburan|yang|dong|aja|kota|wisata)\b/g, ' ').replace(/\s+/g, ' ').trim();
function beda(a, b) { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q; } return p[b.length]; }
// Cocokkan ketikan: nama tepat, salah ketik sedikit, suasana, atau tempat yang mirip.
function cocokkan(teks) {
  const s = bersih(teks); if (!s) return null; const pas = (d, f) => { let m = null, n = 9; for (const k of d) { const v = f(k); if (v < n) { n = v; m = k; } } return [m, n]; };
  const nilai = a => a === s ? 0 : (' ' + s + ' ').includes(' ' + a + ' ') ? .5 : s.length > 3 && a.startsWith(s) ? .8 : a.length > 4 && beda(a, s) <= (a.length > 7 ? 2 : 1) ? 1 + beda(a, s) : 9;
  const min = a => Math.min(...a.split(',').map(nilai)); const [t, n] = pas(TEMPAT, t => min(t.alias + ',' + bersih(t.nama))), [m, k] = pas(Object.keys(MIRIP), i => min(MIRIP[i])), [u, w] = pas(Object.keys(SUASANA), i => min(SUASANA[i])); const cari = i => TEMPAT.find(t => t.id === i);
  if (n < 9 && n <= k) return { t: cari(t.id), jenis: 'tepat' }; if (k < 9) return { t: cari(m), jenis: 'mirip' }; if (w < 9) return { t: cari(u), jenis: 'suasana' }; if (/^(jakarta|monas|kantor|rumah|scbd|sudirman|kuningan|thamrin)$/.test(s)) return { jenis: 'jakarta' }; return { jenis: 'asing' };
}
function gambarSaran(daftar) {
  const s = bersih($('ketikTujuan').value); let q = daftar || (s ? TEMPAT.filter(t => (t.alias + ',' + bersih(t.nama)).split(',').some(a => a.startsWith(s) || a.includes(' ' + s))) : TEMPAT); if (!q.length) q = TEMPAT;
  $('saran').replaceChildren(...q.map(t => { const b = el('button', { type: 'button', textContent: t.pendek, title: t.pas }); b.onclick = () => { hidupkanBunyi(); berangkat(t); }; return b; }));
}
$('ketikTujuan').addEventListener('input', () => { $('kabar').textContent = ''; gambarSaran(); });
$('tujuan').addEventListener('submit', e => {
  e.preventDefault(); hidupkanBunyi(); const h = cocokkan($('ketikTujuan').value), k = $('kabar'), tulis = $('ketikTujuan').value.trim(); if (!h) { k.textContent = 'Ketik dulu tujuannya, atau pilih salah satu di bawah.'; gambarSaran(TEMPAT); return; } if (h.jenis === 'tepat') return berangkat(h.t);
  if (h.jenis === 'jakarta') { k.textContent = 'Kamu sudah di Jakarta. Justru itu masalahnya. Pilih yang lebih jauh, yuk.'; gambarSaran(TEMPAT); } else if (h.jenis === 'asing') { k.textContent = `"${tulis}" belum ada di peta kami. Coba salah satu tempat ini.`; gambarSaran(TEMPAT); } else { k.textContent = h.jenis === 'mirip' ? `"${tulis}" belum ada di peta kami. Yang suasananya mirip: ${h.t.nama}, ${h.t.ciri}.` : `Buat suasana itu, kami sarankan ${h.t.nama}: ${h.t.ciri}.`; gambarSaran([h.t]); }
});
$('kejutan').onclick = () => { hidupkanBunyi(); const b = TEMPAT.filter(t => !simpan.cap[t.id]), a = b.length ? b : TEMPAT; berangkat(a[Math.floor(Math.random() * a.length)]); };

/* ---------- peta perjalanan ---------- */
const KEND = { pesawat: '<path d="M0-17c2 0 3 3 3 6v6l14 9v4L3 4v8l4 4v3l-7-2-7 2v-3l4-4V4l-14 4V4L-3-5v-6c0-3 1-6 3-6z"/>', mobil: '<path d="M-7-14h14l3 7v18a3 3 0 0 1-3 3H-7a3 3 0 0 1-3-3V-7z"/><path d="M-6-5h12v5H-6zM-6 6h12v4H-6z" fill="#1b2a2e"/>', kapal: '<path d="M0-18c7 7 8 14 7 30H-7c-1-16 0-23 7-30z"/><path d="M-4-4h8v11h-8z" fill="#1b2a2e"/>', kereta: '<path d="M0-18c5 0 7 4 7 9v25H-7V-9c0-5 2-9 7-9z"/><path d="M-4-10h8v4h-8zM-4-1h8v4h-8zM-4 7h8v4h-8z" fill="#1b2a2e"/>' };
const LEG = { pesawat: 'naik pesawat', mobil: 'lanjut naik mobil', kapal: 'lanjut naik kapal', kereta: 'lanjut naik kereta' };
const jauhKm = (a, b) => { const r = PI / 180, s = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(s)); };
let nomor = 0;
function berangkat(t) {
  const ini = ++nomor; klik(); document.activeElement?.blur?.(); pindah('peta'); $('keKota').textContent = t.pendek; const km = Math.round(jauhKm(JAKARTA, t) / 10) * 10; $('infoRute').textContent = `Sekitar ${km.toLocaleString('id-ID')} km garis lurus, ` + (t.moda.length > 1 ? t.moda.map(m => LEG[m]).join(', ') : 'cukup naik mobil') + '.'; $('kataJalan').textContent = 'Mengemas koper…'; $('lewati').hidden = true;
  const s = $('petaSvg'), W = s.clientWidth, H = s.clientHeight, jauh = km > 4500, a = [JAKARTA.lon, -JAKARTA.lat], b = [t.lon, -t.lat], ruang = Math.min(230, H * .36), LH = H - ruang; // Peta memakai proyeksi lurus sederhana
  const lebar = Math.max(Math.abs(b[0] - a[0]) * 1.55, jauh ? 40 : 4), tinggi = Math.max(Math.abs(b[1] - a[1]) * 1.7, jauh ? 24 : 2.4), k = Math.min(W / lebar, LH / tinggi), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, P = q => [(q[0] - cx) * k + W / 2, (q[1] - cy) * k + LH / 2 + 20], A = P(a), B = P(b), jr = Math.hypot(B[0] - A[0], B[1] - A[1]), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - jr * .24];
  const garis = `M${A}Q${M} ${B}`, tf = `translate(${W / 2 - cx * k} ${LH / 2 + 20 - cy * k}) scale(${k})`, teks = (q, n) => `<text x="${klem(q[0], 62, W - 62)}" y="${q[1] + 32}" text-anchor="middle">${n}</text>`;
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.innerHTML = `<g transform="${tf}"><path d="${jauh ? PETA.dunia : PETA.indonesia}" fill="#0f3138" transform="translate(0 ${4 / k})"/><path d="${jauh ? PETA.dunia : PETA.indonesia}" fill="#7d8a5c" stroke="#a9b283" stroke-width="${1.2 / k}" stroke-linejoin="round"/></g><path d="${garis}" fill="none" stroke="#ffffff90" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round"/><path id="jejak" d="${garis}" fill="none" stroke="#f0b04a" stroke-width="4" stroke-linecap="round"/>${[A, B].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="7" fill="#f0b04a" stroke="#fff" stroke-width="3"/>`).join('')}${teks(A, 'Jakarta')}${teks(B, t.pendek)}<g id="kend" fill="#fff" stroke="#1b2a2e" stroke-width="2.5" paint-order="stroke"></g>`;
  const j = s.querySelector('#jejak'), v = s.querySelector('#kend'), L = j.getTotalLength(); j.style.strokeDasharray = L; j.style.strokeDashoffset = L; const KATA = ['Notifikasi kantor dibisukan.', 'Lanyard masuk laci.', t.dingin ? 'Kemeja kerja diganti jaket dan syal.' : 'Kemeja kerja diganti baju liburan.', 'Sebentar lagi sampai.'];
  const taruhK = u => { const q = j.getPointAtLength(L * u), r = j.getPointAtLength(Math.min(L, L * u + 2)), m = t.moda[t.moda.length > 1 && u > .74 ? 1 : 0]; if (v.dataset.m !== m) { v.dataset.m = m; v.innerHTML = KEND[m]; } const e = u > .995 ? j.getPointAtLength(L - 3) : q, f = u > .995 ? j.getPointAtLength(L) : r; v.setAttribute('transform', `translate(${q.x} ${q.y}) rotate(${Math.atan2(f.y - e.y, f.x - e.x) * 180 / PI + 90}) scale(1.35)`); j.style.strokeDashoffset = L * (1 - u); }; taruhK(0);
  setTimeout(async () => { if (ini !== nomor) return; try { if (!await muatDunia(t)) return; } catch (e) { console.error(e); if (ini === nomor) { $('kataJalan').textContent = 'Tempatnya gagal dimuat. Periksa internetmu, lalu coba lagi.'; $('lewati').textContent = 'Coba lagi'; $('lewati').hidden = false; $('lewati').onclick = () => { $('lewati').textContent = 'Langsung sampai'; berangkat(t); }; } return; } if (ini !== nomor) return; $('lewati').textContent = 'Langsung sampai'; $('lewati').hidden = false; const mulai = performance.now(), lama = tenang ? 1500 : 5600; let sudah = false; const tiba = () => { if (sudah || ini !== nomor) return; sudah = true; mulaiJalan(); }; $('lewati').onclick = tiba;
    const maju = n => { if (sudah || ini !== nomor) return; const u = klem((n - mulai) / lama, 0, 1), e = u * u * (3 - 2 * u); taruhK(e); $('kataJalan').textContent = KATA[Math.min(3, Math.floor(u * 4))]; if (u < 1) requestAnimationFrame(maju); else setTimeout(tiba, 350); }; requestAnimationFrame(maju); }, 120);
}
function mulaiJalan(pulih) { suaraTempat(D.t); dekat = null; $('aksi').hidden = true; pindah('jalan'); gambarMeter(); gambarDaftar(); if (!pulih) { kamera.position.set(pemain.x, pemain.y + 6, pemain.z + 11); petunjuk(document.body.classList.contains('sentuh') ? 'Geser lingkaran untuk jalan, atau ketuk daftar kegiatan supaya diantar.' : 'Jalan pakai WASD atau panah, atau klik daftar kegiatan supaya diantar.', 8000); } siapkanNotif(); }
function pindah(l) { layar = l; document.body.dataset.layar = l; if (l !== 'jalan') { tekan.clear(); stik.x = stik.y = 0; } }

/* ---------- mulai ---------- */
async function mulai(s = {}) {
  gambarPilihan(false); const t = TEMPAT.find(q => q.id === s.tempat);
  if (t) { await muatDunia(t, s.waktu); const k = s.kerja; if (k) { Object.assign(kerja, k, { ambil: [...(k.ambil || [])] }); D.prangko.forEach(q => { if (kerja.ambil.includes(q.i)) { q.ada = false; q.g.visible = false; } }); } if (s.pos) { [pemain.x, pemain.z] = s.pos; pemain.y = D.y(pemain.x, pemain.z); } mulaiJalan(true); }
  else { await muatDunia(JAKARTA); pindah('awal'); langkahAwal(1); }
}
const hot = window.claude?.hot; hot?.snapshot?.(() => D && D.t.id !== 'jakarta' && layar !== 'peta' ? { tempat: D.t.id, waktu: D.waktu, kerja, pos: [pemain.x, pemain.z] } : {});
requestAnimationFrame(() => setTimeout(() => { const awal = s => mulai(s).catch(e => { console.error(e); $('muatan').textContent = 'Gagal memuat. Periksa internetmu, lalu muat ulang halaman ini.'; }); if (hot?.ready) hot.ready(awal); else awal(hot?.data ?? {}); requestAnimationFrame(bingkai); }, 30));
