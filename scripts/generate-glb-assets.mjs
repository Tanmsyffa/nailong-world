#!/usr/bin/env node
/**
 * Generates real glTF 2.0 Binary (.glb) assets for Nailong's Wonder World:
 * - 13 unique Nailong-inspired 3D character & citizen variants (player + 12 distinct NPCs)
 * - 8 fantasy world environment props matching assets/visual-reference/fantasy-world-environment-reference.png
 *
 * Usage: node scripts/generate-glb-assets.mjs
 * Output: public/assets/3d/citizens/*.glb & public/assets/3d/props/*.glb
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Minimal Node shim for GLTFExporter binary mode (Blob -> ArrayBuffer)
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf;
          if (typeof this.onloadend === 'function') this.onloadend();
          if (typeof this.onload === 'function') this.onload({ target: this });
        })
        .catch((err) => {
          if (typeof this.onerror === 'function') this.onerror(err);
        });
    }
    readAsDataURL(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          const b64 = Buffer.from(buf).toString('base64');
          this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
          if (typeof this.onloadend === 'function') this.onloadend();
        })
        .catch((err) => {
          if (typeof this.onerror === 'function') this.onerror(err);
        });
    }
  };
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_ROOT = resolve(__dirname, '../public/assets/3d');
const CITIZENS_DIR = resolve(OUT_ROOT, 'citizens');
const PROPS_DIR = resolve(OUT_ROOT, 'props');

mkdirSync(CITIZENS_DIR, { recursive: true });
mkdirSync(PROPS_DIR, { recursive: true });

const exporter = new GLTFExporter();

function exportGLB(rootObject, outputPath) {
  return new Promise((res, rej) => {
    rootObject.updateMatrixWorld(true);
    exporter.parse(
      rootObject,
      (result) => {
        if (result instanceof ArrayBuffer) {
          const buf = Buffer.from(result);
          writeFileSync(outputPath, buf);
          res(buf.byteLength);
        } else {
          rej(new Error(`Expected ArrayBuffer for ${outputPath}`));
        }
      },
      (err) => rej(err),
      { binary: true, onlyVisible: true },
    );
  });
}

function stdMat(color, roughness = 0.62, metalness = 0.04, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...extra,
  });
}

/**
 * Plumper, smoother chibi pear-dino Lathe silhouette closely matching Nailong's iconic
 * chubby cheeks, soft belly curve, and adorable rounded dome head.
 * Origin at ground y=0, total height ~1.24m.
 */
function createNailongTorsoGeometry() {
  const pts = [
    new THREE.Vector2(0.001, 0.14),
    new THREE.Vector2(0.28, 0.16),
    new THREE.Vector2(0.43, 0.27),
    new THREE.Vector2(0.49, 0.44),
    new THREE.Vector2(0.46, 0.61),
    new THREE.Vector2(0.40, 0.74),
    new THREE.Vector2(0.42, 0.87), // chubby baby-dino cheeks!
    new THREE.Vector2(0.40, 1.02),
    new THREE.Vector2(0.32, 1.15),
    new THREE.Vector2(0.18, 1.23),
    new THREE.Vector2(0.001, 1.26),
  ];
  return new THREE.LatheGeometry(pts, 36);
}

function addClaws(parent, count, radius, zOffset, yOffset, clawMat) {
  for (let i = 0; i < count; i++) {
    const spread = (i - (count - 1) / 2) * 0.048;
    const claw = new THREE.Mesh(new THREE.ConeGeometry(radius, 0.06, 7), clawMat);
    claw.position.set(spread, yOffset, zOffset);
    claw.rotation.x = Math.PI * 0.48;
    parent.add(claw);
  }
}

function addGlossyEye(parent, xSign, style = 'normal') {
  const eyeGroup = new THREE.Group();
  // Slightly wider & lower chibi placement matching Nailong reference photos
  eyeGroup.position.set(xSign * 0.165, 0.935, 0.355);
  eyeGroup.rotation.y = xSign * 0.26;

  if (style === 'shy') {
    // Cute curved ^ ^ closed happy eye arc
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.014, 8, 16, Math.PI),
      stdMat('#2D1E2F', 0.35),
    );
    arc.position.set(0, -0.01, 0.02);
    eyeGroup.add(arc);
    parent.add(eyeGroup);
    return;
  }

  if (style === 'sleepy') {
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      stdMat('#FFCC33', 0.62),
    );
    lid.position.set(0, 0.01, 0.01);
    const slit = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.012, 0.075, 4, 8),
      stdMat('#2D1E2F', 0.3),
    );
    slit.rotation.z = Math.PI / 2;
    slit.position.set(0, -0.025, 0.052);
    eyeGroup.add(lid, slit);
    parent.add(eyeGroup);
    return;
  }

  // White sclera (bigger, rounder & glossier)
  const sclera = new THREE.Mesh(
    new THREE.SphereGeometry(0.092, 18, 16),
    stdMat('#FFFFFF', 0.16),
  );
  sclera.scale.set(0.95, 1.14, 0.55);
  eyeGroup.add(sclera);

  // Rich bright emerald green iris (Nailong signature!)
  const iris = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 18, 16),
    stdMat('#2D9D5B', 0.14, 0.08),
  );
  iris.scale.set(0.96, 1.1, 0.52);
  iris.position.set(0, 0, 0.028);
  eyeGroup.add(iris);

  // Glossy deep pupil
  const pupil = new THREE.Mesh(
    new THREE.SphereGeometry(0.044, 16, 14),
    stdMat('#14121B', 0.06, 0.1),
  );
  pupil.scale.set(0.95, 1.08, 0.45);
  pupil.position.set(0, 0.002, 0.045);
  eyeGroup.add(pupil);

  // Crisp white dual sparkles
  const sparkBig = new THREE.Mesh(
    new THREE.SphereGeometry(0.02, 10, 10),
    stdMat('#FFFFFF', 0.05, 0, { emissive: '#FFFFFF', emissiveIntensity: 0.45 }),
  );
  sparkBig.position.set(-0.022, 0.03, 0.064);
  const sparkSmall = new THREE.Mesh(
    new THREE.SphereGeometry(0.01, 8, 8),
    stdMat('#FFFFFF', 0.05, 0, { emissive: '#FFFFFF', emissiveIntensity: 0.45 }),
  );
  sparkSmall.position.set(0.02, -0.02, 0.064);
  eyeGroup.add(sparkBig, sparkSmall);

  parent.add(eyeGroup);
}

