'use client';

import { useRef, useEffect } from 'react';

interface Pixel {
  x: number;
  y: number;
  timestamp: number;
}

export default function PixelTrail({
  color = '#F59E0B',
  gridSize = 20,
  maxAge = 700,
}: {
  color?: string;
  gridSize?: number;
  maxAge?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixelsRef = useRef<Map<string, Pixel>>(new Map());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    updateSize();
    window.addEventListener('resize', updateSize);

    const addPixel = (clientX: number, clientY: number) => {
      const gx = Math.floor(clientX / gridSize) * gridSize;
      const gy = Math.floor(clientY / gridSize) * gridSize;
      pixelsRef.current.set(`${gx},${gy}`, { x: gx, y: gy, timestamp: performance.now() });
    };

    const handleMouseMove = (e: MouseEvent) => addPixel(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) addPixel(t.clientX, t.clientY);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const draw = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const toDelete: string[] = [];
      pixelsRef.current.forEach((px, key) => {
        const age = now - px.timestamp;
        if (age > maxAge) {
          toDelete.push(key);
          return;
        }
        const t = 1 - age / maxAge;
        const alpha = t * t * 0.55;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.fillRect(px.x + 1, px.y + 1, gridSize - 2, gridSize - 2);
      });
      toDelete.forEach((key) => pixelsRef.current.delete(key));

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [color, gridSize, maxAge]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
}
