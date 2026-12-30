"use client";

/*
 * The footer's ASCII name, with the ASCII Field's cursor wake applied to its
 * own characters only (no background field).
 *
 * The per-cell spring wake is adapted from OpenSourceUI's ASCII Field
 * (https://opensourceui.in/components/ascii-field-background).
 * Copyright (c) 2026 Bidyut Kundu (OpenSourceUI). Used and modified under the
 * OpenSourceUI Personal & Non-Commercial License: https://opensourceui.in/license
 * This file is NOT covered by this repository's MIT licence.
 *
 * The <pre> stays in the page for layout, sizing and no-JS. Once this canvas
 * is drawn on top, the <pre> text turns transparent. Near a mouse pointer the
 * characters lift a little, brighten from their resting Accent / Support
 * towards a soft Midtone (never Paper) and briefly scramble while they move,
 * then settle back to the name. The loop stops when every cell is at rest.
 * Touch screens and reduced motion keep the plain <pre>.
 */

import { useEffect, useRef } from "react";

const GLYPHS = ["#", "S", "%", "?", "0", "u", "i"] as const;
const REACH = 170; // CSS px, as in the footer's design decision

type Rgb = readonly [number, number, number];
const ACCENT: Rgb = [35, 38, 43];
const SUPPORT: Rgb = [77, 83, 92];
const MIDTONE: Rgb = [174, 180, 189];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** The same damped spring as AsciiField (motion/react's parameters). */
class Spring {
  value = 0;
  velocity = 0;
  target = 0;
  constructor(
    private k: number,
    private c: number,
    private m: number,
  ) {}
  jump(v: number) {
    this.value = this.target = v;
    this.velocity = 0;
  }
  step(dt: number) {
    const n = Math.ceil(dt / (1 / 240));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const f = -this.k * (this.value - this.target) - this.c * this.velocity;
      this.velocity += (f / this.m) * h;
      this.value += this.velocity * h;
    }
  }
  get settled() {
    return Math.abs(this.value - this.target) < 0.01 && Math.abs(this.velocity) < 0.01;
  }
}

