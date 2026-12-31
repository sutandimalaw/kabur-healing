// Mesin dunia 3D: bahan bertekstur, langit, kabut, tanah, air, tanaman, dan orang.
const T3 = THREE, PI = Math.PI;
const klem = (v, a, b) => Math.max(a, Math.min(b, v));
const campur = (a, b, t) => a + (b - a) * t;
const halus = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let benih = 7;
const acak = () => { benih = (benih * 16807) % 2147483647; return benih / 2147483647; };
const antara = (a, b) => a + acak() * (b - a);
const kisi = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function derau(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), u = halus(0, 1, x - xi), v = halus(0, 1, z - zi);
  return campur(campur(kisi(xi, zi), kisi(xi + 1, zi), u), campur(kisi(xi, zi + 1), kisi(xi + 1, zi + 1), u), v);
}
const bukit = (x, z) => derau(x, z) * .65 + derau(x * 2.1 + 9, z * 2.1) * .25 + derau(x * 4.3, z * 4.3 + 5) * .1;
const punggung = (x, z) => { let s = 0, a = .5, f = 1, w = 1; for (let i = 0; i < 5; i++) { let n = 1 - Math.abs(derau(x * f + i * 7.3, z * f - i * 3.1) * 2 - 1); n *= n * w; w = klem(n * 1.8, 0, 1); s += n * a; f *= 2.07; a *= .5; } return s; };

/* ---------- lukisan dan mutu gambar ---------- */
const kanvas = document.getElementById('dunia');
const layarSentuh = matchMedia('(pointer:coarse)').matches;
const lukis = new T3.WebGLRenderer({ canvas: kanvas, antialias: layarSentuh, powerPreference: 'high-performance' });
// Mutu 2 = laptop kuat (efek cahaya lengkap), 1 = HP, 0 = perangkat berat bernapas.
let mutu = layarSentuh ? 1 : 2;
try { const m = +new URLSearchParams(location.search).get('mutu'); if (location.search.includes('mutu=')) mutu = m; } catch { }
lukis.shadowMap.enabled = true; lukis.shadowMap.type = T3.PCFSoftShadowMap; lukis.toneMapping = T3.CustomToneMapping; lukis.toneMappingExposure = 1;
const adegan = new T3.Scene(); adegan.fog = new T3.FogExp2('#ffffff', .004);
const kamera = new T3.PerspectiveCamera(50, 1, .12, 1500);

// Seragam bersama untuk semua bahan
const U = { jam: { value: 0 }, arahSinar: { value: new T3.Vector3(0, 1, 0) }, warnaSinar: { value: new T3.Color() }, warnaKabut: { value: new T3.Color() }, warnaSilau: { value: new T3.Color() }, kabut: { value: new T3.Vector4(.004, .02, 0, 1) }, petaTinggi: { value: null }, luasPeta: { value: 180 }, pusat: { value: new T3.Vector3() }, malam: { value: 0 }, basah: { value: 0 } };
const WARNA_AKHIR = `
vec3 agx(vec3 v){
 v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v;
 v=clamp((log2(max(v,1e-10))+12.47393)/16.5,0.,1.);
 vec3 a=v*v,b=a*a;v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
 float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.38))*1.06;l=dot(v,vec3(.2126,.7152,.0722));v=l+(v-l)*1.2;
 v=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;
 return pow(clamp(v,0.,1.),vec3(2.2));}
`;
{ // kabut dihitung sebelum pemetaan warna, dan lebih terang ke arah matahari
  const C = T3.ShaderChunk;
  C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vDunia;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\nvDunia=(inverse(viewMatrix)*mvPosition).xyz;\n#endif';
  C.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor;uniform float fogDensity;varying vec3 vDunia;uniform vec3 arahSinar,warnaSilau;uniform vec4 kabut;
  vec3 berkabut(vec3 c){vec3 d=vDunia-cameraPosition;float l=length(d);vec3 r=d/max(l,.001);
   float k=max(kabut.y,.0001),t=r.y*k*l;float f=l*fogDensity*exp(-max(cameraPosition.y-kabut.z,0.)*k)*(abs(t)>.001?(1.-exp(-clamp(t,-8.,40.)))/t:1.);
   f=1.-exp(-pow(max(f,0.),1.15));f*=smoothstep(1.,14.,l);float s=pow(max(dot(r,arahSinar),0.),5.);return mix(c,fogColor+warnaSilau*s,clamp(f,0.,1.));}
  #endif`;
  C.fog_fragment = ''; C.tonemapping_fragment = '#ifdef USE_FOG\ngl_FragColor.rgb=berkabut(gl_FragColor.rgb);\n#endif\n' + C.tonemapping_fragment;
  C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\([^}]*\}/, WARNA_AKHIR + 'vec3 CustomToneMapping(vec3 c){return agx(c*toneMappingExposure);}');
}
// Sambungkan bahan ke seragam bersama; f boleh menambah isi shader
function pabrik(m, f, kunci = '') {
  m.onBeforeCompile = s => { for (const k in U) s.uniforms[k] = U[k]; f?.(s); }; m.customProgramCacheKey = () => kunci; return m;
}
const ganti = (s, bag, a, b) => { s[bag] = s[bag].replace(a, b); };

