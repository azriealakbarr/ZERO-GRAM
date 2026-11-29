import { useEffect, useRef } from 'react';
// @ts-expect-error temp-pixelfx ships untyped pure ES modules
import { clearFrame, composite, createFrame, createFx } from '@pixelfx/core/index.js';
// @ts-expect-error temp-pixelfx effect module
import * as coinSpinFx from '@pixelfx/fx/pickups/coin-spin.js';
// @ts-expect-error temp-pixelfx effect module
import * as coinCollectFx from '@pixelfx/fx/ui/coin-collect.js';
// @ts-expect-error temp-pixelfx effect module
import * as hologramFx from '@pixelfx/fx/scifi/hologram.js';
// @ts-expect-error temp-pixelfx effect module
import * as healingBloomFx from '@pixelfx/fx/nature/healing-bloom.js';

export type PixelFxPreset = 'coin-spin' | 'coin-collect' | 'hologram' | 'bloom';

const PRESET_MAP = {
  'coin-spin': {
    mod: coinSpinFx,
    w: 64,
    h: 64,
    x: 32,
    y: 52,
    opts: {
      palette: ['#1e1206', '#4a2c08', '#86520c', '#d97706', '#f59e0b', '#fde047', '#fef9c3', '#ffffff'],
    },
  },
  'coin-collect': {
    mod: coinCollectFx,
    w: 176,
    h: 116,
    x: 88,
    y: 90,
    opts: {},
  },
  hologram: {
    mod: hologramFx,
    w: 112,
    h: 104,
    x: 56,
    y: 92,
    opts: {
      palette: ['#04131a', '#083344', '#0e7490', '#06b6d4', '#14f1d0', '#67e8f9', '#cffafe', '#ffffff'],
      split: '#ff3d81',
    },
  },
  bloom: {
    mod: healingBloomFx,
    w: 112,
    h: 96,
    x: 56,
    y: 78,
    opts: {
      palette: ['#052e16', '#065f46', '#059669', '#10b981', '#34d399', '#6ee7b7', '#d1fae5', '#ffffff'],
    },
  },
};

interface PixelFxCanvasProps {
  preset: PixelFxPreset;
  className?: string;
  replayKey?: number;
}

export function PixelFxCanvas({ preset, className = 'size-16', replayKey = 0 }: PixelFxCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cfg = PRESET_MAP[preset];
    canvas.width = cfg.w;
    canvas.height = cfg.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frame = createFrame(cfg.w, cfg.h);
    const img = new ImageData(cfg.w, cfg.h);
    let fx = createFx(cfg.mod, { x: cfg.x, y: cfg.y, ...cfg.opts });

    let rafId = 0;
    let last = performance.now();
    let visible = true;

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
    });
    io.observe(canvas);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!visible) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      fx.update(dt);
      if (fx.done?.()) {
        fx = createFx(cfg.mod, { x: cfg.x, y: cfg.y, ...cfg.opts });
      }
      clearFrame(frame);
      fx.draw(frame, 'back');
      fx.draw(frame, 'front');
      composite(frame, img.data, null);
      ctx.putImageData(img, 0, 0);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [preset, replayKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ imageRendering: 'pixelated' }}
      className={className}
    />
  );
}
