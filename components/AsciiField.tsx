"use client";

/*
 * ASCII Field, from OpenSourceUI (https://opensourceui.in/components/ascii-field-background).
 * Copyright (c) 2026 Bidyut Kundu (OpenSourceUI). Used and modified under the
 * OpenSourceUI Personal & Non-Commercial License: https://opensourceui.in/license
 * This file is NOT covered by this repository's MIT licence.
 *
 * Changes for ronakchavda.dev:
 *  - dark only; glyph and wake colours come from the Silver Gelatin palette
 *    (Midtone ambient, a Support -> Midtone -> Paper wake) instead of the blue preset
 *  - the motion/react springs are replaced by a small inline spring with the
 *    same stiffness, damping and mass, so the site needs no extra dependency
 *  - Tailwind classes replaced by a CSS module; the canvas sits in a masked
 *    wrapper so every edge fades to zero
 *  - no ambient drift by default (the site's "nothing moves on its own" rule),
 *    the wake runs only for a fine pointer without reduced motion, and the loop
 *    stops as soon as every cell has settled, even while the pointer rests
 */

import { useEffect, useRef } from "react";
import styles from "./AsciiField.module.css";

export interface AsciiFieldProps {
  /** Ambient fold drift. Off on this site: nothing animates on its own. */
  animate?: boolean;
  /** Column pitch in CSS pixels */
  cellSize?: number;
  /** Reach of the spring-driven wake in CSS pixels */
  hoverReach?: number;
  /** Softens the field behind centred content */
  quietCenter?: boolean;
  /** 0 = no softening, 1 = fully clear centre */
  quietCenterStrength?: number;
  /** Overall ink strength (0.6 subtle, 1 balanced, 1.4 bolder) */
  opacity?: number;
  /** Ambient motion speed multiplier */
  speed?: number;
  /** Darkest-to-brightest glyph progression */
  glyphs?: readonly string[];
  fpsCap?: number;
  maxDpr?: number;
}

const DEFAULT_GLYPHS = ["#", "S", "%", "?", "0", "u", "i"] as const;
const AMBIENT_LEVELS = 10;
const ACCENT_LEVELS = 8;

type RgbTriplet = readonly [number, number, number];

// Silver Gelatin tokens
const SUPPORT: RgbTriplet = [77, 83, 92];
const MIDTONE: RgbTriplet = [174, 180, 189];
const PAPER: RgbTriplet = [250, 251, 255];

const ACCENT = {
  low: SUPPORT,
  mid: MIDTONE,
  high: [212, 216, 222] as RgbTriplet, // halfway from Midtone to Paper
  peak: PAPER,
  glow: MIDTONE,
};

// Deterministic 2D permutation table (zero per-frame allocations)
const PERM = new Uint8Array(512);
(() => {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let seed = 7331;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
})();

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function noise2D(x: number, y: number): number {
  const xi = Math.floor(x) & 255;
  const yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);

  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const aa = PERM[PERM[xi] + yi] / 255;
  const ba = PERM[PERM[xi + 1] + yi] / 255;
  const ab = PERM[PERM[xi] + yi + 1] / 255;
  const bb = PERM[PERM[xi + 1] + yi + 1] / 255;

  return aa + u * (ba - aa) + v * (ab + u * (bb - ab) - (aa + u * (ba - aa)));
}

function fbm2(x: number, y: number): number {
  return noise2D(x, y) * 0.65 + noise2D(x * 2.04 + 17.3, y * 2.04 - 9.2) * 0.35;
}

