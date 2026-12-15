import React, { useEffect, useRef } from 'react';
import { GameStatus, HeroSkin } from '../types/game';

interface PixelGallowsCanvasProps {
  mistakes: number;
  maxMistakes: number;
  status: GameStatus;
  skin: HeroSkin;
  lastErrorTick: number;
  crtScanlines?: boolean;
}

const W = 224;
const H = 160;

interface Star {
  x: number;
  y: number;
  phase: number;
  bright: boolean;
}

interface Ember {
  x: number;
  y: number;
  vy: number;
  vx: number;
  life: number;
  maxLife: number;
}

interface Firefly {
  bx: number;
  by: number;
  phase: number;
  speed: number;
}

interface Confetti {
  x: number;
  y: number;
  vy: number;
  vx: number;
  color: string;
  size: number;
}

const STARS: Star[] = [
  { x: 16, y: 12, phase: 0.2, bright: true },
  { x: 31, y: 26, phase: 1.4, bright: false },
  { x: 52, y: 9, phase: 2.1, bright: false },
  { x: 68, y: 20, phase: 0.8, bright: true },
  { x: 96, y: 11, phase: 3.1, bright: false },
  { x: 118, y: 17, phase: 1.9, bright: false },
  { x: 146, y: 10, phase: 2.7, bright: true },
  { x: 162, y: 31, phase: 0.5, bright: false },
  { x: 204, y: 38, phase: 1.1, bright: false },
  { x: 22, y: 46, phase: 2.5, bright: false },
  { x: 44, y: 37, phase: 0.9, bright: true },
  { x: 155, y: 48, phase: 3.8, bright: false },
  { x: 174, y: 58, phase: 1.7, bright: false },
  { x: 107, y: 42, phase: 2.2, bright: false },
  { x: 58, y: 54, phase: 4.1, bright: false },
  { x: 202, y: 64, phase: 0.3, bright: true },
  { x: 132, y: 29, phase: 1.5, bright: false },
  { x: 82, y: 33, phase: 3.4, bright: false },
];

const FIREFLIES: Firefly[] = [
  { bx: 18, by: 112, phase: 0.4, speed: 1.4 },
  { bx: 44, by: 106, phase: 2.1, speed: 1.8 },
  { bx: 168, by: 110, phase: 1.2, speed: 1.5 },
  { bx: 198, by: 104, phase: 3.0, speed: 1.2 },
];

const SKIN_PALETTES: Record<
  HeroSkin,
  {
    skin: string;
    skinShadow: string;
    tunic: string;
    tunicShadow: string;
    tunicHighlight: string;
    trim: string;
    pants: string;
    boots: string;
    hat: string;
    hatAccent: string;
  }
> = {
  caballero: {
    skin: '#f6c89f',
    skinShadow: '#d99b72',
    tunic: '#64748b',
    tunicShadow: '#334155',
    tunicHighlight: '#94a3b8',
    trim: '#f59e0b',
    pants: '#334155',
    boots: '#451a03',
    hat: '#94a3b8',
    hatAccent: '#ef4444',
  },
  mago: {
    skin: '#f6c89f',
    skinShadow: '#d99b72',
    tunic: '#2563eb',
    tunicShadow: '#1e3a8a',
    tunicHighlight: '#60a5fa',
    trim: '#fbbf24',
    pants: '#1e3a8a',
    boots: '#581c87',
    hat: '#1d4ed8',
    hatAccent: '#fde047',
  },
  pirata: {
    skin: '#eab38c',
    skinShadow: '#c7875d',
    tunic: '#dc2626',
    tunicShadow: '#7f1d1d',
    tunicHighlight: '#f87171',
    trim: '#fef3c7',
    pants: '#1e293b',
    boots: '#292524',
    hat: '#b91c1c',
    hatAccent: '#f8fafc',
  },
  exploradora: {
    skin: '#f5c29b',
    skinShadow: '#cf8e64',
    tunic: '#059669',
    tunicShadow: '#064e3b',
    tunicHighlight: '#34d399',
    trim: '#d97706',
    pants: '#78350f',
    boots: '#451a03',
    hat: '#10b981',
    hatAccent: '#fcd34d',
  },
  astronauta: {
    skin: '#f6c89f',
    skinShadow: '#d99b72',
    tunic: '#e2e8f0',
    tunicShadow: '#94a3b8',
    tunicHighlight: '#ffffff',
    trim: '#f59e0b',
    pants: '#cbd5e1',
    boots: '#475569',
    hat: '#f8fafc',
    hatAccent: '#f59e0b',
  },
  ninja: {
    skin: '#f5c29b',
    skinShadow: '#cf8e64',
    tunic: '#1e293b',
    tunicShadow: '#0f172a',
    tunicHighlight: '#334155',
    trim: '#f43f5e',
    pants: '#0f172a',
    boots: '#020617',
    hat: '#1e293b',
    hatAccent: '#f43f5e',
  },
};

