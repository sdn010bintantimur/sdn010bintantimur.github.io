'use strict';
/* ===== Dasar ===== */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Klien API GAS-PRO-API: GET untuk data publik, POST text/plain (anti-preflight CORS) untuk aksi lain */
const ARGS = { ping: ['token'], submitPengaduan: ['f'], cekPengaduan: ['ref', 'kontak'], login: ['email', 'pw'], logout: ['token'], adminBootstrap: ['token'], adminSave: ['token', 'sheet', 'rec'], adminDelete: ['token', 'sheet', 'key'], importSiswa: ['token', 'rows'], uploadFile: ['token', 'folder', 'dataUrl', 'name', 'mime'] };
const parse = r => r.text().then(t => { try { return JSON.parse(t); } catch (e) { throw new Error('Respons server tidak valid. Periksa GAS_URL & deployment.'); } });
function run(fn, ...a) {
  if (fn === 'getPublic') return fetch(GAS_URL + '?action=getPublic').then(parse).then(r => { if (!r.success) throw new Error(r.message); return r.data; });
  const body = { action: fn }; (ARGS[fn] || []).forEach((k, i) => body[k] = a[i]);
  return fetch(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(parse);
}
const S = { d: null, page: 'home', arg: null, rendered: {}, charts: {}, tok: null, user: null, A: null, av: 'dash' };
const V = {}, FILL = {}, T = { q: '', pg: 1 };
const LOGO = '<i data-lucide="graduation-cap"></i>';
const NAVY = '#0B2A5B', BLUE = '#1D4ED8', GOLD = '#F5B301', PS = ['pk', 'gr', 'yl', 'pu'];
const fmtN = n => Number(n || 0).toLocaleString('id-ID');
const fmtD = s => { const d = new Date(s + 'T00:00:00'); return !s || isNaN(d) ? esc(s) : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); };
const uid = () => Math.random().toString(16).slice(2, 10);
const uniq = (a, k) => [...new Set(a.map(x => x[k]).filter(Boolean))].sort();
const icons = () => window.lucide && lucide.createIcons();
const img = (u, a, c = '') => u ? `<img class="${c}" src="${esc(u)}" alt="${esc(a)}" loading="lazy">` : `<div class="ph ${c}"><i data-lucide="image"></i></div>`;
const empty = () => '<div class="card tc mut">Tidak ada data yang cocok.</div>';
const bdg = (t, c) => `<span class="bd ${c || esc(t)}">${esc(t)}</span>`;
const LV = { Kabupaten: 'blue', Provinsi: 'purple', Nasional: 'yellow', Sekolah: 'green', Kecamatan: 'pink' };
function toast(t, m, type) {
  const e = document.createElement('div'); e.className = 'toast ' + (type || 'ok'); e.setAttribute('role', 'status');
  e.innerHTML = `<b>${esc(t)}</b>${esc(m)}`; $('#toasts').appendChild(e); setTimeout(() => e.remove(), 4000);
}
function modal(t, h) { $('#mt').textContent = t; $('#mb').innerHTML = h; $('#modal').hidden = false; icons(); const f = $('#mb input,#mb select,#mb textarea,#mb button'); f && f.focus(); }
function closeModal() { $('#modal').hidden = true; $('#mb').innerHTML = ''; }
function ask(msg, cb) { modal('Konfirmasi', `<p>${esc(msg)}</p><div class="row end"><button class="btn out" data-close>Batal</button><button class="btn navy" id="yes">Ya, lanjutkan</button></div>`); $('#yes').onclick = () => { closeModal(); cb(); }; }
function chart(id, cfg) { const c = document.getElementById(id); if (!c || !window.Chart) return; Chart.defaults.font.family = "'Plus Jakarta Sans',system-ui,sans-serif"; S.charts[id] && S.charts[id].destroy(); cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false }, cfg.options); S.charts[id] = new Chart(c, cfg); }
function csv(name, rows, cols) {
  const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const t = '\ufeff' + [cols.map(q).join(',')].concat(rows.map(r => cols.map(c => q(r[c])).join(','))).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = name + '.csv'; document.body.appendChild(a); a.click(); a.remove();
}
function copyText(t) { try { navigator.clipboard.writeText(t).then(() => toast('Tersalin', 'Tautan disalin.'), fb); } catch (e) { fb(); } function fb() { const x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select(); document.execCommand('copy'); x.remove(); toast('Tersalin', 'Tautan disalin.'); } }

/* ===== Tema ===== */
function setTheme(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('simas_theme', t); } catch (e) {} }
/* Situs publik: gelap + oranye (bisa diganti terang); Panel Admin memakai tema lamanya */
function pubMode(on) {
  const h = document.documentElement; let t;
  try { t = on ? localStorage.getItem('simas_pubtheme') || 'dark' : localStorage.getItem('simas_theme') || 'light'; } catch (e) { t = on ? 'dark' : 'light'; }
  if (on) h.dataset.accent = 'orange'; else delete h.dataset.accent;
  h.dataset.theme = t;
}
pubMode(true);

/* ===== Router SPA (0 ms, tanpa google.script.run) ===== */
const NAV = [['home', 'Beranda'], ['profil', 'Profil'], ['Akademik', [['guru', 'Guru & Staf'], ['siswa', 'Data Siswa'], ['alumni', 'Alumni'], ['prestasi', 'Prestasi']]], ['Kegiatan', [['ekskul', 'Ekstrakurikuler'], ['fasilitas', 'Fasilitas'], ['galeri', 'Galeri']]], ['Informasi', [['berita', 'Berita'], ['dokumen', 'Dokumen']]], ['kontak', 'Kontak']];
const GROUP = { cek: 'kontak', guru: 'Akademik', siswa: 'Akademik', alumni: 'Akademik', prestasi: 'Akademik', ekskul: 'Kegiatan', fasilitas: 'Kegiatan', galeri: 'Kegiatan', berita: 'Informasi', bd: 'Informasi', dokumen: 'Informasi', pengaduan: 'kontak' };
function go(p, arg, fromHash) {
  if (!V[p] || !S.d) return;
  const sk = $('#view > .sk'); if (sk) sk.remove(); // hapus kerangka pemuatan awal
  S.page = p; S.arg = arg || null;
  if (!fromHash) { const h = '#' + p + (arg ? '/' + encodeURIComponent(arg) : ''); if (location.hash !== h) history.pushState(null, '', h); }
  const key = p + (arg || '');
  $$('#view>section').forEach(x => x.classList.remove('on'));
  let sec = document.getElementById('p-' + key);
  if (!S.rendered[key]) {
    if (!sec) { sec = document.createElement('section'); sec.id = 'p-' + key; sec.className = 'pg'; $('#view').appendChild(sec); }
    sec.innerHTML = V[p](arg); S.rendered[key] = 1;
  }
  sec.classList.add('on');
  const act = GROUP[p] || p;
  $$('#menu a[data-go],#menu>li>a').forEach(a => a.classList.toggle('on', (a.dataset.go || a.dataset.grp) === act));
  $('#menu').classList.remove('open'); scrollTo(0, 0); icons();
  if (AFTER[p]) AFTER[p]();
}
function rebuild() { $$('#view>section').forEach(x => x.remove()); S.rendered = {}; chrome(); go(S.page === 'login' ? 'home' : S.page, S.arg); }
function chrome() {
  const p = S.d.profil || {}, st = S.d.stat || {};
  $('#top').innerHTML = `<div class="topbar"><div class="wrap tb"><span><i data-lucide="map-pin"></i>${esc(p.alamat)}</span><span><i data-lucide="phone"></i>${esc(p.kontak)}</span><span><i data-lucide="mail"></i>${esc(p.email)}</span><span class="tb-r">NPSN: ${esc(p.npsn)}<a href="#" data-go="kontak">Pengaduan</a><a href="#" data-go="login">Login Admin</a></span></div></div>
  <nav class="nav" aria-label="Navigasi utama"><div class="wrap nv"><a href="#" class="brand" data-go="home"><span class="logo">${p.logo_url ? `<img src="${esc(p.logo_url)}" alt="Logo" width="40" height="40">` : LOGO}</span><span>${esc(p.nama_sekolah)}</span></a>
  <button class="ib burger" data-burger aria-label="Buka menu"><i data-lucide="menu"></i></button>
  <ul class="menu" id="menu">${NAV.map(n => Array.isArray(n[1]) ? `<li><a href="#" data-grp="${n[0]}">${n[0]}</a><div class="dd">${n[1].map(c => `<a href="#" data-go="${c[0]}">${c[1]}</a>`).join('')}</div></li>` : `<li><a href="#" data-go="${n[0]}">${n[1]}</a></li>`).join('')}</ul>
  <button type="button" class="ib" data-pubtheme aria-label="Ganti tema terang atau gelap" style="color:#fff"><i data-lucide="sun-moon"></i></button><a class="btn gold" href="#" data-go="spmb">SPMB <i data-lucide="arrow-right"></i></a></div></nav>`;
  $('#foot').innerHTML = `<div class="wrap g4" style="padding-bottom:1rem"><div><h3>${esc(p.nama_sekolah)}</h3><p class="sm">${esc(p.alamat)}</p></div>
  <div><h3>Tautan Cepat</h3>${[['home', 'Beranda'], ['profil', 'Profil'], ['guru', 'Akademik'], ['berita', 'Informasi'], ['kontak', 'Kontak'], ['cek', 'Cek Status Pengaduan'], ['spmb', 'SPMB']].map(l => `<a href="#" data-go="${l[0]}">${l[1]}</a>`).join('')}</div>
  <div><h3>Hubungi Kami</h3><p class="sm">${esc(p.kontak)}<br>${esc(p.email)}<br>${esc(p.jam_layanan)}</p></div>
  <div><h3>Penghitung Pengunjung</h3><div class="vc"><div><span>Hari Ini</span><b>${fmtN(st.hari)}</b></div><div><span>Kemarin</span><b>${fmtN(st.kemarin)}</b></div><div><span>Bulan Ini</span><b>${fmtN(st.bulan)}</b></div><div><span>Total Kunjungan</span><b>${fmtN(st.total)}</b></div></div></div></div>
  <div class="copy wrap"><span>Powered by : @rajaemi</span><span>Sistem Informasi dan Manajemen Sekolah (SIMAS)</span></div>`;
  icons();
}

