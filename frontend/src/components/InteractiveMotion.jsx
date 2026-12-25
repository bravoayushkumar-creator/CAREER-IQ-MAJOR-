import React, { useEffect, useRef, useState } from 'react';

/**
 * Full-viewport Antigravity living aurora, flowing silk waves & soft glowing bokeh field
 * reacting smoothly to mouse movement, touch drag, and pointer/tap ripples.
 */
export function AntigravityField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Crisp glowing constellation dots + smooth aurora backdrop
    const dotCount = width < 768 ? 34 : 62;
    const darkPalette = [
      [56, 189, 248],   // sky cyan
      [99, 102, 241],   // indigo
      [34, 211, 238],   // cyan
      [52, 211, 153],   // emerald
      [167, 139, 250],  // soft violet
    ];
    const lightPalette = [
      [29, 78, 216],    // deep royal blue
      [67, 56, 202],    // deep indigo
      [2, 132, 199],    // vibrant ocean blue
      [13, 148, 136],   // rich teal
      [124, 58, 237],   // vivid violet
    ];

    const dots = Array.from({ length: dotCount }, (_, i) => {
      const depth = 0.4 + Math.random() * 0.6;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42 - 0.10,
        size: 1.4 + Math.random() * 2.0,
        colorIndex: i % darkPalette.length,
        baseAlpha: 0.45 + depth * 0.42,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.025 + Math.random() * 0.03,
        depth,
      };
    });

    const auroraClouds = [
      { bx: 0.20, by: 0.25, rFactor: 0.36, darkRgb: [56, 189, 248], lightRgb: [59, 130, 246], speed: 0.00045, phase: 0.0 },
      { bx: 0.80, by: 0.28, rFactor: 0.40, darkRgb: [99, 102, 241], lightRgb: [99, 102, 241], speed: 0.00038, phase: 2.1 },
      { bx: 0.50, by: 0.80, rFactor: 0.42, darkRgb: [20, 184, 166], lightRgb: [14, 165, 233], speed: 0.00032, phase: 4.2 },
    ];

    const pointer = {
      x: width * 0.5,
      y: height * 0.4,
      smoothX: width * 0.5,
      smoothY: height * 0.4,
      active: false,
      lastBurst: 0,
    };
    const ripples = [];

    const spawnRipple = (x, y) => {
      const now = performance.now();
      if (now - pointer.lastBurst < 90) return;
      pointer.lastBurst = now;
      ripples.push({ x, y, r: 8, maxR: 150, alpha: 0.42 });
      if (ripples.length > 5) ripples.shift();
    };

    const onPointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerDown = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      spawnRipple(e.clientX, e.clientY);
    };
    const onTouchStart = (e) => {
      const t = e.touches?.[0];
      if (!t) return;
      pointer.x = t.clientX;
      pointer.y = t.clientY;
      pointer.active = true;
      spawnRipple(t.clientX, t.clientY);
    };
    const onTouchMove = (e) => {
      const t = e.touches?.[0];
      if (!t) return;
      pointer.x = t.clientX;
      pointer.y = t.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onLeave, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    let rafId = 0;
    let tick = 0;

    const render = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      tick += 1;
      const isDarkSurface =
        document.documentElement.classList.contains('dark') ||
        Boolean(canvas.closest('.bg-slate-950'));
      const activePalette = isDarkSurface ? darkPalette : lightPalette;

      // Smooth spring lag toward mouse/touch coordinates
      pointer.smoothX += (pointer.x - pointer.smoothX) * 0.08;
      pointer.smoothY += (pointer.y - pointer.smoothY) * 0.08;

      ctx.clearRect(0, 0, width, height);

      // 1. Floating Ambient Aurora Clouds reacting gently to cursor parallax
      const parallaxX = ((pointer.smoothX / Math.max(1, width)) - 0.5) * 44;
      const parallaxY = ((pointer.smoothY / Math.max(1, height)) - 0.5) * 36;
      const maxDim = Math.max(width, height);

      for (let c = 0; c < auroraClouds.length; c++) {
        const cl = auroraClouds[c];
        const t = tick * cl.speed + cl.phase;
        const cx = width * cl.bx + Math.sin(t) * 65 - parallaxX * (0.5 + c * 0.25);
        const cy = height * cl.by + Math.cos(t * 1.15) * 48 - parallaxY * (0.5 + c * 0.25);
        const rad = maxDim * cl.rFactor;
        const [r, g, b] = isDarkSurface ? cl.darkRgb : cl.lightRgb;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(isDarkSurface ? 0.14 : 0.16).toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, ${(isDarkSurface ? 0.05 : 0.06).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Smooth Flowing Silk Energy Waves
      for (let w = 0; w < 2; w++) {
        const baseY = height * (w === 0 ? 0.36 : 0.68);
        const waveGrad = ctx.createLinearGradient(0, baseY - 60, width, baseY + 60);
        waveGrad.addColorStop(0, isDarkSurface ? 'rgba(56, 189, 248, 0)' : 'rgba(37, 99, 235, 0)');
        waveGrad.addColorStop(0.35, isDarkSurface ? 'rgba(56, 189, 248, 0.13)' : 'rgba(37, 99, 235, 0.22)');
        waveGrad.addColorStop(0.65, isDarkSurface ? 'rgba(99, 102, 241, 0.13)' : 'rgba(109, 40, 217, 0.22)');
        waveGrad.addColorStop(1, isDarkSurface ? 'rgba(139, 92, 246, 0)' : 'rgba(109, 40, 217, 0)');

        ctx.strokeStyle = waveGrad;
        ctx.lineWidth = isDarkSurface ? 1.4 : 1.7;
        ctx.beginPath();
        const step = width < 768 ? 28 : 22;
        for (let sx = 0; sx <= width + step; sx += step) {
          const distCursor = pointer.active ? Math.max(0, 1 - Math.abs(sx - pointer.smoothX) / 260) : 0;
          const cursorLift = pointer.active ? Math.sin(distCursor * Math.PI) * ((pointer.smoothY - baseY) * 0.09) : 0;
          const sy =
            baseY +
            Math.sin(sx * 0.0045 + tick * (w === 0 ? 0.012 : -0.009) + w * 1.8) * 32 +
            Math.cos(sx * 0.009 - tick * 0.007) * 14 +
            cursorLift;
          if (sx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }

      // 3. Soft Cursor / Touch Spotlight Halo
      if (pointer.active && pointer.x > -1000) {
        const spot = ctx.createRadialGradient(pointer.smoothX, pointer.smoothY, 0, pointer.smoothX, pointer.smoothY, 210);
        spot.addColorStop(0, isDarkSurface ? 'rgba(34, 211, 238, 0.16)' : 'rgba(37, 99, 235, 0.16)');
        spot.addColorStop(0.45, isDarkSurface ? 'rgba(99, 102, 241, 0.07)' : 'rgba(79, 70, 229, 0.08)');
        spot.addColorStop(1, 'rgba(99, 102, 241, 0)');
        ctx.fillStyle = spot;
        ctx.beginPath();
        ctx.arc(pointer.smoothX, pointer.smoothY, 210, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Concentric Click / Tap Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 3.0;
        rp.alpha *= 0.945;
        if (rp.alpha < 0.018 || rp.r > rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = isDarkSurface
          ? `rgba(34, 211, 238, ${rp.alpha.toFixed(3)})`
          : `rgba(37, 99, 235, ${Math.min(0.85, rp.alpha * 1.3).toFixed(3)})`;
        ctx.lineWidth = isDarkSurface ? 1.4 : 1.7;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();

        if (rp.r > 24) {
          ctx.strokeStyle = isDarkSurface
            ? `rgba(129, 140, 248, ${(rp.alpha * 0.55).toFixed(3)})`
            : `rgba(109, 40, 217, ${(rp.alpha * 0.75).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r * 0.65, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 5. Dynamic Twinkling Dots with Soft Halos & Constellation Links
      const influenceRadius = 150;
      const pointerLinkRadius = 135;
      const neighborLinkRadius = 105;

      for (let i = 0; i < dots.length; i++) {
        const p = dots[i];
        p.phase += p.twinkleSpeed;

        // Smooth magnetic antigravity push + pointer constellation tether
        if (pointer.active) {
          const dx = p.x - pointer.smoothX;
          const dy = p.y - pointer.smoothY;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < influenceRadius) {
            const force = (1 - dist / influenceRadius) * 0.52 * p.depth;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }

          if (dist < pointerLinkRadius) {
            const pAlpha = (1 - dist / pointerLinkRadius) * (isDarkSurface ? 0.40 : 0.48);
            ctx.strokeStyle = isDarkSurface
              ? `rgba(34, 211, 238, ${pAlpha.toFixed(3)})`
              : `rgba(2, 132, 199, ${pAlpha.toFixed(3)})`;
            ctx.lineWidth = isDarkSurface ? 1.0 : 1.15;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.smoothX, pointer.smoothY);
            ctx.stroke();
          }
        }

        // Gentle float & damping
        p.vx *= 0.972;
        p.vy = p.vy * 0.972 - 0.004;
        if (Math.hypot(p.vx, p.vy) < 0.14) {
          p.vx += (Math.random() - 0.5) * 0.045;
          p.vy += (Math.random() - 0.5) * 0.045;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;
        if (p.y < -12) p.y = height + 12;
        if (p.y > height + 12) p.y = -12;

        // Delicate glowing links between nearby dots
        for (let j = i + 1; j < dots.length; j++) {
          const q = dots[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < neighborLinkRadius) {
            const lAlpha = (1 - d / neighborLinkRadius) * (isDarkSurface ? 0.18 : 0.25);
            ctx.strokeStyle = isDarkSurface
              ? `rgba(99, 102, 241, ${lAlpha.toFixed(3)})`
              : `rgba(67, 56, 202, ${lAlpha.toFixed(3)})`;
            ctx.lineWidth = isDarkSurface ? 0.85 : 0.95;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        const twinkle = 0.72 + Math.sin(p.phase) * 0.28;
        const alpha = Math.min(0.95, p.baseAlpha * twinkle * (isDarkSurface ? 1.0 : 1.08));
        const [r, g, b] = activePalette[p.colorIndex];

        // Subtle glowing halo around each small dot
        const haloRadius = p.size * 3.4;
        const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, haloRadius);
        halo.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(alpha * (isDarkSurface ? 0.45 : 0.36)).toFixed(3)})`);
        halo.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp glowing small dot core
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onLeave);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 opacity-100"
    />
  );
}

/**
 * 3D perspective tilt + dynamic cursor/touch radial spotlight card.
 */
export function SpotlightTiltCard({
  children,
  className = '',
  spotlightColor = 'rgba(56, 189, 248, 0.16)',
  maxTilt = 5,
  onClick,
}) {
  const cardRef = useRef(null);
  const [style, setStyle] = useState({
    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
  });
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const updateFromClient = (clientX, clientY) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);

    setSpot({ x: px * 100, y: py * 100, active: true });
    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.01, 1.01, 1.01)`,
    });
  };

  const reset = () => {
    setSpot((s) => ({ ...s, active: false }));
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    });
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={(e) => updateFromClient(e.clientX, e.clientY)}
      onPointerLeave={reset}
      onTouchStart={(e) => {
        const t = e.touches?.[0];
        if (t) updateFromClient(t.clientX, t.clientY);
      }}
      onTouchMove={(e) => {
        const t = e.touches?.[0];
        if (t) updateFromClient(t.clientX, t.clientY);
      }}
      onTouchEnd={reset}
      style={{
        ...style,
        transition: spot.active ? 'transform 90ms ease-out' : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'transform',
        touchAction: 'pan-y',
      }}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-0"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, ${spotlightColor}, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
}

/**
 * Magnetic pull wrapper reacting smoothly to cursor & touch hover near action buttons.
 */
export function MagneticWrap({ children, strength = 0.22, className = '' }) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (clientX, clientY) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: Math.max(-8, Math.min(8, dx)), y: Math.max(-6, Math.min(6, dy)) });
  };

  return (
    <div
      ref={ref}
      onPointerMove={(e) => handleMove(e.clientX, e.clientY)}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      onTouchMove={(e) => {
        const t = e.touches?.[0];
        if (t) handleMove(t.clientX, t.clientY);
      }}
      onTouchEnd={() => setOffset({ x: 0, y: 0 })}
      style={{
        transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
        transition: offset.x === 0 && offset.y === 0 ? 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)' : 'transform 60ms linear',
      }}
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
}