function addMouth(parent, mouthStyle = 'smile') {
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, 0.805, 0.402);

  if (mouthStyle === 'melet') {
    const open = new THREE.Mesh(
      new THREE.SphereGeometry(0.072, 14, 12),
      stdMat('#5A1A2C', 0.45),
    );
    open.scale.set(1.25, 0.78, 0.45);
    const tongue = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.044, 0.06, 6, 10),
      stdMat('#FF7A99', 0.38),
    );
    tongue.position.set(0, -0.045, 0.035);
    tongue.rotation.x = 0.55;
    mouthGroup.add(open, tongue);
  } else if (mouthStyle === 'yawn' || mouthStyle === 'surprised') {
    const o = new THREE.Mesh(
      new THREE.SphereGeometry(mouthStyle === 'yawn' ? 0.068 : 0.045, 14, 12),
      stdMat('#5A1A2C', 0.45),
    );
    o.scale.set(0.9, 1.15, 0.45);
    mouthGroup.add(o);
  } else if (mouthStyle === 'wide') {
    const open = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 14, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
      stdMat('#6E1F36', 0.4),
    );
    open.scale.set(1.35, 0.9, 0.5);
    const inner = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 8),
      stdMat('#FF8FA8', 0.4),
    );
    inner.position.set(0, -0.03, 0.012);
    inner.scale.set(1.2, 0.6, 0.4);
    mouthGroup.add(open, inner);
  } else {
    // Warm cheerful curved smile
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.062, 0.013, 8, 16, Math.PI),
      stdMat('#4A1C2B', 0.35),
    );
    smile.rotation.z = Math.PI;
    smile.position.set(0, 0.02, 0.01);
    mouthGroup.add(smile);
  }

  parent.add(mouthGroup);
}

/**
 * Builds one full Nailong-inspired citizen/player 3D model with distinct expression, pose & outfit.
 */
