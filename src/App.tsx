import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CreditCard,
  Dices,
  EyeOff,
  GraduationCap,
  History,
  Play,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BlueprintBoard } from './components/BlueprintBoard';
import { DiceFace, SuspectIcon } from './components/CardVisuals';
import { DetectiveNotebook } from './components/DetectiveNotebook';
import { AuditChallengeModal, DossierModal } from './components/EducationModals';
import {
  FailedAccusationModal,
  GameOverModal,
  HandoffModal,
  HypothesisModal,
  MyCardsModal,
  RefutationModal,
} from './components/GameModals';
import { GuidePanel } from './components/GuidePanel';
import { SetupModal } from './components/SetupModal';
import { audioEngine } from './game/audio';
import { ROOMS, ROOM_MAP, SUSPECTS, SUSPECT_MAP } from './game/data';
import { ACHIEVEMENTS, loadUnlockedAchievements, unlockAchievement } from './game/education';
import {
  aiStep,
  answerAudit,
  applyAccusation,
  applyDiceRoll,
  applyRefutationChoice,
  applySecretPassage,
  beginMove,
  clearSavedGame,
  closeAudit,
  createInitialGame,
  dismissRefutationReveal,
  endTurn,
  finishMove,
  getAIUnknowns,
  getPrivateViewer,
  isAITurn,
  loadGameFromStorage,
  rollTwoDice,
  saveGameToStorage,
  startSuggestion,
  stepTowards,
  updatePlayerNotebook,
} from './game/engine';
import {
  AchievementId,
  AppScreen,
  CardId,
  EducationLevel,
  GameState,
  GridPos,
  Hypothesis,
  PlayerConfig,
  RoomId,
} from './game/types';

type SideTab = 'notebook' | 'log' | 'players' | 'guide';

const HOUSE_URL = 'https://www.unfantasmaenelsistema.com/';
const REPO_URL = 'https://github.com/unfantasmaenelsistema/GhostBrecha';
const STEP_MS = 130;

/** Lo que tarda la CPU en decidir. Los resultados públicos se dejan más tiempo en pantalla. */
function aiDelay(state: GameState): number {
  if (state.phase !== 'showing_refutation') return 700;
  return state.refutation?.noOneRefuted ? 4000 : 2000;
}

