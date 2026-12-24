"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  QuadraticBezierCurve3,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { HUBS, LINKS, toVec } from "@/lib/geo";
import { clamp, lerp, loopWhileVisible, prefersReduced, range, smooth } from "@/lib/scroll";

const landVertex = /* glsl */ `
  attribute float aAfrica;
  attribute float aWave;
  uniform float uSize, uFire, uTime;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    // Le continent s’allume en onde, depuis le golfe de Guinée.
    float lit = aAfrica * smoothstep(0.0, 0.12, uFire * 1.25 - aWave);
    float front = aAfrica * smoothstep(0.16, 0.0, abs(uFire * 1.25 - 0.06 - aWave)) * step(0.001, uFire) * step(uFire, 0.999);
    vec3 p = position * (1.0 + lit * 0.012 + front * 0.035);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec3 n = normalize(normalMatrix * normalize(position));
    float face = smoothstep(-0.05, 0.55, dot(n, normalize(-mv.xyz)));
    vec3 sea = vec3(0.34, 0.60, 0.88);
    vec3 fire = mix(vec3(1.0, 0.50, 0.16), vec3(1.0, 0.86, 0.62), front);
    vColor = mix(sea, fire, lit);
    float twinkle = 0.85 + 0.15 * sin(uTime * 2.0 + position.x * 40.0 + position.y * 31.0);
    vAlpha = face * mix(0.78, 1.0, lit) * twinkle;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (1.0 + lit * 0.55 + front * 0.9) / -mv.z;
  }
`;
const dotFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float m = smoothstep(0.5, 0.34, length(gl_PointCoord - 0.5));
    if (m < 0.02) discard;
    gl_FragColor = vec4(vColor, m * vAlpha);
  }
`;
const hubVertex = /* glsl */ `
  attribute float aSeed;
  uniform float uSize, uOn, uTime;
  varying float vPulse;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normalize(position));
    vPulse = fract(uTime * 0.45 + aSeed);
    vAlpha = smoothstep(0.0, 0.4, dot(n, normalize(-mv.xyz))) * smoothstep(aSeed * 0.6, aSeed * 0.6 + 0.3, uOn);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize / -mv.z;
  }
`;
const hubFragment = /* glsl */ `
  varying float vPulse;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float core = smoothstep(0.2, 0.12, d);
    float ring = smoothstep(0.08, 0.0, abs(d - vPulse)) * (1.0 - vPulse);
    vec3 c = mix(vec3(1.0, 0.56, 0.27), vec3(1.0), core);
    float a = (core + ring * 0.8) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(c, a);
  }
