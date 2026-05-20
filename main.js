/* Main.js - NextGenCoders Futuristic Core Engine */

import * as THREE from 'three';
import { gsap } from 'gsap';
import Lenis from 'lenis';

// Global Mouse Tracker Coordinates
const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

document.addEventListener('mousemove', (e) => {
  // Normalized coordinates (-1 to 1) for Three.js
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  
  // Raw pixel coordinates for standard cursor and tilt logic
  mouse.targetX = e.clientX;
  mouse.targetY = e.clientY;
});

/* ==========================================
   1. LENIS SMOOTH SCROLL INTEGRATION
   ========================================== */
let lenis;
function initSmoothScroll() {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Custom inertia ease
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    touchMultiplier: 2,
    infinite: false,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Synchronize scroll-based elements
  lenis.on('scroll', () => {
    updateScrollProgress();
    updateNavbarOnScroll();
    detectActiveSection();
  });
}

/* ==========================================
   2. CUSTOM INTERACTIVE CURSOR EXPERIENCE
   ========================================== */
function initCustomCursor() {
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  
  if (!dot || !ring) return;

  // Ring coordinates for interpolation (lerping)
  let ringX = 0;
  let ringY = 0;

  function updateCursor() {
    // Dot position is instantaneous
    dot.style.transform = `translate3d(${mouse.targetX}px, ${mouse.targetY}px, 0) translate(-50%, -50%)`;
    
    // Ring position has smooth interpolation (lerping)
    const dx = mouse.targetX - ringX;
    const dy = mouse.targetY - ringY;
    ringX += dx * 0.12;
    ringY += dy * 0.12;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

    requestAnimationFrame(updateCursor);
  }
  requestAnimationFrame(updateCursor);

  // Hook hover events for interactive cursor scaling
  const hoverables = document.querySelectorAll('[data-hover]');
  hoverables.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('hovered-element');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('hovered-element');
    });
  });

  // Hide custom cursor on touch devices / windows leave
  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity = '1';
    ring.style.opacity = '1';
  });
}

/* ==========================================
   3. GSAP INITIAL LOADER & PAGE ENTRANCE
   ========================================== */
function initPageLoadAnimations() {
  const loader = document.getElementById('loader');
  
  // Staggered entry animation elements
  const logo = document.querySelector('.logo-container');
  const navLinks = document.querySelectorAll('.nav-link');
  const hamburger = document.getElementById('hamburger-btn');
  const heading = document.querySelector('.hero-heading');
  const subheading = document.querySelector('.hero-subheading');
  const ctas = document.querySelector('.hero-ctas');

  window.addEventListener('load', () => {
    // End loading screen
    setTimeout(() => {
      gsap.to(loader, {
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        onComplete: () => {
          loader.style.visibility = 'hidden';
          loader.style.display = 'none';
          
          // Trigger Hero entry animations
          const tl = gsap.timeline();
          
          tl.to(logo, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' })
            .to(navLinks, { opacity: 1, y: 0, stagger: 0.08, duration: 0.5, ease: 'power2.out' }, '-=0.3')
            .to(hamburger, { opacity: 1, duration: 0.4 }, '-=0.4')
            .to(heading, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.2')
            .to(subheading, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, '-=0.5')
            .to(ctas, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, '-=0.4');
        }
      });
    }, 1000); // 1 second buffer to appreciate the beautiful load geometry
  });
}

/* ==========================================
   4. MAGNETIC CTA BUTTON EFFECTS
   ========================================== */
function initMagneticButtons() {
  const magneticButtons = document.querySelectorAll('.magnetic-btn');

  magneticButtons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      // Magnetic pull: offset button slightly toward the cursor position
      gsap.to(btn, {
        x: x * 0.35,
        y: y * 0.35,
        duration: 0.3,
        ease: 'power2.out'
      });
    });

    btn.addEventListener('mouseleave', () => {
      // Spring back to original position
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.4)'
      });
    });
  });
}

/* ==========================================
   5. NATIVE INTERSECTION OBSERVER REVEALS & STATS
   ========================================== */
function initScrollReveals() {
  // Section entry reveals
  const revealSections = document.querySelectorAll('.scroll-reveal');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        sectionObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealSections.forEach(section => {
    sectionObserver.observe(section);
  });

  // Counting Stats numbers observer
  const statsSection = document.getElementById('about');
  const counters = document.querySelectorAll('.stat-counter');
  let startedCounting = false;

  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !startedCounting) {
        startedCounting = true;
        counters.forEach(counter => {
          const target = +counter.getAttribute('data-target');
          const duration = 2000; // 2 seconds
          const stepTime = Math.abs(Math.floor(duration / target));
          let current = 0;

          const timer = setInterval(() => {
            current += 1;
            counter.textContent = current;
            if (current >= target) {
              counter.textContent = target;
              clearInterval(timer);
            }
          }, stepTime);
        });
        countObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.3
  });

  if (statsSection) {
    countObserver.observe(statsSection);
  }
}

