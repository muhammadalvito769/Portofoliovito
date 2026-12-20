document.documentElement.classList.add('js-ready');

document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    const toast = document.getElementById('toast');
    let toastTimer;

    function showToast(msg) {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
    }

    // === THEME TOGGLE ===
    const themeToggle = document.getElementById('theme-toggle');
    try {
        const saved = localStorage.getItem('portfolio_theme');
        if (saved === 'light' || saved === 'dark') html.setAttribute('data-theme', saved);
    } catch {}

    function toggleTheme() {
        const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        html.setAttribute('data-theme', next);
        try { localStorage.setItem('portfolio_theme', next); } catch {}
        return next;
    }
    themeToggle?.addEventListener('click', toggleTheme);

    // === MOBILE MENU ===
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const sections = Array.from(document.querySelectorAll('main section[id]'));

    function closeMenu() {
        navMenu?.classList.remove('active');
        hamburger?.classList.remove('active');
        hamburger?.setAttribute('aria-expanded', 'false');
    }

    hamburger?.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('active');
        hamburger.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
    });
    navLinks.forEach(l => l.addEventListener('click', closeMenu));
    document.addEventListener('click', e => {
        if (!navMenu?.classList.contains('active')) return;
        if (!navMenu.contains(e.target) && !hamburger?.contains(e.target)) closeMenu();
    });

    // === SCROLL PROGRESS, ACTIVE NAV & BACK TO TOP ===
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTopBtn = document.getElementById('back-to-top');

    function updateScrollUI() {
        const scrollY = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollProgress && maxScroll > 0) {
            scrollProgress.style.width = `${Math.min(100, (scrollY / maxScroll) * 100)}%`;
        }
        backToTopBtn?.classList.toggle('show', scrollY > 360);

        let activeId = sections[0]?.id || 'home';
        const marker = scrollY + 150;
        sections.forEach(sec => {
            if (sec.offsetTop <= marker) activeId = sec.id;
        });
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${activeId}`));
    }
    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();
    backToTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // === INTERACTIVE NODE CONSTELLATION CANVAS ===
    const bgCanvas = document.getElementById('bg-canvas');
    if (bgCanvas && bgCanvas.getContext) {
        const ctx = bgCanvas.getContext('2d');
        const pointer = { x: -999, y: -999 };
        let nodes = [];

        function resizeBg() {
            bgCanvas.width = window.innerWidth;
            bgCanvas.height = window.innerHeight;
            const count = Math.min(48, Math.floor((bgCanvas.width * bgCanvas.height) / 28000));
            nodes = Array.from({ length: count }, () => ({
                x: Math.random() * bgCanvas.width,
                y: Math.random() * bgCanvas.height,
                vx: (Math.random() - 0.5) * 0.45,
                vy: (Math.random() - 0.5) * 0.45,
                r: Math.random() * 1.8 + 1
            }));
        }

        window.addEventListener('resize', resizeBg);
        window.addEventListener('pointermove', e => {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
        }, { passive: true });
        window.addEventListener('pointerleave', () => { pointer.x = -999; pointer.y = -999; });
        resizeBg();

        function drawNodes() {
            ctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
            const rgb = getComputedStyle(html).getPropertyValue('--node-color').trim() || '148, 163, 255';

            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                a.x += a.vx;
                a.y += a.vy;
                if (a.x < 0 || a.x > bgCanvas.width) a.vx *= -1;
                if (a.y < 0 || a.y > bgCanvas.height) a.vy *= -1;

                const pdx = a.x - pointer.x;
                const pdy = a.y - pointer.y;
                const pDist = Math.hypot(pdx, pdy);
                if (pDist < 130 && pDist > 0) {
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(pointer.x, pointer.y);
                    ctx.strokeStyle = `rgba(${rgb}, ${(1 - pDist / 130) * 0.35})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }

                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const dist = Math.hypot(a.x - b.x, a.y - b.y);
                    if (dist < 125) {
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.strokeStyle = `rgba(${rgb}, ${(1 - dist / 125) * 0.16})`;
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }

                ctx.beginPath();
                ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${rgb}, 0.55)`;
                ctx.fill();
            }
            requestAnimationFrame(drawNodes);
        }
        drawNodes();
    }

    // === TYPING EFFECT ===
    const typedEl = document.getElementById('typed-role');
    if (typedEl) {
        const roles = [
            'Robotics & ROS 2 Builder',
            'PLC & Automation Student',
            'ESP32 & Embedded Maker',
            'Frontend Web Enthusiast'
        ];
        let rIdx = 0;
        let cIdx = 0;
        let deleting = false;

        function tick() {
            const word = roles[rIdx];
            typedEl.textContent = deleting ? word.slice(0, cIdx--) : word.slice(0, cIdx++);
            let delay = deleting ? 40 : 75;
            if (!deleting && cIdx > word.length) {
                deleting = true;
                delay = 1600;
            } else if (deleting && cIdx < 0) {
                deleting = false;
                rIdx = (rIdx + 1) % roles.length;
                cIdx = 0;
                delay = 350;
            }
            setTimeout(tick, delay);
        }
        tick();
    }

    // === 3D TILT CARDS ===
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('pointermove', e => {
            if (e.pointerType !== 'mouse') return;
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width;
            const py = (e.clientY - rect.top) / rect.height;
            const rx = (0.5 - py) * 10;
            const ry = (px - 0.5) * 10;
            card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
            card.style.setProperty('--mx', `${px * 100}%`);
            card.style.setProperty('--my', `${py * 100}%`);
        });
        card.addEventListener('pointerleave', () => {
            card.style.transform = '';
        });
    });

    // === STAT COUNT-UP ===
    document.querySelectorAll('.stat-value[data-count]').forEach(el => {
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1100;
        const start = performance.now();

        function step(now) {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = `${Math.round(target * eased)}${suffix}`;
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    });

    // === SCROLL REVEAL & SKILL BARS ===
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('visible');
                entry.target.querySelectorAll('.skill-progress').forEach(b => b.classList.add('filled'));
                io.unobserve(entry.target);
            });
        }, { threshold: 0.14 });
        reveals.forEach(el => io.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('visible'));
        document.querySelectorAll('.skill-progress').forEach(b => b.classList.add('filled'));
    }

    // === LAB TABS ===
    const labTabs = document.querySelectorAll('.lab-tab');
    const labPanels = document.querySelectorAll('.lab-panel');
    labTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const id = tab.dataset.tab;
            labTabs.forEach(t => {
                const active = t === tab;
                t.classList.toggle('active', active);
                t.setAttribute('aria-selected', String(active));
            });
            labPanels.forEach(p => p.classList.toggle('active', p.id === `panel-${id}`));
        });
    });

    // === OMNI AMR SIMULATOR ===
    const amrCanvas = document.getElementById('amr-canvas');
    if (amrCanvas && amrCanvas.getContext) {
        const actx = amrCanvas.getContext('2d');
        const W = amrCanvas.width;
        const H = amrCanvas.height;
        const robot = { x: W / 2, y: H / 2, a: -Math.PI / 2, scan: 0 };
        const obstacles = [
            { x: 110, y: 80, r: 22 },
            { x: 405, y: 110, r: 26 },
            { x: 375, y: 245, r: 20 }
        ];
        const moveState = { fwd: false, back: false, left: false, right: false, rotL: false, rotR: false };
        const hudPos = document.getElementById('hud-pos');
        const hudHdg = document.getElementById('hud-hdg');
        const m1El = document.getElementById('m1-val');
        const m2El = document.getElementById('m2-val');
        const m3El = document.getElementById('m3-val');

        document.querySelectorAll('.ctrl-btn[data-move]').forEach(btn => {
            const dir = btn.dataset.move;
            if (dir === 'reset') {
                btn.addEventListener('click', () => {
                    robot.x = W / 2;
                    robot.y = H / 2;
                    robot.a = -Math.PI / 2;
                    showToast('Posisi AMR direset');
                });
                return;
            }
            const start = e => { e.preventDefault(); moveState[dir] = true; btn.classList.add('pressed'); };
            const stop = () => { moveState[dir] = false; btn.classList.remove('pressed'); };
            btn.addEventListener('pointerdown', start);
            btn.addEventListener('pointerup', stop);
            btn.addEventListener('pointerleave', stop);
            btn.addEventListener('pointercancel', stop);
        });

        const keyMap = { w: 'fwd', s: 'back', a: 'left', d: 'right', q: 'rotL', e: 'rotR' };
        document.addEventListener('keydown', e => {
            if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
            const m = keyMap[e.key.toLowerCase()];
            if (m) moveState[m] = true;
        });
        document.addEventListener('keyup', e => {
            const m = keyMap[e.key.toLowerCase()];
            if (m) moveState[m] = false;
        });

        function updateAMR() {
            const vx = (moveState.right ? 1 : 0) - (moveState.left ? 1 : 0);
            const vy = (moveState.back ? 1 : 0) - (moveState.fwd ? 1 : 0);
            const wz = (moveState.rotR ? 1 : 0) - (moveState.rotL ? 1 : 0);

            robot.x = Math.max(32, Math.min(W - 32, robot.x + vx * 2.5));
            robot.y = Math.max(32, Math.min(H - 32, robot.y + vy * 2.5));
            robot.a += wz * 0.05;
            robot.scan += 0.08;

            // Pseudo 3-wheel omni speeds for HUD
            const w1 = Math.round(Math.max(-100, Math.min(100, (vx * 0.8 + vy * 0.4 + wz * 0.7) * 85)));
            const w2 = Math.round(Math.max(-100, Math.min(100, (-vx * 0.5 + vy * 0.8 + wz * 0.7) * 85)));
            const w3 = Math.round(Math.max(-100, Math.min(100, (-vx * 0.5 - vy * 0.8 + wz * 0.7) * 85)));
            if (m1El) m1El.textContent = `${w1}%`;
            if (m2El) m2El.textContent = `${w2}%`;
            if (m3El) m3El.textContent = `${w3}%`;

            if (hudPos) hudPos.textContent = `X: ${((robot.x - W / 2) / 50).toFixed(1)} · Y: ${((H / 2 - robot.y) / 50).toFixed(1)}`;
            if (hudHdg) hudHdg.textContent = `θ: ${Math.round(((robot.a * 180) / Math.PI + 450) % 360)}°`;

            // Draw grid
            actx.clearRect(0, 0, W, H);
            actx.strokeStyle = 'rgba(91,124,250,0.12)';
            actx.lineWidth = 1;
            for (let gx = 0; gx < W; gx += 32) { actx.beginPath(); actx.moveTo(gx, 0); actx.lineTo(gx, H); actx.stroke(); }
            for (let gy = 0; gy < H; gy += 32) { actx.beginPath(); actx.moveTo(0, gy); actx.lineTo(W, gy); actx.stroke(); }

            // Draw LiDAR sweep rays
            const rayCount = 16;
            for (let i = 0; i < rayCount; i++) {
                const ang = robot.scan + (i * Math.PI * 2) / rayCount;
                let maxR = 115;
                obstacles.forEach(ob => {
                    const dx = ob.x - robot.x;
                    const dy = ob.y - robot.y;
                    const proj = dx * Math.cos(ang) + dy * Math.sin(ang);
                    if (proj > 0 && proj < maxR) {
                        const perp = Math.abs(-dx * Math.sin(ang) + dy * Math.cos(ang));
                        if (perp < ob.r) maxR = Math.min(maxR, Math.max(20, proj - ob.r * 0.6));
                    }
                });
                const ex = robot.x + Math.cos(ang) * maxR;
                const ey = robot.y + Math.sin(ang) * maxR;
                actx.beginPath();
                actx.moveTo(robot.x, robot.y);
                actx.lineTo(ex, ey);
                actx.strokeStyle = maxR < 114 ? 'rgba(245,158,11,0.55)' : 'rgba(34,211,238,0.18)';
                actx.lineWidth = 1.2;
                actx.stroke();

                if (maxR < 114) {
                    actx.beginPath();
                    actx.arc(ex, ey, 3, 0, Math.PI * 2);
                    actx.fillStyle = '#fbbf24';
                    actx.fill();
                }
            }

            // Draw obstacles
            obstacles.forEach(ob => {
                actx.beginPath();
                actx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2);
                actx.fillStyle = 'rgba(139, 92, 246, 0.28)';
                actx.fill();
                actx.strokeStyle = 'rgba(167, 139, 250, 0.7)';
                actx.lineWidth = 2;
                actx.stroke();
            });

            // Draw 3-wheel omni robot
            actx.save();
            actx.translate(robot.x, robot.y);
            actx.rotate(robot.a);
            actx.beginPath();
            actx.arc(0, 0, 22, 0, Math.PI * 2);
            actx.fillStyle = '#1e293b';
            actx.fill();
            actx.strokeStyle = '#22d3ee';
            actx.lineWidth = 2.5;
            actx.stroke();

            // 3 omni wheels
            [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach(wa => {
                actx.save();
                actx.rotate(wa);
                actx.fillStyle = '#5b7cfa';
                actx.fillRect(-5, 19, 10, 6);
                actx.restore();
            });

            // Heading arrow
            actx.beginPath();
            actx.moveTo(14, 0);
            actx.lineTo(4, -6);
            actx.lineTo(4, 6);
            actx.closePath();
            actx.fillStyle = '#22d3ee';
            actx.fill();
            actx.restore();

            requestAnimationFrame(updateAMR);
        }
        updateAMR();
    }

    // === MINI PLC SIMULATOR ===
    let plcRunning = false;
    let sensorActive = false;
    const plcStartBtn = document.getElementById('plc-start');
    const plcStopBtn = document.getElementById('plc-stop');
    const plcSensorBtn = document.getElementById('plc-sensor');

    function renderPLC() {
        const pistonOn = plcRunning && sensorActive;
        document.getElementById('rung-1')?.classList.toggle('energized', plcRunning);
        document.getElementById('rung-2')?.classList.toggle('energized', pistonOn);
        document.getElementById('c-start')?.classList.toggle('on', plcRunning);
        document.getElementById('c-run')?.classList.toggle('on', plcRunning);
        document.getElementById('c-sens')?.classList.toggle('on', sensorActive);
        document.getElementById('q-motor')?.classList.toggle('on', plcRunning);
        document.getElementById('q-piston')?.classList.toggle('on', pistonOn);
        document.getElementById('lamp-conveyor')?.classList.toggle('on', plcRunning);
        document.getElementById('lamp-piston')?.classList.toggle('piston-on', pistonOn);
        const sConv = document.getElementById('status-conveyor');
        const sPist = document.getElementById('status-piston');
        if (sConv) sConv.textContent = plcRunning ? 'RUNNING (LATCHED)' : 'OFF';
        if (sPist) sPist.textContent = pistonOn ? 'EXTEND!' : 'STANDBY';
        plcStartBtn?.classList.toggle('active', plcRunning);
        plcSensorBtn?.classList.toggle('active', sensorActive);
    }

    plcStartBtn?.addEventListener('click', () => { plcRunning = true; renderPLC(); });
    plcStopBtn?.addEventListener('click', () => { plcRunning = false; sensorActive = false; renderPLC(); });
    plcSensorBtn?.addEventListener('click', () => {
        sensorActive = !sensorActive;
        renderPLC();
    });
    renderPLC();

    // === INTERACTIVE TERMINAL ===
    const termOut = document.getElementById('terminal-output');
    const termForm = document.getElementById('terminal-form');
    const termInput = document.getElementById('terminal-input');

    const cmdResponses = {
        help: 'Perintah tersedia: <code>whoami</code>, <code>projects</code>, <code>skills</code>, <code>contact</code>, <code>theme</code>, <code>clear</code>',
        whoami: '<span class="t-ok">Muhammad Alvito (Vito)</span> — Siswa Mekatronika SMKN 1 Batam (XI-TMK 4). Fokus: Robotika ROS 2, PLC Industri, &amp; Embedded ESP32.',
        projects: '1. LKS Mobile Robotics (3-Wheel Omni AMR)<br>2. Otomasi Industri PLC (S7-1200 &amp; Omron CP1H)<br>3. Prototipe IoT &amp; Audio ESP32<br>4. Linear PSU 24V/12V Custom PCB',
        skills: 'C++ (80%) · Python (60%) · HTML/CSS (50%) · JavaScript (40%) · ROS 2 · TIA Portal v18 · 3D Printing',
        contact: 'Email: <code>muhammadalvito769@gmail.com</code> · Batam, Kepulauan Riau'
    };

    function runCommand(raw) {
        const cmd = raw.trim().toLowerCase();
        if (!cmd || !termOut) return;
        if (cmd === 'clear') {
            termOut.innerHTML = '<p class="t-muted">Terminal dibersihkan. Ketik <code>help</code> untuk daftar perintah.</p>';
            return;
        }
        const pCmd = document.createElement('p');
        pCmd.className = 't-cmd';
        pCmd.textContent = `vito@bot:~$ ${raw}`;
        termOut.appendChild(pCmd);

        const pRes = document.createElement('p');
        if (cmd === 'theme') {
            const next = toggleTheme();
            pRes.innerHTML = `Tema diubah ke <span class="t-ok">${next.toUpperCase()}</span> mode.`;
        } else {
            pRes.innerHTML = cmdResponses[cmd] || `Perintah <code>${cmd.replace(/[<>]/g, '')}</code> tidak dikenal. Ketik <code>help</code>.`;
        }
        termOut.appendChild(pRes);
        termOut.scrollTop = termOut.scrollHeight;
    }

    termForm?.addEventListener('submit', e => {
        e.preventDefault();
        runCommand(termInput.value);
        termInput.value = '';
    });
    document.querySelectorAll('.cmd-chip').forEach(ch => {
        ch.addEventListener('click', () => runCommand(ch.dataset.cmd));
    });

    // === PROJECT FILTER & MODAL ===
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            filterBtns.forEach(b => {
                const active = b === btn;
                b.classList.toggle('active', active);
                b.setAttribute('aria-selected', String(active));
            });
            projectCards.forEach(card => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('hidden', !match);
                if (match) card.classList.add('visible');
            });
        });
    });

    const projectDetails = {
        amr: {
            cat: 'ROBOTIKA · LKS MOBILE ROBOTICS',
            title: '3-Wheel Omni-Directional AMR',
            desc: 'Robot bergerak otonom yang dirancang untuk navigasi presisi, pemetaan ruangan, serta mekanisme angkat dan capit barang.',
            specs: [
                'Raspberry Pi 5 (16GB) dengan Ubuntu 24.04 & ROS 2 Jazzy',
                '4× motor encoder planetary PG28-52.1K (3 omni + 1 lifter) dengan driver BTS7960',
                'LD06 LiDAR, Microsoft LifeCam Cinema, TCRT5000, HC-SR04, & limit switch',
                'Sasis multi-tier 3D printed PLA+ dengan isolasi daya baterai LiPo 3S terpisah'
            ],
            tags: ['ROS 2 Jazzy', 'BehaviorTree.CPP', 'PySide6 / QML', 'LD06 LiDAR']
        },
        plc: {
            cat: 'PLC & OTOMASI INDUSTRI',
            title: 'Otomasi Sortir & Kendali Motor PLC',
            desc: 'Latihan dan simulasi otomasi industri mulai dari logika sekuensial hingga kendali kecepatan motor AC.',
            specs: [
                'Pemrograman Ladder Logic & SCL di Siemens TIA Portal v18',
                'Pengujian pada kontroler Siemens SIMATIC S7-1200 & Omron CP1H',
                'Integrasi simulasi sortir 3D menggunakan Factory IO',
                'Kendali inverter Mitsubishi FR-E740 VFD dan aktuator elektro-pneumatik'
            ],
            tags: ['Siemens S7-1200', 'Omron CP1H', 'TIA Portal v18', 'Factory IO']
        },
        esp32: {
            cat: 'EMBEDDED & IOT',
            title: 'Prototipe Monitoring & Audio ESP32',
            desc: 'Serangkaian prototipe mikrokontroler untuk kebutuhan monitoring lingkungan, keamanan, dan pemrosesan sinyal audio.',
            specs: [
                'Dashboard monitoring suhu & kelembapan DHT22 berbasis Wi-Fi',
                'Sistem alarm keamanan PIR dengan logika latching',
                'Kontroler LED RGB addressable dan modul equalizer audio berbasis ESP32',
                'Pengembangan firmware menggunakan C++ / Arduino IDE'
            ],
            tags: ['ESP32', 'Arduino', 'DHT22', 'C++']
        },
        psu: {
            cat: 'PCB & CATU DAYA',
            title: 'Linear Power Supply Unit 24V / 12V',
            desc: 'Perancangan catu daya stabil untuk menunjang pengujian rangkaian otomasi PLC dan perangkat elektronik laboratorium.',
            specs: [
                'Output ganda teregulasi 24V dan 12V DC',
                'Desain jalur PCB kustom untuk manajemen arus dan panas',
                'Dirakit rapi di dalam enclosure baja pelindung',
                'Digunakan sebagai sumber daya pengujian proyek mekatronika'
            ],
            tags: ['24V / 12V', 'Custom PCB', 'Linear Regulator', 'Steel Enclosure']
        }
    };

    const modal = document.getElementById('project-modal');
    const modalClose = document.getElementById('modal-close');

    function openProjectModal(key) {
        const data = projectDetails[key];
        if (!data || !modal) return;
        document.getElementById('modal-cat').textContent = data.cat;
        document.getElementById('modal-title').textContent = data.title;
        document.getElementById('modal-desc').textContent = data.desc;
        document.getElementById('modal-specs').innerHTML = data.specs.map(s => `<li>${s}</li>`).join('');
        document.getElementById('modal-tags').innerHTML = data.tags.map(t => `<span class="tag">${t}</span>`).join('');
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
        modal?.classList.remove('open');
        modal?.setAttribute('aria-hidden', 'true');
    }

    projectCards.forEach(card => {
        card.addEventListener('click', () => openProjectModal(card.dataset.project));
        card.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openProjectModal(card.dataset.project);
            }
        });
    });

    modalClose?.addEventListener('click', closeModal);
    modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') { closeModal(); closeMenu(); }
    });

    // === SKILL VIEW SWITCH (BAR / RINGS) ===
    const switchBtns = document.querySelectorAll('.switch-btn');
    switchBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.skillView;
            switchBtns.forEach(b => b.classList.toggle('active', b === btn));
            document.getElementById('view-bars')?.classList.toggle('active', view === 'bars');
            document.getElementById('view-rings')?.classList.toggle('active', view === 'rings');
        });
    });

    // === COPY EMAIL ===
    const copyBtn = document.getElementById('copy-email-btn');
    copyBtn?.addEventListener('click', async () => {
        const email = document.getElementById('email-value')?.textContent?.trim();
        if (!email) return;
        try {
            await navigator.clipboard.writeText(email);
        } catch {
            const t = document.createElement('textarea');
            t.value = email;
            t.style.position = 'fixed';
            t.style.opacity = '0';
            document.body.appendChild(t);
            t.select();
            document.execCommand('copy');
            document.body.removeChild(t);
        }
        copyBtn.textContent = 'Tersalin!';
        showToast('Email berhasil disalin');
        setTimeout(() => { copyBtn.textContent = 'Salin'; }, 2000);
    });

    // === CONTACT FORM ===
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');
    contactForm?.addEventListener('submit', e => {
        e.preventDefault();
        if (formStatus) formStatus.textContent = 'Terima kasih! Pesan Anda sudah tercatat (simulasi).';
        showToast('Pesan terkirim (simulasi)');
        contactForm.reset();
    });
});