/* ===== Komponen halaman ===== */
const head = (t, link) => `<div class="sh"><div><h2>${t}</h2><i class="ul"></i></div>${link ? `<a href="#" class="more" data-go="${link}">Lihat Semua <i data-lucide="arrow-right"></i></a>` : ''}</div>`;
const page = (t, crumb, sub, body) => `<div class="wrap"><div class="crumb"><a href="#" data-go="home">Beranda</a> / <b>${crumb}</b></div><h1>${t}</h1><p class="lead">${sub}</p><div style="margin-top:1.5rem">${body}</div></div>`;
const filters = (k, ph, sels) => `<div class="card fb"><label class="fld grow"><span>Cari</span><input id="q-${k}" data-k="${k}" type="search" placeholder="${ph}"></label>${(sels || []).map((s, i) => `<label class="fld"><span>${s[1]}</span><select id="${'fg'[i]}-${k}" data-k="${k}"><option value="">${s[1]}</option>${s[0].map(o => `<option>${esc(o)}</option>`).join('')}</select></label>`).join('')}</div>`;
function flt(k) { const g = i => (($('#' + i + '-' + k) || {}).value || ''); const el = $('#l-' + k); if (el) { el.innerHTML = FILL[k](g('q').toLowerCase(), g('f'), g('g')); icons(); } }
const date3 = s => { const d = new Date(s + 'T00:00:00'); return isNaN(d) ? '' : `<div class="date"><b>${String(d.getDate()).padStart(2, '0')}</b><small>${d.toLocaleDateString('id-ID', { month: 'short' })}</small></div>`; };
const newsItem = b => `<a href="#" class="card ni" data-go="bd" data-arg="${esc(b.id)}">${img(b.foto_url, b.judul)}<div><div class="sm mut">${fmtD(b.tanggal)}</div><h3>${esc(b.judul)}</h3><p class="sm mut" style="margin:0">${esc(b.ringkasan)}</p></div></a>`;
const prCard = p => `<article class="card pc">${img(p.foto_url, p.judul, 'cap')}<div class="bodyc">${bdg(p.tingkat, LV[p.tingkat])} <span class="sm mut" style="float:right">${esc(p.tahun)}</span><h3 style="margin-top:.5rem">${esc(p.judul)}</h3><p class="sm mut">Peraih: ${esc(p.peraih)}</p></div></article>`;
const mapEl = u => u && /\/embed/.test(u) ? `<iframe src="${esc(u)}" title="Peta lokasi" loading="lazy" style="border:0;width:100%;height:260px;border-radius:12px"></iframe>` : `<div class="ph" style="height:200px"><i data-lucide="map"></i></div>`;

