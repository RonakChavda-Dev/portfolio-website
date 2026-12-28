import { ChromeMarkStatic } from "./ChromeMarkStatic";
import { Glyph3D } from "./Glyph3D";
import styles from "./HeroObject.module.css";

/**
 * The hero's chrome logo: a beveled extrusion of the exact logo path that
 * turns to face the pointer, over a soft silver glow. The SVG stays when
 * WebGL is missing or motion is reduced (then it renders still).
 */
export function HeroObject() {
  return (
    <div className={styles.wrap} aria-hidden="true">
      <Glyph3D
        name="logo"
        className={styles.object}
        fallback={<ChromeMarkStatic />}
        // Rest pose chosen for silver reflections with visible bevel depth
        options={{ rest: { x: -0.15, y: -0.22 }, reach: { x: 0.38, y: 0.5 }, roughness: 0.2, fit: 1.12 }}
      />
    </div>
  );
}
