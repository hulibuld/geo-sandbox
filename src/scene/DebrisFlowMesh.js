// src/scene/DebrisFlowMesh.js —— 泥石流 3 列拱形受光流道带 + 涌浪波峰 + 前端泥沫飞溅 + 滚动巨砾。
import {
  Group, Mesh, BufferGeometry, BufferAttribute, ShaderMaterial, DoubleSide,
  InstancedMesh, IcosahedronGeometry, MeshStandardMaterial, Object3D, Points, PointsMaterial,
  Vector3, Color, CatmullRomCurve3,
} from 'three';

const VERT = `
attribute vec3 aNormal;
uniform float uTime;
uniform float uSurge;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;
void main(){
  vUv = uv;
  vec3 p = position;
  float arch = sin(clamp(uv.x, 0.0, 1.0) * 3.14159);
  float wave = sin(uv.y * 15.0 - uTime * (3.4 + uSurge * 2.4) + uv.x * 4.0)
    + 0.5 * sin(uv.y * 27.0 - uTime * (5.2 + uSurge * 3.0) - uv.x * 3.0);
  p.y += wave * (0.0025 + uSurge * 0.0055) * arch;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorldPos = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * aNormal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const FRAG = `
uniform float uTime;
uniform float uSurge;
uniform vec3 uSunDir;
uniform vec3 uLightColor;
uniform vec3 uAmbientColor;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}
void main(){
  vec3 n = normalize(vNormal);
  vec3 v = normalize(cameraPosition - vWorldPos);
  vec3 l = normalize(uSunDir);
  float diff = max(dot(n, l), 0.0);
  vec3 h = normalize(l + v);
  float spec = pow(max(dot(n, h), 0.0), 58.0) * (0.35 + uSurge * 0.55);
  vec2 flowUv = vec2(vUv.x * 3.2, vUv.y * 12.0 - uTime * (1.8 + uSurge * 1.5));
  float warp = fbm(flowUv * 0.65 + vec2(0.0, uTime * 0.12));
  float mud = fbm(flowUv + vec2(warp * 1.8, warp * 0.7));
  float chips = smoothstep(0.58, 0.78, noise(flowUv * 3.4 + vec2(3.1, uTime * 0.25)));
  vec3 base = mix(vec3(0.16, 0.12, 0.09), vec3(0.42, 0.32, 0.22), clamp(mud * 0.85 + chips * 0.35, 0.0, 1.0));
  float shallow = smoothstep(0.78, 1.0, abs(vUv.x - 0.5) * 2.0);
  base = mix(base, vec3(0.56, 0.48, 0.37), shallow * 0.55);
  vec3 col = base * (uAmbientColor + uLightColor * diff * 0.95) + uLightColor * spec * (1.0 - shallow * 0.6);
  float edge = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
  gl_FragColor = vec4(col, (0.88 + uSurge * 0.1) * edge);
}
`;

const SPLASH_MAX = 160;

export function createDebrisFlowMesh(scene) {
  const group = new Group();
  scene.add(group);
  const maxVerts = 9000;
  const pos = new Float32Array(maxVerts * 3);
  const uv = new Float32Array(maxVerts * 2);
  const nor = new Float32Array(maxVerts * 3);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('uv', new BufferAttribute(uv, 2));
  geo.setAttribute('aNormal', new BufferAttribute(nor, 3));
  geo.setDrawRange(0, 0);
  const mat = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uSurge: { value: 0 },
      uSunDir: { value: new Vector3(0.4, 0.8, 0.3).normalize() },
      uLightColor: { value: new Color('#fff4dc') },
      uAmbientColor: { value: new Color('#8a8f96') },
    },
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: DoubleSide,
  });
  const ribbon = new Mesh(geo, mat);
  ribbon.frustumCulled = false;
  ribbon.renderOrder = 6;
  group.add(ribbon);

  const boulderGeo = new IcosahedronGeometry(0.015, 0);
  const boulderMat = new MeshStandardMaterial({ color: '#5a4a3a', roughness: 0.95 });
  const boulders = new InstancedMesh(boulderGeo, boulderMat, 36);
  boulders.count = 0;
  boulders.frustumCulled = false;
  boulders.castShadow = true;
  group.add(boulders);
  const dummy = new Object3D();
  const axisVec = new Vector3();
  const bRoll = new Float32Array(36);
  let cacheKey = '';
  let cacheBoulders = [];
  let cacheFronts = [];

  const spPos = new Float32Array(SPLASH_MAX * 3);
  const spVel = new Float32Array(SPLASH_MAX * 3);
  const spLife = new Float32Array(SPLASH_MAX);
  for (let i = 0; i < SPLASH_MAX; i++) spPos[i * 3 + 1] = -999;
  const spGeo = new BufferGeometry();
  spGeo.setAttribute('position', new BufferAttribute(spPos, 3));
  const spMat = new PointsMaterial({
    color: '#b08a5e', size: 0.02, transparent: true, opacity: 0.85, depthWrite: false,
  });
  const splash = new Points(spGeo, spMat);
  splash.frustumCulled = false;
  splash.visible = false;
  splash.renderOrder = 7;
  group.add(splash);
  let spCursor = 0;
  let seed = 424242;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  function spawnSplash(wx, y, wz, tx, tz) {
    const s = spCursor;
    spCursor = (spCursor + 1) % SPLASH_MAX;
    const o = s * 3;
    spPos[o] = wx + (rnd() - 0.5) * 0.02;
    spPos[o + 1] = y + 0.015;
    spPos[o + 2] = wz + (rnd() - 0.5) * 0.02;
    spVel[o] = tx * (0.12 + rnd() * 0.18) + (rnd() - 0.5) * 0.16;
    spVel[o + 1] = 0.16 + rnd() * 0.22;
    spVel[o + 2] = tz * (0.12 + rnd() * 0.18) + (rnd() - 0.5) * 0.16;
    spLife[s] = 0.42 + rnd() * 0.18;
  }

  function updateSplash(dt) {
    let alive = 0;
    for (let i = 0; i < SPLASH_MAX; i++) {
      if (spLife[i] <= 0) continue;
      spLife[i] -= dt;
      const o = i * 3;
      spVel[o + 1] -= 1.5 * dt;
      spPos[o] += spVel[o] * dt;
      spPos[o + 1] += spVel[o + 1] * dt;
      spPos[o + 2] += spVel[o + 2] * dt;
      if (spLife[i] <= 0) spPos[o + 1] = -999;
      else alive++;
    }
    splash.visible = alive > 0;
    spGeo.attributes.position.needsUpdate = true;
  }

  function rebuildFlow(flow, terrain, grid, N, maxSegs, bPerPath) {
    let vc = 0;
    let bi = 0;
    let segsUsed = 0;
    cacheBoulders = [];
    cacheFronts = [];
    for (const path of flow.paths) {
      if (segsUsed >= maxSegs) break;
      const front = Math.floor(path.front);
      const cells = path.cells;
      const lastS = Math.min(front, cells.length - 1);
      if (lastS < 1) continue;
      const pts = [];
      const depths = [];
      for (let s = 0; s <= lastS; s++) {
        const k = cells[s];
        const [wx, wy] = grid.toWorld(k % N, (k / N) | 0);
        const gy = terrain ? terrain.heightAtWorld(wx, wy) : 0;
        pts.push(new Vector3(wx, gy, -wy));
        depths.push(Math.max(0.02, Math.min(0.14, flow.h[k] - flow.h0[k])));
      }
      const curve = new CatmullRomCurve3(pts, false, 'centripetal', 0.5);
      const resN = Math.min(maxSegs - segsUsed, Math.max(6, Math.round((lastS + 1) * 2.5)));
      if (resN < 2) continue;
      let prev = null;
      let lastPos = null;
      let arcLen = 0;
      for (let q = 0; q <= resN; q++) {
        const u = q / resN;
        const point = curve.getPointAt(u);
        const tan = curve.getTangentAt(u);
        const gy = terrain ? terrain.heightAtWorld(point.x, -point.z) : point.y;
        if (lastPos) arcLen += Math.hypot(point.x - lastPos.x, point.z - lastPos.z);
        lastPos = point;
        const df = u * lastS;
        const di = Math.min(lastS - 1, Math.floor(df));
        const depth = depths[di] + (depths[Math.min(lastS, di + 1)] - depths[di]) * (df - di);
        const nose = u > 0.85 ? Math.sqrt(Math.max(0, 1 - ((u - 0.85) / 0.15) ** 2)) : 1;
        const organic = 1 + 0.22 * Math.sin(arcLen * 41.0) + 0.14 * Math.cos(arcLen * 73.0);
        const w = (0.016 + depth * 0.22) * organic * nose;
        const len = Math.hypot(tan.x, tan.z) || 1;
        const px = -tan.z / len;
        const pz = tan.x / len;
        const lift = 0.008 + (u > 0.85 ? 0.008 * nose : 0);
        const cur = {
          l: [point.x - px * w, gy + lift, point.z - pz * w, 0, u],
          c: [point.x, gy + lift + w * 0.45 + (u > 0.85 ? 0.01 * nose : 0), point.z, 0.5, u],
          r: [point.x + px * w, gy + lift, point.z + pz * w, 1, u],
        };
        const nL = [-px * 0.72, 0.70, -pz * 0.72];
        const nC = [0, 1, 0];
        const nR = [px * 0.72, 0.70, pz * 0.72];
        if (prev && vc + 12 <= maxVerts) {
          const push = (p, n) => {
            pos[vc * 3] = p[0]; pos[vc * 3 + 1] = p[1]; pos[vc * 3 + 2] = p[2];
            nor[vc * 3] = n[0]; nor[vc * 3 + 1] = n[1]; nor[vc * 3 + 2] = n[2];
            uv[vc * 2] = p[3]; uv[vc * 2 + 1] = p[4];
            vc++;
          };
          const tri = (a, na, b, nb, c, nc) => { push(a, na); push(b, nb); push(c, nc); };
          tri(prev.l, nL, prev.c, nC, cur.l, nL);
          tri(prev.c, nC, cur.c, nC, cur.l, nL);
          tri(prev.c, nC, prev.r, nR, cur.c, nC);
          tri(cur.c, nC, prev.r, nR, cur.r, nR);
          segsUsed++;
        }
        prev = cur;
        if (q === resN || q % Math.max(1, Math.floor(resN / bPerPath)) === 0) {
          if (bi < 36 && depth > 0.04) {
            cacheBoulders.push({
              x: point.x + Math.sin(q * 2.1) * 0.012, y: gy + 0.018,
              z: point.z + Math.cos(q * 1.7) * 0.012,
              ax: px, az: pz, sc: 0.7 + (depth * 4) % 0.8,
            });
            bi++;
          }
          if (q === resN) cacheFronts.push({ x: point.x, y: gy + 0.02, z: point.z, tx: pz, tz: px });
        }
      }
    }
    geo.setDrawRange(0, vc);
    geo.attributes.position.needsUpdate = true;
    geo.attributes.uv.needsUpdate = true;
    geo.attributes.aNormal.needsUpdate = true;
  }

  function update(sim, state, dt, timeSec, terrain, q) {
    mat.uniforms.uTime.value = timeSec;
    const sky = state._skyState;
    if (sky) {
      mat.uniforms.uSunDir.value.set(sky.lightDir[0], sky.lightDir[1], sky.lightDir[2]);
      mat.uniforms.uLightColor.value.setRGB(sky.lightRgb[0], sky.lightRgb[1], sky.lightRgb[2]);
      const hi = 0.35 + sky.hemiIntensity * 0.45;
      mat.uniforms.uAmbientColor.value.setRGB(
        sky.hemiSky[0] * hi + sky.hemiGround[0] * 0.2,
        sky.hemiSky[1] * hi + sky.hemiGround[1] * 0.2,
        sky.hemiSky[2] * hi + sky.hemiGround[2] * 0.2,
      );
    }
    const flow = sim.flow;
    if (!flow || !flow.paths || !flow.paths.length) {
      cacheKey = '';
      ribbon.visible = false;
      boulders.count = 0;
      updateSplash(dt);
      return;
    }
    ribbon.visible = true;
    mat.uniforms.uSurge.value = sim.running ? 0.75 + Math.min(0.25, sim.rain / 400) : 0.35;
    const maxSegs = Math.max(12, (q && q.debrisSegments) || 52);
    const bPerPath = Math.max(1, (q && q.bouldersPerPath) || 4);
    let key = `${sim.version}|${sim.steps}|${maxSegs}|${bPerPath}|`;
    for (const p of flow.paths) key += `${Math.floor(p.front)},`;
    if (key !== cacheKey) {
      cacheKey = key;
      rebuildFlow(flow, terrain, sim.grid, flow.N, maxSegs, bPerPath);
    }
    const count = Math.min(36, cacheBoulders.length);
    for (let i = 0; i < count; i++) {
      const b = cacheBoulders[i];
      if (sim.running) bRoll[i] += dt * 2.4;
      axisVec.set(b.ax, 0, b.az).normalize();
      dummy.position.set(b.x, b.y, b.z);
      dummy.quaternion.setFromAxisAngle(axisVec, bRoll[i]);
      dummy.scale.set(b.sc, b.sc, b.sc);
      dummy.updateMatrix();
      boulders.setMatrixAt(i, dummy.matrix);
    }
    boulders.count = count;
    boulders.instanceMatrix.needsUpdate = true;
    if (sim.running) {
      for (const f of cacheFronts) {
        spawnSplash(f.x, f.y, f.z, f.tx, f.tz);
        spawnSplash(f.x, f.y, f.z, f.tx, f.tz);
      }
    }
    updateSplash(dt);
  }

  function dispose() {
    scene.remove(group);
    geo.dispose();
    mat.dispose();
    boulderGeo.dispose();
    boulderMat.dispose();
    boulders.dispose();
    spGeo.dispose();
    spMat.dispose();
  }

  return { update, dispose };
}
