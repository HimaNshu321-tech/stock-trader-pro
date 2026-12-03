import { useEffect, useRef } from 'react';

export default function Trade3DBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // 3D Floating Market Nodes (Mint, Champagne Gold, Coral Rose)
    const colors = ['#34d399', '#fbbf24', '#fb7185'];
    const particles = Array.from({ length: 48 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 2.2 + 1,
      color: colors[i % 3],
    }));

    let phase = 0;

    const render = () => {
      phase += 0.015;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Soft Aesthetic Ambient Orbs
      const orb1 = ctx.createRadialGradient(w * 0.18, h * 0.22, 10, w * 0.18, h * 0.22, 460);
      orb1.addColorStop(0, 'rgba(52, 211, 153, 0.09)');
      orb1.addColorStop(1, 'transparent');
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, w, h);

      const orb2 = ctx.createRadialGradient(w * 0.82, h * 0.28, 10, w * 0.82, h * 0.28, 440);
      orb2.addColorStop(0, 'rgba(251, 191, 36, 0.07)');
      orb2.addColorStop(1, 'transparent');
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, w, h);

      const orb3 = ctx.createRadialGradient(w * 0.55, h * 0.82, 10, w * 0.55, h * 0.82, 480);
      orb3.addColorStop(0, 'rgba(251, 113, 133, 0.08)');
      orb3.addColorStop(1, 'transparent');
      ctx.fillStyle = orb3;
      ctx.fillRect(0, 0, w, h);

      // 3D Flowing Liquidity Silk Waves
      const waveConfigs = [
        { color: 'rgba(52, 211, 153, 0.16)', amp: 38, freq: 0.0045, speed: 1.0, offsetY: h * 0.62 },
        { color: 'rgba(251, 191, 36, 0.13)', amp: 46, freq: 0.0038, speed: 0.75, offsetY: h * 0.68 },
        { color: 'rgba(251, 113, 133, 0.13)', amp: 34, freq: 0.0052, speed: 1.25, offsetY: h * 0.74 },
      ];

      waveConfigs.forEach((wave) => {
        ctx.beginPath();
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = 1.6;
        for (let x = 0; x <= w; x += 12) {
          const y =
            wave.offsetY +
            Math.sin(x * wave.freq + phase * wave.speed) * wave.amp +
            Math.cos(x * wave.freq * 0.5 - phase * 0.6) * (wave.amp * 0.5);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // Interconnected 3D Particle Constellation
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.55;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = (1 - dist / 135) * 0.14;
            ctx.lineWidth = 0.9;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}