/* ==========================================
   6. SERVICES GRID 3D TILT & GLOW CALCULATOR
   ========================================== */
function init3DTiltCards() {
  const tiltCards = document.querySelectorAll('.tilt-card');

  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // Mouse relative X inside card
      const y = e.clientY - rect.top;  // Mouse relative Y inside card

      // Update custom properties for CSS radial hover gradient positioning
      card.style.setProperty('--x', `${x}px`);
      card.style.setProperty('--y', `${y}px`);

      // 3D rotation angle calculations
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (centerY - y) / 12; // Cap rotation at 10-15 degrees
      const rotateY = (x - centerX) / 12;

      gsap.to(card, {
        rotateX: rotateX,
        rotateY: rotateY,
        scale: 1.02,
        duration: 0.3,
        ease: 'power2.out',
        transformPerspective: 1000
      });
    });

    card.addEventListener('mouseleave', () => {
      // Smoothly reset transformations
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        duration: 0.5,
        ease: 'power2.out'
      });
    });
  });
}

/* ==========================================
   7. PORTFOLIO FILTER SYSTEM
   ========================================== */
function initPortfolioFilter() {
  const filterPills = document.querySelectorAll('.filter-pill');
  const portfolioGrid = document.getElementById('portfolio-grid');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  if (!portfolioGrid) return;

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      // Toggle active filter pill classes
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const filter = pill.getAttribute('data-filter');

      // Grid visual wrap out transition
      gsap.to(portfolioGrid, {
        opacity: 0,
        duration: 0.25,
        onComplete: () => {
          portfolioItems.forEach(item => {
            const category = item.getAttribute('data-category');
            if (filter === 'all' || category === filter) {
              item.classList.remove('filtered-out');
            } else {
              item.classList.add('filtered-out');
            }
          });

          // Grid visual fade back in transition
          gsap.to(portfolioGrid, {
            opacity: 1,
            duration: 0.35,
            ease: 'power2.out'
          });
        }
      });
    });
  });
}

/* ==========================================
   8. THREE.JS SCENE A: CRYSTAL HERO OBJECT
   ========================================== */
let heroScene, heroCamera, heroRenderer, crystalGroup;
function initHero3DScene() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  // Initialize Scene, Camera, WebGLRenderer
  heroScene = new THREE.Scene();
  heroCamera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  heroCamera.position.z = 6;

  heroRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  heroRenderer.setSize(window.innerWidth, window.innerHeight);
  heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  crystalGroup = new THREE.Group();
  heroScene.add(crystalGroup);

  // 1. Crystal Geometry: Octahedron
  const geometry = new THREE.OctahedronGeometry(1.6, 0); // Detail 0 yields crisp faceted crystal geometry
  
  // 2. Crystal Material: MeshPhysicalMaterial simulating refraction glass
  const crystalMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 1,
    transmission: 0.9,      // Glass transparent factor
    roughness: 0.08,        // sleek smooth facets
    metalness: 0.05,
    ior: 1.56,              // index of refraction
    thickness: 1.8,         // volume depth refraction
    specularIntensity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide
  });

  const crystal = new THREE.Mesh(geometry, crystalMaterial);
  crystalGroup.add(crystal);

  // Add crystal wireframe overlay for tech edges
  const wireGeometry = new THREE.OctahedronGeometry(1.61, 0);
  const wireMaterial = new THREE.MeshBasicMaterial({
    color: 0x00E5FF,
    wireframe: true,
    transparent: true,
    opacity: 0.2
  });
  const wireMesh = new THREE.Mesh(wireGeometry, wireMaterial);
  crystalGroup.add(wireMesh);

  // 3. Orbiting Colored Point Lights
  const lightCyan = new THREE.PointLight(0x00E5FF, 12, 10);
  const lightPurple = new THREE.PointLight(0x7C3AED, 15, 10);
  heroScene.add(lightCyan);
  heroScene.add(lightPurple);

  // Ambient atmospheric light
  const ambientLight = new THREE.AmbientLight(0x0B1023, 1.5);
  heroScene.add(ambientLight);

  // Soft directional key light
  const keyLight = new THREE.DirectionalLight(0x3B82F6, 2.5);
  keyLight.position.set(5, 5, 5);
  heroScene.add(keyLight);

  // Animation ticks and mouse sways
  let time = 0;
  let targetRotX = 0;
  let targetRotY = 0;

  function animateHeroScene() {
    requestAnimationFrame(animateHeroScene);

    time += 0.005;

    // Orbit point lights around crystal for beautiful faceted refraction shifts
    lightCyan.position.x = Math.sin(time * 1.5) * 3;
    lightCyan.position.z = Math.cos(time * 1.5) * 3;
    lightCyan.position.y = Math.sin(time) * 1.5;

    lightPurple.position.x = Math.sin(time * 1.2 + Math.PI) * 3;
    lightPurple.position.z = Math.cos(time * 1.2 + Math.PI) * 3;
    lightPurple.position.y = Math.cos(time) * 1.5;

    // Baseline slow rotation
    crystalGroup.rotation.y += 0.004;
    crystalGroup.rotation.x += 0.002;

    // React subtly to mouse sway
    targetRotY = mouse.x * 0.4;
    targetRotX = -mouse.y * 0.4;

    // Linear interpolation (lerp) for smooth reactive cursor sways
    crystalGroup.rotation.y += (targetRotY - crystalGroup.rotation.y) * 0.05;
    crystalGroup.rotation.x += (targetRotX - crystalGroup.rotation.x) * 0.05;

    heroRenderer.render(heroScene, heroCamera);
  }
  animateHeroScene();

  // Resize handler
  window.addEventListener('resize', () => {
    heroCamera.aspect = window.innerWidth / window.innerHeight;
    heroCamera.updateProjectionMatrix();
    heroRenderer.setSize(window.innerWidth, window.innerHeight);
  });
}

