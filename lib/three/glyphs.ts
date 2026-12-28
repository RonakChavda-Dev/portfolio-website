import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { LOGO_PATH } from "@/lib/logo-path";

/*
 * Original chrome geometry for the small site glyphs and the logo mark.
 * Glyphs are drawn on the same 40 × 40 grid as the SVG fallbacks in
 * components/ChromeGlyph.tsx, as round tubes (the 3D form of a round-capped
 * stroke). Every geometry is centred and scaled to a bounding radius of 1.
 */

export type GlyphName = "brace" | "chevron" | "terminal" | "ring" | "sun" | "crown" | "spark" | "logo";

const R = 0.1; // tube radius in grid units / 20 (a 4-unit stroke)
type P = [number, number];
const v = ([x, y]: P) => new THREE.Vector3((x - 20) / 20, -(y - 20) / 20, 0);

/** A straight round-ended bar between two grid points. */
function bar(a: P, b: P, r = R) {
  const va = v(a);
  const vb = v(b);
  const len = va.distanceTo(vb);
  const g = new THREE.CapsuleGeometry(r, len, 8, 20);
  g.rotateZ(Math.atan2(vb.y - va.y, vb.x - va.x) - Math.PI / 2);
  g.translate((va.x + vb.x) / 2, (va.y + vb.y) / 2, 0);
  return g;
}
const polyline = (pts: P[], closed = false) => {
  const out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < pts.length - 1; i++) out.push(bar(pts[i], pts[i + 1]));
  if (closed) out.push(bar(pts[pts.length - 1], pts[0]));
  return out;
};
/** A smooth tube through grid points, with round caps. */
function tube(pts: P[], tension = 0.4) {
  const vs = pts.map(v);
  const curve = new THREE.CatmullRomCurve3(vs, false, "catmullrom", tension);
  const t = new THREE.TubeGeometry(curve, 96, R, 16, false);
  const a = new THREE.SphereGeometry(R, 16, 12).translate(vs[0].x, vs[0].y, 0);
  const b = new THREE.SphereGeometry(R, 16, 12).translate(vs[vs.length - 1].x, vs[vs.length - 1].y, 0);
  return [t, a, b];
}

function normalise(parts: THREE.BufferGeometry[]) {
  const merged = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  merged.center();
  merged.computeBoundingSphere();
  const r = merged.boundingSphere?.radius || 1;
  merged.scale(1 / r, 1 / r, 1 / r);
  merged.computeBoundingSphere();
  return merged;
}

function logo() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${LOGO_PATH}"/></svg>`;
  const shapes = new SVGLoader().parse(svg).paths.flatMap((p) => p.toShapes());
  const g = new THREE.ExtrudeGeometry(shapes, {
    depth: 26,
    bevelEnabled: true,
    bevelThickness: 9,
    bevelSize: 4.5,
    bevelSegments: 8,
    curveSegments: 28,
  });
  g.rotateX(Math.PI); // SVG is y-down
  return normalise([g]);
}

export function buildGlyph(name: GlyphName): THREE.BufferGeometry {
  switch (name) {
    case "logo":
      return logo();
    case "chevron":
      return normalise(polyline([[15, 9], [25, 20], [15, 31]]));
    case "terminal":
      return normalise([...polyline([[9, 12], [16, 19], [9, 26]]), bar([20, 27], [31, 27])]);
    case "crown":
      return normalise(
        polyline(
          [[8, 28], [10, 13], [16.5, 20], [20, 10], [23.5, 20], [30, 13], [32, 28]],
          true,
        ),
      );
    case "ring":
      return normalise([new THREE.TorusGeometry(0.5, R, 24, 72)]);
    case "sun": {
      const arc: P[] = [];
      for (let i = 0; i <= 16; i++) {
        const a = Math.PI - (i / 16) * Math.PI;
        arc.push([20 + 12 * Math.cos(a), 26 - 12 * Math.sin(a)]);
      }
      return normalise([...tube(arc, 0.5), bar([5, 32], [35, 32])]);
    }
    case "brace": {
      const left: P[] = [[15, 8], [11.4, 10.4], [11, 16], [8, 20], [11, 24], [11.4, 29.6], [15, 32]];
      const right = left.map(([x, y]) => [40 - x, y] as P);
      return normalise([...tube(left, 0.35), ...tube(right, 0.35)]);
    }
    case "spark":
    default:
      return normalise([
        bar([20, 7], [20, 33]),
        bar([7, 20], [33, 20]),
        new THREE.SphereGeometry(0.2, 24, 16).translate(0, 0, 0),
      ]);
  }
}
