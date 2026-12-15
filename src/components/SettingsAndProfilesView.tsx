import React, { useState } from 'react';
import {
  Download,
  RefreshCw,
  RotateCcw,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { HERO_SKINS } from '../data/skins';
import { AppSettings, Difficulty, HeroSkin, PlayerProfile, WordEntry } from '../types/game';
import { soundFx } from '../utils/soundFx';

export const APP_VERSION = '2.2.0';
export const APP_BUILD_DATE = '2026-12-14';

interface SettingsAndProfilesViewProps {
  profiles: PlayerProfile[];
  activeProfile: PlayerProfile;
  settings: AppSettings;
  customWords: WordEntry[];
  onSwitchProfile: (id: string) => void;
  onAddProfile: (name: string, title: string, skin: HeroSkin) => void;
  onDeleteProfile: (id: string) => void;
  onUpdateActiveProfileSkin: (skin: HeroSkin) => void;
  onResetProfileStats: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onImportBackup: (data: { profiles?: PlayerProfile[]; customWords?: WordEntry[] }) => void;
}

export const SettingsAndProfilesView: React.FC<SettingsAndProfilesViewProps> = ({
  profiles,
  activeProfile,
  settings,
  customWords,
  onSwitchProfile,
  onAddProfile,
  onDeleteProfile,
  onUpdateActiveProfileSkin,
  onResetProfileStats,
  onUpdateSettings,
  onImportBackup,
}) => {
  // New profile form
  const [newName, setNewName] = useState('');
  const [newTitle, setNewTitle] = useState('Aventurero Pixel');
  const [newSkin, setNewSkin] = useState<HeroSkin>('caballero');
  const [profileMsg, setProfileMsg] = useState('');

  // App updater state
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<string>('');

  const winRate =
    activeProfile.stats.gamesPlayed > 0
      ? Math.round((activeProfile.stats.gamesWon / activeProfile.stats.gamesPlayed) * 100)
      : 0;

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (trimmed.length < 2) {
      setProfileMsg('El nombre del perfil debe tener al menos 2 caracteres.');
      return;
    }
    onAddProfile(trimmed, newTitle.trim() || 'Jugador Arcade', newSkin);
    setNewName('');
    setProfileMsg(`Perfil "${trimmed}" creado y activado.`);
    soundFx.playHint();
  };

  const handleCheckForUpdates = async () => {
    setCheckingUpdate(true);
    setUpdateStatus('');
    soundFx.playClick();

    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
      const now = Date.now();
      onUpdateSettings({ lastCheckedUpdateAt: now });
      setTimeout(() => {
        setCheckingUpdate(false);
        setUpdateStatus(
          `Versión ${APP_VERSION} verificada (${APP_BUILD_DATE}). Caché refrescada correctamente sin perder tus perfiles ni palabras.`
        );
        soundFx.playCorrect(2);
      }, 450);
    } catch {
      setCheckingUpdate(false);
      setUpdateStatus(`Versión ${APP_VERSION} activa.`);
    }
  };

  const handleReloadApp = () => {
    window.location.reload();
  };

  const handleExportBackup = () => {
    const payload = {
      app: 'El Ahorcado Pixel',
      author: 'CodeMaster 2026',
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      profiles,
      customWords,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ahorcado-pixel-respaldo-${APP_BUILD_DATE}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        onImportBackup({
          profiles: Array.isArray(parsed.profiles) ? parsed.profiles : undefined,
          customWords: Array.isArray(parsed.customWords) ? parsed.customWords : undefined,
        });
        setUpdateStatus('Respaldo restaurado correctamente.');
      } catch {
        setUpdateStatus('El archivo JSON seleccionado no es válido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 1. Profiles & Stats */}
      <section className="pixel-panel p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2e354d] pb-4">
          <div>
            <h2 className="font-pixel text-2xl font-bold text-[#f3ead8]">
              Perfiles y estadísticas
            </h2>
            <p className="text-sm text-[#94a3b8] mt-1">
              Crea perfiles independientes para guardar récords, rachas y personaje favorito por cada jugador.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetProfileStats}
            className="pixel-btn bg-[#252b3f] hover:bg-[#313954] px-3.5 py-2 text-xs font-semibold text-[#cbd5e1] inline-flex items-center gap-1.5 self-start whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar récords de {activeProfile.name}
          </button>
        </div>

        {/* Saved Profiles List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {profiles.map((prof) => {
            const isActive = prof.id === activeProfile.id;
            const skinMeta = HERO_SKINS.find((s) => s.id === prof.skin) || HERO_SKINS[0];
            return (
              <div
                key={prof.id}
                className={`p-4 border-2 transition-colors flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'bg-[#23293e] border-amber-400 shadow-[0_3px_0_#78350f]'
                    : 'bg-[#131622] border-[#262c40]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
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
                      <div className="font-pixel text-base font-bold text-[#f3ead8] truncate">
                        {prof.name}
                      </div>
                      <div className="text-xs text-[#94a3b8] truncate">{prof.title}</div>
                    </div>
                  </div>
                  {profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteProfile(prof.id)}
                      aria-label={`Eliminar perfil ${prof.name}`}
                      className="p-1.5 text-[#64748b] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-[#282f46]">
                  <span className="text-[#cbd5e1]">
                    Récord: <strong className="font-mono-num text-amber-300">{prof.stats.highScore}</strong> · Racha:{' '}
                    <strong className="font-mono-num text-emerald-300">{prof.stats.bestStreak}</strong>
                  </span>
                  {isActive ? (
                    <span className="font-pixel text-xs font-bold text-amber-400">ACTIVO</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        onSwitchProfile(prof.id);
                      }}
                      className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer"
                    >
                      Activar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Profile Stats Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Partidas', value: activeProfile.stats.gamesPlayed },
            { label: 'Victorias', value: activeProfile.stats.gamesWon },
            { label: 'Acierto', value: `${winRate}%` },
            { label: 'Racha actual', value: activeProfile.stats.currentStreak },
            { label: 'Mejor racha', value: activeProfile.stats.bestStreak },
            { label: 'Perfectas', value: activeProfile.stats.perfectWins },
          ].map((metric) => (
            <div key={metric.label} className="pixel-panel-dark p-3">
              <div className="text-xs text-[#94a3b8]">{metric.label}</div>
              <div className="font-mono-num text-xl font-bold text-[#f3ead8] mt-1">
                {metric.value}
              </div>
            </div>
          ))}
        </div>

        {/* Add New Profile Form */}
        <form onSubmit={handleCreateProfile} className="pixel-panel-dark p-4 space-y-4">
          <div className="font-pixel text-base font-bold text-amber-300">
            Añadir nuevo perfil
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <label htmlFor="prof-name" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                Nombre o apodo
              </label>
              <input
                id="prof-name"
                type="text"
                maxLength={20}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej: Sofía"
                className="w-full h-11 px-3 bg-[#0a0d14] border-2 border-[#2e354d] text-[#f3ead8] text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <label htmlFor="prof-title" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                Título del jugador
              </label>
              <input
                id="prof-title"
                type="text"
                maxLength={28}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ej: Maestro de Historia"
                className="w-full h-11 px-3 bg-[#0a0d14] border-2 border-[#2e354d] text-[#f3ead8] text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prof-skin" className="block text-xs font-semibold text-[#cbd5e1] mb-1.5">
                Personaje
              </label>
              <select
                id="prof-skin"
                value={newSkin}
                onChange={(e) => setNewSkin(e.target.value as HeroSkin)}
                className="w-full h-11 px-2.5 bg-[#0a0d14] border-2 border-[#2e354d] text-[#f3ead8] text-sm focus:border-amber-400 focus:outline-none"
              >
                {HERO_SKINS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full h-11 pixel-btn-amber font-pixel text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                Crear perfil
              </button>
            </div>
          </div>
          {profileMsg && (
            <p className="text-xs font-semibold text-emerald-400" role="status">
              {profileMsg}
            </p>
          )}
        </form>

        {/* Active Hero Skin Picker */}
        <div>
          <h3 className="font-pixel text-lg font-bold text-[#f3ead8] mb-3">
            Personaje de {activeProfile.name}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {HERO_SKINS.map((skin) => {
              const selected = activeProfile.skin === skin.id;
              return (
                <button
                  key={skin.id}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    onUpdateActiveProfileSkin(skin.id);
                  }}
                  className={`p-3 text-left border-2 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#23293e] border-amber-400'
                      : 'bg-[#131622] border-[#262c40] hover:border-[#3e4866]'
                  }`}
                >
                  <svg viewBox="0 0 12 14" className="w-8 h-9 pixelated mb-2" aria-hidden="true">
                    <rect x="2" y="1" width="8" height="3" fill={skin.hatColor} />
                    <rect x="3" y="4" width="6" height="4" fill="#f6c89f" />
                    <rect x="4" y="5" width="1" height="1" fill="#0f172a" />
                    <rect x="7" y="5" width="1" height="1" fill="#0f172a" />
                    <rect x="3" y="8" width="6" height="4" fill={skin.bodyColor} />
                    <rect x="3" y="12" width="2" height="2" fill="#334155" />
                    <rect x="7" y="12" width="2" height="2" fill="#334155" />
                  </svg>
                  <div className="font-pixel text-sm font-bold text-[#f3ead8]">{skin.name}</div>
                  <p className="text-[11px] text-[#94a3b8] mt-0.5 line-clamp-2">{skin.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. App Settings & Updater */}
      <section className="pixel-panel p-5 sm:p-6 space-y-5">
        <div className="border-b border-[#2e354d] pb-4">
          <h2 className="font-pixel text-2xl font-bold text-[#f3ead8]">
            Configuración y actualizaciones
          </h2>
          <p className="text-sm text-[#94a3b8] mt-1">
            Personaliza la experiencia de juego, respalda tus datos o comprueba actualizaciones de la aplicación.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="pixel-panel-dark p-4 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-[#f3ead8]">Sonidos Arcade 8-bit</div>
              <div className="text-xs text-[#94a3b8]">Efectos de teclado, disparos, aciertos y victoria.</div>
            </div>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
              className="w-5 h-5 accent-amber-500 cursor-pointer"
            />
          </label>

          <label className="pixel-panel-dark p-4 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-[#f3ead8]">Mostrar inicio con Mini-Shooter</div>
              <div className="text-xs text-[#94a3b8]">Abre la portada interactiva y selector de secciones al entrar.</div>
            </div>
            <input
              type="checkbox"
              checked={settings.showIntroOnStart}
              onChange={(e) => onUpdateSettings({ showIntroOnStart: e.target.checked })}
              className="w-5 h-5 accent-amber-500 cursor-pointer"
            />
          </label>

          <label className="pixel-panel-dark p-4 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-[#f3ead8]">Líneas retro CRT</div>
              <div className="text-xs text-[#94a3b8]">Textura clásica de monitor arcade sobre el lienzo pixel.</div>
            </div>
            <input
              type="checkbox"
              checked={settings.crtScanlines}
              onChange={(e) => onUpdateSettings({ crtScanlines: e.target.checked })}
              className="w-5 h-5 accent-amber-500 cursor-pointer"
            />
          </label>

          <div className="pixel-panel-dark p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[#f3ead8]">Dificultad preferida</div>
              <div className="text-xs text-[#94a3b8]">Filtra las rondas aleatorias por complejidad.</div>
            </div>
            <select
              aria-label="Dificultad preferida"
              value={settings.defaultDifficulty}
              onChange={(e) =>
                onUpdateSettings({ defaultDifficulty: e.target.value as 'todas' | Difficulty })
              }
              className="h-10 px-3 bg-[#0a0d14] border-2 border-[#2e354d] text-xs font-semibold text-[#f3ead8] focus:border-amber-400 focus:outline-none"
            >
              <option value="todas">Todas</option>
              <option value="facil">Fácil</option>
              <option value="normal">Normal</option>
              <option value="dificil">Difícil</option>
            </select>
          </div>
        </div>

        {/* App Updater & Backup Controls */}
        <div className="pixel-panel-dark p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="font-pixel text-base font-bold text-[#f3ead8]">
              Versión instalada: v{APP_VERSION}
            </div>
            <div className="text-xs text-[#94a3b8] mt-0.5">
              Compilación {APP_BUILD_DATE}
              {settings.lastCheckedUpdateAt
                ? ` · Última revisión: ${new Date(settings.lastCheckedUpdateAt).toLocaleTimeString('es-ES', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : ''}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={checkingUpdate}
              onClick={handleCheckForUpdates}
              className="pixel-btn-amber px-4 py-2 font-pixel text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${checkingUpdate ? 'animate-spin' : ''}`} aria-hidden="true" />
              {checkingUpdate ? 'Comprobando...' : 'Buscar actualizaciones'}
            </button>

            <button
              type="button"
              onClick={handleReloadApp}
              className="pixel-btn bg-[#252b3f] hover:bg-[#313954] px-3.5 py-2 text-xs font-semibold text-[#f3ead8] whitespace-nowrap cursor-pointer"
            >
              Recargar app
            </button>

            <button
              type="button"
              onClick={handleExportBackup}
              className="pixel-btn bg-[#252b3f] hover:bg-[#313954] px-3.5 py-2 text-xs font-semibold text-[#cbd5e1] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Respaldo JSON
            </button>

            <label className="pixel-btn bg-[#252b3f] hover:bg-[#313954] px-3.5 py-2 text-xs font-semibold text-[#cbd5e1] whitespace-nowrap cursor-pointer">
              Restaurar JSON
              <input type="file" accept="application/json" onChange={handleImportFile} className="sr-only" />
            </label>
          </div>
        </div>

        {updateStatus && (
          <p className="text-xs font-semibold text-emerald-400" role="status">
            {updateStatus}
          </p>
        )}
      </section>
    </div>
  );
};
