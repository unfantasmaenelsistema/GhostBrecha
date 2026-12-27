import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, HelpCircle, Info, Lightbulb, MessageSquare, X } from 'lucide-react';
import { ROOMS, SUSPECTS, VECTORS } from '../game/data';
import { computeSocInsights } from '../game/education';
import { cycleNotebookMark } from '../game/engine';
import { CardId, GameCard, GameState, NotebookMark, Player } from '../game/types';
import { CardIcon } from './CardVisuals';

interface DetectiveNotebookProps {
  gameState: GameState;
  player: Player;
  onChangeMark: (cardId: CardId, nextMark: NotebookMark) => void;
  onChangeNote: (cardId: CardId, note: string) => void;
  onOpenDossier: (cardId: CardId) => void;
  onSocHintOpened: () => void;
}

function MarkBadge({ mark }: { mark: NotebookMark }) {
  if (mark === 'ruled_out') {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-rose-500/40 bg-rose-500/15 text-rose-400" title="Descartado">
        <X className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (mark === 'maybe') {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-amber-500/45 bg-amber-500/15 text-amber-300" title="Sospechoso">
        <HelpCircle className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (mark === 'confirmed') {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-emerald-500/45 bg-emerald-500/15 text-emerald-300" title="Confirmado">
        <Check className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-700 bg-slate-900/60 text-slate-600" title="Sin marcar">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-700" />
    </span>
  );
}

function NotebookSection({
  title,
  items,
  player,
  editingId,
  setEditingId,
  onChangeMark,
  onChangeNote,
  onOpenDossier,
}: {
  title: string;
  items: GameCard[];
  player: Player;
  editingId: CardId | null;
  setEditingId: (id: CardId | null) => void;
  onChangeMark: (cardId: CardId, nextMark: NotebookMark) => void;
  onChangeNote: (cardId: CardId, note: string) => void;
  onOpenDossier: (cardId: CardId) => void;
}) {
  return (
    <div className="mb-3">
      <div className="mb-1.5 flex items-center justify-between border-b border-slate-700/70 pb-1">
        <h3 className="font-display text-sm font-bold tracking-wider text-sky-300">{title}</h3>
        <span className="font-mono text-[10px] text-slate-400 tabular-nums">
          {items.filter((i) => player.notebook[i.id].mark === 'ruled_out').length}/{items.length} desc.
        </span>
      </div>
      <div className="space-y-1">
        {items.map((item) => {
          const entry = player.notebook[item.id] ?? { mark: 'none', note: '' };
          const isOwned = player.hand.includes(item.id);
          const isEditing = editingId === item.id;

          return (
            <div key={item.id} className="rounded border border-slate-800/80 bg-[#0d1624]/80 transition-colors hover:border-slate-700">
              <div className="flex items-center gap-1.5 px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => onChangeMark(item.id, cycleNotebookMark(entry.mark))}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400"
                  aria-label={`Marcar ${item.name} (actual: ${
                    entry.mark === 'ruled_out'
                      ? 'descartado'
                      : entry.mark === 'maybe'
                        ? 'sospechoso'
                        : entry.mark === 'confirmed'
                          ? 'confirmado'
                          : 'sin marcar'
                  })`}
                >
                  <MarkBadge mark={entry.mark} />
                  <CardIcon cardId={item.id} className="h-5 w-5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div
                      className={`truncate text-xs font-medium ${
                        entry.mark === 'ruled_out'
                          ? 'text-slate-500 line-through'
                          : entry.mark === 'confirmed'
                            ? 'text-emerald-300'
                            : entry.mark === 'maybe'
                              ? 'text-amber-200'
                              : 'text-slate-200'
                      }`}
                    >
                      {item.shortName}
                    </div>
                    {(entry.note || isOwned) && (
                      <div className="truncate text-[10px] font-mono text-slate-400">
                        {entry.note || 'En mi mano'}
                      </div>
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDossier(item.id)}
                  className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-sky-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400"
                  aria-label={`Ver ficha didáctica de ${item.name}`}
                  title="Ficha didáctica"
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(isEditing ? null : item.id)}
                  className={`shrink-0 rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-sky-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400 ${
                    entry.note ? 'text-sky-400' : ''
                  }`}
                  aria-label={`Añadir nota para ${item.name}`}
                  title="Nota"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                </button>
              </div>
              {isEditing && (
                <div className="border-t border-slate-800 px-2 py-1.5">
                  <input
                    type="text"
                    value={entry.note}
                    onChange={(e) => onChangeNote(item.id, e.target.value)}
                    placeholder="Añadir nota forense..."
                    maxLength={48}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === 'Escape') {
                        setEditingId(null);
                      }
                    }}
                    className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DetectiveNotebook({
  gameState,
  player,
  onChangeMark,
  onChangeNote,
  onOpenDossier,
  onSocHintOpened,
}: DetectiveNotebookProps) {
  const [editingId, setEditingId] = useState<CardId | null>(null);
  const [socOpen, setSocOpen] = useState<boolean>(
    (gameState.educationLevel ?? 'basico') === 'basico'
  );

  const insights = computeSocInsights(gameState, player.index);

  const handleToggleSoc = () => {
    const next = !socOpen;
    setSocOpen(next);
    if (next) onSocHintOpened();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Pista del SOC collapsible logical deduction banner */}
      <div className="mb-2.5 rounded-lg border border-sky-500/35 bg-sky-950/20">
        <button
          type="button"
          onClick={handleToggleSoc}
          className="flex w-full items-center justify-between px-2.5 py-2 text-left text-xs font-semibold text-sky-200 hover:bg-sky-950/35"
          aria-expanded={socOpen}
        >
          <span className="flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
            <span>Pista del SOC ({insights.length})</span>
          </span>
          {socOpen ? (
            <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          )}
        </button>
        {socOpen && (
          <div className="space-y-1.5 border-t border-sky-500/20 px-2.5 py-2">
            {insights.slice(0, 2).map((ins) => (
              <div key={ins.id} className="text-[11px] leading-snug">
                <div
                  className={
                    ins.severity === 'critical'
                      ? 'font-semibold text-amber-200'
                      : ins.severity === 'deduction'
                        ? 'font-semibold text-emerald-200'
                        : 'font-semibold text-slate-200'
                  }
                >
                  {ins.title}
                </div>
                <p className="mt-0.5 text-slate-300">{ins.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400">
        <span>Clic para ciclar estado · Info: ficha</span>
        <span className="font-mono text-slate-500">✕ / ? / ✓</span>
      </div>

      <div className="cyber-scroll flex-1 overflow-y-auto pr-1">
        <NotebookSection
          title="Sospechosos (6)"
          items={SUSPECTS}
          player={player}
          editingId={editingId}
          setEditingId={setEditingId}
          onChangeMark={onChangeMark}
          onChangeNote={onChangeNote}
          onOpenDossier={onOpenDossier}
        />
        <NotebookSection
          title="Vectores de Ataque (6)"
          items={VECTORS}
          player={player}
          editingId={editingId}
          setEditingId={setEditingId}
          onChangeMark={onChangeMark}
          onChangeNote={onChangeNote}
          onOpenDossier={onOpenDossier}
        />
        <NotebookSection
          title="Estancias (9)"
          items={ROOMS}
          player={player}
          editingId={editingId}
          setEditingId={setEditingId}
          onChangeMark={onChangeMark}
          onChangeNote={onChangeNote}
          onOpenDossier={onOpenDossier}
        />
      </div>
    </div>
  );
}
