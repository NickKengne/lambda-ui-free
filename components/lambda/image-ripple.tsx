"use client";

import * as React from "react";
import * as THREE from "three";
import { ThreeStage, loadImage, type Stage, type StageParts } from "@/components/lambda/three-stage";
import { cn } from "@/lib/utils";

export interface ImageRippleProps {
  src: string;
  alt: string;
  /** How much the water bends the picture. */
  strength?: number;
  /** Seconds between two drops that fall by themselves. 0 for none. */
  rain?: number;
  /** Shown over the water, for example a caption. */
  children?: React.ReactNode;
  className?: string;
}

const VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
// Two heights per texel, now and before: the classic wave equation
const SIM = `
varying vec2 vUv; uniform sampler2D uPrev; uniform vec2 uTexel, uFrom, uTo; uniform float uForce, uRadius, uAspect;
float seg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; float k = clamp(dot(p - a, d) / max(dot(d, d), 1e-6), 0.0, 1.0); return length(p - a - d * k); }
void main(){
  vec2 s = texture2D(uPrev, vUv).xy;
  float sum = texture2D(uPrev, vUv + vec2(uTexel.x, 0.0)).x + texture2D(uPrev, vUv - vec2(uTexel.x, 0.0)).x + texture2D(uPrev, vUv + vec2(0.0, uTexel.y)).x + texture2D(uPrev, vUv - vec2(0.0, uTexel.y)).x;
  float next = (sum * 0.5 - s.y) * 0.985;
  vec2 a = vec2(uAspect, 1.0);
  next += uForce * smoothstep(uRadius, 0.0, seg(vUv * a, uFrom * a, uTo * a));
  gl_FragColor = vec4(clamp(next, -2.0, 2.0), s.x, 0.0, 1.0);
}`;
const SHOW = `
varying vec2 vUv; uniform sampler2D uSim, uImage; uniform vec2 uTexel, uCover; uniform float uStrength;
void main(){
  float l = texture2D(uSim, vUv - vec2(uTexel.x, 0.0)).x, r = texture2D(uSim, vUv + vec2(uTexel.x, 0.0)).x;
  float d = texture2D(uSim, vUv - vec2(0.0, uTexel.y)).x, u = texture2D(uSim, vUv + vec2(0.0, uTexel.y)).x;
  vec2 slope = vec2(r - l, u - d) * 1.5;
  vec2 uv = (vUv - 0.5) * uCover + 0.5;
  vec2 bend = slope * uStrength;
  // Red bends a little less than blue, as in real water
  vec3 c = vec3(texture2D(uImage, uv - bend * 0.9).r, texture2D(uImage, uv - bend).g, texture2D(uImage, uv - bend * 1.12).b);
  vec3 n = normalize(vec3(-slope * 2.4, 1.0));
  float light = pow(max(dot(n, normalize(vec3(-0.45, 0.6, 0.62))), 0.0), 26.0) - pow(max(normalize(vec3(-0.45, 0.6, 0.62)).z, 0.0), 26.0);
  gl_FragColor = vec4(c + light * 0.7, 1.0);
}`;