function buildNailongModel(spec) {
  const root = new THREE.Group();
  root.name = `NAILONG_${spec.id.toUpperCase()}`;

  const skinMat = stdMat(spec.bodyColor ?? '#FFD23F', 0.62, 0.03);
  const bellyMat = stdMat('#FFF6DC', 0.72, 0.02);
  const clawMat = stdMat('#7B4B2A', 0.55, 0.05);
  const blushMat = stdMat('#FF8682', 0.65, 0.02);

  // Main smooth pear-chibi body
  const body = new THREE.Mesh(createNailongTorsoGeometry(), skinMat);
  body.name = 'BODY';
  root.add(body);

  // Cream belly oval patch (plumper & softly blended)
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.35, 22, 18), bellyMat);
  belly.scale.set(0.94, 1.06, 0.46);
  belly.position.set(0, 0.46, 0.33);
  belly.name = 'BELLY';
  root.add(belly);

  // Face: glossy eyes, rosy cheeks, mouth
  addGlossyEye(root, -1, spec.eyeStyle);
  addGlossyEye(root, 1, spec.eyeStyle);
  addMouth(root, spec.mouthStyle);

  const blushScale = spec.extraBlush ? 1.38 : 1.05;
  for (const s of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), blushMat);
    cheek.scale.set(1.28 * blushScale, 0.72 * blushScale, 0.28);
    cheek.position.set(s * 0.255, 0.84, 0.335);
    cheek.rotation.y = s * 0.42;
    root.add(cheek);
  }

  // Arms (poseable per variant)
  const armPose = spec.armPose ?? 'relaxed';
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.name = s < 0 ? 'ARM_L' : 'ARM_R';
    arm.position.set(s * 0.38, 0.65, 0.08);

    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 8, 12), skinMat);
    limb.position.set(0, -0.08, 0);
    arm.add(limb);
    addClaws(arm, 3, 0.018, 0.065, -0.17, clawMat);

    if (armPose === 'cheer') {
      arm.rotation.z = s * -2.25;
      arm.rotation.x = -0.35;
    } else if (armPose === 'shy') {
      arm.position.set(s * 0.26, 0.78, 0.25);
      arm.rotation.z = s * -0.5;
      arm.rotation.x = -1.1;
    } else if (armPose === 'hold-right' && s === 1) {
      arm.rotation.x = -0.95;
      arm.rotation.z = 0.2;
    } else {
      arm.rotation.z = s * 0.35;
      arm.rotation.x = -0.18;
    }

    root.add(arm);
  }

  // Legs OR Mermaid Tail
  if (spec.accessory === 'mermaid') {
    const tailMat = stdMat('#5BC8C0', 0.36, 0.15);
    const finMat = stdMat('#8AE3D8', 0.3, 0.12);
    const mTail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 18), tailMat);
    mTail.position.set(0, 0.22, -0.26);
    mTail.rotation.x = -Math.PI * 0.62;
    const finL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), finMat);
    finL.scale.set(1.2, 0.32, 0.8);
    finL.position.set(-0.14, 0.14, -0.58);
    finL.rotation.y = 0.35;
    const finR = finL.clone();
    finR.position.x = 0.14;
    finR.rotation.y = -0.35;
    root.add(mTail, finL, finR);
  } else {
    for (const s of [-1, 1]) {
      const leg = new THREE.Group();
      leg.name = s < 0 ? 'LEG_L' : 'LEG_R';
      leg.position.set(s * 0.19, 0.16, 0.02);
      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.1, 8, 12), skinMat);
      foot.position.set(0, -0.02, 0.03);
      foot.rotation.x = Math.PI * 0.42;
      leg.add(foot);
      addClaws(leg, 3, 0.02, 0.14, -0.06, clawMat);
      root.add(leg);
    }

    // Chubby curved dino tail + dorsal bumps
    const tail = new THREE.Group();
    tail.name = 'TAIL';
    tail.position.set(0, 0.26, -0.33);
    const tailCone = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.46, 14), skinMat);
    tailCone.rotation.x = -Math.PI * 0.62;
    tailCone.position.set(0, 0.04, -0.15);
    tail.add(tailCone);
    for (let i = 0; i < 3; i++) {
      const bump = new THREE.Mesh(new THREE.SphereGeometry(0.055 - i * 0.01, 10, 8), stdMat('#F7A828', 0.6));
      bump.position.set(0, 0.16 + i * 0.14, 0.02 + i * 0.04);
      tail.add(bump);
    }
    root.add(tail);
  }

  // Unique 3D Accessories & Outfits per citizen!
  switch (spec.accessory) {
    case 'scarf': {
      // Player signature rose-pink neckerchief so user always recognizes their character
      const scarf = new THREE.Mesh(
        new THREE.TorusGeometry(0.34, 0.055, 10, 24),
        stdMat('#9A4A66', 0.68),
      );
      scarf.rotation.x = Math.PI / 2;
      scarf.position.set(0, 0.74, 0.01);
      const ribbon = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.24, 0.04),
        stdMat('#E8A8B8', 0.65),
      );
      ribbon.position.set(0.14, 0.62, 0.34);
      ribbon.rotation.z = -0.25;
      root.add(scarf, ribbon);
      break;
    }

    case 'chick-hoodie': {
      const hoodMat = stdMat('#FFE57F', 0.75);
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(0.41, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.68),
        hoodMat,
      );
      hood.position.set(0, 0.94, -0.02);
      hood.rotation.x = -0.25;
      // Red rooster comb on top!
      const combMat = stdMat('#E84A4A', 0.5);
      for (let i = 0; i < 3; i++) {
        const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.055 - i * 0.008, 10, 10), combMat);
        lobe.scale.set(0.7, 1.35, 1.0);
        lobe.position.set(0, 1.37 - i * 0.02, 0.05 - i * 0.08);
        root.add(lobe);
      }
      root.add(hood);
      break;
    }

    case 'cape': {
      const capeMat = stdMat('#D9383A', 0.65, 0.04, { side: THREE.DoubleSide });
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.04, 8, 22), capeMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.75, 0);
      const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), stdMat('#F4C430', 0.3, 0.5));
      clasp.position.set(0, 0.74, 0.36);
      const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.52, 0.72, 16, 1, true, Math.PI * 0.65, Math.PI * 0.7), capeMat);
      drape.position.set(0, 0.43, -0.14);
      drape.rotation.x = 0.22;
      root.add(collar, clasp, drape);
      break;
    }

    case 'explorer': {
      const hatMat = stdMat('#C99768', 0.78);
      const bandMat = stdMat('#6D452B', 0.72);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.51, 0.045, 24), hatMat);
      brim.position.set(0, 1.19, 0);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.33, 0.22, 20), hatMat);
      crown.position.set(0, 1.3, 0);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.335, 0.055, 20), bandMat);
      band.position.set(0, 1.23, 0);
      // Green explorer backpack
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.18), stdMat('#5D9B6B', 0.74));
      pack.position.set(0, 0.58, -0.44);
      root.add(brim, crown, band, pack);
      break;
    }

    case 'cap-drink': {
      const capMat = stdMat('#2B2A33', 0.68);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.365, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
        capMat,
      );
      dome.position.set(0, 1.02, 0);
      const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.03, 18, 1, false, -Math.PI * 0.45, Math.PI * 0.9), capMat);
      visor.position.set(0, 1.07, 0.22);
      visor.rotation.x = 0.12;
      const logo = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 3), stdMat('#58D68D', 0.4));
      logo.position.set(0, 1.19, 0.32);
      // Cute drink cup in right hand
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.17, 14), stdMat('#FFFDF9', 0.4));
      cup.position.set(0.4, 0.64, 0.32);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.025, 14), stdMat('#FF8C42', 0.45));
      lid.position.set(0.4, 0.73, 0.32);
      const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 8), stdMat('#9A4A66', 0.4));
      straw.position.set(0.4, 0.79, 0.32);
      root.add(dome, visor, logo, cup, lid, straw);
      break;
    }

    case 'sunglasses': {
      const frameMat = stdMat('#221E28', 0.22, 0.45);
      const lensMat = stdMat('#191722', 0.08, 0.65);
      for (const s of [-1, 1]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 8, 18), frameMat);
        ring.position.set(s * 0.145, 0.96, 0.385);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.082, 16), lensMat);
        lens.position.set(s * 0.145, 0.96, 0.388);
        root.add(ring, lens);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.02), frameMat);
      bridge.position.set(0, 0.97, 0.39);
      root.add(bridge);
      break;
    }

    case 'mermaid': {
      // Holding an open royal-blue book!
      const coverMat = stdMat('#2D5DA1', 0.55);
      const pageMat = stdMat('#FFFDF9', 0.85);
      const bookL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.025), coverMat);
      bookL.position.set(-0.08, 0.62, 0.42);
      bookL.rotation.y = 0.35;
      const bookR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.025), coverMat);
      bookR.position.set(0.08, 0.62, 0.42);
      bookR.rotation.y = -0.35;
      const pages = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.02), pageMat);
      pages.position.set(0, 0.62, 0.405);
      root.add(bookL, bookR, pages);
      break;
    }

    case 'nightcap': {
      const capMat = stdMat('#9E88C7', 0.78);
      const brim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 10, 22), stdMat('#FFFDF9', 0.85));
      brim.rotation.x = Math.PI / 2;
      brim.position.set(0, 1.13, -0.02);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.52, 18), capMat);
      cone.position.set(0.08, 1.38, -0.14);
      cone.rotation.x = -0.45;
      cone.rotation.z = -0.25;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), stdMat('#FFFDF9', 0.88));
      pom.position.set(0.2, 1.56, -0.34);
      root.add(brim, cone, pom);
      break;
    }

    case 'flower-crown': {
      const colors = ['#E8A8B8', '#F4E5B2', '#FFFDF9', '#E9E2F2', '#FF9EB5'];
      const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 8, 22), stdMat('#72A875', 0.72));
      wreath.rotation.x = Math.PI / 2;
      wreath.position.set(0, 1.15, 0);
      root.add(wreath);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const blossom = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.068, 0),
          stdMat(colors[i % colors.length], 0.55),
        );
        blossom.position.set(Math.cos(a) * 0.34, 1.17, Math.sin(a) * 0.34);
        root.add(blossom);
      }
      break;
    }

    case 'mini-lantern': {
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12, Math.PI), stdMat('#5A3D2B', 0.6));
      handle.position.set(0.42, 0.68, 0.34);
      const bodyL = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.065, 0.16, 8),
        stdMat('#FFE08A', 0.25, 0.05, { emissive: '#FFB833', emissiveIntensity: 0.9 }),
      );
      bodyL.position.set(0.42, 0.56, 0.34);
      const roofL = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.07, 8), stdMat('#5A3D2B', 0.65));
      roofL.position.set(0.42, 0.66, 0.34);
      root.add(handle, bodyL, roofL);
      break;
    }

    case 'chef-cupcake': {
      const whiteMat = stdMat('#FFFDF9', 0.78);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.27, 0.16, 16), whiteMat);
      band.position.set(0, 1.24, 0);
      const puff1 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), whiteMat);
      puff1.position.set(0, 1.42, 0);
      const puff2 = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), whiteMat);
      puff2.position.set(-0.15, 1.38, 0.05);
      const puff3 = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), whiteMat);
      puff3.position.set(0.15, 1.38, 0.05);
      // Cupcake in right hand
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.055, 0.1, 10), stdMat('#E899AE', 0.65));
      wrap.position.set(0.42, 0.62, 0.32);
      const frost = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), stdMat('#FFF1F4', 0.55));
      frost.position.set(0.42, 0.69, 0.32);
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), stdMat('#D94E67', 0.4));
      berry.position.set(0.42, 0.77, 0.32);
      root.add(band, puff1, puff2, puff3, wrap, frost, berry);
      break;
    }

    case 'painter-beret': {
      const beret = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 12), stdMat('#C95F7A', 0.75));
      beret.scale.set(1.12, 0.44, 1.08);
      beret.position.set(-0.06, 1.24, -0.02);
      beret.rotation.z = 0.24;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.08, 6), stdMat('#9A4A66', 0.7));
      stem.position.set(-0.08, 1.39, -0.02);
      // Artist palette in hand
      const pal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 14), stdMat('#C99A6B', 0.78));
      pal.rotation.x = Math.PI / 2.2;
      pal.position.set(0.4, 0.62, 0.34);
      root.add(beret, stem, pal);
      break;
    }

    case 'straw-fisher': {
      const strawMat = stdMat('#E9C97B', 0.85);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.56, 0.04, 22), strawMat);
      brim.position.set(0, 1.15, 0);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.2, 18), strawMat);
      crown.position.set(0, 1.26, 0);
      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 0.05, 18), stdMat('#6F9F73', 0.7));
      ribbon.position.set(0, 1.19, 0);
      // Mini fishing pole
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.95, 8), stdMat('#8B5E43', 0.8));
      rod.position.set(0.48, 0.9, 0.48);
      rod.rotation.x = 0.55;
      rod.rotation.z = -0.18;
      root.add(brim, crown, ribbon, rod);
      break;
    }

    case 'ukulele': {
      const wood = stdMat('#C98850', 0.72);
      const body1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), wood);
      body1.scale.set(1.0, 1.15, 0.42);
      body1.position.set(0.02, 0.54, 0.44);
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.36, 0.03), stdMat('#7D533B', 0.8));
      neck.position.set(-0.18, 0.72, 0.44);
      neck.rotation.z = 0.65;
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.04, 10), stdMat('#3D271B', 0.9));
      hole.position.set(0.02, 0.56, 0.502);
      root.add(body1, neck, hole);
      break;
    }

    case 'knight-shield': {
      const helmMat = stdMat('#D9DFE8', 0.32, 0.45);
      const helm = new THREE.Mesh(
        new THREE.SphereGeometry(0.39, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
        helmMat,
      );
      helm.position.set(0, 1.0, 0);
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 8), stdMat('#E25D74', 0.55));
      plume.position.set(0, 1.44, -0.06);
      plume.rotation.x = -0.35;
      // Heart shield on right paw
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.05, 6), stdMat('#C6925D', 0.72));
      shield.rotation.x = Math.PI / 2;
      shield.position.set(0.45, 0.58, 0.34);
      root.add(helm, plume, shield);
      break;
    }

    case 'party-balloon': {
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.44, 16), stdMat('#E891A8', 0.58));
      hat.position.set(0, 1.42, 0);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), stdMat('#FFE084', 0.5));
      pom.position.set(0, 1.65, 0);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.75, 6), stdMat('#FFFDF9', 0.6));
      str.position.set(0.48, 0.98, 0.22);
      const bal = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), stdMat('#F7B5C8', 0.32));
      bal.scale.set(1, 1.15, 1);
      bal.position.set(0.48, 1.48, 0.22);
      root.add(hat, pom, str, bal);
      break;
    }
  }

  return root;
}

