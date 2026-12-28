import * as THREE from "three";

/*
 * Chrome look built only from brand tokens. A small "studio" of colored
 * panels is rendered once into a prefiltered environment map; metallic
 * materials reflect it. Nothing is downloaded.
 */

export const TOKENS = {
  ink: 0x060709,
  accent: 0x23262b,
  support: 0x4d535c,
  midtone: 0xaeb4bd,
  paper: 0xfafbff,
  obInk: 0x110f1a,
  obAccent: 0x8b80a1,
  obSupport: 0x322d41,
  obMidtone: 0xccc6d9,
} as const;

export function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    const ok = Boolean(gl);
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

export function createRenderer(canvas: HTMLCanvasElement, maxPixelRatio = 1.75) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(TOKENS.ink, 0);
  return renderer;
}

/** Builds the palette studio and returns a PMREM environment texture. */
export function createChromeEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(TOKENS.ink);
  const disposables: { dispose(): void }[] = [];

  const panel = (
    color: number,
    w: number,
    h: number,
    pos: [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
    strength = 1,
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(strength),
      side: THREE.DoubleSide,
    });
    disposables.push(geo, mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.lookAt(0, 0, 0);
    mesh.rotateZ(rot[2]);
    studio.add(mesh);
  };

  // Ink room so the dark parts of the reflection stay near-black
  const roomGeo = new THREE.SphereGeometry(20, 32, 16);
  const roomMat = new THREE.MeshBasicMaterial({ color: TOKENS.ink, side: THREE.BackSide });
  disposables.push(roomGeo, roomMat);
  studio.add(new THREE.Mesh(roomGeo, roomMat));

  // Broad soft key from above (Paper), narrow Silk strip (Paper), Midtone and
  // Support fills, and an Accent floor. Neutral silver only.
  panel(TOKENS.paper, 14, 3.2, [0, 9, 3], [0, 0, 0], 1.6);
  panel(TOKENS.paper, 16, 0.45, [-6, 4, 7], [0, 0, 0.7], 2.2);
  panel(TOKENS.midtone, 6, 9, [-9, 0, -2], [0, 0, 0], 0.7);
  panel(TOKENS.support, 12, 8, [9, -1, -3], [0, 0, 0], 0.9);
  panel(TOKENS.midtone, 3, 6, [4, 2, 9], [0, 0, 0], 0.6);
  panel(TOKENS.accent, 30, 30, [0, -9, 0], [0, 0, 0], 0.6);

  // Behind the viewer: banded softboxes so faces turned toward the camera
  // sweep through bright and dark bands as they rotate.
  panel(TOKENS.midtone, 22, 2.2, [0, 4.5, 11], [0, 0, 0.18], 1.0);
  panel(TOKENS.midtone, 9, 9, [-3, 1, 13], [0, 0, 0], 0.55);
  panel(TOKENS.paper, 22, 0.9, [0, 1.2, 12], [0, 0, 0.18], 1.9);
  panel(TOKENS.support, 22, 2.6, [0, -2.4, 11], [0, 0, 0.18], 0.9);
  panel(TOKENS.paper, 0.7, 14, [5.5, 0, 11], [0, 0, 0], 1.4);
  panel(TOKENS.accent, 6, 10, [-7, -1, 10], [0, 0, 0], 1.0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio, 0.035).texture;
  pmrem.dispose();
  disposables.forEach((d) => d.dispose());
  return env;
}

export function chromeMaterial(env: THREE.Texture, opts: { roughness?: number; color?: number } = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: opts.color ?? TOKENS.paper,
    metalness: 1,
    roughness: opts.roughness ?? 0.2,
    envMap: env,
    envMapIntensity: 1.15,
    clearcoat: 0.35,
    clearcoatRoughness: 0.12,
  });
}

/** Disposes every geometry and material reachable from an object. */
export function disposeObject(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else mat?.dispose();
  });
}
