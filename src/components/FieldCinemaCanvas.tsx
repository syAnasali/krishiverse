"use client";

import { useEffect, useRef } from "react";
import type { CropSlug } from "@/lib/schemas";

export const REEL_CROPS: CropSlug[] = [
  "wheat",
  "rice",
  "cotton",
  "chickpea",
  "tomato",
];

const SCENE_DURATION = 5.4; // seconds per crop
const FADE_DURATION = 1.1; // smooth cross-fade overlap

function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface PlantSeed {
  xNorm: number;
  depth: number;
  height: number;
  lean: number;
  phase: number;
  scale: number;
  hueJitter: number;
  bending: number;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

interface FieldCinemaCanvasProps {
  paused?: boolean;
  activeScene: number;
  onSceneChange: (nextIndex: number) => void;
  onProgress?: (frac: number) => void;
}

/**
 * Full-bleed 60fps HTML5 canvas cinema reel continuously cycling across all 5 crops:
 * Wheat -> Rice Paddy -> Cotton -> Chickpea -> Tomato.
 * Each scene carries its own sky palette, atmosphere, particles, botanical physics,
 * and interactive pointer breeze response.
 */
export function FieldCinemaCanvas({
  paused = false,
  activeScene,
  onSceneChange,
  onProgress,
}: FieldCinemaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const pausedRef = useRef(paused);
  const sceneRef = useRef(activeScene);
  const sceneTimerRef = useRef(0);
  const prevSceneRef = useRef<number | null>(null);
  const fadeRef = useRef(1);
  const onSceneChangeRef = useRef(onSceneChange);
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    onSceneChangeRef.current = onSceneChange;
    onProgressRef.current = onProgress;
  }, [onSceneChange, onProgress]);

  useEffect(() => {
    if (activeScene !== sceneRef.current) {
      prevSceneRef.current = sceneRef.current;
      sceneRef.current = activeScene;
      sceneTimerRef.current = 0;
      fadeRef.current = 0;
    }
  }, [activeScene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const rand = seeded(20261230);
    const makePlants = (count: number): PlantSeed[] => {
      const list: PlantSeed[] = [];
      for (let i = 0; i < count; i += 1) {
        const roll = i / count;
        const depth =
          roll < 0.4 ? rand() * 0.36 : roll < 0.75 ? 0.36 + rand() * 0.34 : 0.7 + rand() * 0.3;
        list.push({
          xNorm: rand() * 1.12 - 0.06,
          depth,
          height: 0.65 + rand() * 0.48,
          lean: (rand() - 0.48) * 0.14,
          phase: rand() * Math.PI * 2,
          scale: 0.75 + rand() * 0.55,
          hueJitter: (rand() - 0.5) * 14,
          bending: 0,
        });
      }
      return list.sort((a, b) => a.depth - b.depth);
    };

    const wheatPlants = makePlants(220);
    const ricePlants = makePlants(175);
    const cottonPlants = makePlants(42);
    const chickpeaPlants = makePlants(95);
    const tomatoPlants = makePlants(26);

    const particles: Particle[] = Array.from({ length: 48 }, () => ({
      x: rand(),
      y: 0.1 + rand() * 0.85,
      r: 1 + rand() * 2.4,
      vx: 0.005 + rand() * 0.012,
      vy: -(0.003 + rand() * 0.007),
      alpha: 0.22 + rand() * 0.52,
      phase: rand() * Math.PI * 2,
    }));

    const ripples = Array.from({ length: 14 }, () => ({
      x: rand(),
      y: 0.56 + rand() * 0.38,
      phase: rand() * 6,
      size: 16 + rand() * 34,
    }));

    const birds = Array.from({ length: 5 }, (_, idx) => ({
      x: 0.18 + idx * 0.16 + rand() * 0.06,
      y: 0.16 + rand() * 0.13,
      speed: 0.009 + rand() * 0.008,
      scale: 0.55 + rand() * 0.55,
      wingPhase: rand() * Math.PI * 2,
    }));

    let width = 1280;
    let height = 680;

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(280, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    function handleMove(event: PointerEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        active: true,
      };
    }

    function handleLeave() {
      pointerRef.current.active = false;
    }

    const parent = canvas.parentElement;
    parent?.addEventListener("pointermove", handleMove);
    parent?.addEventListener("pointerleave", handleLeave);

    function drawSunAndRays(
      c: CanvasRenderingContext2D,
      sunX: number,
      sunY: number,
      rgbCore: string,
      rgbGlow: string,
      timeSec: number,
      intensity = 1
    ) {
      const halo = c.createRadialGradient(
        sunX,
        sunY,
        8,
        sunX,
        sunY,
        Math.max(width, height) * 0.58
      );
      halo.addColorStop(0, `rgba(${rgbCore}, ${0.9 * intensity})`);
      halo.addColorStop(0.14, `rgba(${rgbGlow}, ${0.46 * intensity})`);
      halo.addColorStop(0.42, `rgba(${rgbGlow}, ${0.14 * intensity})`);
      halo.addColorStop(1, `rgba(${rgbGlow}, 0)`);
      c.fillStyle = halo;
      c.fillRect(0, 0, width, height);

      // Feathered volumetric glow streaks (soft radial falloff, zero hard polygon edges)
      c.save();
      c.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i += 1) {
        const sway = Math.sin(timeSec * 0.22 + i * 1.5) * 32;
        const bx = sunX - width * (0.1 + i * 0.14) + sway;
        const by = sunY + height * (0.18 + i * 0.1);
        const rx = width * (0.28 + i * 0.06);
        const ry = height * 0.12;
        const beam = c.createRadialGradient(bx, by, 10, bx, by, rx);
        beam.addColorStop(0, `rgba(${rgbCore}, ${0.085 * intensity})`);
        beam.addColorStop(0.55, `rgba(${rgbGlow}, ${0.03 * intensity})`);
        beam.addColorStop(1, `rgba(${rgbGlow}, 0)`);
        c.fillStyle = beam;
        c.save();
        c.translate(bx, by);
        c.rotate(-0.42);
        c.scale(1, ry / rx);
        c.beginPath();
        c.arc(0, 0, rx, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      c.restore();
    }

    function updateBend(p: PlantSeed, tipX: number, tipY: number, dt: number) {
      const ptr = pointerRef.current;
      let target = 0;
      if (ptr.active && p.depth > 0.25) {
        const dx = tipX - ptr.x;
        const dy = tipY - ptr.y;
        const dist = Math.hypot(dx, dy);
        const radius = 120 + p.depth * 45;
        if (dist < radius) {
          target = (1 - dist / radius) * 0.42 * (dx >= 0 ? 1 : -1);
        }
      }
      p.bending += (target - p.bending) * Math.min(1, dt * 6.5);
    }

    function drawWheat(c: CanvasRenderingContext2D, t: number, dt: number) {
      const isNarrow = width < 640;
      const horizonY = isNarrow ? height * 0.46 : height * 0.52;
      const sunX = isNarrow ? width * 0.68 : width * 0.78;
      const sunY = isNarrow ? height * 0.22 : height * 0.3;

      const sky = c.createLinearGradient(0, 0, width * 0.9, horizonY + height * 0.16);
      sky.addColorStop(0, "#102119");
      sky.addColorStop(0.32, "#1f3a29");
      sky.addColorStop(0.64, "#59603c");
      sky.addColorStop(0.86, "#ae7f40");
      sky.addColorStop(1, "#e1aa59");
      c.fillStyle = sky;
      c.fillRect(0, 0, width, height);

      drawSunAndRays(c, sunX, sunY, "255,241,196", "242,190,98", t, 1);

      // Birds
      c.save();
      c.strokeStyle = "rgba(28,36,24,0.55)";
      c.lineWidth = 1.4;
      for (const b of birds) {
        const bx = (((b.x + t * b.speed) % 1.2) - 0.1) * width;
        const by = b.y * height + Math.sin(t * 0.75 + b.wingPhase) * 6;
        const flap = Math.sin(t * 4.5 + b.wingPhase) * 4.5 * b.scale;
        const span = 10 * b.scale;
        c.beginPath();
        c.moveTo(bx - span, by - flap);
        c.quadraticCurveTo(bx - span * 0.45, by - 4 * b.scale, bx, by);
        c.quadraticCurveTo(bx + span * 0.45, by - 4 * b.scale, bx + span, by - flap);
        c.stroke();
      }
      c.restore();

      // Horizon ridge + ground
      c.fillStyle = "#223b2c";
      c.beginPath();
      c.moveTo(0, horizonY);
      c.quadraticCurveTo(width * 0.25, horizonY - 38, width * 0.55, horizonY - 12);
      c.quadraticCurveTo(width * 0.82, horizonY + 12, width, horizonY - 24);
      c.lineTo(width, height);
      c.lineTo(0, height);
      c.closePath();
      c.fill();

      const ground = c.createLinearGradient(0, horizonY, 0, height);
      ground.addColorStop(0, "#43502b");
      ground.addColorStop(0.35, "#4c4a24");
      ground.addColorStop(1, "#162115");
      c.fillStyle = ground;
      c.fillRect(0, horizonY + 8, width, height - horizonY);

      // Wheat stalks
      for (const s of wheatPlants) {
        const bx = s.xNorm * width;
        const by = horizonY + 34 + Math.pow(s.depth, 1.15) * (height - horizonY + 12);
        const h = (height * 0.16 + s.depth * height * 0.3) * s.height;
        const gust = Math.sin(t * 1.45 - s.xNorm * 5.2 + s.depth) * 0.5 + 0.5;
        const breeze = s.lean + 0.06 + gust * (0.17 + s.depth * 0.14);
        updateBend(s, bx + Math.sin(breeze) * h, by - h * 0.85, dt);
        const ang = breeze + s.bending;
        const cx = bx + ang * h * 0.38;
        const cy = by - h * 0.56;
        const tx = bx + Math.sin(ang) * h;
        const ty = by - Math.cos(ang * 0.72) * h;
        const light = 29 + s.depth * 30 + gust * 11;
        const hue = 40 + s.hueJitter * 0.35;

        c.strokeStyle = `hsla(${hue}, ${44 + s.depth * 22}%, ${light}%, ${0.6 + s.depth * 0.38})`;
        c.lineWidth = 1 + s.depth * 2.1;
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo(cx, cy, tx, ty);
        c.stroke();

        c.fillStyle = `hsla(${hue + 3}, ${62 + s.depth * 18}%, ${Math.min(80, light + 16)}%, ${0.75 + s.depth * 0.25})`;
        const earAng = Math.atan2(ty - cy, tx - cx);
        const earCount = s.depth > 0.6 ? 6 : 4;
        for (let k = 0; k < earCount; k += 1) {
          const frac = 0.74 + (k / earCount) * 0.26;
          const inv = 1 - frac;
          const ex = inv * inv * bx + 2 * inv * frac * cx + frac * frac * tx;
          const ey = inv * inv * by + 2 * inv * frac * cy + frac * frac * ty;
          const side = k % 2 === 0 ? 1 : -1;
          c.save();
          c.translate(ex + side * (1.2 + s.depth * 1.4), ey);
          c.rotate(earAng + side * 0.52);
          c.beginPath();
          c.ellipse(0, 0, 3.2 + s.depth * 4.8, 1.4 + s.depth * 1.8, 0, 0, Math.PI * 2);
          c.fill();
          c.restore();
        }
      }

      // Golden pollen motes
      c.save();
      c.globalCompositeOperation = "screen";
      for (const m of particles) {
        const mx = (((m.x + t * m.vx) % 1.04) - 0.02) * width;
        const my = ((m.y + t * m.vy + 10) % 0.92 + 0.04) * height + Math.sin(t + m.phase) * 7;
        c.fillStyle = `rgba(255,232,166,${m.alpha * (0.55 + Math.sin(t * 2 + m.phase) * 0.45)})`;
        c.beginPath();
        c.arc(mx, my, m.r, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    function drawRice(c: CanvasRenderingContext2D, t: number, dt: number) {
      const horizonY = height * 0.48;
      const sky = c.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, "#102826");
      sky.addColorStop(0.36, "#1f4b44");
      sky.addColorStop(0.5, "#6b9687");
      sky.addColorStop(0.56, "#2c5f50");
      sky.addColorStop(1, "#122b23");
      c.fillStyle = sky;
      c.fillRect(0, 0, width, height);

      drawSunAndRays(c, width * 0.72, height * 0.28, "232,250,242", "158,214,194", t, 0.85);

      // Terraced reflective paddy water bands
      const waterGrad = c.createLinearGradient(0, horizonY, 0, height);
      waterGrad.addColorStop(0, "rgba(176, 224, 210, 0.26)");
      waterGrad.addColorStop(0.4, "rgba(52, 118, 96, 0.34)");
      waterGrad.addColorStop(1, "rgba(14, 42, 34, 0.65)");
      c.fillStyle = waterGrad;
      c.fillRect(0, horizonY, width, height - horizonY);

      // Expanding water ripples
      c.strokeStyle = "rgba(218, 246, 236, 0.36)";
      c.lineWidth = 1.2;
      for (const rp of ripples) {
        const life = (t * 0.65 + rp.phase) % 1;
        const rx = rp.x * width;
        const ry = rp.y * height;
        c.globalAlpha = (1 - life) * 0.55;
        c.beginPath();
        c.ellipse(rx, ry, rp.size * (0.25 + life * 1.1), rp.size * 0.14 * (0.25 + life * 1.1), 0, 0, Math.PI * 2);
        c.stroke();
      }
      c.globalAlpha = 1;

      // Emerald paddy blades + drooping golden panicles
      for (const s of ricePlants) {
        const bx = s.xNorm * width;
        const by = horizonY + 26 + Math.pow(s.depth, 1.1) * (height - horizonY + 20);
        const h = (height * 0.18 + s.depth * height * 0.28) * s.height;
        const wave = Math.sin(t * 1.65 - s.xNorm * 6 + s.phase) * 0.16;
        updateBend(s, bx + wave * h, by - h * 0.8, dt);
        const ang = s.lean + wave + s.bending;
        const tx = bx + Math.sin(ang) * h;
        const ty = by - Math.cos(ang * 0.7) * h;
        const cx = bx + ang * h * 0.4;
        const cy = by - h * 0.52;

        c.strokeStyle = `hsla(${142 + s.hueJitter * 0.4}, ${46 + s.depth * 18}%, ${28 + s.depth * 26}%, ${0.68 + s.depth * 0.3})`;
        c.lineWidth = 1.1 + s.depth * 1.9;
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo(cx, cy, tx, ty);
        c.stroke();

        // Drooping golden grain tip on taller rice stalks
        if (s.depth > 0.32) {
          c.strokeStyle = `hsla(46, 68%, ${58 + s.depth * 16}%, ${0.58 + s.depth * 0.32})`;
          c.lineWidth = 1.8 + s.depth * 1.5;
          c.beginPath();
          c.moveTo(tx, ty);
          c.quadraticCurveTo(tx + 12 + s.depth * 12, ty + 6, tx + 16 + s.depth * 16, ty + 24 + s.depth * 14);
          c.stroke();
        }
      }

      // Soft monsoon drizzle streaks
      c.save();
      c.strokeStyle = "rgba(220, 245, 236, 0.2)";
      c.lineWidth = 1;
      for (let i = 0; i < 36; i += 1) {
        const px = ((i * 89 + t * -140) % (width + 100) + width + 100) % (width + 100) - 50;
        const py = ((i * 137 + t * 520) % (height + 80)) - 40;
        c.beginPath();
        c.moveTo(px, py);
        c.lineTo(px - 6, py + 22);
        c.stroke();
      }
      c.restore();
    }

    function drawCotton(c: CanvasRenderingContext2D, t: number, dt: number) {
      const horizonY = height * 0.56;
      const sky = c.createLinearGradient(0, 0, width * 0.85, height);
      sky.addColorStop(0, "#1c1c19");
      sky.addColorStop(0.38, "#3e3329");
      sky.addColorStop(0.68, "#8c6544");
      sky.addColorStop(1, "#cfa070");
      c.fillStyle = sky;
      c.fillRect(0, 0, width, height);

      drawSunAndRays(c, width * 0.8, height * 0.34, "255,235,204", "224,158,104", t, 0.92);

      // Rich dark black cotton (regur) soil
      const soil = c.createLinearGradient(0, horizonY, 0, height);
      soil.addColorStop(0, "#332a23");
      soil.addColorStop(1, "#181411");
      c.fillStyle = soil;
      c.beginPath();
      c.moveTo(0, horizonY);
      c.quadraticCurveTo(width * 0.4, horizonY - 18, width, horizonY + 8);
      c.lineTo(width, height);
      c.lineTo(0, height);
      c.closePath();
      c.fill();

      // Cotton shrubs with luminous white bolls
      for (const p of cottonPlants) {
        const bx = p.xNorm * width;
        const by = horizonY + 28 + Math.pow(p.depth, 1.15) * (height - horizonY);
        const h = (height * 0.17 + p.depth * height * 0.25) * p.height;
        const sway = Math.sin(t * 1.15 + p.phase) * 0.08;
        updateBend(p, bx + sway * h, by - h, dt);
        const ang = p.lean + sway + p.bending;
        const tx = bx + Math.sin(ang) * h;
        const ty = by - h;

        // Woody stem + two side branches
        c.strokeStyle = `rgba(74, 58, 44, ${0.7 + p.depth * 0.3})`;
        c.lineWidth = 2 + p.depth * 3;
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo(bx + ang * h * 0.4, by - h * 0.5, tx, ty);
        c.stroke();

        const leftX = tx - (18 + p.depth * 24) * p.scale;
        const rightX = tx + (18 + p.depth * 24) * p.scale;
        c.lineWidth = 1.4 + p.depth * 2;
        c.beginPath();
        c.moveTo(bx + (tx - bx) * 0.55, by - h * 0.52);
        c.lineTo(leftX, ty + h * 0.18);
        c.moveTo(bx + (tx - bx) * 0.6, by - h * 0.58);
        c.lineTo(rightX, ty + h * 0.14);
        c.stroke();

        // Deep green leaves
        c.fillStyle = `rgba(42, 78, 52, ${0.72 + p.depth * 0.25})`;
        const lr = 8 + p.depth * 14;
        c.beginPath();
        c.ellipse(leftX - lr * 0.2, ty + h * 0.24, lr, lr * 0.52, -0.4, 0, Math.PI * 2);
        c.ellipse(rightX + lr * 0.2, ty + h * 0.2, lr, lr * 0.52, 0.4, 0, Math.PI * 2);
        c.fill();

        // Fluffy cotton bolls (3 clusters per plant)
        const br = 5.5 + p.depth * 9.5;
        const drawBoll = (cx: number, cy: number, sMul: number) => {
          const r = br * sMul * (1 + Math.sin(t * 1.4 + p.phase) * 0.035);
          c.fillStyle = "rgba(86,66,48,0.85)";
          c.beginPath();
          c.arc(cx, cy + r * 0.65, r * 0.62, 0, Math.PI);
          c.fill();
          c.fillStyle = `rgba(250, 246, 238, ${0.84 + p.depth * 0.16})`;
          c.beginPath();
          c.arc(cx - r * 0.48, cy, r * 0.68, 0, Math.PI * 2);
          c.arc(cx + r * 0.48, cy, r * 0.68, 0, Math.PI * 2);
          c.arc(cx, cy - r * 0.45, r * 0.78, 0, Math.PI * 2);
          c.fill();
        };
        drawBoll(tx, ty, 1.1);
        drawBoll(leftX, ty + h * 0.14, 0.85);
        drawBoll(rightX, ty + h * 0.1, 0.9);
      }

      // Drifting white cotton lint wisps
      c.save();
      for (const m of particles) {
        const mx = (((m.x + t * m.vx * 1.5) % 1.08) - 0.04) * width;
        const my = ((m.y + t * -0.008 + 10) % 0.9 + 0.05) * height + Math.sin(t * 1.5 + m.phase) * 14;
        c.fillStyle = `rgba(255, 250, 240, ${m.alpha * 0.6})`;
        c.beginPath();
        c.ellipse(mx, my, m.r * 1.9, m.r * 1.2, t * 0.4 + m.phase, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    function drawChickpea(c: CanvasRenderingContext2D, t: number, dt: number) {
      const horizonY = height * 0.54;
      const sky = c.createLinearGradient(0, 0, width, height);
      sky.addColorStop(0, "#192b24");
      sky.addColorStop(0.45, "#334d3f");
      sky.addColorStop(0.78, "#948f71");
      sky.addColorStop(1, "#e2c79d");
      c.fillStyle = sky;
      c.fillRect(0, 0, width, height);

      drawSunAndRays(c, width * 0.74, height * 0.32, "255,238,214", "225,192,146", t, 0.9);

      const soil = c.createLinearGradient(0, horizonY, 0, height);
      soil.addColorStop(0, "#4b4b31");
      soil.addColorStop(0.45, "#343b24");
      soil.addColorStop(1, "#182014");
      c.fillStyle = soil;
      c.fillRect(0, horizonY, width, height - horizonY);

      // Bushy green chickpea stems bearing plump green pods
      for (const p of chickpeaPlants) {
        const bx = p.xNorm * width;
        const by = horizonY + 26 + Math.pow(p.depth, 1.15) * (height - horizonY);
        const h = (height * 0.12 + p.depth * height * 0.2) * p.height;
        const sway = Math.sin(t * 1.35 + p.phase) * 0.09;
        updateBend(p, bx + sway * h, by - h, dt);
        const ang = p.lean + sway + p.bending;
        const tx = bx + Math.sin(ang) * h;
        const ty = by - h;

        c.strokeStyle = `hsla(${106 + p.hueJitter * 0.4}, 34%, ${28 + p.depth * 22}%, ${0.65 + p.depth * 0.32})`;
        c.lineWidth = 1.6 + p.depth * 2;
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo(bx + ang * h * 0.4, by - h * 0.5, tx, ty);
        c.stroke();

        // Compound delicate leaflets
        c.fillStyle = `hsla(${108 + p.hueJitter * 0.4}, 38%, ${34 + p.depth * 22}%, ${0.72 + p.depth * 0.25})`;
        const lr = 4 + p.depth * 6;
        for (let k = 0; k < 3; k += 1) {
          const ly = by - h * (0.4 + k * 0.22);
          const lx = bx + (tx - bx) * (0.4 + k * 0.22);
          c.beginPath();
          c.ellipse(lx - lr * 1.1, ly, lr, lr * 0.48, -0.4, 0, Math.PI * 2);
          c.ellipse(lx + lr * 1.1, ly, lr, lr * 0.48, 0.4, 0, Math.PI * 2);
          c.fill();
        }

        // Plump backlit chickpea pods
        c.fillStyle = `hsla(88, 48%, ${50 + p.depth * 18}%, ${0.78 + p.depth * 0.2})`;
        const pr = 3.2 + p.depth * 5.2;
        c.beginPath();
        c.ellipse(tx - pr * 0.9, ty + pr * 0.8, pr * 1.25, pr * 0.8, 0.35, 0, Math.PI * 2);
        c.ellipse(tx + pr * 0.9, ty + pr * 0.4, pr * 1.2, pr * 0.78, -0.35, 0, Math.PI * 2);
        c.fill();
      }

      // Cool morning dew mist rising softly
      const mist = c.createLinearGradient(0, horizonY - 24, 0, horizonY + 110);
      mist.addColorStop(0, "rgba(235, 240, 224, 0)");
      mist.addColorStop(0.5, "rgba(235, 240, 224, 0.22)");
      mist.addColorStop(1, "rgba(235, 240, 224, 0)");
      c.fillStyle = mist;
      c.fillRect(0, horizonY - 24, width, 134);
    }

    function drawTomato(c: CanvasRenderingContext2D, t: number, dt: number) {
      const horizonY = height * 0.46;
      const sky = c.createLinearGradient(0, 0, width, height);
      sky.addColorStop(0, "#1c2e21");
      sky.addColorStop(0.45, "#365037");
      sky.addColorStop(0.8, "#8c6943");
      sky.addColorStop(1, "#d8a06a");
      c.fillStyle = sky;
      c.fillRect(0, 0, width, height);

      drawSunAndRays(c, width * 0.76, height * 0.26, "255,235,198", "242,182,110", t, 0.92);

      const earth = c.createLinearGradient(0, horizonY, 0, height);
      earth.addColorStop(0, "#2f4024");
      earth.addColorStop(1, "#182214");
      c.fillStyle = earth;
      c.fillRect(0, horizonY, width, height - horizonY);

      // Staked vine rows bearing glowing crimson & breaker-pink tomatoes
      for (const p of tomatoPlants) {
        const bx = p.xNorm * width;
        const by = horizonY + 42 + Math.pow(p.depth, 1.08) * (height - horizonY);
        const h = (height * 0.28 + p.depth * height * 0.34) * p.height;
        const sway = Math.sin(t * 1.1 + p.phase) * 0.04;
        updateBend(p, bx + sway * h, by - h * 0.7, dt);
        const ang = sway + p.bending * 0.45;
        const tx = bx + Math.sin(ang) * h * 0.5;
        const ty = by - h;

        // Bamboo trellis stake
        c.strokeStyle = `rgba(116, 86, 56, ${0.42 + p.depth * 0.38})`;
        c.lineWidth = 2.5 + p.depth * 4;
        c.beginPath();
        c.moveTo(bx, by);
        c.lineTo(bx + ang * 18, ty - 8);
        c.stroke();

        // Lush dark vine canopy leaves
        c.fillStyle = `hsla(${132 + p.hueJitter * 0.4}, 42%, ${22 + p.depth * 18}%, ${0.8 + p.depth * 0.2})`;
        const lr = 16 + p.depth * 24;
        for (let k = 0; k < 4; k += 1) {
          const ly = by - h * (0.25 + k * 0.2);
          const lx = bx + (k % 2 === 0 ? -1 : 1) * lr * 0.45;
          c.beginPath();
          c.ellipse(lx, ly, lr, lr * 0.55, k % 2 === 0 ? -0.35 : 0.35, 0, Math.PI * 2);
          c.fill();
        }

        // Glossy crimson & pink-breaker tomato clusters
        const tr = 7 + p.depth * 12;
        const spots = [
          { dx: -tr * 0.9, dy: -h * 0.52, hue: 6 },
          { dx: tr * 0.8, dy: -h * 0.4, hue: 10 },
          { dx: -tr * 0.2, dy: -h * 0.72, hue: 18 },
        ];
        for (const sp of spots) {
          const fx = bx + (tx - bx) * 0.5 + sp.dx;
          const fy = by + sp.dy;
          const r = tr * (sp.hue === 18 ? 0.8 : 1);
          const fg = c.createRadialGradient(fx - r * 0.3, fy - r * 0.3, r * 0.1, fx, fy, r);
          fg.addColorStop(0, `hsla(${sp.hue + 4}, 88%, 70%, ${0.95})`);
          fg.addColorStop(0.55, `hsla(${sp.hue}, 76%, 46%, ${0.95})`);
          fg.addColorStop(1, `hsla(${sp.hue - 4}, 72%, 26%, ${0.95})`);
          c.fillStyle = fg;
          c.beginPath();
          c.arc(fx, fy, r, 0, Math.PI * 2);
          c.fill();

          // Morning dew highlight glint
          const glint = 0.4 + Math.sin(t * 2 + p.phase + sp.dx) * 0.35;
          c.fillStyle = `rgba(255,244,236,${glint})`;
          c.beginPath();
          c.arc(fx - r * 0.34, fy - r * 0.32, r * 0.22, 0, Math.PI * 2);
          c.fill();
        }
      }

      // Warm golden pollen motes
      c.save();
      c.globalCompositeOperation = "screen";
      for (const m of particles.slice(0, 28)) {
        const mx = (((m.x + t * m.vx * 0.8) % 1.04) - 0.02) * width;
        const my = ((m.y + t * m.vy + 10) % 0.9 + 0.05) * height;
        c.fillStyle = `rgba(255,232,188,${m.alpha * 0.55})`;
        c.beginPath();
        c.arc(mx, my, m.r, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    function drawSceneByIndex(idx: number, t: number, dt: number) {
      if (idx === 0) drawWheat(ctx!, t, dt);
      else if (idx === 1) drawRice(ctx!, t, dt);
      else if (idx === 2) drawCotton(ctx!, t, dt);
      else if (idx === 3) drawChickpea(ctx!, t, dt);
      else drawTomato(ctx!, t, dt);
    }

    function applyReadabilityScrim() {
      if (!ctx) return;
      const isNarrow = width < 640;
      if (isNarrow) {
        const g = ctx.createLinearGradient(0, 0, 0, height);
        g.addColorStop(0, "rgba(12, 22, 16, 0.44)");
        g.addColorStop(0.5, "rgba(12, 22, 16, 0.36)");
        g.addColorStop(1, "rgba(10, 18, 13, 0.65)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      } else {
        const g = ctx.createLinearGradient(0, 0, width * 0.72, 0);
        g.addColorStop(0, "rgba(10, 19, 14, 0.7)");
        g.addColorStop(0.45, "rgba(12, 22, 16, 0.32)");
        g.addColorStop(0.85, "rgba(12, 22, 16, 0.05)");
        g.addColorStop(1, "rgba(12, 22, 16, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);

        const bottom = ctx.createLinearGradient(0, height * 0.72, 0, height);
        bottom.addColorStop(0, "rgba(10, 18, 13, 0)");
        bottom.addColorStop(1, "rgba(10, 18, 13, 0.52)");
        ctx.fillStyle = bottom;
        ctx.fillRect(0, height * 0.72, width, height * 0.28);
      }
    }

    let rafId = 0;
    let simTime = 0;
    let lastNow = performance.now();
    let lastReportedProg = -1;

    function loop(now: number) {
      if (!ctx) return;
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (!pausedRef.current && !reduceMotion) {
        simTime += dt;
        sceneTimerRef.current += dt;
        fadeRef.current = Math.min(1, fadeRef.current + dt / FADE_DURATION);

        if (sceneTimerRef.current >= SCENE_DURATION) {
          prevSceneRef.current = sceneRef.current;
          const next = (sceneRef.current + 1) % REEL_CROPS.length;
          sceneRef.current = next;
          sceneTimerRef.current = 0;
          fadeRef.current = 0;
          onSceneChangeRef.current(next);
        }

        const prog = Math.min(1, sceneTimerRef.current / SCENE_DURATION);
        if (Math.abs(prog - lastReportedProg) > 0.012) {
          lastReportedProg = prog;
          onProgressRef.current?.(prog);
        }
      }

      if (prevSceneRef.current !== null && fadeRef.current < 1) {
        drawSceneByIndex(prevSceneRef.current, simTime, dt);
        ctx.save();
        ctx.globalAlpha = fadeRef.current;
        drawSceneByIndex(sceneRef.current, simTime, dt);
        ctx.restore();
      } else {
        drawSceneByIndex(sceneRef.current, simTime, dt);
      }

      applyReadabilityScrim();

      if (!reduceMotion) {
        rafId = requestAnimationFrame(loop);
      }
    }

    drawSceneByIndex(sceneRef.current, 0, 0.016);
    applyReadabilityScrim();
    if (!reduceMotion) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      parent?.removeEventListener("pointermove", handleMove);
      parent?.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none h-full w-full"
    />
  );
}
