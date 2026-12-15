import * as THREE from "three";
import { createWorkbenchFlight } from "./workbench-flight";
import { COUNTDOWN, createWorkbenchActions } from "./workbench-actions";

// Original procedural artwork. Shared geometry/materials keep the scene small.
// Returns null when WebGL is unavailable, so the static drawing stays.
export function createWorkbench(host, { onStatus = () => {} } = {}) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  if (!context) return null;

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
  renderer.shadowMap.type = THREE.PCFShadowMap;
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
  const sky = new THREE.HemisphereLight(0xffffff, 0x9fae9d, 2.5);
  scene.add(sky);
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
  let buildStage = 0;
  let part = null; // Which clickable part the next blocks belong to.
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
    mesh.userData.part = part;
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
    pieces.push({ mesh, group, part, x, y, z, sx, sy, sz,
      delay: buildStage + y * 0.055 + (x + 2.6) * 0.06,
      turn: pieces.length % 2 ? 0.18 : -0.18 });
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
  buildStage = 0.12;
  for (const x of [-2.15, 2.15])
    for (const z of [-0.9, 0.5]) {
      for (let y = 0.3; y < 1.7; y += 0.3)
        block(x, y, z, 0.28, 0.285, 0.28, dark);
    }
  buildStage = 0.52;
  for (let x = -2.4; x < 2.5; x += 0.4)
    block(x, 1.85, -0.25, 0.39, 0.23, 2.25, ivory, true);
  // Monitor, stand, keyboard, and colored code lines.
  buildStage = 0.92;
  block(-0.55, 2.02, -0.7, 0.85, 0.1, 0.5, metal);
  block(-0.55, 2.3, -0.83, 0.15, 0.65, 0.15, dark);
  block(-0.55, 2.95, -0.85, 2.05, 1.27, 0.16, deep);
  const screen = block(-0.55, 2.96, -0.75, 1.83, 1.04, 0.025, 0x263e31);
  screen.material = screen.material.clone();
  screen.material.emissive.set(0x215d3a);
  screen.material.emissiveIntensity = 0.2;
  const codeLines = [];
  const lineMarkers = [];
  for (let i = 0; i < 5; i++) {
    lineMarkers.push(block(
      -1.2,
      3.3 - i * 0.17,
      -0.72,
      0.09,
      0.045,
      0.018,
      [0x5bd28a, 0xe7c96b, 0x7aacc0, 0xe2aa87, 0x5bd28a][i],
    ));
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
  const codeCenters = codeLines.map((line) => line.position.x);
  const cursor = block(0.13, 2.61, -0.71, 0.035, 0.11, 0.02, green);
  block(-0.45, 2.025, 0.35, 1.55, 0.07, 0.58, 0x677d6e);
  for (let x = -0.99; x <= 0.1; x += 0.19)
    for (let z = 0.16; z < 0.56; z += 0.15)
      block(x, 2.079, z, 0.15, 0.035, 0.105, 0xd7dfce);
  // Three-stack server and storage cluster.
  buildStage = 1.17;
  part = "crash";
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
  buildStage = 1.42;
  part = "wave";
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
  const headParts = [
    block(-0.45, 2.08, 1.11, 0.55, 0.58, 0.51, 0xd7b69b),
    block(-0.45, 2.4, 1.12, 0.61, 0.19, 0.56, deep),
    block(-0.45, 2.2, 1.39, 0.61, 0.3, 0.1, deep),
    // The face is seen when the chair turns round.
    block(-0.58, 2.13, 0.85, 0.07, 0.1, 0.02, deep),
    block(-0.32, 2.13, 0.85, 0.07, 0.1, 0.02, deep),
    block(-0.45, 1.93, 0.85, 0.2, 0.045, 0.02, 0x8a4b3c),
    block(-0.58, 1.965, 0.85, 0.06, 0.045, 0.02, 0x8a4b3c),
    block(-0.32, 1.965, 0.85, 0.06, 0.045, 0.02, 0x8a4b3c),
  ];
  part = null;
  // A pair of simple connected data blocks, built up on the left.
  block(-2.05, 2.12, -0.75, 0.3, 0.3, 0.3, green, true);
  block(-1.98, 2.13, 0.03, 0.42, 0.32, 0.42, 0xa7b6a0, true);
  block(-1.98, 2.33, 0.03, 0.54, 0.04, 0.54, 0x43756a);
  block(1.7, 2.98, -0.72, 0.56, 0.04, 0.56, 0x43756a);
  // Desk lamp, lit in the dark theme.
  block(-2.1, 2.0, 0.66, 0.3, 0.07, 0.26, deep);
  block(-2.1, 2.3, 0.66, 0.06, 0.56, 0.06, metal);
  block(-1.98, 2.6, 0.66, 0.36, 0.1, 0.26, deep);
  const bulb = block(-1.95, 2.54, 0.66, 0.22, 0.04, 0.18, 0xfff0c9);
  bulb.material = new THREE.MeshStandardMaterial({ color: 0xfff0c9, emissive: 0xffc46b, emissiveIntensity: 0 });
  bulb.castShadow = false;
  const flight = createWorkbenchFlight(world, cube, material);
  const bootTime = 2.8;

  // The swivel chair and the head turn about their own centres. The inner groups cancel the
  // pivot offset, so blocks inside them keep the world coordinates used above.
  function pivot(parent, x, z, meshes) {
    const outer = new THREE.Group();
    const inner = new THREE.Group();
    outer.position.set(x, 0, z);
    inner.position.set(-x, 0, -z);
    outer.add(inner);
    parent.add(outer);
    if (meshes.length) inner.add(...meshes);
    return { outer, inner };
  }
  const body = pieces.filter((piece) => piece.part === "wave").map((piece) => piece.mesh);
  const chair = pivot(world, -0.45, 1.22, body.filter((mesh) => !headParts.includes(mesh)));
  const head = pivot(chair.inner, -0.45, 1.11, headParts);
  const actions = createWorkbenchActions({
    world, cube, material, onStatus,
    server: { pieces: pieces.filter((piece) => piece.part === "crash"), lights: serverLights },
    person: { root: chair.outer, rootZ: 1.22, head: head.outer, hands: typingHands, handX: [-0.91, 0.02] },
  });

  // Dark theme: the room dims, and the monitor and lamp light the desk.
  const monitorLight = new THREE.PointLight(0x6dffb0, 0, 5, 1.6);
  monitorLight.position.set(-0.55, 2.65, 0.35);
  const lampLight = new THREE.PointLight(0xffb45e, 0, 4, 1.6);
  lampLight.position.set(-1.9, 2.42, 0.7);
  world.add(monitorLight, lampLight);
  let night = false;
  function applyTheme() {
    night = document.documentElement.dataset.theme === "dark";
    sky.intensity = night ? 1.25 : 2.5;
    sun.intensity = night ? 1.9 : 4;
    monitorLight.intensity = night ? 5 : 0;
    lampLight.intensity = night ? 7 : 0;
    bulb.material.emissiveIntensity = night ? 2.2 : 0;
    screen.material.emissiveIntensity = night ? 0.6 : 0.2;
  }
  applyTheme();

  // One line mesh describes the parts at their final positions while the solid bricks arrive.
  const unitEdges = new THREE.EdgesGeometry(cube);
  const corners = unitEdges.getAttribute("position");
  const outline = [];
  for (const part of pieces) {
    if (Math.max(part.sx, part.sy, part.sz) < 0.28) continue;
    for (let i = 0; i < corners.count; i++) {
      outline.push(part.x + corners.getX(i) * part.sx, part.y + corners.getY(i) * part.sy, part.z + corners.getZ(i) * part.sz);
    }
  }
  unitEdges.dispose();
  const blueprint = new THREE.LineSegments(
    new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(outline, 3)),
    new THREE.LineBasicMaterial({ color: 0x449f86, transparent: true, depthWrite: false }),
  );
  world.add(blueprint);
  // Small data packets travel between the workstation and server after assembly.
  const circuit = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 2.01, -0.25),
    new THREE.Vector3(0.4, 2.01, 0.48),
    new THREE.Vector3(1.4, 2.01, 0.45),
    new THREE.Vector3(1.7, 2.07, -0.28),
  ]);
  const circuitGeometry = new THREE.BufferGeometry().setFromPoints(circuit.getPoints(40));
  const circuitMaterial = new THREE.LineBasicMaterial({ color: green, transparent: true, opacity: 0.18 });
  const circuitLine = new THREE.Line(circuitGeometry, circuitMaterial);
  world.add(circuitLine);
  const packetGeometry = new THREE.BoxGeometry(0.065, 0.065, 0.065);
  const packetMaterial = new THREE.MeshBasicMaterial({ color: 0x8dffc3, transparent: true, opacity: 0.8 });
  const packets = [0, 1, 2].map(() => {
    const packet = new THREE.Mesh(packetGeometry, packetMaterial);
    world.add(packet);
    return packet;
  });
  const bootRing = new THREE.Mesh(
    new THREE.RingGeometry(3.05, 3.075, 72),
    new THREE.MeshBasicMaterial({ color: green, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
  );
  bootRing.rotation.x = -Math.PI / 2;
  bootRing.position.y = 0.13;
  world.add(bootRing);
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
  const start = performance.now();
  const pointer = { x: 0, y: 0 };
  let currentX = 0,
    currentY = 0;
  let lastFrame = 0;
  let assembled = false;
  let cameraRise = 0;
  let scrollOffset = 0;
  let scrollDirty = true;
  let clock = 0.4; // Drives typing and flights; pauses while the programmer is busy elsewhere.
  let flying = false;
  let greeted = false;
  let queued = null;
  function resize() {
    const width = host.clientWidth,
      height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const aspect = width / Math.max(height, 1),
      range = Math.max(3.45, 4.1 / aspect);
    camera.left = -range * aspect;
    camera.right = range * aspect;
    camera.top = range;
    camera.bottom = -range;
    camera.updateProjectionMatrix();
  }
  function render(time) {
    frame = 0;
    if (disposed || !contextAvailable || !visible || document.hidden) return;
    const fps = time - start < 8200 || actions.active || flying ? 60 : 30;
    if (!reduced && time - lastFrame < 1000 / fps) {
      frame = requestAnimationFrame(render);
      return;
    }
    const dt = Math.min(0.05, Math.max(0, (time - lastFrame) / 1000));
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
    const built = !reduced && elapsed >= bootTime;
    if (built && !greeted) {
      greeted = true;
      if (queued) run(queued);
      else actions.start("wave", true);
    }
    blueprint.visible = !reduced && elapsed < bootTime;
    blueprint.material.opacity = 0.5 * (1 - THREE.MathUtils.smoothstep(elapsed, 1.1, bootTime));
    if (!assembled || blueprint.visible) {
      for (const piece of pieces) {
        const t = !blueprint.visible || piece === pieces[0]
          ? 1
          : Math.min(1, Math.max(0, (elapsed - piece.delay) / 1.05));
        const eased = 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2);
        const remaining = 1 - eased;
        piece.mesh.position.set(
          piece.x + remaining * piece.x * 0.48,
          piece.y + remaining * (0.8 + piece.y * 0.32),
          piece.z + remaining * piece.z * 0.6,
        );
        piece.group.position.copy(piece.mesh.position);
        const turn = (1 - t) * piece.turn;
        piece.mesh.rotation.y = turn;
        piece.group.rotation.y = turn;
        const scale = reduced ? 1 : 0.94 + 0.06 * eased;
        piece.mesh.scale.set(piece.sx * scale, piece.sy * scale, piece.sz * scale);
        piece.group.scale.setScalar(scale);
        piece.mesh.visible = t > 0;
        piece.group.visible = t > 0;
      }
      assembled = !blueprint.visible;
    }
    const act = built ? actions.update(dt, time, flying, flight.position) : null;
    if (act && !act.hold) clock += dt;
    const activity = flight.update(reduced || built ? clock : -1, reduced, act?.busyScreen);
    flying = activity.flying;
    const glow = act?.screenGlow ?? null;
    screen.material.emissive.setHex(glow ?? 0x215d3a);
    monitorLight.color.setHex(glow ?? 0x6dffb0);
    if (built || reduced) {
      const typing = activity.cycle / 0.35;
      const row = Math.min(4, Math.floor(typing));
      codeLines.forEach((line, index) => {
        line.visible = lineMarkers[index].visible = !activity.showSprite && !act?.busyScreen;
        const width = Math.min(1, Math.max(0.025, typing - index));
        line.scale.x = codeWidths[index] * width;
        line.position.x = codeCenters[index] - codeWidths[index] * (1 - width) / 2;
      });
      cursor.visible = !activity.showSprite && !act?.busyScreen && Math.sin(time * 0.008) > 0;
      cursor.position.set(codeCenters[row] - codeWidths[row] / 2 + codeLines[row].scale.x + 0.05, 3.3 - row * 0.17, -0.71);
      typingHands.forEach((hand, i) => {
        const stroke = !reduced && typing < 5 && !act?.hold ? Math.sin(time * 0.018 + i * Math.PI) * 0.045 : 0;
        hand.userData.stroke = 1.77 + stroke; // Applied with the pose in workbench-actions.
      });
    }
    circuitLine.visible = reduced || elapsed >= bootTime;
    const signal = (activity.cycle - 1.4) / 0.78;
    packets.forEach((packet, index) => {
      const position = signal - index * 0.09;
      packet.visible = !reduced && elapsed >= bootTime && position > 0 && position < 1;
      if (packet.visible) circuit.getPoint(position, packet.position);
    });
    serverLights.forEach((light, index) => {
      const received = Math.max(0, 1 - Math.abs(activity.cycle - 2.12 - index * 0.12) * 3);
      if (act?.name === "crash") return;
      light.material.emissiveIntensity = reduced ? 0.4 : 0.3 + received * 2.5;
    });
    const boot = (elapsed - bootTime) / 0.9;
    bootRing.visible = !reduced && boot > 0 && boot < 1;
    if (bootRing.visible) {
      bootRing.scale.setScalar(0.8 + boot * 0.35);
      bootRing.material.opacity = (1 - boot) * 0.22;
    }
    currentX += (pointer.x - currentX) * 0.06;
    currentY += (pointer.y - currentY) * 0.06;
    world.rotation.y = reduced
      ? -0.08
      : -0.08 + currentX * 0.12 + scrollOffset * 0.18;
    world.rotation.x = reduced ? 0 : currentY * 0.04;
    world.position.y = reduced ? 0 : -scrollOffset * 0.18;
    const shake = act?.shake ?? 0;
    world.position.x = shake * Math.sin(time * 0.09);
    world.position.z = shake * Math.cos(time * 0.11);
    // Ease the framing upward during the hop and settle back onto the desk on landing.
    if (cameraRise !== activity.arc) {
      cameraRise = activity.arc;
      camera.zoom = 1 - cameraRise * 0.12;
      camera.position.y = 6.5 + cameraRise * 0.85;
      camera.lookAt(0, 1.35 + cameraRise * 0.85, 0);
      camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
    host.dataset.scene = "ready";
    host.dataset.motion = reduced
      ? "reduced"
      : elapsed < bootTime ? "assembling" : act?.name ?? (activity.flying ? "flying" : "idle");
    if (!reduced) frame = requestAnimationFrame(render);
  }
  function schedule() {
    if (!frame && !disposed && visible) frame = requestAnimationFrame(render);
  }
  const raycaster = new THREE.Raycaster();
  const ray = new THREE.Vector2();
  const targets = [...pieces.map((piece) => piece.mesh), ...flight.meshes];
  function partAt(event) {
    const rect = host.getBoundingClientRect();
    ray.set(((event.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.top) / rect.height) * 2);
    raycaster.setFromCamera(ray, camera);
    return raycaster.intersectObjects(targets, false)[0]?.object.userData.part ?? null;
  }
  function run(name) {
    if (reduced || disposed) return;
    if (!greeted) {
      queued = name;
      return;
    }
    if (actions.run(name, flying) && name === "launch") {
      // Jump to the countdown of this cycle, or of the next one once the rocket has landed.
      const cycle = clock % flight.cycleSeconds;
      clock += (cycle < flight.ignition ? 0 : flight.cycleSeconds) - cycle + flight.ignition - COUNTDOWN;
    }
    schedule();
  }
  function pointerMove(event) {
    if (reduced || event.pointerType === "touch") return;
    const rect = host.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) / rect.width - 0.5;
    pointer.y = (event.clientY - rect.top) / rect.height - 0.5;
    host.style.cursor = partAt(event) ? "pointer" : "";
    schedule();
  }
  function pointerLeave() {
    pointer.x = 0;
    pointer.y = 0;
    schedule();
  }
  function click(event) {
    const name = reduced ? null : partAt(event);
    if (name) run(name);
  }
  function motionChange() {
    reduced = motion.matches;
    host.style.cursor = "";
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
  host.addEventListener("click", click);
  const themeObserver = new MutationObserver(() => {
    applyTheme();
    schedule();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", contextRestored);
  motion.addEventListener("change", motionChange);
  window.addEventListener("scroll", scroll, { passive: true });
  document.addEventListener("visibilitychange", visibilityChange);
  resize();
  schedule();
  function dispose() {
    disposed = true;
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    host.removeEventListener("pointermove", pointerMove);
    host.removeEventListener("pointerleave", pointerLeave);
    host.removeEventListener("click", click);
    host.style.cursor = "";
    themeObserver.disconnect();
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
    screen.material.dispose();
    bulb.material.dispose();
    flight.dispose();
    actions.dispose();
    blueprint.geometry.dispose();
    blueprint.material.dispose();
    circuitGeometry.dispose();
    circuitMaterial.dispose();
    packetGeometry.dispose();
    packetMaterial.dispose();
    bootRing.geometry.dispose();
    bootRing.material.dispose();
    renderer.dispose();
    canvas.remove();
    delete host.dataset.scene;
    delete host.dataset.motion;
  }
  return { run, dispose };
}
