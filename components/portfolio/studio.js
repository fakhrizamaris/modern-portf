import * as THREE from "three";

// Bake the studio into a small specular environment once. The panels are
// outside the live scene, so there are no reflection cameras or HDR downloads.
function studioMap(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x38414c);
  const plane = new THREE.PlaneGeometry(1, 1);
  function panel(x, y, z, w, h, intensity, color = 0xffffff) {
    const light = new THREE.Mesh(
      plane,
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        toneMapped: false,
      }),
    );
    light.position.set(x, y, z);
    light.scale.set(w, h, 1);
    light.lookAt(0, 0, 0);
    room.add(light);
  }
  panel(0, -4, 0, 16, 16, 0.55, 0xeaf1ff);
  panel(-2, 4, 1, 5.5, 4, 2.1, 0xfffaf1);
  panel(3, 3, -3, 4.6, 1.3, 3.3, 0xe7f2ff);
  panel(-3, 0.9, -2, 0.55, 5, 7.4);
  panel(4, 0.1, 1, 1.1, 6, 3.6, 0xe5efff);
  panel(-3, 0.4, 3, 1.35, 5, 2.2);
  panel(0, 1.8, 4, 4, 0.26, 3.5);
  panel(-0.7, 0.3, 3, 0.38, 4.5, 1.92);
  const generator = new THREE.PMREMGenerator(renderer);
  const result = generator.fromScene(room, 0, 0.1, 20, { size: 128 });
  for (const panel of room.children) panel.material.dispose();
  plane.dispose();
  generator.dispose();
  return result.texture;
}

function paint(w, h, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d"));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.flipY = false;
  return map;
}

// Project the material along the local vertical, including meshes merged
// under a shifted Blender pivot (notably the coffee and its bubbles).
function planarUV(mesh, w, h) {
  const g = mesh.geometry,
    pos = g.attributes.position;
  const uv = new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2);
  for (let i = 0; i < pos.count; i++)
    uv.setXY(
      i,
      0.5 + (pos.getX(i) + mesh.position.x) / w,
      0.5 + (pos.getZ(i) + mesh.position.z) / h,
    );
  g.setAttribute("uv", uv);
}

function deskFinish() {
  return paint(512, 292, (ctx) => {
    ctx.scale(0.5, 0.5);
    const wash = ctx.createLinearGradient(0, 0, 800, 670);
    wash.addColorStop(0, "#58616a");
    wash.addColorStop(0.55, "#3f4851");
    wash.addColorStop(1, "#22292f");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 1024, 584);
    // Dimensions in Blender coordinates. Two penumbrae per footprint.
    ctx.translate(512, 292);
    ctx.scale(1024 / 7.85, 584 / 4.48);
    function shadow(x, z, w, h, r, angle = 0) {
      ctx.save();
      ctx.translate(x, z);
      ctx.rotate(angle);
      for (const [blur, alpha, dx, dz] of [
        [19, 0.24, -0.033, 0.04],
        [5, 0.58, 0, 0],
      ]) {
        ctx.filter = "blur(" + blur / 2 + "px)";
        ctx.fillStyle = "rgba(1,4,8," + alpha + ")";
        ctx.beginPath();
        ctx.roundRect(dx - w / 2, dz - h / 2, w, h, r);
        ctx.fill();
      }
      ctx.restore();
    }
    shadow(-1.78, 0.21, 3.24, 2.29, 0.15);
    shadow(0.66, -0.27, 1.1, 0.82, 0.14);
    const light = ctx.createRadialGradient(
      2.51,
      -0.43,
      0.34,
      2.51,
      -0.43,
      0.96,
    );
    light.addColorStop(0, "rgba(40,207,178,.36)");
    light.addColorStop(1, "rgba(40,207,178,0)");
    ctx.fillStyle = light;
    ctx.fillRect(1.51, -1.43, 2, 2);
    shadow(2.51, -0.43, 1.12, 1.12, 0.035);
    shadow(2.03, 0.97, 0.56, 0.56, 0.28);
    shadow(1.61, 1.77, 1.98, 0.108, 0.054, 0.07);
  });
}