/* ---------- tekstur ---------- */
const pemuatTekstur = new T3.TextureLoader();
let teksturJalan = 0, tungguT = []; const selesaiT = () => { if (!--teksturJalan) { tungguT.forEach(f => f()); tungguT = []; } };
const teksturSiap = () => teksturJalan ? new Promise(f => tungguT.push(f)) : Promise.resolve();
const tekstur = (f, srgb = true, balik = false) => { teksturJalan++; const t = pemuatTekstur.load(f, selesaiT, undefined, selesaiT); t.flipY = balik; if (srgb) t.colorSpace = T3.SRGBColorSpace; t.wrapS = t.wrapT = T3.RepeatWrapping; t.anisotropy = mutu > 1 ? 8 : 4; return t; };
async function gambarKeData(url, l, t) {
  const r = await fetch(url); if (!r.ok) throw Error('Gagal memuat ' + url); const g = await createImageBitmap(await r.blob()), c = document.createElement('canvas'); c.width = l; c.height = t;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(g, 0, 0, l, t); g.close?.(); return new Uint8Array(x.getImageData(0, 0, l, t).data.buffer);
}
function larik(data, s, n, srgb) { const t = new T3.DataArrayTexture(data, s, s, n); t.format = T3.RGBAFormat; if (srgb) t.colorSpace = T3.SRGBColorSpace; t.wrapS = t.wrapT = T3.RepeatWrapping; t.minFilter = T3.LinearMipmapLinearFilter; t.magFilter = T3.LinearFilter; t.generateMipmaps = true; t.anisotropy = mutu > 1 ? 8 : 4; t.needsUpdate = true; return t; }
// Bahan benda: urutan sama dengan aset/t/benda_d.webp. [ulangan per meter, kasar, logam]
const BAHAN = { polos: [.7, .82, 0], kayu: [.62, .72, 0], papan: [.5, .85, 0], karang: [.32, .95, 0], candi: [.42, .95, 0], bata: [.5, .95, 0], genteng: [.5, .85, 0], sirap: [.45, .8, 0], ijuk: [.6, 1, 0], pasirbatu: [.3, .95, 0], paving: [.55, .85, 0], aspal: [.3, .95, 0], tebing: [.12, .95, 0], kulit: [.5, .95, 0], lumut: [.35, .95, 0], logam: [.5, .55, .55], cat: [.7, .35, 0], kaca: [.7, .06, .1], jauh: [.016, 1, 0], batuBesar: [.09, .95, 0], karst: [.16, .95, 0], sorot: [.8, .6, 0] };
const NOBAHAN = Object.fromEntries(Object.keys(BAHAN).map((k, i) => [k, i]));
const LAPIS = [...Array(16).keys(), 0, 0, 14, 3, 12, 0], SIFAT = Object.values(BAHAN).map((b, i) => `vec4(${b[0].toFixed(3)},${b[1].toFixed(3)},${b[2].toFixed(3)},${LAPIS[i].toFixed(1)})`).join(',');
const UB = { bD: { value: null }, bN: { value: null } }, UT = {};
const matWarna = pabrik(new T3.MeshStandardMaterial({ vertexColors: true, side: T3.DoubleSide, roughness: 1, metalness: 0 }), s => {
  Object.assign(s.uniforms, UB); const V = 'attribute float bhn;varying float vB;varying vec3 vP,vNl;varying mat3 vM;\n';
  s.vertexShader = V + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
   vB=bhn;vP=position;vNl=normal;mat3 mI=mat3(1.);
   #ifdef USE_INSTANCING
   mI=mat3(instanceMatrix);vP+=fract(instanceMatrix[3].xyz*.137)*7.;
   #endif
   vM=normalMatrix*mI;`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
  precision highp sampler2DArray;uniform sampler2DArray bD,bN;varying float vB;varying vec3 vP,vNl;varying mat3 vM;uniform float basah,malam;
  const vec4 SF[22]=vec4[22](${SIFAT});`)
    .replace('#include <color_fragment>', `
   vec4 sf=SF[int(vB+.5)];vec3 nL=normalize(vNl);vec3 bw=pow(abs(nL),vec3(5.));bw/=bw.x+bw.y+bw.z;vec3 q=vP*sf.x;float ly=sf.w;
   bool atap=ly>5.5&&ly<8.5;vec2 uy=(atap&&abs(nL.x)>abs(nL.z))?q.zx:q.xz;vec2 ux=atap?q.zy:q.zy,uz=q.xy;
   vec3 dx=dFdx(q),dy=dFdy(q);vec3 tD=vec3(0.);vec3 tN=vec3(0.);vec3 lk=vec3(0.);
   if(bw.x>.04){vec2 a=dx.zy,b=dy.zy;tD+=bw.x*textureGrad(bD,vec3(ux,ly),a,b).rgb;vec3 n=textureGrad(bN,vec3(ux,ly),a,b).rgb;tN+=bw.x*n;lk+=bw.x*vec3(0.,n.y*2.-1.,n.x*2.-1.);}
   if(bw.y>.04){vec2 a=atap&&abs(nL.x)>abs(nL.z)?dx.zx:dx.xz,b=atap&&abs(nL.x)>abs(nL.z)?dy.zx:dy.xz;tD+=bw.y*textureGrad(bD,vec3(uy,ly),a,b).rgb;vec3 n=textureGrad(bN,vec3(uy,ly),a,b).rgb;tN+=bw.y*n;vec2 g=n.xy*2.-1.;lk+=bw.y*((atap&&abs(nL.x)>abs(nL.z))?vec3(-g.y,0.,g.x):vec3(g.x,0.,-g.y));}
   if(bw.z>.04){vec2 a=dx.xy,b=dy.xy;tD+=bw.z*textureGrad(bD,vec3(uz,ly),a,b).rgb;vec3 n=textureGrad(bN,vec3(uz,ly),a,b).rgb;tN+=bw.z*n;lk+=bw.z*vec3(n.xy*2.-1.,0.);}
   float kuatT=vB>15.5&&vB<17.5?0.:1.;diffuseColor.rgb*=vColor*mix(vec3(1.),tD/.32,kuatT);`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kuatT<.5?sf.y:clamp(sf.y*(.55+.6*tN.z),.05,1.);if(basah>0.&&nL.y>.7)roughnessFactor=mix(roughnessFactor,.12+.5*tN.z*tN.z,basah);')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=sf.z;if(vB>20.5)totalEmissiveRadiance+=vColor*vec3(1.,.72,.34)*malam*2.1*(.42-.3*nL.y+.35*abs(nL.x))*(.6+.6*tN.z);')
    .replace('#include <normal_fragment_begin>', 'float faceDirection=gl_FrontFacing?1.:-1.;vec3 normal=normalize(vNormal)*faceDirection;normal=normalize(normal+vM*lk*(.9*kuatT)*faceDirection);vec3 nonPerturbedNormal=normal;')
    .replace('#include <normal_fragment_maps>', '');
}, 'benda');
const matNyala = pabrik(new T3.MeshBasicMaterial({ vertexColors: true }), null, 'nyala');
// Daun, bunga, rumput: satu atlas 4x2, bergoyang kena angin
const GOYANG = `float ga=sin(jam*1.3+gp.x*.35+gp.z*.27)*.5+sin(jam*2.9+gp.x*1.7+gp.z*1.1)*.2;`;
const atlasDaun = tekstur('aset/t/daun.webp'); atlasDaun.wrapS = atlasDaun.wrapT = T3.ClampToEdgeWrapping;
const goyangDaun = s => { s.vertexShader = 'uniform float jam;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;vec3 gp=(modelMatrix*vec4(position,1.)).xyz;
  #ifdef USE_INSTANCING
  gp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
  #endif
  ${GOYANG}transformed.xz+=vec2(ga,ga*.6)*.035*min(position.y,4.);transformed.y+=sin(jam*3.7+gp.x*3.+gp.y*2.)*.012*min(position.y,2.);`); };
const matDaun = pabrik(new T3.MeshStandardMaterial({ map: atlasDaun, vertexColors: true, alphaTest: .42, side: T3.DoubleSide, roughness: .78 }), s => {
  goyangDaun(s);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 warnaSinar;')
    .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
    .replace('#include <aomap_fragment>', `{vec3 Ls=normalize((viewMatrix*vec4(arahSinar,0.)).xyz);vec3 Vv=normalize(vViewPosition);float tb=pow(max(dot(-Vv,Ls),0.),3.)*.55+max(-dot(normal,Ls),0.)*.16;reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.15,1.1,.6)*warnaSinar*tb*.32;}`);
}, 'daun');
const matDaunBayang = new T3.MeshDepthMaterial({ depthPacking: T3.RGBADepthPacking, map: atlasDaun, alphaTest: .5, side: T3.DoubleSide }); pabrik(matDaunBayang, goyangDaun, 'daunbayang');

let bahanSiap = null;
const siapkanBahan = () => bahanSiap ||= (async () => {
  const s = mutu > 0 ? 512 : 256, [d, n] = await Promise.all([gambarKeData('aset/t/benda_d.webp', s, s * 16), gambarKeData('aset/t/benda_n.webp', s, s * 16)]);
  UB.bD.value = larik(d, s, 16, true); UB.bN.value = larik(n, s, 16, false);
})();

/* ---------- bentuk dasar: y selalu alas benda; "*" di depan warna = menyala, "bahan:#warna" = pakai tekstur itu ---------- */
const geo = { bola: new T3.IcosahedronGeometry(1, 3), batu: (() => { const g = new T3.IcosahedronGeometry(1, 3), p = g.attributes.position, v = new T3.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = .78 + .34 * derau(v.x * 1.9 + 5, v.z * 1.9 + v.y * 1.3 + 3) + .12 * derau(v.x * 5 + 2, v.z * 5 - v.y * 4); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return haluskanNormal(g); })() };
geo.bola = haluskanNormal(geo.bola); geo.kecil = haluskanNormal(new T3.IcosahedronGeometry(1, 1));
function haluskanNormal(g) { // satukan titik kembar lalu hitung normal halus
  const p = g.attributes.position, peta = new Map(), pos = [], idx = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(x => Math.round(x * 1e4)).join(); let j = peta.get(k); if (j === undefined) { j = pos.length / 3; peta.set(k, j); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } idx.push(j); }
  const h = new T3.BufferGeometry(); h.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); h.setIndex(idx); h.computeVertexNormals(); return h;
}
const simpanMat = {}, KAYU = new Set('#a8693c #b98052 #8a5a36 #7a5638 #6b4128 #6b4a31 #a87a48 #b98a56 #b08050 #c4955f #7a5a3a #6b3d22 #8a4a26 #7a3b26 #8c3a26 #7a5236 #6d5a4c #8a6a4c #7a4a2c #5a4038'.split(' '));
let bahanTempat = {}; // tambahan per tempat: warna -> bahan
function mat(w) {
  const k = w + (bahanTempat[w] || ''); if (simpanMat[k]) return simpanMat[k]; let b = 'polos', h = w, nyala = false;
  if (w[0] === '*') { nyala = true; h = w.slice(1); } else if (w.includes(':')) [b, h] = w.split(':'); else b = bahanTempat[w] || (KAYU.has(w) ? 'kayu' : 'polos');
  const c = new T3.Color(h); if (!nyala) { const l = c.r * .3 + c.g * .59 + c.b * .11; c.lerp(new T3.Color(l, l, l), .3).multiplyScalar(.86); } return simpanMat[k] = { warna: c, nyala, bhn: NOBAHAN[b] ?? 0 };
}
function taruh(p, g, w, x, y, z, rx = 0, ry = 0, rz = 0) { if (!g.attributes.normal) g.computeVertexNormals(); const m = new T3.Mesh(g); m.w = mat(w); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); p.add(m); return m; }
const simpanKotak = new Map();
function geoKotak(l, t, d) { // kotak dengan tepi sedikit tumpul: 24 titik, cahaya di tepinya halus
  const k = [l, t, d].map(v => Math.round(v * 100)).join(); let g = simpanKotak.get(k); if (g) return g; const H = [l / 2, t / 2, d / 2], b = Math.min(.045, Math.min(l, t, d) * .16), pos = [], nor = [], idx = [], id = {};
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) for (const u of [-1, 1]) for (const v of [-1, 1]) { const q = [0, 0, 0], n = [0, 0, 0], A = (a + 1) % 3, B = (a + 2) % 3; q[a] = s * H[a]; q[A] = u * (H[A] - b); q[B] = v * (H[B] - b); n[a] = s; const c = [0, 0, 0]; c[a] = s; c[A] = u; c[B] = v; id[a + ',' + c] = pos.length / 3; pos.push(...q); nor.push(...n); }
  const tri = (a, b, c) => { const P = i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], [x, y, z] = [P(a), P(b), P(c)], e = y.map((v, i) => v - x[i]), f = z.map((v, i) => v - x[i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], m = x.map((v, i) => v + y[i] + z[i]); idx.push(...(n[0] * m[0] + n[1] * m[1] + n[2] * m[2] >= 0 ? [a, b, c] : [a, c, b])); };
  const S = [-1, 1]; for (let a = 0; a < 3; a++) { const A = (a + 1) % 3, B = (a + 2) % 3, K = (s, u, v) => { const c = [0, 0, 0]; c[a] = s; c[A] = u; c[B] = v; return c; }; for (const s of S) { const q = [K(s, -1, -1), K(s, 1, -1), K(s, 1, 1), K(s, -1, 1)].map(c => id[a + ',' + c]); tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } for (const s of S) for (const u of S) { const w = [K(s, u, -1), K(s, u, 1)], q = [id[a + ',' + w[0]], id[a + ',' + w[1]], id[A + ',' + w[1]], id[A + ',' + w[0]]]; tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); } }
  for (const x of S) for (const y of S) for (const z of S) tri(id['0,' + [x, y, z]], id['1,' + [x, y, z]], id['2,' + [x, y, z]]);
  g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.awet = true; simpanKotak.set(k, g); return g;
}
const kotakPolos = new T3.BoxGeometry(1, 1, 1);
const kotak = (p, w, x, y, z, l, t, d, ry = 0, rx = 0, rz = 0) => { l = Math.abs(l); d = Math.abs(d); const kecil = Math.min(l, t, d) < .07 || w[0] === '*', m = taruh(p, kecil ? kotakPolos : geoKotak(l, t, d), w, x, y + t / 2, z, rx, ry, rz); if (kecil) m.scale.set(l, t, d); return m; };
const datar = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
const tabung = (p, w, x, y, z, ra, rb, t, s = 8, ry = 0) => taruh(p, s > 6 ? new T3.CylinderGeometry(ra, rb, t, Math.max(s, 18)) : s > 4 ? new T3.CylinderGeometry(ra, rb, t, 10) : datar(new T3.CylinderGeometry(ra, rb, t, s)), w, x, y + t / 2, z, 0, ry, 0);
const kerucut = (p, w, x, y, z, r, t, s = 8, ry = 0) => tabung(p, w, x, y, z, .001, r, t, s, ry);
const bola = (p, w, x, y, z, a, b = a, c = a) => { const m = taruh(p, Math.max(a, b, c) < .16 ? geo.kecil : geo.bola, w, x, y, z); m.scale.set(a, b, c); return m; };
const batu = (p, w, x, y, z, a, b = a, c = a, ry = 0) => { const m = taruh(p, geo.batu, w.includes(':') ? w : 'karang:' + w, x, y, z, 0, ry, 0); m.scale.set(a, b, c); return m; };
const putar = (p, w, x, y, z, titik, s = 12) => taruh(p, new T3.LatheGeometry(titik.map(t => new T3.Vector2(t[0], t[1])), Math.max(s, 24)), w, x, y, z);
function batang(p, w, a, b, r, s = 5) {
  const va = new T3.Vector3(...a), vb = new T3.Vector3(...b), d = vb.clone().sub(va), m = taruh(p, new T3.CylinderGeometry(r, r, d.length(), r > .1 ? 10 : 6), w, 0, 0, 0);
  m.position.copy(va).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), d.normalize()); return m;
}
function pipa(p, w, titik, jari, s = 10) { // batang melengkung, jari-jari boleh mengecil
  const k = new T3.CatmullRomCurve3(titik.map(t => new T3.Vector3(...t))), n = Math.max(4, titik.length * 3), g = new T3.TubeGeometry(k, n, 1, s), P = g.attributes.position, N = g.attributes.normal, f = typeof jari === 'function' ? jari : () => jari;
  for (let i = 0; i < P.count; i++) { const r = f(Math.floor(i / (s + 1)) / n) - 1; P.setXYZ(i, P.getX(i) + N.getX(i) * r, P.getY(i) + N.getY(i) * r, P.getZ(i) + N.getZ(i) * r); } return taruh(p, g, w, 0, 0, 0);
}
const grup = (p, x = 0, y = 0, z = 0, ry = 0, s = 1) => { const g = new T3.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); p?.add(g); return g; };
function kain(g, w, titik) { const G = new T3.BufferGeometry(), v = []; for (let i = 1; i < titik.length - 1; i++) v.push(...titik[0], ...titik[i], ...titik[i + 1]); G.setAttribute('position', new T3.Float32BufferAttribute(v, 3)); taruh(g, G, w, 0, 0, 0); }
function bidang(g, w, f, n = 12, m = 8) { // permukaan lengkung: f(u,v) -> [x,y,z]
  const v = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) v.push(...f(i / n, j / m)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.Float32BufferAttribute(v, 3)); G.setIndex(I); G.computeVertexNormals(); return taruh(g, G, w, 0, 0, 0);
}
// Daun: tiap kartu = pusat, ukuran, arah atas, arah samping, nomor gambar atlas, normal cahaya, warna
function kartu(g, daftar) {
  const pos = [], nor = [], uv = [], war = [], idx = [];
  for (const { p, u, s, n, i: c, w = [1, 1, 1], b = 1 } of daftar) { const o = pos.length / 3, cu = c % 4 / 4, cv = 1 - (Math.floor(c / 4) + 1) / 2; for (const [a, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(p[0] + s[0] * a + u[0] * t, p[1] + s[1] * a + u[1] * t, p[2] + s[2] * a + u[2] * t); nor.push(...n); uv.push(cu + (.004 + .492 * (a + 1) / 2) / 2, 1 - (cv + (.008 + .984 * (t + 1) / 2) / 2)); const k = t < 0 ? b : 1; war.push(w[0] * k, w[1] * k, w[2] * k); } idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T3.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); G.setAttribute('color', new T3.Float32BufferAttribute(war, 3)); G.setIndex(idx); const m = new T3.Mesh(G); m.daun = true; g.add(m); return m;
}
const sat = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function gumpal(pusat, jari, n, uk, c, w, alas = -.35) { // kartu daun tersebar di permukaan elips, normalnya keluar supaya terlihat tebal
  const o = []; for (let i = 0; i < n; i++) { const y = campur(alas, 1, (i + .5) / n), a = i * 2.39996 + antara(-.3, .3), r = Math.sqrt(1 - y * y), d = [Math.cos(a) * r, y, Math.sin(a) * r], k = antara(.72, 1), p = d.map((v, j) => pusat[j] + v * jari[j] * k); const nn = sat([d[0], d[1] * .9 + .35, d[2]]); let u = sat([antara(-1, 1), antara(-.4, 1), antara(-1, 1)]); const m = sat([d[0] + antara(-.7, .7), d[1] + antara(-.5, .7), d[2] + antara(-.7, .7)]); const s = sat(silang(m, u)); u = sat(silang(s, m)); const z = uk * antara(.75, 1.2), g = antara(.86, 1.1) * (.68 + .32 * (d[1] * .5 + .5) * 1.1); o.push({ p, u: u.map(v => v * z), s: s.map(v => v * z), n: nn, i: c, w: w.map(v => v * g) }); } return o;
}

// Gabungkan isi satu grup menjadi 1-3 mesh (padat, menyala, daun) supaya ringan.
function lebur(g) {
  g.updateMatrixWorld(true); const balik = g.matrixWorld.clone().invert(), isi = [[], [], []]; g.traverse(m => m.isMesh && isi[m.daun ? 2 : m.w?.nyala ? 1 : 0].push(m)); const hasil = [], v = new T3.Vector3(), M = new T3.Matrix4(), N = new T3.Matrix3();
  isi.forEach((ms, k) => {
    if (!ms.length) return; let n = 0, t = 0; for (const m of ms) { const q = m.geometry; n += q.attributes.position.count; t += q.index ? q.index.count : q.attributes.position.count; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), war = new Float32Array(n * 3), ex = k === 2 ? new Float32Array(n * 2) : k ? null : new Float32Array(n), idx = n > 65535 ? new Uint32Array(t) : new Uint16Array(t); let o = 0, ti = 0;
    for (const m of ms) {
      const q = m.geometry, P = q.attributes.position, Q = q.attributes.normal, j = P.count; M.multiplyMatrices(balik, m.matrixWorld); N.getNormalMatrix(M); const mundur = M.determinant() < 0;
      for (let i = 0; i < j; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M).toArray(pos, (o + i) * 3); if (Q) v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize().toArray(nor, (o + i) * 3); if (k === 2) { war.set([q.attributes.color.getX(i), q.attributes.color.getY(i), q.attributes.color.getZ(i)], (o + i) * 3); ex[(o + i) * 2] = q.attributes.uv.getX(i); ex[(o + i) * 2 + 1] = q.attributes.uv.getY(i); } else { const c = m.w.warna; war[(o + i) * 3] = c.r; war[(o + i) * 3 + 1] = c.g; war[(o + i) * 3 + 2] = c.b; if (!k) ex[o + i] = m.w.bhn; } }
      const c = q.index ? q.index.count : j; for (let i = 0; i < c; i++) { const e = mundur ? (i % 3 === 1 ? i + 1 : i % 3 === 2 ? i - 1 : i) : i; idx[ti + i] = o + (q.index ? q.index.getX(e) : e); } ti += c; o += j;
    }
    const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.BufferAttribute(pos, 3)); G.setAttribute('normal', new T3.BufferAttribute(nor, 3)); G.setAttribute('color', new T3.BufferAttribute(war, 3)); if (k === 2) G.setAttribute('uv', new T3.BufferAttribute(ex, 2)); else if (!k) G.setAttribute('bhn', new T3.BufferAttribute(ex, 1)); G.setIndex(new T3.BufferAttribute(idx, 1)); hasil.push([G, [matWarna, matNyala, matDaun][k]]);
  }); return hasil;
}
const pasangSifat = (q, m, bayang = true) => { q.castShadow = bayang && m !== matNyala; q.receiveShadow = m !== matNyala; if (m === matDaun) q.customDepthMaterial = matDaunBayang; return q; };
function padatkan(g) { const h = lebur(g); g.clear(); h.forEach(([G, m]) => g.add(pasangSifat(new T3.Mesh(G, m), m))); return g; }
// Tanam banyak salinan: tempat = [x, y, z, putar, skala]. Dibagi per petak supaya yang di luar pandangan tidak digambar.
function tanam(induk, bikin, tempat, bayang = true, petak = 46) {
  if (!tempat.length) return; const g = new T3.Group(); bikin(g); const d = new T3.Object3D(), h = lebur(g), P = new Map(); for (const t of tempat) { const k = Math.floor(t[0] / petak) + ',' + Math.floor(t[2] / petak); (P.get(k) || P.set(k, []).get(k)).push(t); }
  for (const t of P.values()) h.forEach(([G, m]) => { const q = new T3.InstancedMesh(G, m, t.length); t.forEach(([x, y, z, r = 0, s = 1], i) => { d.position.set(x, y, z); d.rotation.y = r; d.scale.setScalar(s); d.updateMatrix(); q.setMatrixAt(i, d.matrix); }); q.computeBoundingSphere(); pasangSifat(q, m, bayang); induk.add(q); });
}

/* ---------- langit, cahaya, kabut ---------- */
const WAKTU = {
  pagi: { nama: 'Pagi', atas: '#2f6fb0', tengah: '#8fb7d6', bawah: '#ffdcb4', sinar: '#ffd2a0', kuat: 4.6, isi: .95, tinggi: 17, awan: .5, kabut: '#d9d3c8', silau: '#ffb873', tebal: 1.1, ev: 1.75 },
  siang: { nama: 'Siang', atas: '#1f5fae', tengah: '#6fa8dc', bawah: '#cfe3ee', sinar: '#fff1dc', kuat: 5, isi: 1, tinggi: 52, awan: .45, kabut: '#b9cfdf', silau: '#fff0d0', tebal: .7, ev: 1.45 },
  sore: { nama: 'Sore', atas: '#3b5f96', tengah: '#c79a8c', bawah: '#ffb06a', sinar: '#ffbd88', kuat: 4.6, isi: 1.35, tinggi: 10, awan: .55, kabut: '#d8a98a', silau: '#ff9a4a', tebal: 1, ev: 1.7 },
  malam: { nama: 'Malam', atas: '#050b1e', tengah: '#0f1f42', bawah: '#2a3a63', sinar: '#a9c0ff', kuat: .9, isi: 1.1, tinggi: 42, awan: .4, kabut: '#16233f', silau: '#33457a', tebal: .8, ev: 1.7 },
};
const matahari = new T3.DirectionalLight('#fff', 4); matahari.castShadow = true; matahari.shadow.mapSize.set(mutu > 1 ? 2048 : 1536, mutu > 1 ? 2048 : 1536); matahari.shadow.normalBias = .05; matahari.shadow.bias = -.0004; matahari.shadow.radius = 2.2;
Object.assign(matahari.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 230 });
const lampu = new T3.PointLight('#ffb468', 0, 16, 1.7); adegan.add(matahari, matahari.target, lampu);
const layarPenuh = (() => { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new T3.Mesh(g), s = new T3.Scene(), k = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1); m.frustumCulled = false; s.add(m); return (mt, rt) => { m.material = mt; const a = lukis.getRenderTarget(); lukis.setRenderTarget(rt); lukis.render(s, k); lukis.setRenderTarget(a); }; })();
const DERAU = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}`;
const matLangit = new T3.ShaderMaterial({
  depthTest: false, depthWrite: false, toneMapped: false, fog: false, uniforms: { atas: { value: new T3.Color() }, tengah: { value: new T3.Color() }, bawah: { value: new T3.Color() }, kabutL: { value: new T3.Color() }, sinar: { value: new T3.Color() }, arah: { value: new T3.Vector3() }, awan: { value: .5 }, malam: { value: 0 }, bumi: { value: new T3.Color('#4a4a3c') } },
  vertexShader: 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform vec3 atas,tengah,bawah,kabutL,sinar,arah,bumi;uniform float awan,malam;${DERAU}
  void main(){float th=(u.x-.5)*6.2831853,ph=(u.y-.5)*3.14159265;vec3 d=vec3(cos(ph)*cos(th),sin(ph),cos(ph)*sin(th));float y=max(d.y,0.);
  vec3 c=mix(tengah,atas,pow(clamp(y*1.35,0.,1.),.6));float sd=max(dot(d,arah),0.);float hz=exp(-y*7.);c=mix(c,mix(kabutL,bawah,.35+.65*pow(sd*.5+.5,3.)),hz);
  c+=sinar*(pow(sd,8.)*.16+pow(sd,60.)*.35+pow(sd,900.)*3.)*(1.-malam*.85);
  if(d.y>.005){vec2 q=d.xz/(d.y+.16);vec3 p=vec3(q*1.15,2.7);float w=fb(p*.6+3.);float n=fb(p+vec3(w*1.6,w,0.));float k=smoothstep(1.-awan*.98,1.22-awan*.62,n+.16*(w-.5)+.1);
   vec2 g=normalize(arah.xz+1e-4)*.16;float n2=fb(p+vec3(g+w*1.6,w));float terang=clamp((n-n2)*3.2+.62,0.,1.);
   vec3 cw=mix(mix(tengah,atas,.35)*.62+sinar*.07,sinar*(1.05+pow(sd,6.)*1.6)+tengah*.22,terang);cw=mix(cw,cw*.1+tengah*.55,malam);k*=smoothstep(.0,.12,d.y);c=mix(c,cw,k*.92);
   // awan tipis tinggi
   float s=fb(vec3(q*vec2(.5,1.9),8.));c=mix(c,sinar*.75+tengah*.35,smoothstep(.52,.86,s)*.22*(1.-malam*.7)*smoothstep(.04,.3,d.y));}
  if(malam>0.){vec3 z=d*190.;float b=h3(floor(z));c+=malam*step(.9965,b)*smoothstep(.5,.0,length(fract(z)-.5))*smoothstep(.03,.3,d.y)*vec3(1.1,1.2,1.5)*fract(b*913.);c+=vec3(1.,.97,.88)*smoothstep(.99955,.9997,sd)*4.*malam;}
  if(d.y<0.)c=mix(c,bumi*(tengah*.35+sinar*.1),smoothstep(0.,-.08,d.y));gl_FragColor=vec4(c,1.);}`,
});
const rtLangit = new T3.WebGLRenderTarget(mutu > 1 ? 2048 : 1536, mutu > 1 ? 1024 : 768, { type: T3.HalfFloatType, colorSpace: T3.LinearSRGBColorSpace, depthBuffer: false, wrapS: T3.RepeatWrapping }); rtLangit.texture.mapping = T3.EquirectangularReflectionMapping;
const pmrem = new T3.PMREMGenerator(lukis); let rtEnv = null; rtLangit.texture.minFilter = T3.LinearFilter;
const langit = new T3.Mesh(new T3.SphereGeometry(1000, 24, 16), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: rtLangit.texture } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}', fragmentShader: `varying vec3 d;uniform sampler2D t;void main(){vec3 n=normalize(d);gl_FragColor=vec4(textureLod(t,vec2(atan(n.z,n.x)*.15915494+.5,asin(clamp(n.y,-1.,1.))*.31830989+.5),0.).rgb,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); langit.renderOrder = -10; langit.frustumCulled = false; adegan.add(langit);
const arahSinar = U.arahSinar.value;
function aturWaktu(w, azimut = .8, t = {}) {
  const q = { ...WAKTU[w], ...(t.langit?.[w] || {}) }, e = q.tinggi * PI / 180; arahSinar.set(Math.sin(azimut) * Math.cos(e), Math.sin(e), Math.cos(azimut) * Math.cos(e)); const mlm = w === 'malam' ? 1 : 0, u = matLangit.uniforms, C = (c, k = 1) => new T3.Color(c).multiplyScalar(k);
  u.atas.value.copy(C(q.atas)); u.tengah.value.copy(C(q.tengah)); u.bawah.value.copy(C(q.bawah, mlm ? 1 : 1.25)); u.kabutL.value.copy(C(q.kabut)); u.sinar.value.copy(C(q.sinar)); u.arah.value.copy(arahSinar); u.awan.value = q.awan; u.malam.value = mlm; if (t.bumi) u.bumi.value.set(t.bumi); layarPenuh(matLangit, rtLangit);
  rtEnv?.dispose(); rtEnv = pmrem.fromEquirectangular(rtLangit.texture); adegan.environment = rtEnv.texture; adegan.environmentIntensity = q.isi * (mlm ? 1.6 : 1.15);
  matahari.color.set(q.sinar); matahari.intensity = q.kuat; U.warnaSinar.value.set(q.sinar).multiplyScalar(q.kuat); adegan.fog.color.set(q.kabut); adegan.fog.density = .0031 * q.tebal * (t.kabut ?? 1); U.warnaSilau.value.set(q.silau).multiplyScalar(mlm ? .2 : .55); U.kabut.value.set(0, t.kabutTurun ?? .022, 0, 0);
  lampu.intensity = mlm ? 9 : 0; U.malam.value = mlm; lukis.toneMappingExposure = q.ev * (t.ev ?? 1); matNyala.color.setScalar(mlm ? 1.9 : w === 'sore' ? 1.6 : 1.1);
}

/* ---------- pascaproses: pendar cahaya dan pinggiran gelap (hanya mutu 2) ---------- */
const pasca = { rt: null, a: null, b: null };
const kabur = new T3.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, arah: { value: new T3.Vector2() }, ambang: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform vec2 arah;uniform float ambang;vec3 s(vec2 o){vec3 c=min(texture2D(t,u+o).rgb,vec3(24.));if(ambang>0.){float l=max(c.r,max(c.g,c.b));c*=max(l-ambang,0.)/max(l,1e-4);}return c;}void main(){vec3 c=s(vec2(0.))*.227;c+=(s(arah*1.385)+s(-arah*1.385))*.316;c+=(s(arah*3.231)+s(-arah*3.231))*.0703;gl_FragColor=vec4(c,1.);}' });
const akhir = new T3.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, b1: { value: null }, b2: { value: null }, ev: { value: 1 }, jam: U.jam }, vertexShader: kabur.vertexShader, fragmentShader: `varying vec2 u;uniform sampler2D t,b1,b2;uniform float ev,jam;${WARNA_AKHIR}
 void main(){vec3 c=texture2D(t,u).rgb;c+=texture2D(b1,u).rgb*.22+texture2D(b2,u).rgb*.3;vec2 q=u-.5;c*=1.-dot(q,q)*.62;c=agx(c*ev);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}` });