// ---------- Fantasy Environment Props (from assets/visual-reference/) ----------

function buildFantasyCastle() {
  const g = new THREE.Group();
  g.name = 'PROP_FANTASY_CASTLE';
  const wallMat = stdMat('#FFF5E8', 0.76);
  const roofMat = stdMat('#E891A8', 0.6);
  const goldMat = stdMat('#F7D27A', 0.35, 0.3, { emissive: '#FFBE4D', emissiveIntensity: 0.45 });
  const flagMat = stdMat('#C94C6A', 0.55);

  // Main citadel base & keep
  const base = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 7.5), wallMat);
  base.position.set(0, 2.1, 0);
  const keep = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.2, 5.2), wallMat);
  keep.position.set(0, 5.2, -0.4);
  g.add(base, keep);

  // Warm glowing golden arched gate
  const gate = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.4, 16, 1, false, 0, Math.PI), goldMat);
  gate.rotation.z = Math.PI / 2;
  gate.rotation.y = Math.PI / 2;
  gate.position.set(0, 1.5, 3.7);
  const gateLower = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.5, 0.4), goldMat);
  gateLower.position.set(0, 0.75, 3.7);
  g.add(gate, gateLower);

  // Iconic fairytale pink-spired towers
  const towers = [
    [0, 8.8, -0.4, 1.45, 6.0, 3.8],
    [-4.6, 4.2, 3.2, 1.15, 5.2, 2.9],
    [4.6, 4.2, 3.2, 1.15, 5.2, 2.9],
    [-4.8, 5.0, -3.0, 1.25, 6.2, 3.2],
    [4.8, 5.0, -3.0, 1.25, 6.2, 3.2],
    [-2.4, 6.8, 1.8, 0.92, 4.6, 2.6],
    [2.4, 6.8, 1.8, 0.92, 4.6, 2.6],
  ];
  for (const [x, y, z, r, h, coneH] of towers) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 16), wallMat);
    cyl.position.set(x, y, z);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(r * 1.28, coneH, 16), roofMat);
    roof.position.set(x, y + h / 2 + coneH / 2 - 0.15, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 6), goldMat);
    pole.position.set(x, y + h / 2 + coneH + 0.35, z);
    const flag = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 3), flagMat);
    flag.rotation.z = -Math.PI / 2;
    flag.position.set(x + 0.4, y + h / 2 + coneH + 0.65, z);
    g.add(cyl, roof, pole, flag);
  }
  return g;
}

