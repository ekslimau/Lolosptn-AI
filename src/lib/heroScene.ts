/*
 * Kisi bulatan lembar jawaban di belakang hero. Hanya dimuat lewat import() dari HeroPaper.
 * Satuan kamera = piksel CSS, kisi 28px sama dengan latar CSS (.hero-paper) di globals.css.
 */
import {
  CircleGeometry,
  Color,
  DoubleSide,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  OrthographicCamera,
  RingGeometry,
  Scene,
  WebGLRenderer,
} from "three";

const CELL = 28;
const DRIFT = 5; // px per detik
const REACH = 90; // jangkauan "pensil" dari kursor
const FADE = 0.6; // detik sampai arsiran hilang

export function mountHeroScene(host: HTMLElement): () => void {
  const token = (name: string) =>
    new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
  const graphite = token("--color-fg");
  const paper = token("--color-canvas");

  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "hero-canvas";
  host.prepend(canvas);

  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1, 0, 1, -1, 1);
  const basic = (color: Color, opacity: number) =>
    new MeshBasicMaterial({
      color,
      opacity,
      transparent: true,
      depthWrite: false,
      side: DoubleSide, // sumbu y dibalik, jadi muka segitiga ikut terbalik
    });
  const ringGeometry = new RingGeometry(7, 9, 24);
  const dotGeometry = new CircleGeometry(8, 24);
  const ringMaterial = basic(graphite, 0.07);
  const fillMaterial = basic(token("--color-brand"), 0.16);
  const pencilMaterial = basic(new Color(0xffffff), 1); // warna diatur per instans

  let meshes: InstancedMesh[] = [];
  let cols = 0;
  let rows = 0;
  let filled = new Uint8Array(0);
  let strength = new Float32Array(0);
  let drift = 0;
  let last = 0;
  let frame = 0;
  let visible = true;
  const pointer = { x: -1e4, y: -1e4 };
  const matrix = new Matrix4();
  const tint = new Color();

  function clearMeshes() {
    for (const mesh of meshes) {
      scene.remove(mesh);
      mesh.dispose();
    }
  }

  function build() {
    const { width, height } = host.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.right = width;
    camera.bottom = height;
    camera.updateProjectionMatrix();

    cols = Math.ceil(width / CELL) + 1;
    rows = Math.ceil(height / CELL) + 1;
    const total = cols * rows;
    // Sekitar 6% bulatan terisi, polanya tetap (tidak diacak tiap muat)
    filled = Uint8Array.from({ length: total }, (_, i) =>
      (Math.imul(i + 1, 2654435761) >>> 0) % 100 < 6 ? 1 : 0
    );
    strength = new Float32Array(total);

    clearMeshes();
    meshes = [
      new InstancedMesh(ringGeometry, ringMaterial, total),
      new InstancedMesh(dotGeometry, fillMaterial, total),
      new InstancedMesh(dotGeometry, pencilMaterial, total),
    ];
    meshes[2].setColorAt(0, paper);
    for (const mesh of meshes) mesh.frustumCulled = false;
    scene.add(...meshes);
  }

  function draw(dt: number) {
    const [rings, fills, pencils] = meshes;
    drift += DRIFT * dt;
    const w = cols * CELL;
    const h = rows * CELL;
    let f = 0;
    let p = 0;
    for (let i = 0; i < cols * rows; i++) {
      // Tiap bulatan membawa isinya sendiri, jadi perpindahan tepi terjadi di luar layar
      const x = (((i % cols) * CELL + drift) % w) - CELL / 2;
      const y = ((Math.floor(i / cols) * CELL + drift) % h) - CELL / 2;
      matrix.makeTranslation(x, y, 0);
      rings.setMatrixAt(i, matrix);
      if (filled[i]) fills.setMatrixAt(f++, matrix);

      const near = 1 - Math.hypot(x - pointer.x, y - pointer.y) / REACH;
      strength[i] = Math.max(strength[i] - dt / FADE, near, 0);
      if (strength[i] > 0.02) {
        pencils.setMatrixAt(p, matrix);
        // Puncak 0.22 grafit agar teks di atasnya tetap terbaca
        pencils.setColorAt(p++, tint.copy(paper).lerp(graphite, 0.22 * strength[i]));
      }
    }
    fills.count = f;
    pencils.count = p;
    for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
    if (pencils.instanceColor) pencils.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
  }

  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    if (now - last < 32) return; // cukup sekitar 30 fps
    draw(Math.min((now - last) / 1000, 0.05));
    last = now;
  }

  function sync() {
    const run = visible && !document.hidden;
    if (run && !frame) frame = requestAnimationFrame(loop);
    if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const rect = host.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  };
  const resize = new ResizeObserver(() => {
    build();
    draw(0);
  });
  const intersect = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });

  build();
  draw(0);
  resize.observe(host);
  intersect.observe(host);
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", sync);
  host.dataset.live = "";
  sync();

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    intersect.disconnect();
    window.removeEventListener("pointermove", onPointer);
    document.removeEventListener("visibilitychange", sync);
    clearMeshes();
    ringGeometry.dispose();
    dotGeometry.dispose();
    ringMaterial.dispose();
    fillMaterial.dispose();
    pencilMaterial.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    delete host.dataset.live;
  };
}
