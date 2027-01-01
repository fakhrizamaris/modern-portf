import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const get = (id) => document.getElementById(id);
const stage = get("stage"),
  canvas = get("desk"),
  panel = get("focusPanel");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const groups = {
  Laptop: ["vocintern", "chessrecs", "hairmuse", "tesla"],
  Phone: ["petner", "fruch", "nazeit", "sprout", "stepup", "redire"],
  MLPrism: ["fruch", "sprout", "chessrecs", "hairmuse", "tesla"],
  Cup: [],
};
const projects = {
  vocintern: [
    "VocIntern",
    "Saya mengembangkan backend Laravel, halaman publik, dan dasbor admin untuk portal magang siswa vokasi.",
  ],
  chessrecs: [
    "ChessRecs",
    "Saya membangun sistem rekomendasi pembukaan catur dan menyajikannya melalui FastAPI di Cloud Run. Demo saat ini offline.",
    "Rekomendasi hibrida",
    "Contoh skor sebelum normalisasi, dengan bobot 70% dan 30% untuk skor 0,80 dan 0,40, menghasilkan 0,68.",
  ],
  hairmuse: [
    "HairMuse",
    "Saya melatih model klasifikasi bentuk wajah dan menyiapkan API untuk integrasi aplikasi Android.",
    "Klasifikasi citra",
    "TensorFlow · Persiapan deployment Cloud Run",
  ],
  tesla: [
    "Tesla Stock Prediction",
    "Saya membandingkan beberapa model deret waktu untuk memperkirakan harga saham dari data historis.",
    "Peramalan deret waktu",
    "Eksperimen kelompok di Celerates Indonesia.",
  ],
  petner: [
    "Petner",
    "Saya membuat prototipe pemindaian LiDAR dan penampil model 3D dengan ARKit dan RealityKit. Tim mengujinya melalui TestFlight.",
  ],
  fruch: [
    "Fruch",
    "Saya memimpin pengembangan Fruch, melatih model pengenalan buah, dan mengekspornya ke Core ML.",
    "98,22% akurasi jenis buah",
    "1.575 gambar uji. Untuk kematangan, kandidat v17 mencapai 80,90% pada 869 gambar dengan jenis buah diketahui.",
  ],
  sprout: [
    "Sprout",
    "Saya melatih IndoBERT untuk mempersempit pilihan emosi saat pengguna menulis jurnal.",
    "0,883 macro F1",
    "Hasil uji ulasan SmSA. Evaluasi pada teks jurnal masih terpisah.",
  ],
  nazeit: [
    "Nazeit",
    "Saya menyusun jadwal tidur tiga fase untuk membantu pengguna menyesuaikan diri dengan zona waktu tujuan.",
  ],
  stepup: [
    "Step Up",
    "Saya membuat autentikasi dan profil pengguna serta menyinkronkan aktivitas lewat Firebase Firestore.",
  ],
  redire: [
    "Redire",
    "Saya mewawancarai pekerja dan menguji rancangan pemulihan fokus melalui prototipe Sketch.",
  ],
};
let mode = "",
  index = 0,
  audio,
  refresh = () => {},
  changeScreen = () => {},
  stirStart = -10000;
