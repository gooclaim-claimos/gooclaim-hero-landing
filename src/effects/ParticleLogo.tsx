import { useEffect, useRef } from "react";

/**
 * Particle portrait: dots drift in and settle into the Gooclaim shield, and
 * the cursor pushes them aside. Loaded lazily (see LazyParticleLogo) and only
 * on a wide screen with a mouse and motion allowed; everyone else sees the
 * plain logo. Drawing stops whenever the canvas is off screen.
 */
interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  c: string;
}

const COLORS = ["#7AA5FF", "#38BDF8", "#22D3EE", "#C7D2FE"];

/** Points on the logo, read from its own file so the shape is always the real mark. */
async function logoPoints(src: string, size: number, gap: number): Promise<{ x: number; y: number }[]> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return [];
  // A margin all round, so dots pushed by the cursor have room before the edge.
  g.drawImage(img, size * 0.12, size * 0.12, size * 0.76, size * 0.76);
  const { data } = g.getImageData(0, 0, size, size);
  const pts: { x: number; y: number }[] = [];
  for (let y = 0; y < size; y += gap) for (let x = 0; x < size; x += gap) if (data[(y * size + x) * 4 + 3] > 128) pts.push({ x, y });
  return pts;
}

export default function ParticleLogo({ size = 220, src = "/logo-gooclaim.svg" }: { size?: number; src?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    g.scale(dpr, dpr);

    let dots: Dot[] = [];
    let raf = 0;
    let visible = true;
    let cancelled = false;
    const mouse = { x: -999, y: -999 };

    const frame = () => {
      g.clearRect(0, 0, size, size);
      for (const d of dots) {
        const dx = d.x - mouse.x;
        const dy = d.y - mouse.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < 1600) {
          const f = (1600 - dist2) / 1600;
          d.vx += (dx / 40) * f * 1.6;
          d.vy += (dy / 40) * f * 1.6;
        }
        d.vx = (d.vx + (d.tx - d.x) * 0.045) * 0.84;
        d.vy = (d.vy + (d.ty - d.y) * 0.045) * 0.84;
        d.x += d.vx;
        d.y += d.vy;
        g.fillStyle = d.c;
        g.fillRect(d.x, d.y, 1.8, 1.8);
      }
      if (visible) raf = requestAnimationFrame(frame);
    };

    void logoPoints(src, size, 4).then((pts) => {
      if (cancelled) return;
      dots = pts.map((p, i) => {
        const a = Math.random() * Math.PI * 2;
        const r = size * (0.6 + Math.random() * 0.5);
        return { x: size / 2 + Math.cos(a) * r, y: size / 2 + Math.sin(a) * r, vx: 0, vy: 0, tx: p.x, ty: p.y, c: COLORS[i % COLORS.length] };
      });
      raf = requestAnimationFrame(frame);
    });

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && dots.length) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -999;
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [size, src]);

  return <canvas ref={ref} aria-hidden="true" style={{ width: size, height: size, display: "block" }} />;
}