function mixRgb(a: RgbTriplet, b: RgbTriplet, t: number): RgbTriplet {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function sampleAccentRgb(t: number): RgbTriplet {
  if (t <= 0.33) return mixRgb(ACCENT.low, ACCENT.mid, t / 0.33);
  if (t <= 0.72) return mixRgb(ACCENT.mid, ACCENT.high, (t - 0.33) / 0.39);
  return mixRgb(ACCENT.high, ACCENT.peak, (t - 0.72) / 0.28);
}

/** A damped spring with motion/react's stiffness / damping / mass parameters. */
class Spring {
  value = 0;
  velocity = 0;
  target = 0;
  constructor(
    private stiffness: number,
    private damping: number,
    private mass: number,
  ) {}
  jump(v: number) {
    this.value = this.target = v;
    this.velocity = 0;
  }
  step(dt: number) {
    // Sub-step for stability at the clamped 25ms frame
    const n = Math.ceil(dt / (1 / 240));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      const force = -this.stiffness * (this.value - this.target) - this.damping * this.velocity;
      this.velocity += (force / this.mass) * h;
      this.value += this.velocity * h;
    }
  }
  get settled() {
    return Math.abs(this.value - this.target) < 0.01 && Math.abs(this.velocity) < 0.01;
  }
}

interface GlyphAtlas {
  canvas: HTMLCanvasElement;
  tileW: number;
  tileH: number;
  pad: number;
  dpr: number;
  glyphCount: number;
}

/** Pre-renders every glyph x tone tier (subtle ambient + interactive accent) once. */
function buildGlyphAtlas(
  glyphs: readonly string[],
  fontFamily: string,
  cellW: number,
  cellH: number,
  opacityScale: number,
  dpr: number,
): GlyphAtlas {
  const safeGlyphs = glyphs.length > 0 ? glyphs : DEFAULT_GLYPHS;
  const pad = 6;
  const tileW = cellW + pad * 2;
  const tileH = cellH + pad * 2;
  const totalRows = AMBIENT_LEVELS + ACCENT_LEVELS;

  const atlas = document.createElement("canvas");
  atlas.width = Math.ceil(safeGlyphs.length * tileW * dpr);
  atlas.height = Math.ceil(totalRows * tileH * dpr);

  const actx = atlas.getContext("2d");
  if (!actx) {
    return { canvas: atlas, tileW, tileH, pad, dpr, glyphCount: safeGlyphs.length };
  }

  actx.setTransform(dpr, 0, 0, dpr, 0, 0);
  actx.textAlign = "center";
  actx.textBaseline = "middle";
  const fontSize = Math.max(9, Math.round(cellH * 1.14));
  actx.font = `600 ${fontSize}px ${fontFamily}`;

  const scale = clamp(opacityScale, 0, 2);

  // Subtle tonal curve: depth without competing with the name
  const ambientAlphas = [0.025, 0.042, 0.062, 0.088, 0.118, 0.152, 0.19, 0.23, 0.27, 0.31];

  for (let row = 0; row < AMBIENT_LEVELS; row++) {
    const alpha = clamp(ambientAlphas[row] * scale, 0, 0.75);
    actx.shadowBlur = 0;
    actx.fillStyle = `rgba(${MIDTONE[0]}, ${MIDTONE[1]}, ${MIDTONE[2]}, ${alpha.toFixed(3)})`;
    for (let col = 0; col < safeGlyphs.length; col++) {
      const cx = col * tileW + pad + cellW * 0.5;
      const cy = row * tileH + pad + cellH * 0.5;
      actx.fillText(safeGlyphs[col], cx, cy);
    }
  }

  // Wake ramp, a little quieter than the original so the glow stays minimal
  const accentScale = clamp(0.45 + 0.55 * scale, 0, 1.35);
  const accentAlphas = [0.14, 0.2, 0.27, 0.34, 0.41, 0.48, 0.54, 0.6];
  const blurs = [0, 0, 0.6, 1.0, 1.4, 1.8, 2.2, 2.6];
  const glowAlphas = [0, 0, 0.1, 0.14, 0.18, 0.22, 0.26, 0.3];

  for (let b = 0; b < ACCENT_LEVELS; b++) {
    const row = AMBIENT_LEVELS + b;
    const t = b / (ACCENT_LEVELS - 1);
    const [r, g, bl] = sampleAccentRgb(t);
    const [gr, gg, gb] = ACCENT.glow;

    const alpha = clamp(accentAlphas[b] * accentScale, 0, 0.9);
    const glowAlpha = clamp(glowAlphas[b] * accentScale, 0, 0.6);
    const blur = blurs[b];

    const fillColor = `rgba(${r}, ${g}, ${bl}, ${alpha.toFixed(3)})`;
    const glowColor = `rgba(${gr}, ${gg}, ${gb}, ${glowAlpha.toFixed(3)})`;

    for (let col = 0; col < safeGlyphs.length; col++) {
      const cx = col * tileW + pad + cellW * 0.5;
      const cy = row * tileH + pad + cellH * 0.5;

      if (blur > 0 && glowAlpha > 0) {
        actx.shadowColor = glowColor;
        actx.shadowBlur = blur;
        actx.fillStyle = fillColor;
        actx.fillText(safeGlyphs[col], cx, cy);
      }

      // Overdraw a sharp foreground glyph with zero blur
      actx.shadowBlur = 0;
      actx.fillStyle = fillColor;
      actx.fillText(safeGlyphs[col], cx, cy);
    }
  }

  return { canvas: atlas, tileW, tileH, pad, dpr, glyphCount: safeGlyphs.length };
}

