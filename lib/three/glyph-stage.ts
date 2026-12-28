import * as THREE from "three";
import { chromeMaterial, createChromeEnvironment, createRenderer, webglAvailable } from "./chrome";
import { buildGlyph, type GlyphName } from "./glyphs";

/*
 * One WebGL renderer for every chrome object on the page. Each object owns a
 * plain 2D canvas in the DOM; the stage renders the object into a corner of
 * its own offscreen WebGL canvas and copies the pixels across. That keeps the
 * page to a single WebGL context and a single environment map, and lets the
 * objects sit in normal document flow.
 *
 * With a mouse, objects turn to face the pointer; the loop runs only while
 * something is still easing toward its target and stops once settled.
 * On touch screens (no fine hover pointer) they ignore taps and instead turn
 * slowly in 3D on their own, at Ronak's request (28 Dec 2026); that loop runs
 * only while an object is on screen and the tab is visible.
 * With reduced motion, everything stays still in its rest pose.
 */

export type GlyphOptions = {
  /** Resting pose in radians: x = pitch, y = yaw. */
  rest?: { x: number; y: number };
  /** How far the object may turn toward the pointer, in radians. */
  reach?: { x: number; y: number };
  roughness?: number;
  /** Camera distance multiplier: larger leaves more margin around the object. */
  fit?: number;
  /** Called once, after the first frame has been drawn into the canvas. */
  onReady?: () => void;
};

type Entry = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  mesh: THREE.Mesh;
  rest: { x: number; y: number };
  reach: { x: number; y: number };
  cur: { x: number; y: number };
  tgt: { x: number; y: number };
  fit: number;
  w: number;
  h: number;
  visible: boolean;
  dirty: boolean;
  ready?: () => void;
  phase: number;
};

type Stage = {
  add(name: GlyphName, canvas: HTMLCanvasElement, opts?: GlyphOptions): () => void;
};

let stagePromise: Promise<Stage | null> | null = null;

export function getGlyphStage(): Promise<Stage | null> {
  if (!stagePromise) stagePromise = Promise.resolve().then(createStage);
  return stagePromise;
}

