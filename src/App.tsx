import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Gamepad2,
  Home,
  Lightbulb,
  RotateCw,
  SlidersHorizontal,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CustomWordsView } from './components/CustomWordsView';
import { DuelView } from './components/DuelView';
import { IntroShooterScreen } from './components/IntroShooterScreen';
import { PixelGallowsCanvas } from './components/PixelGallowsCanvas';
import { PixelKeyboard } from './components/PixelKeyboard';
import { AppCrestLogo, CodeMasterLogo } from './components/PixelLogos';
import {
  APP_VERSION,
  SettingsAndProfilesView,
} from './components/SettingsAndProfilesView';
import {
  BUILT_IN_CATEGORIES,
  BUILT_IN_WORDS,
  decodeChallengeToken,
  getUniqueNormalizedLetters,
  isGuessableChar,
  normalizeLetter,
} from './data/wordBank';
import {
  ActiveTab,
  AppSettings,
  DuelSession,
  GameStatus,
  HeroSkin,
  PlayerProfile,
  PlayerStats,
  WordEntry,
  WordSourceFilter,
} from './types/game';
import { soundFx } from './utils/soundFx';

const MAX_MISTAKES = 6;
const STORAGE_CUSTOM_WORDS = 'ahorcado_pixel_custom_words_v1';
const STORAGE_PROFILES = 'ahorcado_pixel_profiles_v2';
const STORAGE_ACTIVE_PROFILE = 'ahorcado_pixel_active_profile_v2';
const STORAGE_SETTINGS = 'ahorcado_pixel_settings_v2';
const LEGACY_STATS = 'ahorcado_pixel_stats_v1';

const DEFAULT_STATS: PlayerStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  bestStreak: 0,
  highScore: 0,
  totalPoints: 0,
  perfectWins: 0,
  hintsAvailable: 3,
};

const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  showIntroOnStart: true,
  crtScanlines: true,
  defaultDifficulty: 'todas',
  lastCheckedUpdateAt: null,
};

function createDefaultProfile(): PlayerProfile {
  let migratedStats = DEFAULT_STATS;
  try {
    const legacy = localStorage.getItem(LEGACY_STATS);
    if (legacy) {
      migratedStats = { ...DEFAULT_STATS, ...JSON.parse(legacy) };
    }
  } catch {
    // ignore migration failure
  }
  return {
    id: 'default-player',
    name: 'Jugador 1',
    title: 'Explorador Pixel',
    skin: 'caballero',
    stats: migratedStats,
    createdAt: Date.now(),
  };
}

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadProfiles(): PlayerProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILES);
    if (!raw) return [createDefaultProfile()];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return [createDefaultProfile()];
  } catch {
    return [createDefaultProfile()];
  }
}