/** A picture under a thin layer of water. The pointer leaves a wake, a click drops a stone. */
export function ImageRipple({ src, alt, strength = 0.12, rain = 4, children, className }: ImageRippleProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const live = React.useRef({ strength, rain });
  live.current = { strength, rain };

  const setup = ({ renderer, size, reduce, redraw }: Stage): StageParts => {
    const scene = new THREE.Scene(), eye = new THREE.Camera(), quad = new THREE.PlaneGeometry(2, 2);
    const target = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
    let now = target(), before = target();
    const texel = new THREE.Vector2();
    const sim = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SIM, depthTest: false, uniforms: { uPrev: { value: null }, uTexel: { value: texel }, uFrom: { value: new THREE.Vector2() }, uTo: { value: new THREE.Vector2() }, uForce: { value: 0 }, uRadius: { value: 0.03 }, uAspect: { value: 1 } } });
    const show = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SHOW, depthTest: false, uniforms: { uSim: { value: null }, uImage: { value: null }, uTexel: { value: texel }, uCover: { value: new THREE.Vector2(1, 1) }, uStrength: { value: 0 } } });
    const mesh = new THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>(quad, sim);
    mesh.frustumCulled = false;
    scene.add(mesh);

    let picture: THREE.Texture | undefined, ratio = 1, alive = true, carry = 0, wait = 1.2;
    const cover = () => { const { w, h } = size(), box = w / h; show.uniforms.uCover.value.set(Math.min(1, box / ratio), Math.min(1, ratio / box)); };
    loadImage(src).then((img) => {
      if (!alive) return;
      // Drawn on a canvas first, so SVG pictures get real pixels
      ratio = (img.naturalWidth || 1) / (img.naturalHeight || 1);
      const c = document.createElement("canvas");
      c.width = Math.min(2048, Math.max(1200, img.naturalWidth)); c.height = Math.round(c.width / ratio);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      picture = new THREE.CanvasTexture(c);
      show.uniforms.uImage.value = picture;
      cover(); redraw();
    }).catch(() => {});

    const last = new THREE.Vector2(-1, -1), drops: { x: number; y: number; force: number; radius: number }[] = [];
    const tap = (e: PointerEvent) => { const r = root.current!.getBoundingClientRect(); drops.push({ x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height, force: 1.1, radius: 0.07 }); };
    const el = root.current!;
    if (!reduce) el.addEventListener("pointerdown", tap);

    const step = (from: THREE.Vector2, to: THREE.Vector2, force: number, radius: number) => {
      const u = sim.uniforms;
      u.uPrev.value = now.texture; u.uFrom.value.copy(from); u.uTo.value.copy(to); u.uForce.value = force; u.uRadius.value = radius;
      mesh.material = sim;
      renderer.setRenderTarget(before); renderer.render(scene, eye); renderer.setRenderTarget(null);
      [now, before] = [before, now];
    };
    const at = new THREE.Vector2();
    return {
      resize: (w, h) => {
        const k = 300 / Math.max(w, h), sw = Math.max(8, Math.round(w * k)), sh = Math.max(8, Math.round(h * k));
        now.setSize(sw, sh); before.setSize(sw, sh);
        texel.set(1 / sw, 1 / sh); sim.uniforms.uAspect.value = w / h;
        cover();
      },
      frame: ({ dt, rawX, rawY, inside }) => {
        if (reduce) return;
        if (live.current.rain && (wait -= dt) < 0) { wait = live.current.rain * (0.6 + Math.random() * 0.8); drops.push({ x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.7, force: 0.8, radius: 0.05 }); }
        at.set(rawX * 0.5 + 0.5, rawY * 0.5 + 0.5);
        const moved = inside && last.x >= 0 ? Math.min(1, at.distanceTo(last) * 14) : 0;
        carry = Math.min(3 / 60, carry + dt);
        let first = true;
        // Same speed on a 60 Hz and a 120 Hz screen
        while (carry >= 1 / 60) {
          carry -= 1 / 60;
          const drop = drops.shift();
          if (drop) { const p = new THREE.Vector2(drop.x, drop.y); step(p, p, drop.force, drop.radius); }
          else step(first && last.x >= 0 ? last : at, at, first ? moved * 0.42 : 0, 0.055);
          if (first) { if (inside) last.copy(at); else last.set(-1, -1); }
          first = false;
        }
      },
      render: () => {
        if (!picture) return;
        show.uniforms.uSim.value = now.texture; show.uniforms.uStrength.value = reduce ? 0 : live.current.strength;
        mesh.material = show;
        renderer.render(scene, eye);
      },
      dispose: () => { alive = false; el.removeEventListener("pointerdown", tap); now.dispose(); before.dispose(); picture?.dispose(); quad.dispose(); sim.dispose(); show.dispose(); },
    };
  };

  return (
    <div ref={root} className={cn("relative isolate aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} draggable={false} className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0"><ThreeStage remake={src} setup={setup} /></div>
      {children && <div className="pointer-events-none absolute inset-0">{children}</div>}
    </div>
  );
}
