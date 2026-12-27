import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import wrapper from "three/addons/libs/draco/gltf/draco_wasm_wrapper.js?url";
import decoder from "three/addons/libs/draco/gltf/draco_decoder.wasm?url";

// Only GLB-embedded data is read, never a URL embedded in an artist's file.
async function read(buffer) {
  if (new DataView(buffer).getUint32(0, true) !== 0x46546c67)
    throw Error("Expected binary glTF.");
  const manager = new T.LoadingManager();
  manager.setURLModifier((url) => {
    if (!url.startsWith("blob:") && !url.startsWith("data:"))
      throw Error("External assets disabled.");
    return url;
  });
  const libs = new T.LoadingManager().setURLModifier((name) =>
    name.endsWith(".wasm") ? decoder : wrapper,
  );
  const draco = new DRACOLoader(libs).setWorkerLimit(2);
  try {
    return (
      await new GLTFLoader(manager).setDRACOLoader(draco).parseAsync(buffer, "")
    ).scene;
  } finally {
    draco.dispose();
  }
}

function release(scene) {
  const textures = new Set();
  scene.traverse((m) => {
    m.geometry?.dispose();
    for (const mat of [m.material].flat().filter(Boolean)) {
      for (const val of Object.values(mat))
        if (val?.isTexture) textures.add(val);
      mat.dispose();
    }
  });
  textures.forEach((t) => {
    t.image?.close?.();
    t.dispose();
  });
}

function floorShadow(halfWidth, halfLength) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  ctx.filter = "blur(13px)";
  ctx.fillStyle = "black";
  ctx.fillRect(28, 28, 200, 200);
  const floor = new T.Mesh(
    new T.PlaneGeometry(halfWidth * 2.6, halfLength * 2.6),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(c),
      opacity: 0.78,
      transparent: true,
      depthWrite: false,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  return floor;
}

export async function preview(container, file) {
  const car = !file;
  if (
    file &&
    (!file.name.toLowerCase().endsWith(".glb") || file.size > 20 * 1024 ** 2)
  )
    throw Error("Invalid file");
  const input = file || (await fetch("./models/gt3.glb"));
  const asset = await read(await input.arrayBuffer());
  if (!container.isConnected) {
    release(asset);
    return;
  }
  const bounds = new T.Box3().setFromObject(asset, true);
  const extent = bounds.getSize(new T.Vector3()),
    size = extent.length();
  if (!(size > 0 && Number.isFinite(size))) {
    release(asset);
    throw Error("No geometry");
  }
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.03, 150);
  const group = new T.Group();
  asset.position.sub(bounds.getCenter(new T.Vector3()));
  group.add(asset);
  group.scale.setScalar(4 / size);
  scene.add(group);
  const ext = extent.multiplyScalar(2 / size);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  const renderer = context
    ? new T.WebGLRenderer({ canvas, context, antialias: true, alpha: true })
    : (await import("./raster")).raster(canvas);
  if (!container.isConnected) {
    release(scene);
    renderer.dispose();
    return;
  }
  let env;
  if (context) {
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    const room = new RoomEnvironment(),
      pm = new T.PMREMGenerator(renderer);
    env = pm.fromScene(room);
    room.dispose();
    pm.dispose();
    scene.environment = env.texture;
  } else if (car) {
    container.classList.add("software");
  }
  const key = new T.DirectionalLight(0xffffff, 1.5);
  key.position.set(3, 6, 5);
  scene.add(key);
  const edge = new T.DirectionalLight(0xd8e9ff, 2.1);
  edge.position.set(-3, 3, -5);
  scene.add(edge);
  container.replaceChildren(renderer.domElement);
  container.classList.add("studio");
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = context ? 0.6 : 2.8;
  controls.maxDistance = 22;
  const draw = () => {
    if (car) {
      // Allow extra headroom as the car's long axis turns vertical in the frame.
      const elevation = Math.abs(camera.position.y) / camera.position.length();
      camera.fov = 36 + Math.max(0, elevation - 0.25) * 21;
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
  };
  controls.addEventListener("change", draw);
  if (car) {
    const mat = asset.getObjectByName("Chassis_Paint").material;
    Object.assign(mat, {
      roughness: 0.24,
      metalness: 0.46,
      clearcoat: 1,
      clearcoatRoughness: 0.16,
    });
    const shadow = floorShadow(ext.x, ext.z);
    shadow.material.name = "shadow";
    shadow.position.y = -ext.y + 0.008;
    scene.add(shadow);
    controls.maxPolarAngle = Math.PI * 0.495;
    asset.traverse((m) => {
      if (!m.material) return;
      const material = m.material;
      if (material.name.includes("Caliper")) material.color.set("#ffb710");
      if (material.name.includes("Rim_Primary")) {
        material.color.set("#41454c");
        material.roughness = 0.36;
      }
      if (material.name.includes("Glass_Cabin")) {
        material.opacity = 0.68;
        material.roughness = 0.13;
        material.color.set("#131d2a");
      }
      if (material.transmission) {
        material.transmission = 0;
        material.transparent = true;
        material.opacity = 0.19;
        material.depthWrite = false;
      }
      if (material.name.includes("Headlight_Emissive")) {
        material.emissive.set("#e2f6ff");
        material.emissiveIntensity = 2.8;
      }
    });
    const toolbar = container.nextElementSibling;
    toolbar.hidden = false;
    const paints = toolbar.querySelectorAll("[data-color]");
    function paint(btn) {
      mat.color.set(btn.dataset.color);
      paints.forEach((b) => b.setAttribute("aria-pressed", b === btn));
      draw();
    }
    paints.forEach((b) => (b.onclick = () => paint(b)));
    mat.color.set(paints[0].dataset.color);
    toolbar.querySelector(".reset").onclick = () => reset();
  }
  function reset() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
    const dist = car
      ? Math.max(4.48, 7.4 / camera.aspect)
      : 6.9 / Math.min(1, camera.aspect);
    camera.position
      .set(0.76, car ? 0.21 : 0.45, 0.71)
      .normalize()
      .multiplyScalar(dist);
    controls.target.set(0, 0, 0);
    controls.update();
    draw();
  }
  const observer = new ResizeObserver(reset);
  observer.observe(container);
  reset();
  return () => {
    observer.disconnect();
    controls.dispose();
    release(scene);
    env?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