function buildFloatingIsland() {
  const g = new THREE.Group();
  g.name = 'PROP_FLOATING_ISLAND';
  const rockMat = stdMat('#C9A494', 0.88);
  const rockDark = stdMat('#B28C7E', 0.9);
  const grassMat = stdMat('#9EC98B', 0.8);
  const waterMat = stdMat('#B5E6F6', 0.22, 0.1, { emissive: '#8CD4EE', emissiveIntensity: 0.28 });

  // Sculpted multi-tiered rocky underside (not a single sharp cone!)
  const rockMain = new THREE.Mesh(new THREE.DodecahedronGeometry(3.5, 1), rockMat);
  rockMain.scale.set(1.15, 1.35, 1.05);
  rockMain.position.set(0, -2.0, 0);
  const rockTip = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 1), rockDark);
  rockTip.scale.set(0.9, 1.6, 0.9);
  rockTip.position.set(0.2, -4.6, -0.2);
  const rockSide = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6, 1), rockDark);
  rockSide.position.set(-2.3, -1.6, 1.1);

  // Lush rounded grassy meadow cap
  const top = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.0, 0.9, 18), grassMat);
  top.position.set(0, 0.25, 0);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45), grassMat);
  hill.scale.set(1.1, 0.5, 1.0);
  hill.position.set(-0.2, 0.45, -0.2);

  // Tiny fairytale pink-roofed cottage
  const house = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.25, 1.4), stdMat('#FFF5E8', 0.72));
  house.position.set(0.9, 1.2, -0.3);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.15, 4), stdMat('#E891A8', 0.58));
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0.9, 2.3, -0.3);

  // Fluffy rounded tree
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 1.5, 8), stdMat('#8D6249', 0.85));
  trunk.position.set(-1.3, 1.3, 0.2);
  const leaves1 = new THREE.Mesh(new THREE.SphereGeometry(1.3, 14, 12), stdMat('#85BC7B', 0.78));
  leaves1.position.set(-1.3, 2.5, 0.2);
  const leaves2 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 10), stdMat('#A5D194', 0.78));
  leaves2.position.set(-2.1, 2.2, 0.6);

  // Cascading glowing waterfall + soft cloud mist at base
  const fall = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.35, 7.6, 12), waterMat);
  fall.position.set(1.6, -3.5, 2.8);
  const mist = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 10), stdMat('#FFF6F0', 0.92));
  mist.scale.set(1.4, 0.6, 1.2);
  mist.position.set(1.6, -7.1, 2.8);

  g.add(rockMain, rockTip, rockSide, top, hill, house, roof, trunk, leaves1, leaves2, fall, mist);
  return g;
}

function buildGazeboPink() {
  const g = new THREE.Group();
  g.name = 'PROP_GAZEBO_PINK';
  const stoneMat = stdMat('#FFF5E8', 0.76);
  const roofMat = stdMat('#E899AE', 0.58);
  const trimMat = stdMat('#F4D99B', 0.45);

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.48, 12), stoneMat);
  floor.position.set(0, 0.24, 0);
  g.add(floor);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.9, 10), stoneMat);
    col.position.set(Math.cos(a) * 2.15, 1.9, Math.sin(a) * 2.15);
    g.add(col);
  }
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.35, 16), trimMat);
  ring.position.set(0, 3.45, 0);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.58, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    roofMat,
  );
  dome.scale.set(1, 0.72, 1);
  dome.position.set(0, 3.6, 0);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), trimMat);
  finial.position.set(0, 5.5, 0);
  g.add(ring, dome, finial);
  return g;
}

function buildWoodenLantern() {
  const g = new THREE.Group();
  g.name = 'PROP_WOODEN_LANTERN';
  const woodMat = stdMat('#8B5E43', 0.85);
  const ironMat = stdMat('#44384B', 0.45, 0.4);
  const glowMat = stdMat('#FFE394', 0.2, 0, { emissive: '#FFB338', emissiveIntensity: 1.1 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 3.2, 10), woodMat);
  post.position.set(0, 1.6, 0);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 0.16), woodMat);
  arm.position.set(0.45, 3.0, 0);
  arm.rotation.z = 0.08;
  const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.32, 8), ironMat);
  hook.position.set(0.88, 2.86, 0);
  const lampTop = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.24, 6), ironMat);
  lampTop.position.set(0.88, 2.66, 0);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.42, 6), glowMat);
  glass.position.set(0.88, 2.34, 0);
  const lampBot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.1, 6), ironMat);
  lampBot.position.set(0.88, 2.09, 0);
  g.add(post, arm, hook, lampTop, glass, lampBot);
  return g;
}

function buildStoneBridge() {
  const g = new THREE.Group();
  g.name = 'PROP_STONE_BRIDGE';
  const stoneMat = stdMat('#E8DDCF', 0.84);
  const trimMat = stdMat('#D4C4B2', 0.82);

  for (let i = -4; i <= 4; i++) {
    const x = i * 0.95;
    const archY = Math.cos((i / 4) * Math.PI * 0.42) * 0.95;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.38, 3.2), stoneMat);
    plank.position.set(x, archY, 0);
    plank.rotation.z = -Math.sin((i / 4) * Math.PI * 0.42) * 0.24;
    g.add(plank);
    for (const s of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.24), trimMat);
      rail.position.set(x, archY + 0.48, s * 1.5);
      g.add(rail);
    }
  }
  return g;
}

function buildFantasyTree() {
  const g = new THREE.Group();
  g.name = 'PROP_FANTASY_TREE';
  const trunkMat = stdMat('#8A5E45', 0.86);
  const leaf1 = stdMat('#82B879', 0.76);
  const leaf2 = stdMat('#9EC98B', 0.76);
  const leafTop = stdMat('#B8DC9E', 0.74);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, 2.9, 12), trunkMat);
  trunk.position.set(0, 1.45, 0);
  const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.65, 16, 14), leaf1);
  c1.scale.set(1.1, 0.92, 1.05);
  c1.position.set(0, 3.45, 0);
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(1.2, 14, 12), leaf2);
  c2.position.set(-1.05, 3.05, 0.55);
  const c3 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 12), leaf2);
  c3.position.set(1.0, 3.15, -0.45);
  const c4 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 12), leafTop);
  c4.position.set(0.2, 4.35, 0.35);
  g.add(trunk, c1, c2, c3, c4);
  return g;
}

