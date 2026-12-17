(() => {
    const header = document.getElementById('site-header');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const railDots = Array.from(document.querySelectorAll('.rail-dot'));
    const stageCards = Array.from(document.querySelectorAll('.stage-card'));
    const jumpTriggers = Array.from(document.querySelectorAll('[data-jump]'));
    const progressFill = document.getElementById('scroll-progress-fill');
    const cruiseBtn = document.getElementById('cruise-btn');
    const rideHint = document.getElementById('ride-hint');
    const expTabs = Array.from(document.querySelectorAll('.exp-tab'));
    const expDetails = Array.from(document.querySelectorAll('.exp-detail'));
    const projTabs = Array.from(document.querySelectorAll('.proj-tab'));
    const projDetails = Array.from(document.querySelectorAll('.proj-detail'));
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');

    const TOTAL_STOPS = stageCards.length; // 6 stops (0..5)

    // ================= MOBILE NAVIGATION =================
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('active');
            navToggle.classList.toggle('active', isOpen);
            navToggle.setAttribute('aria-expanded', String(isOpen));
        });

        document.addEventListener('click', (event) => {
            if (!navToggle.contains(event.target) && !navMenu.contains(event.target)) {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
                navToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // ================= EXPERIENCE & PROJECT TABS =================
    expTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const targetId = `exp-${tab.dataset.exp}`;
            expTabs.forEach((t) => t.classList.toggle('active', t === tab));
            expDetails.forEach((panel) => panel.classList.toggle('active', panel.id === targetId));
        });
    });

    projTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const targetId = `proj-${tab.dataset.proj}`;
            projTabs.forEach((t) => t.classList.toggle('active', t === tab));
            projDetails.forEach((panel) => panel.classList.toggle('active', panel.id === targetId));
        });
    });

    // ================= SCROLL / STOP SYNC =================
    let targetScrollProgress = 0;
    let currentStop = 0;
    let isCruising = false;

    function setActiveStopUI(stopIdx) {
        if (stopIdx === currentStop && stageCards[stopIdx]?.classList.contains('active')) {
            return;
        }
        currentStop = stopIdx;

        stageCards.forEach((card) => {
            const idx = Number(card.dataset.stop);
            card.classList.toggle('active', idx === stopIdx);
        });

        navLinks.forEach((link) => {
            link.classList.toggle('active', Number(link.dataset.jump) === stopIdx);
        });

        railDots.forEach((dot) => {
            dot.classList.toggle('active', Number(dot.dataset.jump) === stopIdx);
        });
    }

    function jumpToStop(stopIdx) {
        isCruising = false;
        updateCruiseBtn();

        const clamped = Math.max(0, Math.min(TOTAL_STOPS - 1, stopIdx));
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const destY = (clamped / (TOTAL_STOPS - 1)) * maxScroll;
        window.scrollTo({ top: destY, behavior: 'smooth' });

        if (navMenu && navToggle) {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            navToggle.setAttribute('aria-expanded', 'false');
        }
    }

    jumpTriggers.forEach((el) => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            jumpToStop(Number(el.dataset.jump || 0));
        });
    });

    function handleScroll() {
        if (isCruising) return;
        const scrollY = window.scrollY || window.pageYOffset || 0;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        targetScrollProgress = Math.min(1, Math.max(0, scrollY / maxScroll));

        if (progressFill) {
            progressFill.style.width = `${(targetScrollProgress * 100).toFixed(2)}%`;
        }
        if (header) {
            header.classList.toggle('scrolled', scrollY > 30);
        }
        if (rideHint && scrollY > 40) {
            rideHint.classList.add('hidden');
        }

        const nearestStop = Math.round(targetScrollProgress * (TOTAL_STOPS - 1));
        setActiveStopUI(nearestStop);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    setActiveStopUI(0);

    // ================= AUTO-CRUISE AROUND CITY LOOP =================
    function updateCruiseBtn() {
        if (!cruiseBtn) return;
        cruiseBtn.classList.toggle('active', isCruising);
        cruiseBtn.innerHTML = isCruising
            ? '<i class="fas fa-pause"></i> Riding'
            : '<i class="fas fa-play"></i> Cruise';
    }

    if (cruiseBtn) {
        cruiseBtn.addEventListener('click', () => {
            isCruising = !isCruising;
            if (isCruising && rideHint) {
                rideHint.classList.add('hidden');
            }
            updateCruiseBtn();
        });
    }

    // ================= KEYBOARD NAVIGATION =================
    const keyState = { forward: false, backward: false, left: false, right: false };
    window.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;

        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            isCruising = false;
            updateCruiseBtn();
            keyState.forward = true;
            e.preventDefault();
        } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            isCruising = false;
            updateCruiseBtn();
            keyState.backward = true;
            e.preventDefault();
        } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
            keyState.left = true;
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
            keyState.right = true;
        }
    });

    window.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keyState.forward = false;
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keyState.backward = false;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keyState.left = false;
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keyState.right = false;
    });

    // ================= CONTACT FORM =================
    if (contactForm) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const name = document.getElementById('sender-name')?.value.trim() || '';
            const email = document.getElementById('sender-email')?.value.trim() || '';
            const message = document.getElementById('sender-message')?.value.trim() || '';

            const subject = encodeURIComponent(`Portfolio Inquiry from ${name || 'Visitor'}`);
            const body = encodeURIComponent(
                `Hi Manthan,\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
            );

            window.location.href = `mailto:kadammann31@gmail.com?subject=${subject}&body=${body}`;
            if (formFeedback) {
                formFeedback.textContent = 'Opening your email app to send to kadammann31@gmail.com...';
            }
        });
    }

    // ================= 3D CLOSED-LOOP CITY WORLD (THREE.JS) =================
    const canvas = document.getElementById('world-canvas');
    if (!canvas || typeof THREE === 'undefined') {
        return;
    }

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    } catch {
        return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xd87c6a, 0.0036);

    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 800);

    // Golden-Hour Sunset Sky Dome
    function createSunsetSkyTexture() {
        const skyCanvas = document.createElement('canvas');
        skyCanvas.width = 4;
        skyCanvas.height = 256;
        const ctx = skyCanvas.getContext('2d');
        const grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0.0, '#2b1e4a');
        grad.addColorStop(0.3, '#723c6e');
        grad.addColorStop(0.5, '#d46a6a');
        grad.addColorStop(0.66, '#f29e6d');
        grad.addColorStop(0.8, '#fcd08a');
        grad.addColorStop(1.0, '#8c4c57');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 4, 256);
        return new THREE.CanvasTexture(skyCanvas);
    }

    scene.add(new THREE.Mesh(
        new THREE.SphereGeometry(560, 24, 20),
        new THREE.MeshBasicMaterial({ map: createSunsetSkyTexture(), side: THREE.BackSide, fog: false })
    ));

    const sunDisc = new THREE.Mesh(
        new THREE.SphereGeometry(32, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0xffe49e, fog: false })
    );
    sunDisc.position.set(-220, 58, 120);
    scene.add(sunDisc);

    scene.add(new THREE.HemisphereLight(0xffd6b0, 0x5c374c, 1.15));
    const sunLight = new THREE.DirectionalLight(0xffdfb0, 1.45);
    sunLight.position.set(-140, 80, 90);
    scene.add(sunLight);

    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(1100, 1100),
        new THREE.MeshStandardMaterial({ color: 0x8a4f5a, roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.1;
    scene.add(ground);

    const waterMat = new THREE.MeshStandardMaterial({
        color: 0x3b7296,
        roughness: 0.18,
        metalness: 0.7,
        emissive: 0x264863,
        emissiveIntensity: 0.35
    });
    const riverPlane = new THREE.Mesh(new THREE.PlaneGeometry(160, 320), waterMat);
    riverPlane.rotation.x = -Math.PI / 2;
    riverPlane.position.set(18, -0.04, -120);
    riverPlane.rotation.z = 0.28;
    scene.add(riverPlane);

    const seaPlane = new THREE.Mesh(new THREE.PlaneGeometry(420, 300), waterMat);
    seaPlane.rotation.x = -Math.PI / 2;
    seaPlane.position.set(-240, -0.05, 130);
    scene.add(seaPlane);

    // CLOSED SEAMLESS CITY RING ROAD
    const loopPoints = [
        new THREE.Vector3(0, 0, 128),
        new THREE.Vector3(88, 0, 102),
        new THREE.Vector3(140, 0, 22),
        new THREE.Vector3(118, 0, -76),
        new THREE.Vector3(38, 0, -134),
        new THREE.Vector3(-56, 0, -130),
        new THREE.Vector3(-130, 0, -68),
        new THREE.Vector3(-142, 0, 26),
        new THREE.Vector3(-92, 0, 104),
        new THREE.Vector3(-34, 0, 126)
    ];
    const roadCurve = new THREE.CatmullRomCurve3(loopPoints, true, 'catmullrom', 0.5);

    function buildClosedRoadMesh(curve, width, segments) {
        const halfW = width / 2;
        const positions = [];
        const indices = [];
        const curbPositions = [];
        const curbIndices = [];

        for (let i = 0; i <= segments; i++) {
            const t = (i % segments) / segments;
            const pt = curve.getPointAt(t);
            const tangent = curve.getTangentAt(t).normalize();
            const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

            const left = pt.clone().addScaledVector(normal, -halfW);
            const right = pt.clone().addScaledVector(normal, halfW);
            positions.push(left.x, 0.03, left.z, right.x, 0.03, right.z);

            const cLeft = pt.clone().addScaledVector(normal, -(halfW + 0.75));
            const cRight = pt.clone().addScaledVector(normal, halfW + 0.75);
            curbPositions.push(cLeft.x, 0.01, cLeft.z, cRight.x, 0.01, cRight.z);

            if (i < segments) {
                const row = i * 2;
                indices.push(row, row + 1, row + 2, row + 1, row + 3, row + 2);
                curbIndices.push(row, row + 1, row + 2, row + 1, row + 3, row + 2);
            }
        }

        const roadGeo = new THREE.BufferGeometry();
        roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        roadGeo.setIndex(indices);
        roadGeo.computeVertexNormals();
        scene.add(new THREE.Mesh(
            roadGeo,
            new THREE.MeshStandardMaterial({ color: 0x382a45, roughness: 0.78, metalness: 0.12 })
        ));

        const curbGeo = new THREE.BufferGeometry();
        curbGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbPositions, 3));
        curbGeo.setIndex(curbIndices);
        curbGeo.computeVertexNormals();
        scene.add(new THREE.Mesh(
            curbGeo,
            new THREE.MeshStandardMaterial({ color: 0xf4a27e, roughness: 0.75 })
        ));
    }

    buildClosedRoadMesh(roadCurve, 7.2, 360);

    const dashGeo = new THREE.BoxGeometry(0.22, 0.03, 2.0);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < 160; i++) {
        const t = i / 160;
        const pt = roadCurve.getPointAt(t);
        const tangent = roadCurve.getTangentAt(t);
        const dash = new THREE.Mesh(dashGeo, dashMat);
        dash.position.set(pt.x, 0.05, pt.z);
        dash.rotation.y = Math.atan2(tangent.x, tangent.z);
        scene.add(dash);
    }

    function createWindowTexture(baseHex, windowHex) {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, 64, 128);
        for (let y = 8; y < 120; y += 12) {
            for (let x = 8; x < 56; x += 12) {
                ctx.fillStyle = Math.random() > 0.35 ? windowHex : 'rgba(20,16,32,0.45)';
                ctx.fillRect(x, y, 7, 7);
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    const buildingMats = [
        new THREE.MeshStandardMaterial({ map: createWindowTexture('#b86b6e', '#fde68a'), roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ map: createWindowTexture('#8f5774', '#fef08a'), roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ map: createWindowTexture('#c97f6c', '#bae6fd'), roughness: 0.55 }),
        new THREE.MeshStandardMaterial({ map: createWindowTexture('#57446b', '#fde68a'), roughness: 0.55 })
    ];

    function addCityBuilding(x, z, w, h, d, matIdx) {
        const bldg = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            buildingMats[matIdx % buildingMats.length]
        );
        bldg.position.set(x, h / 2, z);
        scene.add(bldg);
    }

    function addPalmTree(x, z, scale = 1) {
        const group = new THREE.Group();
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16 * scale, 0.3 * scale, 5.2 * scale, 6),
            new THREE.MeshStandardMaterial({ color: 0x7c4a3a, roughness: 0.9 })
        );
        trunk.position.y = 2.6 * scale;
        group.add(trunk);

        const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f8f6b, roughness: 0.7 });
        for (let i = 0; i < 6; i++) {
            const frond = new THREE.Mesh(new THREE.ConeGeometry(0.68 * scale, 2.7 * scale, 4), leafMat);
            frond.position.set(0, 5.1 * scale, 0);
            frond.rotation.z = Math.PI * 0.4;
            frond.rotation.y = (i / 6) * Math.PI * 2;
            frond.translateY(1.05 * scale);
            group.add(frond);
        }
        group.position.set(x, 0, z);
        scene.add(group);
    }

    function addStreetLamp(x, z) {
        const group = new THREE.Group();
        const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.09, 4.4, 6),
            new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6 })
        );
        pole.position.y = 2.2;
        group.add(pole);

        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.24, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        bulb.position.y = 4.45;
        group.add(bulb);
        group.position.set(x, 0, z);
        scene.add(group);
    }

    for (let i = 0; i < 64; i++) {
        const t = i / 64;
        const pt = roadCurve.getPointAt(t);
        const tangent = roadCurve.getTangentAt(t).normalize();
        const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

        const side = i % 2 === 0 ? 1 : -1;
        const palmPos = pt.clone().addScaledVector(normal, side * (6.2 + (i % 3) * 1.4));
        addPalmTree(palmPos.x, palmPos.z, 0.9 + (i % 3) * 0.2);

        if (i % 2 === 0) {
            const lampPos = pt.clone().addScaledVector(normal, -side * 4.5);
            addStreetLamp(lampPos.x, lampPos.z);
        }

        if ((t < 0.27 || t > 0.39) && i % 2 === 1) {
            const bPos = pt.clone().addScaledVector(normal, side * (14.5 + (i % 3) * 3));
            addCityBuilding(bPos.x, bPos.z, 6 + (i % 4), 10 + (i % 6) * 4, 6 + (i % 3), i);
        }
    }

    for (let c = 0; c < 18; c++) {
        const angle = (c / 18) * Math.PI * 2;
        const rad = 24 + (c % 3) * 18;
        addCityBuilding(
            Math.cos(angle) * rad,
            Math.sin(angle) * rad,
            7 + (c % 4) * 2,
            16 + (c % 5) * 6,
            7 + (c % 3) * 2,
            c
        );
    }

    function addRoadsideSign(t, sideOffset, label) {
        const pt = roadCurve.getPointAt(t);
        const tangent = roadCurve.getTangentAt(t).normalize();
        const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
        const pos = pt.clone().addScaledVector(normal, sideOffset);

        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 128;
        const ctx = c.getContext('2d');
        ctx.font = 'bold 72px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
        ctx.shadowColor = 'rgba(251, 191, 36, 0.85)';
        ctx.shadowBlur = 18;
        ctx.fillText(label, 256, 64);

        const tex = new THREE.CanvasTexture(c);
        const sign = new THREE.Mesh(
            new THREE.PlaneGeometry(7.2, 1.8),
            new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
        );
        sign.position.set(pos.x, 3.3, pos.z);
        sign.rotation.y = Math.atan2(-tangent.x, -tangent.z) + (sideOffset > 0 ? -0.25 : 0.25);
        scene.add(sign);

        const base = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 2.2, 0.4),
            new THREE.MeshStandardMaterial({ color: 0xf4a27e, roughness: 0.7 })
        );
        base.position.set(pos.x, 1.1, pos.z);
        scene.add(base);
    }

    addRoadsideSign(0.18, -6.2, 'WORK');
    addRoadsideSign(0.35, 6.4, 'PROJECTS');
    addRoadsideSign(0.52, -6.2, 'SKILLS');
    addRoadsideSign(0.69, 6.4, 'STUDY');
    addRoadsideSign(0.86, -6.2, 'CONNECT');

    // Gateway Arch near t = 0.03
    {
        const t = 0.03;
        const pt = roadCurve.getPointAt(t);
        const tangent = roadCurve.getTangentAt(t);
        const arch = new THREE.Group();
        const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe29078, roughness: 0.7 });
        const lp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 8.2, 1.5), stoneMat);
        lp.position.set(-5.2, 4.1, 0);
        const rp = new THREE.Mesh(new THREE.BoxGeometry(1.5, 8.2, 1.5), stoneMat);
        rp.position.set(5.2, 4.1, 0);
        const top = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.5, 2.0), stoneMat);
        top.position.set(0, 8.4, 0);
        arch.add(lp, rp, top);
        arch.position.copy(pt);
        arch.rotation.y = Math.atan2(tangent.x, tangent.z);
        scene.add(arch);
    }

    // Diamond-Faceted Glass Cluster near Stop 1 (t = 0.16)
    {
        const pt = roadCurve.getPointAt(0.16);
        const tangent = roadCurve.getTangentAt(0.16).normalize();
        const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
        const anchor = pt.clone().addScaledVector(normal, 18);
        const glassMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            metalness: 0.75,
            roughness: 0.15,
            emissive: 0x0e7490,
            emissiveIntensity: 0.45
        });
        for (let k = 0; k < 4; k++) {
            const tower = new THREE.Mesh(new THREE.BoxGeometry(4.6, 18 + k * 5, 4.6), glassMat);
            tower.position.set(anchor.x + k * 5.2, (18 + k * 5) / 2, anchor.z - k * 3);
            scene.add(tower);
        }
    }

    // Cable-Stayed River Bridge at Stop 2 (t = 0.33)
    {
        const t = 0.33;
        const pt = roadCurve.getPointAt(t);
        const tangent = roadCurve.getTangentAt(t);
        const bridge = new THREE.Group();
        const pylonMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.3 });
        const cableMat = new THREE.LineBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 });

        [-5.6, 5.6].forEach((sideX) => {
            const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.85, 22, 6), pylonMat);
            pylon.position.set(sideX, 11, 0);
            bridge.add(pylon);

            for (let c = -4; c <= 4; c++) {
                if (c === 0) continue;
                const cableGeo = new THREE.BufferGeometry().setFromPoints([
                    new THREE.Vector3(sideX, 20, 0),
                    new THREE.Vector3(sideX * 0.85, 0.3, c * 4.5)
                ]);
                bridge.add(new THREE.Line(cableGeo, cableMat));
            }
        });
        bridge.position.copy(pt);
        bridge.rotation.y = Math.atan2(tangent.x, tangent.z);
        scene.add(bridge);
    }

    // Swirling Glowing Skill Orbs along the roadside around Stop 3 (t = 0.47..0.54)
    const swirlingOrbs = [];
    [
        { t: 0.48, side: -4.2, color: 0x22d3ee },
        { t: 0.51, side: 4.2, color: 0xf59e0b },
        { t: 0.54, side: -4.4, color: 0xc084fc }
    ].forEach((cfg) => {
        const pt = roadCurve.getPointAt(cfg.t);
        const tangent = roadCurve.getTangentAt(cfg.t).normalize();
        const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
        const pos = pt.clone().addScaledVector(normal, cfg.side);

        const orbGroup = new THREE.Group();
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 16), new THREE.MeshBasicMaterial({ color: cfg.color }));
        const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.055, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.045, 8, 32), new THREE.MeshBasicMaterial({ color: cfg.color }));
        r2.rotation.x = Math.PI / 3;
        orbGroup.add(core, r1, r2);
        orbGroup.position.set(pos.x, 1.5, pos.z);
        scene.add(orbGroup);
        swirlingOrbs.push(orbGroup);
    });

    // ================= 3D SCOOTER & RIDER (ONLY VEHICLE!) =================
    const vehicleRoot = new THREE.Group();
    scene.add(vehicleRoot);
    const spinningWheels = [];

    function createSpokedWheel(radius, tireThick, rimColor) {
        const wheelGroup = new THREE.Group();
        const tire = new THREE.Mesh(
            new THREE.TorusGeometry(radius, tireThick, 10, 24),
            new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 })
        );
        tire.rotation.y = Math.PI / 2;
        wheelGroup.add(tire);

        const rim = new THREE.Mesh(
            new THREE.TorusGeometry(radius * 0.72, tireThick * 0.35, 8, 20),
            new THREE.MeshStandardMaterial({ color: rimColor, metalness: 0.85, roughness: 0.2 })
        );
        rim.rotation.y = Math.PI / 2;
        wheelGroup.add(rim);

        const spokeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8 });
        for (let s = 0; s < 4; s++) {
            const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, radius * 1.4, 5), spokeMat);
            spoke.rotation.x = (s / 4) * Math.PI;
            wheelGroup.add(spoke);
        }
        spinningWheels.push(wheelGroup);
        return wheelGroup;
    }

    function createRiderMesh() {
        const rider = new THREE.Group();
        const jacketMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
        const jeansMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });

        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.28), jacketMat);
        torso.position.set(0, 1.26, -0.08);
        torso.rotation.x = 0.22;
        rider.add(torso);

        const helmet = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 16, 16),
            new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.28, metalness: 0.25 })
        );
        helmet.position.set(0, 1.7, 0.04);
        rider.add(helmet);

        const visor = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.1, 0.14),
            new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.9, roughness: 0.1 })
        );
        visor.position.set(0, 1.69, 0.2);
        rider.add(visor);

        [-0.22, 0.22].forEach((sideX) => {
            const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.52, 6), jacketMat);
            arm.position.set(sideX, 1.32, 0.2);
            arm.rotation.x = -1.05;
            rider.add(arm);

            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.52, 6), jeansMat);
            leg.position.set(sideX * 0.85, 0.72, 0.06);
            leg.rotation.x = 0.42;
            rider.add(leg);
        });
        return rider;
    }

    const scooterGroup = new THREE.Group();
    {
        const sRear = createSpokedWheel(0.3, 0.085, 0xfef08a);
        sRear.position.set(0, 0.34, -0.72);
        const sFront = createSpokedWheel(0.3, 0.085, 0xfef08a);
        sFront.position.set(0, 0.34, 0.76);
        scooterGroup.add(sRear, sFront);

        const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.22 });
        const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.88, roughness: 0.18 });

        // Curved Scooter Rear Cowl
        const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.44, 0.88), bodyMat);
        rearBody.position.set(0, 0.58, -0.45);
        scooterGroup.add(rearBody);

        // Tail Light
        const tailLight = new THREE.Mesh(
            new THREE.BoxGeometry(0.2, 0.1, 0.06),
            new THREE.MeshBasicMaterial({ color: 0xfb7185 })
        );
        tailLight.position.set(0, 0.68, -0.9);
        scooterGroup.add(tailLight);

        // Floorboard
        const floorboard = new THREE.Mesh(
            new THREE.BoxGeometry(0.44, 0.08, 0.68),
            new THREE.MeshStandardMaterial({ color: 0x1e293b })
        );
        floorboard.position.set(0, 0.4, 0.14);
        scooterGroup.add(floorboard);

        // Front Apron / Leg Shield
        const shield = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.78, 0.2), bodyMat);
        shield.position.set(0, 0.74, 0.58);
        shield.rotation.x = -0.22;
        scooterGroup.add(shield);

        // Front Mudguard
        const mudguard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.42), bodyMat);
        mudguard.position.set(0, 0.6, 0.76);
        mudguard.rotation.x = -0.2;
        scooterGroup.add(mudguard);

        // Leather Saddle Seat
        const scooterSeat = new THREE.Mesh(
            new THREE.BoxGeometry(0.38, 0.14, 0.58),
            new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.75 })
        );
        scooterSeat.position.set(0, 0.86, -0.34);
        scooterGroup.add(scooterSeat);

        // Handlebars & Mirrors
        const sBar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.16), bodyMat);
        sBar.position.set(0, 1.16, 0.52);
        scooterGroup.add(sBar);

        [-0.3, 0.3].forEach((mx) => {
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 6), chromeMat);
            stem.position.set(mx, 1.26, 0.52);
            const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.03), chromeMat);
            mirror.position.set(mx, 1.35, 0.52);
            scooterGroup.add(stem, mirror);
        });

        // Headlamp + Cone
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        lamp.position.set(0, 1.16, 0.62);
        scooterGroup.add(lamp);

        const sBeam = new THREE.Mesh(
            new THREE.ConeGeometry(1.35, 5.5, 16, 1, true),
            new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
        );
        sBeam.rotation.x = -Math.PI / 2;
        sBeam.position.set(0, 0.75, 3.4);
        scooterGroup.add(sBeam);

        scooterGroup.add(createRiderMesh());
    }
    vehicleRoot.add(scooterGroup);

    // Exhaust Puff Trail
    const exhaustTrail = [];
    const puffGeo = new THREE.SphereGeometry(0.14, 6, 6);
    const puffMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.45 });
    for (let p = 0; p < 8; p++) {
        const puff = new THREE.Mesh(puffGeo, puffMat.clone());
        puff.visible = false;
        scene.add(puff);
        exhaustTrail.push({ mesh: puff, life: 0 });
    }
    let puffIndex = 0;
    let puffCooldown = 0;

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    let cruiseLoopProgress = 0;
    let currentCurveT = 0;
    let prevCurveT = 0;
    let laneSteerOffset = 0;
    let currentSideBias = -2.2;
    const clock = new THREE.Clock();

    function animate() {
        window.requestAnimationFrame(animate);
        const dt = Math.min(0.05, clock.getDelta());
        const elapsed = clock.elapsedTime;

        if (keyState.forward) {
            window.scrollBy(0, 620 * dt);
        } else if (keyState.backward) {
            window.scrollBy(0, -620 * dt);
        }

        const targetSteer = (keyState.right ? 1.15 : 0) - (keyState.left ? 1.15 : 0) + mouseX * 0.55;
        laneSteerOffset += (targetSteer - laneSteerOffset) * 0.08;

        let desiredT;
        if (isCruising) {
            cruiseLoopProgress = (cruiseLoopProgress + dt * 0.038) % 1;
            desiredT = cruiseLoopProgress;
            const cruiseStop = Math.round((cruiseLoopProgress / 0.85) * (TOTAL_STOPS - 1)) % TOTAL_STOPS;
            setActiveStopUI(cruiseStop);
            if (progressFill) {
                progressFill.style.width = `${(cruiseLoopProgress * 100).toFixed(2)}%`;
            }
        } else {
            desiredT = targetScrollProgress * 0.84;
            cruiseLoopProgress = desiredT;
        }

        let deltaT = desiredT - currentCurveT;
        if (deltaT < -0.5) deltaT += 1.0;
        if (deltaT > 0.5) deltaT -= 1.0;

        currentCurveT = (currentCurveT + deltaT * 0.075 + 1.0) % 1.0;

        let stepDelta = currentCurveT - prevCurveT;
        if (stepDelta < -0.5) stepDelta += 1.0;
        if (stepDelta > 0.5) stepDelta -= 1.0;
        prevCurveT = currentCurveT;

        const bikePos = roadCurve.getPointAt(currentCurveT);
        const tangent = roadCurve.getTangentAt(currentCurveT).normalize();
        const nextTangent = roadCurve.getTangentAt((currentCurveT + 0.015) % 1.0).normalize();
        const sideNormal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

        vehicleRoot.position.copy(bikePos).addScaledVector(sideNormal, laneSteerOffset);
        vehicleRoot.rotation.set(0, Math.atan2(tangent.x, tangent.z), 0);

        const turnDelta = nextTangent.x * tangent.z - nextTangent.z * tangent.x;
        const lean = THREE.MathUtils.clamp(turnDelta * 2.5 - laneSteerOffset * 0.12, -0.24, 0.24);
        scooterGroup.rotation.z = lean;
        scooterGroup.position.y = Math.sin(elapsed * 15) * 0.008;

        spinningWheels.forEach((w) => {
            w.rotation.x += stepDelta * 340;
        });

        // Exhaust puffs
        puffCooldown -= dt;
        if (Math.abs(stepDelta) > 0.00018 && puffCooldown <= 0) {
            puffCooldown = 0.05;
            const item = exhaustTrail[puffIndex % exhaustTrail.length];
            puffIndex++;
            item.mesh.position.copy(vehicleRoot.position).addScaledVector(tangent, -1.0);
            item.mesh.position.y = 0.42;
            item.mesh.scale.setScalar(0.8);
            item.mesh.material.opacity = 0.5;
            item.mesh.visible = true;
            item.life = 1.0;
        }

        exhaustTrail.forEach((item) => {
            if (item.life > 0) {
                item.life -= dt * 2.2;
                item.mesh.position.y += dt * 0.8;
                item.mesh.scale.addScalar(dt * 1.8);
                item.mesh.material.opacity = Math.max(0, item.life * 0.45);
                if (item.life <= 0) item.mesh.visible = false;
            }
        });

        // Glowing orbs
        swirlingOrbs.forEach((orb, idx) => {
            orb.rotation.y = elapsed * (1.0 + idx * 0.3);
            orb.children[1].rotation.z = elapsed * 1.5;
            orb.children[2].rotation.y = -elapsed * 1.3;
            const dist = orb.position.distanceTo(vehicleRoot.position);
            orb.scale.setScalar(dist < 9 ? 1.28 + Math.sin(elapsed * 8) * 0.1 : 1.0);
        });

        // Side-aware chase camera: places the Scooter squarely in the OPEN half opposite the active card!
        const isMobile = window.innerWidth <= 720;
        const isCardOnLeft = currentStop % 2 === 0;
        const targetSideBias = isMobile ? 0 : (isCardOnLeft ? -2.45 : 2.45);
        currentSideBias += (targetSideBias - currentSideBias) * 0.06;

        const camDist = isMobile ? 7.4 : 7.2;
        const camHeight = isMobile ? 2.55 : 2.7;
        const camOffset = tangent.clone().multiplyScalar(-camDist);
        camOffset.y += camHeight - mouseY * 0.16;
        camOffset.addScaledVector(sideNormal, currentSideBias + mouseX * 0.25);
        camera.position.copy(bikePos).add(camOffset);

        const lookTarget = bikePos.clone().addScaledVector(tangent, 12.0);
        lookTarget.addScaledVector(sideNormal, currentSideBias * 0.78);
        lookTarget.y += isMobile ? 2.85 : 2.15;
        camera.lookAt(lookTarget);

        renderer.render(scene, camera);
    }

    animate();
})();
