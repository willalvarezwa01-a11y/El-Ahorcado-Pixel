import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, Play, Swords, UserPlus } from 'lucide-react';
import { HERO_SKINS } from '../data/skins';
import { BUILT_IN_CATEGORIES, CATEGORY_DESCRIPTIONS } from '../data/wordBank';
import { PlayerProfile, WordEntry } from '../types/game';
import { soundFx } from '../utils/soundFx';
import { AppCrestLogo } from './PixelLogos';

interface IntroShooterScreenProps {
  activeProfile: PlayerProfile;
  selectedCategory: string;
  customWordsCount: number;
  builtInWords: WordEntry[];
  onSelectCategoryAndPlay: (category: string) => void;
  onGoToDuel: () => void;
  onGoToProfiles: () => void;
  onEarnBonusHint: () => void;
}

interface TargetSprite {
  id: number;
  x: number;
  y: number;
  vx: number;
  kind: 'bat' | 'orb' | 'star';
  phase: number;
}

interface Bolt {
  x: number;
  y: number;
  tx: number;
  ty: number;
  life: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
}

const SW = 280;
const SH = 92;

export const IntroShooterScreen: React.FC<IntroShooterScreenProps> = ({
  activeProfile,
  selectedCategory,
  customWordsCount,
  builtInWords,
  onSelectCategoryAndPlay,
  onGoToDuel,
  onGoToProfiles,
  onEarnBonusHint,
}) => {
  const [chosenCategory, setChosenCategory] = useState(selectedCategory);
  const [hits, setHits] = useState(0);
  const [bonusMessage, setBonusMessage] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetsRef = useRef<TargetSprite[]>([]);
  const boltsRef = useRef<Bolt[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const turretXRef = useRef<number>(SW / 2);

  const skinMeta = HERO_SKINS.find((s) => s.id === activeProfile.skin) || HERO_SKINS[0];

  const categoryCounts = React.useMemo(() => {
    const map: Record<string, number> = {
      Todas: builtInWords.length + customWordsCount,
      Personalizada: customWordsCount,
    };
    for (const cat of BUILT_IN_CATEGORIES) {
      map[cat] = builtInWords.filter((w) => w.category === cat).length;
    }
    return map;
  }, [builtInWords, customWordsCount]);

  useEffect(() => {
    targetsRef.current = [
      { id: 1, x: 30, y: 24, vx: 0.55, kind: 'bat', phase: 0.2 },
      { id: 2, x: 140, y: 40, vx: -0.68, kind: 'orb', phase: 1.4 },
      { id: 3, x: 220, y: 18, vx: 0.45, kind: 'star', phase: 2.5 },
      { id: 4, x: 90, y: 54, vx: -0.52, kind: 'bat', phase: 3.1 },
    ];

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    const start = performance.now();

    const px = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const loop = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, SW, SH);

      // Night sky backdrop
      px(0, 0, SW, 32, '#080b14');
      px(0, 32, SW, 30, '#0f1526');
      px(0, 62, SW, 30, '#161f38');

      // Pixel stars
      for (let i = 0; i < 24; i++) {
        const sx = (i * 37 + 11) % SW;
        const sy = (i * 19 + 5) % 58;
        px(sx, sy, 1, 1, Math.sin(t * 2 + i) > 0 ? '#e2e8f0' : '#475569');
      }

      // Ground battlements
      px(0, 78, SW, 14, '#1b2236');
      px(0, 78, SW, 2, '#334155');
      for (let bx = 6; bx < SW; bx += 22) {
        px(bx, 74, 12, 4, '#242c44');
      }

      // Move & draw targets
      targetsRef.current.forEach((tgt) => {
        if (!prefersReduced) {
          tgt.x += tgt.vx;
          if (tgt.x > SW + 12) tgt.x = -12;
          if (tgt.x < -12) tgt.x = SW + 12;
        }
        const bobY = tgt.y + (prefersReduced ? 0 : Math.sin(t * 4 + tgt.phase) * 3);

        if (tgt.kind === 'bat') {
          const flap = prefersReduced ? 0 : Math.sin(t * 14 + tgt.phase) > 0 ? -2 : 1;
          px(tgt.x - 2, bobY, 5, 4, '#6d28d9');
          px(tgt.x - 6, bobY + flap, 4, 2, '#a78bfa');
          px(tgt.x + 3, bobY + flap, 4, 2, '#a78bfa');
          px(tgt.x - 1, bobY + 1, 1, 1, '#f43f5e');
          px(tgt.x + 1, bobY + 1, 1, 1, '#f43f5e');
        } else if (tgt.kind === 'orb') {
          px(tgt.x - 3, bobY - 3, 7, 7, '#0ea5e9');
          px(tgt.x - 2, bobY - 2, 5, 5, '#38bdf8');
          px(tgt.x - 1, bobY - 1, 2, 2, '#e0f2fe');
        } else {
          px(tgt.x - 1, bobY - 4, 3, 9, '#f59e0b');
          px(tgt.x - 4, bobY - 1, 9, 3, '#fbbf24');
          px(tgt.x - 1, bobY - 1, 3, 3, '#fef9c3');
        }
      });

      // Draw shooter laser bolts
      boltsRef.current = boltsRef.current.filter((b) => {
        b.life += 1;
        const p = b.life / 8;
        const cx = b.x + (b.tx - b.x) * p;
        const cy = b.y + (b.ty - b.y) * p;
        px(cx - 1, cy - 2, 3, 5, '#fbbf24');
        px(cx, cy - 1, 1, 3, '#ffffff');
        return b.life < 8;
      });

      // Sparks
      sparksRef.current = sparksRef.current.filter((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;
        px(s.x, s.y, 2, 2, s.color);
        return s.life < 16;
      });

      // Hero pixel turret at bottom
      const tx = turretXRef.current;
      px(tx - 6, 72, 12, 8, skinMeta.bodyColor);
      px(tx - 4, 66, 8, 6, skinMeta.hatColor);
      px(tx - 1, 63, 3, 4, '#fbbf24');

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [skinMeta.bodyColor, skinMeta.hatColor]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * SW;
    const cy = ((e.clientY - rect.top) / rect.height) * SH;

    turretXRef.current = Math.max(14, Math.min(SW - 14, cx));
    boltsRef.current.push({
      x: turretXRef.current,
      y: 64,
      tx: cx,
      ty: cy,
      life: 0,
    });
    soundFx.playLaser();

    let hitSomething = false;
    targetsRef.current = targetsRef.current.map((tgt) => {
      const dist = Math.hypot(tgt.x - cx, tgt.y - cy);
      if (dist < 16) {
        hitSomething = true;
        for (let i = 0; i < 8; i++) {
          sparksRef.current.push({
            x: tgt.x,
            y: tgt.y,
            vx: (Math.random() - 0.5) * 2.4,
            vy: (Math.random() - 0.5) * 2.4,
            color: i % 2 === 0 ? '#fbbf24' : '#38bdf8',
            life: 0,
          });
        }
        return {
          ...tgt,
          x: tgt.vx > 0 ? -8 : SW + 8,
          y: 14 + Math.random() * 44,
        };
      }
      return tgt;
    });

    if (hitSomething) {
      soundFx.playTargetHit();
      const nextHits = hits + 1;
      setHits(nextHits);
      if (nextHits % 5 === 0) {
        onEarnBonusHint();
        setBonusMessage('¡+1 Pista extra ganada por buena puntería!');
        setTimeout(() => setBonusMessage(''), 2600);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Pixel Intro Hero + Playable Mini-Shooter */}
      <section className="pixel-panel p-3.5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-center">
          <div className="lg:col-span-6 space-y-3 sm:space-y-4">
            <div className="flex items-center gap-3 text-xs text-[#94a3b8]">
              <span className="text-amber-400 font-semibold">Edición Arcade 16-Bit</span>
              <span aria-hidden="true">·</span>
              <span>{builtInWords.length + customWordsCount} palabras listas</span>
            </div>

            <div className="flex items-center gap-3.5">
              <AppCrestLogo className="w-12 h-12 sm:w-14 sm:h-14 border-2 border-[#2e354d] shadow-[0_3px_0_#090b11]" />
              <div>
                <h1 className="font-pixel text-2xl sm:text-4xl font-bold text-[#f3ead8] leading-tight text-balance">
                  El Ahorcado Pixel
                </h1>
              </div>
            </div>

            <p className="text-xs sm:text-base text-[#cbd5e1] max-w-xl leading-relaxed">
              Resuelve palabras secretas de Historia, Ciencia, Tecnología y más antes de agotar tus 6 vidas. Practica tu puntería arriba o reta a un amigo en duelo directo.
            </p>

            {/* Active Profile Bar */}
            <div className="pixel-panel-dark p-3 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <svg viewBox="0 0 12 14" className="w-8 h-9 pixelated shrink-0" aria-hidden="true">
                  <rect x="2" y="1" width="8" height="3" fill={skinMeta.hatColor} />
                  <rect x="3" y="4" width="6" height="4" fill="#f6c89f" />
                  <rect x="4" y="5" width="1" height="1" fill="#0f172a" />
                  <rect x="7" y="5" width="1" height="1" fill="#0f172a" />
                  <rect x="3" y="8" width="6" height="4" fill={skinMeta.bodyColor} />
                  <rect x="3" y="12" width="2" height="2" fill="#334155" />
                  <rect x="7" y="12" width="2" height="2" fill="#334155" />
                </svg>
                <div className="min-w-0">
                  <div className="font-pixel text-sm sm:text-base font-bold text-[#f3ead8] truncate">
                    {activeProfile.name}
                  </div>
                  <div className="text-[11px] sm:text-xs text-[#94a3b8] truncate">
                    {activeProfile.title} · Récord{' '}
                    <span className="font-mono-num text-amber-300">{activeProfile.stats.highScore}</span> pts
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onGoToProfiles}
                className="pixel-btn bg-[#252b3f] hover:bg-[#313954] px-3 min-h-[38px] text-xs font-semibold text-[#cbd5e1] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                Perfil
              </button>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  soundFx.haptic(12);
                  onSelectCategoryAndPlay(chosenCategory);
                }}
                className="pixel-btn-amber px-4 sm:px-6 min-h-[46px] font-pixel text-base sm:text-lg font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                Jugar ya
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  soundFx.haptic(10);
                  onGoToDuel();
                }}
                className="pixel-btn bg-[#252b3f] hover:bg-[#313954] px-4 sm:px-5 min-h-[46px] font-pixel text-sm sm:text-base font-bold text-[#f3ead8] inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Swords className="w-4 h-4 text-amber-400" aria-hidden="true" />
                Duelo 2J
              </button>
            </div>
          </div>

          {/* Interactive Pixel Mini-Shooter Canvas */}
          <div className="lg:col-span-6 space-y-1.5">
            <div className="pixel-panel-dark p-2">
              <div className="flex items-center justify-between px-1 pb-1.5 text-[11px] sm:text-xs text-[#94a3b8]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#cbd5e1]">
                  <Crosshair className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  Mini-Shooter (toca para disparar)
                </span>
                <span className="font-mono-num text-amber-300 font-bold">
                  Aciertos: {hits}
                </span>
              </div>
              <canvas
                ref={canvasRef}
                width={SW}
                height={SH}
                onClick={handleCanvasClick}
                className="w-full h-auto block pixelated border-2 border-[#080b14] cursor-crosshair aspect-[280/92]"
                aria-label="Mini shooter interactivo de inicio: toca los objetivos voladores"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] sm:text-xs px-1 min-h-[1.1rem]">
              <span className="text-[#94a3b8]">
                Cada 5 aciertos ganas +1 pista extra.
              </span>
              {bonusMessage && (
                <span className="text-emerald-400 font-semibold">{bonusMessage}</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section / Category Selector Grid */}
      <section className="pixel-panel p-3.5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-[#2e354d] pb-3 sm:pb-4 mb-3.5 sm:mb-5">
          <div>
            <h2 className="font-pixel text-xl sm:text-2xl font-bold text-[#f3ead8]">
              Elige una sección
            </h2>
            <p className="text-xs sm:text-sm text-[#94a3b8] mt-0.5">
              Toca una temática para seleccionarla o pulsa el botón inferior para entrar directo.
            </p>
          </div>
          <span className="text-xs text-amber-300 font-semibold">
            Activa: {chosenCategory}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {['Todas', ...BUILT_IN_CATEGORIES, ...(customWordsCount > 0 ? ['Personalizada'] : [])].map((cat) => {
            const active = chosenCategory === cat;
            const count = categoryCounts[cat] ?? 0;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  soundFx.haptic(8);
                  setChosenCategory(cat);
                }}
                onDoubleClick={() => onSelectCategoryAndPlay(cat)}
                className={`text-left p-3 sm:p-4 border-2 transition-colors cursor-pointer min-h-[76px] ${
                  active
                    ? 'bg-[#252c44] border-amber-400 shadow-[0_3px_0_#78350f]'
                    : 'bg-[#131622] border-[#262c40] hover:border-[#424d70]'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-pixel text-sm sm:text-base font-bold text-[#f3ead8] truncate">
                    {cat}
                  </span>
                  <span className="font-mono-num text-[11px] sm:text-xs text-amber-300 shrink-0">
                    {count}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-[#94a3b8] mt-1 line-clamp-2 leading-snug">
                  {CATEGORY_DESCRIPTIONS[cat] || 'Sección temática de palabras.'}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-4 sm:mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              soundFx.haptic(12);
              onSelectCategoryAndPlay(chosenCategory);
            }}
            className="pixel-btn-amber w-full sm:w-auto px-6 min-h-[46px] font-pixel text-base font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            Jugar: {chosenCategory}
          </button>
        </div>
      </section>
    </div>
  );
};
