import * as THREE from 'three';

/**
 * Generates a smooth, sculpted, volumetric 3D heart surface by lofting
 * the classic parametric heart silhouette across elliptical pillowed Z slices.
 * Produces rich curved glass/ruby specular highlights — never flat or cartoonish.
 */
export function createSculptedHeartGeometry(
  radialSegments = 96,
  profileRings = 44,
  scale = 0.095,
  depthRatio = 0.56
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= profileRings; r++) {
    const v = r / profileRings;
    const phi = v * Math.PI;
    const silhouetteScale = Math.sin(phi);
    const zBase = Math.cos(phi) * depthRatio;

    for (let s = 0; s <= radialSegments; s++) {
      const u = s / radialSegments;
      const t = u * Math.PI * 2;

      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t);

      const x = hx * scale * Math.pow(silhouetteScale, 0.86);
      const y = (hy + 1.8) * scale * Math.pow(silhouetteScale, 0.86);

      const lobeFullness =
        1 + 0.14 * Math.sin(Math.min(Math.PI, Math.max(0, ((hy + 14) / 30) * Math.PI)));
      const cleftPinch =
        1 - 0.16 * Math.exp(-Math.pow(hx / 3.8, 2)) * Math.max(0, hy / 14);
      const z = zBase * 12.2 * scale * lobeFullness * cleftPinch;

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = radialSegments + 1;
  for (let r = 0; r < profileRings; r++) {
    for (let s = 0; s < radialSegments; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a delicate heart ribbon outline for filigree orbital rings around the hero heart.
 */
export function createHeartOutlineCurve(scale = 0.115): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  const steps = 72;
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3) * scale;
    const y =
      (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 1.8) *
      scale;
    const z = Math.sin(t * 2) * scale * 2.2;
    pts.push(new THREE.Vector3(x, y, z));
  }
  return new THREE.CatmullRomCurve3(pts, true);
}
