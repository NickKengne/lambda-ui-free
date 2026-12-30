"use client";

import * as React from "react";
import * as THREE from "three";
import { ThreeStage, dragSpin, type Stage, type StageParts } from "@/components/lambda/three-stage";
import { cn } from "@/lib/utils";

export type DitherShape = "knot" | "ring" | "sphere" | "gem" | "capsule" | "steps";

export interface DitherObjectProps {
  shape?: DitherShape;
  /** Your own geometry, about 2 units wide. Wins over shape. */
  geometry?: () => THREE.BufferGeometry;
  /** Size of one dot, in pixels. */
  dot?: number;
  /** Turns per minute. */
  speed?: number;
  label?: string;
  className?: string;
}

const SHAPES: Record<DitherShape, () => THREE.BufferGeometry> = {
  knot: () => new THREE.TorusKnotGeometry(0.78, 0.27, 220, 32),
  ring: () => new THREE.TorusGeometry(0.85, 0.36, 48, 120),
  sphere: () => new THREE.SphereGeometry(1.1, 64, 48),
  gem: () => new THREE.IcosahedronGeometry(1.2, 0),
  capsule: () => new THREE.CapsuleGeometry(0.6, 1, 24, 48),
  steps: () => {
    const s = new THREE.Shape();
    s.moveTo(-1, -1);
    for (let i = 0; i < 4; i++) { s.lineTo(1 - i * 0.5, -1 + i * 0.5); s.lineTo(1 - i * 0.5, -0.5 + i * 0.5); }
    s.lineTo(-1, 1);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: false });
    g.center();
    return g;
  },
};

const SHOW = `
uniform sampler2D uShade; uniform vec2 uCells; uniform vec3 uInk; uniform float uDark; varying vec2 vUv;
float bayer(vec2 p){
  float m = 0.0, k = 0.25;
  for (int i = 0; i < 3; i++) { vec2 b = mod(p, 2.0); m += k * (b.y > 0.5 ? (b.x > 0.5 ? 1.0 : 3.0) : (b.x > 0.5 ? 2.0 : 0.0)); p = floor(p / 2.0); k *= 0.25; }
  return m + 0.0078;
}
void main(){
  vec2 cell = floor(vUv * uCells);
  vec4 s = texture2D(uShade, (cell + 0.5) / uCells);
  if (s.a < 0.5) discard;
  // On paper the ink draws the shade, on black it draws the light
  float ink = mix(1.0 - s.r * 0.94, s.r, uDark);
  if (ink < bayer(cell)) discard;
  gl_FragColor = vec4(uInk, 1.0);
}`;

/** A solid object drawn with nothing but dots of the text color, like an early Macintosh. Drag to turn it. */
export function DitherObject({ shape = "knot", geometry, dot = 3, speed = 4, label, className }: DitherObjectProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const live = React.useRef({ speed });
  live.current = { speed };

  const setup = ({ renderer, scene, camera, el, reduce, redraw }: Stage): StageParts => {
    camera.position.z = 5.4;
    const mesh = new THREE.Mesh((geometry ?? SHAPES[shape])(), new THREE.ShaderMaterial({
      vertexShader: "varying vec3 vN, vP; void main(){ vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }",
      fragmentShader: `varying vec3 vN, vP; uniform vec3 uLight; void main(){
        vec3 n = normalize(vN), l = normalize(uLight), v = normalize(-vP);
        float d = max(dot(n, l), 0.0), s = pow(max(dot(n, normalize(l + v)), 0.0), 28.0), rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        gl_FragColor = vec4(vec3(clamp(0.05 + d * 0.72 + s * 0.6 + rim * 0.16, 0.0, 1.0)), 1.0); }`,
      uniforms: { uLight: { value: new THREE.Vector3(-0.6, 0.9, 0.8) } },
    }));
    mesh.rotation.set(0.5, 0.6, 0);
    scene.add(mesh);
    const shade = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const show = new THREE.ShaderMaterial({ transparent: true, depthTest: false, fragmentShader: SHOW, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", uniforms: { uShade: { value: shade.texture }, uCells: { value: new THREE.Vector2(1, 1) }, uInk: { value: new THREE.Color() }, uDark: { value: 0 } } });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), show), flat = new THREE.Scene(), eye = new THREE.Camera();
    quad.frustumCulled = false;
    flat.add(quad);

    const turn = new THREE.Quaternion(), axis = new THREE.Vector3();
    const spin = (ax: number, ay: number) => { const a = Math.hypot(ax, ay); if (a > 1e-5) mesh.quaternion.premultiply(turn.setFromAxisAngle(axis.set(ax / a, ay / a, 0), a)); };
    const drag = dragSpin(root.current!, (dx, dy) => { spin(dy * 0.01, dx * 0.01); redraw(); });
    return {
      theme: (dark) => {
        const c = getComputedStyle(el).color.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
        show.uniforms.uInk.value.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.LinearSRGBColorSpace);
        show.uniforms.uDark.value = dark ? 1 : 0;
      },
      resize: (w, h) => {
        const cw = Math.max(1, Math.floor(w / dot)), ch = Math.max(1, Math.floor(h / dot));
        shade.setSize(cw, ch); show.uniforms.uCells.value.set(cw, ch);
        camera.position.z = w < h ? (5.4 * h) / w : 5.4;
      },
      frame: ({ dt, x, y }) => {
        const s = drag.state;
        if (!s.held) { const f = Math.exp(-dt * 1.8); s.vx *= f; s.vy *= f; if (!reduce) spin(s.vy * 0.01 * dt + 0.12 * dt, s.vx * 0.01 * dt + (live.current.speed / 60) * Math.PI * 2 * dt); }
        (mesh.material as THREE.ShaderMaterial).uniforms.uLight.value.set(-0.6 + x * 1.4, 0.9 + y, 0.8);
      },
      render: () => { renderer.setRenderTarget(shade); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(flat, eye); },
      dispose: () => { drag.stop(); shade.dispose(); quad.geometry.dispose(); show.dispose(); },
    };
  };

  return <div ref={root} role={label ? "img" : undefined} aria-label={label} className={cn("aspect-square w-full cursor-grab touch-pan-y select-none text-foreground active:cursor-grabbing", className)}><ThreeStage remake={`${shape}|${dot}|${geometry ? "own" : ""}`} setup={setup} /></div>;
}