const controls = [...document.querySelectorAll("#objects button")];
function tone(hz, duration, volume, delay = 0) {
  const start = audio.currentTime + delay;
  const gain = audio.createGain(),
    osc = audio.createOscillator();
  osc.frequency.value = hz;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + duration + 0.01);
}
function play(coffee = false) {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
  if (coffee) {
    for (const delay of [0.22, 0.58, 0.94, 1.3, 1.66]) {
      tone(1350 + Math.random() * 65, 0.19, 0.037, delay);
      tone(2740, 0.12, 0.012, delay);
      tone(340, 0.15, 0.022, delay);
    }
  } else {
    tone(510, 0.075, 0.032);
    tone(805, 0.105, 0.014, 0.015);
  }
}
function stir() {
  if (performance.now() - stirStart < 2100) return;
  stirStart = performance.now();
  play(true);
  refresh();
}
function present() {
  const coffee = mode === "Cup";
  get("controls").hidden = coffee;
  get("caseLink").hidden = coffee;
  panel.classList.toggle("ml", mode === "MLPrism");
  if (coffee) {
    get("info").innerHTML =
      '<h2>Rehat sebentar</h2><button id="stir">Aduk kopi</button>';
    get("stir").onclick = stir;
  } else {
    const list = groups[mode],
      slug = list[index];
    const [title, body, metric, context] = projects[slug];
    get("info").innerHTML =
      "<small>" +
      controls.find((b) => b.dataset.target === mode).textContent +
      " · " +
      (index + 1) +
      " / " +
      list.length +
      "</small><h2>" +
      title +
      "</h2><p>" +
      body +
      "</p>" +
      (mode === "MLPrism"
        ? "<strong>" + metric + "</strong><p>" + context + "</p>"
        : "");
    get("caseLink").onclick = () => window.openCaseStudy(slug);
  }
  changeScreen();
  refresh();
}
function choose(key) {
  if (key === "Cup" && mode === key) {
    stir();
    return;
  }
  mode = key;
  index = 0;
  get("hint").hidden = true;
  panel.hidden = !key;
  get("identity").hidden = get("intro").hidden = !!key;
  controls.forEach((b) =>
    b.classList.toggle("active", key === b.dataset.target),
  );
  if (key) present();
  else changeScreen();
  if (key === "Cup") stir();
  else play();
  refresh();
}
function cycle(step) {
  if (!mode || mode === "Cup") return;
  const size = groups[mode].length;
  index = (index + step + size) % size;
  present();
  play();
}
controls.forEach((b) => (b.onclick = () => choose(b.dataset.target)));
get("backDesk").onclick = () => choose("");
get("prev").onclick = () => cycle(-1);
get("next").onclick = () => cycle(1);
window.addEventListener(
  "keydown",
  (event) => {
    if (
      !mode ||
      event.target.matches("input,textarea") ||
      !get("case-modal").hidden ||
      !get("cv-modal").hidden
    )
      return;
    if (event.key === "Escape") choose("");
    if (event.key === "ArrowRight") cycle(1);
    if (event.key === "ArrowLeft") cycle(-1);
  },
  true,
);
new ResizeObserver(() =>
  get("track").style.setProperty("--hero", get("overview").offsetHeight + "px"),
).observe(get("overview"));

