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

    // Rich warm golden champagne canvas background
    const BG_HEX = '#e5cb8f';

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
          idleInterval: 1000 / 10,
          scrollInterval: 0,
          maxColumns: 15,
          fadeFill: 'rgba(229, 203, 143, 0.18)',
          speedMin: 0.4,
          speedSpread: 0.45,
          sparkleChance: 0.26
        };
      }
      if (isCoarse) {
        return {
          tier: 'tablet' as const,
          renderScale: 0.75,
          colStep: 28,
          fontSize: 14,
          idleInterval: 1000 / 14,
          scrollInterval: 1000 / 4,
          maxColumns: 32,
          fadeFill: 'rgba(229, 203, 143, 0.15)',
          speedMin: 0.4,
          speedSpread: 0.5,
          sparkleChance: 0.28
        };
      }
      return {
        tier: 'desktop' as const,
        renderScale: 1,
        colStep: 22,
        fontSize: 15,
        idleInterval: 1000 / 24,
        scrollInterval: 1000 / 10,
        maxColumns: 68,
        fadeFill: 'rgba(229, 203, 143, 0.12)',
        speedMin: 0.38,
        speedSpread: 0.55,
        sparkleChance: 0.3
      };
    };

    let config = detectTier();
    let width = 1;
    let height = 1;
    let colStep = config.colStep;

    const chars = '0123456789ABCDEFXYZｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ';
    const toolKeywords = ['FIXPDF', 'WEBP', 'AVIF', 'PDF', 'PNG', 'SVG', 'OCR'];

    // High-contrast jewel-tone palette crafted to POP clearly on warm golden champagne (#e5cb8f).
    // No pale yellow or white text that washes out; shifts smoothly every 1 second (1000 ms).
    const rainThemes: {
      base: string;
      secondary: string;
      sparkle: string;
      glint: string;
    }[] = [
      { base: '#061a52', secondary: '#0f3380', sparkle: '#1d4ed8', glint: '#fde047' }, // Dark Blue
      { base: '#78350f', secondary: '#a16207', sparkle: '#b45309', glint: '#0b256b' }, // Deep Gold-Yellow
      { base: '#701a75', secondary: '#a21caf', sparkle: '#c026d3', glint: '#111827' }, // Rich Fuchsia
      { base: '#050505', secondary: '#1f2937', sparkle: '#374151', glint: '#d97706' }, // Jet Black
      { base: '#064e3b', secondary: '#047857', sparkle: '#059669', glint: '#fde047' }, // Sparkling Green
      { base: '#172554', secondary: '#1e40af', sparkle: '#2563eb', glint: '#e11d48' }, // Royal Sapphire
      { base: '#831843', secondary: '#be185d', sparkle: '#db2777', glint: '#064e3b' }, // Vivid Magenta
      { base: '#713f12', secondary: '#92400e', sparkle: '#ca8a04', glint: '#701a75' }, // Burnished Amber Gold
      { base: '#134e4a', secondary: '#0f766e', sparkle: '#0d9488', glint: '#be185d' }, // Deep Emerald Teal
      { base: '#881337', secondary: '#9f1239', sparkle: '#be123c', glint: '#1e3a8a' }  // Ruby Berry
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
