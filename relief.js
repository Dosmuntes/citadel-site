// Carte en relief et globe en 3D pour les tableaux de bord : ça tourne tout seul, la souris donne le chiffre.
import * as THREE from 'https://esm.sh/three@0.170.0';

const PLUM = new THREE.Color('#4A2560'), CORAL = new THREE.Color('#D4372C');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Monte la scène dans el. Renvoie { relief(shapes, dots), globe(bars) } ; onPick(nom) au clic sur une forme. */
export function mount3d(el, onPick = () => {}) {
  el.style.position = 'relative';
  const tip = Object.assign(document.createElement('div'), { className: 'tip3d', hidden: true });
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  el.append(renderer.domElement, tip);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  scene.add(new THREE.AmbientLight('#EDE6D8', 1.1));
  const sun = new THREE.DirectionalLight('#ffffff', 2.2);
  sun.position.set(2, 4, 3);
  scene.add(sun);
  const pivot = new THREE.Group();
  scene.add(pivot);
  let hits = [], pulses = [], grow = [], spin = 0, base = 0, swing = false, drag = null, hover = null, dist = 3;

  function size() {
    const w = el.clientWidth || 600, h = el.clientHeight || 420;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(el);
  size();

  function clear() {
    pivot.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
    pivot.clear();
    hits = []; pulses = []; grow = []; hover = null; tip.hidden = true;
  }
  const dot = (color, r) => new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color }));

  /** shapes : [{ name, label, polys (anneaux [lng, lat]), n }] ; dots : [{ lat, lng, name (sa forme), color, pulse }]. */
  function relief(shapes, dots = []) {
    clear();
    swing = false; base = 0; dist = 3;
    camera.position.set(0, 1.7, 2.5);
    const all = shapes.flatMap((s) => s.polys.flat());
    if (!all.length) return;
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const k = Math.cos((cy * Math.PI) / 180);
    const sc = 2.4 / Math.max((Math.max(...xs) - Math.min(...xs)) * k, Math.max(...ys) - Math.min(...ys));
    const X = (lng) => (lng - cx) * k * sc, Y = (lat) => (lat - cy) * sc;
    const max = Math.max(1, ...shapes.map((s) => s.n));
    const flat = new THREE.Group();
    flat.rotation.x = -Math.PI / 2; // la carte à plat, le relief vers le haut
    pivot.add(flat);
    for (const s of shapes) {
      const h = 0.03 + 0.7 * (s.n / max);
      for (const ring of s.polys) {
        const shape = new THREE.Shape(ring.map(([lng, lat]) => new THREE.Vector2(X(lng), Y(lat))));
        const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }),
          new THREE.MeshStandardMaterial({ color: PLUM.clone().lerp(CORAL, s.n / max), roughness: 0.55, metalness: 0.1 }));
        mesh.scale.z = calm ? h : 0.001;
        mesh.userData = { label: s.label, name: s.name, h };
        mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 30), new THREE.LineBasicMaterial({ color: '#EDE6D8', transparent: true, opacity: 0.35 })));
        flat.add(mesh);
        hits.push(mesh); grow.push(mesh);
      }
    }
    for (const d of dots) {
      const m = dot(d.color, d.pulse ? 0.035 : 0.018);
      m.position.set(X(d.lng), Y(d.lat), 0.06 + 0.7 * ((shapes.find((s) => s.name === d.name)?.n ?? 0) / max)); // posé sur le toit de sa commune
      flat.add(m);
      if (d.pulse) pulses.push(m);
    }
  }

  /** bars : [{ name, label, lat, lng, n }] : une colonne par province sur le globe, haute selon le nombre. */
  async function globe(bars) {
    clear();
    swing = true; base = (-113 * Math.PI) / 180; dist = 3; // le Congo face à nous
    camera.position.set(0, 0.25, 3);
    const at = (lat, lng, r = 1) => {
      const phi = ((90 - lat) * Math.PI) / 180, th = ((lng + 180) * Math.PI) / 180;
      return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
    };
    pivot.add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshStandardMaterial({ color: '#161617', roughness: 0.9 })));
    const max = Math.max(1, ...bars.map((b) => b.n));
    for (const b of bars) {
      const h = 0.02 + 0.5 * (b.n / max);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 10).translate(0, 0.5, 0),
        new THREE.MeshBasicMaterial({ color: b.n ? CORAL : '#EDE6D8' }));
      bar.position.copy(at(b.lat, b.lng));
      bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), at(b.lat, b.lng).normalize());
      bar.scale.y = calm ? h : 0.001;
      bar.userData = { label: b.label, name: b.name, h, axis: 'y' };
      // Cible plus large que la colonne, invisible, pour la souris.
      const target = new THREE.Mesh(new THREE.SphereGeometry(0.06), new THREE.MeshBasicMaterial({ visible: false }));
      target.position.copy(at(b.lat, b.lng, 1.02));
      target.userData = bar.userData;
      pivot.add(bar, target);
      hits.push(target); grow.push(bar);
      if (b.pulse) { const m = dot('#5FD3A2', 0.03); m.position.copy(at(b.lat, b.lng, 1.01)); pivot.add(m); pulses.push(m); }
    }
    try { // contours des pays : le globe reste lisible sans eux si le téléchargement échoue
      const [topo, world] = await Promise.all([import('https://esm.sh/topojson-client@3.1.0'), fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json').then((r) => r.json())]);
      const pts = [];
      for (const line of topo.mesh(world, world.objects.countries).coordinates)
        for (let i = 1; i < line.length; i++) pts.push(at(line[i - 1][1], line[i - 1][0], 1.002), at(line[i][1], line[i][0], 1.002));
      if (swing) pivot.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#D6598F', transparent: true, opacity: 0.6 })));
    } catch {}
  }

  // Souris : le chiffre sous le pointeur, glisser pour tourner, molette pour approcher.
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  const c = renderer.domElement;
  c.style.cursor = 'grab'; c.style.touchAction = 'none';
  c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    if (drag != null) { spin += (e.clientX - drag) * 0.008; drag = e.clientX; }
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    hover = ray.intersectObjects(hits, false)[0]?.object ?? null;
    tip.hidden = !hover;
    if (hover) { tip.textContent = hover.userData.label; tip.style.left = e.clientX - r.left + 14 + 'px'; tip.style.top = e.clientY - r.top + 14 + 'px'; }
  });
  c.addEventListener('pointerdown', (e) => { drag = e.clientX; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointerup', () => { drag = null; });
  c.addEventListener('pointerleave', () => { hover = null; tip.hidden = true; });
  c.addEventListener('click', () => hover && onPick(hover.userData.name));
  c.addEventListener('wheel', (e) => { e.preventDefault(); dist = Math.min(5, Math.max(1.2, dist + e.deltaY * 0.002)); camera.position.setLength(dist); }, { passive: false });

  renderer.setAnimationLoop((ms) => {
    const t = ms / 1000;
    if (!calm && drag == null && !hover && !swing) spin += 0.0025; // s'arrête quand on lit un chiffre
    pivot.rotation.y = base + spin + (swing && !calm ? Math.sin(t * 0.25) * 0.45 : 0);
    for (const m of grow) { const a = m.userData.axis === 'y' ? 'y' : 'z'; m.scale[a] += (m.userData.h - m.scale[a]) * 0.06; }
    for (const m of pulses) m.scale.setScalar(1 + 0.6 * Math.abs(Math.sin(t * 3)));
    camera.lookAt(0, swing ? 0 : 0.15, 0);
    renderer.render(scene, camera);
  });
  return { relief, globe };
}
