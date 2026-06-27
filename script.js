// ============================================
// TECHFEST 2050: FUTURISTIC 3D WEBSITE
// Production-Ready JavaScript
// ============================================

// GLOBAL VARIABLES
let scene, camera, renderer;
let techfestCore;
let particles = [];
const particleCount = 100;

// ============================================
// INITIALIZATION
// ============================================
window.addEventListener('DOMContentLoaded', () => {
    initThreeJS();
    initParticles();
    initScrollAnimations();
    initCounters();
    initHoloCards();
    attachEventListeners();
    animate();
});

// ============================================
// THREE.JS SETUP
// ============================================
function initThreeJS() {
    // Scene Setup
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x050812, 2000, 3500);

    // Camera Setup
    const canvas = document.getElementById('heroCanvas');
    camera = new THREE.PerspectiveCamera(
        75,
        canvas.clientWidth / canvas.clientHeight,
        0.1,
        10000
    );
    camera.position.z = 100;

    // Renderer Setup
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x050812, 0.1);

    // LIGHTING
    // Ambient Light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    // Point Lights - Neon Glow
    const light1 = new THREE.PointLight(0x00d9ff, 1.5, 500);
    light1.position.set(100, 100, 100);
    scene.add(light1);

    const light2 = new THREE.PointLight(0x6a00ff, 1, 400);
    light2.position.set(-100, -100, 100);
    scene.add(light2);

    const light3 = new THREE.PointLight(0xff006e, 0.8, 300);
    light3.position.set(0, 100, -100);
    scene.add(light3);

    // CREATE TECHFEST CORE - Main 3D Element
    createTechfestCore();

    // Handle Window Resize
    window.addEventListener('resize', onWindowResize);
}

// Create the main 3D Techfest Core
function createTechfestCore() {
    const group = new THREE.Group();

    // Central Sphere
    const geometry = new THREE.IcosahedronGeometry(30, 4);
    const material = new THREE.MeshPhongMaterial({
        color: 0x00d9ff,
        emissive: 0x00d9ff,
        emissiveIntensity: 0.3,
        wireframe: false,
        shininess: 100
    });
    techfestCore = new THREE.Mesh(geometry, material);
    group.add(techfestCore);

    // Wireframe Ring
    const ringGeometry = new THREE.BufferGeometry();
    const ringPoints = [];
    for (let i = 0; i <= 64; i++) {
        const angle = (i / 64) * Math.PI * 2;
        ringPoints.push(
            Math.cos(angle) * 50,
            0,
            Math.sin(angle) * 50
        );
    }
    ringGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ringPoints), 3));

    const ringMaterial = new THREE.LineBasicMaterial({ color: 0x6a00ff, linewidth: 2 });
    const ring1 = new THREE.Line(ringGeometry, ringMaterial);
    group.add(ring1);

    const ring2 = ring1.clone();
    ring2.rotation.x = Math.PI / 3;
    group.add(ring2);

    const ring3 = ring1.clone();
    ring3.rotation.z = Math.PI / 2.5;
    group.add(ring3);

    // Rotating Particles Around Core
    for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const distance = 70;
        const x = Math.cos(angle) * distance;
        const z = Math.sin(angle) * distance;

        const smallGeom = new THREE.OctahedronGeometry(5, 0);
        const smallMat = new THREE.MeshPhongMaterial({
            color: i % 2 === 0 ? 0x00ff88 : 0xff006e,
            emissive: i % 2 === 0 ? 0x00ff88 : 0xff006e,
            emissiveIntensity: 0.5
        });
        const smallMesh = new THREE.Mesh(smallGeom, smallMat);
        smallMesh.position.set(x, 0, z);
        smallMesh.userData.angle = angle;
        smallMesh.userData.distance = distance;
        group.add(smallMesh);
    }

    scene.add(group);
    group.position.z = -50;
}

// ============================================
// PARTICLE SYSTEM
// ============================================
function initParticles() {
    const container = document.getElementById('particles');

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 4 + 1}px;
            height: ${Math.random() * 4 + 1}px;
            background: radial-gradient(circle, ${['#00d9ff', '#6a00ff', '#ff006e', '#00ff88'][Math.floor(Math.random() * 4)]}, transparent);
            border-radius: 50%;
            opacity: ${Math.random() * 0.5 + 0.3};
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            box-shadow: 0 0 ${Math.random() * 10 + 5}px currentColor;
            animation: float ${Math.random() * 10 + 15}s linear infinite,
                       glow ${Math.random() * 3 + 2}s ease-in-out infinite;
        `;

        container.appendChild(particle);
        particles.push({
            element: particle,
            x: Math.random() * 100,
            y: Math.random() * 100,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5
        });
    }

    // Add CSS animations dynamically
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0% { transform: translateY(0px) scale(1); }
            50% { transform: translateY(-20px) scale(1.2); }
            100% { transform: translateY(0px) scale(1); }
        }
        @keyframes glow {
            0%, 100% { opacity: 0.3; }
            50% { opacity: 0.8; }
        }
    `;
    document.head.appendChild(style);
}

// ============================================
// SCROLL ANIMATIONS
// ============================================
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.8s ease-out forwards';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all animated sections
    document.querySelectorAll('.tech-section, .stat-card, .hologram-card').forEach(el => {
        el.style.opacity = '0';
        observer.observe(el);
    });
}

// ============================================
// ANIMATED COUNTERS
// ============================================
function initCounters() {
    const counters = document.querySelectorAll('.stat-number');
    const observerOptions = { threshold: 0.5 };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted');
                const target = parseInt(entry.target.dataset.target);
                animateCounter(entry.target, target);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 60;
    const duration = 2000;
    const startTime = Date.now();

    function update() {
        const elapsed = Date.now() - startTime;
        if (elapsed < duration) {
            current = Math.floor((elapsed / duration) * target);
            element.textContent = current;
            requestAnimationFrame(update);
        } else {
            element.textContent = target;
        }
    }

    update();
}