/** Con una sola persona la pantalla siempre es suya; con varias hay que confirmar quién mira. */
function soleHuman(state: GameState): number | null {
  const humans = state.players.filter((p) => p.isHuman);
  return humans.length === 1 ? humans[0].index : null;
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('title');
  const [gameState, setGameState] = useState<GameState | null>(loadGameFromStorage);
  const stateRef = useRef(gameState);
  /** Persona que tiene el dispositivo: solo se enseñan sus cartas y su libreta */
  const [seat, setSeat] = useState<number | null>(null);
  const [sideTab, setSideTab] = useState<SideTab>('notebook');
  const [showHandModal, setShowHandModal] = useState(false);
  const [hypothesisModal, setHypothesisModal] = useState<'suggestion' | 'accusation' | null>(null);
  const [activeDossierCardId, setActiveDossierCardId] = useState<CardId | null>(null);
  const [failedAccusation, setFailedAccusation] = useState<{ playerIndex: number; hypothesis: Hypothesis } | null>(null);
  const [unlockedAchievements, setUnlockedAchievements] = useState<AchievementId[]>(loadUnlockedAchievements);
  const achievementsRef = useRef(unlockedAchievements);
  const [achievementToast, setAchievementToast] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [animatedPos, setAnimatedPos] = useState<{ playerIndex: number; pos: GridPos } | null>(null);
  const [muted, setMuted] = useState(() => audioEngine.isMuted());
  const logEndRef = useRef<HTMLDivElement | null>(null);

  const grantAchievement = useCallback((id: AchievementId) => {
    const result = unlockAchievement(achievementsRef.current, id);
    if (!result.newlyUnlocked) return;
    achievementsRef.current = result.list;
    setUnlockedAchievements(result.list);
    setAchievementToast(`Logro desbloqueado: ${ACHIEVEMENTS.find((a) => a.id === id)!.title}`);
  }, []);

  useEffect(() => {
    if (!achievementToast) return;
    const t = window.setTimeout(() => setAchievementToast(null), 3600);
    return () => window.clearTimeout(t);
  }, [achievementToast]);

  /** Sonidos y logros que corresponden a lo que acaba de pasar */
  const playEffects = useCallback(
    (prev: GameState, next: GameState) => {
      const actor = prev.players[prev.activePlayerIndex];
      for (const entry of next.log.slice(prev.log.length)) {
        if (entry.type === 'roll' && !actor.isHuman) audioEngine.playDiceRoll();
        else if (entry.type === 'refute') audioEngine.playClueReveal();
        else if (entry.type === 'no_refute') audioEngine.playNoRefute();
        else if (entry.type === 'accusation') audioEngine.playAccusationSuspense();
        else if (entry.type === 'elimination') audioEngine.playElimination();
        else if (entry.type === 'passage') {
          audioEngine.playSecretPassage();
          if (actor.isHuman) grantAchievement('passage_master');
        } else if (entry.type === 'victory') {
          audioEngine.playVictory();
          if (actor.isHuman) grantAchievement('case_closed');
        }
      }
      if (next.audit && next.audit.selected !== null && prev.audit?.selected === null) {
        const { playerIndex } = next.audit;
        const correct = next.players[playerIndex].auditCorrectCount;
        if (correct > prev.players[playerIndex].auditCorrectCount) {
          audioEngine.playClueReveal();
          grantAchievement('first_audit');
          if (correct >= 3) grantAchievement('blue_team_shield');
        } else audioEngine.playClick();
      }
      if (next.finalAccusation && next.finalAccusation !== prev.finalAccusation && !next.finalAccusation.correct) {
        setFailedAccusation(next.finalAccusation);
      }
    },
    [grantAchievement]
  );

  /** Único punto por el que cambia la partida: así cada efecto ocurre una sola vez */
  const update = useCallback(
    (change: (state: GameState) => GameState) => {
      const prev = stateRef.current;
      if (!prev) return;
      const next = change(prev);
      if (next === prev) return;
      stateRef.current = next;
      setGameState(next);
      playEffects(prev, next);
    },
    [playEffects]
  );

  const closeWindows = () => {
    setAnimatedPos(null);
    setIsRolling(false);
    setShowHandModal(false);
    setHypothesisModal(null);
    setActiveDossierCardId(null);
    setFailedAccusation(null);
  };

  const playing = screen === 'playing' && gameState !== null;
  const phase = gameState?.phase;

  useEffect(() => {
    if (!playing) return;
    if (gameState.phase === 'gameover') clearSavedGame();
    else saveGameToStorage(gameState);
  }, [playing, gameState]);

  useEffect(() => {
    if (sideTab === 'log') logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [gameState?.log.length, sideTab]);

  const viewer = playing ? getPrivateViewer(gameState) : null;
  const needsHandoff = viewer !== null && viewer !== seat && !failedAccusation;
  const reading = showHandModal || activeDossierCardId !== null || failedAccusation !== null;

  const handleStartNewGame = (
    configs: PlayerConfig[],
    options: { educationLevel: EducationLevel; auditChallengesEnabled: boolean }
  ) => {
    audioEngine.playClick();
    const fresh = createInitialGame(configs, Math.random, options);
    closeWindows();
    stateRef.current = fresh;
    setGameState(fresh);
    setSeat(soleHuman(fresh));
    setSideTab('notebook');
    setScreen('playing');
  };

  const handleContinueSaved = () => {
    if (!gameState) return;
    audioEngine.playClick();
    closeWindows();
    setSeat(soleHuman(gameState));
    setScreen('playing');
  };

  const handleLeaveFinished = (next: AppScreen) => {
    closeWindows();
    stateRef.current = null;
    setGameState(null);
    setScreen(next);
  };

  const handleOpenDossier = (cardId: CardId) => {
    audioEngine.playClick();
    setActiveDossierCardId(cardId);
    grantAchievement('first_dossier');
  };

  // Tirada de una persona: los dados giran un momento antes de saber el resultado
  useEffect(() => {
    if (!isRolling || !playing) return;
    const t = window.setTimeout(() => {
      setIsRolling(false);
      update((s) => (s.phase === 'awaiting_roll' ? applyDiceRoll(s, rollTwoDice()) : s));
    }, 460);
    return () => window.clearTimeout(t);
  }, [isRolling, playing, update]);

  const handleRollDice = () => {
    if (isRolling) return;
    audioEngine.playDiceRoll();
    setIsRolling(true);
  };

  // La ficha camina casilla a casilla. Si se recarga a mitad, vuelve a empezar el recorrido.
  const pendingMove = gameState?.pendingMove ?? null;
  useEffect(() => {
    if (!playing || phase !== 'animating_move' || !pendingMove) return;
    const playerIndex = stateRef.current!.activePlayerIndex;
    const { path } = pendingMove;
    let step = 0;
    let timer = 0;
    const walk = () => {
      if (step >= path.length) {
        setAnimatedPos(null);
        update(finishMove);
        return;
      }
      setAnimatedPos({ playerIndex, pos: path[step] });
      if (step === path.length - 1 && pendingMove.roomId !== null) audioEngine.playDoorOpen();
      else audioEngine.playFootstep(step);
      step++;
      timer = window.setTimeout(walk, STEP_MS);
    };
    walk();
    return () => window.clearTimeout(timer);
  }, [playing, phase, pendingMove, update]);

  // La CPU decide paso a paso y espera mientras alguien lee una ficha o sus cartas
  const aiReady = playing && !reading && isAITurn(gameState);
  const aiKey = gameState ? `${gameState.turnNumber}/${phase}/${gameState.log.length}` : '';
  useEffect(() => {
    if (!aiReady) return;
    const t = window.setTimeout(() => update((s) => aiStep(s)), aiDelay(stateRef.current!));
    return () => window.clearTimeout(t);
  }, [aiReady, aiKey, update]);

  // Escape cierra la ventana de encima
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || (e.target as HTMLElement).tagName === 'INPUT') return;
      if (activeDossierCardId) setActiveDossierCardId(null);
      else if (showHandModal) setShowHandModal(false);
      else if (hypothesisModal) setHypothesisModal(null);
      else if (screen === 'setup') setScreen('title');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeDossierCardId, showHandModal, hypothesisModal, screen]);

  const activePlayer = gameState ? gameState.players[gameState.activePlayerIndex] : null;
  const activeIsHuman = Boolean(activePlayer?.isHuman);
  const notebookPlayer = gameState && seat !== null ? gameState.players[seat] : null;
  const currentRoom = activePlayer?.roomId ? ROOM_MAP[activePlayer.roomId] : null;
  const canUsePassage =
    activeIsHuman && !isRolling && phase === 'awaiting_roll' && Boolean(currentRoom?.secretPassageTo);
  const canSuggestHere =
    activeIsHuman &&
    !isRolling &&
    currentRoom !== null &&
    !gameState?.hasSuggestedThisTurn &&
    (phase === 'awaiting_suggestion' || (phase === 'awaiting_roll' && Boolean(activePlayer?.wasPulledIntoRoom)));
  const canAccuse =
    activeIsHuman &&
    !isRolling &&
    (phase === 'awaiting_roll' || phase === 'awaiting_suggestion' || phase === 'awaiting_end_turn');
  const humanMoving = activeIsHuman && phase === 'moving';
  const unknowns = activePlayer && hypothesisModal ? getAIUnknowns(activePlayer) : null;

  const moveTowards = (roomId: RoomId) =>
    update((s) => {
      const target = stepTowards(s.reachableTargets, roomId);
      return target ? beginMove(s, target) : s;
    });

  const dialogOpen =
    screen === 'setup' ||
    (playing &&
      (needsHandoff ||
        reading ||
        hypothesisModal !== null ||
        gameState.audit !== null ||
        (phase === 'refuting' && viewer !== null) ||
        phase === 'showing_refutation' ||
        phase === 'gameover'));

  return (
    <div className="cyber-tabletop-bg flex min-h-dvh w-full flex-col text-slate-100 lg:h-dvh lg:flex-row lg:overflow-hidden">
      {/* Main Architectural Board Viewport */}
      <main
        inert={dialogOpen}
        className={`cyber-tabletop-bg flex items-center justify-center overflow-hidden ${
          screen === 'playing'
            ? 'sticky top-0 z-10 h-[min(82vw,55dvh)] shrink-0 lg:static lg:h-auto lg:min-h-0 lg:flex-1 lg:shrink'
            : 'h-dvh flex-1'
        }`}
      >
        <BlueprintBoard
          gameState={screen === 'playing' ? gameState : null}
          animatedPos={animatedPos}
          onSelectTarget={(target) => {
            if (humanMoving) update((s) => beginMove(s, target));
          }}
          onUseSecretPassage={() => update(applySecretPassage)}
          canClickPassage={canUsePassage}
          isTitleMode={screen !== 'playing'}
        />

        {/* Title Screen Overlay over Live Centerpiece Board */}
        {screen === 'title' && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060b13]/72 p-4">
            <div className="w-full max-w-lg rounded-2xl border border-sky-400/35 bg-[#0b1322]/95 p-8 text-center shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
              <a href={HOUSE_URL} target="_blank" rel="noreferrer" aria-label="Un Fantasma en el Sistema">
                <img src="./logo.png" alt="" className="mx-auto h-20 w-20" />
              </a>
              <h1 className="mt-3 font-display text-5xl font-bold tracking-wide text-slate-50">GhostBrecha</h1>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-300">
                Alguien ha abierto una brecha en la sede. Averigua quién fue, qué ataque usó y desde qué estancia.
              </p>

              <div className="mt-6 flex flex-col items-center gap-3">
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    audioEngine.playClick();
                    setScreen('setup');
                  }}
                  className="flex w-full max-w-xs items-center justify-center gap-2 rounded-lg bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-500"
                >
                  <Play className="h-4 w-4" />
                  <span>Nueva partida</span>
                </button>

                {gameState && (
                  <button
                    type="button"
                    onClick={handleContinueSaved}
                    className="flex w-full max-w-xs items-center justify-center gap-2 rounded-lg border border-amber-500/50 bg-amber-500/10 px-6 py-2.5 text-sm font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Continuar partida (turno {gameState.turnNumber})</span>
                  </button>
                )}
              </div>

              <p className="mt-6 border-t border-slate-800 pt-4 text-xs text-slate-400">
                De 3 a 6 jugadores, personas o CPU ·{' '}
                <a href={HOUSE_URL} target="_blank" rel="noreferrer" className="text-sky-300 hover:underline">
                  Un Fantasma en el Sistema
                </a>{' '}
                ·{' '}
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="text-sky-300 hover:underline">
                  Código
                </a>
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Right Docked HUD & Libreta Forense Panel */}
      {screen === 'playing' && gameState && activePlayer && (
        <aside inert={dialogOpen} className="flex w-full shrink-0 flex-col border-t border-sky-400/20 bg-[#0b1220] lg:h-full lg:w-[376px] lg:border-l lg:border-t-0">
          {/* Compact Top HUD Header */}
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
            <a href={HOUSE_URL} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2.5">
              <img src="./logo.png" alt="Un Fantasma en el Sistema" className="h-9 w-9" />
              <span>
                <span className="block font-display text-lg leading-tight font-bold tracking-wide text-slate-100">GhostBrecha</span>
                <span className="block font-mono text-[11px] text-slate-400 tabular-nums">
                  Turno {gameState.turnNumber} · {gameState.players.length} jugadores
                </span>
              </span>
            </a>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMuted(audioEngine.toggleMute())}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-700/80 bg-[#10192b] text-slate-300 hover:border-sky-400/60 hover:text-sky-300"
                aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
                title={muted ? 'Activar sonido' : 'Silenciar sonido'}
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  closeWindows();
                  setScreen('title');
                }}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-700/80 bg-[#10192b] text-slate-300 hover:border-amber-400/60 hover:text-amber-300"
                aria-label="Salir al inicio (la partida se guarda)"
                title="Salir al inicio (la partida se guarda)"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Active Turn & Controls Module */}
          <div className="border-b border-slate-800 bg-[#0d1626] px-4 py-3">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <SuspectIcon id={activePlayer.suspectId} className="h-9 w-9 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-sky-300">
                    <span>Turno actual</span>
                    {!activePlayer.isHuman && (
                      <span className="inline-flex items-center gap-0.5 text-amber-300">
                        · <Bot className="h-3 w-3" /> CPU
                      </span>
                    )}
                  </div>
                  <div className="truncate text-sm font-bold text-slate-100">{activePlayer.name}</div>
                </div>
              </div>
              {gameState.dice && (
                <div className="flex items-center gap-1.5 shrink-0" aria-label={`Dados: ${gameState.dice[0]} y ${gameState.dice[1]}`}>
                  <DiceFace value={gameState.dice[0]} rolling={isRolling} />
                  <DiceFace value={gameState.dice[1]} rolling={isRolling} />
                </div>
              )}
            </div>

            {/* Location & bonus status line */}
            <div className="mb-3 flex items-center justify-between gap-2 text-xs text-slate-400">
              <span className="truncate">
                Ubicación:{' '}
                <strong className="text-slate-200">
                  {currentRoom ? currentRoom.shortName : 'Pasillo'}
                </strong>
              </span>
              {activePlayer.auditBonusMove > 0 && (
                <span className="shrink-0 font-mono text-[11px] font-semibold text-amber-300">
                  +{activePlayer.auditBonusMove} en la próxima tirada
                </span>
              )}
              {activePlayer.eliminated && (
                <span className="font-medium text-rose-400">Eliminado</span>
              )}
            </div>

            {/* Action buttons grid */}
            <div className="grid grid-cols-2 gap-2">
              {humanMoving && (
                <div className="col-span-2 rounded-lg border border-emerald-500/45 bg-emerald-950/35 px-3 py-2 text-center text-xs font-medium text-emerald-200">
                  Avanza hasta{' '}
                  <strong className="font-mono text-emerald-100 tabular-nums">
                    {(gameState.dice?.[0] ?? 0) + (gameState.dice?.[1] ?? 0) + gameState.auditBonusApplied}
                  </strong>{' '}
                  casillas{gameState.auditBonusApplied > 0 ? ` (incluye +${gameState.auditBonusApplied} de auditoría)` : ''}. Elige una
                  casilla o estancia resaltada en el plano.
                </div>
              )}

              {humanMoving && (
                <label className="col-span-2 flex items-center gap-2 text-xs text-slate-300">
                  <span className="shrink-0">O muévete hacia</span>
                  <select
                    value=""
                    onChange={(e) => moveTowards(e.target.value as RoomId)}
                    className="min-w-0 flex-1 rounded-md border border-slate-700 bg-[#0d1626] px-2 py-2 text-xs text-slate-100"
                  >
                    <option value="" disabled>
                      Elige una estancia…
                    </option>
                    {ROOMS.filter((r) => r.id !== activePlayer.roomId).map((r) => {
                      const direct = gameState.reachableTargets.some((t) => t.roomId === r.id);
                      return (
                        <option key={r.id} value={r.id}>
                          {r.shortName} {direct ? '(entras)' : '(te acercas)'}
                        </option>
                      );
                    })}
                  </select>
                </label>
              )}

              {activeIsHuman && gameState.phase === 'awaiting_roll' && (
                <button
                  type="button"
                  onClick={handleRollDice}
                  disabled={isRolling}
                  className="col-span-2 flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-500 disabled:opacity-60"
                >
                  <Dices className="h-4 w-4" />
                  <span>{isRolling ? 'Tirando dados...' : 'Tirar dados'}</span>
                </button>
              )}

              {canUsePassage && currentRoom?.secretPassageTo && (
                <button
                  type="button"
                  onClick={() => update(applySecretPassage)}
                  className="col-span-2 flex items-center justify-center gap-2 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Conducto técnico → {ROOM_MAP[currentRoom.secretPassageTo].shortName}</span>
                </button>
              )}

              {canSuggestHere && (
                <button
                  type="button"
                  onClick={() => setHypothesisModal('suggestion')}
                  className="col-span-2 flex items-center justify-center gap-2 rounded-lg bg-amber-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-500"
                >
                  <Search className="h-4 w-4" />
                  <span>Formular Sospecha</span>
                </button>
              )}

              {activeIsHuman && (gameState.phase === 'awaiting_suggestion' || gameState.phase === 'awaiting_end_turn') && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    update(endTurn);
                  }}
                  className="col-span-2 flex items-center justify-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-600/20 px-3 py-2 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-600/35"
                >
                  <ArrowRight className="h-4 w-4" />
                  <span>Terminar turno</span>
                </button>
              )}

              {/* Persistent player quick actions */}
              <button
                type="button"
                onClick={() => setShowHandModal(true)}
                disabled={!notebookPlayer}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#10192b] px-2.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/60 hover:text-sky-200 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>{seat !== null && viewer === null ? `Cartas de ${notebookPlayer?.name}` : 'Mis cartas'}{notebookPlayer ? ` (${notebookPlayer.hand.length})` : ''}</span>
              </button>

              <button
                type="button"
                onClick={() => setHypothesisModal('accusation')}
                disabled={!canAccuse}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2.5 py-2 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
              >
                <Scale className="h-3.5 w-3.5" />
                <span>Acusación Final</span>
              </button>
            </div>
          </div>

          {/* Sidebar Segmented Tabs (4 compact single-line tabs) */}
          <div className="grid grid-cols-4 border-b border-slate-800 bg-[#09111d] p-1">
            {[
              { id: 'notebook' as SideTab, label: 'Libreta', icon: BookOpen },
              { id: 'log' as SideTab, label: 'Registro', icon: History },
              { id: 'players' as SideTab, label: 'Equipo', icon: Users },
              { id: 'guide' as SideTab, label: 'Guía', icon: GraduationCap },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = sideTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSideTab(tab.id)}
                  className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-sky-600/25 text-sky-200'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content Body */}
          <div className="p-3 lg:min-h-0 lg:flex-1 lg:overflow-hidden">
            {sideTab === 'notebook' && !notebookPlayer && (
              <p className="flex h-full items-center justify-center gap-2 py-8 text-sm text-slate-400">
                <EyeOff className="h-4 w-4" /> La libreta se abre en el turno de cada persona.
              </p>
            )}

            {sideTab === 'notebook' && notebookPlayer && (
              <DetectiveNotebook
                gameState={gameState}
                player={notebookPlayer}
                onChangeMark={(cardId, mark) => {
                  audioEngine.playClick();
                  update((s) => updatePlayerNotebook(s, notebookPlayer.index, cardId, { mark }));
                }}
                onChangeNote={(cardId, note) =>
                  update((s) => updatePlayerNotebook(s, notebookPlayer.index, cardId, { note }))
                }
                onOpenDossier={handleOpenDossier}
                onSocHintOpened={() => grantAchievement('pure_deduction')}
              />
            )}

            {sideTab === 'guide' && (
              <GuidePanel
                unlockedAchievements={unlockedAchievements}
                onOpenDossier={handleOpenDossier}
                onGlossaryConsult={() => grantAchievement('first_dossier')}
              />
            )}

            {sideTab === 'log' && (
              <div className="cyber-scroll h-full space-y-2 overflow-y-auto pr-1">
                {gameState.log.map((entry) => {
                  const s = SUSPECT_MAP[entry.actorSuspectId];
                  const accentClass =
                    entry.type === 'victory'
                      ? 'border-emerald-500/45 bg-emerald-950/25'
                      : entry.type === 'elimination'
                        ? 'border-rose-500/45 bg-rose-950/25'
                        : entry.type === 'suggestion'
                          ? 'border-amber-500/35 bg-amber-950/15'
                          : entry.type === 'refute'
                            ? 'border-sky-500/35 bg-sky-950/15'
                            : 'border-slate-800/80 bg-[#0d1624]/80';
                  return (
                    <div key={entry.id} className={`rounded-md border px-2.5 py-2 text-xs ${accentClass}`}>
                      <div className="mb-0.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
                        <span style={{ color: s?.ringColor ?? '#94a3b8' }}>T{entry.turn} · {entry.actorName}</span>
                      </div>
                      <p className="leading-snug text-slate-200">{entry.message}</p>
                    </div>
                  );
                })}
                <div ref={logEndRef} />
              </div>
            )}

            {sideTab === 'players' && (
              <div className="cyber-scroll h-full space-y-2 overflow-y-auto pr-1">
                {gameState.players.map((p) => {
                  const s = SUSPECT_MAP[p.suspectId];
                  const isTurn = p.index === gameState.activePlayerIndex && gameState.phase !== 'gameover';
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center gap-3 rounded-lg border p-2.5 ${
                        isTurn ? 'border-sky-400/60 bg-sky-950/25' : 'border-slate-800 bg-[#0d1624]/75'
                      }`}
                    >
                      <SuspectIcon id={p.suspectId} className="h-9 w-9 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-semibold text-slate-100">{p.name}</span>
                          {p.eliminated && <span className="text-[10px] font-medium text-rose-400">Eliminado</span>}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {s.shortName} · {p.isHuman ? 'Humano' : 'CPU'} · {p.hand.length} cartas
                        </div>
                        <div className="truncate font-mono text-[10px] text-slate-500">
                          {p.roomId ? ROOM_MAP[p.roomId].shortName : 'Pasillo'}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div className="mt-4 rounded-lg border border-slate-800 bg-[#09111d] p-3 text-xs text-slate-400">
                  <div className="mb-1.5 font-semibold text-slate-300">Leyenda de sospechosos</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SUSPECTS.map((s) => (
                      <div key={s.id} className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                        <span className="truncate">{s.shortName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Modals */}
      {screen === 'setup' && (
        <SetupModal
          savedTurn={gameState?.turnNumber ?? null}
          onCancel={() => setScreen('title')}
          onStartGame={handleStartNewGame}
        />
      )}

      {showHandModal && notebookPlayer && (
        <MyCardsModal
          player={notebookPlayer}
          onClose={() => setShowHandModal(false)}
          onInspectCard={handleOpenDossier}
        />
      )}

      {activeDossierCardId && (
        <DossierModal
          cardId={activeDossierCardId}
          onClose={() => setActiveDossierCardId(null)}
        />
      )}

      {playing && gameState.audit && (
        <AuditChallengeModal
          audit={gameState.audit}
          onAnswer={(index) => update((s) => answerAudit(s, index))}
          onClose={() => update(closeAudit)}
        />
      )}

      {needsHandoff && gameState && (
        <HandoffModal state={gameState} viewer={gameState.players[viewer]} onReady={() => setSeat(viewer)} />
      )}

      {playing && failedAccusation && gameState.phase !== 'gameover' && (
        <FailedAccusationModal
          player={gameState.players[failedAccusation.playerIndex]}
          hypothesis={failedAccusation.hypothesis}
          onClose={() => setFailedAccusation(null)}
        />
      )}

      {achievementToast && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-[70] flex items-center gap-2 rounded-lg border border-amber-500/50 bg-[#121a29]/95 px-4 py-2.5 text-xs font-semibold text-amber-200 shadow-xl"
        >
          <Award className="h-4 w-4 text-amber-400" />
          <span>{achievementToast}</span>
        </div>
      )}

      {hypothesisModal && gameState && activePlayer && (
        <HypothesisModal
          mode={hypothesisModal}
          fixedRoomId={hypothesisModal === 'suggestion' ? (activePlayer.roomId ?? undefined) : undefined}
          onCancel={() => setHypothesisModal(null)}
          defaultSuspectId={unknowns?.suspects[0]}
          defaultVectorId={unknowns?.vectors[0]}
          defaultRoomId={unknowns?.rooms[0]}
          onSubmit={(hypothesis) => {
            const act = hypothesisModal === 'suggestion' ? startSuggestion : applyAccusation;
            setHypothesisModal(null);
            update((s) => act(s, hypothesis));
          }}
        />
      )}

      {playing && !needsHandoff && (gameState.phase === 'refuting' || gameState.phase === 'showing_refutation') && (
        <RefutationModal
          state={gameState}
          onChooseCard={(cardId) => update((s) => applyRefutationChoice(s, cardId))}
          onDismissReveal={() => update(dismissRefutationReveal)}
        />
      )}

      {screen === 'playing' && gameState && gameState.phase === 'gameover' && (
        <GameOverModal
          state={gameState}
          onNewGame={() => handleLeaveFinished('setup')}
          onBackToTitle={() => handleLeaveFinished('title')}
        />
      )}
    </div>
  );
}
