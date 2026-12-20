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
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId = 0;
    let startTimer: ReturnType<typeof setTimeout> | null = null;
    let idleCallbackId: number | null = null;
    let scrollResumeTimer: ReturnType<typeof setTimeout> | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    let isScrolling = false;
    let needsTimeReset = false;

    const detectTier = () => {
      const w = window.innerWidth;
      const isCoarse =
        Boolean(window.matchMedia?.('(pointer: coarse)').matches) ||
        (navigator.maxTouchPoints > 0 && w < 1024);
      if (w < 768) {
        return {
          tier: 'mobile' as const,
          renderScale: 0.5,
          colStep: 28,
          fontSize: 11,
          idleInterval: 1000 / 10, // 10 fps on phones
          scrollInterval: 0, // pause completely while actively scrolling on phones
          maxColumns: 12,
          fadeFill: 'rgba(5, 8, 7, 0.2)',
          speedMin: 0.72,
          speedSpread: 0.85,
          sparkleChance: 0.14
        };
      }
      if (isCoarse) {
        return {
          tier: 'tablet' as const,
          renderScale: 0.7,
          colStep: 34,
          fontSize: 12,
          idleInterval: 1000 / 16, // 16 fps on touch tablets
          scrollInterval: 1000 / 4, // throttle to 4 fps during scroll
          maxColumns: 28,
          fadeFill: 'rgba(5, 8, 7, 0.17)',
          speedMin: 0.75,
          speedSpread: 1.05,
          sparkleChance: 0.16
        };
      }
      return {
        tier: 'desktop' as const,
        renderScale: 1,
        colStep: 22,
        fontSize: 14,
        idleInterval: 1000 / 32, // 32 fps on desktop
        scrollInterval: 1000 / 12, // throttle to 12 fps during scroll
        maxColumns: 64,
        fadeFill: 'rgba(5, 8, 7, 0.14)',
        speedMin: 0.7,
        speedSpread: 1.35,
        sparkleChance: 0.18
      };
    };

    let config = detectTier();
    let width = 1;
    let height = 1;
    let colStep = config.colStep;

    const chars = '0101101001ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜXYZ0123456789';
    const toolKeywords = ['FIXPDF', 'WEBP', 'AVIF', 'PDF->PNG', 'EXIF_CLR', 'SVG_OPT', 'ZIP_PACK'];

    // Precompute smooth multi-color falling palette (zero per-frame RGB string allocations):
    // Crisp White -> Sparkling Blue -> Sparkling Yellow -> Rose Fuchsia -> repeat
    const keyStops: { base: [number, number, number]; sparkle: [number, number, number] }[] = [
      { base: [248, 250, 252], sparkle: [255, 255, 255] }, // Crisp White
      { base: [56, 189, 248], sparkle: [224, 247, 255] },  // Sparkling Electric Blue
      { base: [250, 204, 21], sparkle: [255, 253, 215] },  // Sparkling Gold Yellow
      { base: [244, 63, 152], sparkle: [255, 224, 242] }   // Rose Fuchsia
    ];

    const STEPS_PER_STOP = 6;
    const TOTAL_STEPS = keyStops.length * STEPS_PER_STOP;
    const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

    const baseColors: string[] = [];
    const sparkleColors: string[] = [];
    for (let s = 0; s < TOTAL_STEPS; s++) {
      const stopIdx = Math.floor(s / STEPS_PER_STOP);
      const nextIdx = (stopIdx + 1) % keyStops.length;
      const t = (s % STEPS_PER_STOP) / STEPS_PER_STOP;
      const a = keyStops[stopIdx];
      const b = keyStops[nextIdx];
      baseColors.push(
        `rgb(${lerp(a.base[0], b.base[0], t)}, ${lerp(a.base[1], b.base[1], t)}, ${lerp(a.base[2], b.base[2], t)})`
      );
      sparkleColors.push(
        `rgb(${lerp(a.sparkle[0], b.sparkle[0], t)}, ${lerp(a.sparkle[1], b.sparkle[1], t)}, ${lerp(a.sparkle[2], b.sparkle[2], t)})`
      );
    }

    interface ColumnState {
      y: number;
      speed: number;
      word: string | null;
      wordIdx: number;
      colorOffset: number;
    }

    let columnStates: ColumnState[] = [];
    const initColumns = () => {
      config = detectTier();
      width = canvas.width = Math.max(1, Math.floor(window.innerWidth * config.renderScale));
      height = canvas.height = Math.max(1, Math.floor(window.innerHeight * config.renderScale));

      const naturalColumns = Math.max(4, Math.ceil(width / config.colStep));
      const columns = Math.min(naturalColumns, config.maxColumns);
      colStep = width / columns;

      ctx.fillStyle = '#050807';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${config.fontSize}px "JetBrains Mono", Consolas, monospace`;

      columnStates = Array.from({ length: columns }, (_, i) => ({
        y: Math.random() * -80,
        speed: config.speedMin + Math.random() * config.speedSpread,
        word:
          Math.random() < (config.tier === 'mobile' ? 0.03 : 0.04)
            ? toolKeywords[Math.floor(Math.random() * toolKeywords.length)]
            : null,
        wordIdx: 0,
        colorOffset: (i * 3) % TOTAL_STEPS
      }));
    };

    initColumns();

    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      const nextConfig = detectTier();
      const expectedWidth = Math.max(1, Math.floor(window.innerWidth * nextConfig.renderScale));
      if (nextConfig.tier === config.tier && Math.abs(expectedWidth - width) < 8) return;
      resizeTimer = setTimeout(initColumns, 220);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    const markScrolling = () => {
      isScrolling = true;
      if (scrollResumeTimer) clearTimeout(scrollResumeTimer);
      scrollResumeTimer = setTimeout(
        () => {
          isScrolling = false;
          needsTimeReset = true;
        },
        config.tier === 'mobile' ? 240 : 180
      );
    };
    window.addEventListener('scroll', markScrolling, { passive: true });
    window.addEventListener('touchmove', markScrolling, { passive: true });

    let isTabVisible = !document.hidden;
    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) needsTimeReset = true;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const cycleStart = performance.now();
    let lastTime = cycleStart;

    const draw = (now: number) => {
      animationFrameId = requestAnimationFrame(draw);
      if (!isTabVisible) return;
      if (isScrolling && config.scrollInterval === 0) return;

      if (needsTimeReset) {
        lastTime = now;
        needsTimeReset = false;
      }

      const activeInterval = isScrolling ? config.scrollInterval : config.idleInterval;
      const elapsed = now - lastTime;
      if (elapsed < activeInterval) return;
      lastTime = now - (elapsed % activeInterval);

      // Slow global drift combined with each letter's vertical fall creates smooth shifting colors as letters drop
      const timeShift = ((now - cycleStart) * 0.0028) % TOTAL_STEPS;

      ctx.fillStyle = config.fadeFill;
      ctx.fillRect(0, 0, width, height);

      const fontSize = config.fontSize;
      for (let i = 0; i < columnStates.length; i++) {
        const col = columnStates[i];
        const x = i * colStep;
        const y = col.y * fontSize;

        let ch = '';
        if (col.word && col.wordIdx < col.word.length) {
          ch = col.word[col.wordIdx++];
        } else {
          ch = chars[(Math.random() * chars.length) | 0];
          if (Math.random() < 0.002) {
            col.word = toolKeywords[(Math.random() * toolKeywords.length) | 0];
            col.wordIdx = 0;
          }
        }

        // Color transitions smoothly through White -> Blue -> Yellow -> Rose Fuchsia as each letter falls down
        const paletteIdx =
          (((col.y * 0.55 + col.colorOffset + timeShift) | 0) % TOTAL_STEPS + TOTAL_STEPS) %
          TOTAL_STEPS;
        const isSparkle = Math.random() < config.sparkleChance;

        ctx.fillStyle = isSparkle ? sparkleColors[paletteIdx] : baseColors[paletteIdx];
        ctx.fillText(ch, x, y);

        // Occasional tiny sparkling glint (no shadowBlur, ultra-cheap 2x2 fillRect)
        if (isSparkle && Math.random() < 0.35 && y > 0 && y < height) {
          ctx.fillRect(x + fontSize * 0.55, y - fontSize * 0.65, 2, 2);
        }

        col.y += col.speed;

        if (y > height && Math.random() > 0.975) {
          col.y = 0;
          col.speed = config.speedMin + Math.random() * config.speedSpread;
          col.colorOffset = (Math.random() * TOTAL_STEPS) | 0;
          col.word =
            Math.random() < (config.tier === 'mobile' ? 0.03 : 0.04)
              ? toolKeywords[(Math.random() * toolKeywords.length) | 0]
              : null;
          col.wordIdx = 0;
        }
      }
    };

    const startLoop = () => {
      needsTimeReset = true;
      animationFrameId = requestAnimationFrame(draw);
    };

    const delayMs = config.tier === 'mobile' ? 600 : config.tier === 'tablet' ? 400 : 250;
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    startTimer = setTimeout(() => {
      if (typeof winWithIdle.requestIdleCallback === 'function') {
        idleCallbackId = winWithIdle.requestIdleCallback(startLoop, { timeout: 600 });
      } else {
        startLoop();
      }
    }, delayMs);

    return () => {
      if (startTimer) clearTimeout(startTimer);
      if (idleCallbackId !== null && typeof winWithIdle.cancelIdleCallback === 'function') {
        winWithIdle.cancelIdleCallback(idleCallbackId);
      }
      if (scrollResumeTimer) clearTimeout(scrollResumeTimer);
      if (resizeTimer) clearTimeout(resizeTimer);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', markScrolling);
      window.removeEventListener('touchmove', markScrolling);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 w-full h-full z-0 opacity-35 md:opacity-45 contain-strict"
    />
  );
};
