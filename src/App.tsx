import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CreditCard,
  Dices,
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
import { GameOverModal, HypothesisModal, MyCardsModal, RefutationModal } from './components/GameModals';
import { GuidePanel } from './components/GuidePanel';
import { SetupModal } from './components/SetupModal';
import { audioEngine } from './game/audio';
import { ROOM_MAP, SUSPECTS, SUSPECT_MAP } from './game/data';
import {
  ACHIEVEMENTS,
  AuditQuestion,
  loadUnlockedAchievements,
  pickAuditQuestion,
  unlockAchievement,
} from './game/education';
import {
  applyAccusation,
  applyDiceRoll,
  applyMove,
  applyRefutationChoice,
  applySecretPassage,
  chooseAIHypothesis,
  chooseAIMove,
  chooseAIRefutationCard,
  clearSavedGame,
  createInitialGame,
  dismissRefutationReveal,
  endTurn,
  getAIDeducedSolution,
  loadGameFromStorage,
  recordAuditChallengeResult,
  rollTwoDice,
  saveGameToStorage,
  shouldAIUseSecretPassage,
  startSuggestion,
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
  NotebookMark,
  PlayerConfig,
  ReachableDestination,
} from './game/types';

type SideTab = 'notebook' | 'log' | 'players' | 'guide';