export const PixelGallowsCanvas: React.FC<PixelGallowsCanvasProps> = ({
  mistakes,
  maxMistakes,
  status,
  skin,
  lastErrorTick,
  crtScanlines = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flashRef = useRef<number>(0);
  const embersRef = useRef<Ember[]>([]);
  const confettiRef = useRef<Confetti[]>([]);
  const ghostOffsetRef = useRef<number>(0);

  useEffect(() => {
    if (lastErrorTick > 0) {
      flashRef.current = 1.0;
    }
  }, [lastErrorTick]);

  useEffect(() => {
    if (status === 'WON') {
      const colors = ['#fbbf24', '#10b981', '#38bdf8', '#f43f5e', '#fef3c7'];
      confettiRef.current = Array.from({ length: 42 }, (_, i) => ({
        x: 18 + ((i * 21) % (W - 36)),
        y: -((i * 13) % 80),
        vy: 0.45 + (i % 4) * 0.18,
        vx: ((i % 3) - 1) * 0.2,
        color: colors[i % colors.length],
        size: i % 3 === 0 ? 2 : 1,
      }));
    } else {
      confettiRef.current = [];
    }
    if (status !== 'LOST') {
      ghostOffsetRef.current = 0;
    }
  }, [status]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    const startTime = performance.now();

    const px = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const drawBackground = (t: number) => {
      // Multi-band night sky
      px(0, 0, W, 34, '#080b14');
      px(0, 34, W, 34, '#0f1526');
      px(0, 68, W, 32, '#161f38');
      px(0, 100, W, 28, '#1f2947');

      // Bayer checkerboard pixel dithering
      for (let x = 0; x < W; x += 2) {
        px(x, 33, 1, 1, '#0f1526');
        px(x + 1, 34, 1, 1, '#080b14');
        px(x, 67, 1, 1, '#161f38');
        px(x + 1, 68, 1, 1, '#0f1526');
        px(x, 99, 1, 1, '#1f2947');
        px(x + 1, 100, 1, 1, '#161f38');
      }

      // Twinkling stars
      STARS.forEach((star) => {
        const pulse = Math.sin(t * 2.2 + star.phase);
        if (star.bright && pulse > 0.2) {
          px(star.x, star.y, 1, 1, '#fef9c3');
          px(star.x - 1, star.y, 1, 1, '#94a3b8');
          px(star.x + 1, star.y, 1, 1, '#94a3b8');
          px(star.x, star.y - 1, 1, 1, '#94a3b8');
          px(star.x, star.y + 1, 1, 1, '#94a3b8');
        } else {
          px(star.x, star.y, 1, 1, pulse > -0.2 ? '#cbd5e1' : '#475569');
        }
      });

      // Crescent Pixel Moon + soft dither halo
      const mx = 184;
      const my = 15;
      for (let dy = -6; dy <= 16; dy += 2) {
        for (let dx = -6; dx <= 16; dx += 2) {
          const dist = Math.hypot(dx - 5, dy - 5);
          if (dist < 11 && dist > 5 && (dx + dy) % 4 === 0) {
            ctx.fillStyle = 'rgba(254, 243, 199, 0.08)';
            ctx.fillRect(mx + dx, my + dy, 2, 2);
          }
        }
      }
      px(mx + 2, my, 7, 1, '#fef3c7');
      px(mx + 1, my + 1, 9, 1, '#fef3c7');
      px(mx, my + 2, 10, 7, '#fef3c7');
      px(mx + 1, my + 9, 9, 1, '#fde68a');
      px(mx + 2, my + 10, 7, 1, '#fde68a');
      px(mx + 5, my + 1, 5, 1, '#080b14');
      px(mx + 6, my + 2, 5, 6, '#080b14');
      px(mx + 5, my + 8, 5, 2, '#080b14');

      // Drifting layered clouds
      const cloudOffset = prefersReduced ? 0 : Math.floor((t * 2.5) % (W + 48)) - 28;
      const drawCloud = (cx: number, cy: number) => {
        px(cx + 4, cy, 12, 2, '#283354');
        px(cx, cy + 2, 22, 3, '#202944');
        px(cx + 3, cy + 1, 14, 1, '#334169');
      };
      drawCloud((cloudOffset + 22) % (W + 34) - 22, 27);
      drawCloud(((cloudOffset * 0.65 + 128) % (W + 34)) - 22, 47);

      // Distant mountains & medieval citadel
      const mountainHeights = [
        106, 103, 99, 96, 97, 101, 104, 102, 98, 94, 91, 93, 97, 102, 106, 105, 100, 96, 93, 95, 99, 103, 105, 102, 98, 96, 99, 103,
      ];
      mountainHeights.forEach((mh, idx) => {
        px(idx * 8, mh, 8, 126 - mh, '#13192b');
        px(idx * 8, mh, 4, 2, '#1c2540'); // snow/moonlight rim
      });

      // Citadel towers on right
      px(174, 78, 18, 48, '#0e1322');
      px(172, 74, 4, 4, '#0e1322');
      px(181, 74, 4, 4, '#0e1322');
      px(190, 74, 4, 4, '#0e1322');
      px(180, 86, 3, 5, '#f59e0b');
      px(181, 87, 1, 2, '#fef08a');
      px(160, 92, 14, 34, '#0e1322');
      px(192, 94, 16, 32, '#0e1322');
      px(197, 101, 2, 3, '#f59e0b');

      // Pine silhouettes
      const drawPine = (tx: number, ty: number) => {
        px(tx + 3, ty, 2, 3, '#0b101b');
        px(tx + 2, ty + 3, 4, 3, '#0b101b');
        px(tx + 1, ty + 6, 6, 4, '#0b101b');
        px(tx, ty + 10, 8, 6, '#0b101b');
        px(tx + 3, ty + 16, 2, 5, '#0b101b');
      };
      drawPine(6, 104);
      drawPine(15, 108);
      drawPine(208, 105);

      // Detailed cobblestone courtyard ground
      px(0, 126, W, 34, '#1e2334');
      px(0, 126, W, 2, '#36405b');
      px(0, 128, W, 2, '#2a3248');
      for (let row = 0; row < 5; row++) {
        const y = 131 + row * 6;
        const offset = (row % 2) * 7;
        for (let x = offset; x < W; x += 14) {
          px(x, y, 11, 4, row % 2 === 0 ? '#293045' : '#23293b');
          px(x, y, 10, 1, '#3b4561');
          px(x + 1, y + 3, 9, 1, '#171b28');
        }
      }

      // Grass blades + tiny wildflower dots
      for (let gx = 4; gx < W; gx += 16) {
        const sway = prefersReduced ? 0 : Math.round(Math.sin(t * 2 + gx) * 0.5);
        px(gx, 124, 1, 2, '#1b4332');
        px(gx + 2 + sway, 122, 1, 4, '#2d6a4f');
        px(gx + 4, 124, 1, 2, '#1b4332');
        if (gx % 32 === 4) {
          px(gx + 2 + sway, 121, 1, 1, '#fde047');
        }
      }

      // Rustic wooden fence on right + perched pixel owl
      px(172, 112, 4, 14, '#4a2e1b');
      px(196, 112, 4, 14, '#4a2e1b');
      px(168, 115, 38, 2, '#5c3a21');
      px(168, 120, 38, 2, '#5c3a21');

      // Perched owl on post x=196
      const ox = 195;
      const oy = 104;
      px(ox + 1, oy, 4, 1, '#78716c');
      px(ox, oy + 1, 6, 6, '#57534e');
      px(ox + 1, oy + 4, 4, 3, '#a8a29e'); // chest
      px(ox, oy, 1, 1, '#a8a29e'); // ear tuft
      px(ox + 5, oy, 1, 1, '#a8a29e');
      const owlBlink = !prefersReduced && Math.sin(t * 1.4) > 0.94;
      if (!owlBlink) {
        px(ox + 1, oy + 2, 1, 1, '#fde047');
        px(ox + 4, oy + 2, 1, 1, '#fde047');
      }
      px(ox + 2, oy + 3, 2, 1, '#f59e0b'); // beak

      // Floating night fireflies
      if (!prefersReduced) {
        FIREFLIES.forEach((f) => {
          const fx = f.bx + Math.sin(t * f.speed + f.phase) * 7;
          const fy = f.by + Math.cos(t * f.speed * 1.3 + f.phase) * 4;
          const glow = Math.sin(t * 4 + f.phase) > 0;
          px(fx, fy, 1, 1, glow ? '#bef264' : '#65a30d');
        });
      }
    };

    const drawTorch = (t: number) => {
      const tx = 34;
      const ty = 94;

      // Wooden torch post + iron base
      px(tx, ty + 4, 3, 28, '#5c3a21');
      px(tx + 2, ty + 4, 1, 28, '#3d2514');
      px(tx - 1, ty + 2, 5, 3, '#475569');
      px(tx - 1, ty + 30, 5, 2, '#334155');

      // Warm dither aura
      const flicker = prefersReduced ? 0 : Math.sin(t * 11) * 1.2 + Math.cos(t * 7) * 0.8;
      const glowRadius = 18 + flicker;
      for (let dy = -18; dy <= 18; dy += 2) {
        for (let dx = -18; dx <= 18; dx += 2) {
          const dist = Math.hypot(dx, dy);
          if (dist < glowRadius && (dx + dy) % 4 === 0) {
            ctx.fillStyle = dist < 9 ? 'rgba(251, 191, 36, 0.24)' : 'rgba(245, 158, 11, 0.1)';
            ctx.fillRect(tx + 1 + dx, ty - 2 + dy, 2, 2);
          }
        }
      }

      // Multi-layer animated flame
      const hShift = prefersReduced ? 0 : Math.round(Math.sin(t * 14));
      px(tx - 1, ty - 2, 5, 4, '#ea580c');
      px(tx, ty - 5 + (hShift > 0 ? -1 : 0), 3, 5, '#f59e0b');
      px(tx + 1, ty - 8 + hShift, 1, 4, '#fbbf24');
      px(tx, ty - 1, 3, 3, '#fef08a');
      px(tx + 1, ty, 1, 2, '#ffffff');

      // Rising ember particles
      if (!prefersReduced) {
        if (Math.random() < 0.26) {
          embersRef.current.push({
            x: tx + 1 + (Math.random() * 4 - 2),
            y: ty - 6,
            vy: -0.25 - Math.random() * 0.35,
            vx: (Math.random() - 0.5) * 0.25,
            life: 0,
            maxLife: 24 + Math.random() * 20,
          });
        }
        embersRef.current = embersRef.current.filter((e) => {
          e.x += e.vx;
          e.y += e.vy;
          e.life += 1;
          const color = e.life < 10 ? '#fef08a' : e.life < 20 ? '#f59e0b' : '#dc2626';
          px(e.x, e.y, 1, 1, color);
          return e.life < e.maxLife;
        });
      }
    };

    const drawGallows = (t: number) => {
      // Base platform with moss & wood grain
      px(62, 122, 94, 5, '#5c3a21');
      px(62, 122, 94, 1, '#855331');
      px(62, 126, 94, 2, '#3b2312');
      px(68, 127, 6, 3, '#3b2312');
      px(144, 127, 6, 3, '#3b2312');
      // Subtle moss patches
      px(64, 122, 5, 1, '#2d6a4f');
      px(148, 122, 4, 1, '#2d6a4f');

      // Vertical main post with wood grain shading
      px(78, 24, 8, 98, '#6b4226');
      px(78, 24, 2, 98, '#8c5835'); // torch-side rim light
      px(84, 24, 2, 98, '#462a16');
      px(81, 48, 1, 12, '#462a16');
      px(80, 82, 1, 15, '#462a16');

      // Top horizontal beam
      px(73, 22, 68, 6, '#6b4226');
      px(73, 22, 68, 2, '#8c5835');
      px(73, 27, 68, 1, '#462a16');

      // Diagonal support beam
      for (let i = 0; i < 20; i++) {
        px(86 + i, 46 - i, 4, 4, '#5c3a21');
        px(86 + i, 46 - i, 2, 1, '#855331');
      }

      // Iron brackets & bolts
      px(80, 24, 2, 2, '#cbd5e1');
      px(126, 23, 2, 4, '#64748b');
      px(80, 118, 3, 4, '#64748b');

      // Small hanging iron lantern on left side of post
      const lanternSwing = prefersReduced ? 0 : Math.round(Math.sin(t * 2.4) * 0.6);
      px(71, 34, 7, 2, '#475569');
      px(72 + lanternSwing, 36, 1, 3, '#64748b');
      px(70 + lanternSwing, 39, 5, 6, '#334155');
      px(71 + lanternSwing, 40, 3, 4, '#fbbf24');
      px(72 + lanternSwing, 41, 1, 2, '#ffffff');
    };

    const drawHero = (
      cx: number,
      cy: number,
      partsCount: number,
      t: number,
      isWinning: boolean,
      isLost: boolean
    ) => {
      const pal = SKIN_PALETTES[skin];
      const breathe = prefersReduced || isLost ? 0 : Math.round(Math.sin(t * 3) * 0.6);
      const jump = isWinning && !prefersReduced ? Math.round(Math.abs(Math.sin(t * 6)) * 7) : 0;
      const baseY = cy - jump;

      const showHead = isWinning || partsCount >= 1;
      const showTorso = isWinning || partsCount >= 2;
      const showLeftArm = isWinning || partsCount >= 3;
      const showRightArm = isWinning || partsCount >= 4;
      const showLeftLeg = isWinning || partsCount >= 5;
      const showRightLeg = isWinning || partsCount >= 6;

      // 1. HEAD
      if (showHead) {
        const hy = baseY + breathe;
        px(cx - 5, hy, 10, 10, pal.skin);
        px(cx - 5, hy, 2, 9, '#fde6d2'); // warm torch highlight
        px(cx + 2, hy + 1, 3, 9, pal.skinShadow);

        // Headgear per skin
        if (skin === 'caballero') {
          px(cx - 6, hy - 3, 12, 5, pal.hat);
          px(cx - 5, hy - 4, 10, 2, '#cbd5e1');
          px(cx - 1, hy - 7, 3, 3, pal.hatAccent);
          px(cx - 2, hy - 6, 2, 2, pal.hatAccent);
          px(cx - 5, hy + 1, 10, 1, '#475569');
        } else if (skin === 'mago') {
          px(cx - 8, hy - 1, 16, 2, pal.hat);
          px(cx - 5, hy - 4, 10, 3, pal.hat);
          px(cx - 3, hy - 7, 6, 3, pal.hat);
          px(cx - 1, hy - 10, 3, 3, pal.hat);
          px(cx - 5, hy - 2, 10, 1, pal.hatAccent);
        } else if (skin === 'pirata') {
          px(cx - 6, hy - 2, 12, 4, pal.hat);
          px(cx - 7, hy + 1, 2, 3, pal.hat);
          px(cx - 2, hy - 1, 4, 2, pal.hatAccent);
        } else if (skin === 'exploradora') {
          px(cx - 6, hy - 2, 12, 4, pal.hat);
          px(cx - 5, hy - 4, 10, 2, '#34d399');
          px(cx - 2, hy - 2, 4, 1, pal.hatAccent);
        } else if (skin === 'astronauta') {
          px(cx - 6, hy - 2, 12, 12, '#f8fafc');
          px(cx - 5, hy - 3, 10, 1, '#cbd5e1');
          px(cx - 4, hy + 1, 8, 6, '#1e293b'); // dark visor
          px(cx - 3, hy + 2, 3, 2, '#f59e0b'); // amber visor sheen
        } else if (skin === 'ninja') {
          px(cx - 6, hy - 2, 12, 4, pal.hat);
          px(cx - 6, hy + 5, 12, 5, pal.hat); // lower face mask
          px(cx - 6, hy + 1, 12, 1, pal.hatAccent); // red headband
          px(cx - 8, hy + 2, 2, 3, pal.hatAccent); // headband tail
        }

        // Eyes & Mouth (skip face details inside astronaut opaque visor unless lost/won)
        if (skin !== 'astronauta') {
          const isBlinking = !prefersReduced && !isLost && Math.sin(t * 2.5) > 0.96;
          if (isLost) {
            px(cx - 3, hy + 3, 1, 1, '#0f172a');
            px(cx - 1, hy + 3, 1, 1, '#0f172a');
            px(cx - 2, hy + 4, 1, 1, '#0f172a');
            px(cx - 3, hy + 5, 1, 1, '#0f172a');
            px(cx - 1, hy + 5, 1, 1, '#0f172a');

            px(cx + 1, hy + 3, 1, 1, '#0f172a');
            px(cx + 3, hy + 3, 1, 1, '#0f172a');
            px(cx + 2, hy + 4, 1, 1, '#0f172a');
            px(cx + 1, hy + 5, 1, 1, '#0f172a');
            px(cx + 3, hy + 5, 1, 1, '#0f172a');
            if (skin !== 'ninja') px(cx - 2, hy + 7, 4, 1, '#7f1d1d');
          } else if (isBlinking) {
            px(cx - 3, hy + 4, 2, 1, '#0f172a');
            px(cx + 1, hy + 4, 2, 1, '#0f172a');
          } else {
            px(cx - 3, hy + 3, 2, 2, '#0f172a');
            px(cx + 1, hy + 3, 2, 2, '#0f172a');
            px(cx - 3, hy + 3, 1, 1, '#ffffff');
            px(cx + 1, hy + 3, 1, 1, '#ffffff');
          }

          if (skin !== 'ninja') {
            if (isWinning) {
              px(cx - 2, hy + 7, 4, 1, '#7f1d1d');
              px(cx - 1, hy + 8, 2, 1, '#fca5a5');
            } else if (!isLost) {
              if (partsCount >= 4) {
                px(cx - 1, hy + 7, 2, 2, '#7f1d1d');
              } else {
                px(cx - 2, hy + 7, 4, 1, '#7c2d12');
              }
            }
          }
        }

        // Nervous sweat drop
        if (!isWinning && !isLost && partsCount >= 4 && !prefersReduced) {
          const dropY = Math.floor((t * 8) % 6);
          px(cx + 6, hy + 1 + dropY, 1, 2, '#38bdf8');
          px(cx + 6, hy + 1 + dropY, 1, 1, '#e0f2fe');
        }
      }

      // 2. TORSO
      if (showTorso) {
        const ty = baseY + 10 + breathe;
        px(cx - 5, ty, 10, 14, pal.tunic);
        px(cx - 5, ty, 2, 14, pal.tunicHighlight);
        px(cx + 2, ty, 3, 14, pal.tunicShadow);
        px(cx - 4, ty, 8, 2, pal.trim);
        px(cx - 5, ty + 9, 10, 2, '#292524');
        px(cx - 1, ty + 9, 2, 2, pal.trim);
      }

      // 3. LEFT ARM
      if (showLeftArm) {
        const ay = baseY + 11 + breathe;
        if (isWinning) {
          px(cx - 8, ay - 6, 3, 8, pal.tunic);
          px(cx - 8, ay - 8, 3, 2, pal.skin);
        } else {
          const wave = !prefersReduced && partsCount >= 4 ? Math.round(Math.sin(t * 9)) : 0;
          px(cx - 8, ay + wave, 3, 9, pal.tunic);
          px(cx - 8, ay + 9 + wave, 3, 2, pal.skin);
        }
      }

      // 4. RIGHT ARM (+ subtle prop!)
      if (showRightArm) {
        const ay = baseY + 11 + breathe;
        if (isWinning) {
          px(cx + 5, ay - 6, 3, 8, pal.tunicShadow);
          px(cx + 5, ay - 8, 3, 2, pal.skin);
        } else {
          const wave = !prefersReduced && partsCount >= 4 ? Math.round(Math.cos(t * 9)) : 0;
          px(cx + 5, ay + wave, 3, 9, pal.tunicShadow);
          if (skin === 'pirata') {
            px(cx + 5, ay + 9 + wave, 2, 2, '#cbd5e1'); // silver hook
            px(cx + 6, ay + 11 + wave, 2, 1, '#cbd5e1');
          } else {
            px(cx + 5, ay + 9 + wave, 3, 2, pal.skin);
          }
        }
      }

      // 5. LEFT LEG
      if (showLeftLeg) {
        const ly = baseY + 24 + breathe;
        px(cx - 4, ly, 3, 9, pal.pants);
        px(cx - 5, ly + 9, 4, 3, pal.boots);
      }

      // 6. RIGHT LEG
      if (showRightLeg) {
        const ly = baseY + 24 + breathe;
        px(cx + 1, ly, 3, 9, pal.pants);
        px(cx + 1, ly + 9, 4, 3, pal.boots);
      }
    };

    const drawRope = (swayX: number, attached: boolean) => {
      const rx = 128;
      for (let y = 28; y <= 49; y++) {
        const progress = (y - 28) / 21;
        const x = rx + Math.round(swayX * progress);
        px(x, y, 2, 1, y % 3 === 0 ? '#b45309' : '#d97706');
      }
      if (!attached) {
        const lx = rx + Math.round(swayX);
        px(lx - 2, 49, 6, 2, '#d97706');
        px(lx - 3, 51, 2, 4, '#d97706');
        px(lx + 3, 51, 2, 4, '#d97706');
        px(lx - 2, 55, 6, 2, '#b45309');
      } else {
        const lx = rx + Math.round(swayX);
        px(lx - 1, 49, 4, 3, '#b45309');
      }
    };

    const drawGhost = (cx: number, t: number) => {
      if (prefersReduced) return;
      ghostOffsetRef.current = (ghostOffsetRef.current + 0.35) % 68;
      const gy = 50 - ghostOffsetRef.current;
      const gx = cx + Math.round(Math.sin(t * 4) * 3);
      const alpha = Math.max(0, 1 - ghostOffsetRef.current / 66);
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha * 0.78})`;
      ctx.fillRect(gx - 4, Math.round(gy), 8, 9);
      ctx.fillRect(gx - 3, Math.round(gy) - 2, 6, 2);
      ctx.fillRect(gx - 4, Math.round(gy) + 9, 2, 2);
      ctx.fillRect(gx - 1, Math.round(gy) + 9, 2, 2);
      ctx.fillRect(gx + 2, Math.round(gy) + 9, 2, 2);
      ctx.fillStyle = `rgba(253, 224, 71, ${alpha * 0.85})`;
      ctx.fillRect(gx - 3, Math.round(gy) - 5, 6, 1);
      ctx.fillStyle = `rgba(15, 23, 42, ${alpha})`;
      ctx.fillRect(gx - 2, Math.round(gy) + 2, 1, 2);
      ctx.fillRect(gx + 1, Math.round(gy) + 2, 1, 2);
    };

    const drawConfetti = () => {
      if (prefersReduced) return;
      confettiRef.current.forEach((c) => {
        c.y += c.vy;
        c.x += c.vx;
        if (c.y > H) {
          c.y = -4;
          c.x = (c.x + 37) % W;
        }
        px(c.x, c.y, c.size, c.size, c.color);
      });
    };

    const render = (now: number) => {
      const t = (now - startTime) / 1000;
      ctx.clearRect(0, 0, W, H);

      drawBackground(t);
      drawTorch(t);
      drawGallows(t);

      const sway = prefersReduced
        ? 0
        : status === 'WON'
          ? Math.sin(t * 1.5) * 1.2
          : Math.sin(t * 2.2) * (mistakes > 0 ? 1.5 : 1.0);

      if (status === 'WON') {
        drawRope(sway, false);
        drawHero(120, 85, 6, t, true, false);
        drawConfetti();
      } else {
        drawRope(sway, mistakes >= 1);
        if (mistakes > 0) {
          drawHero(128 + Math.round(sway), 49, mistakes, t, false, status === 'LOST');
        }
        if (status === 'LOST') {
          drawGhost(128, t);
        }
      }

      // Optional subtle retro scanline texture
      if (crtScanlines) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        for (let sy = 0; sy < H; sy += 2) {
          ctx.fillRect(0, sy, W, 1);
        }
      }

      if (flashRef.current > 0.02) {
        ctx.fillStyle = `rgba(239, 68, 68, ${flashRef.current * 0.25})`;
        ctx.fillRect(0, 0, W, H);
        flashRef.current *= 0.85;
      }

      if (status === 'PLAYING' && maxMistakes - mistakes === 1) {
        const pulse = prefersReduced ? 0.14 : 0.08 + Math.abs(Math.sin(t * 4)) * 0.12;
        ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, W - 4, H - 4);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [mistakes, maxMistakes, status, skin, crtScanlines]);

  const livesLeft = Math.max(0, maxMistakes - mistakes);

  return (
    <div className="relative pixel-panel p-1.5 sm:p-2.5 bg-[#151824]">
      <div className="relative overflow-hidden border-2 border-[#0b0d14] bg-[#080b14]">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="w-full h-auto block pixelated aspect-[7/5]"
          aria-label={`Escena de El Ahorcado: ${mistakes} de ${maxMistakes} errores`}
        />

        {/* Life hearts HUD */}
        <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 flex items-center gap-1 sm:gap-1.5 bg-[#080b14]/85 px-1.5 py-0.5 sm:px-2 sm:py-1 border border-[#2e354d]">
          {Array.from({ length: maxMistakes }).map((_, idx) => {
            const active = idx < livesLeft;
            return (
              <svg
                key={idx}
                viewBox="0 0 9 8"
                className={`w-3 h-2.5 sm:w-4 sm:h-3.5 pixelated transition-transform duration-150 ${
                  active ? 'scale-100' : 'scale-90 opacity-35'
                }`}
                aria-hidden="true"
              >
                <path
                  d="M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1V0z"
                  fill={active ? (livesLeft === 1 ? '#f87171' : '#ef4444') : '#475569'}
                />
                {active && <rect x="1" y="1" width="1" height="1" fill="#fecaca" />}
              </svg>
            );
          })}
          <span className="font-mono-num text-[10px] sm:text-xs font-bold text-[#f3ead8] ml-0.5 sm:ml-1">
            {livesLeft}/{maxMistakes}
          </span>
        </div>

        {status !== 'PLAYING' && (
          <div
            className={`absolute bottom-0 inset-x-0 px-2 sm:px-3 py-1 sm:py-1.5 flex items-center justify-between border-t-2 ${
              status === 'WON'
                ? 'bg-[#064e3b]/95 border-[#10b981] text-[#ecfdf5]'
                : 'bg-[#7f1d1d]/95 border-[#ef4444] text-[#fef2f2]'
            }`}
          >
            <span className="font-pixel text-xs sm:text-sm tracking-wide font-bold truncate">
              {status === 'WON'
                ? mistakes === 0
                  ? '¡VICTORIA PERFECTA!'
                  : '¡RESUELTA!'
                : '¡FIN DE RONDA!'}
            </span>
            <span className="font-mono-num text-[10px] sm:text-xs font-semibold shrink-0 ml-1">
              {mistakes}/{maxMistakes}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
