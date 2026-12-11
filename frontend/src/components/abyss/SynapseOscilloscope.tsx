import React, { useEffect, useRef } from "react";
import type { VitalityStatus } from "../../config/vitreous";

interface SynapseOscilloscopeProps {
  status: VitalityStatus;
  motilityScore: number;
  auditing: boolean;
}

export const SynapseOscilloscope: React.FC<SynapseOscilloscopeProps> = ({
  status,
  motilityScore,
  auditing,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ status, motilityScore, auditing });
  propsRef.current = { status, motilityScore, auditing };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(200, rect.width);
      const h = Math.max(84, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const sampleHeartbeat = (phase: number, st: VitalityStatus, score: number, isAuditing: boolean): number => {
      if (isAuditing) {
        // High-frequency neural consensus probe spike train
        return (
          Math.sin(phase * 14) * 0.42 +
          Math.sin(phase * 31) * 0.28 +
          Math.cos(phase * 7) * 0.18
        );
      }

      if (st === "NECROTIC") {
        // Eerie dying flutter followed by long flatline
        const cycle = phase % (Math.PI * 2);
        if (cycle < 0.25) {
          return Math.sin(cycle * 25) * 0.12;
        }
        return 0;
      }

      // Clinical QRS cardiac / metabolic pulse waveform
      const cycle = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const amp = st === "VITAL" ? 0.88 : Math.max(0.28, (score / 100) * 0.72);

      if (cycle > 1.2 && cycle < 1.55) {
        return -0.18 * amp * Math.sin(((cycle - 1.2) / 0.35) * Math.PI);
      }
      if (cycle >= 1.55 && cycle < 1.82) {
        return 1.0 * amp * Math.sin(((cycle - 1.55) / 0.27) * Math.PI);
      }
      if (cycle >= 1.82 && cycle < 2.08) {
        return -0.38 * amp * Math.sin(((cycle - 1.82) / 0.26) * Math.PI);
      }
      if (cycle >= 2.35 && cycle < 3.05) {
        return 0.24 * amp * Math.sin(((cycle - 2.35) / 0.7) * Math.PI);
      }
      return Math.sin(phase * 3) * 0.02;
    };

    const tick = (nowMs: number) => {
      const time = nowMs * 0.001;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(200, rect.width);
      const h = Math.max(84, rect.height);
      const { status: st, motilityScore: score, auditing: isAuditing } = propsRef.current;

      ctx.clearRect(0, 0, w, h);

      // Subtle oscilloscope graticule grid
      ctx.strokeStyle = "rgba(154, 214, 226, 0.11)";
      ctx.lineWidth = 1;
      for (let x = 24; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 18; y < h; y += 22) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const midY = h * 0.54;
      const strokeColor = isAuditing
        ? "#67f7e4"
        : st === "NECROTIC"
          ? "#ef5b67"
          : st === "DORMANT"
            ? "#eab866"
            : "#5be7d5";

      // Secondary ghost echo trace
      ctx.beginPath();
      const samples = 140;
      const speed = isAuditing ? 3.8 : st === "DORMANT" ? 1.15 : 2.1;
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = u * w;
        const phase = u * Math.PI * 7.5 - time * speed;
        const val = sampleHeartbeat(phase - 0.18, st, score, isAuditing);
        const y = midY - val * (h * 0.36);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        st === "NECROTIC"
          ? "rgba(239, 91, 103, 0.25)"
          : "rgba(91, 231, 213, 0.22)";
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Primary razor oscilloscope beam
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const x = u * w;
        const phase = u * Math.PI * 7.5 - time * speed;
        const val = sampleHeartbeat(phase, st, score, isAuditing);
        const y = midY - val * (h * 0.36);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.55;
      ctx.stroke();

      // Moving phosphor cursor dot
      const sweepU = (time * 0.42) % 1;
      const sx = sweepU * w;
      const sVal = sampleHeartbeat(sweepU * Math.PI * 7.5 - time * speed, st, score, isAuditing);
      const sy = midY - sVal * (h * 0.36);
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="block h-24 w-full" />;
};
