import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
export function view(el, id) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  el.replaceChildren(renderer.domElement);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.05, 80);
  scene.background = new T.Color(0xeeeeee);
  const group = new T.Group();
  scene.add(group, new T.HemisphereLight(0xffffff, 0xc6d0e0, 1.8));
  const sun = new T.DirectionalLight(0xffffff, 2.4);
  sun.position.set(-3, 6, 4);
  scene.add(sun);
  const black = 0x16171b,
    glass = 0x264155,
    silver = 0xbac2cd,
    orange = 0xff5200,
    green = 0x69db08;
  function mesh(geo, color, x, y, z) {
    const obj = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color,
        roughness: 0.38,
        metalness: 0.18,
        side: T.DoubleSide,
      }),
    );
    obj.position.set(x, y, z);
    group.add(obj);
    return obj;
  }
  const box = (c, x, y, z, w, h, d) =>
    mesh(new T.BoxGeometry(w, h, d), c, x, y, z);
  function oval(c, x, y, z, w, h, d) {
    const obj = mesh(new T.SphereGeometry(1, 40, 24), c, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  function wheel(x, z, r, t) {
    mesh(new T.TorusGeometry(r - t, t, 16, 48), black, x, r, z);
    mesh(
      new T.CylinderGeometry(r - t * 1.6, r - t * 1.6, t, 40),
      0x43454b,
      x,
      r,
      z,
    ).rotation.x = Math.PI / 2;
    for (let j = 0; j < 6; j++)
      box(black, x, r, z, 1.52 * r, 0.035, t * 1.35).rotation.z =
        (j * Math.PI) / 6;
    oval(silver, x, r, z, 0.065, 0.065, t);
  }
  // Cross sections along the longitudinal axis, with elliptical profiles
  function hull(c, sections) {
    const verts = [],
      faces = [];
    sections.forEach(([x, y, h, w], i) => {
      for (let j = 0; j < 40; j++) {
        const a = (j * Math.PI) / 20;
        verts.push(x, y + h * Math.sin(a), w * Math.cos(a));
        const k = i * 40 + j,
          l = i * 40 + ((j + 1) % 40);
        if (i) faces.push(k - 40, k, l, l, l - 40, k - 40);
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    g.setIndex(faces);
    g.computeVertexNormals();
    mesh(g, c, 0, 0, 0);
  }
  if (id === 0) {
    hull(orange, [
      [-2.35, 0.42, 0, 0],
      [-2.24, 0.44, 0.25, 0.89],
      [-1.5, 0.56, 0.38, 1],
      [-0.45, 0.55, 0.4, 0.96],
      [0.65, 0.53, 0.4, 0.97],
      [1.49, 0.6, 0.45, 1.03],
      [2.18, 0.54, 0.31, 0.91],
      [2.22, 0.5, 0, 0],
    ]);
    oval(glass, 0.19, 0.76, 0, 1.44, 0.64, 0.82);
    oval(orange, 0.23, 1.32, 0, 0.77, 0.105, 0.62);
    box(black, 0, 0.21, 0, 4.55, 0.08, 1.91);
    box(black, 1.98, 1.34, 0, 0.4, 0.06, 2.12);
    box(0xc91613, 2.17, 0.65, 0, 0.05, 0.08, 1.65);
    for (const s of [-1, 1]) {
      for (const x of [-1.49, 1.46]) wheel(x, s * 0.94, 0.43, 0.11);
      oval(orange, -1.54, 0.75, s * 0.69, 0.65, 0.24, 0.26);
      oval(0xf6ffff, -1.99, 0.83, s * 0.69, 0.16, 0.11, 0.18);
      box(black, -2.24, 0.42, s * 0.57, 0.12, 0.19, 0.51);
      box(black, 1.9, 1.08, s * 0.55, 0.08, 0.51, 0.05);
      box(black, 1.97, 1.35, s * 1.05, 0.43, 0.2, 0.035);
      oval(black, -0.47, 0.99, s * 0.91, 0.15, 0.07, 0.11);
      box(black, -1.39, 0.916, s * 0.19, 0.39, 0.04, 0.17).rotation.z = 0.14;
    }
  } else if (id === 1) {
    for (const x of [-1.3, 1.3]) wheel(x, 0, 0.55, 0.125);
    oval(black, 0, 0.83, 0, 0.67, 0.64, 0.37);
    oval(green, -0.22, 1.38, 0, 0.65, 0.31, 0.41);
    box(black, 0.76, 1.38, 0, 1.42, 0.14, 0.45).rotation.z = 0.23;
    oval(green, 1.19, 1.56, 0, 0.49, 0.115, 0.28).rotation.z = 0.23;
    oval(glass, -0.99, 1.68, 0, 0.39, 0.16, 0.26).rotation.z = 0.53;
    box(black, -0.55, 1.65, 0, 0.08, 0.08, 1);
    for (const s of [-1, 1]) {
      box(silver, -1.08, 1.09, s * 0.19, 0.085, 1.24, 0.085).rotation.z = -0.4;
      oval(green, -0.66, 1.04, s * 0.32, 0.34, 0.84, 0.11).rotation.z = 0.64;
      box(black, 0.77, 0.6, s * 0.21, 1.22, 0.13, 0.07);
      oval(silver, 0.91, 0.54, s * 0.35, 0.52, 0.1, 0.1).rotation.z = 0.25;
    }
  } else {
    const jet = id === 2,
      c = jet ? 0x7d8999 : 0xffffff;
    hull(c, [
      [-3, 0, 0, 0],
      [-2.1, 0.08, 0.19, 0.2],
      [-1, 0.1, 0.26, 0.29],
      [1.75, 0.1, 0.25, jet ? 0.54 : 0.25],
      [2.84, 0.15, 0.07, 0.1],
      [2.86, 0.15, 0, 0],
    ]);
    oval(glass, -1.38, 0.32, 0, 0.53, 0.17, 0.2);
    for (const s of [-1, 1]) {
      const shape = new T.Shape();
      shape.moveTo(-1.48, 0);
      shape.lineTo(1.12, s * 2.04);
      shape.lineTo(jet ? 1.65 : 1.3, s * 1.98);
      shape.lineTo(1.94, 0);
      mesh(
        new T.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: false }),
        c,
        0,
        0.08,
        0,
      ).rotation.x = Math.PI / 2;
      const z = s * (jet ? 0.33 : 0.84);
      mesh(
        new T.CylinderGeometry(0.16, 0.16, jet ? 3 : 1.18, 24),
        jet ? c : black,
        jet ? 0.89 : 1,
        -0.07,
        z,
      ).rotation.z = Math.PI / 2;
      if (jet || s === 1) {
        const fin = new T.Shape();
        fin.moveTo(1.32, 0);
        fin.lineTo(2.21, 0.96);
        fin.lineTo(2.58, 0.96);
        fin.lineTo(2.48, 0);
        mesh(
          new T.ExtrudeGeometry(fin, { depth: 0.045, bevelEnabled: false }),
          jet ? c : 0x153573,
          0,
          0.15,
          jet ? z : 0,
        ).rotation.x = jet ? s * 0.47 : 0;
      }
    }
  }
  const bounds = new T.Box3().setFromObject(group);
  group.position.sub(bounds.getCenter(new T.Vector3()));
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  const draw = () => renderer.render(scene, camera);
  const reset = () => {
    const dist =
      (bounds.getSize(new T.Vector3()).length() * 1.62) /
      Math.min(camera.aspect, 1);
    controls.minDistance = 2;
    controls.maxDistance = dist * 2;
    camera.position.set(-0.56, 0.32, 0.79).normalize().multiplyScalar(dist);
    controls.update();
    draw();
  };
  controls.addEventListener("change", draw);
  document.querySelector("#reset").onclick = reset;
  const observer = new ResizeObserver(() => {
    camera.aspect = el.clientWidth / el.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(el.clientWidth, el.clientHeight);
    reset();
  });
  observer.observe(el);
  return () => {
    observer.disconnect();
    controls.dispose();
    group.children.forEach((o) => {
      o.geometry.dispose();
      o.material.dispose();
    });
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
