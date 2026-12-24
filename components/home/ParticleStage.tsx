"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import {
  BufferAttribute,
  Color,
  Group,
  PerspectiveCamera,
  Points,
  BufferGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";
import { decodeBrain, serviceShapes } from "@/lib/shapes";
import { clamp, lerp, loopWhileVisible, prefersReduced, smooth } from "@/lib/scroll";

const vertex = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec3 aColor;
  attribute float aSeed;
  uniform float uMix, uBrain, uTime, uSize, uIn;
  uniform vec2 uPointer;
  uniform vec3 uCool, uWarm;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Chaque particule part à son heure : la forme se défait puis se refait.
    float t = clamp(uMix * 1.7 - aSeed * 0.7, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 p = mix(aFrom, aTo, t);
    float flight = sin(t * 3.14159);
    float a = aSeed * 43.0 + uTime * 0.6;
    p += flight * 0.34 * vec3(sin(a + p.y * 3.0), cos(a * 1.3 + p.x * 3.0), sin(a * 0.7 + p.z * 4.0));
    p += 0.006 * vec3(sin(uTime + aSeed * 60.0), cos(uTime * 1.1 + aSeed * 90.0), 0.0);

    // Arrivée : le nuage se condense depuis une sphère de poussière.
    float k = clamp(uIn * 1.6 - aSeed * 0.6, 0.0, 1.0);
    k = 1.0 - pow(1.0 - k, 3.0);
    vec3 dust = 2.6 * vec3(sin(aSeed * 912.0), cos(aSeed * 511.0), sin(aSeed * 277.0));
    p = mix(dust, p, k);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;

    // Le curseur écarte les particules, comme un doigt dans l’eau.
    vec2 ndc = clip.xy / clip.w;
    vec2 away = ndc - uPointer;
    float d = length(away);
    ndc += normalize(away + 0.0001) * 0.07 * smoothstep(0.24, 0.0, d);
    clip.xy = ndc * clip.w;

    gl_Position = clip;
    gl_PointSize = uSize * (0.75 + 0.6 * fract(aSeed * 17.0)) * (3.6 / -mv.z) * (1.0 + flight * 0.6);
    vec3 duo = mix(uCool, uWarm, step(0.7, fract(aSeed * 7.31)));
    vColor = mix(duo, aColor, uBrain);
    vAlpha = k * mix(0.45, 0.95, smoothstep(-5.0, -3.4, mv.z));
  }
`;

const fragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float m = smoothstep(0.5, 0.38, d);
    if (m < 0.02) discard;
    gl_FragColor = vec4(vColor, m * vAlpha);
  }
`;

/**
 * Cerveau du logo en particules. `step` va de 0 (cerveau) à 8 (dernier
 * service) ; les valeurs intermédiaires sont les métamorphoses.
 */
export default function ParticleStage({
  step,
  centered = false,
}: {
  step: MutableRefObject<number>;
  /** Forme au centre de son cadre, au lieu de la moitié droite de l’écran. */
  centered?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      el.classList.add("no-gl"); // repli : le cerveau en image
      return;
    }

    const small = window.innerWidth < 768;
    const n = small ? 7000 : 13000;
    const still = prefersReduced();
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%";

    const scene = new Scene();
    const camera = new PerspectiveCamera(38, 1, 0.1, 20);
    camera.position.z = 4.2;
    const group = new Group();
    scene.add(group);

    const uniforms = {
      uMix: { value: 0 },
      uBrain: { value: 1 },
      uTime: { value: 0 },
      uIn: { value: still ? 1 : 0 },
      uSize: { value: 4 },
      uPointer: { value: new Vector2(9, 9) },
      uCool: { value: new Color("#0f62b0").convertLinearToSRGB() },
      uWarm: { value: new Color("#c2500e").convertLinearToSRGB() },
    };
    const material = new ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms,
      transparent: true,
      depthWrite: false,
    });
    const geometry = new BufferGeometry();
    const seeds = new Float32Array(n);
    for (let i = 0; i < n; i++) seeds[i] = (i * 0.61803398875) % 1;
    geometry.setAttribute("aSeed", new BufferAttribute(seeds, 1));

    const shapes: BufferAttribute[] = [];
    let alive = true;
    let current = -1;

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const wide = !centered && w / h > 1.1;
      // Ordinateur : la forme vit dans la moitié droite, le texte à gauche.
      group.position.x = wide ? 0.42 * Math.min(1.9, w / h) : 0;
      group.scale.setScalar(wide ? Math.min(1.02, (w / h) * 0.56) : Math.min(1, (w / h) * 0.92));
      uniforms.uSize.value = (small || centered ? 2.7 : 3.1) * dpr * Math.min(1.25, h / 800 + 0.25);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    fetch("/geo/brain.bin")
      .then((r) => r.arrayBuffer())
      .then((buf) => {
        if (!alive) return;
        const brain = decodeBrain(buf, n);
        shapes.push(new BufferAttribute(brain.pos, 3));
        for (const make of serviceShapes) shapes.push(new BufferAttribute(make(n), 3));
        geometry.setAttribute("position", shapes[0]);
        geometry.setAttribute("aColor", new BufferAttribute(brain.col, 3));
        const pts = new Points(geometry, material);
        pts.frustumCulled = false;
        group.add(pts);
      })
      .catch(() => el.classList.add("no-gl"));

    const aim = new Vector2(9, 9);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      aim.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let s = step.current;
    const stop = loopWhileVisible(el, (t, dt) => {
      if (!shapes.length) return;
      s = still ? step.current : lerp(s, step.current, 1 - Math.exp(-dt * 7));
      const i = Math.min(shapes.length - 2, Math.floor(s));
      if (i !== current) {
        geometry.setAttribute("aFrom", shapes[i]);
        geometry.setAttribute("aTo", shapes[i + 1]);
        current = i;
      }
      // La forme tient la pose, la métamorphose occupe la fin de l’étape.
      const m = smooth(clamp((s - i - 0.35) / 0.65));
      uniforms.uMix.value = m;
      uniforms.uBrain.value = i === 0 ? 1 - m : 0;
      uniforms.uTime.value = still ? 0 : t;
      uniforms.uIn.value = Math.min(1, uniforms.uIn.value + dt * 0.55);
      uniforms.uPointer.value.lerp(aim, 0.12);
      if (!still) {
        group.rotation.y = Math.sin(t * 0.35) * 0.3 + clamp(aim.x, -1, 1) * 0.1;
        group.rotation.x = Math.sin(t * 0.27) * 0.06;
      }
      renderer.render(scene, camera);
    });

    return () => {
      alive = false;
      stop();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [step, centered]);

  return <div ref={host} className="particle-stage absolute inset-0" aria-hidden />;
}