function gambarDunia() {
  if (mutu < 2) { lukis.setRenderTarget(null); lukis.render(adegan, kamera); return; }
  const v = lukis.getDrawingBufferSize(new T3.Vector2()), w = v.x, h = v.y; if (!pasca.rt || pasca.rt.width !== w || pasca.rt.height !== h) { for (const k in pasca) pasca[k]?.dispose?.(); const O = { type: T3.HalfFloatType, depthBuffer: false }, q = (d) => new T3.WebGLRenderTarget(Math.max(2, w >> d), Math.max(2, h >> d), O); pasca.rt = new T3.WebGLRenderTarget(w, h, { type: T3.HalfFloatType, samples: 4 }); pasca.a = q(2); pasca.a2 = q(2); pasca.b = q(4); pasca.b2 = q(4); }
  lukis.setRenderTarget(pasca.rt); lukis.render(adegan, kamera); const K = kabur.uniforms, g = (dari, ke, x, y, am = 0) => { K.t.value = dari.texture; K.arah.value.set(x, y); K.ambang.value = am; layarPenuh(kabur, ke); };
  g(pasca.rt, pasca.a, 4 / w, 0, .95); g(pasca.a, pasca.a2, 0, 4 / h); g(pasca.a2, pasca.b, 16 / w, 0); g(pasca.b, pasca.b2, 0, 16 / h); g(pasca.b2, pasca.b, 32 / w, 0); g(pasca.b, pasca.b2, 0, 32 / h);
  const A = akhir.uniforms; A.t.value = pasca.rt.texture; A.b1.value = pasca.a2.texture; A.b2.value = pasca.b2.texture; A.ev.value = lukis.toneMappingExposure; layarPenuh(akhir, null);
}

