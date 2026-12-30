import React, { useEffect, useRef } from "react";
import { calm } from "./realm";

type Ember = { x: number; y: number; vx: number; vy: number; r: number; life: number; fade: number; sway: number };

/** Embers over a dark hall, and torchlight that follows the pointer. */
const EmberBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const torchRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || calm()) return;
    const embers: Ember[] = [];
    let width = 0, height = 0, last = 0, owed = 0, frame = 0;
    const fit = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = width * scale; canvas.height = height * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    };
    const add = (x: number, y: number, more: Partial<Ember> = {}) => {
      if (embers.length < 240) embers.push({ x, y, vx: (Math.random() - 0.5) * 16, vy: -18 - Math.random() * 36, r: 0.6 + Math.random() * 1.8, life: 1, fade: 0.1 + Math.random() * 0.15, sway: Math.random() * 6, ...more });
    };
    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      const step = last ? Math.min(0.05, (time - last) / 1000) : 0;
      last = time; owed += step * 9 * Math.min(1.4, width / 1100);
      while (owed > 1) { owed -= 1; add(Math.random() * width, height + 6); }
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      for (let i = embers.length - 1; i >= 0; i -= 1) {
        const e = embers[i];
        e.life -= e.fade * step;
        if (e.life <= 0 || e.y < -10) { embers.splice(i, 1); continue; }
        e.x += (e.vx + Math.sin(time / 700 + e.sway) * 14) * step; e.y += e.vy * step; e.vx *= 1 - step * 1.2;
        if (Math.abs(e.vy) > 60) e.vy *= 1 - step * 1.5;
        const glow = Math.min(1, e.life * 1.6);
        ctx.fillStyle = `rgba(255,140,50,${glow * 0.16})`; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 3.6, 0, 7); ctx.fill();
        ctx.fillStyle = `rgba(255,200,120,${glow})`; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill();
      }
    };
    const onBurst = (event: Event) => {
      const { x, y, count } = (event as CustomEvent<{ x: number; y: number; count: number }>).detail;
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2, speed = 40 + Math.random() * 200;
        add(x, y, { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 70, fade: 0.6 + Math.random() * 0.7, r: 1 + Math.random() * 2.2 });
      }
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch" && torchRef.current) torchRef.current.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
    };
    const onVisibility = () => { cancelAnimationFrame(frame); last = 0; if (!document.hidden) frame = requestAnimationFrame(draw); };
    fit(); frame = requestAnimationFrame(draw);
    window.addEventListener("resize", fit);
    window.addEventListener("realm-burst", onBurst);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
      window.removeEventListener("realm-burst", onBurst);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <div className="ember-hall" aria-hidden="true"><div ref={torchRef} className="ember-torch" /></div>
      <canvas ref={canvasRef} className="ember-canvas" aria-hidden="true" />
    </>
  );
};

export default EmberBackground;
