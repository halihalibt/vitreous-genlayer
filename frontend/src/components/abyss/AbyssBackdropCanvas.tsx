import React, { useEffect, useRef } from "react";
import type { VitalityStatus } from "../../config/vitreous";

export interface AbyssPulseSignal {
  kind: "sonar" | "necrotic" | "vital" | "clawback";
  seq: number;
}

interface AbyssBackdropCanvasProps {
  scrollProgress: number; // 0.0 (0m surface) -> 1.0 (4000m abyss)
  auditing: boolean;
  focusStatus: VitalityStatus;
  pulseSignal: AbyssPulseSignal | null;
}

interface FloatingParticle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  kind: "bubble" | "spore" | "ash";
}

interface FrostBranch {
  side: "left" | "right";
  yRatio: number;
  length: number;
  angle: number;
  seed: number;
  subBranches: Array<{ t: number; deltaAngle: number; lenRatio: number }>;
}

interface SonarRing {
  xRatio: number;
  yRatio: number;
  radius: number;
  alpha: number;
  color: [number, number, number];
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const k = clamp(t, 0, 1);
  return [
    Math.round(lerp(a[0], b[0], k)),
    Math.round(lerp(a[1], b[1], k)),
    Math.round(lerp(a[2], b[2], k)),
  ];
}

// Multi-stop depth palette interpolation (0m glacial white -> 900m formalin aqua -> 2000m X-ray teal -> 3100m calcified blue -> 4000m abyssal void)
function sampleDepthPalette(p: number): {
  top: [number, number, number];
  mid: [number, number, number];
  bot: [number, number, number];
} {
  const stops: Array<{
    pos: number;
    top: [number, number, number];
    mid: [number, number, number];
    bot: [number, number, number];
  }> = [
    { pos: 0.0, top: [241, 247, 249], mid: [228, 240, 244], bot: [211, 231, 236] },
    { pos: 0.23, top: [173, 212, 218], mid: [137, 187, 195], bot: [108, 162, 172] },
    { pos: 0.48, top: [52, 102, 114], mid: [34, 72, 84], bot: [21, 50, 62] },
    { pos: 0.74, top: [26, 46, 58], mid: [18, 34, 46], bot: [12, 24, 34] },
    { pos: 1.0, top: [9, 22, 33], mid: [6, 15, 24], bot: [3, 9, 16] },
  ];

  const k = clamp(p, 0, 1);
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (k >= a.pos && k <= b.pos) {
      const localT = (k - a.pos) / Math.max(0.0001, b.pos - a.pos);
      return {
        top: mixRgb(a.top, b.top, localT),
        mid: mixRgb(a.mid, b.mid, localT),
        bot: mixRgb(a.bot, b.bot, localT),
      };
    }
  }
  const last = stops[stops.length - 1];
  return { top: last.top, mid: last.mid, bot: last.bot };
}

function createParticles(): FloatingParticle[] {
  const list: FloatingParticle[] = [];
  for (let i = 0; i < 110; i++) {
    const roll = i % 3;
    list.push({
      x: Math.random(),
      y: Math.random(),
      r: roll === 0 ? 1.1 + Math.random() * 2.6 : 0.7 + Math.random() * 1.9,
      vy: roll === 0 ? -(0.00018 + Math.random() * 0.00035) : 0.00008 + Math.random() * 0.00022,
      vx: (Math.random() - 0.5) * 0.00015,
      alpha: 0.16 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      kind: roll === 0 ? "bubble" : roll === 1 ? "spore" : "ash",
    });
  }
  return list;
}

function createFrostBranches(): FrostBranch[] {
  const list: FrostBranch[] = [];
  const count = 22;
  for (let i = 0; i < count; i++) {
    const side: "left" | "right" = i % 2 === 0 ? "left" : "right";
    const yRatio = 0.06 + (i / count) * 0.88;
    const baseAngle = side === "left" ? (Math.random() - 0.5) * 0.65 : Math.PI + (Math.random() - 0.5) * 0.65;
    const subBranches = Array.from({ length: 4 }, (_, k) => ({
      t: 0.25 + k * 0.18 + Math.random() * 0.08,
      deltaAngle: (k % 2 === 0 ? 1 : -1) * (0.35 + Math.random() * 0.48),
      lenRatio: 0.28 + Math.random() * 0.34,
    }));
    list.push({
      side,
      yRatio,
      length: 0.11 + Math.random() * 0.15,
      angle: baseAngle,
      seed: Math.random() * 100,
      subBranches,
    });
  }
  return list;
}