`;
const arcVertex = /* glsl */ `
  attribute float aDelay;
  varying float vT;
  varying float vDelay;
  void main() {
    vT = uv.x;
    vDelay = aDelay;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const arcFragment = /* glsl */ `
  uniform float uGrow, uTime;
  varying float vT;
  varying float vDelay;
  void main() {
    float head = clamp((uGrow - vDelay * 0.5) * 2.0, 0.0, 1.0);
    if (vT > head) discard;
    float tip = smoothstep(head - 0.14, head, vT) * step(head, 0.999);
    float run = smoothstep(0.1, 0.0, abs(fract(uTime * 0.28 + vDelay * 3.0) * 1.3 - vT)) * step(0.999, head);
    // De l’orange du continent au bleu du reste du monde.
    vec3 c = mix(vec3(1.0, 0.56, 0.27), vec3(0.35, 0.68, 1.0), vT);
    gl_FragColor = vec4(mix(c, vec3(1.0), max(tip, run) * 0.8), 0.5 + 0.5 * max(tip, run));
  }
`;
const airVertex = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const airFragment = /* glsl */ `
  uniform float uGlow;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float rim = pow(clamp(dot(-vN, vV) * 2.15, 0.0, 1.0), 4.2);
    gl_FragColor = vec4(mix(vec3(0.12, 0.42, 0.85), vec3(1.0, 0.55, 0.28), uGlow * 0.1), rim * (0.75 + uGlow * 0.2));
  }
`;

/** Planète en pointillés pilotée par `progress` (0 → 1). */
export default function GlobeStage({ progress }: { progress: MutableRefObject<number> }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return; // le texte de la section se suffit à lui-même
    }
    const still = prefersReduced();
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";

    const scene = new Scene();
    const camera = new PerspectiveCamera(32, 1, 0.1, 30);
    camera.position.z = 5;
    const rig = new Group(); // place et taille à l’écran
    const globe = new Group(); // rotation propre
    rig.add(globe);
    scene.add(rig);

    const time = { value: 0 };
    const garbage: { dispose(): void }[] = [];
    const keep = <T extends { dispose(): void }>(x: T) => (garbage.push(x), x);

    // Masque sombre : cache la face arrière.
    rig.add(new Mesh(keep(new SphereGeometry(0.992, 64, 48)), keep(new MeshBasicMaterial({ color: "#050d1d" }))));
    const air = keep(
      new ShaderMaterial({
        vertexShader: airVertex,
        fragmentShader: airFragment,
        uniforms: { uGlow: { value: 0 } },
        side: BackSide,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      })
    );
    rig.add(new Mesh(keep(new SphereGeometry(1.13, 64, 48)), air));

    const land = keep(
      new ShaderMaterial({
        vertexShader: landVertex,
        fragmentShader: dotFragment,
        uniforms: { uSize: { value: 10 }, uFire: { value: 0 }, uTime: time },
        transparent: true,
        depthWrite: false,
      })
    );
    let alive = true;
    fetch("/geo/land.bin")
      .then((r) => r.arrayBuffer())
      .then((buf) => {
        if (!alive) return;
        const dv = new DataView(buf);
        const n = buf.byteLength / 4;
        const pos = new Float32Array(n * 3);
        const africa = new Float32Array(n);
        const wave = new Float32Array(n);
        const src = new Vector3(...toVec(5, 1));
        const v = new Vector3();
        for (let i = 0; i < n; i++) {
          const a = dv.getInt16(i * 4, true);
          const p = toVec((a >> 1) / 180, dv.getInt16(i * 4 + 2, true) / 180);
          pos.set(p, i * 3);
          africa[i] = a & 1;
          wave[i] = src.angleTo(v.set(...p)) / 0.85;
        }
        const g = keep(new BufferGeometry());
        g.setAttribute("position", new BufferAttribute(pos, 3));
        g.setAttribute("aAfrica", new BufferAttribute(africa, 1));
        g.setAttribute("aWave", new BufferAttribute(wave, 1));
        globe.add(new Points(g, land));
      })
      .catch(() => {});

    const hub = keep(
      new ShaderMaterial({
        vertexShader: hubVertex,
        fragmentShader: hubFragment,
        uniforms: { uSize: { value: 60 }, uOn: { value: 0 }, uTime: time },
        transparent: true,
        depthWrite: false,
      })
    );
    const hg = keep(new BufferGeometry());
    hg.setAttribute("position", new BufferAttribute(new Float32Array(HUBS.flatMap(([a, b]) => toVec(a, b, 1.018))), 3));
    hg.setAttribute("aSeed", new BufferAttribute(new Float32Array(HUBS.map((_, i) => i / HUBS.length)), 1));
    globe.add(new Points(hg, hub));

    const arc = keep(
      new ShaderMaterial({
        vertexShader: arcVertex,
        fragmentShader: arcFragment,
        uniforms: { uGrow: { value: 0 }, uTime: time },
        transparent: true,
        depthWrite: false,
      })
    );
    LINKS.forEach(([h, lat, lon], i) => {
      const a = new Vector3(...toVec(...HUBS[h], 1.012));
      const b = new Vector3(...toVec(lat, lon, 1.004));
      const angle = a.angleTo(b);
      const mid = a.clone().add(b).normalize().multiplyScalar(1 + angle * 0.52);
      const g = keep(new TubeGeometry(new QuadraticBezierCurve3(a, mid, b), 72, 0.0042, 6));
      const count = g.attributes.position.count;
      g.setAttribute("aDelay", new BufferAttribute(new Float32Array(count).fill(i / LINKS.length), 1));
      globe.add(new Mesh(g, arc));
    });

    let wide = true;
    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      wide = w / h > 1.05;
      const k = (h * dpr) / 900;
      land.uniforms.uSize.value = 15.5 * k * (wide ? 1 : 0.62);
      hub.uniforms.uSize.value = 200 * k * (wide ? 1 : 0.6);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    let p = progress.current;
    const stop = loopWhileVisible(el, (t, dt) => {
      p = still ? 0.8 : lerp(p, progress.current, 1 - Math.exp(-dt * 8));
      time.value = still ? 0 : t;

      // 1. L’horizon : la planète, immense, occupe le bas de l’écran.
      // 2. Elle recule et tourne jusqu’à présenter l’Afrique.
      const back = smooth(range(p, 0.05, 0.4));
      const halfW = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
      const size = wide ? 1.13 : Math.min(1.05, halfW * 0.92);
      rig.scale.setScalar(lerp(wide ? 2.5 : 1.9, size, back));
      rig.position.set(lerp(0, wide ? Math.min(halfW * 0.42, halfW - size * 0.92) : 0, back), lerp(wide ? -3.0 : -2.5, wide ? 0 : -0.05, back), 0);
      globe.rotation.y = lerp(-1.75, -0.28, back) + (still ? 0 : Math.sin(t * 0.16) * 0.07) - range(p, 0.5, 1) * 0.16;
      globe.rotation.x = lerp(0.55, 0.1, back);

      const fire = range(p, 0.34, 0.58);
      land.uniforms.uFire.value = fire;
      air.uniforms.uGlow.value = fire;
      hub.uniforms.uOn.value = range(p, 0.48, 0.66);
      arc.uniforms.uGrow.value = clamp(range(p, 0.58, 0.88));
      renderer.render(scene, camera);
    });

    return () => {
      alive = false;
      stop();
      ro.disconnect();
      garbage.forEach((g) => g.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress]);

  return <div ref={host} className="absolute inset-0" aria-hidden />;
}
