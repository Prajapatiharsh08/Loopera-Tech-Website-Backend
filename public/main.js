import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import gsap from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js';
import ScrollTrigger from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ---- Three.js Hero Scene ----
const canvasHost = document.getElementById('hero-canvas');
if (canvasHost) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvasHost.clientWidth, canvasHost.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, canvasHost.clientWidth / canvasHost.clientHeight, 0.1, 50);
  camera.position.set(0, 0.2, 3.2);

  const cameraRig = new THREE.Group();
  cameraRig.add(camera);
  scene.add(cameraRig);

  // Lights
  const ambient = new THREE.AmbientLight(0x99bfff, 0.6);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
  keyLight.position.set(2.5, 2.5, 2.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x1e90ff, 1.6);
  rimLight.position.set(-3, 1.5, -2);
  scene.add(rimLight);

  // Geometry
  const geometry = new THREE.TorusKnotGeometry(0.9, 0.28, 280, 32);
  const material = new THREE.MeshStandardMaterial({
    color: 0x1e90ff,
    metalness: 0.85,
    roughness: 0.25,
    envMapIntensity: 0.9
  });
  const knot = new THREE.Mesh(geometry, material);
  scene.add(knot);

  // Subtle particle field
  const particleCount = 400;
  const vertices = [];
  for (let i = 0; i < particleCount; i++) {
    const radius = 3.0 + Math.random() * 2.5;
    const phi = Math.random() * Math.PI * 2;
    const theta = Math.random() * Math.PI;
    const x = radius * Math.sin(theta) * Math.cos(phi);
    const y = radius * Math.sin(theta) * Math.sin(phi) * 0.55;
    const z = radius * Math.cos(theta);
    vertices.push(x, y, z);
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  const particleMaterial = new THREE.PointsMaterial({ color: 0x6fb8ff, size: 0.02, transparent: true, opacity: 0.65 });
  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  // Controls (disabled interactions, used for damping)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableRotate = false;
  controls.enableDamping = true;

  // Intro animation
  gsap.fromTo(knot.rotation, { x: -0.8, y: 0.6 }, { x: 0.2, y: 0.0, duration: 1.6, ease: 'power2.out' });
  gsap.fromTo(knot.scale, { x: 0.85, y: 0.85, z: 0.85 }, { x: 1, y: 1, z: 1, duration: 1.4, ease: 'power2.out' });

  // Parallax based on pointer
  const pointer = { x: 0, y: 0 };
  window.addEventListener('mousemove', (e) => {
    const rect = canvasHost.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width * 2 - 1;
    const py = (e.clientY - rect.top) / rect.height * 2 - 1;
    pointer.x = px; pointer.y = py;
  });

  // Resize handling
  const onResize = () => {
    const w = canvasHost.clientWidth;
    const h = canvasHost.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', onResize);

  // Animate loop
  const clock = new THREE.Clock();
  const render = () => {
    const t = clock.getElapsedTime();
    knot.rotation.x += 0.0035;
    knot.rotation.y += 0.0050;

    particles.rotation.y -= 0.0008;

    // camera parallax
    gsap.to(cameraRig.rotation, { x: pointer.y * 0.12, y: pointer.x * 0.16, duration: 0.6, ease: 'power2.out' });
    controls.update();
    renderer.render(scene, camera);
  };
  renderer.setAnimationLoop(render);

  // Ensure on first paint sizes are correct
  onResize();
}

// ---- Scroll & Section Animations ----
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReduced) {
  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.fromTo(el, { autoAlpha: 0, y: 24 }, {
      autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 80%' }
    });
  });

  // Services columns sliding in from sides
  const leftCol = document.querySelector('.reveal-left');
  const rightCol = document.querySelector('.reveal-right');
  if (leftCol) {
    gsap.fromTo(leftCol.querySelectorAll('.service-card'), { x: -32, autoAlpha: 0 }, {
      x: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12, ease: 'power2.out',
      scrollTrigger: { trigger: leftCol, start: 'top 75%' }
    });
  }
  if (rightCol) {
    gsap.fromTo(rightCol.querySelectorAll('.service-card'), { x: 32, autoAlpha: 0 }, {
      x: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12, ease: 'power2.out',
      scrollTrigger: { trigger: rightCol, start: 'top 75%' }
    });
  }

  // Float centerpiece subtly on scroll
  const center = document.querySelector('.centerpiece');
  if (center) {
    gsap.to(center, {
      y: 12, rotate: 2, ease: 'sine.inOut', duration: 2.4, repeat: -1, yoyo: true
    });
  }
}