function createStage(): Stage | null {
  if (typeof window === "undefined" || !webglAvailable()) return null;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Mouse (fine hover pointer) => face the pointer; touch => turn on their own.
  // Re-evaluated live, e.g. when a laptop's touch mode or DevTools device mode changes.
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  let spin = !reduced && !fine.matches;
  const t0 = performance.now();

  const glCanvas = document.createElement("canvas");
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = createRenderer(glCanvas, 1);
  } catch {
    return null;
  }
  renderer.setPixelRatio(1); // sizes below are already in device pixels
  let bufW = 256;
  let bufH = 256;
  renderer.setSize(bufW, bufH, false);
  renderer.setScissorTest(true);

  const env = createChromeEnvironment(renderer);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  const geometries = new Map<GlyphName, THREE.BufferGeometry>();
  const materials = new Map<number, THREE.Material>();
  const entries = new Set<Entry>();
  const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

  const pointer = { x: -1, y: -1, seen: false };
  let raf = 0;

  const geometry = (name: GlyphName) => {
    let g = geometries.get(name);
    if (!g) geometries.set(name, (g = buildGlyph(name)));
    return g;
  };
  const material = (roughness: number) => {
    let m = materials.get(roughness);
    if (!m) materials.set(roughness, (m = chromeMaterial(env, { roughness })));
    return m;
  };

  const aim = (e: Entry) => {
    if (reduced || !pointer.seen) {
      e.tgt.x = e.rest.x;
      e.tgt.y = e.rest.y;
      return;
    }
    const r = e.canvas.getBoundingClientRect();
    const dx = pointer.x - (r.left + r.width / 2);
    const dy = pointer.y - (r.top + r.height / 2);
    // Soft saturation: objects turn fully toward a pointer a few hundred px away
    const span = 420;
    e.tgt.y = e.rest.y + Math.tanh(dx / span) * e.reach.y;
    e.tgt.x = e.rest.x + Math.tanh(dy / span) * e.reach.x;
  };

  const draw = (e: Entry) => {
    if (!e.w || !e.h) return;
    if (e.w > bufW || e.h > bufH) {
      bufW = Math.max(bufW, e.w);
      bufH = Math.max(bufH, e.h);
      renderer.setSize(bufW, bufH, false);
    }
    scene.add(e.mesh);
    e.mesh.rotation.set(e.cur.x, e.cur.y, 0);
    camera.aspect = e.w / e.h;
    // Fit a unit sphere in the shorter side
    const half = THREE.MathUtils.degToRad(camera.fov / 2);
    const fitH = 1 / Math.tan(half);
    const fitW = fitH / Math.min(1, camera.aspect);
    camera.position.set(0, 0, Math.max(fitH, fitW) * e.fit);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    renderer.setViewport(0, 0, e.w, e.h);
    renderer.setScissor(0, 0, e.w, e.h);
    renderer.render(scene, camera);
    scene.remove(e.mesh);
    e.ctx.clearRect(0, 0, e.w, e.h);
    e.ctx.drawImage(glCanvas, 0, bufH - e.h, e.w, e.h, 0, 0, e.w, e.h);
    e.dirty = false;
    e.ready?.();
    e.ready = undefined;
  };

  const frame = () => {
    raf = 0;
    let moving = false;
    if (spin) {
      // A steady horizontal turn (about 14 s per revolution) around the vertical axis;
      // no tilt, and taps are ignored. Each object starts at its own angle.
      const t = (performance.now() - t0) / 1000;
      for (const e of entries) {
        if (!e.visible) continue;
        e.cur.y = e.rest.y + t * 0.45 + e.phase;
        e.cur.x = e.rest.x;
        draw(e);
        moving = true;
      }
      if (moving) wake();
      return;
    }
    for (const e of entries) {
      if (!e.visible) continue;
      aim(e);
      const k = 0.09;
      const nx = e.cur.x + (e.tgt.x - e.cur.x) * k;
      const ny = e.cur.y + (e.tgt.y - e.cur.y) * k;
      const still = Math.abs(e.tgt.x - nx) < 0.0006 && Math.abs(e.tgt.y - ny) < 0.0006;
      if (still) {
        if (e.cur.x !== e.tgt.x || e.cur.y !== e.tgt.y) e.dirty = true;
        e.cur.x = e.tgt.x;
        e.cur.y = e.tgt.y;
      } else {
        e.cur.x = nx;
        e.cur.y = ny;
        e.dirty = true;
        moving = true;
      }
      if (e.dirty) draw(e);
    }
    if (moving) wake();
  };
  const wake = () => {
    if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
  };

  const onPointer = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.seen = true;
    wake();
  };
  const onScroll = () => {
    if (pointer.seen) wake();
  };
  const onVisibility = () => {
    if (!document.hidden) wake();
  };
  const follow = (on: boolean) => {
    const m = on ? "addEventListener" : "removeEventListener";
    window[m]("pointermove", onPointer as EventListener, { passive: true } as AddEventListenerOptions);
    window[m]("pointerdown", onPointer as EventListener, { passive: true } as AddEventListenerOptions);
    window[m]("scroll", onScroll, { passive: true } as AddEventListenerOptions);
  };
  if (!reduced) {
    follow(!spin);
    fine.addEventListener("change", () => {
      spin = !fine.matches;
      follow(!spin);
      pointer.seen = false; // back to the rest pose until the mouse moves
      for (const e of entries) {
        // Unwind accumulated turns so easing back to rest takes the short way round
        const d = e.cur.y - e.rest.y;
        e.cur.y = e.rest.y + Math.atan2(Math.sin(d), Math.cos(d));
        e.dirty = true;
      }
      wake();
    });
  }
  document.addEventListener("visibilitychange", onVisibility);

  const io = new IntersectionObserver(
    (records) => {
      for (const rec of records) {
        for (const e of entries) {
          if (e.canvas !== rec.target) continue;
          e.visible = rec.isIntersecting;
          if (e.visible) {
            e.dirty = true;
            wake();
          }
        }
      }
    },
    { rootMargin: "80px" },
  );
  const ro = new ResizeObserver((records) => {
    for (const rec of records) {
      for (const e of entries) {
        if (e.canvas !== rec.target) continue;
        const box = rec.contentRect;
        e.w = Math.max(1, Math.round(box.width * dpr()));
        e.h = Math.max(1, Math.round(box.height * dpr()));
        e.canvas.width = e.w;
        e.canvas.height = e.h;
        e.dirty = true;
      }
    }
    wake();
  });

  return {
    add(name, canvas, opts = {}) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return () => {};
      const rest = opts.rest ?? { x: -0.2, y: -0.35 };
      const entry: Entry = {
        canvas,
        ctx,
        mesh: new THREE.Mesh(geometry(name), material(opts.roughness ?? 0.18)),
        rest,
        reach: opts.reach ?? { x: 0.55, y: 0.75 },
        cur: { ...rest },
        tgt: { ...rest },
        fit: opts.fit ?? 1.08,
        w: 0,
        h: 0,
        visible: false,
        dirty: true,
        ready: opts.onReady,
        phase: entries.size * 1.7,
      };
      entries.add(entry);
      io.observe(canvas);
      ro.observe(canvas);
      return () => {
        entries.delete(entry);
        io.unobserve(canvas);
        ro.unobserve(canvas);
        // Geometry, materials and the renderer are shared and live as long as the page.
      };
    },
  };
}
