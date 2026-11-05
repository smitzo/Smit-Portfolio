import * as THREE from "three";

// Original procedural artwork. Shared geometry/materials keep the scene small.
export function createWorkbench(host) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  if (!context) return () => {};

  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  canvas.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4.5, 4.5, 3.3, -3.3, 0.1, 60);
  camera.position.set(8, 6.5, 9);
  camera.lookAt(0, 1.35, 0);
  const world = new THREE.Group();
  scene.add(world);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9fae9d, 2.5));
  const sun = new THREE.DirectionalLight(0xfff7e8, 4);
  sun.position.set(-3, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  sun.shadow.normalBias = 0.035;
  scene.add(sun);

  const cube = new THREE.BoxGeometry(1, 1, 1);
  const stud = new THREE.CylinderGeometry(0.085, 0.085, 0.045, 12);
  const materials = new Map();
  const pieces = [];
  function material(color, roughness = 0.65) {
    const key = `${color}:${roughness}`;
    if (!materials.has(key))
      materials.set(
        key,
        new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 }),
      );
    return materials.get(key);
  }
  function block(x, y, z, sx, sy, sz, color, studs = false) {
    const mesh = new THREE.Mesh(cube, material(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    world.add(mesh);
    const group = new THREE.Group();
    if (studs) {
      const count = Math.max(1, Math.round(sx / 0.34));
      for (let i = 0; i < count; i++) {
        const knob = new THREE.Mesh(stud, material(color, 0.5));
        knob.position.set((i - (count - 1) / 2) * 0.3, sy / 2 + 0.022, 0);
        group.add(knob);
      }
      group.position.copy(mesh.position);
      world.add(group);
    }
    pieces.push({ mesh, group, y, delay: pieces.length * 0.009 });
    return mesh;
  }
  const ivory = 0xdad9bf,
    dark = 0x34483c,
    deep = 0x172a20,
    green = 0x39c97d,
    metal = 0x7b8e82;
  // Studded base plate.
  block(0, 0.04, 0, 5.9, 0.16, 4.2, 0xdbe3d9);
  const studPositions = [];
  for (let x = -2.6; x < 2.7; x += 0.43)
    for (let z = -1.75; z < 1.8; z += 0.43) studPositions.push([x, z]);
  const baseStuds = new THREE.InstancedMesh(
    stud,
    material(0xdbe3d9),
    studPositions.length,
  );
  const studMatrix = new THREE.Matrix4();
  studPositions.forEach(([x, z], index) => {
    studMatrix.makeTranslation(x, 0.15, z);
    baseStuds.setMatrixAt(index, studMatrix);
  });
  baseStuds.receiveShadow = true;
  world.add(baseStuds);
  // Workbench legs and individual desktop bricks.
  for (const x of [-2.15, 2.15])
    for (const z of [-0.9, 0.5]) {
      for (let y = 0.3; y < 1.7; y += 0.3)
        block(x, y, z, 0.28, 0.285, 0.28, dark);
    }
  for (let x = -2.4; x < 2.5; x += 0.4)
    block(x, 1.85, -0.25, 0.39, 0.23, 2.25, ivory, true);
  // Monitor, stand, keyboard, and colored code lines.
  block(-0.55, 2.02, -0.7, 0.85, 0.1, 0.5, metal);
  block(-0.55, 2.3, -0.83, 0.15, 0.65, 0.15, dark);
  block(-0.55, 2.95, -0.85, 2.05, 1.27, 0.16, deep);
  block(-0.55, 2.96, -0.75, 1.83, 1.04, 0.025, 0x263e31);
  const codeLines = [];
  for (let i = 0; i < 5; i++) {
    block(
      -1.2,
      3.3 - i * 0.17,
      -0.72,
      0.09,
      0.045,
      0.018,
      [0x5bd28a, 0xe7c96b, 0x7aacc0, 0xe2aa87, 0x5bd28a][i],
    );
    codeLines.push(block(
      -0.56 + (i % 2) * 0.1,
      3.3 - i * 0.17,
      -0.72,
      [0.92, 1.1, 0.7, 0.98, 0.56][i],
      0.045,
      0.018,
      [green, 0xd9c281, 0x83b6c0, 0xd9c281, green][i],
    ));
  }
  const codeWidths = codeLines.map((line) => line.scale.x);
  const cursor = block(0.13, 2.61, -0.71, 0.035, 0.11, 0.02, green);
  block(-0.45, 2.025, 0.35, 1.55, 0.07, 0.58, 0x677d6e);
  for (let x = -0.99; x <= 0.1; x += 0.19)
    for (let z = 0.16; z < 0.56; z += 0.15)
      block(x, 2.079, z, 0.15, 0.035, 0.105, 0xd7dfce);
  // Three-stack server and storage cluster.
  const serverLights = [];
  for (let i = 0; i < 3; i++) {
    block(
      1.7,
      2.15 + i * 0.32,
      -0.72,
      0.95,
      0.3,
      0.75,
      i === 1 ? metal : dark,
      true,
    );
    const light = block(1.4, 2.15 + i * 0.32, -0.323, 0.07, 0.055, 0.025, green);
    light.material = new THREE.MeshStandardMaterial({ color: green, emissive: green, emissiveIntensity: 0.3 });
    serverLights.push(light);
    block(1.75, 2.15 + i * 0.32, -0.323, 0.39, 0.035, 0.025, 0xb4c8b0);
  }
  // Programmer: block-built chair, body, arms, head and dark hair.
  block(-0.45, 0.8, 1.28, 0.78, 0.16, 0.62, deep);
  block(-0.45, 0.47, 1.28, 0.16, 0.65, 0.16, metal);
  block(-0.45, 1.33, 1.57, 0.82, 1.02, 0.14, deep);
  block(-0.45, 1.43, 1.12, 0.65, 0.72, 0.4, 0x5a7761);
  for (const x of [-0.65, -0.25]) {
    block(x, 0.97, 0.95, 0.23, 0.57, 0.25, 0x3d4843);
    block(x, 0.62, 0.74, 0.25, 0.2, 0.45, 0x283c31);
  }
  const typingHands = [];
  for (const x of [-0.91, 0.02]) {
    block(x, 1.6, 0.91, 0.22, 0.43, 0.25, 0x5a7761);
    typingHands.push(block(x, 1.77, 0.64, 0.22, 0.2, 0.48, 0xd7b69b));
  }
  block(-0.45, 2.08, 1.11, 0.55, 0.58, 0.51, 0xd7b69b);
  block(-0.45, 2.4, 1.12, 0.61, 0.19, 0.56, deep);
  block(-0.45, 2.2, 1.39, 0.61, 0.3, 0.1, deep);
  // A pair of simple connected data blocks, built up on the left.
  block(-2.05, 2.12, -0.75, 0.3, 0.3, 0.3, green, true);
  block(-1.98, 2.13, 0.03, 0.42, 0.32, 0.42, 0xa7b6a0, true);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({ opacity: 0.11 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.07;
  ground.receiveShadow = true;
  scene.add(ground);

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motion.matches;
  let frame = 0;
  let visible = true;
  let disposed = false;
  let contextAvailable = true;
  let start = performance.now();
  const pointer = { x: 0, y: 0 };
  let currentX = 0,
    currentY = 0;
  let lastFrame = 0;
  let scrollOffset = 0;
  let scrollDirty = true;
  function resize() {
    const width = host.clientWidth,
      height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const aspect = width / Math.max(height, 1),
      range = 3.45;
    camera.left = -range * aspect;
    camera.right = range * aspect;
    camera.top = range;
    camera.bottom = -range;
    camera.updateProjectionMatrix();
  }
  function render(time) {
    frame = 0;
    if (disposed || !contextAvailable || !visible || document.hidden) return;
    if (!reduced && time - lastFrame < 1000 / 30) {
      frame = requestAnimationFrame(render);
      return;
    }
    lastFrame = time;
    const elapsed = (time - start) / 1000;
    if (scrollDirty) {
      const rect = host.getBoundingClientRect();
      scrollOffset = Math.min(
        1,
        Math.max(0, -rect.top / (innerHeight + rect.height)),
      );
      scrollDirty = false;
    }
    for (const piece of pieces) {
      const t = reduced
        ? 1
        : Math.min(1, Math.max(0, (elapsed - piece.delay) / 0.9));
      const eased = 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);
      const lift = (1 - eased) * (2.0 + (piece.delay % 0.3) * 5);
      piece.mesh.position.y = piece.y + lift;
      piece.group.position.y = piece.y + lift;
      piece.mesh.visible = t > 0;
      piece.group.visible = t > 0;
    }
    typingHands.forEach((hand, index) => {
      if (!reduced && elapsed > 2.4)
        hand.position.y += Math.sin(time * 0.013 + index * Math.PI) * 0.025;
    });
    if (elapsed > 2.4 || reduced) {
      cursor.visible = reduced || Math.sin(time * 0.006) > 0;
      codeLines.forEach((line, index) => {
        line.scale.x = codeWidths[index] * (reduced ? 1 : 0.85 + 0.15 * Math.sin(time * 0.0018 - index));
      });
      serverLights.forEach((light, index) => {
        light.material.emissiveIntensity = reduced ? 0.3 : 0.25 + 0.65 * Math.max(0, Math.sin(time * 0.003 - index * 1.6));
      });
    }
    currentX += (pointer.x - currentX) * 0.06;
    currentY += (pointer.y - currentY) * 0.06;
    world.rotation.y = reduced
      ? -0.08
      : -0.08 + currentX * 0.12 + scrollOffset * 0.18;
    world.rotation.x = reduced ? 0 : currentY * 0.04;
    world.position.y = reduced ? 0 : -scrollOffset * 0.18;
    renderer.render(scene, camera);
    host.dataset.scene = "ready";
    host.dataset.motion = reduced
      ? "reduced"
      : elapsed < 2.8
        ? "assembling"
        : "idle";
    if (!reduced) frame = requestAnimationFrame(render);
  }
  function schedule() {
    if (!frame && !disposed && visible) frame = requestAnimationFrame(render);
  }
  function pointerMove(event) {
    if (reduced || event.pointerType === "touch") return;
    const rect = host.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) / rect.width - 0.5;
    pointer.y = (event.clientY - rect.top) / rect.height - 0.5;
    schedule();
  }
  function pointerLeave() {
    pointer.x = 0;
    pointer.y = 0;
    schedule();
  }
  function replay() {
    if (reduced) return;
    start = performance.now();
    host.dataset.motion = "assembling";
    schedule();
  }
  function pointerEnter(event) {
    if (event.pointerType !== "touch") replay();
  }
  function pointerDown(event) {
    if (event.pointerType === "touch") replay();
  }
  function motionChange() {
    reduced = motion.matches;
    schedule();
  }
  function scroll() {
    scrollDirty = true;
    schedule();
  }
  function visibilityChange() {
    if (!document.hidden) schedule();
  }
  function contextLost(event) {
    event.preventDefault();
    contextAvailable = false;
    delete host.dataset.scene;
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function contextRestored() {
    contextAvailable = true;
    schedule();
  }
  const resizeObserver = new ResizeObserver(() => {
    resize();
    schedule();
  });
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  host.appendChild(canvas);
  resizeObserver.observe(host);
  intersectionObserver.observe(host);
  host.addEventListener("pointermove", pointerMove);
  host.addEventListener("pointerleave", pointerLeave);
  host.addEventListener("pointerenter", pointerEnter);
  host.addEventListener("pointerdown", pointerDown);
  host.addEventListener("focus", replay);
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", contextRestored);
  motion.addEventListener("change", motionChange);
  window.addEventListener("scroll", scroll, { passive: true });
  document.addEventListener("visibilitychange", visibilityChange);
  resize();
  schedule();
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    host.removeEventListener("pointermove", pointerMove);
    host.removeEventListener("pointerleave", pointerLeave);
    host.removeEventListener("pointerenter", pointerEnter);
    host.removeEventListener("pointerdown", pointerDown);
    host.removeEventListener("focus", replay);
    canvas.removeEventListener("webglcontextlost", contextLost);
    canvas.removeEventListener("webglcontextrestored", contextRestored);
    motion.removeEventListener("change", motionChange);
    window.removeEventListener("scroll", scroll);
    document.removeEventListener("visibilitychange", visibilityChange);
    baseStuds.dispose();
    cube.dispose();
    stud.dispose();
    ground.geometry.dispose();
    ground.material.dispose();
    for (const value of materials.values()) value.dispose();
    serverLights.forEach((light) => light.material.dispose());
    renderer.dispose();
    canvas.remove();
    delete host.dataset.scene;
    delete host.dataset.motion;
  };
}