// ============================================
// HOLOGRAPHIC CARDS
// ============================================
function initHoloCards() {
    const cards = document.querySelectorAll('.hologram-card');

    cards.forEach(card => {
        // Add 3D perspective effect on mouse move
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const rotX = (y / rect.height - 0.5) * 15;
            const rotY = (x / rect.width - 0.5) * 15;

            card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.05)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });
}

// ============================================
// EVENT LISTENERS
// ============================================
function attachEventListeners() {
    // Mouse move for 3D core interaction
    document.addEventListener('mousemove', onMouseMove);

    // Scroll for parallax effect
    window.addEventListener('scroll', onScroll);
}

function onMouseMove(event) {
    if (!techfestCore) return;

    const x = (event.clientX / window.innerWidth) * 2 - 1;
    const y = -(event.clientY / window.innerHeight) * 2 + 1;

    techfestCore.rotation.x += y * 0.005;
    techfestCore.rotation.y += x * 0.005;
}

function onScroll() {
    const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight));

    if (techfestCore) {
        techfestCore.rotation.z += scrollPercent * 0.01;
    }

    // Update hero background based on scroll
    const hero = document.getElementById('hero');
    hero.style.opacity = Math.max(0, 1 - scrollPercent * 1.5);
}

// ============================================
// WINDOW RESIZE HANDLER
// ============================================
function onWindowResize() {
    const canvas = document.getElementById('heroCanvas');
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

// ============================================
// ANIMATION LOOP
// ============================================
function animate() {
    requestAnimationFrame(animate);

    // Rotate Techfest Core
    if (techfestCore) {
        techfestCore.rotation.x += 0.0003;
        techfestCore.rotation.y += 0.0005;
        techfestCore.rotation.z += 0.0002;

        // Pulsing effect
        const scale = 1 + Math.sin(Date.now() * 0.001) * 0.05;
        techfestCore.scale.set(scale, scale, scale);

        // Rotate orbiting particles
        techfestCore.children.forEach((child, index) => {
            if (child.userData.distance) {
                child.userData.angle += 0.003 + index * 0.0001;
                child.position.x = Math.cos(child.userData.angle) * child.userData.distance;
                child.position.z = Math.sin(child.userData.angle) * child.userData.distance;
                child.rotation.x += 0.005;
                child.rotation.y += 0.008;
            }
        });
    }

    renderer.render(scene, camera);
}

// ============================================
// CTA BUTTON HANDLER
// ============================================
function handleRegisterClick() {
    // Create a cool animation effect
    const btn = event.target;
    btn.style.transform = 'scale(0.95)';

    setTimeout(() => {
        btn.style.transform = 'scale(1)';
    }, 100);

    // Show notification
    showNotification('Registration portal opening...');
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #00d9ff, #6a00ff);
        color: #050812;
        padding: 20px 40px;
        border-radius: 50px;
        font-weight: 700;
        z-index: 9999;
        animation: notificationSlide 0.5s ease-out;
        box-shadow: 0 0 40px rgba(0, 217, 255, 0.5);
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'notificationSlide 0.5s ease-out reverse';
        setTimeout(() => notification.remove(), 500);
    }, 2000);
}

// Add notification animation
const style = document.createElement('style');
style.textContent = `
    @keyframes notificationSlide {
        from {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.8);
        }
        to {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
        }
    }
`;
document.head.appendChild(style);

// ============================================
// SMOOTH SCROLL UTILITY
// ============================================
function smoothScroll(target) {
    target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// ============================================
// PERFORMANCE OPTIMIZATION
// ============================================

// Reduce quality on mobile
if (window.innerWidth < 768) {
    renderer.setPixelRatio(1);
}

// Enable lazy loading for images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img.lazy').forEach(img => imageObserver.observe(img));
}

// ============================================
// KEYBOARD NAVIGATION (ACCESSIBILITY)
// ============================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
        window.scrollBy({ top: 200, behavior: 'smooth' });
    } else if (e.key === 'ArrowUp') {
        window.scrollBy({ top: -200, behavior: 'smooth' });
    } else if (e.key === 'Home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (e.key === 'End') {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }
});

// ============================================
// AMBIENT SOUND EFFECT (Optional - Disabled by default)
// ============================================
function playAmbientSound() {
    // Creates a subtle background audio effect
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.frequency.value = 50;
    gain.gain.setValueAtTime(0, audioContext.currentTime);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.1);
}

// ============================================
// ANALYTICS & PERFORMANCE TRACKING
// ============================================
window.addEventListener('load', () => {
    const performanceData = window.performance.timing;
    const pageLoadTime = performanceData.loadEventEnd - performanceData.navigationStart;
    console.log(`Page Load Time: ${pageLoadTime}ms`);

    // Report performance metrics (for production)
    if (window.performance && window.performance.measure) {
        console.log('Performance Metrics:', {
            'First Contentful Paint': performance.getEntriesByName('first-contentful-paint')[0],
            'Largest Contentful Paint': performance.getEntriesByName('largest-contentful-paint')[0]
        });
    }
});

// ============================================
// EXPORT FOR FUTURE EXTENSIONS
// ============================================
window.Techfest = {
    scene,
    camera,
    renderer,
    handleRegisterClick,
    smoothScroll,
    playAmbientSound
};

console.log('🚀 Techfest 2050 - Gateway to the Future is loaded and ready!');
