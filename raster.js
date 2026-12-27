// CPU fallback for WebGL-disabled browsers. Rasterize the same model, using
// per-vertex studio lighting, an opaque glass finish and a depth buffer.
import { Matrix4, Vector3, Color, Matrix3 } from "three";
export function raster(canvas) {
  const ctx = canvas.getContext("2d");
  let width,
    height,
    buffer,
    depth,
    disposed = false,
    pending,
    refine;
  const view = new Matrix4(),
    normal = new Matrix3(),
    n = new Vector3(),
    pt = new Vector3();
  const cache = new WeakMap();
  function triangle(a, b, c, p) {
    const ax = p[a],
      ay = p[a + 1],
      bx = p[b],
      by = p[b + 1],
      cx = p[c],
      cy = p[c + 1];
    const area = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (
      Math.abs(area) < 0.015 ||
      p[a + 2] < -1 ||
      p[b + 2] < -1 ||
      p[c + 2] < -1
    )
      return;
    const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
      right = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx)));
    const top = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
      bottom = Math.min(height - 1, Math.floor(Math.max(ay, by, cy)));
    if (left > right || bottom < top) return;
    const dx = (by - cy) / area,
      dy = (cx - bx) / area,
      ex = (cy - ay) / area,
      ey = (ax - cx) / area;
    for (let y = top; y <= bottom; y++) {
      let u = dx * (left - cx) + dy * (y - cy),
        v = ex * (left - cx) + ey * (y - cy);
      for (let x = left; x <= right; x++, u += dx, v += ex) {
        const w = 1 - u - v;
        if (u < -0.00001 || v < -0.00001 || w < -0.00001) continue;
        const z = u * p[a + 2] + v * p[b + 2] + w * p[c + 2],
          idx = y * width + x;
        if (z > depth[idx]) continue;
        depth[idx] = z;
        const o = idx * 4;
        for (let k = 0; k < 3; k++)
          buffer.data[o + k] =
            u * p[a + k + 3] + v * p[b + k + 3] + w * p[c + k + 3];
        buffer.data[o + 3] = 255;
      }
    }
  }
  function geometry(mesh, camera) {
    const g = mesh.geometry,
      mat = mesh.material;
    const pos = g.attributes.position,
      norm = g.attributes.normal;
    if (!pos || !norm) return;
    const m = mat.name || "";
    if (/Interior|Leather|Carpet|Steering|Seat|Behind_Vents/.test(m)) return;
    let p = cache.get(g);
    if (!p) {
      p = new Float32Array(pos.count * 6);
      cache.set(g, p);
    }
    view
      .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      .multiply(mesh.matrixWorld);
    normal.getNormalMatrix(mesh.matrixWorld);
    const glass = /Glass|Mirror/.test(m),
      paint = /Chassis_Paint/.test(m);
    const color = new Color().copy(mat.color || new Color(0x787878));
    if (/Tire|Rubber|Carbon|Weissach|Radiator|Plastic|LowerAero/.test(m))
      color.set(0x21242a);
    if (glass) color.set(0x16212c);
    if (/Disc|Exhaust/.test(m)) color.set(0x828488);
    if (/Taillight/.test(m)) color.set(0xd51d0c);
    if (/Headlight|Glass_Lights/.test(m)) color.set(0xc1d5ea);
    color.convertLinearToSRGB().multiplyScalar(255);
    const shine = paint || glass ? 1 : /Rim|Metal/.test(m) ? 0.48 : 0.09;
    for (let j = 0; j < pos.count; j++) {
      const o = j * 6;
      pt.fromBufferAttribute(pos, j).applyMatrix4(view);
      p[o] = (pt.x + 1) * width * 0.5;
      p[o + 1] = (1 - pt.y) * height * 0.5;
      p[o + 2] = pt.z;
      n.fromBufferAttribute(norm, j).applyMatrix3(normal).normalize();
      const light =
        0.45 +
        0.54 * Math.max(0, n.y * 0.84 + n.z * 0.44 + n.x * 0.27) +
        0.33 * Math.max(0, n.y * 0.45 - n.x * 0.76 - n.z * 0.48);
      const facing =
        Math.abs(
          n.x * camera.position.x +
            n.y * camera.position.y +
            n.z * camera.position.z,
        ) / camera.position.length();
      const reflection =
        2 * facing * n.y - camera.position.y / camera.position.length();
      const spec =
        shine *
        (92 * Math.pow(1 - Math.min(facing, 1), 3) +
          115 * Math.max(0, 1 - 5 * Math.abs(reflection - 0.69)) +
          48 * Math.max(0, 1 - 7 * Math.abs(reflection - 0.17)));
      p[o + 3] = color.r * light + spec;
      p[o + 4] = color.g * light + spec;
      p[o + 5] = color.b * light + spec * 1.08;
    }
    if (g.index) {
      const t = g.index.array;
      for (let j = 0; j < t.length; j += 3)
        triangle(6 * t[j], 6 * t[j + 1], 6 * t[j + 2], p);
    } else for (let j = 0; j < p.length; j += 18) triangle(j, j + 6, j + 12, p);
  }
  function draw(scene, camera, fine) {
    if (disposed) return;
    const scale = Math.min(
      fine ? 1.65 : 0.65,
      (fine ? 1500 : 670) / canvas.clientWidth,
    );
    const w = Math.max(1, Math.round(canvas.clientWidth * scale)),
      h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (w !== width || h !== height) {
      canvas.width = width = w;
      canvas.height = height = h;
      buffer = ctx.createImageData(w, h);
      depth = new Float32Array(w * h);
    }
    buffer.data.fill(0);
    depth.fill(Infinity);
    camera.updateMatrixWorld();
    scene.updateMatrixWorld();
    scene.traverseVisible((m) => {
      if (m.isMesh && m.material.name !== "shadow") geometry(m, camera);
    });
    ctx.clearRect(0, 0, width, height);
    ctx.putImageData(buffer, 0, 0);
  }
  return {
    domElement: canvas,
    setPixelRatio() {},
    setSize() {},
    render(scene, camera) {
      cancelAnimationFrame(pending);
      clearTimeout(refine);
      pending = requestAnimationFrame(() => draw(scene, camera, false));
      refine = setTimeout(() => draw(scene, camera, true), 180);
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(pending);
      clearTimeout(refine);
    },
    forceContextLoss() {},
  };
}
