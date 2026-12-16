import React, { useEffect, useRef, useState } from 'react';

export const MatrixBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId = 0;
    let startTimer: ReturnType<typeof setTimeout> | null = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    ctx.fillStyle = '#050807';
    ctx.fillRect(0, 0, width, height);

    const isMobileViewport = () => window.innerWidth < 768;
    let colStep = isMobileViewport() ? 34 : 22;
    const fontSize = 14;
    let columns = Math.ceil(width / colStep);

    const chars = '0101101001ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜXYZ0123456789';
    const toolKeywords = ['FIXPDF', 'WEBP', 'AVIF', 'PDF->PNG', 'EXIF_CLR', 'SVG_OPT', 'ZIP_PACK'];

    interface ColumnState {
      y: number;
      speed: number;
      word: string | null;
      wordIdx: number;
      isBright: boolean;
    }

    let columnStates: ColumnState[] = [];
    const initColumns = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      colStep = isMobileViewport() ? 34 : 22;
      columns = Math.ceil(width / colStep);
      columnStates = Array.from({ length: columns }, () => ({
        y: Math.random() * -80,
        speed: 0.7 + Math.random() * 1.4,
        word: Math.random() < 0.04 ? toolKeywords[Math.floor(Math.random() * toolKeywords.length)] : null,
        wordIdx: 0,
        isBright: Math.random() < 0.2
      }));
      ctx.font = `${fontSize}px "JetBrains Mono", Consolas, monospace`;
    };

    initColumns();

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initColumns, 150);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    let isTabVisible = !document.hidden;
    const handleVisibility = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    interface MatrixPalette {
      baseRgb: [number, number, number];
      brightRgb: [number, number, number];
    }

    // Cycle Matrix rain colors every 2 seconds: White -> Yellow -> Light Blue -> Green -> repeat
    const colorCycle: MatrixPalette[] = [
      { baseRgb: [241, 245, 249], brightRgb: [255, 255, 255] },  // 0–2s: Crisp White
      { baseRgb: [250, 204, 21], brightRgb: [254, 249, 195] },   // 2–4s: Yellow
      { baseRgb: [125, 211, 252], brightRgb: [224, 242, 254] },  // 4–6s: Light Blue
      { baseRgb: [0, 255, 102], brightRgb: [236, 253, 245] }     // 6–8s: Matrix Green
    ];

    const lerpChannel = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
    const formatRgb = (a: [number, number, number], b: [number, number, number], t: number) =>
      `rgb(${lerpChannel(a[0], b[0], t)}, ${lerpChannel(a[1], b[1], t)}, ${lerpChannel(a[2], b[2], t)})`;

    const cycleStart = performance.now();
    let lastTime = cycleStart;
    const colorIntervalMs = 2000;
    const blendDurationMs = 300;

    const draw = (now: number) => {
      animationFrameId = requestAnimationFrame(draw);
      if (!isTabVisible) return;
      const frameInterval = isMobileViewport() ? 1000 / 20 : 1000 / 34;
      const elapsed = now - lastTime;
      if (elapsed < frameInterval) return;
      lastTime = now - (elapsed % frameInterval);

      const totalElapsed = Math.max(0, now - cycleStart);
      const phaseIndex = Math.floor(totalElapsed / colorIntervalMs) % colorCycle.length;
      const prevPhaseIndex = (phaseIndex - 1 + colorCycle.length) % colorCycle.length;
      const phaseProgressMs = totalElapsed % colorIntervalMs;
      const blendT =
        totalElapsed < colorIntervalMs
          ? 1
          : Math.min(1, phaseProgressMs / blendDurationMs);

      const currentPalette = colorCycle[phaseIndex];
      const previousPalette = colorCycle[prevPhaseIndex];
      const baseColor = formatRgb(previousPalette.baseRgb, currentPalette.baseRgb, blendT);
      const brightColor = formatRgb(previousPalette.brightRgb, currentPalette.brightRgb, blendT);

      // Classic Matrix dark trail fade on #050807
      ctx.fillStyle = 'rgba(5, 8, 7, 0.16)';
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < columnStates.length; i++) {
        const col = columnStates[i];
        const x = i * colStep;
        const y = col.y * fontSize;

        let ch = '';
        if (col.word && col.wordIdx < col.word.length) {
          ch = col.word[col.wordIdx++];
        } else {
          ch = chars[Math.floor(Math.random() * chars.length)];
          if (Math.random() < 0.002) {
            col.word = toolKeywords[Math.floor(Math.random() * toolKeywords.length)];
            col.wordIdx = 0;
          }
        }

        ctx.fillStyle = col.isBright ? brightColor : baseColor;
        ctx.fillText(ch, x, y);
        col.y += col.speed;

        if (y > height && Math.random() > 0.975) {
          col.y = 0;
          col.speed = 0.7 + Math.random() * 1.4;
          col.isBright = Math.random() < 0.2;
          col.word = Math.random() < 0.04 ? toolKeywords[Math.floor(Math.random() * toolKeywords.length)] : null;
          col.wordIdx = 0;
        }
      }
    };

    // Defer animation start briefly so first contentful paint & hydration finish immediately on mobile
    startTimer = setTimeout(() => {
      animationFrameId = requestAnimationFrame(draw);
    }, 250);

    return () => {
      if (startTimer) clearTimeout(startTimer);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (resizeTimer) clearTimeout(resizeTimer);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-35"
    />
  );
};
