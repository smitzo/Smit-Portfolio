import * as THREE from "three";

// Coordinates are the tops of the launch pad and the server rack.
const docks = [
  new THREE.Vector3(-1.98, 2.35, 0.03),
  new THREE.Vector3(1.7, 3.0, -0.72),
];
const flightSeconds = 2.8;
const cycleSeconds = 10;
const ignition = 2.2;

function positionOnArc(target, t, outbound) {
  const from = docks[outbound ? 0 : 1];
  const to = docks[outbound ? 1 : 0];
  const arc = Math.sin(Math.PI * t);
  target.lerpVectors(from, to, THREE.MathUtils.smootherstep(t, 0, 1));
  target.y += 1.65 * arc;
  target.z += 0.85 * arc;
}

export function createWorkbenchFlight(world, cube, material) {
  const rocket = new THREE.Group();
  world.add(rocket);
  const enamel = 0xf2e6cd, copper = 0xd57141, teal = 0x287165, ink = 0x213e39;
  function brick(x, y, z, w, h, d, color) {
    const mesh = new THREE.Mesh(cube, material(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.castShadow = true;
    mesh.userData.part = "launch";
    rocket.add(mesh);
    return mesh;
  }
  // A stepped nose, four fins and a glazed porthole keep the silhouette readable at phone size.
  brick(0, 0.12, 0, 0.21, 0.17, 0.21, ink);
  brick(0, 0.29, 0, 0.34, 0.2, 0.34, teal);
  brick(0, 0.53, 0, 0.36, 0.31, 0.36, enamel);
  brick(0, 0.74, 0, 0.27, 0.13, 0.27, enamel);
  brick(0, 0.85, 0, 0.18, 0.1, 0.18, copper);
  brick(0, 0.93, 0, 0.09, 0.07, 0.09, copper);
  brick(0, 0.55, 0.185, 0.18, 0.18, 0.025, ink);
  brick(0, 0.55, 0.204, 0.105, 0.105, 0.02, 0x78c9bd);
  for (const side of [-1, 1]) {
    brick(side * 0.21, 0.18, 0, 0.12, 0.27, 0.13, copper).rotation.z = -side * 0.25;
    brick(0, 0.18, side * 0.21, 0.13, 0.27, 0.12, copper).rotation.x = side * 0.25;
  }

  const trail = new THREE.InstancedMesh(cube, material(0xffffff), 12);
  const puff = new THREE.Object3D();
  const color = new THREE.Color();
  const warm = new THREE.Color(0xffa45c), cool = new THREE.Color(0x93c6b8);
  trail.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  trail.frustumCulled = false;
  for (let i = 0; i < trail.count; i++) trail.setColorAt(i, color.lerpColors(warm, cool, i / (trail.count - 1)));
  world.add(trail);

  // The drawing on the terminal matches the model it sends across the desk.
  const pixels = [
    "   c   ", "  ccc  ", "  www  ", " wwwww ", " wwtww ",
    " wwwww ", " ttttt ", "ctttttc", "cc t cc", "   c   ",
  ];
  const palette = { c: copper, w: enamel, t: 0x50d8ac };
  const cells = pixels.join("").replaceAll(" ", "").length;
  const spriteMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const sprite = new THREE.InstancedMesh(cube, spriteMaterial, cells);
  let i = 0;
  pixels.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel === " ") return;
    puff.position.set(-0.55 + (x - 3) * 0.085, 3.34 - y * 0.085, -0.704);
    puff.rotation.set(0, 0, 0);
    puff.scale.set(0.08, 0.08, 0.012);
    puff.updateMatrix();
    sprite.setMatrixAt(i, puff.matrix);
    sprite.setColorAt(i++, color.setHex(palette[pixel]));
  }));
  world.add(sprite);

  function update(seconds, reduced, hideSprite = false) {
    const cycle = Math.max(0, seconds) % cycleSeconds;
    const outbound = Math.floor(Math.max(0, seconds) / cycleSeconds) % 2 === 0;
    const t = reduced ? 0 : THREE.MathUtils.clamp((cycle - ignition) / flightSeconds, 0, 1);
    const arc = Math.sin(Math.PI * t);
    rocket.visible = reduced || seconds >= 0;
    rocket.scale.setScalar(reduced ? 1 : THREE.MathUtils.smoothstep(seconds, 0, 0.35));
    positionOnArc(rocket.position, t, reduced || outbound);
    rocket.rotation.z = (outbound ? -1 : 1) * arc * 0.55;
    rocket.rotation.x = arc * 0.12;
    sprite.visible = !hideSprite && (reduced || (seconds >= 0 && cycle >= ignition - 0.45 && cycle < ignition + flightSeconds + 0.65));
    trail.visible = !reduced && t > 0 && t < 1;
    if (trail.visible) {
      for (let j = 0; j < trail.count; j++) {
        const lag = (j + 1) * 0.018;
        positionOnArc(puff.position, Math.max(0, t - lag), outbound);
        puff.position.y -= 0.075 + lag * 0.45;
        const size = 0.14 * (1 - j / trail.count) * THREE.MathUtils.smoothstep(t, lag, lag + 0.06)
          * (1 - THREE.MathUtils.smoothstep(t, 0.85, 1));
        puff.scale.setScalar(size);
        puff.rotation.set(j * 0.7, cycle * 3 + j, j * 0.4);
        puff.updateMatrix();
        trail.setMatrixAt(j, puff.matrix);
      }
      trail.instanceMatrix.needsUpdate = true;
    }
    return { cycle, arc, flying: trail.visible, showSprite: sprite.visible };
  }

  function dispose() {
    trail.dispose();
    sprite.dispose();
    spriteMaterial.dispose();
  }
  return { update, dispose, cycleSeconds, ignition, meshes: [...rocket.children], position: rocket.position };
}
