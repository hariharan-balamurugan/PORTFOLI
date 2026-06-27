/* ============================================================
   HARI HARAN — PORTFOLIO JAVASCRIPT
   Features: Three.js 3D, Custom Cursor, Typed Text,
             Scroll Animations, Form Validation, Filter,
             Navbar scroll effects, Back-to-top
   ============================================================ */

'use strict';

// ===== UTILITY =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ===== LOADER =====
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = $('#loader');
    if (loader) {
      loader.classList.add('hidden');
      document.body.style.overflow = 'auto';
    }
    initAnimations();
  }, 1600);
});

document.body.style.overflow = 'hidden';

// ===== NEURAL NETWORK HERO BACKGROUND (2D Canvas) =====
(function initHeroCanvas() {
  const canvas = $('#hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W = window.innerWidth;
  let H = window.innerHeight;
  canvas.width  = W;
  canvas.height = H;

  // --- Config ---
  const NODE_COUNT   = 90;
  const MAX_DIST     = 180;
  const NODE_RADIUS  = 2.5;
  const SPEED        = 0.45;
  const MOUSE_RADIUS = 160;

  // Palette
  const palette = ['#00c9a7', '#00eaff', '#43e97b', '#ff6584', '#7efff5'];

  // --- Nodes ---
  const nodes = Array.from({ length: NODE_COUNT }, () => ({
    x:  Math.random() * W,
    y:  Math.random() * H,
    vx: (Math.random() - 0.5) * SPEED,
    vy: (Math.random() - 0.5) * SPEED,
    r:  NODE_RADIUS + Math.random() * 1.5,
    color: palette[Math.floor(Math.random() * palette.length)],
    pulse: Math.random() * Math.PI * 2,  // phase offset
    pulseSpeed: 0.02 + Math.random() * 0.02,
  }));

  // --- Signal pulses along edges ---
  const signals = [];
  function spawnSignal() {
    const a = Math.floor(Math.random() * NODE_COUNT);
    const b = Math.floor(Math.random() * NODE_COUNT);
    if (a === b) return;
    const dx = nodes[b].x - nodes[a].x;
    const dy = nodes[b].y - nodes[a].y;
    if (Math.hypot(dx, dy) < MAX_DIST) {
      signals.push({ a, b, t: 0, color: palette[Math.floor(Math.random() * palette.length)] });
    }
  }
  setInterval(spawnSignal, 220);

  // --- Mouse ---
  let mx = -9999, my = -9999;
  window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  window.addEventListener('mouseleave', () => { mx = -9999; my = -9999; });

  // --- Resize ---
  window.addEventListener('resize', () => {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width  = W;
    canvas.height = H;
  });

  // --- Draw ---
  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Move nodes
    nodes.forEach(n => {
      n.pulse += n.pulseSpeed;

      // Mouse repulsion
      const mdx = n.x - mx;
      const mdy = n.y - my;
      const md  = Math.hypot(mdx, mdy);
      if (md < MOUSE_RADIUS && md > 0) {
        const force = (MOUSE_RADIUS - md) / MOUSE_RADIUS * 0.6;
        n.vx += (mdx / md) * force;
        n.vy += (mdy / md) * force;
      }

      // Dampen & move
      n.vx *= 0.98;
      n.vy *= 0.98;
      // Clamp speed
      const spd = Math.hypot(n.vx, n.vy);
      if (spd > SPEED * 3) { n.vx = (n.vx / spd) * SPEED * 3; n.vy = (n.vy / spd) * SPEED * 3; }
      // Restore drift
      if (spd < SPEED * 0.5) { n.vx += (Math.random() - 0.5) * 0.05; n.vy += (Math.random() - 0.5) * 0.05; }

      n.x += n.vx;
      n.y += n.vy;

      // Bounce
      if (n.x < 0)  { n.x = 0;  n.vx *= -1; }
      if (n.x > W)  { n.x = W;  n.vx *= -1; }
      if (n.y < 0)  { n.y = 0;  n.vy *= -1; }
      if (n.y > H)  { n.y = H;  n.vy *= -1; }
    });

    // Draw edges
    for (let i = 0; i < NODE_COUNT; i++) {
      for (let j = i + 1; j < NODE_COUNT; j++) {
        const dx   = nodes[j].x - nodes[i].x;
        const dy   = nodes[j].y - nodes[i].y;
        const dist = Math.hypot(dx, dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.28;
          ctx.save();
          ctx.globalAlpha = alpha;
          // Gradient edge: node i color → node j color
          const grad = ctx.createLinearGradient(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y);
          grad.addColorStop(0, nodes[i].color);
          grad.addColorStop(1, nodes[j].color);
          ctx.strokeStyle = grad;
          ctx.lineWidth   = 0.8;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // Draw signal pulses
    for (let s = signals.length - 1; s >= 0; s--) {
      const sig = signals[s];
      sig.t += 0.025;
      if (sig.t >= 1) { signals.splice(s, 1); continue; }
      const na = nodes[sig.a];
      const nb = nodes[sig.b];
      const px  = na.x + (nb.x - na.x) * sig.t;
      const py  = na.y + (nb.y - na.y) * sig.t;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, 9);
      glow.addColorStop(0, sig.color + 'ff');
      glow.addColorStop(1, sig.color + '00');
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Draw nodes
    nodes.forEach(n => {
      const pulseFactor = 0.7 + 0.3 * Math.sin(n.pulse);
      const glowR = n.r * 4 * pulseFactor;

      // Outer glow
      const glow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glowR);
      glow.addColorStop(0, n.color + 'cc');
      glow.addColorStop(1, n.color + '00');
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(n.x, n.y, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Core dot
      ctx.save();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = n.color;
      ctx.shadowColor = n.color;
      ctx.shadowBlur  = 10;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r * pulseFactor, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    requestAnimationFrame(draw);
  }

  draw();
})();


// ===== THREE.JS — SKILLS CANVAS (Data Sphere + Orbiting Rings) =====
(function initSkillsCanvas() {
  const canvas = $('#skills-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 6;

  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();

  // --- Core: Glowing Icosahedron (wireframe) ---
  const icoGeo = new THREE.IcosahedronGeometry(1.2, 1);
  const icoMat = new THREE.MeshBasicMaterial({
    color: 0x6c63ff,
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  });
  const icosahedron = new THREE.Mesh(icoGeo, icoMat);
  scene.add(icosahedron);

  // Inner solid core with different color
  const innerGeo = new THREE.IcosahedronGeometry(0.7, 0);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0x00d4ff,
    wireframe: true,
    transparent: true,
    opacity: 0.4,
  });
  const innerCore = new THREE.Mesh(innerGeo, innerMat);
  scene.add(innerCore);

  // --- Ring 1: Orbiting colored particles ---
  const ring1Count = 80;
  const ring1Positions = new Float32Array(ring1Count * 3);
  const ring1Colors   = new Float32Array(ring1Count * 3);
  const ring1Radius = 2.2;
  const ring1Palette = [
    new THREE.Color('#6c63ff'),
    new THREE.Color('#00d4ff'),
    new THREE.Color('#43e97b'),
    new THREE.Color('#f5576c'),
  ];
  for (let i = 0; i < ring1Count; i++) {
    const angle = (i / ring1Count) * Math.PI * 2;
    const spread = (Math.random() - 0.5) * 0.3;
    ring1Positions[i * 3]     = Math.cos(angle) * (ring1Radius + spread);
    ring1Positions[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
    ring1Positions[i * 3 + 2] = Math.sin(angle) * (ring1Radius + spread);
    const c = ring1Palette[i % ring1Palette.length];
    ring1Colors[i * 3] = c.r; ring1Colors[i * 3 + 1] = c.g; ring1Colors[i * 3 + 2] = c.b;
  }
  const ring1Geo = new THREE.BufferGeometry();
  ring1Geo.setAttribute('position', new THREE.BufferAttribute(ring1Positions, 3));
  ring1Geo.setAttribute('color',    new THREE.BufferAttribute(ring1Colors, 3));
  const ring1Mat = new THREE.PointsMaterial({ size: 0.07, vertexColors: true, transparent: true, opacity: 0.9, sizeAttenuation: true });
  const ring1 = new THREE.Points(ring1Geo, ring1Mat);
  scene.add(ring1);

  // --- Ring 2: Tilted secondary orbit ---
  const ring2Count = 50;
  const ring2Positions = new Float32Array(ring2Count * 3);
  const ring2Radius = 1.75;
  for (let i = 0; i < ring2Count; i++) {
    const angle = (i / ring2Count) * Math.PI * 2;
    ring2Positions[i * 3]     = Math.cos(angle) * ring2Radius;
    ring2Positions[i * 3 + 1] = Math.sin(angle) * ring2Radius;
    ring2Positions[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
  }
  const ring2Geo = new THREE.BufferGeometry();
  ring2Geo.setAttribute('position', new THREE.BufferAttribute(ring2Positions, 3));
  const ring2Mat = new THREE.PointsMaterial({ size: 0.05, color: 0x43e97b, transparent: true, opacity: 0.6, sizeAttenuation: true });
  const ring2 = new THREE.Points(ring2Geo, ring2Mat);
  ring2.rotation.x = Math.PI / 3;
  scene.add(ring2);

  // --- Outer scattered glow cloud ---
  const cloudCount = 300;
  const cloudPos = new Float32Array(cloudCount * 3);
  for (let i = 0; i < cloudCount; i++) {
    const r = 3 + Math.random() * 1.5;
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    cloudPos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    cloudPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    cloudPos[i * 3 + 2] = r * Math.cos(phi);
  }
  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute('position', new THREE.BufferAttribute(cloudPos, 3));
  const cloudMat = new THREE.PointsMaterial({ size: 0.04, color: 0x6c63ff, transparent: true, opacity: 0.35, sizeAttenuation: true });
  const cloud = new THREE.Points(cloudGeo, cloudMat);
  scene.add(cloud);

  // Mouse interaction
  let mouseX = 0, mouseY = 0;
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
    mouseY = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
  });

  function animate() {
    requestAnimationFrame(animate);
    const t = Date.now() * 0.001;

    icosahedron.rotation.x = t * 0.3 + mouseY * 0.4;
    icosahedron.rotation.y = t * 0.4 + mouseX * 0.4;

    innerCore.rotation.x = -t * 0.5;
    innerCore.rotation.z =  t * 0.3;

    ring1.rotation.y = t * 0.5;
    ring2.rotation.z = t * 0.35;
    ring2.rotation.y = t * 0.2;

    cloud.rotation.y = t * 0.05;
    cloud.rotation.x = t * 0.03;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', resize);
})();


// ===== TYPED TEXT EFFECT =====
(function initTyped() {
  const el = $('#typed-roles');
  if (!el) return;

  const roles = [
    'Full Stack Apps',
    'React.js Interfaces',
    'Node.js Backends',
    'AI-Powered Systems',
    'Scalable Web Apps',
    'Smart Solutions',
  ];

  let roleIndex = 0, charIndex = 0, isDeleting = false;

  function type() {
    const current = roles[roleIndex];
    if (isDeleting) {
      el.textContent = current.substring(0, charIndex - 1);
      charIndex--;
    } else {
      el.textContent = current.substring(0, charIndex + 1);
      charIndex++;
    }

    if (!isDeleting && charIndex === current.length) {
      isDeleting = true;
      setTimeout(type, 1800);
      return;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }

    setTimeout(type, isDeleting ? 60 : 90);
  }
  setTimeout(type, 1000);
})();

// ===== CUSTOM CURSOR =====
(function initCursor() {
  const cursor = $('#cursor');
  const follower = $('#cursor-follower');
  if (!cursor || !follower) return;

  let fx = 0, fy = 0;
  let mx = 0, my = 0;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  function animateFollower() {
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  document.querySelectorAll('a, button, .project-card, .skill-tag').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(2)';
      follower.style.transform = 'translate(-50%, -50%) scale(0.5)';
      follower.style.opacity = '0.5';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%, -50%) scale(1)';
      follower.style.transform = 'translate(-50%, -50%) scale(1)';
      follower.style.opacity = '1';
    });
  });
})();

// ===== NAVBAR =====
(function initNavbar() {
  const navbar = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks = $('.nav-links');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveNav();
  });

  hamburger?.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active');
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  // Close mobile menu on link click
  $$('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  function updateActiveNav() {
    const sections = $$('section[id]');
    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - 100;
      if (window.scrollY >= top) current = section.id;
    });
    $$('.nav-link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  }
})();

