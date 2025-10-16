// Year in footer
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// GSAP setup
if (window.gsap) {
  gsap.registerPlugin(ScrollTrigger);

  // Header subtle show on scroll
  let lastY = window.scrollY;
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (!header) return;
    if (y > 24 && y > lastY) header.style.boxShadow = '0 8px 18px rgba(0,0,0,0.28)';
    else header.style.boxShadow = 'none';
    lastY = y;
  });

  // Reveal up
  gsap.utils.toArray('.reveal-up').forEach((el) => {
    gsap.fromTo(el, { y: 16, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' }
    });
  });

  // Staggered list
  gsap.utils.toArray('.reveal-stagger').forEach((list) => {
    gsap.to(list.children, {
      opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.12,
      scrollTrigger: { trigger: list, start: 'top 85%' }
    });
  });

  // Services parallax center image
  const centerImg = document.querySelector('.services-center .center-image');
  if (centerImg) {
    gsap.to(centerImg, {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: '.services',
        scrub: true,
        start: 'top bottom',
        end: 'bottom top'
      }
    });
  }

  // Testimonials slider
  const track = document.querySelector('.testimonials-track');
  if (track) {
    const cards = Array.from(track.children);
    const gap = 18;
    let width = 0;
    cards.forEach((c) => { width += c.getBoundingClientRect().width + gap; });

    // Duplicate for seamless loop
    cards.forEach((c) => track.appendChild(c.cloneNode(true)));

    const total = width * 2;
    gsap.set(track, { x: 0 });
    gsap.to(track, {
      x: () => -width,
      duration: 20,
      ease: 'none',
      repeat: -1
    });
  }
}

// Three.js hero
(async function initHeroThree() {
  const container = document.getElementById('hero-canvas-container');
  if (!container) return;

  const { default: THREE } = await import('https://unpkg.com/three@0.161.0/build/three.module.js');
  const { EffectComposer } = await import('https://unpkg.com/three@0.161.0/examples/jsm/postprocessing/EffectComposer.js');
  const { RenderPass } = await import('https://unpkg.com/three@0.161.0/examples/jsm/postprocessing/RenderPass.js');
  const { UnrealBloomPass } = await import('https://unpkg.com/three@0.161.0/examples/jsm/postprocessing/UnrealBloomPass.js');

  const scene = new THREE.Scene();
  scene.background = null;

  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 0.2, 4.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambient);
  const keyLight = new THREE.DirectionalLight(0x9ecbff, 1.3);
  keyLight.position.set(3, 2, 2);
  scene.add(keyLight);
  const rim = new THREE.DirectionalLight(0x1e90ff, 1.2);
  rim.position.set(-3, -1, -2);
  scene.add(rim);

  // Icosahedron with subtle wireframe overlay
  const geo = new THREE.IcosahedronGeometry(1.1, 3);
  const material = new THREE.MeshStandardMaterial({
    color: 0x1e90ff,
    metalness: 0.75,
    roughness: 0.2,
    emissive: 0x0a2a55,
    emissiveIntensity: 0.25,
  });
  const mesh = new THREE.Mesh(geo, material);
  scene.add(mesh);

  const wire = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.12, 2)),
    new THREE.LineBasicMaterial({ color: 0x97c6ff, transparent: true, opacity: 0.35 })
  );
  scene.add(wire);

  // Particles ring
  const partGeo = new THREE.BufferGeometry();
  const count = 800;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 2.2 + Math.random() * 0.6;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 0.6;
    positions[i * 3 + 2] = Math.sin(a) * r;
  }
  partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const partMat = new THREE.PointsMaterial({ color: 0x1e90ff, size: 0.02, transparent: true, opacity: 0.85 });
  const points = new THREE.Points(partGeo, partMat);
  scene.add(points);

  // Postprocessing Bloom
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(container.clientWidth, container.clientHeight), 0.8, 0.8, 0.01);
  composer.addPass(bloom);

  // Resize
  function onResize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // Animate
  let t = 0;
  function animate() {
    t += 0.008;
    mesh.rotation.x += 0.005;
    mesh.rotation.y += 0.006;
    wire.rotation.copy(mesh.rotation);
    points.rotation.y -= 0.0015;

    // breathing scale
    const s = 1 + Math.sin(t) * 0.02;
    mesh.scale.set(s, s, s);

    composer.render();
    requestAnimationFrame(animate);
  }
  animate();
})();
