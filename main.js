import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.179.1/build/three.module.js";

// ------------------------------------------------------------
// Renderer / scene
// ------------------------------------------------------------

const canvas = document.querySelector("#scene");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdce2e9);

const camera = new THREE.PerspectiveCamera(
  40,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1.8, 7.8);

// ------------------------------------------------------------
// Simple mouse orbit — avoids module/plugin dependency issues
// ------------------------------------------------------------

let orbitYaw = 0;
let orbitPitch = 0.05;
let orbitDistance = 7.8;
let orbiting = false;
let lastMouseX = 0;
let lastMouseY = 0;

function updateCamera() {
  const target = new THREE.Vector3(0, 1.8, 0);

  const x = target.x + orbitDistance * Math.sin(orbitYaw) * Math.cos(orbitPitch);
  const y = target.y + orbitDistance * Math.sin(orbitPitch);
  const z = target.z + orbitDistance * Math.cos(orbitYaw) * Math.cos(orbitPitch);

  camera.position.set(x, y, z);
  camera.lookAt(target);
}

updateCamera();

// ------------------------------------------------------------
// Foam particles
// ------------------------------------------------------------

const COUNT = 32000;
const positionArray = new Float32Array(COUNT * 3);
const velocityArray = new Float32Array(COUNT * 3);
const targetArray = new Float32Array(COUNT * 3);
const sizeArray = new Float32Array(COUNT);
const shadeArray = new Float32Array(COUNT);

function rand(min, max) {
  return min + Math.random() * (max - min);
}

for (let i = 0; i < COUNT; i++) {
  sizeArray[i] = rand(0.028, 0.07);
  shadeArray[i] = rand(0.55, 1.0);
}

const geometry = new THREE.BufferGeometry();
geometry.setAttribute("position", new THREE.BufferAttribute(positionArray, 3));
geometry.setAttribute("size", new THREE.BufferAttribute(sizeArray, 1));

function makeSpriteTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;

  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);

  g.addColorStop(0, "rgba(255,255,255,0.98)");
  g.addColorStop(0.45, "rgba(235,240,246,0.92)");
  g.addColorStop(0.75, "rgba(190,198,209,0.42)");
  g.addColorStop(1, "rgba(160,170,184,0)");

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);

  return new THREE.CanvasTexture(c);
}

const foamMaterial = new THREE.PointsMaterial({
  color: 0xb7c0cc,
  size: 0.085,
  sizeAttenuation: true,
  transparent: true,
  opacity: 0.95,
  depthWrite: false,
  map: makeSpriteTexture(),
  alphaTest: 0.015
});

const foam = new THREE.Points(geometry, foamMaterial);
foam.frustumCulled = false;
scene.add(foam);

// ------------------------------------------------------------
// Shape masks
// ------------------------------------------------------------

const MASK = 220;

function roundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawText(ctx, text, font, x, y) {
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function drawShape(ctx, name) {
  ctx.clearRect(0, 0, MASK, MASK);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#ffffff";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const cx = MASK / 2;
  const cy = MASK / 2;

  switch (name) {
    case "human":
      // Head
      ctx.beginPath();
      ctx.arc(cx, 48, 20, 0, Math.PI * 2);
      ctx.fill();

      // Torso
      ctx.beginPath();
      ctx.ellipse(cx, 114, 42, 52, 0, 0, Math.PI * 2);
      ctx.fill();

      // Arms
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(cx - 30, 98);
      ctx.lineTo(cx - 72, 145);
      ctx.moveTo(cx + 30, 98);
      ctx.lineTo(cx + 72, 145);
      ctx.stroke();

      // Legs
      ctx.lineWidth = 23;
      ctx.beginPath();
      ctx.moveTo(cx - 18, 150);
      ctx.lineTo(cx - 35, 199);
      ctx.moveTo(cx + 18, 150);
      ctx.lineTo(cx + 35, 199);
      ctx.stroke();
      break;

    case "hand":
      // Palm
      ctx.beginPath();
      ctx.ellipse(cx - 3, 139, 36, 42, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Four fingers
      ctx.lineWidth = 22;
      [
        [88, 98, 77, 33],
        [110, 85, 106, 22],
        [132, 84, 136, 22],
        [153, 94, 158, 38]
      ].forEach(([x1, y1, x2, y2]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });

      // Thumb
      ctx.lineWidth = 25;
      ctx.beginPath();
      ctx.moveTo(89, 145);
      ctx.lineTo(44, 118);
      ctx.stroke();
      break;

    case "cat":
      // body
      ctx.beginPath();
      ctx.ellipse(112, 145, 55, 38, 0, 0, Math.PI * 2);
      ctx.fill();

      // head
      ctx.beginPath();
      ctx.arc(70, 93, 35, 0, Math.PI * 2);
      ctx.fill();

      // ears
      ctx.beginPath();
      ctx.moveTo(43, 72); ctx.lineTo(48, 38); ctx.lineTo(68, 64);
      ctx.moveTo(78, 64); ctx.lineTo(96, 38); ctx.lineTo(100, 79);
      ctx.fill();

      // legs
      ctx.lineWidth = 15;
      [[84,170,84,201],[112,170,112,204],[137,168,137,200]].forEach(p => {
        ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(p[2],p[3]); ctx.stroke();
      });

      // tail
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(164, 139);
      ctx.bezierCurveTo(206, 131, 201, 92, 181, 87);
      ctx.stroke();
      break;

    case "dog":
      // body
      ctx.beginPath();
      ctx.ellipse(116, 142, 58, 36, 0, 0, Math.PI * 2);
      ctx.fill();

      // head + snout
      ctx.beginPath();
      ctx.arc(67, 111, 33, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(42, 122, 28, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // floppy ear
      ctx.beginPath();
      ctx.ellipse(77, 98, 25, 42, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // legs
      ctx.lineWidth = 16;
      [[87,164,82,201],[120,164,120,201],[146,160,151,199]].forEach(p => {
        ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(p[2],p[3]); ctx.stroke();
      });

      // tail
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(168, 133);
      ctx.bezierCurveTo(205, 111, 200, 82, 177, 78);
      ctx.stroke();
      break;

    case "butterfly":
      ctx.beginPath();
      ctx.ellipse(76, 90, 43, 56, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(144, 90, 43, 56, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(78, 157, 34, 38, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(142, 157, 34, 38, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(110, 53);
      ctx.lineTo(110, 189);
      ctx.stroke();
      break;

    case "linkedin":
      roundedRect(ctx, 34, 34, 152, 152, 30);
      ctx.fill();
      ctx.fillStyle = "#dce2e9";
      roundedRect(ctx, 57, 77, 22, 66, 4); ctx.fill();
      ctx.beginPath(); ctx.arc(68, 58, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(92, 77, 22, 66);
      ctx.beginPath();
      ctx.arc(126, 96, 20, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(125, 96, 22, 47);
      break;

    case "instagram":
      ctx.lineWidth = 24;
      ctx.strokeStyle = "#ffffff";
      roundedRect(ctx, 35, 35, 150, 150, 34);
      ctx.stroke();
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(160, 62, 11, 0, Math.PI * 2);
      ctx.fill();
      break;

    case "network":
      // Three-node social network
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(65, 78); ctx.lineTo(154, 59);
      ctx.moveTo(65, 78); ctx.lineTo(122, 165);
      ctx.moveTo(154, 59); ctx.lineTo(122, 165);
      ctx.stroke();

      [[65,78,25],[154,59,27],[122,165,29]].forEach(([x,y,r]) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });
      break;

    case "star":
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const r = i % 2 === 0 ? 82 : 37;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      break;

    case "heart":
      ctx.beginPath();
      ctx.moveTo(cx, 182);
      ctx.bezierCurveTo(15, 115, 25, 58, 70, 58);
      ctx.bezierCurveTo(95, 58, 110, 77, cx, 94);
      ctx.bezierCurveTo(150, 58, 175, 58, 178, 98);
      ctx.bezierCurveTo(183, 137, 145, 165, cx, 182);
      ctx.fill();
      break;

    default:
      // Organic foam
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.ellipse(
          cx + (k - 1) * 18,
          108 + k * 19,
          48 - k * 5,
          67 - k * 7,
          (k - 1) * 0.12,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      break;
  }
}

const maskCanvas = document.createElement("canvas");
maskCanvas.width = MASK;
maskCanvas.height = MASK;
const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });

function sampleShape(shapeName) {
  drawShape(maskCtx, shapeName);

  const pixels = maskCtx.getImageData(0, 0, MASK, MASK).data;
  const samples = [];

  for (let y = 0; y < MASK; y++) {
    for (let x = 0; x < MASK; x++) {
      const alpha = pixels[(y * MASK + x) * 4 + 3];
      if (alpha > 70) {
        samples.push([x, y]);
      }
    }
  }

  return samples;
}

const shapeCache = {};
function getSamples(shapeName) {
  if (!shapeCache[shapeName]) {
    shapeCache[shapeName] = sampleShape(shapeName);
  }
  return shapeCache[shapeName];
}

// ------------------------------------------------------------
// Make a 3D target from a 2D silhouette.
// The result is an extruded, rounded "foam volume".
// ------------------------------------------------------------

function buildTarget(shapeName) {
  const samples = getSamples(shapeName);

  if (!samples.length) {
    buildTarget("organic");
    return;
  }

  // Larger 3D object for recognizable silhouettes.
  const targetWidth = 2.45;
  const targetHeight = 4.15;

  for (let i = 0; i < COUNT; i++) {
    const p = samples[(Math.random() * samples.length) | 0];
    const px = p[0] / (MASK - 1);
    const py = p[1] / (MASK - 1);

    let x = (px - 0.5) * targetWidth;
    let y = (0.5 - py) * targetHeight + 1.95;

    // Rounded thickness. More depth near the center of the silhouette.
    const edgeSoft = Math.min(px, 1 - px, py, 1 - py);
    const depth = shapeName === "network" ? 0.38 : 0.56;
    let z = rand(-depth, depth);

    // Give the surface a subtle inflated look.
    const bulge = Math.max(0, 1 - Math.abs(z) / depth);
    x *= 0.95 + bulge * 0.06;
    y = 1.95 + (y - 1.95) * (0.94 + bulge * 0.06);

    // Tiny foam irregularity.
    x += rand(-0.025, 0.025);
    y += rand(-0.025, 0.025);
    z += rand(-0.025, 0.025);

    const j = i * 3;
    targetArray[j] = x;
    targetArray[j + 1] = y;
    targetArray[j + 2] = z;
  }
}

// Organic starting shape.
function buildOrganic() {
  for (let i = 0; i < COUNT; i++) {
    const theta = Math.random() * Math.PI * 2;
    const y0 = Math.random() * 4.0;
    const t = y0 / 4.0;

    const envelope =
      0.62 +
      0.34 * Math.sin(t * Math.PI) +
      0.08 * Math.sin(t * Math.PI * 4);

    const r = Math.sqrt(Math.random()) * envelope;

    const x = Math.cos(theta) * r * 0.95;
    const z = Math.sin(theta) * r * 0.8;

    const j = i * 3;
    targetArray[j] = x;
    targetArray[j + 1] = y0;
    targetArray[j + 2] = z;
  }
}

// Start particles in a compact blob so the transformation is visible.
function resetParticlesNearTarget() {
  for (let i = 0; i < COUNT; i++) {
    const j = i * 3;
    positionArray[j] = targetArray[j] * 0.78;
    positionArray[j + 1] = 1.95 + (targetArray[j + 1] - 1.95) * 0.78;
    positionArray[j + 2] = targetArray[j + 2] * 0.78;

    velocityArray[j] = 0;
    velocityArray[j + 1] = 0;
    velocityArray[j + 2] = 0;
  }

  geometry.attributes.position.needsUpdate = true;
}

buildOrganic();
resetParticlesNearTarget();

// ------------------------------------------------------------
// Pointer deformation
// ------------------------------------------------------------

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const pointerWorld = new THREE.Vector3();

const dragPlane = new THREE.Plane(
  new THREE.Vector3(0, 0, 1),
  0
);

let deforming = false;

function setPointer(clientX, clientY) {
  pointer.x = clientX / window.innerWidth * 2 - 1;
  pointer.y = -(clientY / window.innerHeight * 2 - 1);

  raycaster.setFromCamera(pointer, camera);
  raycaster.ray.intersectPlane(dragPlane, pointerWorld);
}

canvas.addEventListener("pointerdown", e => {
  deforming = true;
  canvas.classList.add("dragging");
  canvas.setPointerCapture(e.pointerId);
  setPointer(e.clientX, e.clientY);
});

canvas.addEventListener("pointermove", e => {
  if (deforming) setPointer(e.clientX, e.clientY);
});

canvas.addEventListener("pointerup", e => {
  deforming = false;
  canvas.classList.remove("dragging");
  try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
});

canvas.addEventListener("pointercancel", () => {
  deforming = false;
  canvas.classList.remove("dragging");
});

// ------------------------------------------------------------
// Particle simulation
// ------------------------------------------------------------

const clock = new THREE.Clock();
let elapsed = 0;

function simulate(dt) {
  elapsed += dt;

  for (let i = 0; i < COUNT; i++) {
    const j = i * 3;

    let x = positionArray[j];
    let y = positionArray[j + 1];
    let z = positionArray[j + 2];

    let vx = velocityArray[j];
    let vy = velocityArray[j + 1];
    let vz = velocityArray[j + 2];

    const tx = targetArray[j];
    const ty = targetArray[j + 1];
    const tz = targetArray[j + 2];

    // Memory effect: spring toward target, with strong damping.
    const spring = 11.5;
    vx += (tx - x) * spring * dt;
    vy += (ty - y) * spring * dt;
    vz += (tz - z) * spring * dt;

    // Small breathing motion keeps the material from looking static.
    vx += Math.sin(elapsed * 1.15 + y * 2.0 + z) * 0.005;
    vy += Math.sin(elapsed * 0.85 + x * 2.1) * 0.004;
    vz += Math.cos(elapsed * 1.05 + y * 1.8) * 0.005;

    // Mouse pushes a local volume of foam.
    if (deforming) {
      const dx = x - pointerWorld.x;
      const dy = y - pointerWorld.y;
      const dz = z - pointerWorld.z;

      const d = Math.sqrt(dx*dx + dy*dy + dz*dz);
      const radius = 1.15;

      if (d < radius) {
        const influence = Math.pow(1 - d / radius, 2);
        const push = 12.5 * influence * dt;

        vx += -dx * push;
        vy += -dy * push;
        vz += (0.18 - dz) * push;
      }
    }

    // Damping
    const damp = Math.pow(0.025, dt);
    vx *= damp;
    vy *= damp;
    vz *= damp;

    x += vx * dt;
    y += vy * dt;
    z += vz * dt;

    // Floor support.
    if (y < 0.1) {
      y = 0.1;
      vy *= -0.15;
    }

    positionArray[j] = x;
    positionArray[j + 1] = y;
    positionArray[j + 2] = z;

    velocityArray[j] = vx;
    velocityArray[j + 1] = vy;
    velocityArray[j + 2] = vz;
  }

  geometry.attributes.position.needsUpdate = true;
}

// ------------------------------------------------------------
// Ground + soft environment
// ------------------------------------------------------------

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(5.4, 128),
  new THREE.MeshBasicMaterial({
    color: 0xc8cfd8,
    transparent: true,
    opacity: 0.42,
    depthWrite: false
  })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = 0;
scene.add(floor);

const rings = [];
for (let r = 1.7; r < 3.8; r += 0.72) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(r, r + 0.018, 128),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.01;
  scene.add(ring);
  rings.push(ring);
}

// ------------------------------------------------------------
// Shape input handling
// ------------------------------------------------------------

const input = document.querySelector("#shapeInput");
const transformButton = document.querySelector("#transformButton");
const shapeMessage = document.querySelector("#shapeMessage");
const resetButton = document.querySelector("#reset");
const spinButton = document.querySelector("#spin");

const aliases = new Map([
  ["person", "human"],
  ["people", "human"],
  ["man", "human"],
  ["woman", "human"],
  ["boy", "human"],
  ["girl", "human"],
  ["hand", "hand"],
  ["human", "human"],
  ["cat", "cat"],
  ["lion", "cat"],
  ["tiger", "cat"],
  ["dog", "dog"],
  ["puppy", "dog"],
  ["butterfly", "butterfly"],
  ["linkedin", "linkedin"],
  ["linked in", "linkedin"],
  ["instagram", "instagram"],
  ["insta", "instagram"],
  ["social network", "network"],
  ["social networking", "network"],
  ["network", "network"],
  ["nodes", "network"],
  ["star", "star"],
  ["heart", "heart"],
  ["organic", "organic"],
  ["blob", "organic"]
]);

function normalizeShape(text) {
  const key = text.trim().toLowerCase().replace(/\s+/g, " ");

  if (aliases.has(key)) return aliases.get(key);

  // Friendly keyword fallbacks.
  if (key.includes("social")) return "network";
  if (key.includes("link")) return "linkedin";
  if (key.includes("butter")) return "butterfly";
  if (key.includes("cat") || key.includes("tiger") || key.includes("lion")) return "cat";
  if (key.includes("dog") || key.includes("puppy")) return "dog";
  if (key.includes("human") || key.includes("person") || key.includes("people")) return "human";
  if (key.includes("hand")) return "hand";
  if (key.includes("heart")) return "heart";
  if (key.includes("star")) return "star";

  return null;
}

function displayName(shape) {
  const names = {
    organic: "Organic Foam",
    human: "Human",
    hand: "Hand",
    cat: "Cat",
    dog: "Dog",
    butterfly: "Butterfly",
    linkedin: "LinkedIn",
    instagram: "Instagram",
    network: "Social Network",
    star: "Star",
    heart: "Heart"
  };
  return names[shape] || "Organic Foam";
}

function transformTo(shape, label = displayName(shape)) {
  if (shape === "organic") {
    buildOrganic();
  } else {
    buildTarget(shape);
  }

  shapeMessage.textContent = `Showing: ${label}`;
  resetParticlesNearTarget();
}

function submitShape() {
  const requested = input.value.trim();

  if (!requested) {
    shapeMessage.textContent = "Type a shape such as hand, human, cat, dog, LinkedIn, or social network.";
    return;
  }

  const shape = normalizeShape(requested);

  if (!shape) {
    shapeMessage.textContent =
      `“${requested}” is not in this prototype's shape pack yet. Try human, hand, cat, dog, butterfly, LinkedIn, Instagram, or social network.`;
    return;
  }

  transformTo(shape, requested);
}

transformButton.addEventListener("click", submitShape);

input.addEventListener("keydown", e => {
  if (e.key === "Enter") submitShape();
});

document.querySelectorAll("[data-shape]").forEach(button => {
  button.addEventListener("click", () => {
    const shape = button.dataset.shape;
    input.value = displayName(shape);
    transformTo(shape);
  });
});

resetButton.addEventListener("click", () => {
  input.value = "";
  transformTo("organic");
});

// ------------------------------------------------------------
// Orbit controls
// ------------------------------------------------------------

let autoRotate = true;

spinButton.addEventListener("click", () => {
  autoRotate = !autoRotate;
  spinButton.textContent = `Auto rotate: ${autoRotate ? "On" : "Off"}`;
});

window.addEventListener("pointerdown", e => {
  if (e.target !== canvas) return;
  if (deforming) return;

  // Alt + drag rotates the view; normal drag deforms.
  if (e.altKey) {
    orbiting = true;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  }
});

window.addEventListener("pointermove", e => {
  if (!orbiting) return;

  const dx = e.clientX - lastMouseX;
  const dy = e.clientY - lastMouseY;

  orbitYaw -= dx * 0.005;
  orbitPitch = THREE.MathUtils.clamp(orbitPitch + dy * 0.004, -0.7, 0.7);

  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
  updateCamera();
});

window.addEventListener("pointerup", () => {
  orbiting = false;
});

canvas.addEventListener("wheel", e => {
  e.preventDefault();
  orbitDistance = THREE.MathUtils.clamp(
    orbitDistance + e.deltaY * 0.005,
    5.3,
    11
  );
  updateCamera();
}, { passive: false });

// ------------------------------------------------------------
// Resize + render
// ------------------------------------------------------------

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.033);

  simulate(dt);

  if (autoRotate && !orbiting) {
    orbitYaw += dt * 0.09;
    updateCamera();
  }

  renderer.render(scene, camera);
}

transformTo("organic");
animate();
