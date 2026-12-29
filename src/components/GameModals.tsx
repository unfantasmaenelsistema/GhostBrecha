import { useState } from 'react';
import { Eye, FileText, Scale, Search, ShieldAlert, ShieldCheck, Trophy, X } from 'lucide-react';
import { ROOMS, ROOM_MAP, SUSPECTS, SUSPECT_MAP, VECTORS, VECTOR_MAP } from '../game/data';
import { buildPostIncidentReport } from '../game/education';
import {
  CardId,
  GameState,
  Hypothesis,
  Player,
  RoomId,
  SuspectId,
  VectorId,
} from '../game/types';
import { ClueCard, SuspectIcon } from './CardVisuals';
import { focusDialog } from './focusDialog';

/* ----------------------------- My Cards Modal ----------------------------- */
export function MyCardsModal({
  player,
  onClose,
  onInspectCard,
}: {
  player: Player;
  onClose: () => void;
  onInspectCard: (cardId: CardId) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      tabIndex={-1}
      ref={focusDialog}
      aria-modal="true"
      aria-labelledby="hand-modal-title"
    >
      <div className="w-full max-w-4xl rounded-xl border border-sky-400/35 bg-[#0d1524] p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-700/70 pb-3">
          <div className="flex items-center gap-3">
            <SuspectIcon id={player.suspectId} className="h-9 w-9" />
            <div>
              <h2 id="hand-modal-title" className="font-display text-2xl font-bold text-slate-100">
                Cartas de {player.name}
              </h2>
              <p className="text-xs text-slate-400">
                {player.hand.length} pistas en tu mano · Pulsa cualquier carta para leer su ficha educativa y mitigaciones.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            aria-label="Cerrar mis cartas"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-3 py-2">
          {player.hand.map((cardId) => (
            <ClueCard
              key={cardId}
              cardId={cardId}
              size="md"
              selectable
              onClick={() => onInspectCard(cardId)}
            />
          ))}
        </div>

        <div className="mt-5 flex justify-end border-t border-slate-700/70 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-500"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------- Suggestion / Accusation Modal --------------------- */
export function HypothesisModal({
  mode,
  fixedRoomId,
  defaultSuspectId,
  defaultVectorId,
  defaultRoomId,
  onCancel,
  onSubmit,
}: {
  mode: 'suggestion' | 'accusation';
  fixedRoomId?: RoomId;
  defaultSuspectId?: SuspectId;
  defaultVectorId?: VectorId;
  defaultRoomId?: RoomId;
  onCancel: () => void;
  onSubmit: (hypothesis: Hypothesis) => void;
}) {
  const [suspectId, setSuspectId] = useState<SuspectId>(defaultSuspectId ?? SUSPECTS[0].id);
  const [vectorId, setVectorId] = useState<VectorId>(defaultVectorId ?? VECTORS[0].id);
  const [roomId, setRoomId] = useState<RoomId>(fixedRoomId ?? defaultRoomId ?? 'cpd');

  const isAccusation = mode === 'accusation';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      tabIndex={-1}
      ref={focusDialog}
      aria-modal="true"
      aria-labelledby="hyp-modal-title"
    >
      <div
        className={`w-full max-w-2xl rounded-xl border bg-[#0d1524] p-6 shadow-2xl ${
          isAccusation ? 'border-rose-500/50' : 'border-amber-500/45'
        }`}
      >
        <div className="mb-4 flex items-start justify-between border-b border-slate-700/70 pb-3">
          <div className="flex items-center gap-3">
            {isAccusation ? (
              <Scale className="h-7 w-7 text-rose-400" />
            ) : (
              <Search className="h-7 w-7 text-amber-400" />
            )}
            <div>
              <h2 id="hyp-modal-title" className="font-display text-2xl font-bold text-slate-100">
                {isAccusation ? 'Acusación Final' : 'Formular Sospecha'}
              </h2>
              <p className="text-xs text-slate-400">
                {isAccusation
                  ? 'Solo hay una oportunidad: si fallas, dejas de mover y ya no puedes ganar, aunque sigues refutando.'
                  : `Hipótesis en ${fixedRoomId ? ROOM_MAP[fixedRoomId].name : ''}. Si alguien juega con el sospechoso nombrado, su ficha vendrá aquí.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            aria-label="Cancelar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Suspect selector */}
          <div>
            <div className="mb-1.5 text-xs font-semibold tracking-wide text-rose-300">
              1. Sospechoso
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SUSPECTS.map((s) => (
                <ClueCard
                  key={s.id}
                  cardId={s.id}
                  size="sm"
                  selectable
                  selected={suspectId === s.id}
                  onClick={() => setSuspectId(s.id)}
                />
              ))}
            </div>
          </div>

          {/* Vector selector */}
          <div>
            <div className="mb-1.5 text-xs font-semibold tracking-wide text-amber-300">
              2. Vector de Ataque
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {VECTORS.map((v) => (
                <ClueCard
                  key={v.id}
                  cardId={v.id}
                  size="sm"
                  selectable
                  selected={vectorId === v.id}
                  onClick={() => setVectorId(v.id)}
                />
              ))}
            </div>
          </div>

          {/* Room selector */}
          <div>
            <div className="mb-1.5 text-xs font-semibold tracking-wide text-sky-300">
              3. Estancia {isAccusation ? '(elige cualquiera)' : '(tu ubicación actual)'}
            </div>
            {isAccusation ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ROOMS.map((r) => (
                  <ClueCard
                    key={r.id}
                    cardId={r.id}
                    size="sm"
                    selectable
                    selected={roomId === r.id}
                    onClick={() => setRoomId(r.id)}
                  />
                ))}
              </div>
            ) : (
              fixedRoomId && <ClueCard cardId={fixedRoomId} size="sm" />
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-3 border-t border-slate-700/70 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onSubmit({ suspectId, vectorId, roomId: fixedRoomId ?? roomId })}
            className={`rounded-lg px-5 py-2 text-sm font-semibold text-white transition-colors ${
              isAccusation ? 'bg-rose-600 hover:bg-rose-500' : 'bg-amber-600 hover:bg-amber-500'
            }`}
          >
            {isAccusation ? 'Abrir Archivo Cifrado' : 'Presentar Sospecha'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------- Cambio de manos ----------------------------- */
export function HandoffModal({ state, viewer, onReady }: { state: GameState; viewer: Player; onReady: () => void }) {
  const ref = state.refutation;
  const origin = ref ? state.players[ref.originPlayerIndex] : null;
  const reason =
    state.phase === 'refuting'
      ? `Tienes que elegir en secreto qué carta enseñar a ${origin?.name}.`
      : state.phase === 'showing_refutation'
        ? 'Ya está la respuesta a tu sospecha.'
        : 'Es tu turno. La pantalla mostrará tus cartas y tu libreta.';
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#060a12] p-4" role="dialog" tabIndex={-1} ref={focusDialog} aria-modal="true" aria-labelledby="handoff-title">
      <div className="w-full max-w-md rounded-xl border border-amber-500/45 bg-[#0d1524] p-7 text-center shadow-2xl">
        <SuspectIcon id={viewer.suspectId} className="mx-auto mb-3 h-14 w-14" />
        <h2 id="handoff-title" className="font-display text-3xl font-bold text-slate-100">
          Pasa el dispositivo a {viewer.name}
        </h2>
        <p className="mt-2 text-sm text-slate-400">{reason}</p>
        <button
          type="button"
          onClick={onReady}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-amber-500"
        >
          <Eye className="h-4 w-4" />
          <span>Soy {viewer.name}</span>
        </button>
      </div>
    </div>
  );
}

/* --------------------------- Acusación fallida ---------------------------- */
export function FailedAccusationModal({ player, hypothesis, onClose }: { player: Player; hypothesis: Hypothesis; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-4" role="dialog" tabIndex={-1} ref={focusDialog} aria-modal="true" aria-labelledby="failed-title">
      <div className="w-full max-w-md rounded-xl border border-rose-500/50 bg-[#0d1524] p-6 text-center shadow-2xl">
        <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-rose-400" />
        <h2 id="failed-title" className="font-display text-2xl font-bold text-slate-100">Acusación incorrecta</h2>
        <p className="mt-2 text-sm text-slate-300">
          El Archivo Cifrado no contiene {SUSPECT_MAP[hypothesis.suspectId].name} · {VECTOR_MAP[hypothesis.vectorId].name} ·{' '}
          {ROOM_MAP[hypothesis.roomId].shortName}.
        </p>
        <p className="mt-2 text-sm text-slate-400">{player.name} ya no mueve ni puede ganar, pero sigue refutando.</p>
        <button type="button" onClick={onClose} className="mt-5 rounded-lg bg-rose-600 px-6 py-2 text-sm font-semibold text-white hover:bg-rose-500">
          Continuar
        </button>
      </div>
    </div>
  );
}

/* ------------------------------- Refutación ------------------------------- */
export function RefutationModal({
  state,
  onChooseCard,
  onDismissReveal,
}: {
  state: GameState;
  onChooseCard: (cardId: CardId) => void;
  onDismissReveal: () => void;
}) {
  const ref = state.refutation;
  if (!ref) return null;

  const origin = state.players[ref.originPlayerIndex];
  const checker = state.players[ref.currentCheckerIndex];
  // Step 1: A human checker must pick a matching card to show secretly
  if (state.phase === 'refuting' && checker.isHuman) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        role="dialog"
        tabIndex={-1}
        ref={focusDialog}
        aria-modal="true"
      >
        <div className="w-full max-w-xl rounded-xl border border-amber-500/45 bg-[#0d1524] p-6 shadow-2xl">
          <div className="mb-4 flex items-center gap-3 border-b border-slate-700/70 pb-3">
            <SuspectIcon id={checker.suspectId} className="h-9 w-9" />
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-100">
                {checker.name}, elige una carta para refutar
              </h2>
              <p className="text-xs text-slate-400">
                Solo {origin.name} verá la carta que elijas.
              </p>
            </div>
          </div>

          <div className="mb-4 rounded-lg border border-slate-800 bg-[#09111d] p-3 text-xs text-slate-300">
            Sospecha de <strong className="text-slate-100">{origin.name}</strong>:{' '}
            {SUSPECT_MAP[ref.hypothesis.suspectId].name} · {VECTOR_MAP[ref.hypothesis.vectorId].name} ·{' '}
            {ROOM_MAP[ref.hypothesis.roomId].shortName}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {ref.matchingCardsForCurrent.map((cardId) => (
              <ClueCard
                key={cardId}
                cardId={cardId}
                size="md"
                selectable
                onClick={() => onChooseCard(cardId)}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Showing refutation result
  if (state.phase === 'showing_refutation') {
    const refuter = ref.refutedByPlayerIndex !== null ? state.players[ref.refutedByPlayerIndex] : null;

    if (ref.noOneRefuted) {
      return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          tabIndex={-1}
          ref={focusDialog}
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-emerald-500/45 bg-[#0d1524] p-6 text-center shadow-2xl">
            <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-emerald-400" />
            <h2 className="font-display text-2xl font-bold text-slate-100">
              Nadie pudo refutar
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Ningún otro investigador tiene ninguna de las 3 cartas nombradas por{' '}
              <strong>{origin.name}</strong>.
            </p>
            <p className="mt-2 font-mono text-xs text-slate-400">
              {SUSPECT_MAP[ref.hypothesis.suspectId].shortName} ·{' '}
              {VECTOR_MAP[ref.hypothesis.vectorId].shortName} ·{' '}
              {ROOM_MAP[ref.hypothesis.roomId].shortName}
            </p>
            <button
              type="button"
              onClick={onDismissReveal}
              className="mt-5 rounded-lg bg-emerald-600 px-6 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Continuar
            </button>
          </div>
        </div>
      );
    }

    // If AI was the active player receiving a card, never reveal the card to human onlookers!
    if (!origin.isHuman && refuter && ref.revealedCardId) {
      return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          tabIndex={-1}
          ref={focusDialog}
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl border border-sky-500/40 bg-[#0d1524] p-6 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-slate-100">
              Sospecha refutada
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              <strong>{refuter.name}</strong> ha mostrado una carta en secreto a{' '}
              <strong>{origin.name}</strong>.
            </p>
            <button
              type="button"
              onClick={onDismissReveal}
              className="mt-5 rounded-lg bg-sky-600 px-6 py-2 text-sm font-semibold text-white hover:bg-sky-500"
            >
              Continuar
            </button>
          </div>
        </div>
      );
    }

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        role="dialog"
        tabIndex={-1}
        ref={focusDialog}
        aria-modal="true"
      >
        <div className="w-full max-w-md rounded-xl border border-sky-500/45 bg-[#0d1524] p-6 text-center shadow-2xl">
          <div className="mb-1 text-xs font-medium text-sky-300">Pista confidencial</div>
          <h2 className="font-display text-2xl font-bold text-slate-100">
            {refuter?.name} te muestra esta carta
          </h2>
          <div className="my-5 flex justify-center">
            {ref.revealedCardId && <ClueCard cardId={ref.revealedCardId} size="lg" revealAnim />}
          </div>
          <p className="mb-4 text-xs text-slate-400">
            Ya está anotada como descartada en tu libreta.
          </p>
          <button
            type="button"
            onClick={onDismissReveal}
            className="rounded-lg bg-sky-600 px-6 py-2 text-sm font-semibold text-white hover:bg-sky-500"
          >
            Entendido
          </button>
        </div>
      </div>
    );
  }

  return null;
}

/* ------------------------ Victory / Game Over Modal ----------------------- */
export function GameOverModal({
  state,
  onNewGame,
  onBackToTitle,
}: {
  state: GameState;
  onNewGame: () => void;
  onBackToTitle: () => void;
}) {
  const [tab, setTab] = useState<'summary' | 'report'>('summary');
  const winner = state.winnerPlayerIndex !== null ? state.players[state.winnerPlayerIndex] : null;
  const report = buildPostIncidentReport(state.solution);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      tabIndex={-1}
      ref={focusDialog}
      aria-modal="true"
      aria-labelledby="gameover-title"
    >
      <div
        className={`w-full max-w-2xl rounded-xl border bg-[#0d1524] p-6 shadow-2xl ${
          winner ? 'border-emerald-500/50' : 'border-rose-500/50'
        }`}
      >
        <div className="text-center">
          {winner ? (
            <Trophy className="mx-auto mb-1.5 h-10 w-10 text-amber-400" />
          ) : (
            <ShieldAlert className="mx-auto mb-1.5 h-10 w-10 text-rose-400" />
          )}
          <h2 id="gameover-title" className="font-display text-3xl font-bold text-slate-100">
            {winner ? `¡${winner.name} resolvió la brecha!` : 'Brecha sin resolver'}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Archivo Cifrado abierto tras <span className="font-mono text-slate-200 tabular-nums">{state.turnNumber}</span> turnos.
          </p>
        </div>

        {/* Toggle between Solution Cards and Post-Incident Kill Chain Report */}
        <div className="mx-auto mt-4 grid max-w-sm grid-cols-2 gap-1 rounded-lg border border-slate-800 bg-[#09111d] p-1">
          <button
            type="button"
            onClick={() => setTab('summary')}
            className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'summary' ? 'bg-sky-600/30 text-sky-200' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Archivo Cifrado
          </button>
          <button
            type="button"
            onClick={() => setTab('report')}
            className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === 'report' ? 'bg-emerald-600/30 text-emerald-200' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Informe Post-Incidente</span>
          </button>
        </div>

        {tab === 'summary' ? (
          <div className="my-5 flex flex-wrap justify-center gap-3">
            <ClueCard cardId={state.solution.suspectId} size="md" revealAnim />
            <ClueCard cardId={state.solution.vectorId} size="md" revealAnim />
            <ClueCard cardId={state.solution.roomId} size="md" revealAnim />
          </div>
        ) : (
          <div className="cyber-scroll my-4 max-h-[300px] space-y-2.5 overflow-y-auto pr-1 text-left">
            <p className="rounded-lg border border-slate-700/80 bg-[#09111d] px-3 py-2 text-xs font-medium text-slate-200">
              {report.headline}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {report.stages.map((st) => (
                <div key={st.phase} className="rounded-lg border border-slate-800 bg-[#09111d] p-2.5 text-xs">
                  <div className="mb-0.5 font-semibold text-sky-300">{st.phase}</div>
                  <p className="leading-snug text-slate-300">{st.detail}</p>
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/20 p-3 text-xs">
              <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                <span>3 medidas defensivas (Blue Team) para evitarlo</span>
              </div>
              <ul className="list-disc space-y-1 pl-4 text-emerald-100/90">
                {report.defenses.map((def, idx) => (
                  <li key={idx}>{def}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-slate-700/70 pt-4">
          <button
            type="button"
            onClick={onBackToTitle}
            className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
          >
            Inicio
          </button>
          <button
            type="button"
            onClick={onNewGame}
            data-start="true"
            className="rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
          >
            Nueva partida
          </button>
        </div>
      </div>
    </div>
  );
}