function buildAutostartConfigs(): PlayerConfig[] {
  return [
    { name: 'Agente Scarlet', suspectId: 'scarlet', isHuman: true },
    { name: 'Coronel Root', suspectId: 'root', isHuman: false },
    { name: 'Sra. Proxy', suspectId: 'proxy', isHuman: false },
    { name: 'Sr. Kernel', suspectId: 'kernel', isHuman: false },
  ];
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('title');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [savedGame, setSavedGame] = useState<GameState | null>(null);
  const [sideTab, setSideTab] = useState<SideTab>('notebook');
  const [showHandModal, setShowHandModal] = useState(false);
  const [hypothesisModal, setHypothesisModal] = useState<'suggestion' | 'accusation' | null>(null);
  const [activeDossierCardId, setActiveDossierCardId] = useState<CardId | null>(null);
  const [activeAuditQuestion, setActiveAuditQuestion] = useState<{
    playerIndex: number;
    question: AuditQuestion;
  } | null>(null);
  const [unlockedAchievements, setUnlockedAchievements] = useState<AchievementId[]>(() =>
    loadUnlockedAchievements()
  );
  const [achievementToast, setAchievementToast] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [animatedPos, setAnimatedPos] = useState<{ playerIndex: number; pos: GridPos } | null>(null);
  const [muted, setMuted] = useState(() => audioEngine.isMuted());

  const stepTimerRef = useRef<number | null>(null);
  const aiTimerRef = useRef<number | null>(null);
  const rollTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  const grantAchievement = useCallback((id: AchievementId) => {
    setUnlockedAchievements((prev) => {
      const result = unlockAchievement(prev, id);
      if (result.newlyUnlocked) {
        const meta = ACHIEVEMENTS.find((a) => a.id === id);
        if (meta) {
          setAchievementToast(`Logro desbloqueado: ${meta.title}`);
          if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
          toastTimerRef.current = window.setTimeout(() => {
            setAchievementToast(null);
          }, 3600);
        }
      }
      return result.list;
    });
  }, []);

  const clearTimers = useCallback(() => {
    if (stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (rollTimerRef.current !== null) {
      window.clearTimeout(rollTimerRef.current);
      rollTimerRef.current = null;
    }
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  // Load saved game & support ?autostart=1
  useEffect(() => {
    const existing = loadGameFromStorage();
    setSavedGame(existing);

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const fresh = createInitialGame(buildAutostartConfigs());
      setGameState(fresh);
      setScreen('playing');
    }
    return () => clearTimers();
  }, [clearTimers]);

  // Mirror state machine to body dataset for clarity & testability
  useEffect(() => {
    if (screen !== 'playing' || !gameState) {
      document.body.dataset.state = 'title';
    } else if (gameState.phase === 'gameover') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [screen, gameState]);

  // Auto-save gameState to localStorage
  useEffect(() => {
    if (screen === 'playing' && gameState) {
      saveGameToStorage(gameState);
      setSavedGame(gameState);
    }
  }, [screen, gameState]);

  // Auto-scroll log to bottom when new entries arrive
  useEffect(() => {
    if (sideTab === 'log' && logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [gameState?.log.length, sideTab]);

  // Keyboard shortcuts on title screen
  useEffect(() => {
    if (screen !== 'title') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (savedGame) {
          handleContinueSaved();
        } else {
          setScreen('setup');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleToggleMute = () => {
    setMuted(audioEngine.toggleMute());
  };

  const handleStartNewGame = (
    configs: PlayerConfig[],
    options?: { educationLevel: EducationLevel; auditChallengesEnabled: boolean }
  ) => {
    clearTimers();
    audioEngine.playClick();
    const fresh = createInitialGame(configs, Math.random, options);
    setAnimatedPos(null);
    setShowHandModal(false);
    setHypothesisModal(null);
    setActiveDossierCardId(null);
    setActiveAuditQuestion(null);
    setGameState(fresh);
    setScreen('playing');
  };

  const handleOpenDossier = useCallback(
    (cardId: CardId) => {
      audioEngine.playClick();
      setActiveDossierCardId(cardId);
      grantAchievement('first_dossier');
    },
    [grantAchievement]
  );

  const handleContinueSaved = () => {
    if (!savedGame) return;
    clearTimers();
    audioEngine.playClick();
    setAnimatedPos(null);
    setShowHandModal(false);
    setHypothesisModal(null);
    setActiveDossierCardId(null);
    setActiveAuditQuestion(null);
    setGameState(savedGame);
    setScreen('playing');
  };

  const handleRestartPrompt = () => {
    clearTimers();
    clearSavedGame();
    setSavedGame(null);
    setHypothesisModal(null);
    setShowHandModal(false);
    setActiveDossierCardId(null);
    setActiveAuditQuestion(null);
    setScreen('setup');
  };

  // Animated step-by-step token movement along BFS path
  const animateMoveToTarget = useCallback(
    (stateSnapshot: GameState, target: ReachableDestination) => {
      const playerIndex = stateSnapshot.activePlayerIndex;
      const actor = stateSnapshot.players[playerIndex];
      const isNewRoomForHuman =
        actor.isHuman &&
        target.roomId !== null &&
        (stateSnapshot.auditChallengesEnabled ?? true) &&
        !(actor.visitedRooms ?? []).includes(target.roomId);

      const path = target.path.length > 0 ? target.path : [{ x: target.x, y: target.y }];
      setGameState((prev) => (prev ? { ...prev, phase: 'animating_move', reachableTargets: [] } : prev));

      let step = 0;
      const walk = () => {
        if (step < path.length) {
          setAnimatedPos({ playerIndex, pos: path[step] });
          if (step === path.length - 1 && target.roomId !== null) {
            audioEngine.playDoorOpen();
          } else {
            audioEngine.playFootstep(step);
          }
          step++;
          stepTimerRef.current = window.setTimeout(walk, 130);
        } else {
          setAnimatedPos(null);
          setGameState((prev) => (prev ? applyMove(prev, target) : prev));
          if (isNewRoomForHuman && target.roomId !== null) {
            const q = pickAuditQuestion(target.roomId, stateSnapshot.educationLevel ?? 'basico');
            setActiveAuditQuestion({ playerIndex, question: q });
          }
        }
      };
      walk();
    },
    []
  );

  const handleRollDice = useCallback(() => {
    if (!gameState || gameState.phase !== 'awaiting_roll' || isRolling) return;
    setIsRolling(true);
    audioEngine.playDiceRoll();
    const dice = rollTwoDice();
    rollTimerRef.current = window.setTimeout(() => {
      setIsRolling(false);
      setGameState((prev) => (prev ? applyDiceRoll(prev, dice) : prev));
    }, 460);
  }, [gameState, isRolling]);

  const handleSecretPassage = useCallback(() => {
    if (!gameState || gameState.phase !== 'awaiting_roll') return;
    const active = gameState.players[gameState.activePlayerIndex];
    const destRoomId = active.roomId ? ROOM_MAP[active.roomId].secretPassageTo : undefined;
    const isNewRoomForHuman =
      active.isHuman &&
      destRoomId !== undefined &&
      (gameState.auditChallengesEnabled ?? true) &&
      !(active.visitedRooms ?? []).includes(destRoomId);

    audioEngine.playSecretPassage();
    setGameState((prev) => (prev ? applySecretPassage(prev) : prev));
    if (active.isHuman) {
      grantAchievement('passage_master');
    }
    if (isNewRoomForHuman && destRoomId) {
      const q = pickAuditQuestion(destRoomId, gameState.educationLevel ?? 'basico');
      setActiveAuditQuestion({ playerIndex: gameState.activePlayerIndex, question: q });
    }
  }, [gameState, grantAchievement]);

  const handleAuditComplete = (correct: boolean) => {
    if (!activeAuditQuestion) return;
    const { playerIndex, question } = activeAuditQuestion;
    setActiveAuditQuestion(null);
    if (correct) {
      audioEngine.playClueReveal();
      grantAchievement('first_audit');
    } else {
      audioEngine.playClick();
    }
    setGameState((prev) => {
      if (!prev) return prev;
      const next = recordAuditChallengeResult(prev, playerIndex, question.roomId, correct);
      if ((next.players[playerIndex].auditCorrectCount ?? 0) >= 3) {
        grantAchievement('blue_team_shield');
      }
      return next;
    });
  };

  const handleSubmitSuggestion = (hypothesis: Hypothesis) => {
    setHypothesisModal(null);
    audioEngine.playClick();
    setGameState((prev) => {
      if (!prev) return prev;
      const next = startSuggestion(prev, hypothesis);
      if (next.phase === 'showing_refutation' && next.refutation?.noOneRefuted) {
        audioEngine.playNoRefute();
      }
      return next;
    });
  };

  const handleSubmitAccusation = (hypothesis: Hypothesis) => {
    setHypothesisModal(null);
    audioEngine.playAccusationSuspense();
    setGameState((prev) => {
      if (!prev) return prev;
      const next = applyAccusation(prev, hypothesis);
      if (next.phase === 'gameover' && next.winnerPlayerIndex !== null) {
        audioEngine.playVictory();
        if (next.players[next.winnerPlayerIndex].isHuman) {
          grantAchievement('case_closed');
        }
      } else {
        audioEngine.playElimination();
      }
      return next;
    });
  };

  const handleRefutationChoice = (cardId: CardId) => {
    audioEngine.playClueReveal();
    setGameState((prev) => (prev ? applyRefutationChoice(prev, cardId) : prev));
  };

  const handleDismissReveal = () => {
    audioEngine.playClick();
    setGameState((prev) => (prev ? dismissRefutationReveal(prev) : prev));
  };

  const handleEndTurn = () => {
    audioEngine.playClick();
    setGameState((prev) => (prev ? endTurn(prev) : prev));
  };

  const handleChangeMark = (cardId: CardId, mark: NotebookMark) => {
    if (!gameState) return;
    audioEngine.playClick();
    const targetIdx = currentNotebookOwnerIndex;
    setGameState((prev) => (prev ? updatePlayerNotebook(prev, targetIdx, cardId, { mark }) : prev));
  };

  const handleChangeNote = (cardId: CardId, note: string) => {
    if (!gameState) return;
    const targetIdx = currentNotebookOwnerIndex;
    setGameState((prev) => (prev ? updatePlayerNotebook(prev, targetIdx, cardId, { note }) : prev));
  };

  // ------------------------- AI Turn & Refutation Driver -------------------------
  useEffect(() => {
    if (
      screen !== 'playing' ||
      !gameState ||
      gameState.phase === 'gameover' ||
      gameState.phase === 'animating_move' ||
      activeAuditQuestion !== null
    ) {
      return;
    }

    // Case 1: AI must refute someone else's suggestion
    if (gameState.phase === 'refuting' && gameState.refutation) {
      const checker = gameState.players[gameState.refutation.currentCheckerIndex];
      if (!checker.isHuman) {
        aiTimerRef.current = window.setTimeout(() => {
          const card = chooseAIRefutationCard(gameState.refutation!.matchingCardsForCurrent);
          audioEngine.playClueReveal();
          setGameState((prev) => (prev ? applyRefutationChoice(prev, card) : prev));
        }, 650);
        return () => {
          if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
        };
      }
      return;
    }

    // Case 2: Active player is AI
    const active = gameState.players[gameState.activePlayerIndex];
    if (active.isHuman) return;

    if (gameState.phase === 'awaiting_roll') {
      aiTimerRef.current = window.setTimeout(() => {
        // Check if AI has deduced exact solution
        const deduced = getAIDeducedSolution(active);
        if (deduced) {
          audioEngine.playAccusationSuspense();
          setGameState((prev) => {
            if (!prev) return prev;
            const next = applyAccusation(prev, deduced);
            if (next.phase === 'gameover' && next.winnerPlayerIndex !== null) {
              audioEngine.playVictory();
            } else {
              audioEngine.playElimination();
            }
            return next;
          });
          return;
        }

        // Stay and suggest if pulled into room?
        if (active.wasPulledIntoRoom && active.roomId && !gameState.hasSuggestedThisTurn) {
          const hyp = chooseAIHypothesis(active, active.roomId);
          setGameState((prev) => (prev ? startSuggestion(prev, hyp) : prev));
          return;
        }

        // Use secret passage if destination room is still unknown
        if (shouldAIUseSecretPassage(active)) {
          audioEngine.playSecretPassage();
          setGameState((prev) => (prev ? applySecretPassage(prev) : prev));
          return;
        }

        // Otherwise roll dice
        audioEngine.playDiceRoll();
        const dice = rollTwoDice();
        setGameState((prev) => (prev ? applyDiceRoll(prev, dice) : prev));
      }, 700);
    } else if (gameState.phase === 'moving') {
      aiTimerRef.current = window.setTimeout(() => {
        if (gameState.reachableTargets.length === 0) {
          setGameState((prev) => (prev ? endTurn(prev) : prev));
          return;
        }
        const target = chooseAIMove(active, gameState.reachableTargets);
        animateMoveToTarget(gameState, target);
      }, 650);
    } else if (gameState.phase === 'awaiting_suggestion') {
      aiTimerRef.current = window.setTimeout(() => {
        if (active.roomId && !gameState.hasSuggestedThisTurn) {
          const hyp = chooseAIHypothesis(active, active.roomId);
          setGameState((prev) => {
            if (!prev) return prev;
            const next = startSuggestion(prev, hyp);
            if (next.phase === 'showing_refutation' && next.refutation?.noOneRefuted) {
              audioEngine.playNoRefute();
            }
            return next;
          });
        } else {
          setGameState((prev) => (prev ? endTurn(prev) : prev));
        }
      }, 700);
    } else if (gameState.phase === 'showing_refutation') {
      aiTimerRef.current = window.setTimeout(() => {
        setGameState((prev) => (prev ? dismissRefutationReveal(prev) : prev));
      }, 1100);
    } else if (gameState.phase === 'awaiting_end_turn') {
      aiTimerRef.current = window.setTimeout(() => {
        const deduced = getAIDeducedSolution(active);
        if (deduced) {
          audioEngine.playAccusationSuspense();
          setGameState((prev) => {
            if (!prev) return prev;
            const next = applyAccusation(prev, deduced);
            if (next.phase === 'gameover' && next.winnerPlayerIndex !== null) {
              audioEngine.playVictory();
            } else {
              audioEngine.playElimination();
            }
            return next;
          });
          return;
        }
        setGameState((prev) => (prev ? endTurn(prev) : prev));
      }, 600);
    }

    return () => {
      if (aiTimerRef.current !== null) window.clearTimeout(aiTimerRef.current);
    };
  }, [screen, gameState, activeAuditQuestion, animateMoveToTarget]);

  const activePlayer = gameState ? gameState.players[gameState.activePlayerIndex] : null;
  const activeIsHuman = Boolean(activePlayer?.isHuman);

  // Notebook shows active human player's notebook, or first human player's notebook while AI acts
  const currentNotebookOwnerIndex = useMemo(() => {
    if (!gameState) return 0;
    const active = gameState.players[gameState.activePlayerIndex];
    if (active.isHuman) return active.index;
    const firstHuman = gameState.players.find((p) => p.isHuman);
    return firstHuman ? firstHuman.index : 0;
  }, [gameState]);

  const notebookPlayer = gameState ? gameState.players[currentNotebookOwnerIndex] : null;
  const currentRoom = activePlayer?.roomId ? ROOM_MAP[activePlayer.roomId] : null;
  const canUsePassage =
    Boolean(activeIsHuman) &&
    gameState?.phase === 'awaiting_roll' &&
    Boolean(currentRoom?.secretPassageTo) &&
    !gameState?.hasUsedPassageThisTurn;

  const canSuggestHere =
    Boolean(activeIsHuman) &&
    Boolean(activePlayer?.roomId) &&
    !gameState?.hasSuggestedThisTurn &&
    (gameState?.phase === 'awaiting_suggestion' ||
      (gameState?.phase === 'awaiting_roll' && Boolean(activePlayer?.wasPulledIntoRoom)));

  return (
    <div className="cyber-tabletop-bg flex h-screen w-screen flex-col overflow-hidden text-slate-100 lg:flex-row">
      {/* Main Architectural Board Viewport */}
      <main className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <BlueprintBoard
          gameState={screen === 'playing' ? gameState : null}
          animatedPos={animatedPos}
          onSelectTarget={(target) => {
            if (gameState && activeIsHuman && gameState.phase === 'moving') {
              animateMoveToTarget(gameState, target);
            }
          }}
          onUseSecretPassage={handleSecretPassage}
          canClickPassage={canUsePassage}
          isTitleMode={screen !== 'playing'}
        />

        {/* Title Screen Overlay over Live Centerpiece Board */}
        {screen === 'title' && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060b13]/72 p-4">
            <div className="w-full max-w-lg rounded-2xl border border-sky-400/35 bg-[#0b1322]/95 p-8 text-center shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
              {/* Custom inline SVG shield-envelope emblem */}
              <svg viewBox="0 0 288 60" className="mx-auto mb-2 h-14 w-auto" aria-hidden="true">
                <path
                  d="M26 7L46 14.5V29.5C46 41.2 37.5 49.8 26 53.5C14.5 49.8 6 41.2 6 29.5V14.5L26 7Z"
                  fill="#0f1d32"
                  stroke="#38bdf8"
                  strokeWidth="2.2"
                />
                <circle cx="26" cy="27.5" r="8.5" fill="none" stroke="#f59e0b" strokeWidth="2.2" />
                <path d="M32 33.5L37.5 39" stroke="#f59e0b" strokeWidth="2.6" strokeLinecap="round" />
                <circle cx="26" cy="27.5" r="2.6" fill="#e11d48" />
                <text x="60" y="34" fontFamily="Barlow Condensed, sans-serif" fontSize="34" fontWeight="700" fill="#f8fafc" letterSpacing="2">
                  CIBERCLUEDO
                </text>
                <text x="61" y="49" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#7dd3fc" letterSpacing="1.6">
                  BRECHA EN LA CORPORACIÓN
                </text>
              </svg>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-300">
                Deducción clásica en un plano de seguridad 24×25. Identifica al culpable, el vector de ataque y la estancia comprometida.
              </p>

              <div className="mt-6 flex flex-col items-center gap-3">
                <button
                  type="button"
                  data-start="true"
                  onClick={() => {
                    audioEngine.playClick();
                    setScreen('setup');
                  }}
                  className="flex w-full max-w-xs items-center justify-center gap-2 rounded-lg bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-500"
                >
                  <Play className="h-4 w-4" />
                  <span>Nueva partida</span>
                </button>

                {savedGame && savedGame.phase !== 'gameover' && (
                  <button
                    type="button"
                    onClick={handleContinueSaved}
                    className="flex w-full max-w-xs items-center justify-center gap-2 rounded-lg border border-amber-500/50 bg-amber-500/10 px-6 py-2.5 text-sm font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Continuar partida (Turno {savedGame.turnNumber})</span>
                  </button>
                )}
              </div>

              <div className="mt-6 flex items-center justify-center gap-3 border-t border-slate-800 pt-4 font-mono text-[11px] text-slate-400">
                <span>6 Sospechosos</span>
                <span aria-hidden="true">·</span>
                <span>6 Vectores</span>
                <span aria-hidden="true">·</span>
                <span>9 Estancias</span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Right Docked HUD & Libreta Forense Panel */}
      {screen === 'playing' && gameState && activePlayer && notebookPlayer && (
        <aside className="flex h-[46vh] w-full shrink-0 flex-col border-t border-sky-400/20 bg-[#0b1220] lg:h-full lg:w-[376px] lg:border-l lg:border-t-0">
          {/* Compact Top HUD Header */}
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
            <div className="min-w-0">
              <div className="font-display text-lg font-bold tracking-wide text-slate-100">
                CIBERCLUEDO
              </div>
              <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                Turno {gameState.turnNumber} · {gameState.players.length} jugadores
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleMute}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-700/80 bg-[#10192b] text-slate-300 hover:border-sky-400/60 hover:text-sky-300"
                aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
                title={muted ? 'Activar sonido' : 'Silenciar sonido'}
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={handleRestartPrompt}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-700/80 bg-[#10192b] text-slate-300 hover:border-amber-400/60 hover:text-amber-300"
                aria-label="Nueva partida"
                title="Nueva partida"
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
              {(activePlayer.auditBonusMove ?? 0) > 0 && (
                <span className="shrink-0 font-mono text-[11px] font-semibold text-amber-300">
                  +{activePlayer.auditBonusMove} mov. bonus
                </span>
              )}
              {activePlayer.eliminated && (
                <span className="font-medium text-rose-400">Eliminado</span>
              )}
            </div>

            {/* Action buttons grid */}
            <div className="grid grid-cols-2 gap-2">
              {activeIsHuman && gameState.phase === 'moving' && (
                <div className="col-span-2 rounded-lg border border-emerald-500/45 bg-emerald-950/35 px-3 py-2 text-center text-xs font-medium text-emerald-200">
                  Avanza hasta{' '}
                  <strong className="font-mono text-emerald-100 tabular-nums">
                    {(gameState.dice?.[0] ?? 0) + (gameState.dice?.[1] ?? 0) + (gameState.auditBonusApplied ?? 0)}
                  </strong>{' '}
                  casillas{(gameState.auditBonusApplied ?? 0) > 0 ? ' (incluye +1 auditoría)' : ''}. Elige una casilla o puerta resaltada.
                </div>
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
                  onClick={handleSecretPassage}
                  className="col-span-2 flex items-center justify-center gap-2 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Pasadizo secreto → {ROOM_MAP[currentRoom.secretPassageTo].shortName}</span>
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
                  onClick={handleEndTurn}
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
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#10192b] px-2.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/60 hover:text-sky-200 whitespace-nowrap"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>Mis Cartas ({notebookPlayer.hand.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setHypothesisModal('accusation')}
                disabled={!activeIsHuman || gameState.phase === 'refuting' || gameState.phase === 'showing_refutation' || gameState.phase === 'animating_move' || gameState.phase === 'gameover'}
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
          <div className="min-h-0 flex-1 overflow-hidden p-3">
            {sideTab === 'notebook' && (
              <DetectiveNotebook
                gameState={gameState}
                player={notebookPlayer}
                onChangeMark={handleChangeMark}
                onChangeNote={handleChangeNote}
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
          onCancel={() => setScreen(gameState ? 'playing' : 'title')}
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

      {activeAuditQuestion && (
        <AuditChallengeModal
          question={activeAuditQuestion.question}
          onComplete={handleAuditComplete}
          onSkip={() => setActiveAuditQuestion(null)}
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
          onSubmit={hypothesisModal === 'suggestion' ? handleSubmitSuggestion : handleSubmitAccusation}
        />
      )}

      {screen === 'playing' && gameState && (gameState.phase === 'refuting' || gameState.phase === 'showing_refutation') && (
        <RefutationModal
          state={gameState}
          onChooseCard={handleRefutationChoice}
          onDismissReveal={handleDismissReveal}
        />
      )}

      {screen === 'playing' && gameState && gameState.phase === 'gameover' && (
        <GameOverModal
          state={gameState}
          onNewGame={() => {
            clearSavedGame();
            setSavedGame(null);
            setScreen('setup');
          }}
          onBackToTitle={() => {
            clearSavedGame();
            setSavedGame(null);
            setScreen('title');
          }}
        />
      )}
    </div>
  );
}
