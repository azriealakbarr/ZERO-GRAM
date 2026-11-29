import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';

/*
 * Realistic 3D Orthographic Globe powered by planetary.js-1.1.2 + TopoJSON world-110m-withlakes
 * Preserves cross-border trajectory arcs and precision angled leader lines to location callouts.
 */

interface GlobeNode {
  lon: number;
  lat: number;
  labelKey: string;
  color: string;
  dx1: number;
  dy1: number;
  dx2: number;
  align: 'left' | 'right';
}

const NODES: GlobeNode[] = [
  {
    lon: 126.97,
    lat: 37.56,
    labelKey: 'portal.globe.seoul',
    color: '#38bdf8',
    dx1: 24,
    dy1: -22,
    dx2: 20,
    align: 'left',
  },
  {
    lon: 128.6,
    lat: 35.87,
    labelKey: 'portal.globe.daegu',
    color: '#ff7a59',
    dx1: 28,
    dy1: 14,
    dx2: 20,
    align: 'left',
  },
  {
    lon: 106.85,
    lat: -6.21,
    labelKey: 'portal.globe.jakarta',
    color: '#14f1d0',
    dx1: -24,
    dy1: -20,
    dx2: -20,
    align: 'right',
  },
  {
    lon: 107.61,
    lat: -6.91,
    labelKey: 'portal.globe.bandung',
    color: '#34d399',
    dx1: -26,
    dy1: 18,
    dx2: -20,
    align: 'right',
  },
  {
    lon: 113.7,
    lat: -8.17,
    labelKey: 'portal.globe.jember',
    color: '#fbbf24',
    dx1: 26,
    dy1: 22,
    dx2: 20,
    align: 'left',
  },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyGlobal = Record<string, any>;

let planetaryReadyPromise: Promise<unknown> | null = null;
let cachedWorldData: unknown = null;

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-planetary-src="${src}"]`) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === '1') {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    script.dataset.planetarySrc = src;
    script.onload = () => {
      script.dataset.loaded = '1';
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

function ensurePlanetaryLoaded(): Promise<unknown> {
  if (!planetaryReadyPromise) {
    planetaryReadyPromise = (async () => {
      await loadScriptOnce('/planetary/d3.v3.min.js');
      await loadScriptOnce('/planetary/topojson.v1.min.js');
      await loadScriptOnce('/planetary/planetaryjs.min.js');
      if (!cachedWorldData) {
        const res = await fetch('/planetary/world-110m-withlakes.json');
        cachedWorldData = await res.json();
      }
      return cachedWorldData;
    })();
  }
  return planetaryReadyPromise;
}

export function TelemetryGlobe() {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let planetInstance: any = null;
    let pingInterval = 0;

    ensurePlanetaryLoaded()
      .then((worldData) => {
        if (disposed || !canvasRef.current) return;
        const win = window as unknown as AnyGlobal;
        const planetaryjs = win.planetaryjs;
        const d3 = win.d3;
        const topojson = win.topojson;
        if (!planetaryjs || !d3 || !topojson || !worldData) return;

        const logicalSize = 520;
        const cx = logicalSize / 2;
        const cy = logicalSize / 2;
        const radius = 166;
        const dpr = Math.min(2, window.devicePixelRatio || 1);

        canvas.width = logicalSize * dpr;
        canvas.height = logicalSize * dpr;
        const baseCtx = canvas.getContext('2d');
        if (!baseCtx) return;

        const globe = planetaryjs.planet();
        planetInstance = globe;

        let isDragging = false;
        let userOffsetLon = 0;
        let userOffsetLat = 0;
        const startedAt = performance.now();

        // 1. TopoJSON dataset from planetary.js-1.1.2
        globe.loadPlugin(planetaryjs.plugins.topojson({ world: worldData }));

        // 2. Shaded 3D Ocean Sphere, Atmospheric Glow & Graticule
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        globe.loadPlugin((planet: any) => {
          const graticule = d3.geo.graticule().step([20, 20])();

          planet.onDraw(() => {
            const isDark = document.documentElement.classList.contains('dark');
            planet.withSavedContext((ctx: CanvasRenderingContext2D) => {
              ctx.scale(dpr, dpr);

              // Outer atmospheric corona
              const atmo = ctx.createRadialGradient(cx, cy, radius * 0.86, cx, cy, radius * 1.24);
              atmo.addColorStop(0, isDark ? 'rgba(20, 241, 208, 0.18)' : 'rgba(10, 12, 255, 0.14)');
              atmo.addColorStop(0.55, isDark ? 'rgba(56, 189, 248, 0.09)' : 'rgba(56, 189, 248, 0.07)');
              atmo.addColorStop(1, 'rgba(0, 0, 0, 0)');
              ctx.fillStyle = atmo;
              ctx.beginPath();
              ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
              ctx.fill();

              // 3D Lit Ocean Sphere
              const oceanGrad = ctx.createRadialGradient(
                cx - radius * 0.34,
                cy - radius * 0.34,
                radius * 0.1,
                cx,
                cy,
                radius,
              );
              if (isDark) {
                oceanGrad.addColorStop(0, '#13355c');
                oceanGrad.addColorStop(0.58, '#081b36');
                oceanGrad.addColorStop(1, '#040d1d');
              } else {
                oceanGrad.addColorStop(0, '#dbeafe');
                oceanGrad.addColorStop(0.62, '#93c5fd');
                oceanGrad.addColorStop(1, '#3b82f6');
              }
              ctx.beginPath();
              planet.path.context(ctx)({ type: 'Sphere' });
              ctx.fillStyle = oceanGrad;
              ctx.fill();

              // Precision Graticule
              ctx.beginPath();
              planet.path.context(ctx)(graticule);
              ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.1)';
              ctx.lineWidth = 0.65;
              ctx.stroke();
            });
          });
        });

        // 3. Real Continents, Lakes & Borders (scaled for HiDPI)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        globe.loadPlugin((planet: any) => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let landFeature: any = null;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let lakesFeature: any = null;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let bordersMesh: any = null;

          planet.onInit(() => {
            const world = planet.plugins.topojson.world;
            landFeature = topojson.feature(world, world.objects.land);
            if (world.objects.ne_110m_lakes) {
              lakesFeature = topojson.feature(world, world.objects.ne_110m_lakes);
            }
            bordersMesh = topojson.mesh(
              world,
              world.objects.countries,
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (a: any, b: any) => a.id !== b.id,
            );
          });

          planet.onDraw(() => {
            const isDark = document.documentElement.classList.contains('dark');
            planet.withSavedContext((ctx: CanvasRenderingContext2D) => {
              ctx.scale(dpr, dpr);

              // Continents
              ctx.beginPath();
              planet.path.context(ctx)(landFeature);
              const landGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
              if (isDark) {
                landGrad.addColorStop(0, '#1e5b56');
                landGrad.addColorStop(0.5, '#153e47');
                landGrad.addColorStop(1, '#0f293a');
              } else {
                landGrad.addColorStop(0, '#0f766e');
                landGrad.addColorStop(1, '#1e3a8a');
              }
              ctx.fillStyle = landGrad;
              ctx.fill();
              ctx.strokeStyle = isDark ? 'rgba(45, 212, 191, 0.45)' : 'rgba(255, 255, 255, 0.65)';
              ctx.lineWidth = 0.85;
              ctx.stroke();

              // Lakes
              if (lakesFeature) {
                ctx.beginPath();
                planet.path.context(ctx)(lakesFeature);
                ctx.fillStyle = isDark ? '#081b36' : '#93c5fd';
                ctx.fill();
              }

              // Country Borders
              if (bordersMesh) {
                ctx.beginPath();
                planet.path.context(ctx)(bordersMesh);
                ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(255, 255, 255, 0.38)';
                ctx.lineWidth = 0.55;
                ctx.stroke();
              }

              // Inner Specular Horizon Rim
              ctx.beginPath();
              ctx.arc(cx, cy, radius, 0, Math.PI * 2);
              ctx.strokeStyle = isDark ? 'rgba(103, 232, 249, 0.42)' : 'rgba(10, 12, 255, 0.28)';
              ctx.lineWidth = 1.4;
              ctx.stroke();
            });
          });
        });

        // 4. HiDPI Geo-Circle Pings + Cross-Border Arcs & Leader-Line Callouts
        const activePings: Array<{ lon: number; lat: number; color: string; born: number }> = [];

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        globe.loadPlugin((planet: any) => {
          const mainCorridor = {
            type: 'LineString',
            coordinates: [
              [126.97, 37.56],
              [106.85, -6.21],
            ],
          };
          const feederKorea = {
            type: 'LineString',
            coordinates: [
              [128.6, 35.87],
              [126.97, 37.56],
            ],
          };
          const feederJava = {
            type: 'LineString',
            coordinates: [
              [113.7, -8.17],
              [107.61, -6.91],
              [106.85, -6.21],
            ],
          };
          const interpolateCorridor = d3.geo.interpolate([126.97, 37.56], [106.85, -6.21]);

          planet.onDraw(() => {
            const now = performance.now();
            if (!isDragging) {
              const t = (now - startedAt) / 1000;
              const lon = -116 + Math.sin(t * 0.48) * 13 + userOffsetLon;
              const lat = -13 + Math.cos(t * 0.34) * 4 + userOffsetLat;
              planet.projection.rotate([lon, lat, 0]);
            }

            const isDark = document.documentElement.classList.contains('dark');
            const rot = planet.projection.rotate();
            const viewCenter: [number, number] = [-rot[0], -rot[1]];

            planet.withSavedContext((ctx: CanvasRenderingContext2D) => {
              ctx.scale(dpr, dpr);

              // Expanding Geo-Circle Radar Pings on Globe Surface
              for (let i = activePings.length - 1; i >= 0; i--) {
                const p = activePings[i];
                const age = now - p.born;
                if (age > 1900) {
                  activePings.splice(i, 1);
                  continue;
                }
                const progress = age / 1900;
                const circle = d3.geo
                  .circle()
                  .origin([p.lon, p.lat])
                  .angle(0.6 + progress * 6.2)();
                ctx.beginPath();
                planet.path.context(ctx)(circle);
                ctx.strokeStyle = p.color;
                ctx.globalAlpha = (1 - progress) * 0.75;
                ctx.lineWidth = 1.25;
                ctx.stroke();
                ctx.globalAlpha = 1;
              }

              // Secondary regional arcs
              ctx.beginPath();
              planet.path.context(ctx)(feederKorea);
              planet.path.context(ctx)(feederJava);
              ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
              ctx.lineWidth = 1.3;
              ctx.stroke();

              // Main Seoul <-> Jakarta Great-Circle Corridor Glow + Dashed Core
              ctx.beginPath();
              planet.path.context(ctx)(mainCorridor);
              ctx.strokeStyle = 'rgba(20, 241, 208, 0.28)';
              ctx.lineWidth = 5;
              ctx.stroke();

              ctx.beginPath();
              planet.path.context(ctx)(mainCorridor);
              ctx.strokeStyle = '#14f1d0';
              ctx.lineWidth = 2;
              ctx.setLineDash([5, 4]);
              ctx.lineDashOffset = -(now * 0.028);
              ctx.stroke();
              ctx.setLineDash([]);

              // Traveling Telemetry Pulse Packet along Great-Circle
              const packetCoord = interpolateCorridor(((now * 0.00038) % 1 + 1) % 1);
              if (d3.geo.distance(packetCoord, viewCenter) < Math.PI * 0.48) {
                const pt = planet.projection(packetCoord);
                if (pt) {
                  ctx.beginPath();
                  ctx.arc(pt[0], pt[1], 6, 0, Math.PI * 2);
                  ctx.fillStyle = 'rgba(20, 241, 208, 0.32)';
                  ctx.fill();
                  ctx.beginPath();
                  ctx.arc(pt[0], pt[1], 2.8, 0, Math.PI * 2);
                  ctx.fillStyle = '#ffffff';
                  ctx.fill();
                }
              }

              // Location Beacons + Angled Leader Lines + Callout Labels
              ctx.font = '600 10px "SF Mono", "JetBrains Mono", ui-monospace, monospace';
              ctx.textBaseline = 'middle';

              for (const n of NODES) {
                const angularDist = d3.geo.distance([n.lon, n.lat], viewCenter);
                if (angularDist > Math.PI * 0.46) continue;
                const projected = planet.projection([n.lon, n.lat]);
                if (!projected) continue;
                const [px, py] = projected;

                // Pulsing Beacon on City Coordinate
                const pulseR = 5.5 + 2.2 * Math.sin(now * 0.0045 + n.lat);
                ctx.beginPath();
                ctx.arc(px, py, pulseR, 0, Math.PI * 2);
                ctx.fillStyle = `${n.color}38`;
                ctx.fill();

                ctx.beginPath();
                ctx.arc(px, py, 3.4, 0, Math.PI * 2);
                ctx.fillStyle = n.color;
                ctx.fill();

                // Precision Angled Leader Line (Garis Penghubung Lokasi)
                const ex = px + n.dx1;
                const ey = py + n.dy1;
                const sx = ex + n.dx2;
                const sy = ey;

                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(ex, ey);
                ctx.lineTo(sx, sy);
                ctx.strokeStyle = isDark ? `${n.color}cc` : '#0a0cffbb';
                ctx.lineWidth = 1.15;
                ctx.stroke();

                ctx.beginPath();
                ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
                ctx.fillStyle = n.color;
                ctx.fill();

                // Callout Pill Badge
                const labelText = i18n.t(n.labelKey);
                const textW = ctx.measureText(labelText).width;
                const padX = 7;
                const boxH = 19;
                const boxW = textW + padX * 2;
                const boxX = n.align === 'left' ? sx + 5 : sx - 5 - boxW;
                const boxY = sy - boxH / 2;

                ctx.fillStyle = isDark ? 'rgba(9, 13, 24, 0.84)' : 'rgba(255, 255, 255, 0.92)';
                ctx.strokeStyle = isDark ? `${n.color}66` : 'rgba(10, 12, 255, 0.25)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.roundRect(boxX, boxY, boxW, boxH, 6);
                ctx.fill();
                ctx.stroke();

                ctx.textAlign = 'left';
                ctx.fillStyle = isDark ? '#f1f5f9' : '#0b0d14';
                ctx.fillText(labelText, boxX + padX, sy + 0.5);
              }
            });
          });
        });

        // 5. Interactive Pointer Drag via Planetary.js projection
        globe.projection.scale(radius).translate([cx, cy]).rotate([-116, -13, 0]);
        globe.draw(canvas);

        let pingIdx = 0;
        pingInterval = window.setInterval(() => {
          const target = NODES[pingIdx % NODES.length];
          pingIdx += 1;
          activePings.push({
            lon: target.lon,
            lat: target.lat,
            color: target.color,
            born: performance.now(),
          });
        }, 700);

        // Pointer drag handler (supports mouse & touch cleanly alongside HiDPI)
        let lastX = 0;
        let lastY = 0;
        const onDown = (e: PointerEvent) => {
          canvas.setPointerCapture(e.pointerId);
          isDragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
        };
        const onMove = (e: PointerEvent) => {
          if (!isDragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          userOffsetLon += dx * 0.35;
          userOffsetLat = Math.max(-45, Math.min(45, userOffsetLat - dy * 0.35));
          const rot = globe.projection.rotate();
          globe.projection.rotate([rot[0] + dx * 0.35, Math.max(-65, Math.min(65, rot[1] - dy * 0.35)), 0]);
        };
        const onUp = () => {
          isDragging = false;
        };

        canvas.addEventListener('pointerdown', onDown);
        canvas.addEventListener('pointermove', onMove);
        canvas.addEventListener('pointerup', onUp);
        canvas.addEventListener('pointercancel', onUp);
      })
      .catch(() => {
        // Fallback silent on unmount
      });

    return () => {
      disposed = true;
      if (pingInterval) clearInterval(pingInterval);
      if (planetInstance) planetInstance.stop();
    };
  }, []);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[490px]">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={t('portal.globe.ariaLabel')}
        className="size-full cursor-grab active:cursor-grabbing"
      />
    </div>
  );
}