/* ===== Halaman publik ===== */
/* Foto slider hero: Galeri yang bertanda "Tampilkan di Slider Beranda = Ya"; bila tak ada yang ditandai, 10 foto terbaru */
const heroPhotos = d => { const g = d.galeri.filter(x => x.foto_url), pk = g.filter(x => x.tampil_hero === 'Ya'); return (pk.length ? pk : g.length ? g : d.fasilitas.filter(x => x.foto_url)).slice(0, 10).map(x => x.foto_url); };
const SVC = [['graduation-cap', 'Profil & Akademik', 'Visi, misi, sejarah, dan data guru.', 'profil'], ['trophy', 'Prestasi & Ekskul', 'Capaian siswa dan kegiatan pengembangan bakat.', 'prestasi'], ['building-2', 'Fasilitas Sekolah', 'Sarana belajar yang aman dan nyaman.', 'fasilitas'], ['message-square', 'Pengaduan & SPMB', 'Sampaikan pertanyaan dan cek informasi SPMB.', 'kontak']];
const svcSec = () => `<section class="sec wrap"><div class="svc"><div class="svc-h"><span class="eyb">Layanan Sekolah</span><h2>Apa yang Kami Tawarkan</h2><p class="sm mut">Informasi dan layanan sekolah dalam satu tempat untuk orang tua dan masyarakat.</p></div>${SVC.map(x => `<a href="#" class="svc-i" data-go="${x[3]}"><span class="sico"><i data-lucide="${x[0]}"></i></span><b>${x[1]}</b><span>${x[2]}</span></a>`).join('')}</div></section>`;
const ncard = b => `<a href="#" class="card pc nc" data-go="bd" data-arg="${esc(b.id)}"><div class="nph">${img(b.foto_url, b.judul, 'cap')}<span class="gbadge">${esc(b.kategori || 'Berita')}</span></div><div class="bodyc"><div class="sm mut">${fmtD(b.tanggal)}</div><h3>${esc(b.judul)}</h3><p class="sm mut" style="margin:0">${esc(b.ringkasan)}</p></div></a>`;
/* Slider hero: ganti foto otomatis dengan efek zoom halus; berhenti saat kursor di atas hero */
function startHero() {
  const el = $('.hero3'); if (!el || el.dataset.on) return; el.dataset.on = 1;
  const im = $$('.hs', el), dots = $$('.hdot', el); if (im.length < 2) return;
  let i = 0, hold = false;
  const show = n => { i = (n + im.length) % im.length; im.forEach((x, k) => x.classList.toggle('on', k === i)); dots.forEach((x, k) => x.classList.toggle('on', k === i)); };
  el._show = show; el.addEventListener('mouseenter', () => hold = true); el.addEventListener('mouseleave', () => hold = false);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const tm = setInterval(() => { if (!document.body.contains(el)) return clearInterval(tm); if (!hold && el.offsetParent) show(i + 1); }, 5500);
}
const rnav = (id, n, ic, lbl) => `<button class="ib rnav ${n < 0 ? 'l' : 'r'}" data-run="${n}" data-for="${id}" aria-label="${lbl}"><i data-lucide="${ic}"></i></button>`;
const galeriRunner = d => {
  const g = d.galeri.filter(x => x.foto_url); if (!g.length) return '';
  const set = Array(Math.max(1, Math.ceil(6 / g.length))).fill(g).flat().map(x => `<button type="button" class="card pc gal" data-lb="${esc(x.foto_url)}" data-t="${esc(x.judul)}" aria-label="Perbesar foto ${esc(x.judul)}"><img src="${esc(x.foto_url)}" alt="${esc(x.judul)}" loading="lazy"><span class="gcap"><b>${esc(x.judul)}</b><small>${fmtD(x.tanggal_kegiatan)}</small></span></button>`).join('');
  return `<section class="sec wrap"><span class="eyb">Dokumentasi Visual</span>${head('Galeri Kegiatan Sekolah', 'galeri')}<div class="rwrap">${rnav('grun', -1, 'chevron-left', 'Geser ke kiri')}<div class="runner" id="grun" tabindex="0" aria-label="Galeri foto kegiatan sekolah">${set}<span class="dup" aria-hidden="true" style="display:contents">${set}</span></div>${rnav('grun', 1, 'chevron-right', 'Geser ke kanan')}</div></section>`;
};
const GKAT = ['Pimpinan', 'Guru Mata Pelajaran', 'Staf Tata Usaha'];
const isKS = g => /kepala sekolah/i.test(g.jabatan) && !/wakil/i.test(g.jabatan);
const gkat = g => GKAT.includes(g.kategori) ? g.kategori : /kepala sekolah|wakil|pimpin/i.test(g.jabatan) ? 'Pimpinan' : /tata usaha|\btu\b|operator|staf|pustakawan|penjaga|satpam|kebersihan/i.test(g.jabatan) ? 'Staf Tata Usaha' : 'Guru Mata Pelajaran';
const gsort = a => a.slice().sort((x, y) => GKAT.indexOf(gkat(x)) - GKAT.indexOf(gkat(y)) || (isKS(y) ? 1 : 0) - (isKS(x) ? 1 : 0));
const ini = n => String(n || '').replace(/\b(Dr|Drs|Dra|H|Hj|Prof)\.?\s/gi, '').split(/[\s,]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
const gcard = g => `<article class="gcard"><div class="gph">${g.foto_url ? `<img src="${esc(g.foto_url)}" alt="${esc(g.nama)}" loading="lazy">` : `<div class="gini">${esc(ini(g.nama))}</div>`}<span class="gbadge">${esc(gkat(g))}</span></div><h3>${esc(g.nama)}</h3><p>${esc(g.jabatan)}${g.mapel && g.mapel !== '-' ? ' • ' + esc(g.mapel) : ''}</p></article>`;
const runner = d => {
  const g = gsort(d.guru); if (!g.length) return '';
  const set = Array(Math.max(1, Math.ceil(8 / g.length))).fill(g).flat().map(gcard).join('');
  return `<section class="sec wrap">${head('Guru & Staf Kami', 'guru')}<div class="rwrap"><button class="ib rnav l" data-run="-1" aria-label="Geser ke kiri"><i data-lucide="chevron-left"></i></button><div class="runner" id="runner" tabindex="0" aria-label="Daftar guru dan staf">${set}<span class="dup" aria-hidden="true" style="display:contents">${set}</span></div><button class="ib rnav r" data-run="1" aria-label="Geser ke kanan"><i data-lucide="chevron-right"></i></button></div></section>`;
};
/* Foto berjalan otomatis; berhenti saat disentuh/didekati kursor, tetap bisa digeser manual; hormati "kurangi gerakan" */
function startRunner(el) {
  if (!el || el.dataset.on) return; el.dataset.on = 1;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; let pause = false, last = 0, pos = el.scrollLeft, resume, lastSet = pos, until = 0;
  const hold = () => { pause = true; clearTimeout(resume); }, free = () => { clearTimeout(resume); resume = setTimeout(() => pause = false, 1500); };
  ['mouseenter', 'touchstart', 'focusin', 'wheel'].forEach(e => el.addEventListener(e, hold, { passive: true }));
  ['mouseleave', 'touchend', 'focusout'].forEach(e => el.addEventListener(e, free, { passive: true }));
  el.addEventListener('nudge', () => { hold(); free(); }); // tombol panah: jeda dulu agar animasi geser tidak terpotong
  (function tick(ts) {
    if (!document.body.contains(el)) return;
    const dt = Math.min(50, ts - last); last = ts;
    const a = el.firstElementChild, b = el.querySelector('.dup') && el.querySelector('.dup').firstElementChild, period = a && b ? b.offsetLeft - a.offsetLeft : 0;
    if (Math.abs(el.scrollLeft - lastSet) > 1.5) { pos = el.scrollLeft; until = ts + 2500; } // digeser manual (tombol/scroll): jeda sebentar
    if (pause || reduce || ts < until || !el.offsetParent || period <= 0) { pos = el.scrollLeft; lastSet = pos; }
    else { pos += dt * 0.05; if (pos >= period) pos -= period; el.scrollLeft = pos; lastSet = el.scrollLeft; }
    requestAnimationFrame(tick);
  })(0);
}
const sambutan = p => {
  if (!p.sambutan) return '';
  const long = String(p.sambutan).length > 650;
  return `<section class="sec wrap"><div class="sbt"><div class="foto">${img(p.foto_kepsek_url, 'Foto ' + (p.kepala_sekolah || 'Kepala Sekolah'))}${p.akreditasi ? `<div class="fbadge"><i data-lucide="star"></i><div><b>${esc(p.akreditasi)}</b><small>Akreditasi</small></div></div>` : ''}</div><div><span class="eb">Sambutan Kepala Sekolah</span><h2>${esc(p.judul_sambutan || 'Selamat Datang di ' + p.nama_sekolah)}</h2><i class="ul"></i><div class="txt${long ? '' : ' open'}" id="sbt">${esc(p.sambutan)}</div>${long ? '<button type="button" class="btn out" data-more style="margin-top:.75rem">Baca selengkapnya</button>' : ''}${p.kepala_sekolah ? `<p class="nm">${esc(p.kepala_sekolah)}</p>` : ''}<p class="mut sm" style="margin:0">Kepala ${esc(p.nama_sekolah)}</p><div class="row" style="margin-top:1.1rem"><a class="btn blue" href="#" data-go="profil">Selengkapnya Tentang Kami <i data-lucide="arrow-right"></i></a><a class="btn out" href="#" data-go="guru">Lihat Direktori Guru</a></div></div></div></section>`;
};
V.home = () => {
  const d = S.d, p = d.profil, tot = d.ringkasan.reduce((a, r) => a + r.total, 0), spmb = d.spmb[0];
  const ph = heroPhotos(d), n0 = d.pengumuman[0], noteOff = (() => { try { return sessionStorage.simas_note === '1'; } catch (e) { return false; } })();
  const st = [['Jumlah Siswa', fmtN(tot)], ['Jumlah Guru', fmtN(d.guru.length)], ['Ekstrakurikuler', fmtN(d.ekskul.length)], ['Prestasi', fmtN(d.prestasi.length)]].concat(p.akreditasi ? [['Akreditasi', esc(p.akreditasi)]] : []);
  return `<section class="hero3"><i class="harc"></i><div class="hslides">${ph.map((u, i) => `<img class="hs${i ? '' : ' on'}" src="${esc(u)}" alt="Foto ${esc(p.nama_sekolah)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('')}</div>${n0 && !noteOff ? `<div class="hnote" id="hnote"><i data-lucide="megaphone"></i><span>${esc(n0.judul)}. <a href="#" data-scroll="pengumuman">Selengkapnya klik di sini</a></span><button type="button" class="hx" data-closenote aria-label="Tutup pengumuman"><i data-lucide="x"></i></button></div>` : ''}<div class="wrap"><div class="hcopy"><span class="hpill">Cerdas <i></i> Berkarakter <i></i> Berprestasi</span><h1>Selamat Datang di Website <em>${esc(p.nama_sekolah)}</em></h1><p class="htag">${esc(p.tagline || 'Mari bertumbuh, belajar, dan berprestasi bersama.')}</p><div class="row"><a class="btn gold" href="#" data-go="spmb">Info SPMB <i data-lucide="arrow-right"></i></a><a class="hplay" href="#" data-go="profil"><span><i data-lucide="play"></i></span>Profil Sekolah</a></div></div></div>${ph.length > 1 ? `<div class="hdots">${ph.map((_, i) => `<button type="button" class="hdot${i ? '' : ' on'}" data-hs="${i}" aria-label="Foto ${i + 1}"></button>`).join('')}</div>` : ''}</section>
  <div class="wrap"><div class="hstats"><div class="hs-items">${st.map(s => `<div class="hs-i"><b>${s[1]}</b><span>${s[0]}</span></div>`).join('')}</div><div class="hs-title">Sekolah Dalam Angka</div></div></div>
  ${svcSec()}
  ${sambutan(p)}
  <section class="sec wrap">${head('Berita & Artikel Terbaru', 'berita')}<div class="g3">${d.berita.slice(0, 3).map(ncard).join('') || empty()}</div></section>
  <section class="wrap g2 eq"><div class="card" id="pengumuman"><h3>Pengumuman Resmi Sekolah</h3><div class="stack">${d.pengumuman.slice(0, 4).map(a => `<div class="pgm"><span class="bd">${esc(a.target)}</span> <span class="sm mut">${fmtD(a.tanggal)}</span><br><b>${esc(a.judul)}</b><p class="sm mut" style="margin:.2rem 0 0">${esc((a.isi || '').slice(0, 120))}${(a.isi || '').length > 120 ? '…' : ''}</p></div>`).join('') || '<p class="mut">Belum ada pengumuman.</p>'}</div></div><div class="card"><h3>Agenda Sekolah</h3><div class="stack">${d.agenda.slice(0, 4).map(a => `<div class="ni">${date3(a.tanggal)}<div><b>${esc(a.judul)}</b><br><span class="sm mut">${esc(a.keterangan)} • ${esc(a.lokasi)}</span></div></div>`).join('') || '<p class="mut">Belum ada.</p>'}</div></div></section>
  ${galeriRunner(d)}${runner(d)}
  <section class="sec wrap">${head('Prestasi Terbaru', 'prestasi')}<div class="g3">${d.prestasi.slice(0, 3).map(prCard).join('') || empty()}</div></section>
  <section class="band"><div class="wrap g4">${[[d.prestasi.length, 'Prestasi'], [d.stat.hari, 'Pengunjung Hari Ini'], [d.stat.bulan, 'Pengunjung Bulan Ini'], [d.stat.total, 'Total Pengunjung']].map(s => `<div><div class="num">${fmtN(s[0])}</div>${s[1]}</div>`).join('')}</div></section>
  ${spmb ? `<section class="sec wrap"><div class="cta"><div><span class="sm" style="color:var(--gold)">SPMB</span><h2>${esc(spmb.judul)}</h2><p style="margin:0">${esc(spmb.periode)}</p></div><a class="btn gold" href="#" data-go="spmb">Buka Halaman SPMB</a></div></section>` : ''}`;
};
V.profil = () => { const p = S.d.profil; return page('Profil Sekolah', 'Profil', esc(p.nama_sekolah) + ' • NPSN ' + esc(p.npsn), `<div class="g2"><div class="stack"><div class="card"><h3>Sejarah</h3><p>${esc(p.sejarah)}</p></div><div class="card"><h3>Visi</h3><p>${esc(p.visi)}</p><h3>Misi</h3><ol>${(p.misi || '').split('\n').filter(Boolean).map(m => `<li>${esc(m)}</li>`).join('')}</ol></div></div><div class="stack"><div class="card"><h3>Kontak</h3><p class="sm">${esc(p.alamat)}<br>${esc(p.kontak)} • ${esc(p.email)}<br>${esc(p.jam_layanan)}</p></div><div class="card"><h3>Peta Lokasi</h3>${mapEl(p.peta_url)}</div></div></div>`); };
FILL.guru = (q, f) => { const r = gsort(S.d.guru).filter(g => (!f || gkat(g) === f) && (!q || (g.nama + ' ' + g.jabatan + ' ' + g.mapel).toLowerCase().includes(q))); return r.length ? `<div class="g3">${r.map(gcard).join('')}</div>` : empty(); };
V.guru = () => `<div class="wrap"><div class="crumb"><a href="#" data-go="home">Beranda</a> / <b>Guru & Staf</b></div><div class="tc" style="margin-bottom:1.5rem"><h1>Guru dan Staf</h1><p class="lead" style="margin:0 auto">Guru dan staf yang mengajar dan melayani di ${esc(S.d.profil.nama_sekolah)}.</p></div><div class="gbar"><div class="tabs" role="tablist">${['', ...GKAT].map((k, i) => `<button type="button" class="tab${i ? '' : ' on'}" data-tab="${esc(k)}" role="tab">${k || 'Semua'}</button>`).join('')}</div><label class="fld gsearch"><span class="sr">Cari</span><input id="q-guru" data-k="guru" type="search" placeholder="Cari nama atau mapel…"></label><input type="hidden" id="f-guru" value=""></div><div id="l-guru">${FILL.guru('', '')}</div></div>`;
V.siswa = () => { const r = S.d.ringkasan, t = r.reduce((a, x) => a + x.total, 0); return page('Data Siswa', 'Data Siswa', 'Ringkasan jumlah siswa aktif. Nama siswa tidak ditampilkan demi pelindungan data pribadi.', `<div class="g2 eq"><div class="card"><div class="cv"><canvas id="c-siswa" role="img" aria-label="Grafik jumlah siswa per kelas"></canvas></div></div><div class="card tw"><table><thead><tr><th>Kelas</th><th>Laki-laki</th><th>Perempuan</th><th>Total</th></tr></thead><tbody>${r.map(x => `<tr><td>Kelas ${x.kelas}</td><td>${x.l}</td><td>${x.p}</td><td><b>${x.total}</b></td></tr>`).join('')}<tr><td><b>Jumlah</b></td><td>${r.reduce((a, x) => a + x.l, 0)}</td><td>${r.reduce((a, x) => a + x.p, 0)}</td><td><b>${t}</b></td></tr></tbody></table></div></div><div class="row end" style="margin-top:1rem"><button class="btn out" data-exps>Unduh Excel</button><button class="btn out" data-print>Unduh PDF</button></div>`); };
FILL.alumni = (q, f) => { const r = S.d.alumni.filter(a => (!f || String(a.tahun_lulus) === f) && (!q || a.nama.toLowerCase().includes(q))); return r.length ? `<div class="g3">${r.map(a => `<div class="card tc">${img(a.foto_url, a.nama, 'av')}<h3>${esc(a.nama)}</h3>${bdg('Lulus ' + a.tahun_lulus, 'yellow')}<div><b class="sm">${esc(a.pendidikan_lanjutan)}</b></div><div class="sm mut"><i>${esc(a.prestasi)}</i></div></div>`).join('')}</div>` : empty(); };
V.alumni = () => page('Direktori Alumni', 'Alumni', 'Hanya alumni yang memberikan izin yang ditampilkan.', filters('alumni', 'Ketik nama alumni…', [[uniq(S.d.alumni, 'tahun_lulus'), 'Semua Tahun']]) + `<div id="l-alumni">${FILL.alumni('', '')}</div>`);
FILL.prestasi = (q, f, g) => { const r = S.d.prestasi.filter(p => (!f || String(p.tahun) === f) && (!g || p.tingkat === g) && (!q || p.judul.toLowerCase().includes(q))); return r.length ? `<div class="g3">${r.map(prCard).join('')}</div>` : empty(); };
V.prestasi = () => page('Prestasi Sekolah', 'Prestasi', 'Capaian siswa dan sekolah di berbagai tingkat.', `<div class="card" style="margin-bottom:1.5rem"><div class="cv"><canvas id="c-prestasi" role="img" aria-label="Grafik prestasi per tahun"></canvas></div></div>` + filters('prestasi', 'Cari prestasi…', [[uniq(S.d.prestasi, 'tahun'), 'Semua Tahun'], [['Sekolah', 'Kecamatan', 'Kabupaten', 'Provinsi', 'Nasional'], 'Semua Tingkat']]) + `<div id="l-prestasi">${FILL.prestasi('', '', '')}</div>`);
const grid = (a, ic) => `<div class="g3">${a.map((x, i) => `<article class="card pc ${PS[i % 4]}">${img(x.foto_url, x.nama, 'cap')}<div class="bodyc"><h3>${esc(x.nama)}</h3><p class="sm mut">${esc(x.deskripsi)}</p>${x.pembina ? `<p class="sm"><b>Pembina:</b> ${esc(x.pembina)}<br><b>Jadwal:</b> ${esc(x.jadwal)}</p>` : bdg(x.kondisi || '-', 'green')}</div></article>`).join('') || empty()}</div>`;
V.ekskul = () => page('Ekstrakurikuler', 'Ekstrakurikuler', 'Wadah pengembangan bakat dan minat siswa.', grid(S.d.ekskul));
V.fasilitas = () => page('Fasilitas Sekolah', 'Fasilitas', 'Sarana dan prasarana pendukung pembelajaran.', grid(S.d.fasilitas));
V.galeri = () => page('Galeri Kegiatan', 'Galeri', 'Dokumentasi kegiatan sekolah.', `<div class="g4">${S.d.galeri.map(g => `<button class="card pc" style="border:0;cursor:pointer;text-align:left" data-lb="${esc(g.foto_url)}" data-t="${esc(g.judul)}" aria-label="Perbesar ${esc(g.judul)}">${img(g.foto_url, g.judul, 'cap')}<div class="bodyc"><b>${esc(g.judul)}</b><div class="sm mut">${fmtD(g.tanggal_kegiatan)}</div></div></button>`).join('') || empty()}</div>`);
FILL.berita = q => { const r = S.d.berita.filter(b => !q || (b.judul + b.ringkasan).toLowerCase().includes(q)); return r.length ? `<div class="stack">${r.map(newsItem).join('')}</div>` : empty(); };
V.berita = () => page('Berita & Artikel Sekolah', 'Berita', 'Informasi terkini seputar kegiatan dan prestasi sekolah.', filters('berita', 'Cari berita…') + `<div id="l-berita">${FILL.berita('')}</div>`);
V.bd = id => { const b = S.d.berita.find(x => String(x.id) === String(id)); return b ? `<div class="wrap" style="max-width:820px"><div class="crumb"><a href="#" data-go="berita">Berita</a> / <b>Detail</b></div><h1>${esc(b.judul)}</h1><p class="mut sm">${fmtD(b.tanggal)} • ${esc(b.penulis)}</p>${b.foto_url ? img(b.foto_url, b.judul, 'cap') : ''}<p style="white-space:pre-line;margin-top:1rem">${esc(b.isi)}</p><a class="btn out" href="#" data-go="berita">← Kembali</a></div>` : page('Tidak ditemukan', 'Berita', '', empty()); };
FILL.dokumen = (q, f) => { const r = S.d.dokumen.filter(d => (!f || d.kategori === f) && (!q || d.judul.toLowerCase().includes(q))); return r.length ? `<div class="card tw"><table><thead><tr><th>Judul</th><th>Kategori</th><th>Tanggal</th><th>Unduh</th></tr></thead><tbody>${r.map(d => `<tr><td>${esc(d.judul)}</td><td>${bdg(d.kategori)}</td><td>${fmtD(d.tanggal)}</td><td>${d.file_url ? `<a class="btn out" target="_blank" rel="noopener" href="${esc(d.file_url)}">Unduh</a>` : '-'}</td></tr>`).join('')}</tbody></table></div>` : empty(); };
V.dokumen = () => page('Informasi Publik & Unduhan', 'Dokumen', 'Dokumen resmi sekolah yang dapat diunduh.', filters('dokumen', 'Cari dokumen…', [[uniq(S.d.dokumen, 'kategori'), 'Semua Kategori']]) + `<div id="l-dokumen">${FILL.dokumen('', '')}</div>`);
V.spmb = () => { const s = S.d.spmb[0], p = S.d.profil; if (!s) return page('SPMB', 'SPMB', 'Informasi SPMB belum tersedia.', empty()); return `<section class="hero" style="background:var(--navy);color:#fff;padding-bottom:5rem"><div class="wrap"><span class="pill">Seleksi Penerimaan Murid Baru</span><h1 style="color:#fff">${esc(s.judul)}</h1><p style="max-width:70ch;opacity:.9">${esc(s.keterangan)}</p></div></section><div class="wrap"><div class="card" style="margin-top:-3rem"><span class="bd green">Dibuka / Aktif</span> <span class="mut">Periode Pendaftaran:</span> <b>${esc(s.periode)}</b><div class="card" style="margin:1rem 0;background:var(--head);word-break:break-all"><i data-lucide="link"></i> ${esc(s.tautan)}</div><div class="row"><button class="btn out" data-copy="${esc(s.tautan)}"><i data-lucide="copy"></i>Salin Tautan</button><a class="btn gold" target="_blank" rel="noopener" href="${esc(s.tautan)}"><i data-lucide="external-link"></i>Buka Tautan</a></div></div><div class="card" style="margin:1.5rem 0"><h3>Bantuan & Kontak Panitia</h3><p>${esc(p.kontak)} • ${esc(p.email)}<br>${esc(p.jam_layanan)}</p></div></div>`; };
V.kontak = () => { const p = S.d.profil; return page('Layanan Kontak & Pengaduan', 'Kontak & Pengaduan', 'Sampaikan pertanyaan, saran, atau pengaduan Anda.', `<div class="g2"><div><form id="pf" class="card" novalidate><h2 style="font-size:26px">Sampaikan Pengaduan atau Pertanyaan</h2>
  <label class="fld">Nama Lengkap<input name="nama" autocomplete="name" placeholder="Masukkan nama lengkap Anda"><span class="err" data-e="nama"></span></label>
  <div class="g2 eq" style="gap:1rem"><label class="fld">Telepon / Email<input name="kontak" placeholder="0812xxxx / email@contoh.com"><span class="err" data-e="kontak"></span></label><label class="fld">Kategori<select name="kategori"><option>Umum</option><option>Saran</option><option>Fasilitas</option><option>Akademik</option><option>SPMB</option></select></label></div>
  <label class="fld">Pesan<textarea name="pesan" rows="5" placeholder="Tuliskan detail pengaduan, saran, atau pertanyaan Anda…"></textarea><span class="err" data-e="pesan"></span></label>
  <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><label class="chk"><input type="checkbox" name="human"> Saya bukan robot</label><span class="err" data-e="human"></span>
  <button class="btn gold block" id="pbtn">Kirim Pesan</button></form><div id="pres"></div></div>
  <div class="stack"><div class="card"><h3>Informasi Kontak Resmi</h3><p class="sm">${esc(p.alamat)}<br>${esc(p.kontak)}<br>${esc(p.email)}<br>${esc(p.jam_layanan)}</p></div><div class="card"><h3>Sudah mengirim pengaduan?</h3><p class="sm mut">Lihat status dan tanggapan sekolah dengan nomor referensi Anda.</p><a class="btn out" href="#" data-go="cek">Cek Status Pengaduan</a></div><div class="card"><h3>Peta Lokasi</h3>${mapEl(p.peta_url)}</div></div></div>`); };
V.cek = () => page('Cek Status Pengaduan', 'Cek Status', 'Masukkan nomor referensi dan telepon atau email yang Anda tulis saat mengirim pengaduan.', `<form id="cf" class="card" style="max-width:520px" novalidate><label class="fld">Nomor Referensi<input name="ref" placeholder="PGD-0001" autocomplete="off"><span class="err" data-e="ref"></span></label><label class="fld">Telepon / Email saat mengirim<input name="kontak" placeholder="0812xxxx / email@contoh.com" autocomplete="off"><span class="err" data-e="kontak"></span></label><button class="btn navy block" id="cbtn">Cek Status</button></form><div id="cres" style="max-width:520px" aria-live="polite"></div>`);
V.login = () => page('Login Admin', 'Login', 'Masuk ke Panel Admin SIMAS dengan email terdaftar.', `<form id="lf" class="card" style="max-width:420px"><label class="fld">Email<input name="email" type="email" autocomplete="username" required></label><label class="fld">Kata Sandi<input name="pw" type="password" autocomplete="current-password" required></label><span class="err" id="lerr"></span><button class="btn navy block" id="lbtn">Masuk</button></form>`);

const AFTER = {
  home: () => { $$('.runner').forEach(startRunner); startHero(); },
  siswa: () => chart('c-siswa', { type: 'bar', data: { labels: S.d.ringkasan.map(r => 'Kelas ' + r.kelas), datasets: [{ label: 'Laki-laki', data: S.d.ringkasan.map(r => r.l), backgroundColor: NAVY }, { label: 'Perempuan', data: S.d.ringkasan.map(r => r.p), backgroundColor: GOLD }] }, options: { scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } } } }),
  prestasi: () => { const ys = uniq(S.d.prestasi, 'tahun'), lv = ['Sekolah', 'Kecamatan', 'Kabupaten', 'Provinsi', 'Nasional'], col = ['#94a3b8', '#be185d', NAVY, BLUE, GOLD]; chart('c-prestasi', { type: 'bar', data: { labels: ys, datasets: lv.map((l, i) => ({ label: l, backgroundColor: col[i], data: ys.map(y => S.d.prestasi.filter(p => String(p.tahun) === String(y) && p.tingkat === l).length) })) }, options: { scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true, ticks: { precision: 0 } } } } }); }
};

/* Bangunkan backend saat halaman login dibuka, agar tidak lambat saat tombol Masuk ditekan */
AFTER.login = () => { fetch(GAS_URL + '?action=getStat').catch(() => {}); };

/* ===== Pengaduan & login ===== */
function sendPengaduan(f) {
  const v = Object.fromEntries(new FormData(f)), E = {};
  if (!v.nama || v.nama.trim().length < 2) E.nama = 'Nama wajib diisi.';
  if (!v.kontak || v.kontak.trim().length < 5) E.kontak = 'Isi telepon atau email yang dapat dihubungi.';
  if (!v.pesan || v.pesan.trim().length < 10) E.pesan = 'Pesan minimal 10 karakter.';
  if (!v.human) E.human = 'Centang kotak verifikasi.';
  $$('[data-e]', f).forEach(e => e.textContent = E[e.dataset.e] || '');
  if (Object.keys(E).length) return toast('Gagal Mengirim Pengaduan', 'Mohon lengkapi data yang diminta.', 'err');
  const b = $('#pbtn'); b.disabled = true; b.textContent = 'Mengirim…';
  run('submitPengaduan', v).then(r => {
    b.disabled = false; b.textContent = 'Kirim Pesan';
    if (!r.success) return toast('Gagal Mengirim Pengaduan', r.message, 'err');
    f.reset(); $('#pres').innerHTML = `<div class="card okbox"><h3>Pengaduan Berhasil Dikirim</h3><p>Nomor Referensi: <b style="color:var(--blue)">#${esc(r.data.ref)}</b></p><p class="sm mut">Simpan nomor ini. Status dan tanggapan sekolah dapat dilihat di <a href="#" data-go="cek">Cek Status Pengaduan</a> dengan memasukkan nomor referensi dan kontak Anda.</p></div>`;
  }).catch(e => { b.disabled = false; b.textContent = 'Kirim Pesan'; toast('Koneksi gagal', e.message, 'err'); });
}
function cekStatus(f) {
  const v = Object.fromEntries(new FormData(f)), E = {};
  if (!/^PGD-\d{4,}$/i.test((v.ref || '').trim())) E.ref = 'Tulis nomor seperti PGD-0001.';
  if (!v.kontak || v.kontak.trim().length < 5) E.kontak = 'Isi telepon atau email yang Anda tulis saat mengirim.';
  $$('[data-e]', f).forEach(e => e.textContent = E[e.dataset.e] || '');
  if (Object.keys(E).length) return;
  const b = $('#cbtn'), out = h => $('#cres').innerHTML = h; b.disabled = true; b.textContent = 'Memeriksa…';
  run('cekPengaduan', v.ref, v.kontak).then(r => {
    b.disabled = false; b.textContent = 'Cek Status';
    if (!r.success) return out(`<div class="card" style="margin-top:1rem;border-left:4px solid var(--er)"><b>${esc(r.message)}</b></div>`);
    const d = r.data;
    out(`<div class="card okbox"><h3>${esc(d.id)} ${bdg(d.status)}</h3><p class="sm mut">Dikirim ${fmtD(d.tanggal)} • Kategori ${esc(d.kategori)}</p><h3>Tanggapan Sekolah</h3><p style="white-space:pre-line">${d.tanggapan ? esc(d.tanggapan) : 'Belum ada tanggapan. Pengaduan Anda sudah kami terima dan sedang ditindaklanjuti.'}</p></div>`);
  }).catch(e => { b.disabled = false; b.textContent = 'Cek Status'; toast('Koneksi gagal', e.message, 'err'); });
}
function doLogin(f) {
  const v = Object.fromEntries(new FormData(f)), b = $('#lbtn'); b.disabled = true; b.textContent = 'Memeriksa…';
  run('login', v.email, v.pw).then(r => {
    b.disabled = false; b.textContent = 'Masuk';
    if (!r.success) { $('#lerr').textContent = r.message; return; }
    S.tok = r.data.token; S.user = r.data.user; S.A = r.data.boot; f.reset(); admEnter(); // data panel ikut dalam 1 panggilan
  }).catch(e => { b.disabled = false; b.textContent = 'Masuk'; $('#lerr').textContent = 'Koneksi gagal: ' + e.message; });
}

