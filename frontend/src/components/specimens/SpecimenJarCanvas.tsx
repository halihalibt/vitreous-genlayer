import React, { useEffect, useRef } from "react";
import type { VitalityStatus } from "../../config/vitreous";

interface SpecimenJarCanvasProps {
  status: VitalityStatus;
  motilityScore: number;
  auditing?: boolean;
  darkChamber?: boolean;
  className?: string;
}

interface JarBubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
}

export const SpecimenJarCanvas: React.FC<SpecimenJarCanvasProps> = ({
  status,
  motilityScore,
  auditing = false,
  darkChamber = false,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ nx: 0, ny: 0 });
  const propsRef = useRef({ status, motilityScore, auditing, darkChamber });
  propsRef.current = { status, motilityScore, auditing, darkChamber };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bubbles: JarBubble[] = Array.from({ length: 18 }, () => ({
      x: 0.14 + Math.random() * 0.72,
      y: Math.random(),
      r: 1.0 + Math.random() * 2.1,
      vy: 0.0014 + Math.random() * 0.0026,
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let smoothGazeX = 0;
    let smoothGazeY = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(120, rect.width);
      const h = Math.max(140, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onGlobalPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      pointerRef.current.nx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
      pointerRef.current.ny = Math.max(-1, Math.min(1, (e.clientY - cy) / 260));
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("pointermove", onGlobalPointer, { passive: true });

    const render = (nowMs: number) => {
      const time = nowMs * 0.001;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(120, rect.width);
      const h = Math.max(140, rect.height);
      const { status: st, motilityScore: score, auditing: isAuditing, darkChamber: isDark } =
        propsRef.current;

      // Eerie delayed gaze tracking — slower when dormant, frozen when necrotic
      const trackSpeed = st === "NECROTIC" ? 0.006 : st === "DORMANT" ? 0.024 : 0.055;
      smoothGazeX += (pointerRef.current.nx - smoothGazeX) * trackSpeed;
      smoothGazeY += (pointerRef.current.ny - smoothGazeY) * trackSpeed;

      ctx.clearRect(0, 0, w, h);

      // 1. Formalin / Bio-fluid fill inside cylindrical glass jar
      const liqGrad = ctx.createLinearGradient(0, h * 0.08, 0, h);
      if (st === "VITAL") {
        liqGrad.addColorStop(0, isDark ? "rgba(42, 168, 174, 0.28)" : "rgba(116, 214, 214, 0.42)");
        liqGrad.addColorStop(0.65, isDark ? "rgba(22, 92, 108, 0.34)" : "rgba(72, 178, 186, 0.36)");
        liqGrad.addColorStop(1, isDark ? "rgba(10, 42, 54, 0.58)" : "rgba(44, 134, 150, 0.48)");
      } else if (st === "DORMANT") {
        liqGrad.addColorStop(0, isDark ? "rgba(134, 138, 126, 0.24)" : "rgba(198, 206, 204, 0.44)");
        liqGrad.addColorStop(0.65, isDark ? "rgba(86, 82, 68, 0.30)" : "rgba(166, 174, 168, 0.36)");
        liqGrad.addColorStop(1, isDark ? "rgba(42, 38, 30, 0.56)" : "rgba(128, 134, 128, 0.46)");
      } else if (st === "NECROTIC") {
        liqGrad.addColorStop(0, isDark ? "rgba(124, 118, 128, 0.22)" : "rgba(196, 194, 200, 0.46)");
        liqGrad.addColorStop(0.62, isDark ? "rgba(68, 44, 52, 0.34)" : "rgba(154, 146, 152, 0.42)");
        liqGrad.addColorStop(1, isDark ? "rgba(52, 18, 26, 0.66)" : "rgba(136, 94, 102, 0.52)");
      } else {
        liqGrad.addColorStop(0, "rgba(154, 198, 210, 0.34)");
        liqGrad.addColorStop(1, "rgba(76, 122, 142, 0.42)");
      }
      ctx.fillStyle = liqGrad;
      ctx.fillRect(0, h * 0.09, w, h * 0.91);

      // Liquid meniscus line at top of specimen fluid
      const waveY = h * 0.095 + Math.sin(time * 1.4) * 1.5;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, waveY, w * 0.46, 5.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.48)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // 2. Micro-bubbles rising (or stagnant suspended ash if necrotic)
      bubbles.forEach((b) => {
        if (st === "NECROTIC") {
          b.y = (b.y + b.vy * 0.14) % 1;
        } else {
          b.y -= b.vy * (st === "VITAL" ? 1 : 0.42);
          if (b.y < 0.12) b.y = 0.98;
        }
        const bx = b.x * w + Math.sin(time * 1.6 + b.phase) * 3;
        const by = b.y * h;
        ctx.beginPath();
        ctx.arc(bx, by, b.r, 0, Math.PI * 2);
        if (st === "NECROTIC") {
          ctx.fillStyle = "rgba(226, 222, 228, 0.32)";
          ctx.fill();
        } else {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.44)";
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      });

      // 3. Procedural Translucent Jellyfish / Bio-Specimen
      const motilityFactor = Math.max(0.05, score / 100);
      const pulseSpeed = isAuditing ? 4.4 : st === "VITAL" ? 2.1 : st === "DORMANT" ? 0.85 : 0.12;
      const pulse = Math.sin(time * pulseSpeed);

      // Necrotic sinks pale & slumped near the jar floor; Vital hovers high & buoyant
      const cx = w * 0.5 + smoothGazeX * (st === "NECROTIC" ? 2 : 7);
      const cy =
        st === "NECROTIC"
          ? h * 0.72
          : st === "DORMANT"
            ? h * 0.52 + Math.sin(time * 0.7) * 5
            : h * 0.41 + Math.sin(time * 1.45) * 9;

      const bellR = Math.min(w, h) * 0.245;

      ctx.save();
      ctx.translate(cx, cy);
      if (st === "NECROTIC") {
        ctx.rotate(0.46); // Slumped lifeless tilt on jar floor
      } else if (st === "DORMANT") {
        ctx.rotate(0.16 + Math.sin(time * 0.5) * 0.08);
      } else {
        ctx.rotate(smoothGazeX * 0.14);
      }

      const stretchX = 1 + pulse * 0.09 * motilityFactor;
      const stretchY = 1 - pulse * 0.08 * motilityFactor;
      ctx.scale(stretchX, stretchY);

      // Bioluminescent inner aura
      const auraGrad = ctx.createRadialGradient(0, -bellR * 0.1, 4, 0, 0, bellR * 2.1);
      if (st === "VITAL") {
        auraGrad.addColorStop(0, "rgba(74, 246, 226, 0.46)");
        auraGrad.addColorStop(0.55, "rgba(44, 198, 198, 0.14)");
        auraGrad.addColorStop(1, "rgba(44, 198, 198, 0)");
      } else if (st === "DORMANT") {
        auraGrad.addColorStop(0, "rgba(232, 186, 114, 0.36)");
        auraGrad.addColorStop(1, "rgba(232, 186, 114, 0)");
      } else if (st === "NECROTIC") {
        auraGrad.addColorStop(0, "rgba(224, 68, 84, 0.28)");
        auraGrad.addColorStop(1, "rgba(224, 68, 84, 0)");
      } else {
        auraGrad.addColorStop(0, "rgba(176, 232, 242, 0.32)");
        auraGrad.addColorStop(1, "rgba(176, 232, 242, 0)");
      }
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, bellR * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Trailing tentacles / nerve filaments
      const tentacleCount = 9;
      for (let t = 0; t < tentacleCount; t++) {
        const spread = (t - (tentacleCount - 1) / 2) * (bellR * 0.21);
        const len =
          st === "NECROTIC"
            ? bellR * (1.05 + (t % 3) * 0.24)
            : bellR * (1.85 + (t % 3) * 0.42);

        ctx.beginPath();
        ctx.moveTo(spread * 0.72, bellR * 0.16);
        for (let s = 1; s <= 6; s++) {
          const f = s / 6;
          const sway =
            st === "NECROTIC"
              ? Math.sin(t * 1.9 + f * 3.2) * 7 * f
              : Math.sin(time * (1.8 + t * 0.14) - f * 4.2 + t) * (12 * f * motilityFactor + 3);
          ctx.lineTo(spread * (0.75 + f * 0.4) + sway, bellR * 0.18 + f * len);
        }

        ctx.strokeStyle =
          st === "VITAL"
            ? `rgba(196, 255, 246, ${0.42 + (t % 2) * 0.24})`
            : st === "DORMANT"
              ? `rgba(232, 198, 146, ${0.44 + (t % 2) * 0.18})`
              : st === "NECROTIC"
                ? t % 3 === 0
                  ? "rgba(218, 76, 90, 0.44)"
                  : "rgba(222, 224, 228, 0.42)"
                : "rgba(210, 242, 248, 0.46)";
        ctx.lineWidth = t % 3 === 0 ? 1.55 : 0.9;
        ctx.stroke();
      }

      // Translucent Glassy Medusa Bell
      ctx.beginPath();
      ctx.moveTo(-bellR, bellR * 0.22);
      ctx.bezierCurveTo(-bellR * 1.1, -bellR * 0.78, -bellR * 0.46, -bellR * 1.15, 0, -bellR * 1.15);
      ctx.bezierCurveTo(bellR * 0.46, -bellR * 1.15, bellR * 1.1, -bellR * 0.78, bellR, bellR * 0.22);
      ctx.bezierCurveTo(bellR * 0.45, bellR * 0.36, -bellR * 0.45, bellR * 0.36, -bellR, bellR * 0.22);
      ctx.closePath();

      const bellGrad = ctx.createRadialGradient(
        -bellR * 0.25,
        -bellR * 0.55,
        bellR * 0.08,
        0,
        -bellR * 0.2,
        bellR * 1.25
      );
      if (st === "VITAL") {
        bellGrad.addColorStop(0, "rgba(244, 255, 254, 0.92)");
        bellGrad.addColorStop(0.45, "rgba(92, 236, 220, 0.58)");
        bellGrad.addColorStop(1, "rgba(22, 134, 148, 0.28)");
      } else if (st === "DORMANT") {
        bellGrad.addColorStop(0, "rgba(255, 248, 234, 0.85)");
        bellGrad.addColorStop(0.5, "rgba(216, 174, 114, 0.54)");
        bellGrad.addColorStop(1, "rgba(128, 102, 74, 0.28)");
      } else if (st === "NECROTIC") {
        bellGrad.addColorStop(0, "rgba(238, 238, 242, 0.88)");
        bellGrad.addColorStop(0.55, "rgba(176, 174, 180, 0.58)");
        bellGrad.addColorStop(1, "rgba(178, 56, 72, 0.34)");
      } else {
        bellGrad.addColorStop(0, "rgba(246, 252, 255, 0.84)");
        bellGrad.addColorStop(0.55, "rgba(148, 206, 220, 0.48)");
        bellGrad.addColorStop(1, "rgba(68, 122, 142, 0.24)");
      }
      ctx.fillStyle = bellGrad;
      ctx.fill();
      ctx.strokeStyle =
        st === "NECROTIC"
          ? "rgba(232, 218, 224, 0.72)"
          : "rgba(255, 255, 255, 0.75)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Uncanny inner translucent optical core / pupil slowly watching the cursor
      const eyeX = smoothGazeX * (bellR * 0.28);
      const eyeY = -bellR * 0.32 + smoothGazeY * (bellR * 0.16);

      ctx.beginPath();
      ctx.arc(eyeX, eyeY, bellR * 0.24, 0, Math.PI * 2);
      ctx.fillStyle =
        st === "VITAL"
          ? "rgba(24, 166, 168, 0.38)"
          : st === "DORMANT"
            ? "rgba(178, 126, 62, 0.36)"
            : st === "NECROTIC"
              ? "rgba(196, 48, 64, 0.34)"
              : "rgba(88, 154, 174, 0.34)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(eyeX * 1.18, eyeY + smoothGazeY * 2, bellR * 0.085, 0, Math.PI * 2);
      ctx.fillStyle =
        st === "NECROTIC" ? "rgba(248, 236, 240, 0.65)" : "rgba(10, 34, 44, 0.62)";
      ctx.fill();

      ctx.restore();

      // 4. Etched Clinical Milliliter Scale Marks along Left Glass Wall
      ctx.save();
      ctx.strokeStyle = isDark ? "rgba(210, 236, 244, 0.34)" : "rgba(24, 62, 76, 0.26)";
      ctx.lineWidth = 1;
      for (let m = 0; m < 16; m++) {
        const y = h * 0.2 + m * ((h * 0.68) / 16);
        const tickLen = m % 4 === 0 ? 11 : 6;
        ctx.beginPath();
        ctx.moveTo(8, y);
        ctx.lineTo(8 + tickLen, y);
        ctx.stroke();
      }

      // Specular vertical glass cylinder reflections
      const specLeft = ctx.createLinearGradient(0, 0, w * 0.18, 0);
      specLeft.addColorStop(0, "rgba(255, 255, 255, 0.0)");
      specLeft.addColorStop(0.55, "rgba(255, 255, 255, 0.34)");
      specLeft.addColorStop(1, "rgba(255, 255, 255, 0.0)");
      ctx.fillStyle = specLeft;
      ctx.fillRect(4, 0, w * 0.16, h);

      // Ultraviolet audit sweep bar when GenVM is actively probing this specimen
      if (isAuditing) {
        const sy = ((time * 160) % h);
        const sg = ctx.createLinearGradient(0, sy - 16, 0, sy + 16);
        sg.addColorStop(0, "rgba(80, 244, 226, 0)");
        sg.addColorStop(0.5, "rgba(128, 255, 242, 0.62)");
        sg.addColorStop(1, "rgba(80, 244, 226, 0)");
        ctx.fillStyle = sg;
        ctx.fillRect(0, sy - 16, w, 32);
      }
      ctx.restore();

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onGlobalPointer);
    };
  }, []);

  return <canvas ref={canvasRef} className={`block h-full w-full ${className}`} />;
};
