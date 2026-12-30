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

    // Classic deep "vert sapin" (pine / fir green) canvas background
    const BG_HEX = '#0f3d2e';

    const detectTier = () => {
      const w = window.innerWidth;
      const isCoarse =
        Boolean(window.matchMedia?.('(pointer: coarse)').matches) ||
        (navigator.maxTouchPoints > 0 && w < 1024);
      if (w < 768) {
        return {
          tier: 'mobile' as const,
          renderScale: 0.6,
          colStep: 26,
          fontSize: 13,
          idleInterval: 1000 / 8,
          scrollInterval: 0,
          maxColumns: 15,
          fadeFill: 'rgba(15, 61, 46, 0.16)',
          speedMin: 0.25,
          speedSpread: 0.3,
          sparkleChance: 0.26
        };
      }
      if (isCoarse) {
        return {
          tier: 'tablet' as const,
          renderScale: 0.75,
          colStep: 28,
          fontSize: 14,
          idleInterval: 1000 / 12,
          scrollInterval: 1000 / 4,
          maxColumns: 32,
          fadeFill: 'rgba(15, 61, 46, 0.14)',
          speedMin: 0.25,
          speedSpread: 0.32,
          sparkleChance: 0.28
        };
      }
      return {
        tier: 'desktop' as const,
        renderScale: 1,
        colStep: 22,
        fontSize: 15,
        idleInterval: 1000 / 18,
        scrollInterval: 1000 / 8,
        maxColumns: 68,
        fadeFill: 'rgba(15, 61, 46, 0.11)',
        speedMin: 0.24,
        speedSpread: 0.34,
        sparkleChance: 0.3
      };
    };

    let config = detectTier();
    let width = 1;
    let height = 1;
    let colStep = config.colStep;

    const chars = '0123456789ABCDEFXYZｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ';
    const toolKeywords = ['FIXPDF', 'WEBP', 'AVIF', 'PDF', 'PNG', 'SVG', 'OCR'];

    // Luminous high-contrast palette crafted to sparkle vividly on vert sapin (#0f3d2e).
    // Cycles smoothly every 1 second (1000 ms) across electric blue, gold, fuchsia, crisp silver, emerald, and jewel accents.
    const rainThemes: {
      base: string;
      secondary: string;
      sparkle: string;
      glint: string;
    }[] = [
      { base: '#38bdf8', secondary: '#60a5fa', sparkle: '#bae6fd', glint: '#fde047' }, // Electric Blue
      { base: '#facc15', secondary: '#eab308', sparkle: '#fef08a', glint: '#f0abfc' }, // Luminous Gold Yellow
      { base: '#e879f9', secondary: '#d946ef', sparkle: '#f5d0fe', glint: '#fde047' }, // Vivid Fuchsia
      { base: '#cbd5e1', secondary: '#94a3b8', sparkle: '#f8fafc', glint: '#34d399' }, // Crisp Silver & Obsidian Spark
      { base: '#34d399', secondary: '#10b981', sparkle: '#a7f3d0', glint: '#fde047' }, // Sparkling Emerald Green
      { base: '#818cf8', secondary: '#6366f1', sparkle: '#c7d2fe', glint: '#fb7185' }, // Royal Sapphire Glow
      { base: '#f472b6', secondary: '#ec4899', sparkle: '#fbcfe8', glint: '#34d399' }, // Hot Magenta
      { base: '#fbbf24', secondary: '#f59e0b', sparkle: '#fde68a', glint: '#e879f9' }, // Warm Champagne Gold
      { base: '#2dd4bf', secondary: '#14b8a6', sparkle: '#99f6e4', glint: '#f472b6' }, // Luminous Teal
      { base: '#fb7185', secondary: '#f43f5e', sparkle: '#fecdd3', glint: '#7dd3fc' }  // Coral Rose
    ];

    interface ColumnState {
      y: number;
      speed: number;
      word: string | null;
      wordIdx: number;
      accentOffset: number;
    }

    let columnStates: ColumnState[] = [];
    const initColumns = () => {
      config = detectTier();
      width = canvas.width = Math.max(1, Math.floor(window.innerWidth * config.renderScale));
      height = canvas.height = Math.max(1, Math.floor(window.innerHeight * config.renderScale));

      const naturalColumns = Math.max(4, Math.ceil(width / config.colStep));
      const columns = Math.min(naturalColumns, config.maxColumns);
      colStep = width / columns;

      ctx.fillStyle = BG_HEX;
      ctx.fillRect(0, 0, width, height);
      ctx.font = `700 ${config.fontSize}px "JetBrains Mono", Consolas, monospace`;

      columnStates = Array.from({ length: columns }, (_, i) => ({
        y: Math.random() * -50 + Math.random() * (height / config.fontSize) * 0.4,
        speed: config.speedMin + Math.random() * config.speedSpread,
        word:
          Math.random() < (config.tier === 'mobile' ? 0.03 : 0.04)
            ? toolKeywords[Math.floor(Math.random() * toolKeywords.length)]
            : null,
        wordIdx: 0,
        accentOffset: i % 3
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

      // Change the falling rain's active color palette every 1 second (1000 ms)
      const secondTick = Math.floor((now - cycleStart) / 1000);
      const theme = rainThemes[secondTick % rainThemes.length];
      const partnerTheme = rainThemes[(secondTick + 3) % rainThemes.length];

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
          if (Math.random() < 0.003) {
            col.word = toolKeywords[(Math.random() * toolKeywords.length) | 0];
            col.wordIdx = 0;
          }
        }

        const isSparkle = Math.random() < config.sparkleChance;
        // Blend primary 1-second theme with harmonious partner accents across columns
        const activeTheme = col.accentOffset === 2 ? partnerTheme : theme;

        if (isSparkle) {
          ctx.fillStyle = activeTheme.sparkle;
        } else if (col.accentOffset === 1) {
          ctx.fillStyle = activeTheme.secondary;
        } else {
          ctx.fillStyle = activeTheme.base;
        }

        ctx.fillText(ch, x, y);

        // Crisp twinkling sparkle glints around falling characters
        if (isSparkle && Math.random() < 0.45 && y > 0 && y < height) {
          ctx.fillStyle = activeTheme.glint;
          ctx.fillRect(x + fontSize * 0.55, y - fontSize * 0.65, 2.5, 2.5);
          if (Math.random() < 0.4) {
            ctx.fillStyle = activeTheme.secondary;
            ctx.fillRect(x + fontSize * 0.15, y - fontSize * 0.9, 2, 2);
          }
        }

        col.y += col.speed;

        if (y > height && Math.random() > 0.972) {
          col.y = 0;
          col.speed = config.speedMin + Math.random() * config.speedSpread;
          col.accentOffset = (col.accentOffset + 1) % 3;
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

    const delayMs = config.tier === 'mobile' ? 450 : config.tier === 'tablet' ? 320 : 180;
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    startTimer = setTimeout(() => {
      if (typeof winWithIdle.requestIdleCallback === 'function') {
        idleCallbackId = winWithIdle.requestIdleCallback(startLoop, { timeout: 500 });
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
      className="pointer-events-none fixed inset-0 w-full h-full z-0 opacity-70 md:opacity-80 contain-strict"
    />
  );
};