export function AsciiNameWake() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const wrap = canvas?.parentElement;
    const pre = wrap?.querySelector("pre");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !wrap || !pre || !ctx) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const lines = (pre.textContent ?? "").split("\n");
    const rows = lines.length;
    const cols = Math.max(...lines.map((l) => l.length));

    // One entry per visible character
    type Cell = { ch: string; col: number; row: number; hash: number; heat: number; vel: number };
    const cells: Cell[] = [];
    lines.forEach((line, row) => {
      for (let col = 0; col < line.length; col++) {
        if (line[col] === " ") continue;
        const s = Math.sin((row * cols + col) * 12.9898 + 78.233) * 43758.5453;
        cells.push({ ch: line[col], col, row, hash: s - Math.floor(s), heat: 0, vel: 0 });
      }
    });

    const springX = new Spring(175, 16, 0.55);
    const springY = new Spring(175, 16, 0.55);
    const springActive = new Spring(140, 19, 0.6);

    let cw = 0; // character width
    let lh = 0; // line height
    let font = "";
    let pad = 4; // room for the lift above the first row
    let dpr = 1;
    let rect = pre.getBoundingClientRect();
    let raf = 0;
    let prevNow = 0;
    let live = false;
    let visible = false;
    let hasEntered = false;

    const measure = () => {
      rect = pre.getBoundingClientRect();
      const cs = getComputedStyle(pre);
      const size = parseFloat(cs.fontSize);
      cw = rect.width / cols;
      lh = parseFloat(cs.lineHeight) || size * 1.15;
      font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
      pad = Math.ceil(size * 0.4);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.left = `${pre.offsetLeft - pad}px`;
      canvas.style.top = `${pre.offsetTop - pad}px`;
      canvas.style.width = `${rect.width + pad * 2}px`;
      canvas.style.height = `${rect.height + pad * 2}px`;
      canvas.width = Math.round((rect.width + pad * 2) * dpr);
      canvas.height = Math.round((rect.height + pad * 2) * dpr);
      paint(0.016);
    };

    // Draw every character; returns true while any cell is still moving
    const paint = (dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = font;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      const presence = clamp(springActive.value, 0, 1.2);
      const px = springX.value;
      const py = springY.value;
      const vx = springX.velocity;
      const vy = springY.velocity;
      const speed = Math.hypot(vx, vy);
      const speedNorm = Math.min(1, speed / 950);
      const ux = speed > 12 ? vx / speed : 1;
      const uy = speed > 12 ? vy / speed : 0;
      const reach = REACH * (1 + speedNorm * 0.22);

      let moving = false;
      for (const c of cells) {
        const x = (c.col + 0.5) * cw;
        const y = (c.row + 0.5) * lh;

        let target = 0;
        if (presence > 0.01) {
          const dx = x - px;
          const dy = y - py;
          const along = dx * ux + dy * uy;
          const perp = -dx * uy + dy * ux;
          const d = Math.hypot(along * (1 - speedNorm * 0.36), perp * (1 + speedNorm * 0.16));
          const local = reach * (0.75 + c.hash * 0.35);
          if (d < local) target = Math.pow(smoothstep(local, local * 0.05, d), 1.25) * presence;
        }

        // Per-cell underdamped spring: crisp lift on rise, uneven settle on exit
        if (target > 0 || c.heat > 0.004 || Math.abs(c.vel) > 0.004) {
          const rising = target > c.heat;
          const k = rising ? 175 + c.hash * 55 : 34 + c.hash * 22;
          const damp = rising ? 12.5 + c.hash * 2.5 : 9.5 + c.hash * 3;
          c.vel += ((target - c.heat) * k - c.vel * damp) * dt;
          c.heat = clamp(c.heat + c.vel * dt, 0, 1.24);
          if (target === 0 && c.heat < 0.004 && Math.abs(c.vel) < 0.004) {
            c.heat = 0;
            c.vel = 0;
          } else if (Math.abs(target - c.heat) > 0.004 || Math.abs(c.vel) > 0.004) {
            moving = true;
          }
        }

        const heat = Math.min(1, c.heat);
        // Resting colour follows the <pre>'s Support -> Accent fall-off
        const rest = mix(SUPPORT, ACCENT, Math.min(1, ((c.row + 0.5) / rows) / 0.7));
        const [r, g, b] = mix(rest, MIDTONE, heat * 0.78);
        ctx.fillStyle = `rgb(${r | 0} ${g | 0} ${b | 0})`;

        // Brief scramble while a cell is moving fast, then back to the name
        const ch =
          heat > 0.15 && Math.abs(c.vel) > 1.1
            ? GLYPHS[Math.abs(Math.floor(c.vel * 2.2 + c.hash * 7)) % GLYPHS.length]
            : c.ch;

        const overshoot = Math.max(0, c.heat - 0.85);
        const bounce = Math.min(2.2, heat * 1.15 + overshoot * 2.6);
        const liftX = heat > 0.08 ? ux * bounce * speedNorm * 0.65 : 0;
        const liftY = heat > 0.08 ? -bounce * 0.85 + uy * bounce * speedNorm * 0.4 : 0;

        ctx.fillText(ch, pad + x + liftX, pad + y + liftY);
      }
      return moving;
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = clamp((now - prevNow) * 0.001, 0.004, 0.025);
      prevNow = now;
      springX.step(dt);
      springY.step(dt);
      springActive.step(dt);
      const moving = paint(dt);
      const springs = !springX.settled || !springY.settled || !springActive.settled;
      if ((moving || springs) && visible) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf && visible && live) {
        prevNow = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!live || e.pointerType !== "mouse") return;
      rect = pre.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      const near =
        nx > -REACH && nx < rect.width + REACH && ny > -REACH && ny < rect.height + REACH;
      if (!near) {
        if (springActive.target !== 0) {
          springActive.target = 0;
          wake();
        }
        return;
      }
      if (!hasEntered || springActive.value < 0.02) {
        springX.jump(nx);
        springY.jump(ny);
        hasEntered = true;
      } else {
        springX.target = nx;
        springY.target = ny;
      }
      springActive.target = 1;
      wake();
    };
    const onLeave = () => {
      springActive.target = 0;
      wake();
    };

    const start = () => {
      live = true;
      measure();
      wrap.dataset.wake = "true";
    };
    const stop = () => {
      live = false;
      cancelAnimationFrame(raf);
      raf = 0;
      for (const c of cells) c.heat = c.vel = 0;
      springActive.jump(0);
      delete wrap.dataset.wake;
    };
    const onMode = () => (fine.matches && !reduce.matches ? start() : stop());

    const ro = new ResizeObserver(() => live && measure());
    ro.observe(pre);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else wake();
    });
    io.observe(wrap);

    document.fonts?.ready.then(() => live && measure());
    onMode();
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    fine.addEventListener("change", onMode);
    reduce.addEventListener("change", onMode);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      fine.removeEventListener("change", onMode);
      reduce.removeEventListener("change", onMode);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", pointerEvents: "none" }} />;
}
