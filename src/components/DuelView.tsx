import React, { useState } from 'react';
import { Copy, Check, Eye, EyeOff, Link2, Swords, Play, RotateCcw } from 'lucide-react';
import { encodeChallengeToken, sanitizeWordInput } from '../data/wordBank';
import { DuelSession, WordEntry } from '../types/game';

interface DuelViewProps {
  duelSession: DuelSession | null;
  onStartLocalDuel: (wordEntry: WordEntry, player1Name: string, player2Name: string) => void;
  onNextDuelRound: (wordEntry: WordEntry) => void;
  onEndDuel: () => void;
  onPlayCustomNow: (wordEntry: WordEntry) => void;
}

export const DuelView: React.FC<DuelViewProps> = ({
  duelSession,
  onStartLocalDuel,
  onNextDuelRound,
  onEndDuel,
  onPlayCustomNow,
}) => {
  const [subMode, setSubMode] = useState<'local' | 'link'>('local');

  // Local 2-player state
  const [player1Name, setPlayer1Name] = useState(duelSession?.player1Name || 'Jugador 1');
  const [player2Name, setPlayer2Name] = useState(duelSession?.player2Name || 'Jugador 2');
  const [secretWord, setSecretWord] = useState('');
  const [secretHint, setSecretHint] = useState('');
  const [showWord, setShowWord] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Shareable link state
  const [linkWord, setLinkWord] = useState('');
  const [linkHint, setLinkHint] = useState('');
  const [linkAuthor, setLinkAuthor] = useState('');
  const [showLinkWord, setShowLinkWord] = useState(false);
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const isContinuingDuel = Boolean(duelSession && duelSession.active);
  const currentSetterName =
    duelSession && duelSession.active
      ? duelSession.setterIndex === 1
        ? duelSession.player1Name
        : duelSession.player2Name
      : player1Name.trim() || 'Jugador 1';
  const currentGuesserName =
    duelSession && duelSession.active
      ? duelSession.setterIndex === 1
        ? duelSession.player2Name
        : duelSession.player1Name
      : player2Name.trim() || 'Jugador 2';

  const handleLaunchLocal = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeWordInput(secretWord);
    const lettersOnly = cleaned.replace(/\s/g, '');
    if (lettersOnly.length < 2) {
      setErrorMsg('Escribe una palabra secreta de al menos 2 letras.');
      return;
    }
    setErrorMsg('');

    const entry: WordEntry = {
      id: `duel-${Date.now()}`,
      word: cleaned,
      category: 'Personalizada',
      hint: secretHint.trim() || `Reto secreto preparado por ${currentSetterName}`,
      difficulty: lettersOnly.length >= 9 ? 'dificil' : lettersOnly.length >= 6 ? 'normal' : 'facil',
      isCustom: true,
    };

    setSecretWord('');
    setSecretHint('');
    setShowWord(false);

    if (isContinuingDuel) {
      onNextDuelRound(entry);
    } else {
      onStartLocalDuel(entry, player1Name.trim() || 'Jugador 1', player2Name.trim() || 'Jugador 2');
    }
  };

  const handleGenerateLink = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeWordInput(linkWord);
    if (cleaned.replace(/\s/g, '').length < 2) {
      setErrorMsg('La palabra para el enlace debe tener al menos 2 letras.');
      return;
    }
    setErrorMsg('');
    const token = encodeChallengeToken({
      word: cleaned,
      hint: linkHint.trim(),
      from: linkAuthor.trim(),
    });
    const baseUrl = window.location.origin + window.location.pathname;
    setGeneratedUrl(`${baseUrl}?reto=${token}`);
    setCopied(false);
  };

  const handleCopyUrl = async () => {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleTestGeneratedChallenge = () => {
    const cleaned = sanitizeWordInput(linkWord);
    if (cleaned.replace(/\s/g, '').length < 2) return;
    onPlayCustomNow({
      id: `link-preview-${Date.now()}`,
      word: cleaned,
      category: linkAuthor.trim() ? `Reto de ${linkAuthor.trim()}` : 'Reto Personalizado',
      hint: linkHint.trim() || 'Sin pista adicional',
      difficulty: 'normal',
      isCustom: true,
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="pixel-panel p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#2e354d] pb-4">
          <div>
            <h2 className="font-pixel text-2xl font-bold text-[#f3ead8]">
              Jugar con otras personas
            </h2>
            <p className="text-sm text-[#94a3b8] mt-1">
              Reta a alguien frente a frente en el mismo dispositivo o envíale una palabra secreta por enlace.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#11131c] border-2 border-[#2a3147] self-start">
            <button
              type="button"
              onClick={() => {
                setSubMode('local');
                setErrorMsg('');
              }}
              className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subMode === 'local'
                  ? 'bg-amber-500 text-[#11131c]'
                  : 'text-[#cbd5e1] hover:text-white'
              }`}
            >
              Mismo dispositivo
            </button>
            <button
              type="button"
              onClick={() => {
                setSubMode('link');
                setErrorMsg('');
              }}
              className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                subMode === 'link'
                  ? 'bg-amber-500 text-[#11131c]'
                  : 'text-[#cbd5e1] hover:text-white'
              }`}
            >
              Enviar enlace
            </button>
          </div>
        </div>

        {subMode === 'local' ? (
          <form onSubmit={handleLaunchLocal} className="mt-5 space-y-5">
            {isContinuingDuel && duelSession ? (
              <div className="pixel-panel-dark p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-amber-400 font-semibold">
                    Duelo en curso · Ronda {duelSession.round}
                  </div>
                  <div className="font-pixel text-lg text-[#f3ead8]">
                    {duelSession.player1Name}: <span className="font-mono-num text-amber-400">{duelSession.player1Score}</span>
                    <span className="mx-3 text-[#475569]">vs</span>
                    {duelSession.player2Name}: <span className="font-mono-num text-emerald-400">{duelSession.player2Score}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onEndDuel}
                  className="pixel-btn bg-[#252b3f] hover:bg-[#313954] px-3 py-2 text-xs font-semibold text-[#cbd5e1] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reiniciar duelo
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="p1-name" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                    Nombre Jugador 1 (escribe la palabra)
                  </label>
                  <input
                    id="p1-name"
                    type="text"
                    maxLength={20}
                    value={player1Name}
                    onChange={(e) => setPlayer1Name(e.target.value)}
                    placeholder="Jugador 1"
                    className="w-full h-11 px-3 bg-[#11131c] border-2 border-[#2e354d] text-[#f3ead8] text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="p2-name" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                    Nombre Jugador 2 (adivina primero)
                  </label>
                  <input
                    id="p2-name"
                    type="text"
                    maxLength={20}
                    value={player2Name}
                    onChange={(e) => setPlayer2Name(e.target.value)}
                    placeholder="Jugador 2"
                    className="w-full h-11 px-3 bg-[#11131c] border-2 border-[#2e354d] text-[#f3ead8] text-sm focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="pixel-panel-dark p-4 space-y-4">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-[#f3ead8] font-medium">
                  Turno secreto de <strong className="text-amber-400">{currentSetterName}</strong> para retar a{' '}
                  <strong className="text-emerald-400">{currentGuesserName}</strong>
                </span>
              </div>

              <div>
                <label htmlFor="secret-word-input" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                  Palabra o frase secreta (A-Z, Ñ y espacios)
                </label>
                <div className="relative">
                  <input
                    id="secret-word-input"
                    type={showWord ? 'text' : 'password'}
                    autoComplete="off"
                    value={secretWord}
                    onChange={(e) => setSecretWord(e.target.value)}
                    placeholder="Ej: CABALLERO DE FUEGO"
                    className="w-full h-12 pl-3 pr-12 bg-[#0d1018] border-2 border-[#353d59] text-[#f3ead8] font-pixel text-lg tracking-wider focus:border-amber-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowWord((prev) => !prev)}
                    aria-label={showWord ? 'Ocultar palabra' : 'Mostrar palabra'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#94a3b8] hover:text-white cursor-pointer"
                  >
                    {showWord ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {secretWord && (
                  <p className="mt-1.5 text-xs text-[#94a3b8]">
                    Longitud válida:{' '}
                    <span className="font-mono-num text-amber-300">
                      {sanitizeWordInput(secretWord).replace(/\s/g, '').length} letras
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="secret-hint-input" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                  Pista opcional para {currentGuesserName}
                </label>
                <input
                  id="secret-hint-input"
                  type="text"
                  maxLength={90}
                  value={secretHint}
                  onChange={(e) => setSecretHint(e.target.value)}
                  placeholder="Ej: Personaje de nuestra película favorita"
                  className="w-full h-11 px-3 bg-[#0d1018] border-2 border-[#353d59] text-[#f3ead8] text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-sm text-red-400 font-medium" role="alert">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="submit"
                className="pixel-btn-amber px-5 py-3 font-pixel text-base font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Swords className="w-4 h-4" aria-hidden="true" />
                {isContinuingDuel ? 'Lanzar siguiente ronda' : 'Comenzar duelo'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleGenerateLink} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="link-word" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                  Palabra secreta del reto
                </label>
                <div className="relative">
                  <input
                    id="link-word"
                    type={showLinkWord ? 'text' : 'password'}
                    autoComplete="off"
                    value={linkWord}
                    onChange={(e) => {
                      setLinkWord(e.target.value);
                      setGeneratedUrl('');
                    }}
                    placeholder="Ej: CONSTELACIÓN"
                    className="w-full h-11 pl-3 pr-11 bg-[#11131c] border-2 border-[#2e354d] text-[#f3ead8] font-pixel text-base tracking-wider focus:border-amber-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLinkWord((prev) => !prev)}
                    aria-label={showLinkWord ? 'Ocultar palabra' : 'Mostrar palabra'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#94a3b8] hover:text-white cursor-pointer"
                  >
                    {showLinkWord ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="link-author" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                  Tu apodo (opcional)
                </label>
                <input
                  id="link-author"
                  type="text"
                  maxLength={24}
                  value={linkAuthor}
                  onChange={(e) => {
                    setLinkAuthor(e.target.value);
                    setGeneratedUrl('');
                  }}
                  placeholder="Ej: Alex"
                  className="w-full h-11 px-3 bg-[#11131c] border-2 border-[#2e354d] text-[#f3ead8] text-sm focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="link-hint" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                Pista para tu amigo (opcional)
              </label>
              <input
                id="link-hint"
                type="text"
                maxLength={100}
                value={linkHint}
                onChange={(e) => {
                  setLinkHint(e.target.value);
                  setGeneratedUrl('');
                }}
                placeholder="Ej: Algo que ves en el cielo nocturno"
                className="w-full h-11 px-3 bg-[#11131c] border-2 border-[#2e354d] text-[#f3ead8] text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p className="text-sm text-red-400 font-medium" role="alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="pixel-btn-amber px-5 py-2.5 font-pixel text-base font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Link2 className="w-4 h-4" aria-hidden="true" />
              Generar enlace secreto
            </button>

            {generatedUrl && (
              <div className="pixel-panel-dark p-4 space-y-3 mt-3">
                <p className="text-xs font-semibold text-emerald-400">
                  Enlace listo. Tu palabra va cifrada en el enlace para que nadie pueda leerla a simple vista.
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    readOnly
                    value={generatedUrl}
                    aria-label="Enlace de reto generado"
                    className="flex-1 h-11 px-3 bg-[#0a0d14] border border-[#2e354d] text-xs font-mono-num text-[#cbd5e1] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="pixel-btn bg-[#252b3f] hover:bg-[#313954] px-4 h-11 text-xs font-semibold text-[#f3ead8] inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copiado' : 'Copiar'}
                  </button>
                  <button
                    type="button"
                    onClick={handleTestGeneratedChallenge}
                    className="pixel-btn bg-[#065f46] hover:bg-[#047857] border-[#10b981] px-4 h-11 text-xs font-semibold text-[#ecfdf5] inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                    Probar aquí
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
