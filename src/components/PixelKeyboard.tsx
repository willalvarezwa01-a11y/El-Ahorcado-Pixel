import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { normalizeLetter } from '../data/wordBank';
import { soundFx } from '../utils/soundFx';

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

interface PixelKeyboardProps {
  guessedLetters: string[];
  targetNormalizedLetters: Set<string>;
  disabled: boolean;
  onGuess: (letter: string) => void;
}

export const PixelKeyboard: React.FC<PixelKeyboardProps> = ({
  guessedLetters,
  targetNormalizedLetters,
  disabled,
  onGuess,
}) => {
  const guessedSet = new Set(guessedLetters);

  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toUpperCase();
      if (/^[A-ZÑÁÉÍÓÚÜ]$/.test(key)) {
        const normalized = normalizeLetter(key);
        onGuess(normalized);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, onGuess]);

  return (
    <div className="pixel-panel px-1.5 py-2.5 sm:p-4 select-none" role="group" aria-label="Teclado del juego">
      <div className="flex flex-col gap-1.5 sm:gap-2">
        {KEY_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className={`flex items-center justify-center gap-1 sm:gap-2 ${
              rowIdx === 2 ? 'px-4 sm:px-8' : ''
            }`}
          >
            {row.map((letter) => {
              const isGuessed = guessedSet.has(letter);
              const isHit = isGuessed && targetNormalizedLetters.has(letter);
              const isMiss = isGuessed && !targetNormalizedLetters.has(letter);

              return (
                <button
                  key={letter}
                  type="button"
                  disabled={disabled || isGuessed}
                  onClick={() => {
                    soundFx.haptic(10);
                    onGuess(letter);
                  }}
                  aria-label={`Letra ${letter}${isHit ? ', correcta' : isMiss ? ', incorrecta' : ''}`}
                  className={`relative flex items-center justify-center h-12 min-w-[1.85rem] sm:min-w-[2.75rem] flex-1 max-w-[3.25rem] font-pixel text-lg font-bold tracking-wide cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 focus-visible:outline-offset-2 ${
                    isHit
                      ? 'bg-[#065f46] border-2 border-[#10b981] text-[#ecfdf5] shadow-[inset_0_2px_0_rgba(255,255,255,0.2)] cursor-default'
                      : isMiss
                        ? 'bg-[#12151f] border-2 border-[#23283b] text-[#525b76] cursor-default translate-y-[1px]'
                        : 'pixel-btn bg-[#252b3f] hover:bg-[#313954] active:scale-95 text-[#f3ead8] disabled:opacity-50'
                  }`}
                >
                  <span className={isMiss ? 'line-through decoration-2 decoration-[#ef4444]/60' : ''}>
                    {letter}
                  </span>

                  {isHit && (
                    <Check
                      className="w-2.5 h-2.5 text-[#6ee7b7] absolute top-0.5 right-0.5 sm:top-1 sm:right-1"
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                  )}
                  {isMiss && (
                    <X
                      className="w-2.5 h-2.5 text-[#f87171]/60 absolute top-0.5 right-0.5 sm:top-1 sm:right-1"
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p className="hidden sm:block mt-2.5 text-center text-xs text-[#94a3b8]">
        También puedes escribir con tu teclado físico · Las vocales con tilde se revelan automáticamente
      </p>
    </div>
  );
};