/* ==========================================
   9. THREE.JS SCENE B: HOLOGRAM MID TRANSITION
   ========================================== */
let transScene, transCamera, transRenderer, torusMesh, particleSystem;
function initTransition3DScene() {
  const canvas = document.getElementById('transition-canvas');
  const section = document.getElementById('cinematic-3d');
  if (!canvas || !section) return;

  const rect = section.getBoundingClientRect();

  // Setup Three context
  transScene = new THREE.Scene();
  transCamera = new THREE.PerspectiveCamera(45, window.innerWidth / rect.height, 0.1, 100);
  transCamera.position.z = 7;

  transRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  transRenderer.setSize(window.innerWidth, rect.height);
  transRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // 1. Core Holographic Wireframe Torus Geometry
  const torusGeom = new THREE.TorusGeometry(1.8, 0.6, 16, 80);
  const torusMaterial = new THREE.MeshBasicMaterial({
    color: 0x00E5FF, // Neon cyan
    wireframe: true,
    transparent: true,
    opacity: 0.35
  });
  torusMesh = new THREE.Mesh(torusGeom, torusMaterial);
  transScene.add(torusMesh);

  // Subtle second interior torus wireframe for visual complex geometry
  const innerTorusGeom = new THREE.TorusGeometry(1.8, 0.58, 8, 40);
  const innerTorusMat = new THREE.MeshBasicMaterial({
    color: 0x7C3AED, // deep purple wireframe
    wireframe: true,
    transparent: true,
    opacity: 0.2
  });
  const innerTorus = new THREE.Mesh(innerTorusGeom, innerTorusMat);
  torusMesh.add(innerTorus);

  // 2. Ground Perspective Digital Grid Floor
  // Main grid layout vanishing toward the horizon
  const gridHelper = new THREE.GridHelper(40, 40, 0x7C3AED, 0x111633);
  gridHelper.position.y = -2.5;
  gridHelper.rotation.x = 0; // standard flat floor plane
  transScene.add(gridHelper);

  // 3. Orbiting Particle Stream Field
  const particleCount = 280;
  const particleGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const orbitRadii = new Float32Array(particleCount);
  const orbitSpeeds = new Float32Array(particleCount);
  const orbitAngles = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.4 + Math.random() * 1.5; // Orbit path coordinates wrapper
    const speed = 0.005 + Math.random() * 0.015;
    
    positions[i * 3] = Math.sin(angle) * radius;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 1.5; // slight height offset
    positions[i * 3 + 2] = Math.cos(angle) * radius;

    orbitRadii[i] = radius;
    orbitAngles[i] = angle;
    orbitSpeeds[i] = speed;
  }

  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const particleMaterial = new THREE.PointsMaterial({
    color: 0x3B82F6, // Electric blue
    size: 0.05,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true
  });

  particleSystem = new THREE.Points(particleGeometry, particleMaterial);
  transScene.add(particleSystem);

  // Animation loop
  let time = 0;
  function animateTransitionScene() {
    requestAnimationFrame(animateTransitionScene);

    time += 0.003;

    // Slow primary torus rotations
    torusMesh.rotation.y += 0.005;
    torusMesh.rotation.x = Math.sin(time) * 0.2;

    // React gently to mouse positions
    const targetYRot = mouse.x * 0.5;
    const targetXRot = -mouse.y * 0.3;
    torusMesh.rotation.y += (targetYRot - torusMesh.rotation.y) * 0.05;
    torusMesh.rotation.x += (targetXRot - torusMesh.rotation.x) * 0.05;

    // Update elliptical particle trajectories orbit cycles
    const posAttribute = particleGeometry.getAttribute('position');
    for (let i = 0; i < particleCount; i++) {
      orbitAngles[i] += orbitSpeeds[i];
      
      const x = Math.sin(orbitAngles[i]) * orbitRadii[i];
      const z = Math.cos(orbitAngles[i]) * orbitRadii[i];
      
      posAttribute.setX(i, x);
      posAttribute.setZ(i, z);
    }
    posAttribute.needsUpdate = true;

    transRenderer.render(transScene, transCamera);
  }
  animateTransitionScene();

  // Resize handler
  window.addEventListener('resize', () => {
    const freshRect = section.getBoundingClientRect();
    transCamera.aspect = window.innerWidth / freshRect.height;
    transCamera.updateProjectionMatrix();
    transRenderer.setSize(window.innerWidth, freshRect.height);
  });
}