/* ---------- tanah ---------- */
// Lapisan tanah: [nama tekstur, ulangan per meter, kasar]
const TANAH = { rumput: ['leafy_grass', .32, .95], hutan: ['forrest_ground_01', .3, .95], kering: ['withered_grass', .3, .95], lumut: ['rocky_terrain_02', .16, .95], jalan: ['coast_sand_01', .34, .95], kerikil: ['gravel_floor', .6, .95], pasir: ['aerial_beach_01', .28, .9], gurun: ['sand_01', .14, .95], batu: ['rock_face_03', .16, .92], tebing: ['cliff_side', .1, .92], lereng: ['aerial_rocks_02', .09, .95], paving: ['volcanic_rock_tiles', .38, .8], aspal: ['asphalt_02', .22, .9] };
const simpanLapis = {};
async function muatLapis(nama) {
  const s = mutu > 1 ? 1024 : 512, k = nama.join() + s; if (UT.k === k) return; UT.d?.dispose(); UT.n?.dispose();
  const satu = async e => { const D = new Uint8Array(s * s * 4 * 4), A = await Promise.all(nama.map(n => gambarKeData(`aset/t/t_${TANAH[n][0]}_${e}.webp`, s, s))); A.forEach((a, i) => D.set(a, i * s * s * 4)); return larik(D, s, 4, e === 'd'); };
  [UT.d, UT.n] = await Promise.all([satu('d'), satu('n')]); UT.k = k;
}
// lapis(x,z,h,datar) -> [nomor lapisan, warna]
function bikinTanah(t) {
  const N = mutu > 0 ? 250 : 170, L = 190, q = i => { const u = i / N * 2 - 1; return Math.sign(u) * (Math.abs(u) * .3 + .7 * Math.pow(Math.abs(u), 2.1)) * L, Math.sign(u) * Math.pow(Math.abs(u), 1.55) * L; }, M = N + 1, xs = [...Array(M)].map((_, i) => q(i));
  const pos = new Float32Array(M * M * 3), nor = new Float32Array(M * M * 3), war = new Float32Array(M * M * 3), bob = new Float32Array(M * M * 4), H = new Float32Array(M * M), c = new T3.Color(), e = .28;
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) H[j * M + i] = t.h(xs[i], xs[j]);
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const k = j * M + i, x = xs[i], z = xs[j], h = H[k], a = Math.max(0, i - 1), b = Math.min(N, i + 1), d = Math.max(0, j - 1), f = Math.min(N, j + 1); const nx = -(H[j * M + b] - H[j * M + a]) / (xs[b] - xs[a]), nz = -(H[f * M + i] - H[d * M + i]) / (xs[f] - xs[d]), l = Math.hypot(nx, 1, nz);
    pos.set([x, h, z], k * 3); nor.set([nx / l, 1 / l, nz / l], k * 3); const [lp, w] = t.lapis(x, z, h, 1 / l); c.set(w); const g = c.r * .3 + c.g * .59 + c.b * .11; c.lerp(new T3.Color(g, g, g), .12); war.set([c.r, c.g, c.b], k * 3); if (Array.isArray(lp)) bob.set(lp, k * 4); else bob[k * 4 + lp] = 1;
  }
  const I = new Uint32Array(N * N * 6); let o = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * M + i, b = a + 1, d = a + M, f = d + 1; I.set((i + j) & 1 ? [a, d, b, b, d, f] : [a, d, f, a, f, b], o); o += 6; }
  const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.BufferAttribute(pos, 3)); G.setAttribute('normal', new T3.BufferAttribute(nor, 3)); G.setAttribute('color', new T3.BufferAttribute(war, 3)); G.setAttribute('bobot', new T3.BufferAttribute(bob, 4)); G.setIndex(new T3.BufferAttribute(I, 1));
  const S = t.tanah.map(n => TANAH[n]), sk = `vec4(${S.map(s => s[1].toFixed(3)).join()})`, ks = `vec4(${S.map(s => s[2].toFixed(3)).join()})`;
  const m = pabrik(new T3.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), s => {
    s.uniforms.tD = { value: UT.d }; s.uniforms.tN = { value: UT.n };
    s.vertexShader = 'attribute vec4 bobot;varying vec4 vW;varying vec3 vPw,vNw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=bobot;vPw=position;vNw=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    precision highp sampler2DArray;uniform sampler2DArray tD,tN;varying vec4 vW;varying vec3 vPw,vNw;${DERAU}
    void ambil(float l,float k,vec3 b,vec3 dx,vec3 dy,out vec3 d,out vec3 n,out float ks){d=vec3(0.);n=vec3(0.);ks=0.;vec3 p=vPw*k;dx*=k;dy*=k;
     if(b.y>.03){vec3 e=textureGrad(tD,vec3(p.xz,l),dx.xz,dy.xz).rgb;vec3 r=textureGrad(tN,vec3(p.xz,l),dx.xz,dy.xz).rgb;${mutu > 0 ? 'vec2 w=p.xz*.23+vec2(.37,.11);e=mix(e,textureGrad(tD,vec3(w.yx,l),dx.zx*.23,dy.zx*.23).rgb,.42);' : ''}d+=b.y*e;n+=b.y*vec3(r.x*2.-1.,0.,1.-r.y*2.);ks+=b.y*r.z;}
     if(b.x>.03){vec3 r=textureGrad(tN,vec3(p.zy,l),dx.zy,dy.zy).rgb;d+=b.x*textureGrad(tD,vec3(p.zy,l),dx.zy,dy.zy).rgb;n+=b.x*vec3(0.,r.y*2.-1.,r.x*2.-1.);ks+=b.x*r.z;}
     if(b.z>.03){vec3 r=textureGrad(tN,vec3(p.xy,l),dx.xy,dy.xy).rgb;d+=b.z*textureGrad(tD,vec3(p.xy,l),dx.xy,dy.xy).rgb;n+=b.z*vec3(r.xy*2.-1.,0.);ks+=b.z*r.z;}}`)
      .replace('#include <color_fragment>', `
     vec3 nW=normalize(vNw);vec3 bt=pow(abs(nW),vec3(6.));bt/=bt.x+bt.y+bt.z;vec3 dx=dFdx(vPw),dy=dFdy(vPw);float r1=n3(vPw*1.7)*.6+n3(vPw*5.3)*.4,r2=n3(vec3(vPw.xz*.045,1.)),r3=n3(vec3(vPw.xz*.21,4.));
     vec4 w=vW;w=max(w+(r1-.5)*.75*step(.001,w)*step(w,vec4(.999)),0.);w=pow(w,vec4(3.));w/=dot(w,vec4(1.))+1e-5;vec4 SK=${sk},KS=${ks};vec3 aD=vec3(0.),aN=vec3(0.);float aK=0.;
     for(int i=0;i<4;i++){if(w[i]>.02){vec3 d,n;float k;ambil(float(i),SK[i],bt,dx,dy,d,n,k);aD+=w[i]*d;aN+=w[i]*n;aK+=w[i]*k*KS[i];}}
     diffuseColor.rgb*=vColor*aD/.32*(.74+.3*r2+.24*r3);${t.air ? 'float ba=smoothstep(.42,.02,vPw.y);diffuseColor.rgb*=1.-.45*ba;' : ''}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=clamp(aK,.05,1.);${t.air ? 'roughnessFactor=mix(roughnessFactor,.28,ba);' : ''}`)
      .replace('#include <normal_fragment_begin>', `float faceDirection=1.;vec3 normal=normalize(vNormal+mat3(viewMatrix)*aN*${(t.kasar || .85).toFixed(2)});vec3 nonPerturbedNormal=normal;`);
  }, 'tanah' + sk + ks + t.kasar + !!t.air + mutu);
  const q2 = new T3.Mesh(G, m); q2.receiveShadow = true; q2.castShadow = true; return q2;
}
// Peta kecil berisi tinggi tanah dan kerapatan rumput, dipakai rumput dan air
function bikinPeta(t) {
  const S = 512, L = U.luasPeta.value = 125, d = new Uint16Array(S * S * 4), f = T3.DataUtils.toHalfFloat; const g = t.rumput?.di;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = ((i + .5) / S * 2 - 1) * L, z = ((j + .5) / S * 2 - 1) * L, h = t.h(x, z), k = (j * S + i) * 4; d[k] = f(h); d[k + 1] = f(g && x * x + z * z < 6400 ? klem(g(x, z, h), 0, 1) : 0); d[k + 3] = f(1); }
  U.petaTinggi.value?.dispose(); const p = U.petaTinggi.value = new T3.DataTexture(d, S, S, T3.RGBAFormat, T3.HalfFloatType); p.minFilter = p.magFilter = T3.LinearFilter; p.needsUpdate = true;
}
function bikinRumput(t) {
  const r = t.rumput, n = Math.round((mutu > 1 ? 26000 : mutu ? 11000 : 4000) * (r.banyak ?? 1)), L = mutu > 1 ? 46 : 34, g = new T3.InstancedBufferGeometry(), a = new Float32Array(n * 4); g.instanceCount = n;
  g.setAttribute('position', new T3.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.5, .5, 0, .5, .5, 0, -.5, 1, 0, .5, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5]); for (let i = 0; i < n; i++) a.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); g.setAttribute('ac', new T3.InstancedBufferAttribute(a, 4));
  const m = pabrik(new T3.MeshStandardMaterial({ map: atlasDaun, alphaTest: .4, side: T3.DoubleSide, roughness: .85, color: '#ffffff' }), s => {
    s.uniforms.wA = { value: new T3.Color(r.warna?.[0] || '#ffffff') }; s.uniforms.wB = { value: new T3.Color(r.warna?.[1] || '#d8d8b0') };
    s.vertexShader = `attribute vec4 ac;uniform sampler2D petaTinggi;uniform float luasPeta,jam;uniform vec3 pusat;varying vec2 vR;varying float vA,vC;\n` + s.vertexShader.replace('#include <uv_vertex>', '').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>', `
     vec2 b=ac.xy*${L.toFixed(1)};b+=${L.toFixed(1)}*floor((pusat.xz-b)/${L.toFixed(1)}+.5);vec4 pt=texture2D(petaTinggi,b/luasPeta*.5+.5);float jr=length(b-pusat.xz)/${(L / 2).toFixed(1)};
     float ada=step(ac.z*.9+.05,pt.g)*(1.-smoothstep(.72,.98,jr));float uk=${(r.tinggi || .42).toFixed(2)}*(.6+.8*ac.w)*(.6+.4*pt.g)*ada;float an=ac.w*37.;vec3 gp=vec3(b.x,0.,b.y);${GOYANG}
     vec2 ar=vec2(cos(an),sin(an));vec3 transformed=vec3(b.x+ar.x*position.x*uk*1.25,pt.r-.03+position.y*uk,b.y+ar.y*position.x*uk*1.25);transformed.xz+=vec2(1.,.6)*(ga*.16+.1)*position.y*position.y*uk;
     float bg=step(${(1 - (r.bunga || 0)).toFixed(3)},fract(ac.z*17.+ac.x*5.));vR=vec2((2.+bg+.02+.96*(position.x+.5))/4.,.997-.49*position.y);vA=position.y;vC=ac.x*.5+.5*fract(ac.y*7.);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;varying float vA,vC;uniform vec3 wA,wB,warnaSinar;').replace('#include <map_fragment>', 'vec4 smp=texture2D(map,vR);diffuseColor=vec4(smp.rgb*mix(wA,wB,vC)*(.8+.75*vA)*1.35,smp.a);')
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <aomap_fragment>', '{vec3 Ls=normalize((viewMatrix*vec4(arahSinar,0.)).xyz);float tb=pow(max(dot(-normalize(vViewPosition),Ls),0.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.1,1.1,.6)*warnaSinar*tb*.16*vA;}');
  }, 'rumput' + L + (r.tinggi || 0) + (r.bunga || 0));
  const q = new T3.Mesh(g, m); q.frustumCulled = false; q.receiveShadow = true; return q;
}

