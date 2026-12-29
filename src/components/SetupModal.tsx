import { useState } from 'react';
import { Bot, GraduationCap, Play, User, X } from 'lucide-react';
import { SUSPECTS } from '../game/data';
import { EducationLevel, PlayerConfig, SuspectId } from '../game/types';
import { SuspectIcon } from './CardVisuals';
import { focusDialog } from './focusDialog';

interface SetupModalProps {
  /** Turno de la partida que se perderá al empezar otra */
  savedTurn: number | null;
  onCancel: () => void;
  onStartGame: (
    configs: PlayerConfig[],
    options: { educationLevel: EducationLevel; auditChallengesEnabled: boolean }
  ) => void;
}

const DEFAULT_NAMES = Object.fromEntries(SUSPECTS.map((s) => [s.id, s.name])) as Record<SuspectId, string>;

const LEVEL_OPTIONS: { id: EducationLevel; label: string }[] = [
  { id: 'basico', label: 'Básico' },
  { id: 'intermedio', label: 'Intermedio' },
  { id: 'experto', label: 'Experto' },
];

export function SetupModal({ savedTurn, onCancel, onStartGame }: SetupModalProps) {
  const [playerCount, setPlayerCount] = useState<number>(4);
  const [educationLevel, setEducationLevel] = useState<EducationLevel>('basico');
  const [auditChallengesEnabled, setAuditChallengesEnabled] = useState<boolean>(true);
  const [slots, setSlots] = useState<PlayerConfig[]>(
    SUSPECTS.map((s, idx) => ({
      name: DEFAULT_NAMES[s.id],
      suspectId: s.id,
      isHuman: idx === 0,
    }))
  );

  const activeSlots = slots.slice(0, playerCount);
  const humanCount = activeSlots.filter((s) => s.isHuman).length;

  const updateSlot = (idx: number, patch: Partial<PlayerConfig>) => {
    setSlots((prev) =>
      prev.map((slot, i) => (i === idx ? { ...slot, ...patch } : slot))
    );
  };

  const handleSuspectChange = (idx: number, nextSuspectId: SuspectId) => {
    setSlots((prev) => {
      const otherIdx = prev.findIndex((s, i) => i !== idx && s.suspectId === nextSuspectId);
      const currentSuspectId = prev[idx].suspectId;
      return prev.map((s, i) => {
        if (i === idx) {
          const isDefaultName = s.name === DEFAULT_NAMES[currentSuspectId];
          return {
            ...s,
            suspectId: nextSuspectId,
            name: isDefaultName ? DEFAULT_NAMES[nextSuspectId] : s.name,
          };
        }
        if (i === otherIdx) {
          const isDefaultName = s.name === DEFAULT_NAMES[nextSuspectId];
          return {
            ...s,
            suspectId: currentSuspectId,
            name: isDefaultName ? DEFAULT_NAMES[currentSuspectId] : s.name,
          };
        }
        return s;
      });
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (humanCount === 0) return;
    onStartGame(
      activeSlots.map((s) => ({
        ...s,
        name: s.name.trim() || DEFAULT_NAMES[s.suspectId],
      })),
      { educationLevel, auditChallengesEnabled }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      tabIndex={-1}
      ref={focusDialog}
      aria-modal="true"
      aria-labelledby="setup-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl rounded-xl border border-sky-400/35 bg-[#0d1524] p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-start justify-between border-b border-slate-700/70 pb-3">
          <div>
            <h2 id="setup-title" className="font-display text-3xl font-bold tracking-wide text-slate-100">
              Configurar partida
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Elige de 3 a 6 investigadores, dificultad educativa y desafíos de auditoría.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            aria-label="Cerrar configuración"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Player count & Education level */}
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#09111d] px-3 py-2">
            <span className="text-xs font-medium text-slate-300">Jugadores</span>
            <div className="flex items-center gap-1">
              {[3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPlayerCount(n)}
                  className={`min-w-[32px] rounded px-2 py-1 font-mono text-xs font-semibold tabular-nums transition-colors ${
                    playerCount === n
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#09111d] px-3 py-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <GraduationCap className="h-3.5 w-3.5 text-amber-300" />
              <span>Nivel</span>
            </span>
            <div className="flex items-center gap-1">
              {LEVEL_OPTIONS.map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setEducationLevel(lvl.id)}
                  className={`rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    educationLevel === lvl.id
                      ? 'bg-amber-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Optional Audit quiz toggle */}
        <label className="mb-4 flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#09111d] px-3 py-2.5 text-xs text-slate-300 hover:border-slate-700">
          <span>
            <strong className="text-slate-100">Pistas de Auditoría opcionales</strong> · Pregunta rápida al entrar en una estancia nueva (+1 movimiento si aciertas)
          </span>
          <input
            type="checkbox"
            checked={auditChallengesEnabled}
            onChange={(e) => setAuditChallengesEnabled(e.target.checked)}
            className="h-4 w-4 rounded border-slate-600 accent-sky-500"
          />
        </label>

        {/* Player rows */}
        <div className="cyber-scroll mb-4 max-h-[290px] space-y-2 overflow-y-auto pr-1">
          {activeSlots.map((slot, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-800 bg-[#09111d] p-2.5 sm:flex-nowrap"
            >
              <div className="flex items-center gap-2 shrink-0">
                <span className="w-5 text-center font-mono text-xs text-slate-500 tabular-nums">
                  {idx + 1}
                </span>
                <SuspectIcon id={slot.suspectId} className="h-9 w-9" />
              </div>

              <input
                type="text"
                value={slot.name}
                onChange={(e) => updateSlot(idx, { name: e.target.value })}
                maxLength={22}
                aria-label={`Nombre del jugador ${idx + 1}`}
                className="min-w-[130px] flex-1 rounded-md border border-slate-700 bg-[#0d1626] px-2.5 py-1.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
              />

              <select
                value={slot.suspectId}
                onChange={(e) => handleSuspectChange(idx, e.target.value as SuspectId)}
                aria-label={`Personaje del jugador ${idx + 1}`}
                className="rounded-md border border-slate-700 bg-[#0d1626] px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:border-sky-400 focus:outline-none"
              >
                {SUSPECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.shortName} · {s.role}
                  </option>
                ))}
              </select>

              <div className="flex items-center rounded-md border border-slate-700/80 bg-[#0a1320] p-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => updateSlot(idx, { isHuman: true })}
                  className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    slot.isHuman ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <User className="h-3.5 w-3.5" />
                  <span>Humano</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateSlot(idx, { isHuman: false })}
                  className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    !slot.isHuman ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>CPU</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {savedTurn !== null && (
          <p className="mb-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            Al comenzar se borrará la partida guardada (turno {savedTurn}).
          </p>
        )}

        {humanCount === 0 && (
          <p className="mb-3 text-xs text-rose-400">
            Debe haber al menos un jugador Humano para iniciar la investigación.
          </p>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-slate-700/70 pt-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={humanCount === 0}
            data-start="true"
            className="flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <Play className="h-4 w-4" />
            <span>Comenzar partida</span>
          </button>
        </div>
      </form>
    </div>
  );
}