function loadArrayFromStorage<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [profiles, setProfiles] = useState<PlayerProfile[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_ACTIVE_PROFILE) || 'default-player';
    } catch {
      return 'default-player';
    }
  });

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || profiles[0],
    [profiles, activeProfileId]
  );

  const [hasLinkChallenge] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return Boolean(params.get('reto') && decodeChallengeToken(params.get('reto') || ''));
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>(() => {
    if (hasLinkChallenge) return 'jugar';
    return settings.showIntroOnStart ? 'inicio' : 'jugar';
  });

  const [customWords, setCustomWords] = useState<WordEntry[]>(() =>
    loadArrayFromStorage<WordEntry>(STORAGE_CUSTOM_WORDS, [])
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [wordSourceFilter, setWordSourceFilter] = useState<WordSourceFilter>('todas');

  const [currentEntry, setCurrentEntry] = useState<WordEntry>(() => {
    const params = new URLSearchParams(window.location.search);
    const challengeToken = params.get('reto');
    if (challengeToken) {
      const decoded = decodeChallengeToken(challengeToken);
      if (decoded) {
        return {
          id: `link-${Date.now()}`,
          word: decoded.word,
          category: decoded.from ? `Reto de ${decoded.from}` : 'Reto por enlace',
          hint: decoded.hint || 'Palabra secreta enviada por un amigo.',
          difficulty: 'normal',
          isCustom: true,
        };
      }
    }
    return BUILT_IN_WORDS[Math.floor(Math.random() * BUILT_IN_WORDS.length)];
  });

  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [combo, setCombo] = useState(0);
  const [maxComboInRound, setMaxComboInRound] = useState(0);
  const [sessionScore, setSessionScore] = useState(0);
  const [lastRoundPoints, setLastRoundPoints] = useState(0);
  const [textClueRevealed, setTextClueRevealed] = useState(false);
  const [recentWordIds, setRecentWordIds] = useState<string[]>([]);
  const [lastErrorTick, setLastErrorTick] = useState(0);
  const [shakeBoard, setShakeBoard] = useState(false);

  const [duelSession, setDuelSession] = useState<DuelSession | null>(null);

  useEffect(() => {
    soundFx.enabled = settings.soundEnabled;
  }, [settings.soundEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILES, JSON.stringify(profiles));
      localStorage.setItem(STORAGE_ACTIVE_PROFILE, activeProfile.id);
    } catch {
      // ignore
    }
  }, [profiles, activeProfile.id]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_WORDS, JSON.stringify(customWords));
    } catch {
      // ignore
    }
  }, [customWords]);

  const updateActiveProfileStats = useCallback(
    (updater: (prev: PlayerStats) => PlayerStats) => {
      setProfiles((prevList) =>
        prevList.map((p) =>
          p.id === activeProfile.id ? { ...p, stats: updater(p.stats) } : p
        )
      );
    },
    [activeProfile.id]
  );

  const targetNormalizedLetters = useMemo(
    () => new Set(getUniqueNormalizedLetters(currentEntry.word)),
    [currentEntry.word]
  );

  const mistakes = useMemo(
    () => guessedLetters.filter((l) => !targetNormalizedLetters.has(l)).length,
    [guessedLetters, targetNormalizedLetters]
  );

  const isWon = useMemo(() => {
    if (targetNormalizedLetters.size === 0) return false;
    for (const letter of targetNormalizedLetters) {
      if (!guessedLetters.includes(letter)) return false;
    }
    return true;
  }, [guessedLetters, targetNormalizedLetters]);

  const isLost = mistakes >= MAX_MISTAKES && !isWon;
  const gameStatus: GameStatus = isWon ? 'WON' : isLost ? 'LOST' : 'PLAYING';

  const filteredPool = useMemo(() => {
    let base: WordEntry[] = [];
    if (wordSourceFilter === 'predeterminadas') {
      base = BUILT_IN_WORDS;
    } else if (wordSourceFilter === 'personales') {
      base = customWords.length > 0 ? customWords : BUILT_IN_WORDS;
    } else {
      base = [...customWords, ...BUILT_IN_WORDS];
    }

    if (selectedCategory !== 'Todas') {
      const byCat = base.filter((w) => w.category === selectedCategory);
      if (byCat.length > 0) base = byCat;
    }

    if (settings.defaultDifficulty !== 'todas') {
      const byDiff = base.filter((w) => w.difficulty === settings.defaultDifficulty);
      if (byDiff.length > 0) base = byDiff;
    }

    return base;
  }, [customWords, wordSourceFilter, selectedCategory, settings.defaultDifficulty]);

  const startSpecificWord = useCallback((entry: WordEntry) => {
    setCurrentEntry(entry);
    setGuessedLetters([]);
    setCombo(0);
    setMaxComboInRound(0);
    setLastRoundPoints(0);
    setTextClueRevealed(false);
    setActiveTab('jugar');
  }, []);

  const pickNextRandomWord = useCallback(
    (overridePool?: WordEntry[]) => {
      const pool = overridePool && overridePool.length > 0 ? overridePool : filteredPool;
      const nonRecent = pool.filter(
        (w) => w.id !== currentEntry.id && !recentWordIds.includes(w.id)
      );
      const candidates =
        nonRecent.length > 0 ? nonRecent : pool.filter((w) => w.id !== currentEntry.id);
      const finalPool = candidates.length > 0 ? candidates : pool;
      const chosen = finalPool[Math.floor(Math.random() * finalPool.length)];

      if (window.location.search.includes('reto=')) {
        window.history.replaceState({}, '', window.location.pathname);
      }

      setDuelSession(null);
      setRecentWordIds((prev) => [chosen.id, ...prev].slice(0, 14));
      startSpecificWord(chosen);
    },
    [currentEntry.id, filteredPool, recentWordIds, startSpecificWord]
  );

  const handleSelectCategoryAndPlay = useCallback(
    (category: string) => {
      setSelectedCategory(category);
      const allPool =
        wordSourceFilter === 'predeterminadas'
          ? BUILT_IN_WORDS
          : wordSourceFilter === 'personales' && customWords.length > 0
            ? customWords
            : [...customWords, ...BUILT_IN_WORDS];

      let nextPool =
        category === 'Todas' ? allPool : allPool.filter((w) => w.category === category);
      if (settings.defaultDifficulty !== 'todas') {
        const diffFiltered = nextPool.filter((w) => w.difficulty === settings.defaultDifficulty);
        if (diffFiltered.length > 0) nextPool = diffFiltered;
      }
      if (nextPool.length === 0) nextPool = allPool;
      pickNextRandomWord(nextPool);
    },
    [customWords, pickNextRandomWord, settings.defaultDifficulty, wordSourceFilter]
  );

  const finalizeRound = useCallback(
    (won: boolean, finalMistakes: number, peakCombo: number) => {
      if (won) {
        soundFx.playWin();
        soundFx.haptic([18, 40, 25]);
      } else {
        soundFx.playLose();
        soundFx.haptic([40, 30, 50]);
      }

      const diffMult =
        currentEntry.difficulty === 'dificil'
          ? 1.5
          : currentEntry.difficulty === 'normal'
            ? 1.25
            : 1;
      const livesLeft = Math.max(0, MAX_MISTAKES - finalMistakes);
      const earned = won
        ? Math.round(
            (100 + livesLeft * 25 + peakCombo * 15 + (finalMistakes === 0 ? 50 : 0)) *
              diffMult
          )
        : 0;

      setLastRoundPoints(earned);

      if (duelSession?.active) {
        setDuelSession((prev) => {
          if (!prev) return prev;
          const guesserIsP2 = prev.setterIndex === 1;
          return {
            ...prev,
            player1Score: !guesserIsP2 && won ? prev.player1Score + 1 : prev.player1Score,
            player2Score: guesserIsP2 && won ? prev.player2Score + 1 : prev.player2Score,
            awaitingNextWord: true,
          };
        });
        return;
      }

      if (won) {
        setSessionScore((prev) => prev + earned);
      } else {
        setSessionScore(0);
      }

      updateActiveProfileStats((prev) => {
        const nextStreak = won ? prev.currentStreak + 1 : 0;
        const nextWon = won ? prev.gamesWon + 1 : prev.gamesWon;
        const nextTotalScore = won ? sessionScore + earned : 0;
        const bonusHint = won && nextWon % 2 === 0 ? 1 : 0;

        return {
          ...prev,
          gamesPlayed: prev.gamesPlayed + 1,
          gamesWon: nextWon,
          currentStreak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          highScore: Math.max(prev.highScore, nextTotalScore, earned),
          totalPoints: prev.totalPoints + earned,
          perfectWins: won && finalMistakes === 0 ? prev.perfectWins + 1 : prev.perfectWins,
          hintsAvailable: Math.min(9, prev.hintsAvailable + bonusHint),
        };
      });
    },
    [currentEntry.difficulty, duelSession?.active, sessionScore, updateActiveProfileStats]
  );

  const handleGuessLetter = useCallback(
    (rawLetter: string) => {
      if (gameStatus !== 'PLAYING') return;
      const letter = normalizeLetter(rawLetter);
      if (guessedLetters.includes(letter)) return;

      const nextGuessed = [...guessedLetters, letter];
      setGuessedLetters(nextGuessed);

      const isCorrect = targetNormalizedLetters.has(letter);
      if (isCorrect) {
        const nextCombo = combo + 1;
        const nextPeak = Math.max(maxComboInRound, nextCombo);
        setCombo(nextCombo);
        setMaxComboInRound(nextPeak);
        soundFx.playCorrect(nextCombo);

        let allRevealed = true;
        for (const req of targetNormalizedLetters) {
          if (!nextGuessed.includes(req)) {
            allRevealed = false;
            break;
          }
        }
        if (allRevealed) {
          finalizeRound(true, mistakes, nextPeak);
        }
      } else {
        setCombo(0);
        setLastErrorTick((t) => t + 1);
        setShakeBoard(true);
        setTimeout(() => setShakeBoard(false), 260);
        soundFx.playWrong();
        soundFx.haptic([18, 25, 18]);

        const nextMistakes = mistakes + 1;
        if (nextMistakes >= MAX_MISTAKES) {
          finalizeRound(false, nextMistakes, maxComboInRound);
        }
      }
    },
    [
      combo,
      finalizeRound,
      gameStatus,
      guessedLetters,
      maxComboInRound,
      mistakes,
      targetNormalizedLetters,
    ]
  );

  const handleUseLetterHint = () => {
    if (gameStatus !== 'PLAYING' || activeProfile.stats.hintsAvailable <= 0) return;
    const unguessed = Array.from(targetNormalizedLetters).filter(
      (l) => !guessedLetters.includes(l)
    );
    if (unguessed.length === 0) return;

    const chosen = unguessed[Math.floor(Math.random() * unguessed.length)];
    soundFx.playHint();
    updateActiveProfileStats((prev) => ({
      ...prev,
      hintsAvailable: Math.max(0, prev.hintsAvailable - 1),
    }));
    handleGuessLetter(chosen);
  };

  useEffect(() => {
    if (activeTab !== 'jugar' || gameStatus === 'PLAYING') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        if (duelSession?.active) {
          setActiveTab('duelo');
        } else {
          pickNextRandomWord();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTab, duelSession?.active, gameStatus, pickNextRandomWord]);

  const wordTokens = useMemo(() => currentEntry.word.split(' '), [currentEntry.word]);

  const handleStartLocalDuel = (entry: WordEntry, p1: string, p2: string) => {
    soundFx.playClick();
    setDuelSession({
      active: true,
      player1Name: p1,
      player2Name: p2,
      player1Score: 0,
      player2Score: 0,
      setterIndex: 1,
      round: 1,
      awaitingNextWord: false,
    });
    startSpecificWord(entry);
  };

  const handleNextDuelRound = (entry: WordEntry) => {
    soundFx.playClick();
    setDuelSession((prev) =>
      prev
        ? {
            ...prev,
            setterIndex: prev.setterIndex === 1 ? 2 : 1,
            round: prev.round + 1,
            awaitingNextWord: false,
          }
        : null
    );
    startSpecificWord(entry);
  };

  const handleEndDuel = () => {
    setDuelSession(null);
    pickNextRandomWord();
  };

  const handleAddCustomWords = (entries: WordEntry[]) => {
    setCustomWords((prev) => [...entries, ...prev]);
    soundFx.playHint();
  };

  const handleRemoveCustomWord = (id: string) => {
    setCustomWords((prev) => prev.filter((w) => w.id !== id));
  };

  const activeCategories = useMemo(() => {
    const customCats = Array.from(new Set(customWords.map((w) => w.category)));
    return [
      'Todas',
      ...BUILT_IN_CATEGORIES,
      ...customCats.filter((c) => !BUILT_IN_CATEGORIES.includes(c as never)),
    ];
  }, [customWords]);

  const currentGuesser = duelSession?.active
    ? duelSession.setterIndex === 1
      ? duelSession.player2Name
      : duelSession.player1Name
    : null;

  const mobileTabs = [
    { id: 'inicio' as const, label: 'Inicio', icon: Home },
    { id: 'jugar' as const, label: 'Jugar', icon: Gamepad2 },
    { id: 'duelo' as const, label: 'Duelo', icon: Swords },
    { id: 'palabras' as const, label: 'Palabras', icon: BookOpen },
    { id: 'ajustes' as const, label: 'Ajustes', icon: SlidersHorizontal },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#11131c] text-[#f3ead8]">
      {/* Top Bar Contract: 3 zones on desktop, ultra-compact 48px single-row on mobile */}
      <header className="border-b-2 border-[#23283b] bg-[#141723] pt-[env(safe-area-inset-top)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-12 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand mark */}
          <button
            type="button"
            onClick={() => setActiveTab('inicio')}
            className="inline-flex items-center gap-2.5 font-pixel text-lg sm:text-2xl font-bold tracking-tight text-amber-400 hover:text-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <AppCrestLogo className="w-7 h-7 sm:w-8 sm:h-8" />
            <span>El Ahorcado Pixel</span>
          </button>

          {/* Zone 2: Desktop 5 clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {([
              { id: 'inicio', label: 'Inicio' },
              { id: 'jugar', label: 'Jugar' },
              { id: 'duelo', label: 'Duelo 2J' },
              { id: 'palabras', label: 'Mis Palabras' },
              { id: 'ajustes', label: 'Ajustes' },
            ] as const).map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                    active
                      ? 'text-[#f3ead8] border-amber-400 font-semibold'
                      : 'text-[#94a3b8] border-transparent hover:text-[#f3ead8]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary action + compact mobile sound shortcut */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
              aria-label={settings.soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
              className="md:hidden min-w-[40px] h-9 px-2 bg-[#1e2334] border border-[#2e354d] flex items-center justify-center text-[#cbd5e1] cursor-pointer"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-400" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#64748b]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                soundFx.haptic(10);
                pickNextRandomWord();
              }}
              className="pixel-btn-amber px-3 sm:px-4 py-1.5 sm:py-2 font-pixel text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Nueva palabra
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-2.5 sm:px-6 pt-3 pb-20 md:py-6">
        {activeTab === 'inicio' && (
          <IntroShooterScreen
            activeProfile={activeProfile}
            selectedCategory={selectedCategory}
            customWordsCount={customWords.length}
            builtInWords={BUILT_IN_WORDS}
            onSelectCategoryAndPlay={handleSelectCategoryAndPlay}
            onGoToDuel={() => setActiveTab('duelo')}
            onGoToProfiles={() => setActiveTab('ajustes')}
            onEarnBonusHint={() => {
              updateActiveProfileStats((prev) => ({
                ...prev,
                hintsAvailable: Math.min(9, prev.hintsAvailable + 1),
              }));
            }}
          />
        )}

        {activeTab === 'jugar' && (
          <div className="space-y-2.5 sm:space-y-5">
            {/* Desktop Workspace Toolbar (hidden on mobile where the compact HUD card takes over) */}
            <div className="hidden lg:flex pixel-panel px-4 py-3 flex-wrap items-center justify-between gap-4">
              {duelSession?.active ? (
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="font-pixel text-base font-bold text-amber-400">
                    Duelo Ronda {duelSession.round}
                  </span>
                  <span className="text-[#475569]" aria-hidden="true">·</span>
                  <span>
                    {duelSession.player1Name}:{' '}
                    <strong className="font-mono-num text-amber-300">
                      {duelSession.player1Score}
                    </strong>
                  </span>
                  <span className="text-[#475569]">vs</span>
                  <span>
                    {duelSession.player2Name}:{' '}
                    <strong className="font-mono-num text-emerald-300">
                      {duelSession.player2Score}
                    </strong>
                  </span>
                  <span className="text-[#475569]" aria-hidden="true">·</span>
                  <span className="text-emerald-300 font-medium">
                    Adivina: {currentGuesser}
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <label htmlFor="cat-select" className="text-xs text-[#94a3b8]">
                      Sección:
                    </label>
                    <select
                      id="cat-select"
                      value={selectedCategory}
                      onChange={(e) => handleSelectCategoryAndPlay(e.target.value)}
                      className="h-9 px-2.5 bg-[#11131c] border-2 border-[#2e354d] text-xs font-medium text-[#f3ead8] focus:border-amber-400 focus:outline-none"
                    >
                      {activeCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-[#11131c] border-2 border-[#262c40]">
                    {([
                      { id: 'todas', label: 'Todas' },
                      { id: 'predeterminadas', label: 'Clásicas' },
                      { id: 'personales', label: `Mías (${customWords.length})` },
                    ] as const).map((src) => (
                      <button
                        key={src.id}
                        type="button"
                        onClick={() => {
                          setWordSourceFilter(src.id);
                          const pool =
                            src.id === 'predeterminadas'
                              ? BUILT_IN_WORDS
                              : src.id === 'personales' && customWords.length > 0
                                ? customWords
                                : [...customWords, ...BUILT_IN_WORDS];
                          pickNextRandomWord(pool);
                        }}
                        className={`px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                          wordSourceFilter === src.id
                            ? 'bg-[#2a324b] text-amber-300'
                            : 'text-[#94a3b8] hover:text-[#f3ead8]'
                        }`}
                      >
                        {src.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4 text-sm ml-auto">
                {!duelSession?.active && (
                  <div className="flex items-center gap-3 text-[#cbd5e1]">
                    <button
                      type="button"
                      onClick={() => setActiveTab('ajustes')}
                      className="text-xs text-[#94a3b8] hover:text-amber-300 cursor-pointer"
                    >
                      {activeProfile.name}
                    </button>
                    <span className="text-[#475569]" aria-hidden="true">·</span>
                    <span>
                      Puntos: <strong className="font-mono-num text-amber-400">{sessionScore}</strong>
                    </span>
                    <span className="text-[#475569]" aria-hidden="true">·</span>
                    <span>
                      Racha:{' '}
                      <strong className="font-mono-num text-emerald-400">
                        {activeProfile.stats.currentStreak}
                      </strong>
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
                  }
                  aria-label={
                    settings.soundEnabled
                      ? 'Silenciar efectos de sonido'
                      : 'Activar efectos de sonido'
                  }
                  className="pixel-btn bg-[#252b3f] hover:bg-[#313954] px-2.5 h-9 inline-flex items-center gap-1.5 text-xs font-medium text-[#cbd5e1] cursor-pointer"
                >
                  {settings.soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-[#64748b]" aria-hidden="true" />
                  )}
                  <span>{settings.soundEnabled ? 'Sonido' : 'Mudo'}</span>
                </button>
              </div>
            </div>

            {/* Main Game Arena: Compact 2-column stage on mobile + spacious 5/7 split on desktop */}
            <div
              className={`grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-5 items-start ${
                shakeBoard ? 'animate-shake' : ''
              }`}
            >
              {/* Left Stage: Pixel Gallows + Mobile Side HUD */}
              <div className="lg:col-span-5 grid grid-cols-12 lg:block gap-2.5 items-stretch">
                <div className="col-span-7 sm:col-span-7 lg:col-span-12">
                  <PixelGallowsCanvas
                    mistakes={mistakes}
                    maxMistakes={MAX_MISTAKES}
                    status={gameStatus}
                    skin={activeProfile.skin}
                    lastErrorTick={lastErrorTick}
                    crtScanlines={settings.crtScanlines}
                  />
                </div>

                {/* Compact Mobile Arcade HUD beside Canvas (hidden on lg desktop) */}
                <div className="col-span-5 sm:col-span-5 lg:hidden pixel-panel p-2.5 flex flex-col justify-between gap-2">
                  {duelSession?.active ? (
                    <div className="space-y-1.5">
                      <div className="font-pixel text-xs font-bold text-amber-400">
                        Duelo R{duelSession.round}
                      </div>
                      <div className="text-[11px] leading-tight text-[#cbd5e1]">
                        <div>
                          {duelSession.player1Name}:{' '}
                          <strong className="font-mono-num text-amber-300">
                            {duelSession.player1Score}
                          </strong>
                        </div>
                        <div>
                          {duelSession.player2Name}:{' '}
                          <strong className="font-mono-num text-emerald-300">
                            {duelSession.player2Score}
                          </strong>
                        </div>
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-300 truncate">
                        Turno: {currentGuesser}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-1.5 text-center">
                        <div className="pixel-panel-dark py-1.5 px-1">
                          <div className="text-[10px] text-[#94a3b8]">Puntos</div>
                          <div className="font-mono-num text-sm font-bold text-amber-400">
                            {sessionScore}
                          </div>
                        </div>
                        <div className="pixel-panel-dark py-1.5 px-1">
                          <div className="text-[10px] text-[#94a3b8]">Racha</div>
                          <div className="font-mono-num text-sm font-bold text-emerald-400">
                            {activeProfile.stats.currentStreak}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="cat-select-mobile" className="sr-only">
                          Sección de palabras
                        </label>
                        <select
                          id="cat-select-mobile"
                          value={selectedCategory}
                          onChange={(e) => handleSelectCategoryAndPlay(e.target.value)}
                          className="w-full h-9 px-2 bg-[#11131c] border border-[#2e354d] text-[11px] font-medium text-[#f3ead8] focus:border-amber-400 focus:outline-none truncate"
                        >
                          {activeCategories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>

                        <div className="grid grid-cols-2 gap-1">
                          {([
                            { id: 'todas', label: 'Todas' },
                            { id: 'personales', label: 'Mías' },
                          ] as const).map((src) => (
                            <button
                              key={src.id}
                              type="button"
                              onClick={() => {
                                setWordSourceFilter(src.id);
                                const pool =
                                  src.id === 'personales' && customWords.length > 0
                                    ? customWords
                                    : [...customWords, ...BUILT_IN_WORDS];
                                pickNextRandomWord(pool);
                              }}
                              className={`h-8 text-[11px] font-semibold cursor-pointer border ${
                                wordSourceFilter === src.id
                                  ? 'bg-[#2a324b] border-amber-400/70 text-amber-300'
                                  : 'bg-[#11131c] border-[#262c40] text-[#94a3b8]'
                              }`}
                            >
                              {src.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#262c40]">
                    <span className="text-[#94a3b8] truncate">
                      {currentEntry.difficulty === 'facil'
                        ? 'Fácil'
                        : currentEntry.difficulty === 'dificil'
                          ? 'Difícil'
                          : 'Normal'}
                    </span>
                    {combo >= 2 && gameStatus === 'PLAYING' ? (
                      <span className="font-pixel text-xs font-bold text-amber-400">
                        x{combo}
                      </span>
                    ) : (
                      <span className="font-mono-num text-[#cbd5e1]">
                        {targetNormalizedLetters.size}L
                      </span>
                    )}
                  </div>
                </div>

                {/* Desktop metadata row under canvas */}
                <div className="hidden lg:flex items-center justify-between px-1 mt-3 text-xs text-[#94a3b8]">
                  <span>
                    {currentEntry.category} ·{' '}
                    {currentEntry.difficulty === 'facil'
                      ? 'Fácil'
                      : currentEntry.difficulty === 'dificil'
                        ? 'Difícil'
                        : 'Normal'}
                    {currentEntry.isCustom ? ' · Personalizada' : ''}
                  </span>
                  {combo >= 2 && gameStatus === 'PLAYING' ? (
                    <span className="font-pixel text-sm font-bold text-amber-400">
                      Combo x{combo}
                    </span>
                  ) : (
                    <span>{targetNormalizedLetters.size} letras únicas</span>
                  )}
                </div>
              </div>

              {/* Right Column: Word Tiles + Hint + Keyboard */}
              <div className="lg:col-span-7 space-y-2.5 sm:space-y-4">
                <div className="pixel-panel p-3 sm:p-6">
                  <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-4 border-b border-[#272d42]">
                    <div className="text-xs sm:text-sm text-[#cbd5e1] min-w-0 flex-1">
                      {textClueRevealed || currentEntry.isCustom ? (
                        <span className="leading-snug block">
                          <strong className="text-amber-400">Pista:</strong> {currentEntry.hint}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            soundFx.playClick();
                            setTextClueRevealed(true);
                          }}
                          className="min-h-[36px] inline-flex items-center text-amber-400 hover:text-amber-300 font-medium underline underline-offset-4 cursor-pointer text-left"
                        >
                          Ver pista ({currentEntry.category})
                        </button>
                      )}
                    </div>

                    {gameStatus === 'PLAYING' && (
                      <button
                        type="button"
                        disabled={activeProfile.stats.hintsAvailable <= 0}
                        onClick={() => {
                          soundFx.haptic(10);
                          handleUseLetterHint();
                        }}
                        className="pixel-btn bg-[#252b3f] hover:bg-[#313954] disabled:opacity-40 px-2.5 sm:px-3 min-h-[38px] text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Letra ({activeProfile.stats.hintsAvailable})</span>
                      </button>
                    )}
                  </div>

                  {/* Word Letter Slots */}
                  <div className="py-4 sm:py-8 flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-2.5 sm:gap-y-4">
                    {wordTokens.map((wordToken, wIdx) => (
                      <div
                        key={wIdx}
                        className="flex flex-wrap items-center justify-center gap-1 sm:gap-2"
                      >
                        {Array.from(wordToken).map((char, cIdx) => {
                          const guessable = isGuessableChar(char);
                          const norm = normalizeLetter(char);
                          const isGuessed = guessedLetters.includes(norm);
                          const showChar = !guessable || isGuessed || gameStatus === 'LOST';
                          const missedReveal = gameStatus === 'LOST' && !isGuessed;

                          return (
                            <div
                              key={`${wIdx}-${cIdx}`}
                              className={`w-8 h-11 sm:w-11 sm:h-14 flex items-center justify-center border-b-4 transition-colors ${
                                isGuessed
                                  ? 'bg-[#1f263b] border-amber-400 animate-tile-pop'
                                  : missedReveal
                                    ? 'bg-[#2a151b] border-red-500'
                                    : 'bg-[#121521] border-[#39425e]'
                              }`}
                            >
                              <span
                                className={`font-pixel text-xl sm:text-3xl font-bold select-none ${
                                  missedReveal
                                    ? 'text-red-400'
                                    : isGuessed
                                      ? 'text-[#f3ead8]'
                                      : 'text-transparent'
                                }`}
                              >
                                {showChar ? char : '_'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {gameStatus !== 'PLAYING' && (
                    <div
                      className={`mt-1 sm:mt-2 p-3 sm:p-3.5 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 ${
                        gameStatus === 'WON'
                          ? 'bg-[#063b2d] border-[#10b981]'
                          : 'bg-[#451217] border-[#ef4444]'
                      }`}
                    >
                      <div>
                        <div className="font-pixel text-sm sm:text-base font-bold text-white">
                          {gameStatus === 'WON'
                            ? lastRoundPoints > 0
                              ? `¡Ganaste +${lastRoundPoints} puntos!`
                              : '¡Palabra adivinada!'
                            : `La palabra era: ${currentEntry.word}`}
                        </div>
                        <p className="text-xs text-[#e2e8f0]/85 mt-0.5">{currentEntry.hint}</p>
                      </div>

                      {duelSession?.active ? (
                        <button
                          type="button"
                          onClick={() => setActiveTab('duelo')}
                          className="pixel-btn-amber w-full sm:w-auto px-4 py-2.5 font-pixel text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Swords className="w-4 h-4" aria-hidden="true" />
                          Siguiente turno
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            soundFx.playClick();
                            soundFx.haptic(10);
                            pickNextRandomWord();
                          }}
                          className="pixel-btn-amber w-full sm:w-auto px-4 py-2.5 font-pixel text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <RotateCw className="w-4 h-4" aria-hidden="true" />
                          Siguiente palabra
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Tactile 16-bit Spanish Keyboard */}
                <PixelKeyboard
                  guessedLetters={guessedLetters}
                  targetNormalizedLetters={targetNormalizedLetters}
                  disabled={gameStatus !== 'PLAYING'}
                  onGuess={handleGuessLetter}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'duelo' && (
          <DuelView
            duelSession={duelSession}
            onStartLocalDuel={handleStartLocalDuel}
            onNextDuelRound={handleNextDuelRound}
            onEndDuel={handleEndDuel}
            onPlayCustomNow={(entry) => {
              setDuelSession(null);
              startSpecificWord(entry);
            }}
          />
        )}

        {activeTab === 'palabras' && (
          <CustomWordsView
            customWords={customWords}
            wordSourceFilter={wordSourceFilter}
            onChangeWordSource={setWordSourceFilter}
            onAddWords={handleAddCustomWords}
            onRemoveWord={handleRemoveCustomWord}
            onPlayWord={(entry) => {
              setDuelSession(null);
              startSpecificWord(entry);
            }}
          />
        )}

        {activeTab === 'ajustes' && (
          <SettingsAndProfilesView
            profiles={profiles}
            activeProfile={activeProfile}
            settings={settings}
            customWords={customWords}
            onSwitchProfile={(id) => setActiveProfileId(id)}
            onAddProfile={(name, title, skin) => {
              const created: PlayerProfile = {
                id: `prof-${Date.now()}`,
                name,
                title,
                skin,
                stats: { ...DEFAULT_STATS },
                createdAt: Date.now(),
              };
              setProfiles((prev) => [...prev, created]);
              setActiveProfileId(created.id);
              setSessionScore(0);
            }}
            onDeleteProfile={(id) => {
              if (profiles.length <= 1) return;
              const remaining = profiles.filter((p) => p.id !== id);
              setProfiles(remaining);
              if (activeProfile.id === id) {
                setActiveProfileId(remaining[0].id);
              }
            }}
            onUpdateActiveProfileSkin={(skin: HeroSkin) => {
              setProfiles((prev) =>
                prev.map((p) => (p.id === activeProfile.id ? { ...p, skin } : p))
              );
            }}
            onResetProfileStats={() => {
              soundFx.playClick();
              updateActiveProfileStats(() => ({ ...DEFAULT_STATS }));
              setSessionScore(0);
            }}
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            onImportBackup={(data) => {
              if (data.profiles && data.profiles.length > 0) {
                setProfiles(data.profiles);
                setActiveProfileId(data.profiles[0].id);
              }
              if (data.customWords) {
                setCustomWords(data.customWords);
              }
            }}
          />
        )}
      </main>

      {/* Desktop Footer (hidden above mobile bottom tab bar on active play, shown cleanly at bottom) */}
      <footer className="border-t-2 border-[#23283b] bg-[#141723] mb-14 md:mb-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#94a3b8]">
          <div className="inline-flex items-center gap-2 font-pixel text-sm text-[#cbd5e1]">
            <CodeMasterLogo className="w-5 h-5" />
            <span>CodeMaster 2026 · El Ahorcado Pixel v{APP_VERSION}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('inicio')}
              className="hover:text-[#f3ead8] cursor-pointer"
            >
              Inicio
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveTab('ajustes')}
              className="hover:text-[#f3ead8] cursor-pointer"
            >
              Configuración
            </button>
          </div>
        </div>
      </footer>

      {/* Native Mobile Game Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="Navegación principal móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#141723]/95 backdrop-blur-md border-t-2 border-[#2a3149] pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-14">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  soundFx.haptic(8);
                  setActiveTab(tab.id);
                }}
                className={`relative flex flex-col items-center justify-center h-full min-h-[44px] cursor-pointer transition-colors ${
                  isActive ? 'text-amber-400' : 'text-[#94a3b8] active:text-[#f3ead8]'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute top-0 inset-x-3 h-0.5 bg-amber-400"
                    aria-hidden="true"
                  />
                )}
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
                <span className="text-[11px] font-medium tracking-tight mt-0.5 leading-none">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
