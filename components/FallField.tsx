"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PlusIcon } from "./Icons";
import styles from "./FallField.module.css";

/**
 * 404 play field: chrome code symbols fall into a tray and can be nudged by
 * pointer or touch. A keyboard-operable button drops another object.
 * The static SVG composition stays when motion is reduced or WebGL is missing.
 * Vertical touch scrolling still works inside the field (touch-action: pan-y).
 */
export function FallField() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dropRef = useRef<(() => void) | null>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    const start = async () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const [THREE, chrome, { mergeGeometries }] = await Promise.all([
        import("three"),
        import("@/lib/three/chrome"),
        import("three/examples/jsm/utils/BufferGeometryUtils.js"),
      ]);
      const wrap = wrapRef.current;
      const canvas = canvasRef.current;
      if (cancelled || !wrap || !canvas || !chrome.webglAvailable()) return;

      type Geo = NonNullable<ReturnType<typeof mergeGeometries>>;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = chrome.createRenderer(canvas);
      } catch {
        return;
      }
      const env = chrome.createChromeEnvironment(renderer);
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -500, 500);
      camera.position.z = 200;

      // ---------- Unit-sized geometry (scaled per field size) ----------
      const segment = (ax: number, ay: number, bx: number, by: number, rad: number): Geo => {
        const len = Math.hypot(bx - ax, by - ay);
        const g = new THREE.CapsuleGeometry(rad, len, 8, 20);
        g.rotateZ(Math.atan2(by - ay, bx - ax) - Math.PI / 2);
        g.translate((ax + bx) / 2, (ay + by) / 2, 0);
        return g;
      };
      const finish = (g: Geo) => {
        g.center();
        g.computeBoundingSphere();
        return g;
      };
      const chevron = (dir: 1 | -1) => {
        const a = segment(0, 0, 0.62 * dir, 0.5, 0.15);
        const b = segment(0, 0, 0.62 * dir, -0.5, 0.15);
        const merged = mergeGeometries([a, b])!;
        a.dispose();
        b.dispose();
        return finish(merged);
      };
      const brace = (dir: 1 | -1) => {
        const pts = [
          [0.34, 0.62],
          [0.08, 0.52],
          [0.06, 0.14],
          [-0.24, 0],
          [0.06, -0.14],
          [0.08, -0.52],
          [0.34, -0.62],
        ].map(([x, y]) => new THREE.Vector3(x * dir, y, 0));
        const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.35);
        const tube = new THREE.TubeGeometry(curve, 64, 0.12, 14, false);
        const capA = new THREE.SphereGeometry(0.12, 14, 10).translate(pts[0].x, pts[0].y, 0);
        const capB = new THREE.SphereGeometry(0.12, 14, 10).translate(pts[6].x, pts[6].y, 0);
        const merged = mergeGeometries([tube, capA, capB])!;
        [tube, capA, capB].forEach((g) => g.dispose());
        return finish(merged);
      };

      const kindGeos: Geo[] = [
        chevron(-1),
        chevron(1),
        finish(segment(-0.3, -0.6, 0.3, 0.6, 0.15)),
        brace(1),
        brace(-1),
        finish(new THREE.TorusGeometry(0.4, 0.15, 20, 56)),
        finish(new THREE.SphereGeometry(0.3, 32, 20)),
      ];
      // Collision circle = the shape's own bounding radius, so nothing sinks into the floor
      const kinds = kindGeos.map((geo) => ({ geo, r: (geo.boundingSphere?.radius ?? 0.5) * 0.92 }));

      const materials = [
        chrome.chromeMaterial(env, { roughness: 0.14 }),
        chrome.chromeMaterial(env, { roughness: 0.25, color: chrome.TOKENS.support }),
        chrome.chromeMaterial(env, { roughness: 0.12, color: chrome.TOKENS.midtone }),
      ];

      // ---------- Field and bodies ----------
      type Body = {
        mesh: InstanceType<typeof THREE.Mesh>;
        kind: number;
        x: number;
        y: number;
        vx: number;
        vy: number;
        angle: number;
        spin: number;
        tilt: number;
        r: number;
        /** frames spent slow and supported; asleep once past SLEEP_AFTER */
        still: number;
        asleep: boolean;
        supported: boolean;
        /** substeps since the body was last woken */
        age: number;
      };
      const bodies: Body[] = [];
      const MAX_BODIES = 14;
      let W = 1;
      let H = 1;
      let unit = 40;

      const resize = () => {
        const rect = wrap.getBoundingClientRect();
        W = Math.max(1, rect.width);
        H = Math.max(1, rect.height);
        unit = Math.min(62, Math.max(34, W / 11));
        renderer.setSize(W, H, false);
        camera.right = W;
        camera.top = H;
        camera.updateProjectionMatrix();
        for (const b of bodies) {
          b.r = kinds[b.kind].r * unit;
          b.mesh.scale.setScalar(unit);
          b.x = Math.min(Math.max(b.x, b.r), W - b.r);
        }
      };

      let kindCursor = 0;
      const spawn = (x?: number, y?: number) => {
        if (bodies.length >= MAX_BODIES) {
          const old = bodies.shift()!;
          scene.remove(old.mesh);
          // anything resting on the removed object must be free to fall
          bodies.forEach((b) => wakeBody(b));
        }
        const kind = kindCursor++ % kinds.length;
        const mesh = new THREE.Mesh(kinds[kind].geo, materials[(kind + bodies.length) % materials.length]);
        mesh.scale.setScalar(unit);
        scene.add(mesh);
        const r = kinds[kind].r * unit;
        bodies.push({
          mesh,
          kind,
          x: x ?? r + Math.random() * (W - 2 * r),
          y: y ?? H + r + Math.random() * 40,
          vx: (Math.random() - 0.5) * 120,
          vy: -60,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 4,
          tilt: (Math.random() - 0.5) * 0.9,
          r,
          still: 0,
          asleep: false,
          supported: false,
          age: 0,
        });
        wake();
      };

      // ---------- Physics ----------
      // Circles under gravity. Bodies that stay slow while supported fall asleep:
      // they stop integrating and act as fixed obstacles until something hits
      // them hard or the pointer nudges them. That lets the pile settle instead
      // of jittering and spinning forever.
      const GRAVITY = 2100;
      const SLEEP_AFTER = 24; // substeps
      const wakeBody = (b: Body) => {
        b.asleep = false;
        b.still = 0;
        b.age = 0;
      };
      const step = (dt: number) => {
        for (const b of bodies) {
          b.supported = false;
          if (b.asleep) continue;
          b.vy -= GRAVITY * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.angle += b.spin * dt;
          b.spin *= 0.99;

          if (b.y - b.r <= 0) {
            b.y = b.r;
            b.vy = Math.abs(b.vy) < 90 ? 0 : -b.vy * 0.35;
            b.supported = true;
          }
          if (b.x - b.r < 0) {
            b.x = b.r;
            b.vx = Math.abs(b.vx) * 0.4;
          } else if (b.x + b.r > W) {
            b.x = W - b.r;
            b.vx = -Math.abs(b.vx) * 0.4;
          }
          if (b.y > H * 2.5) {
            b.y = H * 2.5;
            b.vy = Math.min(b.vy, 0);
          }
        }

        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i];
            const c = bodies[j];
            if (a.asleep && c.asleep) continue;
            const dx = c.x - a.x;
            const dy = c.y - a.y;
            const min = a.r + c.r;
            const d2 = dx * dx + dy * dy;
            if (d2 >= min * min || d2 === 0) continue;
            const d = Math.sqrt(d2);
            const nx = dx / d;
            const ny = dy / d;
            const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
            // A hard hit wakes a sleeping body; a gentle touch leaves it fixed
            if (rv < -260) {
              if (a.asleep) wakeBody(a);
              if (c.asleep) wakeBody(c);
            }
            // Sleeping bodies have infinite mass
            const ia = a.asleep ? 0 : 1 / (a.r * a.r);
            const ic = c.asleep ? 0 : 1 / (c.r * c.r);
            const sum = ia + ic;
            if (sum === 0) continue;
            const overlap = min - d;
            a.x -= nx * overlap * (ia / sum);
            a.y -= ny * overlap * (ia / sum);
            c.x += nx * overlap * (ic / sum);
            c.y += ny * overlap * (ic / sum);
            if (ny > 0.35) c.supported = true; // c rests on a
            if (ny < -0.35) a.supported = true; // a rests on c
            if (rv < 0) {
              const imp = (-(1 + 0.25) * rv) / sum;
              a.vx -= imp * ia * nx;
              a.vy -= imp * ia * ny;
              c.vx += imp * ic * nx;
              c.vy += imp * ic * ny;
              // only real impacts add spin
              if (rv < -120) {
                const tangential = (c.vx - a.vx) * -ny + (c.vy - a.vy) * nx;
                if (!a.asleep) a.spin += tangential * 0.003;
                if (!c.asleep) c.spin -= tangential * 0.003;
              }
            }
          }
        }

        for (const b of bodies) {
          if (b.asleep) continue;
          if (b.supported) {
            // friction while resting on the floor or another object
            b.vx *= 0.9;
            b.spin *= 0.86;
            if (b.y - b.r <= 0.5) b.spin -= (b.vx / b.r) * 0.08; // a little roll
          }
          const slow = Math.abs(b.vx) < 18 && Math.abs(b.vy) < 40 && Math.abs(b.spin) < 0.5;
          b.still = slow && b.supported ? b.still + 1 : 0;
          b.age += 1;
          // Backstop: a body wedged between others can jitter without ever
          // looking "supported". After ~2 s awake, settle it once it is slowish.
          const wedged = b.age > 240 && Math.abs(b.vx) < 90 && Math.abs(b.vy) < 120;
          if (b.still > SLEEP_AFTER || wedged) {
            b.asleep = true;
            b.vx = 0;
            b.vy = 0;
            b.spin = 0;
          }
        }
      };

      const sync = () => {
        for (const b of bodies) {
          b.mesh.position.set(b.x, b.y, 0);
          b.mesh.rotation.set(b.tilt, Math.sin(b.angle * 0.7) * 0.5, b.angle);
        }
      };

      // ---------- Pointer and touch ----------
      let last: { x: number; y: number; t: number } | null = null;
      const toLocal = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: rect.bottom - e.clientY, t: performance.now() };
      };
      const nudge = (p: { x: number; y: number }, vx: number, vy: number, kick: number) => {
        let hit = false;
        for (const b of bodies) {
          const dx = b.x - p.x;
          const dy = b.y - p.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d > b.r + 26) continue;
          hit = true;
          wakeBody(b);
          const push = 420 + kick;
          b.vx += (dx / d) * push + vx * 0.35;
          b.vy += (dy / d) * push + vy * 0.35 + kick;
          b.spin += (Math.random() - 0.5) * 6;
        }
        if (hit) wake();
      };
      const onMove = (e: PointerEvent) => {
        const p = toLocal(e);
        if (last) {
          const dt = Math.max(8, p.t - last.t) / 1000;
          const vx = Math.max(-2500, Math.min(2500, (p.x - last.x) / dt));
          const vy = Math.max(-2500, Math.min(2500, (p.y - last.y) / dt));
          if (Math.hypot(vx, vy) > 40) nudge(p, vx, vy, 0);
        }
        last = p;
      };
      const onDown = (e: PointerEvent) => {
        const p = toLocal(e);
        last = p;
        nudge(p, 0, 0, 700);
      };
      const onLeave = () => {
        last = null;
      };
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerdown", onDown);
      canvas.addEventListener("pointerleave", onLeave);
      canvas.addEventListener("pointercancel", onLeave);

      // ---------- Loop: pauses offscreen, hidden, or when everything rests ----------
      let raf = 0;
      let running = false;
      let visible = true;
      let restFrames = 0;
      let prev = 0;
      const frame = (t: number) => {
        const dt = Math.min(0.033, (t - prev) / 1000 || 0.016);
        prev = t;
        step(dt / 2);
        step(dt / 2);
        sync();
        renderer.render(scene, camera);
        // Stop the loop entirely once every object has come to rest
        const moving = bodies.some((b) => !b.asleep);
        restFrames = moving ? 0 : restFrames + 1;
        if (restFrames > 2) {
          running = false;
          return;
        }
        raf = requestAnimationFrame(frame);
      };
      function wake() {
        restFrames = 0;
        if (running || !visible || document.hidden) return;
        running = true;
        prev = performance.now();
        raf = requestAnimationFrame(frame);
      }
      const pause = () => {
        running = false;
        cancelAnimationFrame(raf);
      };

      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
        else pause();
      });
      io.observe(wrap);
      const onVisibility = () => (document.hidden ? pause() : wake());
      document.addEventListener("visibilitychange", onVisibility);
      const ro = new ResizeObserver(() => {
        resize();
        bodies.forEach((b) => wakeBody(b));
        sync();
        renderer.render(scene, camera);
        wake();
      });
      ro.observe(wrap);

      resize();
      const timers: number[] = [];
      for (let i = 0; i < 8; i++) timers.push(window.setTimeout(() => spawn(), 120 + i * 160));
      dropRef.current = () => spawn(undefined, H + unit);
      setActive(true);

      cleanup = () => {
        timers.forEach((id) => window.clearTimeout(id));
        pause();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointerleave", onLeave);
        canvas.removeEventListener("pointercancel", onLeave);
        kinds.forEach((k) => k.geo.dispose());
        materials.forEach((m) => m.dispose());
        env.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        dropRef.current = null;
      };
    };

    start().catch(() => {
      /* keep the static composition */
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  const drop = useCallback(() => dropRef.current?.(), []);

  return (
    <div className={styles.field} data-active={active}>
      <div ref={wrapRef} className={styles.stage} aria-hidden="true">
        <StaticPile className={styles.fallback} />
        <canvas ref={canvasRef} className={styles.canvas} tabIndex={-1} />
      </div>
      {active ? (
        <div className={styles.controls}>
          <button type="button" className="btn" onClick={drop}>
            <PlusIcon />
            Drop an object
          </button>
          <p className={styles.hint}>Push the shapes with your pointer, or tap them.</p>
        </div>
      ) : null}
    </div>
  );
}

/** Static composition of the same chrome symbols resting in the tray. */
function StaticPile({ className }: { className?: string }) {
  const stroke = (id: string) => `url(#${id})`;
  return (
    <svg className={className} viewBox="0 0 600 360" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="pile-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FAFBFF" />
          <stop offset="0.45" stopColor="#AEB4BD" />
          <stop offset="0.55" stopColor="#4D535C" />
          <stop offset="1" stopColor="#AEB4BD" />
        </linearGradient>
        <linearGradient id="pile-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#AEB4BD" />
          <stop offset="0.5" stopColor="#4D535C" />
          <stop offset="0.6" stopColor="#FAFBFF" />
          <stop offset="1" stopColor="#23262B" />
        </linearGradient>
        <radialGradient id="pile-bead" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FAFBFF" />
          <stop offset="0.5" stopColor="#AEB4BD" />
          <stop offset="1" stopColor="#23262B" />
        </radialGradient>
      </defs>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="16">
        <path d="M118 262 70 300l48 38" stroke={stroke("pile-a")} />
        <path d="M232 250l40 38-40 38" stroke={stroke("pile-b")} transform="rotate(18 252 288)" />
        <path d="M318 214 360 338" stroke={stroke("pile-a")} />
        <path
          d="M440 232c-14 0-20 5-20 16v20c0 8-5 12-16 13 11 1 16 5 16 13v20c0 11 6 16 20 16"
          stroke={stroke("pile-b")}
          transform="rotate(-24 430 290)"
        />
        <path
          d="M500 250c14 0 20 5 20 16v20c0 8 5 12 16 13-11 1-16 5-16 13v20c0 11-6 16-20 16"
          stroke={stroke("pile-a")}
          transform="rotate(68 520 300)"
        />
        <circle cx="175" cy="310" r="26" stroke={stroke("pile-b")} strokeWidth="14" />
        <circle cx="384" cy="304" r="24" stroke={stroke("pile-a")} strokeWidth="14" />
      </g>
      <circle cx="275" cy="337" r="16" fill="url(#pile-bead)" />
      <circle cx="562" cy="339" r="14" fill="url(#pile-bead)" />
    </svg>
  );
}
