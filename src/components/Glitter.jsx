import { useEffect, useRef } from "react";

// Twinkling glitter behind the hero, drawn in shades of the main purple.
// Small squares fade in and out, a few bright ones flash into a 4-point glint,
// and the whole field drifts slightly with the pointer for depth.
const COLORS = ["124, 92, 255", "156, 158, 254", "176, 124, 255", "201, 184, 255"];

function makeParticle(w, h) {
  const depth = Math.random();
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    size: 1.4 + depth * 2.8,
    depth,
    color: COLORS[(Math.random() * COLORS.length) | 0],
    phase: Math.random() * Math.PI * 2,
    speed: 0.6 + Math.random() * 1.6,
    drift: 0.04 + depth * 0.12,
    glint: Math.random() < 0.07,
  };
}

function Glitter() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let particles = [];
    let frame = 0;
    let running = false;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(280, (w * h) / 5000));
      particles = Array.from({ length: count }, () => makeParticle(w, h));
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      for (const p of particles) {
        if (!reduceMotion) {
          p.y -= p.drift;
          if (p.y < -6) {
            p.y = h + 6;
            p.x = Math.random() * w;
          }
        }
        const twinkle = reduceMotion ? 0.6 : (Math.sin(t * 0.001 * p.speed + p.phase) + 1) / 2;
        const alpha = 0.12 + twinkle * 0.78;
        const x = p.x + pointer.x * (p.depth * 18);
        const y = p.y + pointer.y * (p.depth * 18);
        const s = p.size;

        ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);

        // A few particles flare into a thin cross at the top of their twinkle.
        if (p.glint && twinkle > 0.82) {
          const len = s * 2 + (twinkle - 0.82) * 40;
          ctx.fillStyle = `rgba(${p.color}, ${(twinkle - 0.82) * 4})`;
          ctx.fillRect(x - len, y - 0.5, len * 2, 1);
          ctx.fillRect(x - 0.5, y - len, 1, len * 2);
        }
      }
    };

    const loop = (t) => {
      draw(t);
      if (running) frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const onPointer = (e) => {
      pointer.tx = e.clientX / window.innerWidth - 0.5;
      pointer.ty = e.clientY / window.innerHeight - 0.5;
    };

    resize();
    draw(0);

    const visibility = new IntersectionObserver(([entry]) =>
      entry.isIntersecting ? start() : stop()
    );
    visibility.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      stop();
      visibility.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <canvas ref={canvasRef} className="glitter" aria-hidden="true" />;
}

export default Glitter;