function espresso() {
  return paint(256, 256, (ctx) => {
    const base = ctx.createRadialGradient(130, 120, 7, 128, 128, 128);
    for (const [stop, color] of [
      [0, "#362017"],
      [0.65, "#30170b"],
      [0.83, "#55250c"],
      [0.92, "#a15b27"],
      [0.98, "#d9995c"],
      [1, "#733713"],
    ])
      base.addColorStop(stop, color);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    let seed = 127;
    const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1650; i++) {
      const a = next() * Math.PI * 2,
        r = 120 - next() ** 3 * 17 + Math.sin(5 * a) * 3;
      ctx.fillStyle = i % 3 ? "#ffdf9b6b" : "#42160399";
      ctx.beginPath();
      ctx.arc(
        128 + r * Math.cos(a),
        128 + r * Math.sin(a),
        0.3 + next() ** 4 * 1.9,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  });
}

// A thin film with view-dependent highlights, without a transmission pass.
function crystal() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
    varying vec3 vEye, vN, vP;
    void main(){
      vec4 world=modelMatrix*vec4(position,1.);
      vEye=cameraPosition-world.xyz;
      vN=mat3(modelMatrix)*normal;
      vP=position;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,
    fragmentShader: `
    varying vec3 vEye, vN, vP;
    void main(){
      vec3 eye=normalize(vEye), n=normalize(vN);
      vec3 r=reflect(-eye,n);
      float f=pow(1.-clamp(dot(n,eye),0.,1.),4.);
      vec3 d=vec3(.565,.805,.565)-abs(vP);
      float edge=min(max(d.x,d.y),min(max(d.y,d.z),max(d.x,d.z)));
      float lip=1.-smoothstep(.018,.049,edge);
      float ribbon=1.-smoothstep(.025,.082,abs(r.x+.32*r.y-.52));
      float band=1.-smoothstep(.01,.09,abs(r.x+.42*r.y-.73));
      float shine=clamp(.65*lip+.38*ribbon+.23*band+.56*f,0.,1.);
      vec3 tint=mix(vec3(.012,.145,.122),vec3(.72,1.,.96),shine);
      float glow=1.-smoothstep(.0,.77,length(vP.xy*vec2(.85,1.)));
      tint+=vec3(0.,.46,.29)*glow;
      gl_FragColor=vec4(tint,.09+shine*.86);
      #include <colorspace_fragment>
    }`,
  });
}