export const AbyssBackdropCanvas: React.FC<AbyssBackdropCanvasProps> = (props) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef<AbyssBackdropCanvasProps>(props);
  propsRef.current = props;

  const stateRef = useRef({
    w: 1440,
    h: 900,
    smoothScroll: 0,
    mouseX: 0.5,
    mouseY: 0.4,
    smoothMouseX: 0.5,
    smoothMouseY: 0.4,
    auditGlow: 0,
    particles: createParticles(),
    frost: createFrostBranches(),
    rings: [] as SonarRing[],
    lastPulseSeq: 0,
  });

  useEffect(() => {
    const sig = props.pulseSignal;
    if (!sig || sig.seq === stateRef.current.lastPulseSeq) return;
    stateRef.current.lastPulseSeq = sig.seq;

    const color: [number, number, number] =
      sig.kind === "necrotic"
        ? [235, 76, 90]
        : sig.kind === "clawback"
          ? [86, 232, 212]
          : sig.kind === "vital"
            ? [56, 216, 198]
            : [164, 228, 236];

    stateRef.current.rings.push({
      xRatio: 0.5,
      yRatio: 0.5,
      radius: 18,
      alpha: 0.72,
      color,
    });
  }, [props.pulseSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      stateRef.current.w = w;
      stateRef.current.h = h;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      stateRef.current.mouseX = e.clientX / Math.max(1, window.innerWidth);
      stateRef.current.mouseY = e.clientY / Math.max(1, window.innerHeight);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Draws a translucent drifting glass jellyfish silhouette with subtle eerie nucleus tracking cursor
    const drawSurfaceOrganism = (
      cx: number,
      cy: number,
      scale: number,
      alpha: number,
      time: number,
      mx: number,
      my: number,
      calcifiedMix: number
    ) => {
      if (alpha < 0.01) return;
      ctx.save();
      ctx.translate(cx, cy);
      const breathe = 1 + Math.sin(time * 1.35) * 0.055 * (1 - calcifiedMix * 0.85);
      ctx.scale(scale * breathe, scale * (2 - breathe) * 0.96);

      // Trailing translucent oral arms & nerve filaments
      for (let i = 0; i < 11; i++) {
        const offset = (i - 5) * 9.5;
        ctx.beginPath();
        ctx.moveTo(offset * 0.65, 8);
        const len = 105 + (i % 3) * 34;
        for (let seg = 1; seg <= 6; seg++) {
          const frac = seg / 6;
          const sway =
            Math.sin(time * (1.2 + i * 0.09) - frac * 3.8 + i) *
            (18 * frac) *
            (1 - calcifiedMix * 0.72);
          ctx.lineTo(offset * (0.7 + frac * 0.55) + sway, 10 + frac * len);
        }
        const strokeCol =
          calcifiedMix > 0.45
            ? `rgba(218, 226, 232, ${alpha * (0.18 + (i % 2) * 0.12)})`
            : `rgba(82, 162, 174, ${alpha * (0.22 + (i % 2) * 0.14)})`;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = i % 3 === 0 ? 1.8 : 0.95;
        ctx.stroke();
      }

      // Translucent glass bell dome
      ctx.beginPath();
      ctx.moveTo(-64, 14);
      ctx.bezierCurveTo(-72, -48, -32, -82, 0, -82);
      ctx.bezierCurveTo(32, -82, 72, -48, 64, 14);
      ctx.bezierCurveTo(34, 24, -34, 24, -64, 14);
      ctx.closePath();

      const bellGrad = ctx.createRadialGradient(-14, -36, 8, 0, -24, 84);
      if (calcifiedMix > 0.45) {
        bellGrad.addColorStop(0, `rgba(232, 238, 244, ${alpha * 0.42})`);
        bellGrad.addColorStop(0.65, `rgba(148, 168, 182, ${alpha * 0.24})`);
        bellGrad.addColorStop(1, `rgba(210, 72, 86, ${alpha * 0.12})`);
      } else {
        bellGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.72})`);
        bellGrad.addColorStop(0.55, `rgba(116, 206, 212, ${alpha * 0.32})`);
        bellGrad.addColorStop(1, `rgba(48, 126, 144, ${alpha * 0.16})`);
      }
      ctx.fillStyle = bellGrad;
      ctx.fill();
      ctx.strokeStyle =
        calcifiedMix > 0.45
          ? `rgba(220, 232, 240, ${alpha * 0.44})`
          : `rgba(112, 186, 198, ${alpha * 0.56})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Inner uncanny optical nucleus that slowly tracks user cursor
      const gazeX = clamp((mx - cx) / 260, -1, 1) * 14;
      const gazeY = clamp((my - cy) / 260, -1, 1) * 10;

      ctx.beginPath();
      ctx.arc(gazeX, -24 + gazeY, 19, 0, Math.PI * 2);
      ctx.fillStyle =
        calcifiedMix > 0.45
          ? `rgba(224, 90, 102, ${alpha * 0.22})`
          : `rgba(42, 166, 178, ${alpha * 0.22})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(gazeX * 1.25, -24 + gazeY * 1.25, 6.5, 0, Math.PI * 2);
      ctx.fillStyle =
        calcifiedMix > 0.45
          ? `rgba(244, 248, 252, ${alpha * 0.48})`
          : `rgba(14, 52, 66, ${alpha * 0.45})`;
      ctx.fill();

      ctx.restore();
    };

    // Draws delicate translucent neural dendrites in upper-right surface sterile layer
    const drawNeuralDendrites = (w: number, h: number, alpha: number, time: number, mx: number, my: number) => {
      if (alpha < 0.01) return;
      ctx.save();
      const hubs = [
        { x: w * 0.84 + (mx - 0.5) * 18, y: h * 0.21 + (my - 0.5) * 14, r: 22 },
        { x: w * 0.72 + (mx - 0.5) * 12, y: h * 0.44 + (my - 0.5) * 10, r: 15 },
        { x: w * 0.91 + (mx - 0.5) * 20, y: h * 0.58 + (my - 0.5) * 16, r: 18 },
      ];

      hubs.forEach((hub, idx) => {
        const pulse = 1 + Math.sin(time * 1.6 + idx * 1.4) * 0.06;
        // Radiating synaptic axons
        for (let b = 0; b < 7; b++) {
          const ang = (b / 7) * Math.PI * 2 + idx * 0.45 + Math.sin(time * 0.4 + b) * 0.04;
          const len = (95 + (b % 3) * 58) * pulse;
          const ex = hub.x + Math.cos(ang) * len;
          const ey = hub.y + Math.sin(ang) * len;
          const cx = hub.x + Math.cos(ang + 0.25) * (len * 0.52);
          const cy = hub.y + Math.sin(ang + 0.25) * (len * 0.52);

          ctx.beginPath();
          ctx.moveTo(hub.x, hub.y);
          ctx.quadraticCurveTo(cx, cy, ex, ey);
          ctx.strokeStyle = `rgba(98, 152, 166, ${alpha * 0.34})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(116, 178, 190, ${alpha * 0.42})`;
          ctx.fill();
        }

        // Translucent glassy neuron soma
        const grad = ctx.createRadialGradient(hub.x - 5, hub.y - 5, 2, hub.x, hub.y, hub.r * 1.8);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.85})`);
        grad.addColorStop(0.55, `rgba(164, 212, 222, ${alpha * 0.45})`);
        grad.addColorStop(1, `rgba(112, 174, 188, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, hub.r * 1.8, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    };

    // Draws creeping frost crystal veins & glass fractures along screen edges in 3100m Necrotic Zone
    const drawFrostFractures = (w: number, h: number, intensity: number, time: number) => {
      if (intensity < 0.015) return;
      const branches = stateRef.current.frost;
      ctx.save();
      ctx.lineCap = "round";

      // Peripheral freezing vignette
      const leftIce = ctx.createLinearGradient(0, 0, w * 0.26, 0);
      leftIce.addColorStop(0, `rgba(196, 220, 232, ${intensity * 0.22})`);
      leftIce.addColorStop(1, "rgba(196, 220, 232, 0)");
      ctx.fillStyle = leftIce;
      ctx.fillRect(0, 0, w * 0.26, h);

      const rightIce = ctx.createLinearGradient(w, 0, w * 0.74, 0);
      rightIce.addColorStop(0, `rgba(196, 220, 232, ${intensity * 0.22})`);
      rightIce.addColorStop(1, "rgba(196, 220, 232, 0)");
      ctx.fillStyle = rightIce;
      ctx.fillRect(w * 0.74, 0, w * 0.26, h);

      branches.forEach((br) => {
        const sx = br.side === "left" ? 0 : w;
        const sy = br.yRatio * h;
        const len = br.length * w * (0.45 + intensity * 0.75);
        const jitter = Math.sin(time * 0.6 + br.seed) * 0.015;
        const ang = br.angle + jitter;
        const ex = sx + Math.cos(ang) * len;
        const ey = sy + Math.sin(ang) * len;

        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = `rgba(214, 234, 244, ${intensity * 0.44})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        br.subBranches.forEach((sb) => {
          const bx = lerp(sx, ex, sb.t);
          const by = lerp(sy, ey, sb.t);
          const sLen = len * sb.lenRatio;
          const sAng = ang + sb.deltaAngle;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(sAng) * sLen, by + Math.sin(sAng) * sLen);
          ctx.strokeStyle = `rgba(196, 222, 236, ${intensity * 0.30})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        });
      });

      ctx.restore();
    };

    const tick = (nowMs: number) => {
      const time = nowMs * 0.001;
      const st = stateRef.current;
      const p = propsRef.current;
      const { w, h } = st;

      st.smoothScroll += (p.scrollProgress - st.smoothScroll) * 0.09;
      st.smoothMouseX += (st.mouseX - st.smoothMouseX) * 0.06;
      st.smoothMouseY += (st.mouseY - st.smoothMouseY) * 0.06;
      st.auditGlow += ((p.auditing ? 1 : 0) - st.auditGlow) * 0.08;

      const depth = st.smoothScroll;
      const pal = sampleDepthPalette(depth);

      // 1. Continuous Depth Gradient Backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, `rgb(${pal.top[0]}, ${pal.top[1]}, ${pal.top[2]})`);
      bgGrad.addColorStop(0.52, `rgb(${pal.mid[0]}, ${pal.mid[1]}, ${pal.mid[2]})`);
      bgGrad.addColorStop(1, `rgb(${pal.bot[0]}, ${pal.bot[1]}, ${pal.bot[2]})`);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Act 01-02 Surface Sunlit Caustic Light Shafts (fades out below 1600m)
      const causticAlpha = 1 - smoothstep(0.18, 0.50, depth);
      if (causticAlpha > 0.01) {
        ctx.save();
        for (let i = 0; i < 6; i++) {
          const baseX = w * (0.1 + i * 0.17) + Math.sin(time * 0.45 + i) * 34;
          const beamW = 85 + (i % 3) * 45;
          const beamGrad = ctx.createLinearGradient(baseX, 0, baseX - 90, h * 0.92);
          beamGrad.addColorStop(0, `rgba(255, 255, 255, ${causticAlpha * 0.32})`);
          beamGrad.addColorStop(0.6, `rgba(218, 244, 248, ${causticAlpha * 0.11})`);
          beamGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = beamGrad;
          ctx.beginPath();
          ctx.moveTo(baseX, 0);
          ctx.lineTo(baseX + beamW, 0);
          ctx.lineTo(baseX + beamW - 140, h);
          ctx.lineTo(baseX - 180, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Act 01 Sterile Neural Dendrites & Hero Translucent Jellyfish (drifts upward as you dive)
      const surfaceBioAlpha = 1 - smoothstep(0.06, 0.32, depth);
      if (surfaceBioAlpha > 0.01) {
        drawNeuralDendrites(w, h, surfaceBioAlpha, time, st.smoothMouseX, st.smoothMouseY);
        drawSurfaceOrganism(
          w * 0.56 + (st.smoothMouseX - 0.5) * 28,
          h * 0.46 - depth * h * 0.65 + Math.sin(time * 0.8) * 10,
          Math.min(1.3, Math.max(0.85, w / 1150)),
          surfaceBioAlpha * 0.92,
          time,
          st.smoothMouseX * w,
          st.smoothMouseY * h,
          0
        );
      }

      // 4. Act 03 (2000m) Clinical X-Ray Dissection Grid + Active Audit Scanning Wave
      const gridAlpha =
        smoothstep(0.32, 0.46, depth) * (1 - smoothstep(0.66, 0.82, depth));
      if (gridAlpha > 0.01 || st.auditGlow > 0.05) {
        const ga = Math.max(gridAlpha * 0.24, st.auditGlow * 0.18);
        ctx.save();
        ctx.strokeStyle = `rgba(142, 224, 236, ${ga})`;
        ctx.lineWidth = 1;
        const step = 48;
        const offsetY = (depth * 420) % step;
        for (let x = 0; x < w; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = -offsetY; y < h; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }

        // Ultraviolet horizontal scanline when auditing live on StudioNet
        if (st.auditGlow > 0.04) {
          const scanY = ((time * 240) % (h + 120)) - 60;
          const scanGrad = ctx.createLinearGradient(0, scanY - 40, 0, scanY + 40);
          scanGrad.addColorStop(0, "rgba(72, 236, 220, 0)");
          scanGrad.addColorStop(0.5, `rgba(116, 248, 234, ${st.auditGlow * 0.36})`);
          scanGrad.addColorStop(1, "rgba(72, 236, 220, 0)");
          ctx.fillStyle = scanGrad;
          ctx.fillRect(0, scanY - 40, w, 80);
        }
        ctx.restore();
      }

      // 5. Act 04 (3100m) Calcified Necrotic Frost Fractures & Ghostly Frozen Organism
      const necroticZoneAlpha =
        smoothstep(0.58, 0.72, depth) * (1 - smoothstep(0.88, 0.99, depth));
      if (necroticZoneAlpha > 0.01) {
        drawFrostFractures(w, h, necroticZoneAlpha, time);
        drawSurfaceOrganism(
          w * 0.16,
          h * 0.58 + Math.sin(time * 0.45) * 6,
          0.95,
          necroticZoneAlpha * 0.42,
          time,
          st.smoothMouseX * w,
          st.smoothMouseY * h,
          0.95
        );
      }

      // 6. Act 05 (4000m) Abyssal Bioluminescent Depth Halo
      const abyssAlpha = smoothstep(0.78, 0.96, depth);
      if (abyssAlpha > 0.01) {
        const abyssGlow = ctx.createRadialGradient(
          w * 0.5,
          h * 0.54,
          20,
          w * 0.5,
          h * 0.54,
          w * 0.52
        );
        abyssGlow.addColorStop(0, `rgba(42, 178, 198, ${abyssAlpha * 0.18})`);
        abyssGlow.addColorStop(0.55, `rgba(18, 86, 112, ${abyssAlpha * 0.09})`);
        abyssGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = abyssGlow;
        ctx.fillRect(0, 0, w, h);
      }

      // 7. Continuous Floating Marine Particles (bubbles at surface -> bioluminescent spores mid -> calcified ash deep)
      const isDarkZone = depth > 0.36;
      st.particles.forEach((pt) => {
        pt.y += pt.vy * (1 + st.auditGlow * 2.2);
        pt.x += pt.vx + Math.sin(time * 0.8 + pt.phase) * 0.00008;
        if (pt.y < -0.02) pt.y = 1.02;
        if (pt.y > 1.02) pt.y = -0.02;
        if (pt.x < -0.02) pt.x = 1.02;
        if (pt.x > 1.02) pt.x = -0.02;

        const px = pt.x * w;
        const py = pt.y * h;
        const twinkle = 0.6 + 0.4 * Math.sin(time * 2.2 + pt.phase);

        if (pt.kind === "bubble" && depth < 0.62) {
          ctx.strokeStyle = isDarkZone
            ? `rgba(182, 236, 244, ${pt.alpha * twinkle * 0.5})`
            : `rgba(62, 134, 150, ${pt.alpha * twinkle * 0.35})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(px, py, pt.r, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle =
            depth > 0.65 && pt.kind === "ash"
              ? `rgba(218, 228, 236, ${pt.alpha * twinkle * 0.48})`
              : isDarkZone
                ? `rgba(124, 232, 224, ${pt.alpha * twinkle * 0.55})`
                : `rgba(74, 148, 160, ${pt.alpha * twinkle * 0.3})`;
          ctx.beginPath();
          ctx.arc(px, py, pt.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // 8. Expanding Sonar Consensus Pulses
      st.rings = st.rings.filter((r) => {
        r.radius += 11;
        r.alpha *= 0.955;
        if (r.alpha < 0.02) return false;
        ctx.save();
        ctx.strokeStyle = `rgba(${r.color[0]}, ${r.color[1]}, ${r.color[2]}, ${r.alpha})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(r.xRatio * w, r.yRatio * h, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return true;
      });

      // Faint subtle crimson heartbeat wash if active protocol is NECROTIC in deep zones
      if (p.focusStatus === "NECROTIC" && depth > 0.55) {
        const beat = (0.5 + 0.5 * Math.sin(time * 2.4)) * 0.06 * smoothstep(0.55, 0.78, depth);
        ctx.fillStyle = `rgba(218, 52, 68, ${beat})`;
        ctx.fillRect(0, 0, w, h);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
    />
  );
};