function buildFlowerCluster() {
  const g = new THREE.Group();
  g.name = 'PROP_FLOWER_CLUSTER';
  const stemMat = stdMat('#75AE76', 0.78);
  const centerMat = stdMat('#FFB732', 0.5);
  const petalColors = ['#FFD65A', '#F6A6BC', '#FFF3B0'];

  const spots = [
    [0, 0, 0, 0.55, 0],
    [-0.42, 0, 0.28, 0.42, 1],
    [0.38, 0, 0.3, 0.48, 2],
    [0.12, 0, -0.36, 0.38, 1],
  ];
  for (const [x, , z, h, ci] of spots) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, h, 6), stemMat);
    stem.position.set(x, h / 2, z);
    const head = new THREE.Group();
    head.position.set(x, h, z);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), centerMat);
    head.add(core);
    const pMat = stdMat(petalColors[ci], 0.58);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      const pet = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), pMat);
      pet.scale.set(1.2, 0.42, 0.9);
      pet.position.set(Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13);
      head.add(pet);
    }
    g.add(stem, head);
  }
  return g;
}

function buildWoodenFence() {
  const g = new THREE.Group();
  g.name = 'PROP_WOODEN_FENCE';
  const woodMat = stdMat('#B88966', 0.86);
  const capMat = stdMat('#8B5E43', 0.82);
  for (const x of [-1.2, 0, 1.2]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.15, 0.22), woodMat);
    post.position.set(x, 0.575, 0);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 4), capMat);
    cap.rotation.y = Math.PI / 4;
    cap.position.set(x, 1.22, 0);
    g.add(post, cap);
  }
  for (const y of [0.38, 0.82]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.14, 0.1), woodMat);
    rail.position.set(0, y, 0);
    g.add(rail);
  }
  return g;
}

// ---------- Bespoke Zone Furniture & Environmental Props ----------

function buildParkBench() {
  const g = new THREE.Group();
  g.name = 'PROP_PARK_BENCH';
  const woodMat = stdMat('#B87D56', 0.78);
  const ironMat = stdMat('#504258', 0.52, 0.25);

  // Two sculpted stone/iron end legs
  for (const sx of [-0.95, 0.95]) {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.12), ironMat);
    legF.position.set(sx, 0.24, 0.26);
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.96, 0.12), ironMat);
    legB.position.set(sx, 0.48, -0.28);
    legB.rotation.x = -0.14;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.64), woodMat);
    arm.position.set(sx, 0.64, -0.02);
    g.add(legF, legB, arm);
  }
  // Seat planks
  for (const sz of [-0.14, 0.04, 0.22]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.15), woodMat);
    slat.position.set(0, 0.46, sz);
    g.add(slat);
  }
  // Backrest slats
  for (const sy of [0.68, 0.86]) {
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.07), woodMat);
    back.position.set(0, sy, -0.32 - (sy - 0.68) * 0.14);
    back.rotation.x = -0.14;
    g.add(back);
  }
  return g;
}

function buildPicnicSpot() {
  const g = new THREE.Group();
  g.name = 'PROP_PICNIC_SPOT';
  // Layered warm cream & berry picnic mat
  const matBase = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.03, 2.2), stdMat('#FFF5EB', 0.9));
  matBase.position.set(0, 0.015, 0);
  const matCenter = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.035, 1.6), stdMat('#F2B5C4', 0.88));
  matCenter.position.set(0, 0.02, 0);
  g.add(matBase, matCenter);

  // Woven picnic basket
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.48), stdMat('#C6925D', 0.85));
  basket.position.set(-0.55, 0.24, -0.35);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.08, 0.52), stdMat('#A87544', 0.82));
  lid.position.set(-0.55, 0.48, -0.35);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 6, 14, Math.PI), stdMat('#8E5D34', 0.8));
  handle.position.set(-0.55, 0.5, -0.35);
  g.add(basket, lid, handle);

  // Teapot & two cups on ceramic tray
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.05, 14), stdMat('#FFFDF9', 0.5));
  tray.position.set(0.35, 0.06, 0.2);
  const pot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), stdMat('#E891A8', 0.42));
  pot.position.set(0.32, 0.2, 0.16);
  const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.1, 10), stdMat('#F4E5B2', 0.45));
  cup1.position.set(0.55, 0.13, 0.3);
  const cup2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.1, 10), stdMat('#DDE9DB', 0.45));
  cup2.position.set(0.18, 0.13, 0.36);
  g.add(tray, pot, cup1, cup2);
  return g;
}

function buildWoodenSignpost() {
  const g = new THREE.Group();
  g.name = 'PROP_WOODEN_SIGNPOST';
  const postMat = stdMat('#7D533B', 0.86);
  const boardMat = stdMat('#C99A6B', 0.8);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 2.2, 10), postMat);
  post.position.set(0, 1.1, 0);
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.28, 0.08), boardMat);
  b1.position.set(0.2, 1.82, 0.06);
  b1.rotation.z = 0.05;
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.26, 0.08), boardMat);
  b2.position.set(-0.22, 1.44, -0.06);
  b2.rotation.y = 0.35;
  b2.rotation.z = -0.05;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.16, 8), postMat);
  cap.position.set(0, 2.26, 0);
  g.add(post, b1, b2, cap);
  return g;
}

function buildFlowerArch() {
  const g = new THREE.Group();
  g.name = 'PROP_FLOWER_ARCH';
  const woodMat = stdMat('#9E6B4B', 0.84);
  const leafMat = stdMat('#73AD6D', 0.78);
  const roseColors = ['#F29BB2', '#FFE084', '#FFF2DA'];

  for (const sx of [-1.45, 1.45]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.6, 10), woodMat);
    col.position.set(sx, 1.3, 0);
    g.add(col);
  }
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.15, 10, 24, Math.PI), woodMat);
  arch.position.set(0, 2.55, 0);
  g.add(arch);

  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    const fx = Math.cos(a) * 1.48;
    const fy = 2.58 + Math.sin(a) * 1.48;
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), leafMat);
    bush.position.set(fx, fy, 0.05);
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), stdMat(roseColors[i % 3], 0.55));
    bloom.position.set(fx, fy + 0.08, 0.19);
    g.add(bush, bloom);
  }
  return g;
}