/* ==========================================
   10. SCROLL MANAGEMENT UTILITIES
   ========================================== */
// Update scrolling progress bar along document peak
function updateScrollProgress() {
  const scrollProgress = document.getElementById('scroll-progress');
  if (!scrollProgress) return;

  const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = (window.scrollY / totalHeight) * 100;
  scrollProgress.style.width = `${progress}%`;
}

// Compact and increase blur of navbar upon scroll exit
function updateNavbarOnScroll() {
  const navbarWrapper = document.querySelector('.navbar-wrapper');
  const backToTop = document.getElementById('back-to-top');

  if (window.scrollY > 50) {
    navbarWrapper.classList.add('navbar-scrolled');
  } else {
    navbarWrapper.classList.remove('navbar-scrolled');
  }

  if (window.scrollY > 500) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }
}

// Tracking viewport sections to automatically update navbar glows
function detectActiveSection() {
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  let currentSectionId = 'home';
  
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.clientHeight;
    
    // Add scroll offset buffers for more responsive active calculations
    if (window.scrollY >= sectionTop - 180) {
      currentSectionId = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentSectionId}`) {
      link.classList.add('active');
    }
  });
}

/* ==========================================
   11. MOBILE MENU DRAWER PANEL SLIDES
   ========================================== */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger-btn');
  const sidePanel = document.getElementById('mobile-menu-panel');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (!hamburger || !sidePanel) return;

  function toggleMenu() {
    hamburger.classList.toggle('active');
    sidePanel.classList.toggle('active');
    
    // Toggle scrolling locking on body
    if (sidePanel.classList.contains('active')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  hamburger.addEventListener('click', toggleMenu);

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      // Auto close side drawer panel on selection
      hamburger.classList.remove('active');
      sidePanel.classList.remove('active');
      document.body.style.overflow = '';
    });
  });
}

/* ==========================================
   12. CONTACT FORM AND SUBMIT NOTIFICATION
   ========================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('.btn-submit');
    const originalText = submitBtn.innerHTML;

    // Simulate tech transmission load
    submitBtn.innerHTML = 'Transmitting...';
    submitBtn.disabled = true;

    setTimeout(() => {
      // Display visual glowing alert card
      const notification = document.createElement('div');
      notification.style.cssText = `
        position: fixed;
        bottom: 2rem;
        left: 50%;
        transform: translate(-50%, 100px);
        background: rgba(11, 16, 35, 0.9);
        backdrop-filter: blur(20px);
        border: 1px solid var(--accent-cyan);
        border-radius: 12px;
        padding: 1.25rem 2rem;
        color: var(--text-primary);
        font-family: var(--font-headings);
        font-weight: 500;
        z-index: 10000;
        box-shadow: 0 0 25px rgba(0, 229, 255, 0.4);
        opacity: 0;
        transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.6s;
      `;
      notification.innerHTML = 'Transmission Received! Connecting within 24 hours. 🚀';
      document.body.appendChild(notification);

      // Slide notification upwards
      setTimeout(() => {
        notification.style.transform = 'translate(-50%, 0)';
        notification.style.opacity = '1';
      }, 50);

      // Reset form controls
      form.reset();
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;

      // Animate inputs out of focus
      const labels = form.querySelectorAll('.form-label');
      labels.forEach(label => label.style.color = '');

      // Remove notification after 4s
      setTimeout(() => {
        notification.style.transform = 'translate(-50%, 100px)';
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 600);
      }, 4000);

    }, 1500);
  });
}

/* ==========================================
   13. INITIALIZATION ORCHESTRATOR
   ========================================== */
document.addEventListener('DOMContentLoaded', () => {
  initPageLoadAnimations();
  initSmoothScroll();
  initCustomCursor();
  initMagneticButtons();
  initScrollReveals();
  init3DTiltCards();
  initPortfolioFilter();
  initMobileMenu();
  initContactForm();
  
  // Render Three.js environments
  initHero3DScene();
  initTransition3DScene();
});
