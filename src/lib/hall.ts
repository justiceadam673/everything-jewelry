import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";
import { floors, type Cut, type Floor } from "./floors";
import { picSrc } from "./pics";
import { onFloor, type Piece } from "./pieces";

/** Distance between two rooms, and how far back a visitor stands to look at one. */
const ROOM = 13;
const DOOR = 7;
const HALF = 6.4;
const TALL = 5.6;

export type HallView = { progress: number; dispose: () => void; setProgress: (p: number) => void; resize: () => void; setActive: (on: boolean) => void };
type Options = { canvas: HTMLCanvasElement; pieces: Piece[]; onFloor: (index: number) => void; onPick: (piece: string) => void; onWhite: (amount: number) => void };

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** A wall under shop lights looks paler than its paint, so mix the paint deeper. */
const rich = (f: Floor) => new THREE.Color(f.wall).lerp(new THREE.Color(f.deep), 0.45);

/* A stone lit by a made-up jeweller's window. Light is bent into each facet, bounced round, and split by colour. */
const gemShader = {
  vertexShader: `
    varying vec3 vN; varying vec3 vP; varying vec3 vL;
    void main() {
      vL = normalize(position);
      vN = normalize(mat3(modelMatrix) * normal);
      vec4 w = modelMatrix * vec4(position, 1.0);
      vP = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `
    uniform vec3 deep; uniform vec3 stone; uniform vec3 glow; uniform float time;
    varying vec3 vN; varying vec3 vP; varying vec3 vL;
    float window(vec3 d) {
      float a = atan(d.z, d.x);
      float strips = smoothstep(0.35, 0.75, sin(a * 5.0 + 0.6) * sin(d.y * 7.0 + a * 2.0));
      return strips * 1.5 + smoothstep(0.55, 0.95, d.y) * 1.3 + 0.12;
    }
    float inside(vec3 v, vec3 n, float ior) {
      vec3 d = refract(v, n, 1.0 / ior);
      for (int i = 0; i < 3; i++) {
        vec3 f = normalize(floor(d * 3.0 + vL * 1.6) + vec3(0.37, 0.61, 0.43));
        d = reflect(d, f);
      }
      return window(d);
    }
    void main() {
      vec3 n = normalize(vN);
      vec3 v = normalize(vP - cameraPosition);
      vec3 fire = vec3(inside(v, n, 2.38), inside(v, n, 2.43), inside(v, n, 2.5));
      float lit = dot(fire, vec3(0.333));
      vec3 c = mix(deep, stone, smoothstep(0.0, 0.7, lit));
      c = mix(c, glow, smoothstep(0.7, 1.9, lit)) + (fire - lit) * 0.45;
      float edge = pow(1.0 - abs(dot(v, n)), 4.0);
      c += (window(reflect(v, n)) * 0.55 * (0.12 + edge)) * glow;
      float spark = pow(max(0.0, sin(dot(n, vec3(12.0, 7.0, 9.0)) * 4.0 + time * 1.7)), 60.0);
      gl_FragColor = vec4(c + spark * 0.9, 1.0);
      #include <colorspace_fragment>
    }`,
};

function stoneGeometry(cut: Cut) {
  const girdle: [number, number][] = [];
  const count = cut === "emerald" ? 8 : cut === "hexagon" ? 6 : 16;
  for (let i = 0; i < count; i++) {
    const a = ((i + (cut === "emerald" ? 0.5 : 0)) / count) * Math.PI * 2;
    let x = Math.cos(a);
    let y = Math.sin(a);
    if (cut === "emerald") [x, y] = [[0.75, 0.62], [0.42, 1], [-0.42, 1], [-0.75, 0.62], [-0.75, -0.62], [-0.42, -1], [0.42, -1], [0.75, -0.62]][i] as [number, number];
    if (cut === "cushion") [x, y] = [Math.sign(x) * Math.abs(x) ** 0.66, Math.sign(y) * Math.abs(y) ** 0.66];
    if (cut === "oval") x *= 0.76;
    if (cut === "marquise") x *= 0.5 * Math.abs(x) ** 0.3;
    if (cut === "pear") x *= y > 0 ? 0.8 * (1 - y * 0.62) ** 0.7 : 0.8;
    girdle.push([x, y]);
  }
  const at = (k: number, z: number, turn = 0) =>
    girdle.map(([x, y], i) => {
      const [x2, y2] = girdle[(i + 1) % count];
      return new THREE.Vector3((x + (x2 - x) * turn) * k, (y + (y2 - y) * turn) * k, z);
    });
  const g = new ConvexGeometry([...at(1, 0.03), ...at(1, -0.03), ...at(0.8, 0.2, 0.5), ...at(0.55, 0.32), ...at(0.55, -0.42, 0.5), ...at(0.06, -0.84)]);
  g.computeVertexNormals();
  return g;
}

function stoneMaterial(f: Pick<Floor, "deep" | "stone" | "glow">) {
  return new THREE.ShaderMaterial({ ...gemShader, uniforms: { deep: { value: new THREE.Color(f.deep) }, stone: { value: new THREE.Color(f.stone) }, glow: { value: new THREE.Color(f.glow) }, time: { value: 0 } } });
}

function crownGeometry() {
  const points = 8, around = 256, up = 10;
  const pos: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= around; i++)
    for (let j = 0; j <= up; j++) {
      const a = (i / around) * Math.PI * 2;
      const x = ((i / around) * points) % 1;
      const y = (0.24 + 0.72 * Math.abs(2 * x - 1) ** 1.5) * (j / up);
      const r = 0.8 + 0.17 * y ** 1.2;
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
    }
  for (let i = 0; i < around; i++)
    for (let j = 0; j < up; j++) {
      const a = i * (up + 1) + j, b = a + up + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Light falling down a niche from the lip of the shelf above. */
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, "rgba(255,240,205,1)");
  g.addColorStop(0.25, "rgba(255,238,205,0.42)");
  g.addColorStop(1, "rgba(255,238,205,0.06)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function archPath(half: number, spring: number, base: number) {
  const p = new THREE.Path();
  p.moveTo(-half, base);
  p.lineTo(-half, spring);
  p.absarc(0, spring, half, Math.PI, 0, true);
  p.lineTo(half, base);
  return p;
}

export function buildHall({ canvas, pieces, onFloor: tellFloor, onPick, onWhite }: Options): HallView {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const narrow = canvas.clientWidth / canvas.clientHeight < 0.85;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.03).texture;
  scene.environment = env;
  scene.fog = new THREE.Fog("#ffffff", 20, 78);
  const camera = new THREE.PerspectiveCamera(narrow ? 66 : 46, 1, 0.1, 90);

  const gold = new THREE.MeshStandardMaterial({ color: "#e2a63a", metalness: 1, roughness: 0.2, envMapIntensity: 1.5 });
  const brushed = new THREE.MeshStandardMaterial({ color: "#dda840", metalness: 1, roughness: 0.34, envMapIntensity: 1.35 });
  const glow = glowTexture();
  const loader = new THREE.TextureLoader();
  const trash: { dispose: () => void }[] = [env, pmrem, gold, brushed, glow, renderer];

  const halfArch = narrow ? 0.98 : 1.55;
  const spring = narrow ? 2.7 : 2.55;
  const columns = narrow ? [1.62, 2.62] : [2.35, 3.55, 4.75];
  const boards = narrow ? [0.35, 1.5, 2.65, 3.8] : [0.55, 1.95, 3.35];
  const size = narrow ? 0.98 : 1.18;
  const shelfFrom = halfArch + 0.22;
  const shelfTo = columns[columns.length - 1] + size * 0.56;

  // Shared shapes
  const wallShape = new THREE.Shape([new THREE.Vector2(-HALF, 0), new THREE.Vector2(HALF, 0), new THREE.Vector2(HALF, TALL), new THREE.Vector2(-HALF, TALL)]);
  wallShape.holes.push(archPath(halfArch, spring, 0.001));
  const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 0.6, bevelEnabled: false, curveSegments: 40 });
  const trimGeo = (() => {
    const pts = archPath(halfArch + 0.02, spring, 0).getSpacedPoints(90).map((p) => new THREE.Vector3(p.x, p.y, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.075, 12);
  })();
  const boardGeo = new THREE.BoxGeometry(shelfTo - shelfFrom, 0.07, 0.62);
  const picGeo = new THREE.PlaneGeometry(size, size);
  picGeo.translate(0, size * 0.4, 0); // pieces stand a tenth of the way up their picture
  const nicheGeo = new THREE.PlaneGeometry(shelfTo - shelfFrom, 1);
  const sideGeo = new THREE.PlaneGeometry(ROOM, TALL);
  const slabGeo = new THREE.PlaneGeometry(HALF * 2, ROOM);
  const lampGeo = new THREE.BoxGeometry(HALF * 1.2, 0.05, 0.12);
  trash.push(wallGeo, trimGeo, boardGeo, picGeo, nicheGeo, sideGeo, slabGeo, lampGeo);

  const lamp = new THREE.MeshBasicMaterial({ color: "#fff3d6" });
  const nicheMat = (opacity: number) => new THREE.MeshBasicMaterial({ map: glow, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
  trash.push(lamp);

  type Room = { group: THREE.Group; stones: THREE.Mesh[]; pics: THREE.Mesh[]; load: () => void; loaded: boolean };
  const rooms: Room[] = floors.map((f, i) => {
    const group = new THREE.Group();
    group.position.z = -i * ROOM;
    const solid = new THREE.Group(); // everything the polished floor reflects
    const wall = new THREE.MeshStandardMaterial({ color: i === 0 ? "#86a7ba" : rich(f), roughness: 1, envMapIntensity: 0.14 });
    const niches = nicheMat(i === 0 ? 0.26 : 0.36);
    trash.push(wall, niches);
    const front = new THREE.Mesh(wallGeo, wall);
    front.position.z = -0.6;
    const trim = new THREE.Mesh(trimGeo, gold);
    trim.position.z = 0.02;
    solid.add(front, trim);
    for (const x of [-1, 1])
      boards.forEach((y, b) => {
        const mid = (x * (shelfFrom + shelfTo)) / 2;
        const board = new THREE.Mesh(boardGeo, gold);
        board.position.set(mid, y, 0.3);
        const niche = new THREE.Mesh(nicheGeo, niches);
        const h = (boards[b + 1] ?? y + (boards[1] - boards[0])) - y - 0.08;
        niche.scale.y = h;
        niche.position.set(mid, y + 0.04 + h / 2, 0.012);
        solid.add(board, niche);
      });
    // Pieces, from the archway outwards so the best are seen on a phone too
    const pics: THREE.Mesh[] = [];
    const shown = onFloor(pieces, f.id);
    const star = shown.find((p) => p.colours.some((c) => c.img === f.star));
    const line = [...shown].sort((a, b) => Number(b === star) - Number(a === star));
    const slots = columns.flatMap((x) => boards.map((_, b) => boards.length - 1 - b).flatMap((b) => [-1, 1].map((s) => ({ x: x * s, y: boards[b] }))));
    const every = [0, 1, 2, 3].flatMap((k) => line.flatMap((p) => (p.colours[k] ? [{ id: p.id, img: p.colours[k].img }] : [])));
    slots.forEach((slot, k) => {
      if (!every.length) return; // bare shelves
      const item = every[k % every.length];
      const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, alphaTest: 0.01, toneMapped: false });
      const pic = new THREE.Mesh(picGeo, mat);
      pic.position.set(slot.x, slot.y + 0.035, 0.42);
      pic.userData = { id: item.id, img: item.img, y: slot.y + 0.035, lift: 0 };
      pics.push(pic);
      solid.add(pic);
      trash.push(mat);
    });
    // Room behind the wall, in the next floor's colour
    const next = floors[i + 1] ?? f;
    const sideMat = new THREE.MeshStandardMaterial({ color: rich(next), roughness: 1, envMapIntensity: 0.14 });
    const topMat = new THREE.MeshStandardMaterial({ color: next.deep, roughness: 1, envMapIntensity: 0.14 });
    trash.push(sideMat, topMat);
    for (const s of [-1, 1]) {
      const side = new THREE.Mesh(sideGeo, sideMat);
      side.position.set(s * HALF, TALL / 2, -ROOM / 2 - 0.3);
      side.rotation.y = (-s * Math.PI) / 2;
      solid.add(side);
    }
    const top = new THREE.Mesh(slabGeo, topMat);
    top.rotation.x = Math.PI / 2;
    top.position.set(0, TALL, -ROOM / 2 - 0.3);
    solid.add(top);
    for (let k = 1; k < 5; k++) {
      const l = new THREE.Mesh(lampGeo, lamp);
      l.position.set(0, TALL - 0.04, -k * (ROOM / 5));
      solid.add(l);
    }
    // The floor's own stone, hung in the arch
    const stone = new THREE.Mesh(stoneGeometry(f.cut), stoneMaterial(f));
    stone.scale.setScalar(narrow ? 0.44 : 0.62);
    stone.position.set(0, spring + (narrow ? 0.35 : 0.5), -0.3);
    trash.push(stone.geometry, stone.material as THREE.Material);
    solid.add(stone);
    group.add(solid);

    // Reflection: the same room upside down, under a floor you can nearly see through
    const mirror = solid.clone();
    mirror.scale.y = -1;
    group.add(mirror);
    const slabMat = new THREE.MeshStandardMaterial({ color: i === 0 ? "#b9cbd6" : f.deep, roughness: 0.16, metalness: 0.1, envMapIntensity: 0.5, transparent: true, opacity: 0.72 });
    trash.push(slabMat);
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.rotation.x = -Math.PI / 2;
    slab.position.set(0, 0, ROOM / 2 - 0.3);
    slab.renderOrder = -1;
    group.add(slab);
    scene.add(group);
    const twins = mirror.children.filter((c) => c.userData.img) as THREE.Mesh[];
    const flipped = mirror.children[mirror.children.length - 1] as THREE.Mesh;
    const load = () =>
      pics.forEach((p, k) =>
        loader.load(picSrc(p.userData.img, "small"), (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 4;
          const m = p.material as THREE.MeshBasicMaterial;
          m.map = t;
          m.needsUpdate = true;
          p.userData.ready = true;
          twins[k].userData = p.userData;
          trash.push(t);
        }),
      );
    return { group, stones: [stone, flipped], pics, load, loaded: false };
  });

  // Doors to the street
  const street = new THREE.Group();
  street.position.z = DOOR + 5;
  const streetMat = new THREE.MeshStandardMaterial({ color: "#f3f7f9", roughness: 0.6 });
  trash.push(streetMat);
  const facade = new THREE.Mesh(wallGeo, streetMat);
  facade.scale.set(1.35, 1.12, 1);
  const frame = new THREE.Mesh(trimGeo, gold);
  frame.scale.set(1.35, 1.12, 1);
  frame.position.z = 0.62;
  street.add(facade, frame);
  const dw = halfArch * 1.35;
  const dh = spring * 1.12;
  // Left leaf outline, hinged on its outer edge
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.lineTo(dw, 0);
  leafShape.lineTo(dw, dh + halfArch * 1.12);
  for (let k = 0; k <= 24; k++) {
    const a = Math.PI / 2 + (k / 24) * (Math.PI / 2);
    leafShape.lineTo(dw + Math.cos(a) * dw, dh + Math.sin(a) * halfArch * 1.12);
  }
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 });
  const studGeo = new THREE.OctahedronGeometry(0.17);
  studGeo.scale(1, 1.25, 0.32);
  trash.push(leafGeo, studGeo);
  const leaves = [-1, 1].map((s) => {
    const hinge = new THREE.Group();
    hinge.position.set(s * dw, 0, 0.3);
    const leaf = new THREE.Group();
    leaf.scale.x = -s;
    leaf.add(new THREE.Mesh(leafGeo, brushed));
    for (let r = 0; r < 12; r++)
      for (let c = 0; c < 5; c++) {
        const x = 0.24 + c * (dw / 5) + (r % 2) * (dw / 10);
        const y = 0.35 + r * 0.31;
        const top = dh + halfArch * 1.12 * Math.sqrt(Math.max(0, 1 - ((x - dw) / dw) ** 2));
        if (x > dw - 0.16 || y > top - 0.26 || x < 0.2) continue;
        const stud = new THREE.Mesh(studGeo, gold);
        stud.position.set(x, y, 0.14);
        leaf.add(stud);
      }
    const knob = new THREE.Mesh(stoneGeometry("round"), stoneMaterial(floors[0]));
    knob.scale.setScalar(0.13);
    knob.position.set(dw - 0.13, 1.5, 0.24);
    trash.push(knob.geometry, knob.material as THREE.Material);
    leaf.add(knob);
    hinge.add(leaf);
    street.add(hinge);
    return hinge;
  });
  const step = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 3, ROOM * 1.5), streetMat);
  step.rotation.x = -Math.PI / 2;
  step.position.set(0, -0.01, ROOM * 0.75);
  trash.push(step.geometry);
  street.add(step);
  scene.add(street);
  // First room, between the street and the diamond wall
  const lobbyMat = new THREE.MeshStandardMaterial({ color: floors[0].wall, roughness: 0.7 });
  trash.push(lobbyMat);
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(sideGeo, lobbyMat);
    side.position.set(s * HALF, TALL / 2, ROOM / 2 - 0.3);
    side.rotation.y = (-s * Math.PI) / 2;
    scene.add(side);
  }
  const lobbyTop = new THREE.Mesh(slabGeo, streetMat);
  lobbyTop.rotation.x = Math.PI / 2;
  lobbyTop.position.set(0, TALL, ROOM / 2 - 0.3);
  scene.add(lobbyTop);

  // The crowned diamond at the end of the walk
  const END = -(floors.length - 1) * ROOM - 12;
  const crown = new THREE.Group();
  const big = new THREE.Mesh(stoneGeometry("round"), stoneMaterial({ deep: "#5f7c90", stone: "#e8f1f6", glow: "#ffffff" }));
  big.rotation.x = -Math.PI / 2;
  big.scale.setScalar(1.5);
  const crownGeo = crownGeometry();
  const crownMat = gold.clone();
  crownMat.side = THREE.DoubleSide;
  const top = new THREE.Mesh(crownGeo, crownMat);
  top.scale.setScalar(1.25);
  top.position.y = 0.34;
  const pearlGeo = stoneGeometry("round");
  const pearlMat = stoneMaterial({ deep: "#5f7c90", stone: "#e8f1f6", glow: "#ffffff" });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = new THREE.Mesh(pearlGeo, pearlMat);
    p.scale.setScalar(0.13);
    p.position.set(Math.cos(a) * 1.21, 1.68, Math.sin(a) * 1.21);
    p.lookAt(p.position.x * 2, 1.68, p.position.z * 2);
    crown.add(p);
  }
  crown.add(big, top);
  crown.position.set(0, 1.55, END);
  const slabEnd = new THREE.Mesh(slabGeo, streetMat);
  slabEnd.rotation.x = -Math.PI / 2;
  slabEnd.scale.set(3, 1.95, 1);
  slabEnd.position.set(0, 0, END - 1.3); // starts behind the last wall
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false, toneMapped: false }));
  back.position.set(0, 4, END - 7);
  trash.push(big.geometry, big.material as THREE.Material, crownGeo, crownMat, pearlGeo, pearlMat, back.geometry, back.material as THREE.Material);
  const finale = new THREE.Group();
  finale.add(crown, slabEnd, back);
  scene.add(finale);

  // Diamond dust
  const dust = new THREE.BufferGeometry();
  const spots = new Float32Array(1500);
  for (let i = 0; i < 500; i++) spots.set([(Math.random() - 0.5) * 9, 0.3 + Math.random() * 5, 14 - Math.random() * (14 - END)], i * 3);
  dust.setAttribute("position", new THREE.BufferAttribute(spots, 3));
  const dustMat = new THREE.PointsMaterial({ color: "#fff2cf", size: 0.035, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending });
  trash.push(dust, dustMat);
  const motes = new THREE.Points(dust, dustMat);
  scene.add(motes);

  scene.add(new THREE.HemisphereLight("#ffffff", "#c9b48a", 0.75));
  const lead = new THREE.PointLight("#fff1d0", 26, 18, 1.8);
  scene.add(lead);

  // Where to stand at each point of the walk
  const stand = narrow ? 6.4 : 6.6;
  const START = DOOR + 5 + (narrow ? 7.2 : 6.4);
  const stops = [START, ...floors.map((_, i) => -i * ROOM + stand), END + 6.2, END + 1.6];
  const share = [1.1, ...floors.slice(1).map(() => 1), 1, 0.7];
  const total = share.reduce((a, b) => a + b, 0);
  const cuts = share.reduce<number[]>((a, s) => [...a, a[a.length - 1] + s / total], [0]);

  const mouse = new THREE.Vector2();
  const point = new THREE.Vector2(9, 9);
  const ray = new THREE.Raycaster();
  let wanted = 0;
  let at = 0;
  let floorAt = -2;
  let hover: THREE.Mesh | null = null;
  let active = false;
  let raf = 0;
  let last = 0;
  let clock = 0;
  const sky = new THREE.Color();
  const mixIn = new THREE.Color();
  const wash = [new THREE.Color("#f3f7f9"), ...floors.map((f, i) => new THREE.Color(i === 0 ? "#dfeaf1" : f.deep)), new THREE.Color("#ffffff"), new THREE.Color("#ffffff")];

  const draw = (now: number) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    at += (wanted - at) * Math.min(1, dt * 7);
    let leg = 0;
    while (leg < share.length - 1 && at > cuts[leg + 1]) leg++;
    const t = Math.min(1, Math.max(0, (at - cuts[leg]) / (cuts[leg + 1] - cuts[leg])));
    const eased = leg === share.length - 1 ? t * t : smooth(0.12, 0.88, t);
    const z = stops[leg] + (stops[leg + 1] - stops[leg]) * eased;
    view.progress = at;

    const open = smooth(0.02, 0.62, leg === 0 ? t : 1);
    leaves[0].rotation.y = open * 1.75;
    leaves[1].rotation.y = -open * 1.75;

    camera.position.set(mouse.x * 0.45, (narrow ? 2.35 : 2.05) + Math.sin(clock * 0.8) * 0.02 - mouse.y * 0.18, z);
    camera.lookAt(mouse.x * 0.2, narrow ? 2.05 : 2.15, z - 8);
    camera.rotateZ(Math.sin(eased * Math.PI) * (leg % 2 ? 0.018 : -0.018));
    lead.position.set(0, 3.4, z - 2);

    sky.copy(wash[leg]).lerp(mixIn.copy(wash[leg + 1]), eased);
    scene.background = sky;
    (scene.fog as THREE.Fog).color.copy(sky);

    const room = Math.round((stand - z) / ROOM);
    rooms.forEach((r, i) => {
      r.group.visible = z > -i * ROOM - 1 && i - room < 4;
      if (r.group.visible && !r.loaded && i - room < 3) {
        r.loaded = true;
        r.load();
      }
      if (!r.group.visible) return;
      r.stones.forEach((s, k) => {
        s.rotation.set((k ? -1 : 1) * Math.sin(clock * 0.5 + i) * 0.16, Math.sin(clock * 0.8 + i) * 0.62, 0);
        ((s as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.time.value = clock;
      });
      for (const p of r.pics) {
        const m = p.material as THREE.MeshBasicMaterial;
        if (p.userData.ready && m.opacity < 1) m.opacity = Math.min(1, m.opacity + dt * 2.5);
        const up = p === hover ? 1 : 0;
        p.userData.lift += (up - p.userData.lift) * Math.min(1, dt * 9);
        p.position.y = p.userData.y + p.userData.lift * 0.1;
        p.position.z = 0.42 + p.userData.lift * 0.35;
      }
    });
    street.visible = z > DOOR + 4;
    slabEnd.scale.x = back.scale.x = z < -(floors.length - 1) * ROOM ? 3 : 0.8; // kept behind the last wall until you are through it
    finale.visible = room >= floors.length - 3;
    crown.rotation.y = clock * 0.35;
    (big.material as THREE.ShaderMaterial).uniforms.time.value = clock;
    pearlMat.uniforms.time.value = clock;
    motes.position.y = Math.sin(clock * 0.25) * 0.25;
    dustMat.opacity = 0.55 + Math.sin(clock * 2.1) * 0.25;

    const now2 = leg === 0 && eased < 0.45 ? -1 : leg === share.length - 1 || (leg === share.length - 2 && eased > 0.5) ? floors.length : Math.min(floors.length - 1, leg - (eased < 0.5 ? 1 : 0));
    if (now2 !== floorAt) tellFloor((floorAt = now2));
    onWhite(leg === share.length - 1 ? smooth(0.45, 0.98, t) : 0);

    const here = rooms[Math.max(0, Math.min(rooms.length - 1, floorAt))];
    ray.setFromCamera(point, camera);
    const hit = floorAt >= 0 && floorAt < floors.length ? (ray.intersectObjects(here.pics)[0]?.object as THREE.Mesh | undefined) : undefined;
    hover = hit ?? null;
    canvas.style.cursor = hover ? "pointer" : "";

    renderer.render(scene, camera);
    if (active) raf = requestAnimationFrame(draw);
  };

  const move = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    const x = ((e.clientX - b.left) / b.width) * 2 - 1;
    const y = ((e.clientY - b.top) / b.height) * 2 - 1;
    if (e.pointerType === "mouse") mouse.set(x, y);
    point.set(x, -y);
  };
  const leave = () => point.set(9, 9);
  const click = (e: MouseEvent) => {
    const b = canvas.getBoundingClientRect();
    point.set(((e.clientX - b.left) / b.width) * 2 - 1, -(((e.clientY - b.top) / b.height) * 2 - 1));
    const here = rooms[floorAt];
    if (!here) return;
    ray.setFromCamera(point, camera);
    const hit = ray.intersectObjects(here.pics)[0];
    if (hit) onPick(hit.object.userData.id);
  };
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("click", click);

  const view: HallView = {
    progress: 0,
    setProgress: (p) => {
      wanted = p;
    },
    resize: () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    setActive: (on) => {
      active = on;
      if (on && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    },
    dispose: () => {
      active = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("click", click);
      room.dispose();
      trash.forEach((t) => t.dispose());
    },
  };
  view.resize();
  return view;
}
