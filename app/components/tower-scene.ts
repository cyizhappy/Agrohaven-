import {
  ACESFilmicToneMapping, Box3, BufferGeometry, Color, DirectionalLight,
  DoubleSide, Float32BufferAttribute, Group, HemisphereLight, Material, Mesh,
  MeshStandardMaterial, Object3D, PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL_URL = "/hero/agrohaven-tower.glb";
const LEAF_COLORS = [0x74a644, 0x4b8d3b, 0x9ab94f];

// The supplied model is Z-up in millimeters. Each even-numbered cup mesh
// describes the outer rim, so foliage can grow from the actual openings.
function addFoliage(model: Object3D) {
  const mouths: Vector3[] = [];
  model.traverse(node => {
    const match = /^black_net_cup_(\d+)$/.exec(node.name);
    if (match && Number(match[1]) % 2 === 0) {
      mouths.push(new Box3().setFromObject(node).getCenter(new Vector3()));
    }
  });

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const color = new Color();
  mouths.forEach((mouth, plant) => {
    const outward = Math.atan2(mouth.y, mouth.x);
    const reach = 0.78 + 0.22 * Math.sin(plant * 2.9) ** 2;
    mouth.x += 6 * Math.cos(outward);
    mouth.y += 6 * Math.sin(outward);
    mouth.z += 8;

    for (let leaf = 0; leaf < 9; leaf++) {
      const angle = outward + leaf * 2.4 + plant * 0.24;
      const length = (leaf < 5 ? 46 : 30) * reach + 5 * Math.sin(leaf * 2);
      const rise = leaf < 5 ? 17 : 33;
      const start = positions.length / 3;
      for (let row = 0; row <= 8; row++) {
        const t = row / 8;
        const spread = Math.sin(Math.PI * t) ** 1.14 * length * 0.33;
        for (const edge of [-1, 0, 1]) {
          const sideways = edge * spread * (1 + 0.14 * Math.sin(row * 2.4 + leaf));
          const distance = length * t;
          const lift = Math.sin(t * 2.4) * rise - Math.abs(edge) * spread * 0.26;
          positions.push(
            mouth.x + Math.cos(angle) * distance - Math.sin(angle) * sideways,
            mouth.y + Math.sin(angle) * distance + Math.cos(angle) * sideways,
            mouth.z + lift,
          );
          color.set(LEAF_COLORS[(plant + leaf) % LEAF_COLORS.length])
            .multiplyScalar(0.64 + t * 0.32 + (edge === 0 ? 0.12 : 0));
          colors.push(color.r, color.g, color.b);
        }
        if (row === 8) continue;
        for (let col = 0; col < 2; col++) {
          const a = start + row * 3 + col;
          indices.push(a, a + 3, a + 1, a + 1, a + 3, a + 4);
        }
      }
    }
  });
  const leaves = new BufferGeometry();
  leaves.setAttribute("position", new Float32BufferAttribute(positions, 3));
  leaves.setAttribute("color", new Float32BufferAttribute(colors, 3));
  leaves.setIndex(indices);
  leaves.computeVertexNormals();
  model.add(new Mesh(leaves, new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.72 })));
}

function disposeModel(model: Object3D) {
  const materials = new Set<Material>();
  model.traverse(node => {
    if (!(node instanceof Mesh)) return;
    node.geometry.dispose();
    const meshMaterials: Material[] = Array.isArray(node.material) ? node.material : [node.material];
    meshMaterials.forEach(material => materials.add(material));
  });
  materials.forEach(material => material.dispose());
}

export function createTowerScene(host: HTMLElement, ready: () => void, fail: () => void) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.01, 20);
  const tower = new Group();
  tower.rotation.y = -0.55;
  scene.add(tower, new HemisphereLight(0xfff9e7, 0xa1b693, 2));
  const key = new DirectionalLight(0xfff6e3, 2.8);
  key.position.set(-1.4, 2, 1.6);
  const rim = new DirectionalLight(0xe9f6e5, 1.5);
  rim.position.set(0.8, 1, -1);
  scene.add(key, rim);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const request = new AbortController();
  let disposed = false;
  let loaded = false;
  let visible = true;
  let interacted = false;
  let zoom = 1;
  let frame = 0;
  let previous = 0;
  let drag: { id: number; x: number; y: number; active: boolean } | null = null;

  const render = () => {
    const distance = Math.max(1.5, 1.05 / camera.aspect) / zoom;
    camera.position.set(0, 0.398 + distance * 0.2, distance);
    camera.lookAt(0, 0.393, 0);
    renderer.render(scene, camera);
  };
  const tick = (now: number) => {
    frame = 0;
    if (!visible || !loaded || interacted || reduced.matches) return;
    if (previous) tower.rotation.y += Math.min(now - previous, 34) * 0.00024;
    previous = now;
    render();
    frame = requestAnimationFrame(tick);
  };
  const syncMotion = () => {
    cancelAnimationFrame(frame);
    previous = 0;
    if (visible && loaded && !interacted && !reduced.matches) frame = requestAnimationFrame(tick);
  };
  const resize = () => {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    render();
  };
  const turn = (amount: number) => {
    interacted = true;
    tower.rotation.y += amount;
    render();
  };
  const down = (event: PointerEvent) => {
    if (!loaded || !event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, active: false };
  };
  const move = (event: PointerEvent) => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (!drag.active) {
      if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(event.clientY - drag.y)) return;
      host.setPointerCapture(event.pointerId);
      drag.active = true;
    }
    drag.x = event.clientX;
    turn(dx * 0.012);
  };
  const up = () => { drag = null; };
  const sizeObserver = new ResizeObserver(resize);
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  });
  sizeObserver.observe(host);
  viewObserver.observe(host);
  reduced.addEventListener("change", syncMotion);
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);
  host.addEventListener("lostpointercapture", up);

  void fetch(MODEL_URL, { signal: request.signal })
    .then(response => {
      if (!response.ok) throw new Error("Tower model unavailable");
      return response.arrayBuffer();
    })
    .then(bytes => new GLTFLoader().parseAsync(bytes, "/hero/"))
    .then(({ scene: model }) => {
      if (disposed) {
        disposeModel(model);
        return;
      }
      addFoliage(model);
      model.rotation.x = -Math.PI / 2;
      model.scale.setScalar(0.001);
      model.position.y = 0.255;
      tower.add(model);
      loaded = true;
      resize();
      ready();
      syncMotion();
    })
    .catch(() => { if (!disposed) fail(); });

  return {
    turn,
    changeZoom: (amount: number) => {
      interacted = true;
      zoom = Math.min(1.32, Math.max(0.85, zoom + amount));
      render();
    },
    dispose: () => {
      disposed = true;
      request.abort();
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      viewObserver.disconnect();
      reduced.removeEventListener("change", syncMotion);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
      host.removeEventListener("lostpointercapture", up);
      disposeModel(tower);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