async function setup() {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(26, 1, 0.01, 10);
  const { scene: model } = await new GLTFLoader().loadAsync("desk.glb");
  scene.add(model);
  const node = (name) => model.getObjectByName(name);
  const pmrem = new THREE.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04, 0.1, 100, {
    size: 128,
  }).texture;
  scene.environmentIntensity = 0.5;
  room.dispose();
  pmrem.dispose();
  const key = new THREE.DirectionalLight(0xfffbf4, 1.6);
  key.position.set(0.5, 0.9, 0.24);
  scene.add(key, new THREE.HemisphereLight(0xf6fbff, 0xaac1ce, 0.54));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  key.castShadow = true;
  Object.assign(key.shadow.camera, {
    left: -0.51,
    right: 0.51,
    top: 0.5,
    bottom: -0.5,
    near: 0.1,
    far: 2,
  });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.00023;
  key.shadow.normalBias = 0.00065;
  key.shadow.radius = 3;
  model.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = !obj.material.transparent;
    obj.receiveShadow = true;
    const material = obj.material;
    if (material.map) material.map.anisotropy = 4;
    if (obj.name.endsWith("Screen") || material.name === "Keyboard atlas") {
      obj.material = new THREE.MeshBasicMaterial({ map: material.map });
    }
    if (
      material.name === "Smoked emerald glass" ||
      material.name === "Smoked backing"
    ) {
      material.transparent = true;
      material.depthWrite = false;
      material.side = THREE.FrontSide;
      material.opacity = material.name === "Smoked backing" ? 0.62 : 0.16;
      obj.castShadow = false;
    }
  });
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(0.94, 0.57),
    new THREE.MeshBasicMaterial({
      map: contactShadow(),
      transparent: true,
      depthWrite: false,
      opacity: 0.38,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-0.012, -0.021, 0.009);
  scene.add(floor);
  const spoon = new THREE.Group(),
    metal = new THREE.MeshStandardMaterial({
      color: 0xd6dde4,
      metalness: 0.94,
      roughness: 0.24,
    });
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0026, 0.0014, 0.108, 10),
    metal,
  );
  handle.position.y = 0.054;
  handle.scale.z = 0.46;
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 14, 8), metal);
  bowl.scale.set(1, 1.6, 0.27);
  spoon.add(handle, bowl);
  node("Cup").add(spoon);
  spoon.scale.setScalar(10);
  const screens = { Laptop: node("LaptopScreen"), Phone: node("PhoneScreen") };
  const originals = {
    Laptop: screens.Laptop.material.map,
    Phone: screens.Phone.material.map,
  };
  let card,
    revision = 0;
  changeScreen = () => {
    const token = ++revision;
    for (const name in screens) screens[name].material.map = originals[name];
    card?.dispose();
    card = null;
    if (!screens[mode] || !index) return;
    const image = new Image(),
      device = mode;
    const slug = groups[device][index];
    image.onload = () => {
      if (token !== revision) return;
      const surface = document.createElement("canvas"),
        ctx = surface.getContext("2d");
      const width = (surface.width = device === "Laptop" ? 1024 : 448),
        height = (surface.height = device === "Laptop" ? 652 : 984);
      ctx.fillStyle = "#eef3f2";
      ctx.fillRect(0, 0, width, height);
      const scale = Math.min(
        width / image.width,
        (height * 0.74) / image.height,
      );
      ctx.drawImage(
        image,
        (width - image.width * scale) / 2,
        (height - image.height * scale) / 2,
        image.width * scale,
        image.height * scale,
      );
      ctx.fillStyle = "#103c30";
      ctx.font = "bold 34px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        projects[slug][0],
        width / 2,
        device === "Laptop" ? 58 : 174,
        width * 0.89,
      );
      card = new THREE.CanvasTexture(surface);
      card.flipY = false;
      card.colorSpace = THREE.SRGBColorSpace;
      screens[device].material.map = card;
      refresh();
    };
    image.src = slug + ".webp";
  };
  changeScreen();
  const ray = new THREE.Raycaster(),
    pointer = new THREE.Vector2();
  const targets = Object.keys(groups).map(node);
  function hit(e) {
    const r = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - r.left) * 2) / r.width - 1,
      1 - ((e.clientY - r.top) * 2) / r.height,
    );
    ray.setFromCamera(pointer, camera);
    let obj = ray.intersectObjects(targets, true)[0]?.object;
    while (obj && !groups[obj.name]) obj = obj.parent;
    return obj?.name;
  }
  canvas.onclick = (e) => {
    const target = hit(e);
    if (target === mode && mode !== "Cup") cycle(1);
    else if (target || mode) choose(target || "");
  };
  let x = 0,
    y = 0,
    frame = 0,
    visible = true,
    prior = 0;
  const hero = get("overview");
  const progressOfScroll = () =>
    THREE.MathUtils.clamp(
      (64 - get("track").getBoundingClientRect().top) / (innerHeight * 0.5),
      0,
      1,
    );
  let previousProgress = -1;
  hero.onpointermove = (e) => {
    if (e.pointerType === "touch") return;
    const rect = hero.getBoundingClientRect();
    x = (e.clientX - rect.left) / rect.width - 0.5;
    y = (e.clientY - rect.top) / rect.height - 0.5;
    const target = e.target === canvas ? hit(e) : null;
    canvas.style.cursor = target ? "pointer" : "default";
    if (reduce.matches) return;
    const hint = get("hint");
    hint.hidden = !target || !!mode;
    if (!hint.hidden) {
      hint.textContent = controls.find(
        (b) => b.dataset.target === target,
      ).textContent;
      hint.style.left = e.offsetX + "px";
      hint.style.top = e.offsetY + "px";
    }
    refresh();
  };
  hero.onpointerleave = () => {
    x = y = 0;
    get("hint").hidden = true;
    refresh();
  };
  const focus = new THREE.Vector3(0, 0.04, 0),
    dest = new THREE.Vector3(),
    look = new THREE.Vector3();
  camera.position.set(-0.9, 0.8, 1.4);
  const poses = {
    Laptop: [-0.26, 0.26, 0.595, -0.178, 0.122, -0.11],
    Phone: [0.024, 0.19, 0.57, 0.066, 0.12, -0.035],
    MLPrism: [0.014, 0.264, 0.37, 0.251, 0.085, -0.043],
    Cup: [0.028, 0.242, 0.405, 0.203, 0.073, 0.097],
  };
  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const amount =
      reduce.matches || !prior
        ? 1
        : 1 - Math.exp(-Math.min(now - prior, 32) / 110);
    prior = now;
    const progress = reduce.matches ? 0 : progressOfScroll();
    if (mode) {
      dest.fromArray(poses[mode]);
      look.fromArray(poses[mode], 3);
    } else {
      look
        .set(0, 0.04, 0)
        .lerp(new THREE.Vector3(0.025, 0.093, -0.035), progress);
      dest
        .set(-0.895, 0.79, 1.27)
        .lerp(new THREE.Vector3(-0.24, 0.35, 0.78), progress);
    }
    if (!reduce.matches) {
      dest.x += x * (mode ? 0.07 : 0.45);
      dest.y -= y * (mode ? 0.05 : 0.22);
    }
    camera.position.lerp(dest, amount);
    focus.lerp(look, amount);
    camera.lookAt(focus);
    const t = Math.max(0, (now - stirStart) / 1000);
    spoon.visible = mode === "Cup" && t < 2.1 && !reduce.matches;
    if (spoon.visible) {
      const phase = reduce.matches
        ? 0
        : Math.max(0, Math.min(1, (t - 0.22) / 1.44)) * Math.PI * 8;
      const lift = reduce.matches
        ? 0
        : Math.max(0, 1 - t / 0.22, Math.min(1, (t - 1.7) / 0.35));
      spoon.position.set(
        0.16 * Math.cos(phase) + 0.37 * lift,
        0.29 + lift * 0.56,
        0.16 * Math.sin(phase),
      );
      spoon.rotation.set(
        0.12 * Math.sin(phase),
        0,
        -0.15 * Math.cos(phase) - 0.23 * lift,
      );
    }
    renderer.render(scene, camera);
    get("poster").hidden = true;
    if (
      camera.position.distanceTo(dest) + focus.distanceTo(look) > 0.00016 ||
      (spoon.visible && t < 2.1 && !reduce.matches)
    )
      refresh();
    else prior = now - 16;
  }
  refresh = () => {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(draw);
  };
  function resize() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.fov = (26 * 1.18) / camera.aspect;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(width, height, false);
    refresh();
  }
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(stage);
  addEventListener(
    "scroll",
    () => {
      const progress = progressOfScroll();
      if (progress !== previousProgress && !mode && !reduce.matches) refresh();
      previousProgress = progress;
    },
    { passive: true },
  );
  document.addEventListener("visibilitychange", refresh);
  canvas.addEventListener("webglcontextlost", () => {
    get("poster").hidden = false;
  });
  reduce.addEventListener("change", refresh);
  resize();
}
function contactShadow() {
  const surface = document.createElement("canvas");
  surface.width = 512;
  surface.height = 320;
  const ctx = surface.getContext("2d");
  ctx.filter = "blur(11px)";
  ctx.fillStyle = "#304759";
  ctx.fillRect(44, 36, 425, 250);
  return new THREE.CanvasTexture(surface);
}
setup().catch(console.error);
