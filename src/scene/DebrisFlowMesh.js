// src/scene/DebrisFlowMesh.js —— 泥石流 3 列拱形受光流道带 + 涌浪波峰 + 前端泥沫飞溅 + 滚动巨砾。
import {
  Group, Mesh, BufferGeometry, BufferAttribute, ShaderMaterial, DoubleSide,
  InstancedMesh, IcosahedronGeometry, MeshStandardMaterial, Object3D, Points, PointsMaterial,
  Vector3, Color,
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
  float wave = sin(uv.y * 34.0 - uTime * (4.0 + uSurge * 3.0) + uv.x * 5.0);
  p.y += wave * (0.003 + uSurge * 0.007) * arch;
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
void main(){
  vec3 n = normalize(vNormal);
  vec3 v = normalize(cameraPosition - vWorldPos);
  vec3 l = normalize(uSunDir);
  float diff = max(dot(n, l), 0.0);
  vec3 h = normalize(l + v);
  float spec = pow(max(dot(n, h), 0.0), 42.0) * 0.55;
  float streak = sin(vUv.y * 40.0 - uTime * 7.0 + vUv.x * 4.0) * 0.5 + 0.5;
  float arch = 1.0 - abs(vUv.x - 0.5) * 2.0;
  vec3 base = mix(vec3(0.24, 0.19, 0.15), vec3(0.52, 0.42, 0.31), streak * 0.55 + arch * 0.3);
  vec3 col = base * (uAmbientColor + uLightColor * diff * 0.95) + uLightColor * spec;
  float edge = smoothstep(0.0, 0.16, vUv.x) * (1.0 - smoothstep(0.84, 1.0, vUv.x));
  gl_FragColor = vec4(col, (0.90 + uSurge * 0.08) * edge);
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
      ribbon.visible = false;
      boulders.count = 0;
      updateSplash(dt);
      return;
    }
    ribbon.visible = true;
    mat.uniforms.uSurge.value = sim.running ? 0.75 + Math.min(0.25, sim.rain / 400) : 0.35;
    const N = flow.N;
    const grid = sim.grid;
    const maxSegs = Math.max(12, (q && q.debrisSegments) || 52);
    const bPerPath = Math.max(1, (q && q.bouldersPerPath) || 4);
    let vc = 0;
    let bi = 0;
    let segsUsed = 0;
    for (const path of flow.paths) {
      if (segsUsed >= maxSegs) break;
      const front = Math.floor(path.front);
      if (front < 1) continue;
      const cells = path.cells;
      let prev = null;
      const lastS = Math.min(front, cells.length - 1);
      for (let s = 0; s <= lastS; s++) {
        if (segsUsed >= maxSegs) break;
        const k = cells[s];
        const i = k % N;
        const j = (k / N) | 0;
        const [wx, wy] = grid.toWorld(i, j);
        const gy = terrain ? terrain.heightAtWorld(wx, wy) : 0;
        const depth = Math.max(0.02, Math.min(0.14, flow.h[k] - flow.h0[k]));
        const nx = s < cells.length - 1 ? ((cells[s + 1] % N) - i) : 0;
        const ny = s < cells.length - 1 ? (((cells[s + 1] / N) | 0) - j) : 1;
        const len = Math.hypot(nx, ny) || 1;
        const px = -ny / len;
        const py = nx / len;
        const w = 0.016 + depth * 0.22;
        const cur = {
          l: [wx - px * w, gy + 0.008, -wy + py * w, 0, s / Math.max(1, front)],
          c: [wx, gy + 0.008 + w * 0.45, -wy, 0.5, s / Math.max(1, front)],
          r: [wx + px * w, gy + 0.008, -wy - py * w, 1, s / Math.max(1, front)],
        };
        const nL = [-px * 0.72, 0.70, py * 0.72];
        const nC = [0, 1, 0];
        const nR = [px * 0.72, 0.70, -py * 0.72];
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
        if (s === lastS || s % Math.max(1, Math.floor(front / bPerPath)) === 0) {
          if (bi < 36 && depth > 0.04) {
            bRoll[bi] += dt * 2.4;
            axisVec.set(px, 0, -py).normalize();
            dummy.position.set(wx + Math.sin(s * 2.1) * 0.012, gy + 0.018, -wy + Math.cos(s * 1.7) * 0.012);
            dummy.quaternion.setFromAxisAngle(axisVec, bRoll[bi]);
            const sc = 0.7 + (depth * 4) % 0.8;
            dummy.scale.set(sc, sc, sc);
            dummy.updateMatrix();
            boulders.setMatrixAt(bi, dummy.matrix);
            bi++;
          }
          if (s === lastS) {
            spawnSplash(wx, gy + 0.02, -wy, py, px);
            spawnSplash(wx, gy + 0.02, -wy, py, px);
          }
        }
      }
    }
    geo.setDrawRange(0, vc);
    geo.attributes.position.needsUpdate = true;
    geo.attributes.uv.needsUpdate = true;
    geo.attributes.aNormal.needsUpdate = true;
    boulders.count = bi;
    boulders.instanceMatrix.needsUpdate = true;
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
