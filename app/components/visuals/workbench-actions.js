import * as THREE from "three";

export const COUNTDOWN = 1.8;
const crashSeconds = 6.4, fixedAt = 4.3;
const waveSeconds = 3.2;
const launchSeconds = COUNTDOWN + 2.8;

const glyphs = {
  0: "111101101101111", 1: "010110010010111", 2: "111001111100111",
  3: "111001111001111", 5: "111100111001111",
};
const red = 0xff5b4d, mint = 0x6dffb0, amber = 0xffc36b, paper = 0xfff6ee;

// Everything that reacts to a visitor: one action runs at a time, and poses ease
// toward their targets so an action can take over from another without a jump.
export function createWorkbenchActions({ world, cube, material, server, person, onStatus }) {
  let action = null;
  let t = 0;
  let said = "";
  let message = ""; // What the current action says.
  let notice = "", noticeLeft = 0; // A short reply that covers it for a moment.
  let shownText = null;
  const pose = { turn: 0, head: 0, left: 0, right: 0 };
  const dummy = new THREE.Object3D();

  // Block digits on the monitor, with a repair bar underneath.
  const textMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const text = new THREE.InstancedMesh(cube, textMaterial, 45);
  text.frustumCulled = false;
  text.visible = false;
  world.add(text);
  const bar = new THREE.Mesh(cube, textMaterial);
  bar.visible = false;
  world.add(bar);

  function write(value, hex) {
    if (value && value !== shownText) {
      const pitch = value.length > 1 ? 0.125 : 0.16;
      const columns = value.length * 4 - 1;
      let count = 0;
      [...value].forEach((digit, place) => [...glyphs[digit]].forEach((on, cell) => {
        if (on === "0") return;
        dummy.position.set(
          -0.55 + (place * 4 + (cell % 3) - (columns - 1) / 2) * pitch,
          3.04 + (2 - Math.floor(cell / 3)) * pitch,
          -0.7,
        );
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(pitch * 0.92, pitch * 0.92, 0.015);
        dummy.updateMatrix();
        text.setMatrixAt(count++, dummy.matrix);
      }));
      text.count = count;
      text.instanceMatrix.needsUpdate = true;
    }
    shownText = value;
    text.visible = Boolean(value);
    if (value) textMaterial.color.setHex(hex);
  }

  const puffs = Array.from({ length: 30 }, () => ({ life: 0, span: 1, position: new THREE.Vector3(), drift: new THREE.Vector3(), size: 0 }));
  const smoke = new THREE.InstancedMesh(cube, material(0x9aa8a1, 0.95), puffs.length);
  smoke.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  smoke.frustumCulled = false;
  smoke.visible = false;
  world.add(smoke);
  let nextPuff = 0;
  let sinceSmoke = 0;
  function puff(x, y, z, spread, rise) {
    const item = puffs[nextPuff++ % puffs.length];
    item.life = item.span = 0.9 + Math.random() * 0.6;
    item.position.set(x + (Math.random() - 0.5) * spread, y, z + (Math.random() - 0.5) * spread);
    item.drift.set((Math.random() - 0.5) * spread, rise, (Math.random() - 0.5) * spread);
    item.size = 0.12 + Math.random() * 0.12;
  }
  function moveSmoke(dt) {
    smoke.visible = puffs.some((item) => item.life > 0);
    if (!smoke.visible) return;
    puffs.forEach((item, index) => {
      item.life = Math.max(0, item.life - dt);
      item.position.addScaledVector(item.drift, dt);
      const age = 1 - item.life / item.span;
      dummy.position.copy(item.position);
      dummy.rotation.set(age * 2, index + age * 3, 0);
      dummy.scale.setScalar(item.life ? item.size * Math.sin(Math.PI * Math.min(1, age * 0.85 + 0.15)) : 0);
      dummy.updateMatrix();
      smoke.setMatrixAt(index, dummy.matrix);
    });
    smoke.instanceMatrix.needsUpdate = true;
  }

  function say(next) {
    message = next;
  }
  function reply(next) {
    notice = next;
    noticeLeft = 1.6;
  }
  function publish(dt) {
    noticeLeft = Math.max(0, noticeLeft - dt);
    const next = noticeLeft ? notice : message;
    if (next === said) return;
    said = next;
    onStatus(next);
  }
  function start(name, silent = false) {
    action = name;
    t = 0;
    if (!silent && name === "wave") say("Hi, I'm Smit.");
  }
  // Returns true when the action was accepted.
  function run(name, flying) {
    if (action === name) return false;
    if (action === "crash") {
      reply("Not now, production is down.");
      return false;
    }
    if (name === "launch" && flying) {
      reply("Already in the air.");
      return false;
    }
    start(name);
    return true;
  }

  function update(dt, time, flying, padPosition) {
    const before = t;
    if (action) t += dt;
    if ((action === "crash" && t > crashSeconds) || (action === "wave" && t > waveSeconds) || (action === "launch" && t > launchSeconds)) {
      action = null;
      say("");
    }
    const crash = action === "crash", broken = crash && t < fixedAt;
    const wave = action === "wave", launch = action === "launch";
    const counting = launch && t < COUNTDOWN;

    // The monitor.
    if (broken) write(t % 0.5 < 0.36 || t > 1.7 ? "500" : null, paper);
    else if (crash) write("200", paper);
    else if (counting) write(String(3 - Math.min(2, Math.floor(t / (COUNTDOWN / 3)))), amber);
    else write(null);
    const repair = broken ? THREE.MathUtils.clamp((t - 1.7) / (fixedAt - 1.7), 0, 1) : 0;
    bar.visible = repair > 0;
    if (bar.visible) {
      bar.scale.set(1.4 * repair, 0.07, 0.015);
      bar.position.set(-1.25 + 0.7 * repair, 2.66, -0.7);
    }
    if (crash) say(t < 1.7 ? "500. The server is down!" : broken ? "Fixing it..." : "200. Back online.");
    if (launch) say(counting ? "3, 2, 1..." : "Lift-off!");

    // Server rack.
    const rattle = broken ? (t < 0.8 ? 0.045 : 0.012) : 0;
    for (const piece of server.pieces) {
      const offset = rattle * Math.sin(time * 0.07 + piece.y * 9);
      piece.mesh.position.x = piece.x + offset;
      piece.group.position.x = piece.x + offset;
    }
    server.lights.forEach((light, index) => {
      const healthy = !broken && !(crash && t < fixedAt + 0.2 + index * 0.22);
      light.material.color.setHex(healthy ? 0x39c97d : red);
      light.material.emissive.setHex(healthy ? 0x39c97d : red);
      if (!healthy) light.material.emissiveIntensity = Math.sin(time * 0.02 + index) > 0 ? 3 : 0.4;
      else if (crash) light.material.emissiveIntensity = 2.4;
    });
    sinceSmoke += dt;
    if (broken && t < fixedAt - 0.5 && sinceSmoke > 0.09) {
      sinceSmoke = 0;
      puff(1.7, 3.0, -0.6, 0.6, 1.0);
    }
    if (launch && before < COUNTDOWN && t >= COUNTDOWN)
      for (let i = 0; i < 14; i++) puff(padPosition.x, padPosition.y + 0.05, padPosition.z, 1.1, 0.25);
    moveSmoke(dt);

    // Programmer: swivels to the visitor, or panics, repairs and celebrates.
    const panic = broken && t > 0.25 && t < 1.7;
    const cheer = crash && t > fixedAt + 0.1 && t < crashSeconds - 0.7;
    const waving = wave && t < waveSeconds - 0.6;
    const ease = 1 - Math.exp(-dt * 8);
    pose.turn += ((waving ? 1 : 0) - pose.turn) * ease;
    pose.head += ((panic ? 1 : 0) - pose.head) * ease;
    pose.left += ((panic || cheer ? 1 : 0) - pose.left) * ease;
    pose.right += ((panic || cheer || (waving && t > 0.35) ? 1 : 0) - pose.right) * ease;
    person.root.rotation.y = -2.42 * pose.turn;
    person.root.position.z = person.rootZ + 0.2 * pose.turn;
    person.head.rotation.y = -0.87 * pose.head;
    const frantic = broken && !panic;
    person.hands.forEach((hand, index) => {
      const raise = index ? pose.right : pose.left;
      const side = index ? 1 : -1;
      const beat = frantic ? Math.sin(time * 0.045 + index * Math.PI) * 0.07 : 0;
      const swing = Math.sin(time * (panic ? 0.03 : 0.013) + index) * 0.32;
      hand.position.set(
        THREE.MathUtils.lerp(person.handX[index], person.handX[index] + side * (0.06 + swing * 0.3), raise),
        THREE.MathUtils.lerp((hand.userData.stroke ?? 1.77) + beat, 2.08, raise),
        THREE.MathUtils.lerp(0.64 + 0.2 * pose.turn, 0.98, raise),
      );
      hand.rotation.set((Math.PI / 2) * raise, 0, 0);
      if (raise > 0.01) hand.rotation.z = -swing * raise;
    });

    publish(dt);
    const thrust = launch ? t - COUNTDOWN : -1;
    return {
      name: action,
      busyScreen: crash || counting,
      hold: (crash || wave) && !flying,
      screenGlow: broken ? red : crash ? mint : null,
      shake: thrust > 0 && thrust < 0.6 ? (0.6 - thrust) * 0.07 : broken && t < 0.5 ? (0.5 - t) * 0.07 : 0,
    };
  }

  function dispose() {
    text.dispose();
    smoke.dispose();
    textMaterial.dispose();
  }
  return { run, start, update, dispose, get active() { return action; } };
}