/* ---------- air ---------- */
const normalAir = tekstur('aset/t/air.webp', false);
function bikinAir(t) {
  const w = t.air, m = pabrik(new T3.MeshStandardMaterial({ color: '#ffffff', transparent: true, roughness: .07, metalness: 0, envMapIntensity: 1.1 }), s => {
    Object.assign(s.uniforms, { nA: { value: normalAir }, dalam: { value: new T3.Color(w.dalam) }, dangkal: { value: new T3.Color(w.dangkal) }, bening: { value: w.bening || .5 }, ombak: { value: w.ombak ?? 1 } });
    s.vertexShader = 'varying vec3 vPw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPw=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vPw;uniform sampler2D nA,petaTinggi;uniform float luasPeta,jam,bening,ombak;uniform vec3 dalam,dangkal,warnaSinar;`)
      .replace('#include <color_fragment>', `vec2 p=vPw.xz;float jr=length(vPw-cameraPosition);vec3 a1=texture2D(nA,p*.085+jam*vec2(.012,.007)).xyz,a2=texture2D(nA,p.yx*.19+jam*vec2(-.017,.011)).xyz,a3=texture2D(nA,p*.021+jam*vec2(.004,-.003)).xyz;
      vec2 nx=((a1.xy-.5)*1.1+(a2.xy-.5)*.8*smoothstep(90.,10.,jr)+(a3.xy-.5)*1.1)*ombak;vec2 up=p/luasPeta*.5+.5;float tn=(up.x>0.&&up.x<1.&&up.y>0.&&up.y<1.)?texture2D(petaTinggi,up+nx*.004).r:-6.;float dl=max(vPw.y-tn,0.);
      float kd=1.-exp(-dl*bening*2.2);diffuseColor.rgb=mix(dangkal,dalam,smoothstep(0.,1.,1.-exp(-dl*bening)));diffuseColor.a=clamp(kd*1.05+.08,0.,.97);
      float gel=sin(dl*7.-jam*1.25+a3.z*7.)*.5+.5;float bs=smoothstep(.75,.0,dl)*smoothstep(.35,.9,gel*.65+a2.z*.75)+smoothstep(.13,.0,dl)*.8;bs*=smoothstep(.38,.62,a1.z*.6+a2.z*.6)*ombak;bs=clamp(bs,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92),bs);diffuseColor.a=mix(diffuseColor.a,.93,bs);diffuseColor.a*=smoothstep(.0,.03,dl);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.05+.0011*min(jr,160.),.9,bs);')
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 nWa=normalize(vec3(nx.x,1.9+jr*.012,nx.y));vec3 normal=normalize(mat3(viewMatrix)*nWa);vec3 nonPerturbedNormal=normal;')
      .replace('#include <opaque_fragment>', 'float Fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),5.);diffuseColor.a=max(diffuseColor.a,Fr*.9*smoothstep(0.,.1,dl));\n#include <opaque_fragment>');
  }, 'air'); const q = new T3.Mesh(new T3.PlaneGeometry(1800, 1800, 1, 1), m); q.rotation.x = -PI / 2; q.renderOrder = 2; q.receiveShadow = true; return q;
}
// Gunung jauh dengan punggungan; kabut yang memberi kesan jarak
function gunung(p, x, z, r, t, w, o = {}) {
  const A = 84, R = 34, v = [], I = [], f = (a, k) => { const X = Math.sin(a) * k * r, Z = Math.cos(a) * k * r, e = Math.pow(1 - k, o.lengkung || 1.55), rg = punggung((x + X) * (o.kisi || .022) + 3, (z + Z) * (o.kisi || .022)); let y = t * e * (.82 + .36 * rg * (1 - e * .5)) + t * .16 * rg * (1 - k) * k * 3; if (o.kawah) y -= t * o.kawah * halus(.1, .03, k); return [X, y - 2, Z]; };
  for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) v.push(...f(j / A * PI * 2, Math.pow(i / R, .9))); for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + A + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.Float32BufferAttribute(v, 3)); G.setIndex(I); G.computeVertexNormals(); taruh(p, G, w, x, 0, z);
}

/* ---------- orang: tubuh MakeHuman (CC0), gerak jalan dan lari dari CMU mocap ---------- */
const pemuatGLB = new GLTFLoader(), simpanGLB = {}, glb = n => simpanGLB[n] ||= fetch(`aset/${n}.json`).then(r => { if (!r.ok) throw new Error('gagal memuat ' + n); return r.json(); }).then(j => pemuatGLB.parseAsync(Uint8Array.from(atob(j.glb), c => c.charCodeAt(0)).buffer, '')).then(g => g.scene);
let KLIP = null, POSISI_JARI = null; const siapkanGerak = () => KLIP ? Promise.resolve() : fetch('aset/gerak.json').then(r => r.json()).then(G => {
  KLIP = {}; POSISI_JARI = G.jari; for (const k of G.klip) { const tm = [...Array(k.n)].map((_, i) => i / (k.n - 1) * k.lama), tr = G.tulang.map(b => new T3.QuaternionKeyframeTrack(b + '.quaternion', tm, k.rot[b].map(x => x / 32767))); KLIP[k.nama] = { k, tm, tr }; }
});
const simpanTek = {}, tekO = (n, s = true) => simpanTek[n + s] ||= tekstur(`aset/o/${n}.webp`, s);
function bahanOrang(o, kunci) { const w = o.tint; delete o.tint; const m = new T3.MeshStandardMaterial({ roughness: .85, ...o }); return pabrik(m, s => { if (!w) return; s.uniforms.wr = { value: new T3.Color(w) }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 wr;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=mix(vec3(1.),wr,clamp((1.-diffuseColor.a)*2.,0.,1.));diffuseColor.a=1.;'); }, kunci || (w ? 'baju' : 'orang')); }
const KULIT_KERINGAT = '#efd6c0';
const siapkanOrang = (...n) => Promise.all([siapkanGerak(), ...new Set(n)].map(q => typeof q === 'string' ? glb(q).then(s => { simpanGLB['=' + q] = s; }) : q));
const modelOrang = o => o.tua ? (o.g === 'p' ? 'ibu' : 'bapak') : (o.g === 'p' ? 'wanita' : 'pria');
function bikinOrang(o = {}) {
  const nm = modelOrang(o), p = o.g === 'p', m = salinRangka(simpanGLB['=' + nm]), r = grup(null), hijab = o.gaya === 'hijab', bj = o.kantor ? 'kemeja' : o.dingin ? 'jaket' : o.baju2 || 'kaos'; m.scale.setScalar(o.tua ? 1.13 : p ? 1.09 : 1.08); r.add(m);
  const rb = p ? (o.tua ? 'ponytail01' : o.gaya === 'panjang' ? 'long01' : 'ponytail01') : (o.tua ? 'short01' : o.gaya === 'kacamata' ? 'short04' : 'short02'), topi = o.topi && !hijab, B = o.kantor ? '#f3f3f0' : o.baju || '#2f5d8c', J = o.jilbab || '#8d9aa8', kl = o.kulit || KULIT_KERINGAT;
  const buang = []; m.traverse(q => {
    if (!q.isMesh) return; const n = q.name; q.frustumCulled = false; q.castShadow = q.receiveShadow = true; let t = null;
    if (n === 'baju_' + bj) { const f = bj === 'kaos' ? 'kaos_' + (p ? 'p' : 'l') : bj; t = bahanOrang({ map: tekO(f), normalMap: tekO(f + '_n', false), normalScale: new T3.Vector2(.6, .6), roughness: .9, side: T3.DoubleSide, tint: B }); }
    else if (n === 'sepatu_' + (bj === 'kemeja' ? 'shoes01' : 'shoes05')) t = bahanOrang({ map: tekO(n.slice(7)), roughness: .55, color: bj === 'kemeja' ? '#7a5a48' : '#ffffff' });
    else if (n.startsWith('kulit_' + bj)) t = hijab && n.endsWith('lengan') ? bahanOrang({ color: new T3.Color(B).multiplyScalar(.62), roughness: .95 }) : bahanOrang({ map: tekO({ pria: 'kulit_l', wanita: 'kulit_p', bapak: 'kulit_bapak', ibu: 'kulit_ibu' }[nm]), color: kl, roughness: .58 });
    else if (n === 'rambut_' + rb && !hijab) t = bahanOrang({ map: tekO('r_' + rb), color: o.rambut || '#5a4e48', alphaTest: .45, side: T3.DoubleSide, roughness: .6 });
    else if (n === 'mata') t = bahanOrang({ map: tekO('mata'), roughness: .1 }); else if (n === 'alis') t = bahanOrang({ map: tekO('alis_' + (p ? 'p' : 'l')), alphaTest: .3, color: '#443a34' }); else if (n === 'bulu') t = bahanOrang({ map: tekO('bulu'), alphaTest: .3, color: '#222222', side: T3.DoubleSide });
    else if (n === 'hijab' && hijab) t = bahanOrang({ color: J, normalMap: tekO('kemeja_n', false), normalScale: new T3.Vector2(.35, .35), roughness: .93, side: T3.DoubleSide }); else if (n === 'topi' && topi) t = bahanOrang({ map: tekO('topi'), color: '#e6c896' });
    if (t) q.material = t; else buang.push(q);
  }); buang.forEach(q => q.removeFromParent());
  const tl = {}; m.traverse(q => { if (q.isBone) tl[q.name] = q; }); tl.head.scale.setScalar(1.05);
  const b = { r, m, tl, kecepatan: 0, pose: '', kini: '', campuran: new T3.AnimationMixer(m), aksi: {}, fase: Math.random() * 5, dasar: tl.pelvis.position.clone() };
  const tempel = (tulang, f, x = 0, y = 0, z = 0) => { const g = grup(null); f(g); padatkan(g); g.position.set(x, y, z); tl[tulang].add(g); return g; };
  if (o.ransel) b.ransel = tempel('spine_03', g => { const w = 'polos:' + (o.ransel === true ? '#4a5a48' : o.ransel); bola(g, w, 0, -.06, -.2, .155, .235, .1); bola(g, w, 0, -.14, -.275, .115, .11, .06); kotak(g, 'polos:#2a2f2c', 0, .14, -.21, .09, .02, .03); for (const s of [-1, 1]) pipa(g, 'polos:#33392f', [[s * .1, .1, -.16], [s * .115, .175, -.06], [s * .115, .15, .055], [s * .12, .02, .115], [s * .135, -.1, .06], [s * .12, -.2, -.12]], () => .013, 6); });
  if (o.kacamata) tempel('head', g => { for (const s of [-1, 1]) { taruh(g, new T3.TorusGeometry(.021, .0022, 6, 20), 'cat:#191715', s * .03, .0, 0); batang(g, 'cat:#191715', [s * .051, .004, 0], [s * .068, .004, -.085], .002); } batang(g, 'cat:#191715', [-.009, .003, .002], [.009, .003, .002], .002); }, 0, .068, .104);
  if (o.kantor) tempel('spine_03', g => { const z = p ? .14 : .173; for (const s of [-1, 1]) pipa(g, 'polos:#234a86', [[s * .05, .275, z - .09], [s * .052, .22, z - .02], [s * .057, .165, z + .002], [s * .064, .1, z], [s * .062, 0, z], [s * .043, -.08, z - .002], [0, -.165, z - .003]], () => .005, 5); kotak(g, 'cat:#e9edf2', 0, -.255, z - .004, .058, .085, .004); kotak(g, 'cat:#2f62a8', 0, -.19, z - .002, .058, .022, .004); });
  if (o.syal) tempel('neck_01', g => { const t = taruh(g, new T3.TorusGeometry(.068, .028, 10, 24), 'polos:' + o.syal, 0, .005, .012, PI / 2 - .22); t.scale.set(1, 1.05, 1.35); });
  setPose(b, 'diam', 0); b.campuran.update(b.fase); return b;
}
const POSE_KLIP = { lambai: 'lambai', peace: 'dua', bebas: 'bebas', lompat: 'lompat', duduk: 'duduk', makan: 'makan', ngobrol: 'ngobrol', petik: 'petik' };
function setPose(b, n, lama = .28) {
  if (b.kini === n) return; const k = KLIP[n]; let a = b.aksi[n]; if (!a) { const p = k.k.pinggul.slice(); for (let i = 0; i < p.length; i += 3) { p[i] += b.dasar.x; p[i + 1] += b.dasar.y; p[i + 2] += b.dasar.z; } a = b.aksi[n] = b.campuran.clipAction(new T3.AnimationClip(n, k.k.lama, [...k.tr, new T3.VectorKeyframeTrack('pelvis.position', k.tm, p)])); }
  const l = b.aksi[b.kini]; a.reset().setEffectiveWeight(1).play(); if (l) { if (lama) { a.fadeIn(lama); l.fadeOut(lama); } else l.stop(); } b.kini = n; const j = { ...POSISI_JARI, ...k.k.jari }; for (const t in j) b.tl[t]?.quaternion.fromArray(j[t]);
}
// tinggi pinggul sebenarnya dibagi nilai lokalnya, supaya duduk pas di papan bangku
function skalaPinggul(b) { b.r.updateMatrixWorld(true); const v = new T3.Vector3(); b.tl.pelvis.parent.localToWorld(v.copy(b.dasar)); return (v.y - b.r.position.y - b.m.position.y) / (b.dasar.y * b.m.scale.y); }
function gerakOrang(b, dt) {
  if (b.ransel) b.ransel.visible = b.pose !== 'duduk'; const tr = b.pose === 'duduk' ? .56 - b.dasar.y * b.m.scale.y * (b.skalaTulang ||= skalaPinggul(b)) : 0; b.m.position.y = campur(b.m.position.y, tr, Math.min(1, dt * 9));
  const v = b.kecepatan; if (v > .15) { const lr = v > 2.9, n = lr ? 'lari' : 'jalan'; setPose(b, n, .22); b.aksi[n].timeScale = v / ((lr ? 2.73 : 1.21) * 1.08); } else setPose(b, POSE_KLIP[b.pose] || 'diam'); b.campuran.update(dt);
}

/* ---------- hewan: bentuk dibuat sendiri dan dimuat dari hewan.json ---------- */
let HEWAN = null; const siapkanHewan = () => HEWAN ? Promise.resolve() : glb('hewan').then(s => { HEWAN = {}; s.traverse(m => { if (m.isMesh) { const n = m.geometry.attributes.position.count, c = m.geometry.attributes.color, w = new Float32Array(n * 3); for (let i = 0; i < n; i++) w.set([c.getX(i), c.getY(i), c.getZ(i)], i * 3); m.geometry.setAttribute('color', new T3.BufferAttribute(w, 3)); m.geometry.setAttribute('bhn', new T3.BufferAttribute(new Float32Array(n).fill(m.name === 'sphinx' ? NOBAHAN.tebing : m.name === 'rubah' ? NOBAHAN.karang : 0), 1)); HEWAN[m.name] = m.geometry; m.geometry.awet = true; } }); });
const matHewan = matWarna;
function hewan(p, jenis, x, y, z, ry, s = 1) { const g = grup(p, x, y, z, ry, s), m = pasangSifat(new T3.Mesh(HEWAN[jenis], matHewan), matHewan); g.add(m); return g; }

/* ---------- tanaman ---------- */
const pohon = {
  kelapa: g => {
    const P = [...Array(8)].map((_, i) => { const t = i / 7; return [t * t * 1.9, t * 8.2, .25 * Math.sin(t * 3)]; }); pipa(g, 'kulit:#a8967c', P, t => .2 - .09 * t + .16 * Math.pow(1 - t, 9), 9); const a = P[7], L = [];
    for (let i = 0; i < 17; i++) { const w = i * 2.4 + antara(-.15, .15), el = campur(1.05, -.55, i / 16), pj = antara(2.9, 3.5), c = Math.cos(w), s = Math.sin(w); let q = [a[0], a[1], a[2]], arah = el; const N = 6, k = antara(.85, 1.1); for (let j = 0; j < N; j++) { const lg = pj / N, d = [c * Math.cos(arah), Math.sin(arah), s * Math.cos(arah)], n = [q[0] + d[0] * lg, q[1] + d[1] * lg, q[2] + d[2] * lg]; L.push([q, n, d, [-s, 0, c], j / N, (j + 1) / N, k]); q = n; arah -= .3 + j * .05; } }
    const pos = [], nor = [], uv = [], war = [], idx = []; for (const [p0, p1, d, sd, u0, u1, k] of L) for (const e of [-1, 1]) { const o = pos.length / 3, up = sat(silang(sd, d)).map(v => v * (silang(sd, d)[1] < 0 ? -1 : 1)), lb = 1.02, tr = .42; for (const [p, uu] of [[p0, u0], [p1, u1]]) for (const m of [0, 1]) { pos.push(...p.map((v, i) => v + sd[i] * e * lb * m * .9 - up[i] * lb * m * tr)); const nn = sat([up[0] + sd[0] * e * .5, Math.abs(up[1]) + .3, up[2] + sd[2] * e * .5]); nor.push(...nn); uv.push(.25 + .125 + e * m * .118, .995 - .485 * uu); war.push(k, k, k); } idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
    const G = new T3.BufferGeometry(); for (const [n, v, c] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', war, 3]]) G.setAttribute(n, new T3.Float32BufferAttribute(v, c)); G.setIndex(idx); const m = new T3.Mesh(G); m.daun = true; g.add(m);
    for (let i = 0; i < 6; i++) bola(g, i % 2 ? '#7d8a3a' : '#9a7a3c', a[0] + Math.sin(i * 1.05) * .25, a[1] - .24, a[2] + Math.cos(i * 1.05) * .25, .15, .18, .15);
  },
  rindang: g => { const w = 'kulit:#8d7a66'; pipa(g, w, [[0, -.2, 0], [.1, 1.4, .05], [.02, 2.8, 0], [.15, 4.4, .1]], t => .27 - .17 * t + .18 * Math.pow(1 - t, 8), 9); const L = []; for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, r = 1.7 + (i % 2) * .5, y = 4 + (i % 3) * .7; pipa(g, w, [[.05, 2.2 + i * .25, 0], [Math.sin(a) * r * .5, y - .6, Math.cos(a) * r * .5], [Math.sin(a) * r, y, Math.cos(a) * r]], t => .1 - .07 * t, 6); L.push(...gumpal([Math.sin(a) * r, y + .5, Math.cos(a) * r], [1.5, 1.15, 1.5], 15, 1.0, 0, [.95, 1, .85])); } L.push(...gumpal([.1, 5.9, .1], [1.9, 1.35, 1.9], 26, 1.1, 0, [1.05, 1.08, .88])); kartu(g, L); },
  oak: g => { const w = 'kulit:#6d6154'; pipa(g, w, [[0, -.2, 0], [-.05, 2, 0], [.1, 4.6, 0]], t => .25 - .15 * t + .14 * Math.pow(1 - t, 8), 9); const L = []; for (let i = 0; i < 5; i++) { const a = i * 1.257, r = 1.35, y = 3.9 + (i % 2) * .9; pipa(g, w, [[0, 2.6 + i * .2, 0], [Math.sin(a) * r, y, Math.cos(a) * r]], t => .09 - .06 * t, 6); L.push(...gumpal([Math.sin(a) * r, y + .5, Math.cos(a) * r], [1.3, 1.25, 1.3], 13, .95, 1, [.95, 1, .9])); } L.push(...gumpal([0, 6.2, 0], [1.4, 1.5, 1.4], 20, 1, 1, [1.05, 1.05, .9])); kartu(g, L); },
  cemara: g => { pipa(g, 'kulit:#6a5442', [[0, -.2, 0], [.06, 4, .03], [0, 9.2, 0]], t => .24 - .21 * t, 8); const L = []; for (let i = 0; i < 13; i++) { const t = i / 12, y = 1.5 + t * 7.3, r = campur(2.35, .35, Math.pow(t, .85)), n = Math.round(campur(8, 4, t)); for (let j = 0; j < n; j++) { const a = j / n * PI * 2 + i * .9 + antara(-.2, .2), rr = r * antara(.85, 1.1), d = [Math.sin(a), 0, Math.cos(a)], tr = campur(-.42, .5, t), u = sat([d[0], tr, d[2]]), s = [d[2], 0, -d[0]], h = rr * .62, k = antara(.8, 1.08) * campur(.8, 1.05, t); L.push({ p: [d[0] * h * .92, y + tr * h * .8, d[2] * h * .92], u: u.map(v => v * h * 1.05), s: s.map(v => v * h * .85), n: sat([d[0], .75, d[2]]), i: 2, w: [k, k, k * .95], b: .55 }); } } for (let j = 0; j < 2; j++) { const a = j * PI / 2; L.push({ p: [0, 9.1, 0], u: [0, .75, 0], s: [Math.cos(a) * .45, 0, Math.sin(a) * .45], n: [0, 1, 0], i: 2 }); } kartu(g, L); },
  sakura: g => { const w = 'kulit:#5b4a44'; pipa(g, w, [[0, -.2, 0], [.12, 1.1, .05], [-.05, 2.1, 0]], t => .24 - .1 * t + .12 * Math.pow(1 - t, 8), 9); const L = []; for (let i = 0; i < 7; i++) { const a = i * .9 + .2, r = 1.5 + (i % 3) * .55, y = 3 + (i % 3) * .6; pipa(g, w, [[0, 1.7 + i * .06, 0], [Math.sin(a) * r * .5, y - .55, Math.cos(a) * r * .5], [Math.sin(a) * r, y + .1, Math.cos(a) * r]], t => .11 - .085 * t, 6); L.push(...gumpal([Math.sin(a) * r, y + .35, Math.cos(a) * r], [1.25, .75, 1.25], 13, .85, 4, [1, .97, .98], -.7)); } L.push(...gumpal([0, 4.5, 0], [1.5, .9, 1.5], 20, .95, 4, [1.03, 1, 1], -.6)); kartu(g, L); },
  semak: g => kartu(g, gumpal([0, .28, 0], [.55, .42, .55], 13, .42, 0, [.9, 1, .8], -.2)),
  semakTinggi: g => { kartu(g, [...gumpal([0, .8, 0], [1.1, 1, 1.1], 22, .75, 0, [.8, .92, .75], -.4), ...gumpal([.7, .55, .3], [.7, .6, .7], 10, .55, 1, [.85, .95, .8], -.3)]); },
  tajuk: g => kartu(g, gumpal([0, .1, 0], [1.05, .75, 1.05], 34, .46, 0, [.78, .9, .62], -.2)),
  rumput: g => { const L = []; for (let i = 0; i < 3; i++) { const a = i * 1.05; L.push({ p: [0, .34, 0], u: [Math.sin(a) * .06, .36, 0], s: [Math.cos(a) * .42, 0, Math.sin(a) * .42], n: [0, 1, 0], i: 6, w: [1.75, 1.35, .75], b: .7 }); } kartu(g, L); },
  teh: g => { taruh(g, geo.kecil, '#46602a', 0, .2, 0).scale.set(.6, .36, .6); const L = gumpal([0, .2, 0], [.62, .42, .62], 13, .4, 0, [1.05, 1.15, .7], -.1); for (let i = 0; i < 5; i++) { const a = i * 1.257; L.push({ p: [Math.sin(a) * .34, .63, Math.cos(a) * .34], u: [Math.cos(a) * .3, .1, -Math.sin(a) * .3], s: [Math.sin(a) * .3, .05, Math.cos(a) * .3], n: [0, 1, 0], i: 3, w: [1.5, 1.55, .8] }); } kartu(g, L); },
  bunga: g => { const L = []; for (let i = 0; i < 2; i++) { const a = i * PI / 2 + .3; L.push({ p: [0, .27, 0], u: [0, .3, 0], s: [Math.cos(a) * .32, 0, Math.sin(a) * .32], n: [0, 1, 0], i: 7, w: [1.1, 1.1, 1.1], b: .6 }); } kartu(g, L); },
};

/* ---------- benda ---------- */
function warung(p, x, y, z, ry, warna) {
  const g = grup(p, x, y, z, ry); for (let i = 0; i < 9; i++) kotak(g, i % 2 ? 'kayu:#8f6a48' : 'kayu:#9d7752', -1.34 + i * .335, .02, .5, .325, .92, .05); kotak(g, 'kayu:#7a5a3e', 0, .02, -.1, 2.9, .9, .9); kotak(g, 'kayu:#a88660', 0, .95, .1, 3.2, .06, 1.25);
  for (const a of [-1.45, 1.45]) for (const b of [-.62, .72]) tabung(g, 'kayu:#6d4f36', a, 0, b, .045, .055, 2.55, 6);
  bidang(g, 'polos:' + warna, (u, v) => { const X = (u - .5) * 3.5, s = Math.sin(u * PI * 4) ** 2 * .05; return [X, 2.62 - v * .55 - s - Math.sin(v * PI) * .05, -1 + v * 2.55]; }, 24, 6); bidang(g, 'polos:#e9e2d2', (u, v) => [(u - .5) * 3.5, 2.07 - v * .2 - .05 * Math.sin(u * PI * 4) ** 2 - v * .05 * Math.sin(u * 44) ** 2, 1.55 + v * .02], 60, 2);
  for (let k = 0; k < 2; k++) { kotak(g, 'kayu:#7a5a3e', 0, 1.42 + k * .42, -.5, 2.8, .035, .26); for (let i = 0; i < 11; i++) { const w = ['cat:#b2542c', 'cat:#d3a13c', 'cat:#5d7f4a', 'cat:#8a4a38', 'cat:#c9c2b0', 'cat:#3f6a86'][(i + k * 2) % 6]; tabung(g, w, -1.25 + i * .25, 1.455 + k * .42, -.5, .06, .065, .17 + (i % 3) * .04, 10); } }
  for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) bola(g, ['#c4702c', '#d6a63a', '#7d9a45'][(i + j) % 3], -1.25 + i * .15, 1.06 + j * .02, .28 + j * .15, .075); kotak(g, 'kayu:#8d6c48', -.8, 1.005, .36, 1.2, .03, .42);
  tabung(g, 'logam:#b9bdc0', .72, 1.01, .15, .2, .17, .26, 16); tabung(g, 'logam:#d0d3d5', .72, 1.27, .15, .05, .2, .05, 16); for (let i = 0; i < 4; i++) tabung(g, 'kaca:#dfe8ea', 1.12 + (i % 2) * .14, 1.01, .1 + (i >> 1) * .15, .04, .034, .11, 12); for (const a of [-1.1, 0, 1.1]) { bola(g, '*#ffd9a0', a, 2.0, 1.15, .05); batang(g, 'polos:#222222', [a, 2.04, 1.15], [a, 2.3, 1.15], .006); }
  for (const a of [-.8, .55]) { tabung(g, 'kayu:#8a6848', a, .42, 1.35, .17, .17, .04, 14); for (let i = 0; i < 3; i++) { const q = i * 2.1; batang(g, 'kayu:#6d4f36', [a + Math.sin(q) * .16, 0, 1.35 + Math.cos(q) * .16], [a + Math.sin(q) * .1, .43, 1.35 + Math.cos(q) * .1], .016); } } return g;
}
function bangku(p, x, y, z, ry, w = 'kayu:#96704c') { const g = grup(p, x, y, z, ry); for (let i = 0; i < 4; i++) kotak(g, w, 0, .43, -.2 + i * .125, 1.9, .045, .105); for (let i = 0; i < 3; i++) kotak(g, w, 0, .58 + i * .13, -.29 - i * .03, 1.9, .1, .035, 0, -.2); for (const a of [-.78, .78]) { kotak(g, 'logam:#3a3d40', a, .4, -.02, .05, .04, .52); for (const b of [-.2, .2]) kotak(g, 'logam:#3a3d40', a, 0, b, .05, .42, .05); kotak(g, 'logam:#3a3d40', a, .4, -.32, .05, .56, .04, 0, -.2); pipa(g, 'logam:#3a3d40', [[a, .62, -.3], [a, .66, 0], [a, .6, .18], [a, .42, .2]], () => .018, 6); } return g; }
function payung(p, x, y, z, w, w2 = '#e9e2d2') { tabung(p, 'kayu:#c9b48e', x, y, z, .025, .03, 2.7, 6); const g = grup(p, x, y + 2.2, z); for (let i = 0; i < 8; i++) { const a0 = i / 8 * PI * 2, a1 = (i + 1) / 8 * PI * 2; bidang(g, 'polos:' + (i % 2 ? w2 : w), (u, v) => { const a = campur(a0, a1, u), r = v * 1.55 * (1 - .045 * Math.sin(u * PI)); return [Math.sin(a) * r, .55 * Math.cos(v * PI / 2 * .95) - .05 * Math.sin(u * PI) * v, Math.cos(a) * r]; }, 4, 5); batang(g, 'kayu:#a88e66', [0, .5, 0], [Math.sin(a0) * 1.5, .03, Math.cos(a0) * 1.5], .01); } bola(g, 'cat:#d0a040', 0, .58, 0, .05, .09, .05); }
function lentera(g) { const w = 'lumut:#a19c90'; tabung(g, w, 0, 0, 0, .34, .42, .16, 6); putar(g, w, 0, .14, 0, [[.26, 0], [.2, .08], [.14, .16], [.13, .8], [.2, .9], [.33, .98], [.33, 1.06], [0, 1.06]], 16); for (const a of [-1, 1]) for (const b of [-1, 1]) kotak(g, w, a * .15, 1.2, b * .15, .07, .3, .07); kotak(g, '*#ffc070', 0, 1.23, 0, .2, .24, .2); putar(g, w, 0, 1.5, 0, [[.56, .04], [.54, .0], [.4, .1], [.2, .24], [.09, .32], [.1, .4], [.05, .5], [0, .52]], 24); }
function roda(g, x, y, z, r, l) { const a = tabung(g, 'polos:#1c1b1a', x, y - l / 2, z, r, r, l, 18); a.rotation.z = PI / 2; const b = tabung(g, 'logam:#a8abad', x, y - l / 2 - .01, z, r * .55, r * .55, l + .02, 14); b.rotation.z = PI / 2; bola(g, 'logam:#6a6d6f', x + Math.sign(x) * l * .5, y, z, .04, r * .2, r * .2); }
function jip(p, x, y, z, ry, w) { // badan dengan lengkung dan kaca, bukan kotak bertumpuk
  const g = grup(p, x, y, z, ry), c = 'cat:' + w; const sisi = (P, l, c, z0 = 0) => { const s = new T3.Shape(P.map(q => new T3.Vector2(...q))), G = new T3.ExtrudeGeometry(s, { depth: l, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 2, steps: 1 }); G.translate(0, 0, -l / 2); const m = taruh(g, G, c, 0, 0, z0); m.rotation.y = -PI / 2; return m; };
  sisi([[-1.85, .5], [-1.35, .5], [-1.3, .8], [-1.1, .95], [-.85, .95], [-.65, .8], [-.6, .5], [.75, .5], [.8, .8], [1, .95], [1.28, .95], [1.45, .8], [1.5, .5], [1.9, .52], [1.92, 1.0], [1.8, 1.18], [.8, 1.26], [-1.85, 1.28]], 1.62, c); sisi([[-1.82, 1.27], [.72, 1.27], [.38, 1.92], [-1.8, 1.94]], 1.45, 'kaca:#1d262b'); sisi([[-1.88, 1.9], [.42, 1.88], [.4, 1.96], [-1.86, 1.99]], 1.55, c);
  for (const s of [-1, 1]) { for (const zz of [-1.8, -.75, .1]) kotak(g, c, s * .755, 1.27, zz, .05, .66, .09); batang(g, c, [s * .755, 1.27, .7], [s * .72, 1.9, .38], .035); for (const zz of [-1.0, 1.14]) roda(g, s * .8, .42, zz, .42, .27); bola(g, '*#fff0cf', s * .6, .98, 1.9, .12, .12, .05); bola(g, 'logam:#8d9092', s * .6, .98, 1.87, .15, .15, .05); bola(g, 'cat:#b0281c', s * .7, .95, -1.88, .07, .1, .03); kotak(g, 'polos:#1c1c1c', s * .95, 1.35, .62, .16, .13, .05); } kotak(g, 'polos:#22211f', 0, .86, 1.93, .85, .24, .04); kotak(g, 'logam:#3a3b3c', 0, .48, 1.98, 1.75, .17, .14); kotak(g, 'logam:#3a3b3c', 0, .48, -1.96, 1.7, .16, .12); { const r = tabung(g, 'polos:#1c1b1a', 0, .78, -2.02, .36, .36, .2, 18); r.rotation.x = PI / 2; r.position.y = 1.1; } for (let i = 0; i < 4; i++) kotak(g, 'logam:#55585a', 0, 2.05, -1.6 + i * .5, 1.3, .03, .04); for (const s of [-1, 1]) kotak(g, 'logam:#55585a', s * .62, 2.05, -.85, .04, .04, 1.7); return g;
}
function lambung(g, w, w2, L, B, H) { // lambung kapal melengkung halus dengan geladak
  const f = (s, dl) => (u, v) => { const t = u * 2 - 1, a = Math.abs(t), b = B * Math.pow(1 - Math.pow(a, 2.3), .72), y = H * (1 + .8 * a * a * a), q = Math.pow(v, .62); return [s * (b * Math.sin(q * PI / 2) - dl), campur(-H * .25 * (1 - a * a), y, Math.pow(v, 1.25)) + dl * .2, t * L * campur(.86, 1, v)]; }; for (const s of [-1, 1]) { bidang(g, w, f(s, 0), 28, 9); bidang(g, 'kayu:#a08058', f(s, .05), 28, 5); pipa(g, w2, [...Array(15)].map((_, i) => { const q = f(s, 0)(i / 14, 1); return [q[0], q[1] + .02, q[2]]; }), () => Math.max(.025, H * .045), 6); }
  bidang(g, 'kayu:#b08d62', (u, v) => { const t = u * 2 - 1, b = B * Math.pow(1 - Math.pow(Math.abs(t), 2.3), .72) * .97; return [(v * 2 - 1) * b, H * .8, t * L * .97]; }, 24, 2);
}
const layarKapal = (g, w, A, B, C, D, cb) => bidang(g, w, (u, v) => { const p = i => campur(campur(A[i], B[i], u), campur(D[i], C[i], u), v), k = Math.sin(u * PI) * Math.sin(Math.min(1, v * 1.1) * PI) * cb; return [p(0) + k, p(1), p(2)]; }, 12, 12);
function pinisi(p, x, y, z, ry, s = 1) {
  const g = grup(p, x, y, z, ry, s); lambung(g, 'kayu:#7c4c2e', 'kayu:#d8c6a0', 6, 1.7, 1.5); kotak(g, 'cat:#e6dcc4', 0, 1.25, -2.7, 2, 1.15, 2.9); kotak(g, 'kayu:#74482c', 0, 2.4, -2.7, 2.3, .09, 3.3); for (let i = 0; i < 4; i++) for (const a of [-1, 1]) { kotak(g, 'kayu:#5c3a24', a * 1.0, 1.66, -3.78 + i * .74, .03, .5, .46); kotak(g, 'kaca:#2c3438', a * 1.01, 1.7, -3.78 + i * .74, .03, .4, .36); }
  pipa(g, 'kayu:#5f3b24', [[0, 1.7, 5.4], [0, 2.3, 7.2], [0, 3, 9]], t => .11 - .05 * t); tabung(g, 'kayu:#5f3b24', 0, 1, 1.4, .06, .13, 9.2, 8); tabung(g, 'kayu:#5f3b24', 0, 1, -1.6, .055, .12, 7.8, 8); batang(g, 'kayu:#5f3b24', [0, 2.75, 1.3], [0, 2.95, -1.3], .06); batang(g, 'kayu:#5f3b24', [0, 3.1, -1.7], [0, 3.4, -4.4], .055); batang(g, 'kayu:#5f3b24', [0, 6.6, 1.35], [0, 8.4, -.9], .05); batang(g, 'kayu:#5f3b24', [0, 5.6, -1.65], [0, 7.3, -3.7], .045);
  const w = 'polos:#efe6d2'; layarKapal(g, w, [0, 2.85, 1.2], [0, 3.02, -1.25], [0, 8.3, -.8], [0, 6.6, 1.25], .55); layarKapal(g, w, [0, 3.2, -1.75], [0, 3.48, -4.3], [0, 7.2, -3.6], [0, 5.6, -1.7], .5); for (const [a, b, c, k] of [[[0, 9.6, 1.5], [0, 3.1, 8.8], [.1, 3.2, 3.4], .45], [[0, 8.4, 1.6], [0, 2.75, 7.0], [.1, 2.9, 2.7], .35]]) bidang(g, w, (u, v) => { const q = i => campur(a[i], campur(b[i], c[i], u), v); return [q(0) + Math.sin(u * PI) * Math.sin(v * PI) * k, q(1), q(2)]; }, 8, 10);
  for (const s2 of [-1, 1]) for (const zz of [.4, 1.3, 2.2]) batang(g, 'polos:#4a4238', [s2 * 1.55, 1.7, zz - .4], [0, 8.6, 1.4], .012); kotak(g, 'polos:#b32d22', .32, 10.02, 1.4, .6, .2, .015); kotak(g, 'polos:#eeeae2', .32, 9.82, 1.4, .6, .2, .015); return g;
}
function jukung(p, x, y, z, ry, w) { const g = grup(p, x, y, z, ry); lambung(g, 'cat:' + w, 'cat:#e9e4d6', 2.6, .4, .5); for (const a of [-1, 1]) { pipa(g, 'kayu:#d8c08c', [[a * 1.7, .3, -2.1], [a * 1.72, .12, -1], [a * 1.72, .1, .8], [a * 1.7, .34, 2.1]], t => .055); for (const b of [-1, 1]) pipa(g, 'kayu:#c9b07c', [[0, .62, b], [a * .9, .8, b], [a * 1.7, .16, b]], () => .032, 6); } kotak(g, 'kayu:#a88458', 0, .4, -.6, .62, .04, .3); kotak(g, 'kayu:#a88458', 0, .4, .8, .62, .04, .3); return g; }
function limas(p, w, x, y, z, l, d, t, atas = .1, lengkung = 0) { // atap empat sisi, boleh melengkung di ujungnya
  const s = [[-1, -1], [1, -1], [1, 1], [-1, 1]], q = grup(p, x, y, z); for (let e = 0; e < 4; e++) { const [a, b] = [s[e], s[(e + 1) % 4]]; bidang(q, w, (u, v) => { const k = campur(1, atas, v), kl = lengkung * Math.pow(Math.abs(u * 2 - 1), 2.5) * Math.pow(1 - v, 2); return [campur(a[0], b[0], u) * l / 2 * k, t * (lengkung ? Math.pow(v, 1.35) : v) + kl, campur(a[1], b[1], u) * d / 2 * k]; }, lengkung ? 10 : 2, lengkung ? 6 : 2); } kotak(q, w, 0, t - .04, 0, l * atas, .05, d * atas); return q;
}

// Genangan cahaya hangat di bawah lampu, hanya terlihat malam
const teksKolam = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(.4, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T3.CanvasTexture(c); })();
function kolamCahaya(d, titik, r = 4) { const q = new T3.InstancedMesh(new T3.PlaneGeometry(r * 2, r * 2).rotateX(-PI / 2), new T3.MeshBasicMaterial({ map: teksKolam, color: '#a8642c', transparent: true, opacity: .55, blending: T3.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3 }), titik.length), o = new T3.Object3D(); titik.forEach(([x, y, z], i) => { o.position.set(x, y + .05, z); o.updateMatrix(); q.setMatrixAt(i, o.matrix); }); q.frustumCulled = false; d.g.add(q); d.tiap(() => q.visible = d.waktu === 'malam'); }
