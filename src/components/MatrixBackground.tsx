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
          fadeFill: 'rgba(5, 8, 7, 0.24)',
          speedMin: 0.75,
          speedSpread: 0.9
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
          fadeFill: 'rgba(5, 8, 7, 0.2)',
          speedMin: 0.75,
          speedSpread: 1.05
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
        fadeFill: 'rgba(5, 8, 7, 0.16)',
        speedMin: 0.7,
        speedSpread: 1.4
      };
    };

    let config = detectTier();
    let width = 1;
    let height = 1;
    let colStep = config.colStep;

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
      config = detectTier();
      width = canvas.width = Math.max(1, Math.floor(window.innerWidth * config.renderScale));
      height = canvas.height = Math.max(1, Math.floor(window.innerHeight * config.renderScale));

      const naturalColumns = Math.max(4, Math.ceil(width / config.colStep));
      const columns = Math.min(naturalColumns, config.maxColumns);
      // Evenly spread columns across the viewport when capped for lower particle count
      colStep = width / columns;

      ctx.fillStyle = '#050807';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${config.fontSize}px "JetBrains Mono", Consolas, monospace`;

      columnStates = Array.from({ length: columns }, () => ({
        y: Math.random() * -80,
        speed: config.speedMin + Math.random() * config.speedSpread,
        word:
          Math.random() < (config.tier === 'mobile' ? 0.03 : 0.04)
            ? toolKeywords[Math.floor(Math.random() * toolKeywords.length)]
            : null,
        wordIdx: 0,
        isBright: Math.random() < 0.2
      }));
    };

    initColumns();

    const handleResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      // Ignore mobile URL-bar height shifts so canvas isn't reset during touch scroll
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

    interface MatrixPalette {
      baseRgb: [number, number, number];
      brightRgb: [number, number, number];
      baseStr: string;
      brightStr: string;
    }

    // Cycle Matrix rain colors every 2 seconds: White -> Yellow -> Light Blue -> Green -> repeat
    const colorCycle: MatrixPalette[] = [
      {
        baseRgb: [241, 245, 249],
        brightRgb: [255, 255, 255],
        baseStr: 'rgb(241, 245, 249)',
        brightStr: 'rgb(255, 255, 255)'
      },
      {
        baseRgb: [250, 204, 21],
        brightRgb: [254, 249, 195],
        baseStr: 'rgb(250, 204, 21)',
        brightStr: 'rgb(254, 249, 195)'
      },
      {
        baseRgb: [125, 211, 252],
        brightRgb: [224, 242, 254],
        baseStr: 'rgb(125, 211, 252)',
        brightStr: 'rgb(224, 242, 254)'
      },
      {
        baseRgb: [0, 255, 102],
        brightRgb: [236, 253, 245],
        baseStr: 'rgb(0, 255, 102)',
        brightStr: 'rgb(236, 253, 245)'
      }
    ];

    const lerpChannel = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
    const formatRgb = (a: [number, number, number], b: [number, number, number], t: number) =>
      `rgb(${lerpChannel(a[0], b[0], t)}, ${lerpChannel(a[1], b[1], t)}, ${lerpChannel(a[2], b[2], t)})`;

    const cycleStart = performance.now();
    let lastTime = cycleStart;
    const colorIntervalMs = 2000;
    const blendDurationMs = 300;
    let lastBaseColor = colorCycle[0].baseStr;
    let lastBrightColor = colorCycle[0].brightStr;
    let lastColorKey = 0;

    const draw = (now: number) => {
      animationFrameId = requestAnimationFrame(draw);
      if (!isTabVisible) return;

      if (isScrolling) {
        if (config.scrollInterval === 0) return;
      }

      if (needsTimeReset) {
        lastTime = now;
        needsTimeReset = false;
      }

      const activeInterval = isScrolling ? config.scrollInterval : config.idleInterval;
      const elapsed = now - lastTime;
      if (elapsed < activeInterval) return;
      lastTime = now - (elapsed % activeInterval);

      const totalElapsed = Math.max(0, now - cycleStart);
      const phaseIndex = Math.floor(totalElapsed / colorIntervalMs) % colorCycle.length;
      const phaseProgressMs = totalElapsed % colorIntervalMs;
      const isBlending = totalElapsed >= colorIntervalMs && phaseProgressMs < blendDurationMs;
      const colorKey = isBlending ? -1 : phaseIndex;

      if (colorKey !== lastColorKey) {
        const currentPalette = colorCycle[phaseIndex];
        if (!isBlending) {
          lastBaseColor = currentPalette.baseStr;
          lastBrightColor = currentPalette.brightStr;
        } else {
          const prevPhaseIndex = (phaseIndex - 1 + colorCycle.length) % colorCycle.length;
          const blendT = Math.min(1, phaseProgressMs / blendDurationMs);
          const previousPalette = colorCycle[prevPhaseIndex];
          lastBaseColor = formatRgb(previousPalette.baseRgb, currentPalette.baseRgb, blendT);
          lastBrightColor = formatRgb(previousPalette.brightRgb, currentPalette.brightRgb, blendT);
        }
        lastColorKey = colorKey;
      }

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

        ctx.fillStyle = col.isBright ? lastBrightColor : lastBaseColor;
        ctx.fillText(ch, x, y);
        col.y += col.speed;

        if (y > height && Math.random() > 0.975) {
          col.y = 0;
          col.speed = config.speedMin + Math.random() * config.speedSpread;
          col.isBright = Math.random() < 0.2;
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
      className="pointer-events-none fixed inset-0 w-full h-full z-0 opacity-30 md:opacity-35 contain-strict"
    />
  );
};