// ===== SCROLL ANIMATIONS =====
function initAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Animate skill bars when skills section is visible
          if (entry.target.closest('#skills')) {
            animateSkillBars();
          }
          // Animate timeline items
          if (entry.target.closest('#timeline')) {
            animateTimelineItems();
          }
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
  );

  // Add reveal class to key elements
  const revealTargets = [
    '.about-text',
    '.about-cards',
    '.skill-category',
    '.proficiency-bars',
    '.project-card',
    '.timeline-item',
    '.contact-item',
    '.contact-form',
    '.resume-download-card',
  ];

  revealTargets.forEach(sel => {
    $$(sel).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${i * 0.08}s`;
      observer.observe(el);
    });
  });
}

// ===== SKILL BAR ANIMATION =====
let barsAnimated = false;
function animateSkillBars() {
  if (barsAnimated) return;
  barsAnimated = true;
  $$('.bar-fill').forEach(bar => {
    const width = bar.getAttribute('data-width');
    setTimeout(() => {
      bar.style.width = width + '%';
    }, 200);
  });
}

// ===== TIMELINE ANIMATION =====
let timelineAnimated = false;
function animateTimelineItems() {
  if (timelineAnimated) return;
  timelineAnimated = true;
  $$('.timeline-item').forEach((item, i) => {
    setTimeout(() => {
      item.style.opacity = '1';
      item.style.transform = 'translateX(0)';
    }, i * 150);
  });
}

// ===== PROJECT FILTERS =====
(function initFilters() {
  const filterBtns = $$('.filter-btn');
  const cards = $$('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      cards.forEach(card => {
        const categories = card.getAttribute('data-category') || '';
        const matches = filter === 'all' || categories.includes(filter);
        if (matches) {
          card.style.display = 'block';
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => {
            card.style.transition = 'all 0.4s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 10);
        } else {
          card.style.transition = 'all 0.3s ease';
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => { card.style.display = 'none'; }, 300);
        }
      });
    });
  });
})();

// ===== CONTACT FORM =====
(function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;

  function validate(field, errorEl) {
    if (!field.value.trim()) {
      errorEl.textContent = `${field.labels?.[0]?.textContent || 'This field'} is required.`;
      field.style.borderColor = '#ff6584';
      return false;
    }
    if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
      errorEl.textContent = 'Please enter a valid email address.';
      field.style.borderColor = '#ff6584';
      return false;
    }
    errorEl.textContent = '';
    field.style.borderColor = '';
    return true;
  }

  // Live validation
  $$('.form-input, .form-textarea').forEach(input => {
    const errorEl = input.closest('.form-group')?.querySelector('.form-error');
    if (errorEl) {
      input.addEventListener('blur', () => validate(input, errorEl));
      input.addEventListener('input', () => {
        if (errorEl.textContent) validate(input, errorEl);
      });
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameEl    = $('#contact-name');
    const emailEl   = $('#contact-email');
    const msgEl     = $('#contact-message');
    const submitBtn = $('#submit-btn');

    const nameErr  = nameEl.closest('.form-group').querySelector('.form-error');
    const emailErr = emailEl.closest('.form-group').querySelector('.form-error');
    const msgErr   = msgEl.closest('.form-group').querySelector('.form-error');

    const valid = [
      validate(nameEl,  nameErr),
      validate(emailEl, emailErr),
      validate(msgEl,   msgErr),
    ].every(Boolean);

    if (!valid) return;

    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').textContent = 'Sending…';

    // Simulate send (replace with actual fetch to your backend/Formspree)
    await new Promise(r => setTimeout(r, 1500));

    submitBtn.classList.add('sent');
    submitBtn.disabled = false;

    setTimeout(() => {
      submitBtn.classList.remove('sent');
      submitBtn.querySelector('.btn-text').textContent = 'Send Message';
      form.reset();
    }, 3000);
  });
})();

// ===== BACK TO TOP =====
(function initBackToTop() {
  const btn = $('#back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

// ===== SMOOTH SECTION TRANSITIONS =====
(function initSmoothLinks() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = $(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });
})();

// ===== KEYBOARD NAVIGATION =====
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const navLinks = $('.nav-links');
    const hamburger = $('#hamburger');
    if (navLinks?.classList.contains('open')) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  }
});

// ===== PARALLAX HERO =====
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  const heroContent = $('.hero-content');
  if (heroContent && scrollY < window.innerHeight) {
    heroContent.style.transform = `translateY(${scrollY * 0.15}px)`;
    heroContent.style.opacity = 1 - scrollY / (window.innerHeight * 0.8);
  }
});

// ===== COPY EMAIL =====
document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
  link.addEventListener('dblclick', (e) => {
    e.preventDefault();
    const email = link.href.replace('mailto:', '');
    navigator.clipboard?.writeText(email).then(() => {
      const original = link.textContent;
      link.textContent = '✅ Copied!';
      setTimeout(() => { link.textContent = original; }, 2000);
    });
  });
});

console.log('%c👋 Hey there! Built by Hari Haran B', 'color:#6c63ff;font-size:16px;font-weight:bold;');
console.log('%cStack: HTML · CSS · Three.js · Vanilla JS', 'color:#a0a0c0;font-size:12px;');
