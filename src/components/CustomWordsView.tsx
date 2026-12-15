import React, { useState } from 'react';
import { Plus, Trash2, Play, Upload } from 'lucide-react';
import { sanitizeWordInput } from '../data/wordBank';
import { Difficulty, WordEntry, WordSourceFilter } from '../types/game';

interface CustomWordsViewProps {
  customWords: WordEntry[];
  wordSourceFilter: WordSourceFilter;
  onChangeWordSource: (source: WordSourceFilter) => void;
  onAddWords: (entries: WordEntry[]) => void;
  onRemoveWord: (id: string) => void;
  onPlayWord: (entry: WordEntry) => void;
}

export const CustomWordsView: React.FC<CustomWordsViewProps> = ({
  customWords,
  wordSourceFilter,
  onChangeWordSource,
  onAddWords,
  onRemoveWord,
  onPlayWord,
}) => {
  const [singleWord, setSingleWord] = useState('');
  const [singleCategory, setSingleCategory] = useState('Personalizada');
  const [singleHint, setSingleHint] = useState('');
  const [singleDiff, setSingleDiff] = useState<Difficulty>('normal');
  const [bulkText, setBulkText] = useState('');
  const [showBulk, setShowBulk] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleAddSingle = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeWordInput(singleWord);
    if (cleaned.replace(/\s/g, '').length < 2) {
      setFeedback('Escribe al menos 2 letras válidas.');
      return;
    }

    const exists = customWords.some((w) => w.word === cleaned);
    if (exists) {
      setFeedback(`"${cleaned}" ya está en tu lista.`);
      return;
    }

    const newEntry: WordEntry = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      word: cleaned,
      category: singleCategory.trim() || 'Personalizada',
      hint: singleHint.trim() || 'Palabra añadida por ti.',
      difficulty: singleDiff,
      isCustom: true,
      createdAt: Date.now(),
    };

    onAddWords([newEntry]);
    setSingleWord('');
    setSingleHint('');
    setFeedback(`"${cleaned}" guardada en tu diccionario.`);
  };

  const handleBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkText
      .split(/[\n,;]+/)
      .map((item) => item.trim())
      .filter(Boolean);

    const existingSet = new Set(customWords.map((w) => w.word));
    const toAdd: WordEntry[] = [];

    for (const line of lines) {
      const [rawWord, rawHint] = line.split(/\s*-\s*/);
      const cleaned = sanitizeWordInput(rawWord || '');
      if (cleaned.replace(/\s/g, '').length >= 2 && !existingSet.has(cleaned)) {
        existingSet.add(cleaned);
        toAdd.push({
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          word: cleaned,
          category: 'Personalizada',
          hint: (rawHint || '').trim() || 'Palabra de tu lista importada.',
          difficulty: cleaned.replace(/\s/g, '').length >= 9 ? 'dificil' : 'normal',
          isCustom: true,
          createdAt: Date.now(),
        });
      }
    }

    if (toAdd.length === 0) {
      setFeedback('No se encontraron palabras nuevas válidas para importar.');
      return;
    }

    onAddWords(toAdd);
    setBulkText('');
    setShowBulk(false);
    setFeedback(`Se importaron ${toAdd.length} palabras nuevas.`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="pixel-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#2e354d] pb-4">
          <div>
            <h2 className="font-pixel text-2xl font-bold text-[#f3ead8]">
              Integrar palabras personalizadas
            </h2>
            <p className="text-sm text-[#94a3b8] mt-1">
              Añade tus propias palabras o frases y decide si quieres mezclarlas con el banco predeterminado.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#11131c] border-2 border-[#2a3147] self-start">
            {([
              { id: 'todas', label: 'Mezcladas' },
              { id: 'predeterminadas', label: 'Solo clásicas' },
              { id: 'personales', label: `Mis palabras (${customWords.length})` },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeWordSource(opt.id)}
                className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  wordSourceFilter === opt.id
                    ? 'bg-amber-500 text-[#11131c]'
                    : 'text-[#cbd5e1] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAddSingle} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-4">
            <label htmlFor="cw-word" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
              Nueva palabra
            </label>
            <input
              id="cw-word"
              type="text"
              value={singleWord}
              onChange={(e) => setSingleWord(e.target.value)}
              placeholder="Ej: ESPADA LÁSER"
              className="w-full h-11 px-3 bg-[#11131c] border-2 border-[#2e354d] text-[#f3ead8] font-pixel text-base uppercase focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="cw-hint" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
              Pista (opcional)
            </label>
            <input
              id="cw-hint"
              type="text"
              maxLength={90}
              value={singleHint}
              onChange={(e) => setSingleHint(e.target.value)}
              placeholder="Ej: Arma clásica de ciencia ficción"
              className="w-full h-11 px-3 bg-[#11131c] border-2 border-[#2e354d] text-[#f3ead8] text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="cw-diff" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
              Dificultad
            </label>
            <select
              id="cw-diff"
              value={singleDiff}
              onChange={(e) => setSingleDiff(e.target.value as Difficulty)}
              className="w-full h-11 px-2.5 bg-[#11131c] border-2 border-[#2e354d] text-[#f3ead8] text-sm focus:border-amber-400 focus:outline-none"
            >
              <option value="facil">Fácil</option>
              <option value="normal">Normal</option>
              <option value="dificil">Difícil</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full h-11 pixel-btn-amber font-pixel text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Guardar
            </button>
          </div>

          <div className="sm:col-span-12 flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-3">
              <label htmlFor="cw-cat" className="text-xs text-[#94a3b8]">
                Etiqueta:
              </label>
              <input
                id="cw-cat"
                type="text"
                maxLength={24}
                value={singleCategory}
                onChange={(e) => setSingleCategory(e.target.value)}
                className="h-8 px-2.5 bg-[#11131c] border border-[#2e354d] text-xs text-[#f3ead8] focus:border-amber-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowBulk((prev) => !prev)}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              {showBulk ? 'Ocultar importación rápida' : 'Importar varias palabras a la vez'}
            </button>
          </div>
        </form>

        {showBulk && (
          <form onSubmit={handleBulkImport} className="pixel-panel-dark p-4 space-y-3">
            <label htmlFor="bulk-words" className="block text-xs font-semibold text-[#cbd5e1]">
              Pega palabras separadas por comas o saltos de línea (puedes añadir pista con guion: <span className="text-amber-300">PALABRA - Pista</span>)
            </label>
            <textarea
              id="bulk-words"
              rows={4}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={"KRAKEN - Monstruo marino\nASTRONOMÍA - Ciencia de los astros\nCASTILLO"}
              className="w-full p-3 bg-[#0a0d14] border-2 border-[#2e354d] text-[#f3ead8] text-sm focus:border-amber-400 focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="pixel-btn bg-[#252b3f] hover:bg-[#313954] px-4 py-2 text-xs font-semibold text-[#f3ead8] cursor-pointer"
              >
                Importar lista
              </button>
            </div>
          </form>
        )}

        {feedback && (
          <p className="text-xs font-semibold text-emerald-400" role="status">
            {feedback}
          </p>
        )}
      </div>

      {/* Custom words table/list */}
      <div className="pixel-panel p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-pixel text-lg font-bold text-[#f3ead8]">
            Tu banco personal ({customWords.length})
          </h3>
          {customWords.length > 0 && (
            <span className="text-xs text-[#94a3b8]">
              Guardado automáticamente en este navegador
            </span>
          )}
        </div>

        {customWords.length === 0 ? (
          <div className="pixel-panel-dark p-8 text-center">
            <p className="font-pixel text-base text-[#cbd5e1]">Aún no has guardado palabras propias</p>
            <p className="text-xs text-[#94a3b8] mt-1">
              Añade tus primeras palabras arriba para jugarlas en solitario o mezclarlas con las predeterminadas.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#272d42] border-2 border-[#272d42] bg-[#131622]">
            {customWords.map((item) => (
              <div
                key={item.id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-pixel text-base font-bold text-amber-300 tracking-wide">
                      {item.word}
                    </span>
                    <span className="text-xs text-[#94a3b8]">
                      {item.category} · {item.difficulty === 'facil' ? 'Fácil' : item.difficulty === 'dificil' ? 'Difícil' : 'Normal'}
                    </span>
                  </div>
                  <p className="text-xs text-[#cbd5e1] mt-0.5 truncate">{item.hint}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPlayWord(item)}
                    className="pixel-btn bg-[#065f46] hover:bg-[#047857] border-[#10b981] px-3 py-1.5 text-xs font-semibold text-[#ecfdf5] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    Jugar
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveWord(item.id)}
                    aria-label={`Eliminar ${item.word}`}
                    className="pixel-btn bg-[#252b3f] hover:bg-[#7f1d1d] hover:border-[#ef4444] p-2 text-[#cbd5e1] hover:text-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
