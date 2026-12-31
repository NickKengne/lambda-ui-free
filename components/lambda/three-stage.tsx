"use client";

import * as React from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

/** What a scene gets on every frame. */
export interface StageFrame {
  /** Seconds since the start, frozen at 0 with reduced motion. */
  t: number;
  /** Seconds since the last frame, never more than 1/30. */
  dt: number;
  /** Pointer from -1 to 1, y up, eased. */
  x: number;
  y: number;
  /** The same, not eased. */
  rawX: number;
  rawY: number;
  /** The pointer is over the stage. */
  inside: boolean;
}

/** What a scene gets once, to build itself. */
export interface Stage {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** The element the canvas fills. */
  el: HTMLElement;
  /** The visitor asked for less motion: nothing plays by itself, call redraw after a change. */
  reduce: boolean;
  dark: () => boolean;
  /** Size in CSS pixels. */
  size: () => { w: number; h: number };
  /** Draws one frame. Only needed with reduced motion, otherwise frames follow each other. */
  redraw: () => void;
}

export interface StageParts {
  frame?: (f: StageFrame) => void;
  resize?: (w: number, h: number) => void;
  theme?: (dark: boolean) => void;
  /** Replaces the default draw of the scene with its camera. */
  render?: () => void;
  dispose?: () => void;
}

export interface ThreeStageProps {
  /** Builds the scene. Runs again when `remake` changes. */
  setup: (stage: Stage) => StageParts;
  /** Change it to build the scene again. */
  remake?: string | number;
  /** Shown when the browser has no WebGL. */
  fallback?: React.ReactNode;
  className?: string;
}

/** Frees every geometry, material and texture under an object. */
export function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    for (const m of [mesh.material].flat()) {
      if (!m) continue;
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
      m.dispose();
    }
    if (o instanceof THREE.InstancedMesh) o.dispose();
  });
}

/** A three.js canvas that fills its parent. It sleeps off screen, follows the theme and the pointer, and cleans up after itself. */
export function ThreeStage({ setup, remake, fallback, className }: ThreeStageProps) {
  const host = React.useRef<HTMLDivElement>(null);
  const build = React.useRef(setup);
  build.current = setup;
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    const el = host.current;
    if (!el) return;
    // A fresh canvas each time: a context that was given back cannot be used again
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    let renderer: THREE.WebGLRenderer;
    try {
      const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" });
      if (!gl) throw new Error("no webgl");
      renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
    } catch {
      setFailed(true);
      return;
    }
    el.appendChild(canvas);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 10;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = query.matches;
    // A dark band on a light page counts too
    const dark = () => el.closest(".dark") !== null;
    const target = { x: 0, y: 0, inside: false };
    const eased = { x: 0, y: 0 };
    let w = 1, h = 1, raf = 0, queued = 0, last = 0, t = 0, seen = false, gone = false;
    let parts: StageParts = {};

    const draw = (dt: number) => {
      const k = 1 - Math.exp(-dt * 6);
      eased.x += (target.x - eased.x) * k;
      eased.y += (target.y - eased.y) * k;
      parts.frame?.({ t, dt, x: eased.x, y: eased.y, rawX: target.x, rawY: target.y, inside: target.inside });
      if (parts.render) parts.render();
      else renderer.render(scene, camera);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(1 / 30, Math.max(0, (now - last) / 1000));
      last = now;
      t += dt;
      draw(dt);
    };
    const redraw = () => {
      if (!reduce || queued || gone) return;
      queued = requestAnimationFrame(() => { queued = 0; draw(0); });
    };
    parts = build.current({ renderer, scene, camera, el, reduce, dark, size: () => ({ w, h }), redraw });

    const resize = () => {
      w = Math.max(1, el.clientWidth);
      h = Math.max(1, el.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      parts.resize?.(w, h);
      // Setting the size clears the canvas, so draw at once
      draw(0);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
      target.inside = Math.abs(x) <= 1 && Math.abs(y) <= 1;
      target.x = Math.max(-1, Math.min(1, x));
      target.y = Math.max(-1, Math.min(1, y));
    };
    const leave = () => { target.inside = false; };
    const watch = new ResizeObserver(resize);
    const io = new IntersectionObserver(([e]) => {
      if (reduce || e.isIntersecting === seen) return;
      seen = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (seen) { last = performance.now(); raf = requestAnimationFrame(loop); }
    });
    const themes = new MutationObserver(() => { parts.theme?.(dark()); redraw(); });

    parts.theme?.(dark());
    resize();
    watch.observe(el);
    io.observe(el);
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    if (!reduce) {
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
    }
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(queued);
      watch.disconnect(); io.disconnect(); themes.disconnect();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      parts.dispose?.();
      disposeTree(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [remake]);

  return <div ref={host} aria-hidden className={cn("size-full", className)}>{failed && fallback}</div>;
}

/** Height of what the camera sees at depth z. */
export const viewHeight = (camera: THREE.PerspectiveCamera, z = 0) => 2 * Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - z);

