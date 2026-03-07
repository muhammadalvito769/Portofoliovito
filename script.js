// === KONFIGURASI NAVIGASI ===
const sections = document.querySelectorAll('.page-section');
const navLinks = document.querySelectorAll('.nav-link');
let currentSection = document.querySelector('.page-section.active');
let isAnimating = false;

function goToSection(id) {
    if (isAnimating || !id) return;
    const target = document.getElementById(id);
    if (!target || target === currentSection) return;

    isAnimating = true;

    // Tentukan Arah
    const sectionArray = Array.from(sections);
    const direction = sectionArray.indexOf(target) > sectionArray.indexOf(currentSection) ? 'next' : 'prev';

    // Reset Class Transisi
    sections.forEach(s => s.classList.remove('prev', 'next'));

    // Jalankan Animasi Keluar/Masuk
    currentSection.classList.add(direction === 'next' ? 'prev' : 'next');
    target.classList.add('active');
    
    // Pastikan scroll kembali ke atas saat pindah section
    target.scrollTop = 0;

    setTimeout(() => {
        currentSection.classList.remove('active', 'prev', 'next');
        currentSection = target;
        isAnimating = false;
        triggerAnimations(target);
    }, 800);

    // Update UI Navigasi
    navLinks.forEach(l => l.classList.remove('active'));
    document.querySelector(`.nav-link[href="#${id}"]`)?.classList.add('active');
    
    // Tutup Menu Mobile
    document.getElementById('nav-menu').classList.remove('active');
    
    // Update URL
    history.pushState(null, null, `#${id}`);
}

// === ANIMASI ELEMENT ===
function triggerAnimations(section) {
    // Animasi Fade In
    section.querySelectorAll('.fade-up, .fade-slide-left, .fade-slide-right').forEach((el, i) => {
        setTimeout(() => el.classList.add('appear'), i * 150);
    });

    // Animasi Progress Bar (Khusus di About)
    section.querySelectorAll('.skill-progress').forEach(el => {
        el.style.width = '0'; // Reset
        setTimeout(() => {
            el.style.width = el.dataset.width + '%';
        }, 100);
    });
}

// === EVENT LISTENERS ===
document.addEventListener('DOMContentLoaded', () => {
    // Inisialisasi awal
    triggerAnimations(currentSection);

    // Nav Link Klik
    navLinks.forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const id = link.getAttribute('href').substring(1);
            goToSection(id);
        });
    });

    // Dark Mode Toggle
    const themeBtn = document.getElementById('theme-toggle');
    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        const isDark = document.body.classList.contains('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });

    // Load Saved Theme
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark');
    }

    // Hamburger Mobile
    const hamburger = document.getElementById('hamburger');
    hamburger.addEventListener('click', () => {
        document.getElementById('nav-menu').classList.toggle('active');
    });
    
    // Popstate (Tombol Back Browser)
    window.addEventListener('popstate', () => {
        const hash = location.hash.substring(1) || 'home';
        goToSection(hash);
    });
});

// Form Simulation
document.getElementById('contact-form').addEventListener('submit', e => {
    e.preventDefault();
    alert('Terima kasih, Alvito akan segera membalas pesan Anda!');
    e.target.reset();
});