export function lightStudio(renderer, scene, model) {
  scene.environment = studioMap(renderer);
  scene.environmentIntensity = 0.78;
  const key = new THREE.DirectionalLight(0xfff7ea, 1.46);
  key.position.set(0.44, 1, 0.22);
  scene.add(key, new THREE.HemisphereLight(0xf7fbff, 0xb0c2d8, 0.36));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  key.castShadow = true;
  Object.assign(key.shadow.camera, {
    left: -0.48,
    right: 0.48,
    top: 0.43,
    bottom: -0.43,
    near: 0.1,
    far: 2,
  });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.00038;
  key.shadow.normalBias = 0.00085;
  key.shadow.radius = 5;
  const coffee = espresso();
  model.traverse((obj) => {
    if (!obj.isMesh) return;
    const mat = obj.material;
    obj.castShadow = !mat.transparent;
    obj.receiveShadow = true;
    if (mat.map) mat.map.anisotropy = 4;
    function finish(color, metalness, roughness, envMapIntensity = 0.78) {
      mat.color.set(color);
      Object.assign(mat, { metalness, roughness, envMapIntensity });
    }
    switch (mat.name) {
      case "Frost grey":
        planarUV(obj, 7.85, 4.48);
        finish(0xffffff, 0.28, 0.55, 0.31);
        mat.map = deskFinish();
        mat.map.anisotropy = 4;
        obj.castShadow = false;
        break;
      case "Satin aluminium":
        obj.material = mat.clone();
        obj.material.color.set(
          obj.name === "Titanium frame" ? 0xb6bfc6 : 0x929ca8,
        );
        Object.assign(obj.material, {
          metalness: 0.87,
          roughness: obj.name === "Base" ? 0.38 : 0.225,
          envMapIntensity: obj.name === "Base" ? 0.73 : 0.76,
        });
        break;
      case "Polished edge":
        obj.material = mat.clone();
        obj.material.color.set(obj.name === "Prism base" ? 0x4b7174 : 0x889698);
        Object.assign(obj.material, {
          metalness: 0.87,
          roughness: 0.23,
          envMapIntensity: 0.56,
        });
        if (obj.name === "Prism base") {
          planarUV(obj, 1.073, 1.073);
          obj.material.emissive.set(0x66ffdd);
          obj.material.emissiveIntensity = 0.32;
          obj.material.emissiveMap = paint(128, 128, (ctx) => {
            ctx.scale(1, 0.44);
            const spill = ctx.createRadialGradient(64, 145, 0, 64, 145, 72);
            spill.addColorStop(0, "#fff");
            spill.addColorStop(0.45, "#898989");
            spill.addColorStop(1, "#000");
            ctx.fillStyle = spill;
            ctx.fillRect(0, 0, 128, 292);
          });
        }
        break;
      case "Graphite":
        finish(0x151820, 0.42, 0.31, 0.36);
        break;
      case "Etched glass":
        finish(0x89919b, 0.62, 0.43, 0.56);
        break;
      case "Sensor glass":
        obj.material = new THREE.MeshBasicMaterial({ color: 0x050607 });
        break;
      case "Sapphire":
        finish(0x173349, 0.69, 0.12);
        break;
      case "Porcelain": {
        finish(0xe8e5df, 0, 0.16, 0.81);
        const pos = obj.geometry.attributes.position;
        const colors = new THREE.BufferAttribute(
          new Float32Array(pos.count * 3),
          3,
        );
        for (let i = 0; i < pos.count; i++) {
          const y = pos.getY(i),
            r = Math.hypot(pos.getX(i), pos.getZ(i));
          const shade =
            (0.43 + 0.57 * THREE.MathUtils.smoothstep(y, 0, 0.19)) *
            (r < 0.307
              ? 0.52 + 0.48 * THREE.MathUtils.smoothstep(y, 0.51, 0.61)
              : 1);
          colors.setXYZ(i, shade, shade, shade);
        }
        obj.geometry.setAttribute("color", colors);
        mat.vertexColors = true;
        break;
      }
      case "Espresso":
      case "Crema":
        planarUV(obj, 0.608, 0.608);
        mat.map = coffee;
        finish(0xffffff, 0, mat.name === "Crema" ? 0.4 : 0.125, 0.21);
        break;
      case "Smoked emerald glass":
        obj.material = crystal();
        obj.castShadow = false;
        obj.renderOrder = 2;
        break;
      case "Smoked backing":
        finish(0x092b26, 0.45, 0.25, 0.38);
        Object.assign(mat, {
          transparent: true,
          depthWrite: false,
          side: THREE.FrontSide,
          opacity: 0.79,
        });
        obj.castShadow = false;
        break;
      case "Signal":
        mat.emissiveIntensity = 0.42;
        obj.castShadow = false;
        break;
      case "Mint phosphor":
        mat.emissiveIntensity = 1.22;
        obj.castShadow = false;
        break;
      case "Keyboard atlas":
        obj.material = new THREE.MeshStandardMaterial({
          map: mat.map,
          roughness: 0.61,
          metalness: 0.15,
          envMapIntensity: 0.25,
        });
        break;
      default:
        if (obj.name.endsWith("Screen")) {
          obj.material = new THREE.MeshStandardMaterial({
            color: 0,
            emissive: 0xffffff,
            emissiveMap: mat.map,
            roughness: 0.18,
            envMapIntensity: 0.24,
          });
          obj.receiveShadow = false;
        }
    }
    // Explicit binding preserves the per-material intensity in Three.js.
    if (obj.material.isMeshStandardMaterial)
      obj.material.envMap = scene.environment;
  });
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
}