/** A photo studio to reflect in metal and glass: a dark room with a few long soft boxes. */
export function studioLight(renderer: THREE.WebGLRenderer, room = 0.16) {
  const set = new THREE.Scene();
  const box = new THREE.BoxGeometry();
  const wall = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(room, room, room * 1.06), side: THREE.BackSide }));
  wall.scale.setScalar(20);
  set.add(wall);
  const panel = (x: number, y: number, z: number, sx: number, sy: number, sz: number, power: number) => {
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power) }));
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    set.add(m);
  };
  panel(0, 9, 2, 12, 0.2, 4, 7);
  panel(-9, 2, 3, 0.2, 9, 2.4, 6);
  panel(9, 0, 4, 0.2, 7, 1.6, 5);
  panel(3, 3, 9.5, 2.2, 7, 0.2, 3.2);
  panel(-5, -3, 9.5, 1, 5, 0.2, 2);
  panel(0, -9, 0, 10, 0.2, 3, 0.8);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(set, 0.02);
  disposeTree(set);
  pmrem.dispose();
  return target.texture;
}

/** A rectangle with round corners, centered on 0. */
export function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A slab with round corners and soft edges, centered on 0. Use detail 1 when there are thousands of them. */
export function slab(w: number, h: number, depth: number, r: number, bevel = 0.02, detail = 4) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), { depth: Math.max(0.001, depth - bevel * 2), bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: detail, curveSegments: detail > 1 ? 10 : 1 });
  g.center();
  return g;
}

/** A flat face with round corners whose picture fills it from edge to edge. */
export function face(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 14);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

/** A canvas to draw on, and the texture that shows it. */
export function drawTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, color = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const texture = new THREE.CanvasTexture(c);
  if (color) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** The font family an element really uses, for canvas text. */
export const fontOf = (el: Element) => getComputedStyle(el).fontFamily || "sans-serif";

/** Red, green and blue of any CSS color, from 0 to 255. Themes write colors in many ways, oklch() too, and a canvas reads them all. */
export function rgbOf(color: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
}

/** A color written with theme variables, as Three.js reads it. The element says which theme it sits in. */
export function themeColor(el: Element, value: string) {
  const probe = document.createElement("span");
  probe.style.color = value;
  el.append(probe);
  const color = rgbOf(getComputedStyle(probe).color);
  probe.remove();
  return `rgb(${color.join(", ")})`;
}

/** Loads a picture. Pictures from another site need CORS headers. */
export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    if (/^https?:/.test(src)) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Turns an SVG of the page into a picture, with the color it inherits. */
export function svgImage(svg: SVGSVGElement, color: string, size = 256) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(size));
  copy.setAttribute("height", String(size));
  copy.removeAttribute("class");
  copy.style.color = color;
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`);
}

/** Drag to turn: follows the hand, then keeps the speed it was let go with. Read `vx` and `vy` on each frame. */
export function dragSpin(el: HTMLElement, onMove: (dx: number, dy: number) => void, onTap?: (e: PointerEvent) => void) {
  const state = { held: false, vx: 0, vy: 0 };
  let px = 0, py = 0, far = 0, at = 0;
  const down = (e: PointerEvent) => { if (e.button) return; state.held = true; state.vx = state.vy = far = 0; px = e.clientX; py = e.clientY; at = e.timeStamp; el.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (!state.held) return;
    const dx = e.clientX - px, dy = e.clientY - py, dt = Math.max(8, e.timeStamp - at) / 1000;
    px = e.clientX; py = e.clientY; at = e.timeStamp;
    far += Math.abs(dx) + Math.abs(dy);
    state.vx += (dx / dt - state.vx) * 0.4;
    state.vy += (dy / dt - state.vy) * 0.4;
    onMove(dx, dy);
  };
  const up = (e: PointerEvent) => {
    if (!state.held) return;
    state.held = false;
    // The hand stopped before letting go: no throw
    if (e.timeStamp - at > 80) state.vx = state.vy = 0;
    if (far < 5 && e.type === "pointerup") onTap?.(e);
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  return { state, stop: () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); } };
}