function buildShrubBush() {
  const g = new THREE.Group();
  g.name = 'PROP_SHRUB_BUSH';
  const leaf1 = stdMat('#74AE6E', 0.8);
  const leaf2 = stdMat('#93C688', 0.78);
  const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), leaf1);
  p1.scale.set(1.25, 0.9, 1.1);
  p1.position.set(0, 0.48, 0);
  const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 10), leaf2);
  p2.position.set(-0.48, 0.38, 0.25);
  const p3 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 10), leaf2);
  p3.position.set(0.45, 0.36, -0.2);
  g.add(p1, p2, p3);
  const dots = [
    [-0.2, 0.82, 0.38, '#F6A6BC'],
    [0.28, 0.72, 0.32, '#FFE084'],
    [0.05, 0.88, -0.18, '#F6A6BC'],
    [-0.45, 0.56, 0.45, '#FFF5D6'],
  ];
  for (const [bx, by, bz, col] of dots) {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), stdMat(col, 0.55));
    fl.position.set(bx, by, bz);
    g.add(fl);
  }
  return g;
}

function buildMossyBoulder() {
  const g = new THREE.Group();
  g.name = 'PROP_MOSSY_BOULDER';
  const stoneMat = stdMat('#B8AEA4', 0.88);
  const mossMat = stdMat('#7FB076', 0.82);
  const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), stoneMat);
  b1.scale.set(1.25, 0.78, 1.05);
  b1.position.set(0, 0.36, 0);
  const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), stoneMat);
  b2.position.set(0.54, 0.24, 0.24);
  const moss = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), mossMat);
  moss.scale.set(1.2, 0.5, 1.0);
  moss.position.set(0, 0.52, 0);
  g.add(b1, b2, moss);
  return g;
}

function buildLilyPad() {
  const g = new THREE.Group();
  g.name = 'PROP_LILY_PAD';
  const padMat = stdMat('#6FA870', 0.68);
  const flowerMat = stdMat('#F7B5C8', 0.5);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 16, 1, false, 0, Math.PI * 1.82), padMat);
  pad.position.set(0, 0.02, 0);
  const pad2 = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.035, 14, 1, false, 1.2, Math.PI * 1.82), padMat);
  pad2.position.set(0.65, 0.02, 0.35);
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), stdMat('#FFD966', 0.5));
  center.position.set(0, 0.11, 0);
  g.add(pad, pad2, center);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pet = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), flowerMat);
    pet.rotation.z = -0.75;
    pet.rotation.y = a;
    pet.position.set(Math.cos(a) * 0.12, 0.12, -Math.sin(a) * 0.12);
    g.add(pet);
  }
  return g;
}

function buildMushroomLamp() {
  const g = new THREE.Group();
  g.name = 'PROP_MUSHROOM_LAMP';
  const stemMat = stdMat('#FFF1DB', 0.72);
  const capMat = stdMat('#E8859A', 0.52);
  const spotMat = stdMat('#FFE599', 0.25, 0, { emissive: '#FFC947', emissiveIntensity: 0.75 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.72, 10), stemMat);
  stem.position.set(0, 0.36, 0);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), capMat);
  cap.position.set(0, 0.68, 0);
  const underGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.2, 0.12, 12), spotMat);
  underGlow.position.set(0, 0.66, 0);
  g.add(stem, cap, underGlow);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), spotMat);
    sp.position.set(Math.cos(a) * 0.34, 0.92, Math.sin(a) * 0.34);
    g.add(sp);
  }
  return g;
}

function buildStoneFountain() {
  const g = new THREE.Group();
  g.name = 'PROP_STONE_FOUNTAIN';
  const stoneMat = stdMat('#F7EDE2', 0.74);
  const trimMat = stdMat('#D9CBBF', 0.78);
  const waterMat = stdMat('#AEE0F6', 0.15, 0.1, { emissive: '#8CCCEB', emissiveIntensity: 0.35 });

  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 0.55, 18), stoneMat);
  basinOuter.position.set(0, 0.275, 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.14, 10, 24), trimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 0.55, 0);
  const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.1, 18), waterMat);
  waterPool.position.set(0, 0.46, 0);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 1.45, 12), stoneMat);
  pillar.position.set(0, 1.0, 0);
  const upperBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.32, 0.34, 14), trimMat);
  upperBowl.position.set(0, 1.62, 0);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), stdMat('#F4D99B', 0.4));
  finial.position.set(0, 2.02, 0);
  g.add(basinOuter, rim, waterPool, pillar, upperBowl, finial);
  return g;
}

function buildCelebrationTable() {
  const g = new THREE.Group();
  g.name = 'PROP_CELEBRATION_TABLE';
  const woodMat = stdMat('#8B5E43', 0.82);
  const clothMat = stdMat('#FFF5EB', 0.85);
  const cakeMat = stdMat('#FCE3E9', 0.65);
  const icingMat = stdMat('#E891A8', 0.55);
  const flameMat = stdMat('#FFD966', 0.15, 0, { emissive: '#FFB32C', emissiveIntensity: 1.2 });

  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 0.72, 10), woodMat);
  leg.position.set(0, 0.36, 0);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 18), woodMat);
  top.position.set(0, 0.76, 0);
  const cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.05, 0.28, 18), clothMat);
  cloth.position.set(0, 0.72, 0);

  // Two-tier birthday cake + glowing candle
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.26, 14), cakeMat);
  tier1.position.set(0, 0.99, 0);
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.2, 14), icingMat);
  tier2.position.set(0, 1.21, 0);
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8), stdMat('#FFFDF9', 0.5));
  candle.position.set(0, 1.4, 0);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), flameMat);
  flame.scale.set(0.8, 1.5, 0.8);
  flame.position.set(0, 1.54, 0);

  // Two low round stools
  for (const sx of [-1.25, 1.25]) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.42, 12), stdMat('#C6925D', 0.82));
    s.position.set(sx, 0.21, 0);
    g.add(s);
  }
  g.add(leg, top, cloth, tier1, tier2, candle, flame);
  return g;
}