/* ===== Panel Admin (semua data di memori → pindah menu 0 ms) ===== */
const MENU = [['dash', 'Dasbor', 'layout-dashboard'], ['Profil', 'Profil Sekolah', 'school'], ['Berita', 'Berita & Artikel', 'newspaper'], ['Pengumuman', 'Pengumuman', 'megaphone'], ['Agenda', 'Agenda', 'calendar'], ['Prestasi', 'Prestasi', 'trophy'], ['Ekstrakurikuler', 'Ekstrakurikuler', 'volleyball'], ['Fasilitas', 'Fasilitas', 'building-2'], ['GuruStaf', 'Data Guru', 'contact'], ['DataSiswa', 'Data Siswa', 'users'], ['Alumni', 'Alumni', 'graduation-cap'], ['Galeri', 'Galeri', 'images'], ['Dokumen', 'Dokumen', 'file-text'], ['SPMB', 'Tautan SPMB', 'link'], ['Pengaduan', 'Pengaduan', 'message-square-warning'], ['Statistik', 'Laporan Pengunjung', 'bar-chart-3'], ['Pengguna', 'Pengguna & Peran', 'user-cog'], ['LogAktivitas', 'Log Aktivitas', 'history']];
const LBL = {}; MENU.forEach(m => LBL[m[0]] = m[1]);
const LONG = ['sambutan', 'tanggapan', 'isi', 'sejarah', 'misi', 'visi', 'pesan', 'ringkasan', 'deskripsi', 'keterangan'];
const ENUM = { 'Galeri.tampil_hero': ['Tidak', 'Ya'], 'Berita.kategori': ['Umum', 'Kegiatan', 'Prestasi', 'Akademik', 'Pengumuman'], 'GuruStaf.kategori': ['Otomatis (dari jabatan)', 'Pimpinan', 'Guru Mata Pelajaran', 'Staf Tata Usaha'], 'Berita.status': ['Tayang', 'Draf'], status_tayang: ['Tayang', 'Draf'], 'Pengaduan.status': ['Baru', 'Diproses', 'Selesai'], 'DataSiswa.status_aktif': ['Aktif', 'Lulus', 'Pindah'], 'Pengguna.status_aktif': ['Aktif', 'Nonaktif'], tampil_publik: ['Ya', 'Tidak'], izin_tampil: ['Ya', 'Tidak'], peran: ['Admin', 'Guru', 'Dinas'], jenis_kelamin: ['Laki-laki', 'Perempuan'], tingkat: ['Sekolah', 'Kecamatan', 'Kabupaten', 'Provinsi', 'Nasional'], kondisi: ['Baik', 'Cukup', 'Perlu Perbaikan'], target: ['Umum', 'Siswa', 'Orang Tua', 'Guru'] };
const FOLDER = { Berita: 'Foto Berita', Galeri: 'Galeri', GuruStaf: 'Foto Guru', Fasilitas: 'Fasilitas', Prestasi: 'Prestasi', Dokumen: 'Dokumen Publik', Alumni: 'Alumni' };
const LBLX = { tagline: 'Tagline Beranda (di bawah nama sekolah)', tampil_hero: 'Tampilkan di Slider Beranda', akreditasi: 'Akreditasi Sekolah (mis. A, B, C)', judul_sambutan: 'Judul Sambutan (opsional)', foto_url: 'Foto', kepala_sekolah: 'Nama Kepala Sekolah', foto_kepsek_url: 'Foto Kepala Sekolah', sambutan: 'Sambutan Kepala Sekolah', logo_url: 'Logo Sekolah', peta_url: 'Peta (URL sematan Google Maps)', npsn: 'NPSN' };
const lbl = c => LBLX[c] || c.replace(/_/g, ' ').replace(/\b\w/g, x => x.toUpperCase());
function admEnter() {
  pubMode(false);
  $('#pub').hidden = true; $('#adm').hidden = false; $('#who').textContent = S.user.nama + ' • ' + S.user.peran;
  $('#side').innerHTML = `<div class="sb"><span class="logo">${LOGO}</span><div><b>SIMAS</b><small>SDN 010 Bintan Timur</small></div></div><nav>${MENU.filter(m => m[0] === 'dash' || S.A.data[m[0]]).map(m => `<a href="#" data-a="${m[0]}"><i data-lucide="${m[2]}"></i>${m[1]}</a>`).join('')}</nav><div class="sf"><a href="#" data-pubview><i data-lucide="globe"></i>Lihat Website Publik</a><a href="#" data-logout><i data-lucide="log-out"></i>Keluar</a></div>`;
  admGo('dash');
}
function admGo(n) {
  S.av = n; T.q = ''; T.pg = 1; $('#adm').classList.remove('open');
  $$('#side [data-a]').forEach(a => a.classList.toggle('on', a.dataset.a === n));
  $('#att').textContent = LBL[n] || 'Dasbor'; $('#abc').textContent = 'SIMAS Admin' + (n === 'dash' ? '' : ' / ' + LBL[n]);
  admRender(); scrollTo(0, 0);
}
function admRender() { const n = S.av; n === 'dash' ? dash() : n === 'Profil' ? profilForm() : n === 'Statistik' ? statView() : table(n); icons(); }
function dash() {
  const D = S.A.data, st = D.Statistik || [], last = st[st.length - 1] || {}, sis = (D.DataSiswa || []).filter(s => s.status_aktif === 'Aktif'), pg = D.Pengaduan || [];
  const k = [['Total Berita', (D.Berita || []).length, D.Berita], ['Total Prestasi', (D.Prestasi || []).length, D.Prestasi], ['Pengaduan Baru', pg.filter(p => p.status === 'Baru').length, D.Pengaduan], ['Siswa Aktif', sis.length, D.DataSiswa], ['Pengunjung Hari Ini', last.jumlah_kunjungan || 0, D.Statistik]].filter(x => x[2]);
  const a7 = st.slice(-7).reduce((a, x) => a + (+x.jumlah_kunjungan || 0), 0), p7 = st.slice(-14, -7).reduce((a, x) => a + (+x.jumlah_kunjungan || 0), 0);
  const tr = p7 ? Math.round((a7 - p7) / p7 * 100) : null, bk = {}; sis.forEach(s => { const c = String(s.kelas).replace(/\D/g, '')[0]; bk[c] = (bk[c] || 0) + 1; });
  const mx = Math.max(1, ...Object.values(bk)), baru = pg.filter(p => p.status === 'Baru').length;
  const ins = [tr === null ? 'Data kunjungan belum cukup untuk membandingkan minggu ini.' : `Kunjungan 7 hari terakhir ${tr >= 0 ? 'naik' : 'turun'} ${Math.abs(tr)}% dibanding pekan sebelumnya (${a7} vs ${p7}).`, D.Pengaduan ? (baru ? `Ada ${baru} pengaduan baru yang perlu ditindaklanjuti.` : 'Semua pengaduan sudah ditangani.') : '', sis.length ? `Kelas terbanyak: Kelas ${Object.keys(bk).sort((a, b) => bk[b] - bk[a])[0]} (${mx} siswa).` : ''].filter(Boolean);
  $('#aview').innerHTML = `<div class="kpi">${k.map(x => `<div class="card"><span class="mut sm">${x[0]}</span><b>${fmtN(x[1])}</b></div>`).join('')}</div>
  <div class="card insight" style="margin-bottom:1rem"><b><i data-lucide="sparkles"></i> Insight Otomatis</b><ul style="margin:.4rem 0 0">${ins.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>
  <div class="g2 eq">${D.Statistik ? `<div class="card"><h3>Pengunjung 30 Hari Terakhir</h3><div class="cv"><canvas id="c-vis" role="img" aria-label="Grafik pengunjung 30 hari"></canvas></div></div>` : ''}${D.DataSiswa ? `<div class="card"><h3>Siswa per Kelas</h3>${Object.keys(bk).sort().map(c => `<div class="row" style="justify-content:space-between"><b>Kelas ${c}</b><span>${bk[c]} siswa</span></div><div class="bar"><i style="width:${bk[c] / mx * 100}%"></i></div>`).join('')}</div>` : ''}</div>
  ${D.Pengaduan ? `<div class="card tw" style="margin-top:1rem"><h3 style="padding:1rem 1rem 0">Pengaduan Terbaru</h3><table><thead><tr><th>Pelapor</th><th>Kategori</th><th>Pesan</th><th>Status</th></tr></thead><tbody>${pg.slice(-5).reverse().map(p => `<tr><td>${esc(p.nama)}</td><td>${esc(p.kategori)}</td><td>${esc(p.pesan)}</td><td>${bdg(p.status)}</td></tr>`).join('') || '<tr><td colspan="4" class="tc mut">Belum ada.</td></tr>'}</tbody></table></div>` : ''}`;
  if (D.Statistik) { const s = st.slice(-30); chart('c-vis', { type: 'line', data: { labels: s.map(x => String(x.tanggal).slice(5)), datasets: [{ label: 'Kunjungan', data: s.map(x => x.jumlah_kunjungan), borderColor: NAVY, backgroundColor: 'rgba(29,78,216,.1)', fill: true, tension: .3 }, { label: 'Unik', data: s.map(x => x.jumlah_pengunjung_unik), borderColor: GOLD, tension: .3 }] }, options: { scales: { y: { beginAtZero: true } } } }); }
}
function statView() { const st = S.A.data.Statistik; $('#aview').innerHTML = `<div class="card" style="margin-bottom:1rem"><div class="cv"><canvas id="c-vis"></canvas></div></div>` + tableHtml('Statistik', st.slice().reverse(), false, 'Statistik'); const s = st.slice(-30); chart('c-vis', { type: 'line', data: { labels: s.map(x => String(x.tanggal).slice(5)), datasets: [{ label: 'Kunjungan', data: s.map(x => x.jumlah_kunjungan), borderColor: NAVY, tension: .3 }] }, options: { scales: { y: { beginAtZero: true } } } }); }
const shown = n => S.A.schema[n].filter(c => c !== 'id' && c !== 'hash' && !LONG.includes(c) && !c.endsWith('_url')).slice(0, 5);
const cell = (c, v) => ['status', 'status_aktif', 'status_tayang'].includes(c) ? bdg(v) : esc(String(v == null ? '' : v).slice(0, 70));
function tableHtml(n, rows, w) { const k = S.A.schema[n][0], cs = shown(n); return `<div class="card tw"><table><thead><tr>${cs.map(c => `<th>${lbl(c)}</th>`).join('')}${w ? '<th>Aksi</th>' : ''}</tr></thead><tbody>${rows.map(r => `<tr>${cs.map(c => `<td>${cell(c, r[c])}</td>`).join('')}${w ? `<td class="act"><button class="ib" data-edit="${esc(r[k])}" aria-label="Ubah"><i data-lucide="pencil"></i></button><button class="ib" data-del="${esc(r[k])}" aria-label="Hapus"><i data-lucide="trash-2"></i></button></td>` : ''}</tr>`).join('') || `<tr><td colspan="9" class="tc mut">Belum ada data.</td></tr>`}</tbody></table></div>`; }
function table(n) {
  const q = T.q.toLowerCase(), all = S.A.data[n] || [], rows = all.filter(r => !q || Object.values(r).join(' ').toLowerCase().includes(q)), per = 10, pages = Math.max(1, Math.ceil(rows.length / per)), w = S.A.writable.includes(n);
  T.pg = Math.min(T.pg, pages);
  $('#aview').innerHTML = `<div class="card tb2"><label class="fld grow"><span>Cari</span><input id="aq" value="${esc(T.q)}" placeholder="Ketik untuk mencari…"></label><div class="row">${n === 'DataSiswa' && w ? '<button class="btn out" data-imp>Impor CSV</button>' : ''}<button class="btn out" data-exp>Ekspor Excel</button><button class="btn out" data-print>Unduh PDF</button>${w ? '<button class="btn gold" data-add>+ Tambah</button>' : ''}</div></div>${tableHtml(n, rows.slice((T.pg - 1) * per, T.pg * per), w)}<div class="pager">${Array.from({ length: pages }, (_, i) => `<button class="${i + 1 === T.pg ? 'on' : ''}" data-pg="${i + 1}" aria-label="Halaman ${i + 1}">${i + 1}</button>`).join('')}</div><p class="mut sm tc">${rows.length} data${n === 'DataSiswa' ? ' • Data terbatas, hanya untuk Admin dan Guru. Jangan dibagikan.' : ''}</p>`;
}
function fieldHtml(n, c, v) {
  const L = lbl(c), en = ENUM[n + '.' + c] || ENUM[c];
  if (en) return `<label class="fld">${L}<select name="${c}">${en.map(o => `<option ${o == v ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
  if (LONG.includes(c)) return `<label class="fld">${L}<textarea name="${c}" rows="4">${esc(v)}</textarea></label>`;
  if (c.endsWith('_url')) return `<label class="fld">${L}<input name="${c}" value="${esc(v)}" placeholder="https://… atau unggah berkas"><input type="file" accept="image/*,.pdf" data-up="${c}" data-f="${esc(FOLDER[n] || 'Galeri')}" aria-label="Unggah ${L}"></label>`;
  return `<label class="fld">${L}<input name="${c}" ${/tanggal/.test(c) ? 'type="date"' : ''} value="${esc(v)}" ${n === 'Pengguna' && c === 'email' && v ? 'readonly' : ''} ${['judul', 'nama'].includes(c) ? 'required' : ''}></label>`;
}
const waBox = key => `<div class="card insight" style="margin-bottom:1rem"><b>Balas pengirim</b><p class="sm" style="margin:.3rem 0 .6rem">Tulis <b>Tanggapan</b> di atas, lalu kirim lewat tombol ini (WhatsApp bila kontak berupa nomor, Email bila berupa alamat email). Tanggapan juga dapat dibaca pengirim di halaman Cek Status Pengaduan, jadi jangan menulis data pribadi. Setelah itu klik <b>Simpan</b>.</p><button type="button" class="btn out" data-wa="${esc(key)}">Balas via WhatsApp / Email</button></div>`;
function waReply(key) {
  const rec = S.A.data.Pengaduan.find(r => String(r.id) === String(key)), f = $('#mf'); if (!rec || !f) return;
  const t = (f.elements.tanggapan.value || '').trim(), k = String(f.elements.kontak.value || rec.kontak || '').trim();
  if (!t) return toast('Tanggapan masih kosong', 'Tulis tanggapan terlebih dahulu.', 'err');
  const site = location.origin + location.pathname, nm = (S.d && S.d.profil && S.d.profil.nama_sekolah) || 'sekolah';
  const msg = `Yth. ${rec.nama},\n\nTerkait pengaduan ${rec.id} kepada ${nm}:\n\n${t}\n\nStatus pengaduan juga dapat dicek di ${site} (menu Cek Status Pengaduan, nomor ${rec.id}).\n\nTerima kasih.`;
  if (k.indexOf('@') > -1) { location.href = 'mailto:' + k + '?subject=' + encodeURIComponent('Tanggapan pengaduan ' + rec.id) + '&body=' + encodeURIComponent(msg); return; }
  let d = k.replace(/\D/g, ''); if (d.indexOf('0') === 0) d = '62' + d.slice(1); else if (d.indexOf('8') === 0) d = '62' + d;
  if (d.length < 10) return toast('Nomor tidak valid', 'Kontak pengirim bukan nomor telepon atau email yang valid.', 'err');
  window.open('https://wa.me/' + d + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
}
function formHtml(n, rec, key) { return S.A.schema[n].filter(c => c !== 'id' && c !== 'hash').map(c => fieldHtml(n, c, rec[c] == null ? '' : rec[c])).join('') + (n === 'Pengguna' ? `<label class="fld">Kata Sandi${key != null ? ' (kosongkan jika tidak diubah)' : ''}<input name="password" type="password" autocomplete="new-password"></label>` : '') + (n === 'Pengaduan' && key != null ? waBox(key) : ''); }
function form(n, key) {
  const k = S.A.schema[n][0], rec = key != null ? S.A.data[n].find(r => String(r[k]) === String(key)) || {} : {};
  modal((key != null ? 'Ubah ' : 'Tambah ') + LBL[n], `<form id="mf">${formHtml(n, rec, key)}<div class="row end"><button type="button" class="btn out" data-close>Batal</button><button class="btn gold">Simpan</button></div></form>`);
  $('#mf').onsubmit = ev => { ev.preventDefault(); save(n, Object.fromEntries(new FormData(ev.target)), key); };
}
function profilForm() {
  const rec = S.A.data.Profil[0] || {};
  $('#aview').innerHTML = `<form id="pfm" class="card" style="max-width:820px">${formHtml('Profil', rec)}<div class="row end"><button class="btn gold">Simpan Semua Perubahan</button></div></form>`;
  $('#pfm').onsubmit = ev => { ev.preventDefault(); save('Profil', Object.fromEntries(new FormData(ev.target)), 'x'); };
}
/* Optimistic UI: DOM & memori diperbarui dulu, server menyusul di latar belakang; rollback bila gagal */
function save(n, rec, key) {
  const A = S.A, list = A.data[n], k = A.schema[n][0];
  if (k === 'id') rec.id = key != null ? key : uid();
  if (n === 'Pengguna' && rec.email) rec.email = rec.email.toLowerCase();
  const idx = n === 'Profil' ? 0 : list.findIndex(r => String(r[k]) === String(rec[k])), old = idx >= 0 ? list[idx] : null;
  const nr = Object.assign({}, old || {}, rec); delete nr.password;
  if (idx >= 0) list[idx] = nr; else list.unshift(nr);
  closeModal(); admRender(); toast('Perubahan Berhasil Disimpan', 'Data diperbarui.');
  run('adminSave', S.tok, n, rec).then(r => {
    if (!r.success) throw r; pubDirty(n);
  }).catch(r => {
    if (old) list[list.indexOf(nr)] = old; else list.splice(list.indexOf(nr), 1);
    admRender(); toast('Gagal Menyimpan Perubahan', (r && r.message) || 'Koneksi bermasalah.', 'err'); if (r && r.redirect === 'login') logout();
  });
}
function del(n, key) {
  const list = S.A.data[n], k = S.A.schema[n][0], i = list.findIndex(r => String(r[k]) === String(key)); if (i < 0) return;
  ask('Hapus data ini? Tindakan tidak dapat dibatalkan.', () => {
    const old = list.splice(i, 1)[0]; admRender(); toast('Terhapus', 'Data dihapus.');
    run('adminDelete', S.tok, n, key).then(r => { if (!r.success) throw r; pubDirty(n); }).catch(r => { list.splice(i, 0, old); admRender(); toast('Gagal Menghapus', (r && r.message) || 'Koneksi bermasalah.', 'err'); });
  });
}
let pd; function pubDirty(n) { if (['DataSiswa', 'Pengaduan', 'Statistik', 'Pengguna', 'LogAktivitas'].includes(n) && n !== 'DataSiswa') return; clearTimeout(pd); pd = setTimeout(() => run('getPublic').then(setPub).catch(() => {}), 1500); }
function importModal() {
  modal('Impor Data Siswa (CSV)', `<p class="sm mut">Kolom: <b>nama, kelas, jenis_kelamin, tahun_ajaran, status_aktif</b>. Baris pertama (header) otomatis dilewati.</p><input type="file" id="csvf" accept=".csv,text/csv"><div id="csvp" class="sm mut" style="margin:.75rem 0"></div><div class="row end"><button class="btn out" data-close>Batal</button><button class="btn gold" id="csvgo" disabled>Impor</button></div>`);
  let rows = [];
  $('#csvf').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { rows = r.result.split(/\r?\n/).filter(Boolean).slice(1).map(l => l.split(/[,;]/).map(x => x.replace(/^"|"$/g, '').trim())); $('#csvp').textContent = rows.length + ' baris siap diimpor.'; $('#csvgo').disabled = !rows.length; }; r.readAsText(f); };
  $('#csvgo').onclick = () => { $('#csvgo').disabled = true; run('importSiswa', S.tok, rows).then(r => { if (!r.success) return toast('Gagal Impor', r.message, 'err'); S.A.data.DataSiswa.unshift(...r.data); closeModal(); admRender(); toast('Impor Berhasil', r.message); }).catch(e => toast('Gagal Impor', e.message, 'err')); };
}
function compress(file) { return new Promise(res => { if (!/^image\/(jpeg|png|webp)/.test(file.type)) { const r = new FileReader(); r.onload = () => res({ url: r.result, mime: file.type }); return r.readAsDataURL(file); } const im = new Image(); im.onload = () => { const s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res({ url: c.toDataURL('image/jpeg', .8), mime: 'image/jpeg' }); }; im.src = URL.createObjectURL(file); }); }
function upload(inp) {
  const f = inp.files[0]; if (!f) return; const t = inp.previousElementSibling, sb = $('#mf .btn.gold'); t.disabled = true; toast('Mengunggah…', f.name + ' (mohon tunggu, jangan klik Simpan dulu)');
  if (sb) { sb.disabled = true; sb.textContent = 'Mengunggah…'; }
  const done = () => { t.disabled = false; if (sb) { sb.disabled = false; sb.textContent = 'Simpan'; } };
  compress(f).then(c => run('uploadFile', S.tok, inp.dataset.f, c.url, f.name, c.mime)).then(r => { done(); if (!r.success) return toast('Gagal Unggah', r.message, 'err'); t.value = r.data.url; toast('Berhasil', 'Berkas terunggah. Sekarang klik Simpan.'); }).catch(e => { done(); toast('Gagal Unggah', e.message, 'err'); });
}
function logout() { if (S.tok) run('logout', S.tok).catch(() => {}); S.tok = null; S.A = null; S.user = null; $('#adm').hidden = true; $('#pub').hidden = false; pubMode(true); go('home'); }

/* ===== Event global (delegasi) ===== */
document.addEventListener('click', e => {
  const t = e.target, c = s => t.closest(s);
  let x;
  if ((x = c('[data-go]'))) { e.preventDefault(); return go(x.dataset.go, x.dataset.arg); }
  if (c('[data-burger]')) return $('#menu').classList.toggle('open');
  if ((x = c('[data-grp]'))) { e.preventDefault(); return; }
  if (c('[data-pubtheme]')) { const h = document.documentElement, n = h.dataset.theme === 'dark' ? 'light' : 'dark'; h.dataset.theme = n; try { localStorage.setItem('simas_pubtheme', n); } catch (er) {} return; }
  if (c('[data-theme-toggle]')) return setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  if (c('[data-close]') || t.id === 'modal') return closeModal();
  if ((x = c('[data-copy]'))) return copyText(x.dataset.copy);
  if ((x = c('[data-lb]'))) return modal(x.dataset.t, `<img class="big" src="${esc(x.dataset.lb)}" alt="${esc(x.dataset.t)}">`);
  if (c('[data-print]')) return window.print();
  if (c('[data-exps]')) return csv('ringkasan-siswa', S.d.ringkasan, ['kelas', 'l', 'p', 'total']);
  if ((x = c('[data-a]'))) { e.preventDefault(); return admGo(x.dataset.a); }
  if (c('[data-aside]')) return $('#adm').classList.toggle('open');
  if (c('[data-pubview]')) { e.preventDefault(); $('#adm').hidden = true; $('#pub').hidden = false; pubMode(true); return go('home'); }
  if (c('[data-logout]')) { e.preventDefault(); return logout(); }
  if (c('[data-add]')) return form(S.av);
  if ((x = c('[data-edit]'))) return form(S.av, x.dataset.edit);
  if ((x = c('[data-del]'))) return del(S.av, x.dataset.del);
  if ((x = c('[data-pg]'))) { T.pg = +x.dataset.pg; return table(S.av), icons(); }
  if (c('[data-exp]')) return csv(S.av, S.A.data[S.av], shown(S.av));
  if (c('[data-imp]')) return importModal();
  if ((x = c('[data-tab]'))) { $$('.tab').forEach(b => b.classList.toggle('on', b === x)); $('#f-guru').value = x.dataset.tab; return flt('guru'); }
  if ((x = c('[data-run]'))) { const r = $('#' + (x.dataset.for || 'runner')); if (r) { r.dispatchEvent(new Event('nudge')); r.scrollBy({ left: +x.dataset.run * 320, behavior: 'smooth' }); } return; }
  if ((x = c('[data-scroll]'))) { e.preventDefault(); const s = document.getElementById(x.dataset.scroll); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (c('[data-closenote]')) { const n = $('#hnote'); if (n) n.remove(); try { sessionStorage.simas_note = '1'; } catch (er) {} return; }
  if ((x = c('[data-hs]'))) { const h = $('.hero3'); if (h && h._show) h._show(+x.dataset.hs); return; }
  if ((x = c('[data-more]'))) { const s = $('#sbt'); s.classList.toggle('open'); x.textContent = s.classList.contains('open') ? 'Tutup' : 'Baca selengkapnya'; return; }
  if ((x = c('[data-wa]'))) return waReply(x.dataset.wa);
});
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.id === 'pf') sendPengaduan(f); else if (f.id === 'lf') doLogin(f); else if (f.id === 'cf') cekStatus(f); });
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.up) upload(e.target); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });
let tm; document.addEventListener('input', e => {
  const t = e.target, k = t.dataset && t.dataset.k;
  if (k) { clearTimeout(tm); tm = setTimeout(() => flt(k), t.tagName === 'SELECT' ? 0 : 300); }
  else if (t.id === 'aq') { T.q = t.value; clearTimeout(tm); tm = setTimeout(() => { T.pg = 1; table(S.av); icons(); const i = $('#aq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 300); }
});

/* ===== Start: render instan dari cache lokal, lalu segarkan dari GAS di latar belakang ===== */
function setPub(d, first) {
  if (!d || d.error) return; S.d = d;
  try { localStorage.setItem('simas_pub', JSON.stringify(d)); } catch (e) {}
  if (first) { chrome(); hashGo(); } else rebuild();
}
function hashGo() {
  if (!S.d || !$('#adm').hidden) return;
  const h = location.hash.slice(1).split('/'); go(V[h[0]] ? h[0] : 'home', h[1] ? decodeURIComponent(h[1]) : null, true);
}
addEventListener('popstate', hashGo);
(function () {
  if (typeof GAS_URL === 'undefined' || /PASTE|XXXX/.test(GAS_URL)) { $('#view').innerHTML = '<div class="wrap"><p class="card tc">GAS_URL belum diisi. Buka js/config.js dan tempel URL deployment Web App.</p></div>'; return; }
  let d = null; try { d = JSON.parse(localStorage.getItem('simas_pub')); } catch (e) { }
  if (d && !d.error) setPub(d, true);
  run('getPublic').then(n => {
    if (!S.d) return setPub(n, true);
    const a = Object.assign({}, n, { stat: 0 }), b = Object.assign({}, S.d, { stat: 0 });
    if (JSON.stringify(a) !== JSON.stringify(b)) setPub(n);
    else { S.d.stat = n.stat; try { localStorage.setItem('simas_pub', JSON.stringify(S.d)); } catch (e) {} chrome(); }
  }).catch(e => { if (!S.d) $('#view').innerHTML = '<div class="wrap"><p class="card tc">Gagal memuat data: ' + esc(e.message) + '. Muat ulang halaman.</p></div>'; });
  try { if (!sessionStorage.simas_ping) { sessionStorage.simas_ping = 1; let t = localStorage.simas_tok; if (!t) t = localStorage.simas_tok = uid() + uid(); run('ping', t).catch(() => {}); } } catch (e) {}
})();
