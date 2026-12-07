 /* ==========================================
   1. PENGATURAN AWAL
   ========================================== */
const navbar = document.querySelector('.navbar');
const tombolMenu = document.querySelector('.navbar__tombol');
const menuUtama = document.querySelector('#menu-utama');
const hero = document.querySelector('.hero');
const kanvas = document.querySelector('.hero__api');

// Cek apakah pengguna mematikan animasi di perangkatnya
const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ==========================================
   2. NAVBAR SAAT SCROLL
   ========================================== */
function aturNavbar() {
    // Navbar jadi solid setelah halaman digulir sedikit
    navbar.classList.toggle('menempel', window.scrollY > 40);
}

window.addEventListener('scroll', aturNavbar, { passive: true });
aturNavbar();


/* ==========================================
   3. MENU HP
   ========================================== */
function bukaTutupMenu(buka) {
    menuUtama.classList.toggle('terbuka', buka);
    tombolMenu.setAttribute('aria-expanded', buka);
    tombolMenu.setAttribute('aria-label', buka ? 'Tutup menu' : 'Buka menu');
}

// Tombol hamburger ditekan
tombolMenu.addEventListener('click', function () {
    bukaTutupMenu(!menuUtama.classList.contains('terbuka'));
});

// Tutup menu setelah salah satu tautan dipilih
menuUtama.querySelectorAll('a').forEach(function (tautan) {
    tautan.addEventListener('click', function () {
        bukaTutupMenu(false);
    });
});

// Tutup menu dengan tombol Esc
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        bukaTutupMenu(false);
    }
});

// Tutup menu saat klik di luar navbar
document.addEventListener('click', function (e) {
    if (!navbar.contains(e.target)) {
        bukaTutupMenu(false);
    }
});


/* ==========================================
   4. PERCIKAN BARA API DI HERO
   ========================================== */
if (kanvas && !kurangiGerak) {
    const ctx = kanvas.getContext('2d');
    let lebar = 0;
    let tinggi = 0;
    let bara = [];
    let sedangTampil = true;

    // Membuat satu percikan dengan ukuran, kecepatan, dan warna acak
    function buatBara(dariBawah) {
        return {
            x: Math.random() * lebar,
            y: dariBawah ? tinggi + 10 : Math.random() * tinggi,
            radius: 0.8 + Math.random() * 2.2,
            kecepatan: 0.3 + Math.random() * 0.9,
            goyang: Math.random() * Math.PI * 2,
            warna: 15 + Math.random() * 30
        };
    }

    // Menyesuaikan ukuran kanvas dengan ukuran hero
    function ukurKanvas() {
        const rasio = window.devicePixelRatio || 1;
        lebar = hero.clientWidth;
        tinggi = hero.clientHeight;
        kanvas.width = lebar * rasio;
        kanvas.height = tinggi * rasio;
        ctx.setTransform(rasio, 0, 0, rasio, 0, 0);

        // Jumlah percikan menyesuaikan lebar layar (maksimal 70)
        const jumlah = Math.min(70, Math.round(lebar / 18));
        bara = [];
        for (let i = 0; i < jumlah; i++) {
            bara.push(buatBara(false));
        }
    }

    // Menggambar dan menggerakkan semua percikan
    function gambar() {
        ctx.clearRect(0, 0, lebar, tinggi);

        bara.forEach(function (b, i) {
            b.y -= b.kecepatan;
            b.goyang += 0.02;
            b.x += Math.sin(b.goyang) * 0.4;

            // Percikan makin pudar saat naik ke atas
            const alpha = Math.max(0, b.y / tinggi);

            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'hsla(' + b.warna + ', 100%, 60%, ' + alpha + ')';
            ctx.fill();

            // Percikan yang sudah hilang diganti yang baru dari bawah
            if (b.y < -10) {
                bara[i] = buatBara(true);
            }
        });

        if (sedangTampil) {
            requestAnimationFrame(gambar);
        }
    }

    // Hentikan animasi saat hero tidak terlihat supaya hemat baterai
    const pengamat = new IntersectionObserver(function (daftar) {
        const tampilSebelumnya = sedangTampil;
        sedangTampil = daftar[0].isIntersecting;

        if (sedangTampil && !tampilSebelumnya) {
            requestAnimationFrame(gambar);
        }
    });

    window.addEventListener('resize', ukurKanvas);
    ukurKanvas();
    pengamat.observe(hero);
    requestAnimationFrame(gambar);
}

/* ==========================================
   5. MENU AKTIF SAAT SCROLL
   ========================================== */
const tautanMenu = document.querySelectorAll('.navbar__menu a');

tautanMenu.forEach(function (tautan) {
    const bagian = document.querySelector(tautan.getAttribute('href'));

    // Lewati menu yang bagiannya belum dibuat
    if (!bagian) {
        return;
    }

    const pengamat = new IntersectionObserver(function (daftar) {
        if (daftar[0].isIntersecting) {
            tautanMenu.forEach(function (t) {
                t.classList.remove('aktif');
            });
            tautan.classList.add('aktif');
        }
    }, { rootMargin: '-40% 0px -55% 0px' });

    pengamat.observe(bagian);
});

/* ==========================================
   6. KARTU MENU MUNCUL SAAT DI-SCROLL
   ========================================== */
const kartuMenu = document.querySelectorAll('.kartu-menu, .butir-menu');

if (kartuMenu.length && !kurangiGerak && 'IntersectionObserver' in window) {
    // Kelas ini membuat kartu tersembunyi dulu, hanya aktif kalau JavaScript jalan
    document.documentElement.classList.add('js-aktif');

    const pengamatKartu = new IntersectionObserver(function (daftar, pengamat) {
        daftar.forEach(function (entri) {
            if (entri.isIntersecting) {
                entri.target.classList.add('muncul');
                pengamat.unobserve(entri.target);

                // Hapus jeda setelah muncul supaya efek hover tetap langsung
                setTimeout(function () {
                    entri.target.style.transitionDelay = '0s';
                }, 1200);
            }
        });
    }, { threshold: 0.2 });

    kartuMenu.forEach(function (kartu, urutan) {
        // Kartu muncul bergantian dengan jeda 0,1 detik
        kartu.style.transitionDelay = (urutan % 4) * 0.1 + 's';
        pengamatKartu.observe(kartu);
    });
}

