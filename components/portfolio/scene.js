import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { lightStudio } from "./studio.js";

export async function mount(root, signal, items, lang) {
  const id = lang === "id";
  const get = (key) => (key === "track" ? root : root.querySelector("#" + key));
  const projects = Object.fromEntries(items.map((p) => [p.screen, p]));
  const observers = [];
  function observe(observer, el) {
    observer.observe(el);
    observers.push(observer);
  }
  function listen(target, event, fn, options = {}) {
    target.addEventListener(event, fn, { ...options, signal });
  }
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
  let mode = "",
    index = 0,
    audio,
    refresh = () => {},
    changeScreen = () => {};
  const controls = [...root.querySelectorAll("#objects [data-target]")];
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
      tone(1350 + Math.random() * 50, 0.17, 0.032);
      tone(2740, 0.1, 0.012);
    } else {
      tone(510, 0.075, 0.032);
      tone(805, 0.105, 0.014, 0.015);
    }
  }
  function present() {
    const coffee = mode === "Cup";
    get("controls").hidden = coffee;
    get("caseLink").hidden = coffee;
    panel.classList.toggle("ml", mode === "MLPrism");
    const info = get("info");
    info.replaceChildren();
    function add(tag, text) {
      const el = document.createElement(tag);
      el.textContent = text;
      info.append(el);
    }
    if (coffee) {
      add("h2", id ? "Kopi" : "Coffee");
      add(
        "p",
        id
          ? "Seret sendok di dalam cangkir atau gunakan tombol panah untuk mengaduk."
          : "Drag the spoon or use the arrow keys to stir.",
      );
    } else {
      const list = groups[mode],
        project = projects[list[index]];
      add(
        "small",
        controls.find((b) => b.dataset.target === mode).textContent +
          " · " +
          (index + 1) +
          " / " +
          list.length,
      );
      add("h2", project.name);
      add("p", project.summary);
      if (mode === "MLPrism") {
        add("strong", project.metric);
        add(
          "p",
          project.slug === "fruch"
            ? id
              ? "Uji internal pada 1.575 sampel. Akurasi kematangan 80,90% pada 869 sampel dengan jenis diketahui."
              : "Internal test on 1,575 samples. Ripeness accuracy was 80.90% on 869 samples given the fruit type."
            : project.tech,
        );
      }
      selected[mode] = index;
      get("caseLink").href = "/" + lang + "/projects/" + project.slug;
    }
    changeScreen();
    refresh();
  }
  const selected = { Laptop: 0, Phone: 0, MLPrism: 0 };
  const stops = { Laptop: 0.32, Phone: 0.59, MLPrism: 0.87 };
  const isDevice = () => mode === "Laptop" || mode === "Phone";
  const track = get("track");
  const hero = get("overview");
  let progress = 0,
    manualAt = 0,
    scrollEnabled = false;
  function focusObject(key) {
    if (key === mode) return;
    mode = key;
    index = selected[key] ?? 0;
    get("hint").hidden = true;
    canvas.classList.toggle("mixing", mode === "Cup");
    panel.hidden = !key;
    hero.classList.toggle("device-focus", isDevice());
    get("identity").hidden = !!key && !isDevice();
    get("intro").hidden = !!key;
    canvas.style.cursor = key ? "pointer" : "";
    for (const b of controls) {
      const active = key === b.dataset.target;
      b.classList.toggle("active", active);
      if (active) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    }
    if (mode) present();
    refresh();
  }
  // Scroll is the only timeline. Device shortcuts seek to the same positions.
  function runway() {
    return track.offsetHeight - hero.offsetHeight;
  }
  function start() {
    return (
      track.getBoundingClientRect().top +
      scrollY -
      parseFloat(getComputedStyle(hero).top)
    );
  }
  const shortScreen = matchMedia(
    "(max-width:1000px) and (min-height:551px) and (max-height:670px)",
  );
  function followScroll() {
    const span = runway();
    scrollEnabled = span > 0;
    if (!scrollEnabled) {
      progress = 0;
      hero.style.removeProperty("--title-space");
      refresh();
      return;
    }
    const next = THREE.MathUtils.clamp((scrollY - start()) / span, 0, 1);
    if (mode === "Cup" && Math.abs(scrollY - manualAt) < 96) return;
    if (shortScreen.matches)
      hero.style.setProperty(
        "--title-space",
        84 * (1 - THREE.MathUtils.smoothstep(next, 0, 0.15)) + "px",
      );
    if (next === progress && mode !== "Cup") return;
    progress = next;
    // Wider exit thresholds keep small trackpad reversals on the current object.
    const mlStart = mode === "MLPrism" ? 0.68 : 0.74;
    const phoneStart = mode === "Phone" || mode === "MLPrism" ? 0.39 : 0.45;
    if (progress >= mlStart) focusObject("MLPrism");
    else if (progress >= phoneStart) focusObject("Phone");
    else if (progress >= 0.15) focusObject("Laptop");
    else focusObject("");
    refresh();
  }
  function choose(key) {
    if (key === "Cup" || !scrollEnabled) {
      manualAt = scrollY;
      focusObject(key);
    } else {
      if (mode === "Cup") {
        focusObject("");
        progress = -1;
      }
      const stop = stops[key] ?? 0;
      window.scrollTo({
        top: key ? start() + runway() * stop : 0,
        behavior: "instant",
      });
      followScroll();
    }
    if (key && key !== "Cup") play();
  }
  function cycle(step) {
    if (!mode || mode === "Cup") return;
    const size = groups[mode].length;
    index = (index + step + size) % size;
    present();
    play();
  }
  controls.forEach((b) =>
    listen(b, "click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      choose(b.dataset.target);
    }),
  );
  get("backDesk").onclick = () => choose("");
  get("prev").onclick = () => cycle(-1);
  get("next").onclick = () => cycle(1);
  listen(
    window,
    "keydown",
    (event) => {
      if (
        !mode ||
        hero.getBoundingClientRect().bottom < 120 ||
        event.target.matches("input,textarea") ||
        document.querySelector("dialog[open]")
      )
        return;
      if (event.key === "Escape") choose("");
      if (event.key === "ArrowRight") cycle(1);
      if (event.key === "ArrowLeft") cycle(-1);
    },
    { capture: true },
  );
  observe(
    new ResizeObserver(() => {
      track.style.setProperty("--hero", hero.offsetHeight + "px");
      followScroll();
    }),
    hero,
  );
  listen(window, "scroll", followScroll, { passive: true });
  listen(window, "resize", followScroll);
  observe(new ResizeObserver(followScroll), track);
  async function setup() {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(26, 1, 0.01, 10);
    const { scene: model } = await new GLTFLoader().loadAsync(
      "/workspace/desk.glb",
    );
    function dispose() {
      const materials = new Set();
      scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          materials.add(o.material);
        }
      });
      for (const mat of materials) {
        mat.map?.dispose();
        mat.emissiveMap?.dispose();
        mat.dispose();
      }
      scene.environment?.dispose();
      renderer.dispose();
    }
    scene.add(model);
    if (signal.aborted) {
      dispose();
      return;
    }
    signal.addEventListener("abort", dispose, { once: true });
    track.style.setProperty("--hero", hero.offsetHeight + "px");
    track.classList.add("interactive");

    const node = (name) => model.getObjectByName(name);
    lightStudio(renderer, scene, model);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(0.94, 0.57),
      new THREE.MeshBasicMaterial({
        map: contactShadow(),
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(-0.012, -0.021, 0.009);
    scene.add(floor);
    const spoon = new THREE.Group(),
      metal = new THREE.MeshStandardMaterial({
        color: 0xc6cad1,
        metalness: 0.94,
        roughness: 0.16,
        envMap: scene.environment,
        envMapIntensity: 0.69,
      });
    const handle = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          [0.0014, 0],
          [0.0016, 0.051],
          [0.0036, 0.083],
          [0.0034, 0.085],
          [0.002, 0.087],
          [0, 0.0875],
        ].map((p) => new THREE.Vector2(...p)),
        16,
      ),
      metal,
    );
    handle.position.y = 0;
    handle.scale.z = 0.38;
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 14, 8), metal);
    bowl.scale.set(1, 1.6, 0.27);
    spoon.add(handle, bowl);
    node("Cup").add(spoon);
    spoon.scale.setScalar(10);
    // Move the spoon only on direct input, in the plane of the liquid.
    const cup = node("Cup"),
      liquid = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.0521);
    const point = new THREE.Vector3();
    let dragging = false,
      lastClink = 0;
    function mix(x, z) {
      const radius = Math.hypot(x, z);
      const scale = 0.218 / Math.max(0.218, radius);
      x *= scale;
      z *= scale;
      spoon.position.set(x, 0.334, z);
      spoon.rotation.set(z * 0.64, 0, -x * 0.64);
      if (radius > 0.2 && performance.now() - lastClink > 230) {
        play(true);
        lastClink = performance.now();
      }
      refresh();
    }
    spoon.position.set(0.12, 0.334, 0);
    spoon.rotation.z = -0.08;
    canvas.onpointerdown = (e) => {
      if (mode !== "Cup" || hit(e) !== "Cup") return;
      canvas.setPointerCapture(e.pointerId);
      dragging = true;
    };
    canvas.onlostpointercapture = () => (dragging = false);
    canvas.onpointermove = (e) => {
      if (!dragging || mode !== "Cup") return;
      hit(e);
      if (ray.ray.intersectPlane(liquid, point)) {
        cup.worldToLocal(point);
        mix(point.x, point.z);
      }
    };
    listen(window, "keydown", (e) => {
      if (
        mode !== "Cup" ||
        document.querySelector("dialog[open]") ||
        !e.key.startsWith("Arrow") ||
        e.target.matches("input,textarea")
      )
        return;
      e.preventDefault();
      const angle =
        Math.atan2(spoon.position.z, spoon.position.x) +
        (["ArrowLeft", "ArrowUp"].includes(e.key) ? -0.36 : 0.36);
      mix(0.215 * Math.cos(angle), 0.215 * Math.sin(angle));
    });
    const screens = {
      Laptop: node("LaptopScreen"),
      Phone: node("PhoneScreen"),
    };
    // Retain the last project on each device, with at most one live map per display.
    const pending = { Laptop: "", Phone: "" };
    changeScreen = () => {
      if (!screens[mode]) return;
      const device = mode;
      const url = "/workspace/screens/" + groups[mode][index] + ".webp";
      if (pending[device] === url) return;
      pending[device] = url;
      const image = new Image();
      image.onload = () => {
        if (signal.aborted || pending[device] !== url) return;
        const card = new THREE.Texture(image);
        card.flipY = false;
        card.anisotropy = 4;
        card.colorSpace = THREE.SRGBColorSpace;
        card.needsUpdate = true;
        screens[device].material.emissiveMap.dispose();
        screens[device].material.emissiveMap = card;
        refresh();
      };
      image.onerror = () => {
        if (pending[device] === url) pending[device] = "";
      };
      image.src = url;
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
      if (mode === "Cup") return;
      const target = hit(e);
      if (target === mode && mode !== "Cup") cycle(1);
      else if (target || mode) choose(target || "");
    };
    let x = 0,
      y = 0,
      frame = 0,
      visible = true,
      prior = 0;
    hero.onpointermove = (e) => {
      if (mode === "Cup" || e.pointerType === "touch") return;
      const rect = hero.getBoundingClientRect();
      x = (e.clientX - rect.left) / rect.width - 0.5;
      y = (e.clientY - rect.top) / rect.height - 0.5;
      const target = e.target === canvas ? hit(e) : null;
      canvas.style.cursor = target ? "pointer" : "default";
      if (reduce.matches || isDevice()) return;
      const hint = get("hint");
      hint.hidden = !target || !!mode;
      if (!hint.hidden) {
        hint.textContent =
          target === "Cup"
            ? id
              ? "Kopi"
              : "Coffee"
            : controls.find((b) => b.dataset.target === target).textContent;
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
      MLPrism: [0.014, 0.264, 0.37, 0.251, 0.085, -0.043],
      Cup: [0.065, 0.309, 0.345, 0.203, 0.053, 0.097],
    };
    // Frame the complete display and its bezel inside the original canvas.
    const laptop = new THREE.Vector3(),
      phone = new THREE.Vector3(),
      normal = new THREE.Vector3();
    screens.Laptop.getWorldPosition(laptop);
    screens.Phone.getWorldPosition(phone);
    normal.set(0, 1, 0).transformDirection(screens.Laptop.matrixWorld);
    // Let the camera finish the short pan even if input stops mid-gesture.
    let pan = 0,
      panStart = 0,
      panFrom = 0,
      panTarget = 0;
    function tourPose(now) {
      const zoom = !scrollEnabled
        ? Number(isDevice())
        : THREE.MathUtils.smootherstep(progress, 0, 0.274);
      const next = Number(mode === "Phone");
      if (next !== panTarget) {
        panFrom = pan;
        panTarget = next;
        panStart = now;
      }
      // A direct tap from the desk should travel straight to its destination.
      const jump =
        reduce.matches || !zoom || camera.position.z > 0.94 || !prior;
      const motion = jump
        ? 1
        : THREE.MathUtils.smootherstep(now - panStart, 0, 410);
      pan = THREE.MathUtils.lerp(panFrom, panTarget, motion);
      if (jump) panFrom = panTarget;
      if (pan !== panTarget) refresh();
      const slide = pan;
      // Dim the neighbouring display to keep the selected screen prominent.
      screens.Laptop.material.emissiveIntensity = 1 - 0.94 * slide * zoom;
      const softness = (6 + slide * 24) * zoom;
      canvas.style.setProperty("--edge", softness.toFixed(1) + "%");
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const lapFit = Math.max(0.329 / camera.aspect, 0.224) * 1.18;
      const phoneFit = Math.max(0.099 / camera.aspect, 0.205) * 1.14;
      const height = THREE.MathUtils.lerp(lapFit, phoneFit, slide);
      const distance = (height + 0.117 * Math.sin(Math.PI * slide)) / (2 * tan);
      const cx = THREE.MathUtils.lerp(laptop.x, phone.x, slide);
      const cy = THREE.MathUtils.lerp(laptop.y, phone.y, slide);
      const cz = THREE.MathUtils.lerp(laptop.z, phone.z, slide);
      look.set(cx, cy, cz);
      dest.copy(look).addScaledVector(normal, distance);
      const drift = reduce.matches ? 0 : 1 - zoom;
      dest.lerp(
        homeEye.set(-0.895 + x * 0.45 * drift, 0.79 - y * 0.22 * drift, 1.27),
        1 - zoom,
      );
      look.lerp(homeAim, 1 - zoom);
      for (const screen of Object.values(screens))
        screen.material.envMapIntensity = 0.24 - 0.21 * zoom;
    }
    const homeEye = new THREE.Vector3(),
      homeAim = new THREE.Vector3(0, 0.04, 0);
    function draw(now) {
      frame = 0;
      if (signal.aborted || !visible || document.hidden) return;
      spoon.visible = mode === "Cup";
      const amount =
        reduce.matches || !prior
          ? 1
          : 1 - Math.exp(-Math.min(now - prior, 32) / 84);
      prior = now;
      if (mode && !isDevice()) {
        screens.Laptop.material.emissiveIntensity = 1;
        dest.fromArray(poses[mode]);
        look.fromArray(poses[mode], 3);
        if (!reduce.matches && mode !== "Cup") {
          dest.x += x * 0.07;
          dest.y -= y * 0.05;
        }
      } else tourPose(now);
      camera.position.lerp(dest, amount);
      focus.lerp(look, amount);
      camera.lookAt(focus);
      renderer.render(scene, camera);
      get("poster").hidden = true;
      if (camera.position.distanceTo(dest) + focus.distanceTo(look) > 0.00016)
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
      renderer.setPixelRatio(
        Math.min(devicePixelRatio, 1.5, Math.sqrt(2100000 / (width * height))),
      );
      renderer.setSize(width, height, false);
      refresh();
    }
    observe(new ResizeObserver(resize), canvas);
    observe(
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        refresh();
      }),
      stage,
    );
    listen(document, "visibilitychange", refresh);
    listen(reduce, "change", followScroll);
    resize();
  }
  function contactShadow() {
    const surface = document.createElement("canvas");
    surface.width = 512;
    surface.height = 320;
    const ctx = surface.getContext("2d");
    ctx.filter = "blur(11px)";
    ctx.fillStyle = "#000000";
    ctx.fillRect(44, 36, 425, 250);
    return new THREE.CanvasTexture(surface);
  }
  signal.addEventListener(
    "abort",
    () => {
      observers.forEach((o) => o.disconnect());
      audio?.close();
      track.classList.remove("interactive");
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onclick =
        canvas.onlostpointercapture =
          null;
      hero.onpointermove = hero.onpointerleave = null;
      get("poster").hidden = false;
      for (const k of ["next", "prev", "backDesk"]) get(k).onclick = null;
      if (mode) focusObject("");
    },
    { once: true },
  );
  await setup();
}