export function AsciiField({
  animate = false,
  cellSize = 10,
  hoverReach = 148,
  quietCenter = true,
  quietCenterStrength = 0.62,
  opacity = 1,
  speed = 1,
  glyphs = DEFAULT_GLYPHS,
  fpsCap = 60,
  maxDpr = 2,
}: AsciiFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const cfg = {
      animate,
      cellSize: clamp(Math.round(cellSize), 6, 32),
      hoverReach: clamp(hoverReach, 24, 600),
      quietCenter,
      quietCenterStrength: clamp(quietCenterStrength, 0, 1),
      opacity: clamp(opacity, 0, 2),
      speed: clamp(speed, 0, 5),
      glyphs,
      fpsCap: clamp(fpsCap, 15, 120),
      maxDpr: clamp(maxDpr, 1, 3),
    };
    const fontFamily = getComputedStyle(canvas).fontFamily;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fineQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    let prefersReducedMotion = motionQuery.matches;
    let enableHover = fineQuery.matches && !prefersReducedMotion;

    // Springs for smooth, slightly bouncy pointer tracking
    const springX = new Spring(175, 16, 0.55);
    const springY = new Spring(175, 16, 0.55);
    const springActive = new Spring(140, 19, 0.6);
    springX.jump(-9999);
    springY.jump(-9999);

    let width = 0;
    let height = 0;
    let cellW = 10;
    let cellH = 9;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let rafId = 0;
    let isRunning = false;
    let isHidden = document.hidden;
    let isOffscreen = false;
    let hasEntered = false;
    let gridDirty = true;
    let rectDirty = true;
    let cachedRect = canvas.getBoundingClientRect();

    let atlas: GlyphAtlas | null = null;
    let heightBuf = new Float32Array(0);
    let maskBuf = new Float32Array(0);
    let heatBuf = new Float32Array(0);
    let heatVelBuf = new Float32Array(0);
    let cellHash = new Float32Array(0);

    let elapsedTime = 0;
    let prevNow = performance.now();
    let lastRenderTime = 0;

    // Directional key light from the upper left for sculpted folds
    const lx = -0.52;
    const ly = -0.44;
    const lz = 0.73;

    const resize = () => {
      cachedRect = canvas.getBoundingClientRect();
      rectDirty = false;

      width = Math.max(1, cachedRect.width || window.innerWidth);
      height = Math.max(1, cachedRect.height || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, cfg.maxDpr);

      cellW = Math.max(6, Math.round(cfg.cellSize));
      cellH = Math.max(6, Math.round(cfg.cellSize * 0.88));

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / cellW) + 2;
      rows = Math.ceil(height / cellH) + 2;
      const total = cols * rows;

      heightBuf = new Float32Array(total);
      maskBuf = new Float32Array(total);
      heatBuf = new Float32Array(total);
      heatVelBuf = new Float32Array(total);
      cellHash = new Float32Array(total);

      for (let i = 0; i < total; i++) {
        const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
        cellHash[i] = s - Math.floor(s);
      }

      gridDirty = false;
      atlas = buildGlyphAtlas(cfg.glyphs, fontFamily, cellW, cellH, cfg.opacity, dpr);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isRunning = false;
    };

    const draw = (now: number) => {
      rafId = 0;

      if (isHidden || isOffscreen) {
        isRunning = false;
        return;
      }

      const minFrameMs = cfg.fpsCap < 120 ? 1000 / cfg.fpsCap : 0;
      if (minFrameMs > 0 && lastRenderTime > 0 && now - lastRenderTime < minFrameMs - 0.5) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      lastRenderTime = now;

      if (gridDirty) resize();

      if (!atlas) {
        isRunning = false;
        return;
      }

      const dt = clamp((now - prevNow) * 0.001, 0.004, 0.025);
      prevNow = now;

      springX.step(dt);
      springY.step(dt);
      springActive.step(dt);

      const isAnimated = cfg.animate && !prefersReducedMotion;
      if (isAnimated) {
        elapsedTime += dt * cfg.speed;
      }
      const t = elapsedTime;

      const px = springX.value;
      const py = springY.value;
      const vx = springX.velocity;
      const vy = springY.velocity;
      const presence = enableHover ? clamp(springActive.value, 0, 1.2) : 0;

      const speedNow = Math.hypot(vx, vy);
      const speedNorm = Math.min(1, speedNow / 950);
      const ux = speedNow > 12 ? vx / speedNow : 1;
      const uy = speedNow > 12 ? vy / speedNow : 0;

      const dynamicReach = cfg.hoverReach * (1 + speedNorm * 0.22);
      const maxReach = dynamicReach * 1.65;

      const invW = 1 / width;
      const invH = 1 / height;
      const aspect = Math.min(width / height, 1.8);
      const quietFloor = 1 - cfg.quietCenterStrength;

      // Pass 1: sculpted heightfield and asymmetric silhouette
      for (let r = 0; r < rows; r++) {
        const y = (r - 1) * cellH;
        const ny = y * invH;
        const rowOffset = r * cols;

        for (let c = 0; c < cols; c++) {
          const x = (c - 1) * cellW;
          const nx = x * invW;
          const idx = rowOffset + c;

          const sx = nx * 2.15 * aspect;
          const sy = ny * 2.15;

          const wx = fbm2(sx + t * 0.042, sy - t * 0.036) - 0.5;
          const wy = fbm2(sx - t * 0.034 + 5.1, sy + t * 0.04 + 2.4) - 0.5;
          const base = fbm2(sx + wx * 1.85, sy + wy * 1.85);

          const fold = 1 - Math.abs(base * 2 - 1);
          const relief = base * 0.52 + fold * fold * 0.48;
          heightBuf[idx] = relief;

          // Clean void upper left, sweeping folds across the canvas
          const diag = nx * 0.78 + ny * 0.58;
          const silhouetteNoise = fbm2(sx * 0.65 - t * 0.02 + 8.3, sy * 0.65 + t * 0.018 + 1.9);
          const combined = diag * 0.64 + silhouetteNoise * 0.52 + relief * 0.24;

          let mask = smoothstep(0.54, 0.86, combined);

          if (cfg.quietCenter && cfg.quietCenterStrength > 0) {
            const cDist = Math.hypot((nx - 0.5) * 1.3, (ny - 0.5) * 1.55);
            mask *= quietFloor + cfg.quietCenterStrength * smoothstep(0.14, 0.62, cDist);
          }

          maskBuf[idx] = mask;
        }
      }

      ctx.clearRect(0, 0, width, height);

      if (cfg.opacity <= 0.001) {
        isRunning = false;
        return;
      }

      const { canvas: atlasCanvas, tileW, tileH, pad, dpr: atlasDpr, glyphCount } = atlas;
      const srcW = tileW * atlasDpr;
      const srcH = tileH * atlasDpr;

      // True while any cell is still moving towards its target
      let heatMoving = false;

      // Pass 2: normal shading, per-cell spring wake and the glyph cascade
      for (let r = 1; r < rows - 1; r++) {
        const y = (r - 1) * cellH;
        const ny = y * invH;
        const rowOffset = r * cols;
        const nearY = presence > 0.01 && Math.abs(y - py) < maxReach;

        for (let c = 1; c < cols - 1; c++) {
          const idx = rowOffset + c;
          const x = (c - 1) * cellW;
          const nx = x * invW;
          const hHash = cellHash[idx];

          const mask = maskBuf[idx];
          let heat = heatBuf[idx];
          let vel = heatVelBuf[idx];
          const nearCursor = nearY && Math.abs(x - px) < maxReach;

          if (mask < 0.02 && heat < 0.005 && Math.abs(vel) < 0.005 && !nearCursor) {
            continue;
          }

          // Finite-difference surface normal from heightBuf
          const gx = (heightBuf[idx + 1] - heightBuf[idx - 1]) * 4.4;
          const gy = (heightBuf[idx + cols] - heightBuf[idx - cols]) * 4.4;
          const invLen = 1 / Math.hypot(gx, gy, 1);
          const ndotl = Math.max(0, (-gx * lx - gy * ly + lz) * invLen);

          const relief = heightBuf[idx];
          const lit = Math.pow(ndotl, 1.75) * 0.72 + Math.pow(relief, 1.5) * 0.34;
          const slopeMag = Math.min(1, Math.hypot(gx, gy) * 1.35);

          // Fractured hover excitation that follows the folds
          let targetHeat = 0;

          if (enableHover && nearCursor) {
            const dx = x - px;
            const dy = y - py;

            const along = dx * ux + dy * uy;
            const perp = -dx * uy + dy * ux;
            const effDist = Math.hypot(along * (1 - speedNorm * 0.36), perp * (1 + speedNorm * 0.16));

            const veinNoise = fbm2(nx * 5.6 + t * 0.22 + 4.2, ny * 4.2 - t * 0.18 + 7.1);
            const columnRibbon = Math.sin(c * 0.62 + t * 0.85) * 0.13;
            const localReach = dynamicReach * (0.28 + veinNoise * 0.76 + slopeMag * 0.42 + columnRibbon);

            if (effDist < localReach) {
              const falloff = smoothstep(localReach, localReach * 0.05, effDist);
              const catchMask = smoothstep(0.12, 0.72, mask * 0.68 + slopeMag * 0.5 + veinNoise * 0.26);
              targetHeat = Math.pow(falloff, 1.25) * catchMask * presence;
            }
          }

          // Per-cell underdamped spring: crisp lift on rise, uneven settle on exit
          if (targetHeat > 0 || heat > 0.004 || Math.abs(vel) > 0.004) {
            const rising = targetHeat > heat;
            const stiffness = rising ? 175 + hHash * 55 : 34 + hHash * 22;
            const damping = rising ? 12.5 + hHash * 2.5 : 9.5 + hHash * 3;

            vel += ((targetHeat - heat) * stiffness - vel * damping) * dt;
            heat += vel * dt;

            if (heat < 0) {
              heat = 0;
              if (vel < 0) vel = 0;
            } else if (heat > 1.24) {
              heat = 1.24;
            }

            if (targetHeat === 0 && heat < 0.004 && Math.abs(vel) < 0.004) {
              heat = 0;
              vel = 0;
            } else if (Math.abs(targetHeat - heat) > 0.004 || Math.abs(vel) > 0.004) {
              heatMoving = true;
            }

            heatBuf[idx] = heat;
            heatVelBuf[idx] = vel;
          }

          const ambientLum = mask * lit;
          if (ambientLum < 0.025 && heat < 0.045) continue;

          // Glyph cascade driven by spring velocity
          const clampedHeat = Math.min(1, heat);
          const overshoot = Math.max(0, heat - 0.85);
          const velocityCascade =
            !prefersReducedMotion && Math.abs(vel) > 0.2 ? Math.sin(vel * 2.2 + hHash * 6.28) * 0.085 * clampedHeat : 0;

          const morphedLum = clamp(
            Math.pow(ambientLum, 1.18) + clampedHeat * (0.3 + slopeMag * 0.25) + overshoot * 0.35 + velocityCascade,
            0,
            0.999,
          );

          const glyphIdx = clamp(Math.floor(morphedLum * glyphCount), 0, glyphCount - 1);

          let rowIdx: number;
          if (heat > 0.065) {
            const accentNorm = Math.min(1, Math.pow(clampedHeat, 0.85) + overshoot * 0.25);
            const accentTier = Math.min(ACCENT_LEVELS - 1, Math.floor(accentNorm * ACCENT_LEVELS));
            rowIdx = AMBIENT_LEVELS + accentTier;
          } else {
            rowIdx = Math.min(AMBIENT_LEVELS - 1, Math.floor(Math.pow(ambientLum, 1.15) * AMBIENT_LEVELS));
          }

          // Small elastic lift on active glyphs
          let liftX = 0;
          let liftY = 0;
          if (!prefersReducedMotion && heat > 0.08) {
            const bounce = Math.min(2.2, clampedHeat * 1.15 + overshoot * 2.6);
            liftX = ux * bounce * speedNorm * 0.65;
            liftY = -bounce * 0.85 + uy * bounce * speedNorm * 0.4;
          }

          ctx.drawImage(
            atlasCanvas,
            glyphIdx * srcW,
            rowIdx * srcH,
            srcW,
            srcH,
            x - pad + liftX,
            y - pad + liftY,
            tileW,
            tileH,
          );
        }
      }

      const springsMoving = !springX.settled || !springY.settled || !springActive.settled;

      if (isAnimated || heatMoving || (enableHover && springsMoving)) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        isRunning = false;
      }
    };

    const wake = () => {
      if (isHidden || isOffscreen) return;
      if (!isRunning) {
        isRunning = true;
        prevNow = performance.now();
        lastRenderTime = 0;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!enableHover || e.pointerType !== "mouse") return;

      if (rectDirty) {
        cachedRect = canvas.getBoundingClientRect();
        rectDirty = false;
      }

      const inside =
        e.clientX >= cachedRect.left &&
        e.clientX <= cachedRect.right &&
        e.clientY >= cachedRect.top &&
        e.clientY <= cachedRect.bottom;

      if (!inside) {
        if (springActive.target !== 0) {
          springActive.target = 0;
          wake();
        }
        return;
      }

      const nx = e.clientX - cachedRect.left;
      const ny = e.clientY - cachedRect.top;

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

    const onPointerLeave = () => {
      if (springActive.target !== 0) {
        springActive.target = 0;
        wake();
      }
    };

    const onScroll = () => {
      rectDirty = true;
    };

    const onVisibilityChange = () => {
      isHidden = document.hidden;
      if (isHidden) stopLoop();
      else wake();
    };

    const onModeChange = () => {
      prefersReducedMotion = motionQuery.matches;
      enableHover = fineQuery.matches && !prefersReducedMotion;
      if (!enableHover) springActive.jump(0);
      heatBuf.fill(0);
      heatVelBuf.fill(0);
      wake();
    };

    resize();
    wake();
    canvas.dataset.ready = "true";

    const resizeObserver = new ResizeObserver(() => {
      gridDirty = true;
      rectDirty = true;
      wake();
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isOffscreen = !entry.isIntersecting;
        if (isOffscreen) {
          stopLoop();
        } else {
          rectDirty = true;
          wake();
        }
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(canvas);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionQuery.addEventListener("change", onModeChange);
    fineQuery.addEventListener("change", onModeChange);

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionQuery.removeEventListener("change", onModeChange);
      fineQuery.removeEventListener("change", onModeChange);
    };
  }, [animate, cellSize, hoverReach, quietCenter, quietCenterStrength, opacity, speed, glyphs, fpsCap, maxDpr]);

  return (
    <div className={styles.field} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