const CITIZEN_SPECS = [
  { id: 'nailong-player', label: 'Nailong Pemain', eyeStyle: 'normal', mouthStyle: 'smile', armPose: 'relaxed', accessory: 'scarf' },
  { id: 'nailong-ceria', label: 'Nailong Ceria', eyeStyle: 'normal', mouthStyle: 'wide', armPose: 'cheer', accessory: 'none', extraBlush: true },
  { id: 'nailong-ayam', label: 'Nailong Kostum Ayam', eyeStyle: 'normal', mouthStyle: 'smile', armPose: 'shy', accessory: 'chick-hoodie', extraBlush: true },
  { id: 'nailong-pahlawan', label: 'Nailong Pahlawan', eyeStyle: 'normal', mouthStyle: 'wide', armPose: 'relaxed', accessory: 'cape' },
  { id: 'nailong-explorer', label: 'Nailong Petualang', eyeStyle: 'normal', mouthStyle: 'smile', armPose: 'relaxed', accessory: 'explorer' },
  { id: 'nailong-melet', label: 'Nailong Jahil Melet', eyeStyle: 'normal', mouthStyle: 'melet', armPose: 'cheer', accessory: 'none' },
  { id: 'nailong-malu', label: 'Nailong Malu-Malu', eyeStyle: 'shy', mouthStyle: 'smile', armPose: 'shy', accessory: 'none', extraBlush: true },
  { id: 'nailong-topi-keren', label: 'Nailong Topi Santai', eyeStyle: 'normal', mouthStyle: 'wide', armPose: 'hold-right', accessory: 'cap-drink' },
  { id: 'nailong-kacamata', label: 'Nailong Kacamata Keren', eyeStyle: 'normal', mouthStyle: 'smile', armPose: 'relaxed', accessory: 'sunglasses' },
  { id: 'nailong-duyung', label: 'Nailong Duyung Pembaca', eyeStyle: 'normal', mouthStyle: 'smile', armPose: 'shy', accessory: 'mermaid' },
  { id: 'nailong-ngantuk', label: 'Nailong Ngantuk', eyeStyle: 'sleepy', mouthStyle: 'yawn', armPose: 'relaxed', accessory: 'nightcap' },
  { id: 'nailong-bunga', label: 'Nailong Mahkota Bunga', eyeStyle: 'shy', mouthStyle: 'smile', armPose: 'cheer', accessory: 'flower-crown', extraBlush: true },
  { id: 'nailong-lentera', label: 'Nailong Penjaga Lentera', eyeStyle: 'normal', mouthStyle: 'smile', armPose: 'hold-right', accessory: 'mini-lantern' },
  { id: 'nailong-koki', label: 'Nailong Koki Kue', eyeStyle: 'normal', mouthStyle: 'wide', armPose: 'hold-right', accessory: 'chef-cupcake', extraBlush: true },
  { id: 'nailong-pelukis', label: 'Nailong Pelukis', eyeStyle: 'normal', mouthStyle: 'smile', armPose: 'hold-right', accessory: 'painter-beret' },
  { id: 'nailong-pemancing', label: 'Nailong Pemancing Awan', eyeStyle: 'shy', mouthStyle: 'smile', armPose: 'hold-right', accessory: 'straw-fisher' },
  { id: 'nailong-musik', label: 'Nailong Pemetik Ukulele', eyeStyle: 'shy', mouthStyle: 'wide', armPose: 'relaxed', accessory: 'ukulele', extraBlush: true },
  { id: 'nailong-ksatria', label: 'Nailong Ksatria Pelindung', eyeStyle: 'normal', mouthStyle: 'smile', armPose: 'hold-right', accessory: 'knight-shield' },
  { id: 'nailong-pesta', label: 'Nailong Pembawa Balon', eyeStyle: 'normal', mouthStyle: 'wide', armPose: 'cheer', accessory: 'party-balloon', extraBlush: true },
];

const PROP_BUILDERS = [
  ['fantasy-castle', buildFantasyCastle],
  ['floating-island', buildFloatingIsland],
  ['gazebo-pink', buildGazeboPink],
  ['wooden-lantern', buildWoodenLantern],
  ['stone-bridge', buildStoneBridge],
  ['fantasy-tree', buildFantasyTree],
  ['flower-cluster', buildFlowerCluster],
  ['wooden-fence', buildWoodenFence],
  ['park-bench', buildParkBench],
  ['picnic-spot', buildPicnicSpot],
  ['wooden-signpost', buildWoodenSignpost],
  ['flower-arch', buildFlowerArch],
  ['shrub-bush', buildShrubBush],
  ['mossy-boulder', buildMossyBoulder],
  ['lily-pad', buildLilyPad],
  ['mushroom-lamp', buildMushroomLamp],
  ['stone-fountain', buildStoneFountain],
  ['celebration-table', buildCelebrationTable],
];

async function main() {
  const inventory = {
    generatedAt: new Date().toISOString(),
    generator: 'scripts/generate-glb-assets.mjs (Three.js GLTFExporter)',
    note: 'Procedural glTF 2.0 binary (.glb) assets generated for personal non-commercial project. Can be swapped 1:1 with Blender/Tripo/Meshy GLBs at the same path.',
    citizens: [],
    props: [],
  };

  for (const spec of CITIZEN_SPECS) {
    const model = buildNailongModel(spec);
    const outPath = resolve(CITIZENS_DIR, `${spec.id}.glb`);
    const bytes = await exportGLB(model, outPath);
    inventory.citizens.push({
      id: spec.id,
      label: spec.label,
      path: `/assets/3d/citizens/${spec.id}.glb`,
      bytes,
    });
    console.log(`  citizen: ${spec.id}.glb (${(bytes / 1024).toFixed(1)} KB)`);
  }

  for (const [id, builder] of PROP_BUILDERS) {
    const model = builder();
    const outPath = resolve(PROPS_DIR, `${id}.glb`);
    const bytes = await exportGLB(model, outPath);
    inventory.props.push({
      id,
      path: `/assets/3d/props/${id}.glb`,
      bytes,
    });
    console.log(`  prop:    ${id}.glb (${(bytes / 1024).toFixed(1)} KB)`);
  }

  writeFileSync(resolve(OUT_ROOT, 'glb-inventory.json'), JSON.stringify(inventory, null, 2));
  const totalKb =
    ([...inventory.citizens, ...inventory.props].reduce((acc, x) => acc + x.bytes, 0) / 1024).toFixed(1);
  console.log(`\nGenerated ${inventory.citizens.length} Nailong GLBs + ${inventory.props.length} Prop GLBs (${totalKb} KB total).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
