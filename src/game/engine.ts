import {
  ALL_CARDS,
  BOARD_COLS,
  BOARD_ROWS,
  CARD_MAP,
  DOORS,
  ROOMS,
  ROOM_MAP,
  SUSPECTS,
  SUSPECT_MAP,
  VECTORS,
  VECTOR_MAP,
  getDoorsAtCorridor,
  getDoorsForRoom,
  getTokenSlotForRoom,
  isCorridorTile,
} from './data';
import {
  CardId,
  EducationLevel,
  GameState,
  GridPos,
  Hypothesis,
  LogEntry,
  NotebookMark,
  Player,
  PlayerConfig,
  PlayerNotebook,
  ReachableDestination,
  RoomId,
  SuspectId,
  VectorId,
} from './types';

export const STORAGE_KEY = 'cibercluedo_save_v1';
export const SAVE_VERSION = 1;

function makeId(prefix = 'evt'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyNotebook(): PlayerNotebook {
  const notebook = {} as PlayerNotebook;
  for (const card of ALL_CARDS) {
    notebook[card.id] = { mark: 'none', note: '' };
  }
  return notebook;
}

export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function rollTwoDice(rng: () => number = Math.random): [number, number] {
  const d1 = Math.floor(rng() * 6) + 1;
  const d2 = Math.floor(rng() * 6) + 1;
  return [d1, d2];
}

export function createInitialGame(
  configs: PlayerConfig[],
  rng: () => number = Math.random,
  options?: {
    educationLevel?: EducationLevel;
    auditChallengesEnabled?: boolean;
  }
): GameState {
  if (configs.length < 3 || configs.length > 6) {
    throw new Error('Se requieren entre 3 y 6 jugadores.');
  }

  // Ensure unique suspects
  const usedSuspects = new Set<SuspectId>();
  for (const cfg of configs) {
    if (usedSuspects.has(cfg.suspectId)) {
      throw new Error(`Sospechoso duplicado: ${cfg.suspectId}`);
    }
    usedSuspects.add(cfg.suspectId);
  }

  // Pick secret solution (1 suspect, 1 vector, 1 room)
  const solutionSuspect = shuffle(SUSPECTS, rng)[0].id;
  const solutionVector = shuffle(VECTORS, rng)[0].id;
  const solutionRoom = shuffle(ROOMS, rng)[0].id;
  const solution: Hypothesis = {
    suspectId: solutionSuspect,
    vectorId: solutionVector,
    roomId: solutionRoom,
  };

  // Remaining 18 cards shuffled and dealt evenly
  const remainingCards: CardId[] = shuffle(
    ALL_CARDS.map((c) => c.id).filter(
      (id) => id !== solutionSuspect && id !== solutionVector && id !== solutionRoom
    ),
    rng
  );

  const players: Player[] = configs.map((cfg, index) => {
    const suspect = SUSPECT_MAP[cfg.suspectId];
    const notebook = createEmptyNotebook();
    return {
      id: `player_${index}`,
      index,
      name: cfg.name.trim() || suspect.name,
      suspectId: cfg.suspectId,
      isHuman: cfg.isHuman,
      hand: [],
      pos: { ...suspect.startPos },
      roomId: null,
      eliminated: false,
      notebook,
      wasPulledIntoRoom: false,
      visitedRooms: [],
      auditBonusMove: 0,
      auditCorrectCount: 0,
      auditAnsweredCount: 0,
    };
  });

  remainingCards.forEach((cardId, idx) => {
    const targetPlayer = players[idx % players.length];
    targetPlayer.hand.push(cardId);
    targetPlayer.notebook[cardId] = {
      mark: 'ruled_out',
      note: 'En mi mano',
    };
  });

  const now = Date.now();
  const initialLog: LogEntry[] = [
    {
      id: makeId('sys'),
      turn: 1,
      timestamp: now,
      actorName: 'Archivo Cifrado',
      actorSuspectId: players[0].suspectId,
      type: 'system',
      message: `Brecha detectada. ${players.length} investigadores en activo. Las 18 pistas restantes han sido repartidas.`,
    },
  ];

  return {
    version: SAVE_VERSION,
    turnNumber: 1,
    activePlayerIndex: 0,
    players,
    solution,
    phase: 'awaiting_roll',
    dice: null,
    reachableTargets: [],
    hasUsedPassageThisTurn: false,
    hasSuggestedThisTurn: false,
    refutation: null,
    winnerPlayerIndex: null,
    finalAccusation: null,
    log: initialLog,
    educationLevel: options?.educationLevel ?? 'basico',
    auditChallengesEnabled: options?.auditChallengesEnabled ?? true,
    auditBonusApplied: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function getOccupiedCorridorSet(state: GameState, excludePlayerIndex: number): Set<string> {
  const occupied = new Set<string>();
  state.players.forEach((p, idx) => {
    if (idx === excludePlayerIndex) return;
    if (p.roomId !== null) return; // Players in rooms don't block corridors
    occupied.add(`${p.pos.x},${p.pos.y}`);
  });
  return occupied;
}

/**
 * Computes all valid BFS destinations reachable within `maxSteps` from player's current position.
 * - Entering a room immediately stops movement (cost is distance to corridorTile + 1 step into door).
 * - Walls and other players in corridors block movement.
 * - Exact or fewer steps are allowed so gameplay is snappy and accessible (matching prompt requirement).
 */
export function computeReachableTargets(
  state: GameState,
  playerIndex: number,
  maxSteps: number
): ReachableDestination[] {
  const player = state.players[playerIndex];
  if (!player || maxSteps <= 0) return [];

  const occupied = getOccupiedCorridorSet(state, playerIndex);
  const visitedDist = new Map<string, number>();
  const parentMap = new Map<string, GridPos | null>();
  const queue: { pos: GridPos; dist: number; path: GridPos[] }[] = [];

  const startRoomId = player.roomId;

  if (startRoomId !== null) {
    // Exiting a room: step 1 goes directly onto any unoccupied door corridor tile
    const doors = getDoorsForRoom(startRoomId);
    for (const door of doors) {
      const key = `${door.corridorTile.x},${door.corridorTile.y}`;
      if (!isCorridorTile(door.corridorTile.x, door.corridorTile.y)) continue;
      if (occupied.has(key)) continue;
      if (!visitedDist.has(key)) {
        visitedDist.set(key, 1);
        parentMap.set(key, null);
        queue.push({
          pos: { ...door.corridorTile },
          dist: 1,
          path: [{ ...door.corridorTile }],
        });
      }
    }
  } else {
    const startKey = `${player.pos.x},${player.pos.y}`;
    visitedDist.set(startKey, 0);
    queue.push({
      pos: { ...player.pos },
      dist: 0,
      path: [{ ...player.pos }],
    });
  }

  const corridorDestinations: ReachableDestination[] = [];
  const roomBest = new Map<RoomId, ReachableDestination>();

  const dirs: GridPos[] = [
    { x: 0, y: -1 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
  ];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const { pos, dist, path } = current;

    // Can stop on this corridor tile (distance 1..maxSteps)
    if (dist >= 1 && dist <= maxSteps) {
      corridorDestinations.push({
        x: pos.x,
        y: pos.y,
        distance: dist,
        roomId: null,
        path,
      });
    }

    // Can enter adjacent room via door if we have at least 1 step remaining
    if (dist < maxSteps) {
      const adjDoors = getDoorsAtCorridor(pos.x, pos.y);
      for (const door of adjDoors) {
        // Cannot re-enter the same room we just exited on the very same turn
        if (door.roomId === startRoomId && dist <= 1) continue;
        // Allow re-entering a different room (or same room only if exited earlier? Better: never re-enter start room)
        if (door.roomId === startRoomId) continue;

        const enterDist = dist + 1;
        const existing = roomBest.get(door.roomId);
        if (!existing || enterDist < existing.distance) {
          const slot = getTokenSlotForRoom(door.roomId, playerIndex);
          roomBest.set(door.roomId, {
            x: door.roomTile.x,
            y: door.roomTile.y,
            distance: enterDist,
            roomId: door.roomId,
            path: [...path, slot],
          });
        }
      }
    }

    // Continue exploring corridor neighbors
    if (dist < maxSteps) {
      for (const d of dirs) {
        const nx = pos.x + d.x;
        const ny = pos.y + d.y;
        if (nx < 0 || nx >= BOARD_COLS || ny < 0 || ny >= BOARD_ROWS) continue;
        if (!isCorridorTile(nx, ny)) continue;
        const nKey = `${nx},${ny}`;
        if (occupied.has(nKey)) continue;
        const nextDist = dist + 1;
        const prev = visitedDist.get(nKey);
        if (prev === undefined || nextDist < prev) {
          visitedDist.set(nKey, nextDist);
          queue.push({
            pos: { x: nx, y: ny },
            dist: nextDist,
            path: [...path, { x: nx, y: ny }],
          });
        }
      }
    }
  }

  return [...corridorDestinations, ...Array.from(roomBest.values())];
}

export function getFreeRoomSlot(state: GameState, roomId: RoomId, preferredIndex: number): GridPos {
  const room = ROOM_MAP[roomId];
  const taken = new Set(
    state.players
      .filter((p) => p.roomId === roomId && p.index !== preferredIndex)
      .map((p) => `${p.pos.x},${p.pos.y}`)
  );
  for (let i = 0; i < room.tokenSlots.length; i++) {
    const slot = room.tokenSlots[(preferredIndex + i) % room.tokenSlots.length];
    if (!taken.has(`${slot.x},${slot.y}`)) {
      return { ...slot };
    }
  }
  return { ...room.tokenSlots[preferredIndex % room.tokenSlots.length] };
}

export function applyDiceRoll(state: GameState, dice: [number, number]): GameState {
  const active = state.players[state.activePlayerIndex];
  const bonus = active.auditBonusMove ?? 0;
  const total = dice[0] + dice[1] + bonus;
  const reachable = computeReachableTargets(state, state.activePlayerIndex, total);
  const players =
    bonus > 0
      ? state.players.map((p, idx) =>
          idx === state.activePlayerIndex ? { ...p, auditBonusMove: 0 } : p
        )
      : state.players;

  const bonusText = bonus > 0 ? ` (+${bonus} bonus de auditoría = ${total})` : ` = ${total}`;
  const logEntry: LogEntry = {
    id: makeId('roll'),
    turn: state.turnNumber,
    timestamp: Date.now(),
    actorName: active.name,
    actorSuspectId: active.suspectId,
    type: 'roll',
    message: `${active.name} tiró los dados: ${dice[0]} + ${dice[1]}${bonusText}.`,
    details: { dice },
  };

  if (reachable.length === 0) {
    // Completely boxed in! Allow suggesting if in room, else end turn
    const canSuggest = active.roomId !== null && !state.hasSuggestedThisTurn;
    return {
      ...state,
      players,
      dice,
      auditBonusApplied: bonus,
      reachableTargets: [],
      phase: canSuggest ? 'awaiting_suggestion' : 'awaiting_end_turn',
      log: [
        ...state.log,
        logEntry,
        {
          id: makeId('sys'),
          turn: state.turnNumber,
          timestamp: Date.now(),
          actorName: active.name,
          actorSuspectId: active.suspectId,
          type: 'system',
          message: `${active.name} está bloqueado y no tiene casillas disponibles.`,
        },
      ],
      updatedAt: Date.now(),
    };
  }

  return {
    ...state,
    players,
    dice,
    auditBonusApplied: bonus,
    reachableTargets: reachable,
    phase: 'moving',
    log: [...state.log, logEntry],
    updatedAt: Date.now(),
  };
}

export function applyMove(state: GameState, target: ReachableDestination): GameState {
  const active = state.players[state.activePlayerIndex];
  const players = state.players.map((p, idx) => {
    if (idx !== state.activePlayerIndex) return p;
    if (target.roomId !== null) {
      const slot = getFreeRoomSlot(state, target.roomId, idx);
      const prevVisited = p.visitedRooms ?? [];
      const visitedRooms = prevVisited.includes(target.roomId)
        ? prevVisited
        : [...prevVisited, target.roomId];
      return {
        ...p,
        pos: slot,
        roomId: target.roomId,
        wasPulledIntoRoom: false,
        visitedRooms,
      };
    }
    return {
      ...p,
      pos: { x: target.x, y: target.y },
      roomId: null,
      wasPulledIntoRoom: false,
    };
  });

  const message =
    target.roomId !== null
      ? `${active.name} entró en ${ROOM_MAP[target.roomId].name}.`
      : `${active.name} avanzó ${target.distance} ${target.distance === 1 ? 'casilla' : 'casillas'} por el pasillo.`;

  const logEntry: LogEntry = {
    id: makeId('move'),
    turn: state.turnNumber,
    timestamp: Date.now(),
    actorName: active.name,
    actorSuspectId: active.suspectId,
    type: 'move',
    message,
    details: target.roomId ? { roomId: target.roomId } : undefined,
  };

  return {
    ...state,
    players,
    reachableTargets: [],
    phase: target.roomId !== null ? 'awaiting_suggestion' : 'awaiting_end_turn',
    log: [...state.log, logEntry],
    updatedAt: Date.now(),
  };
}

export function applySecretPassage(state: GameState): GameState {
  const active = state.players[state.activePlayerIndex];
  if (!active.roomId) return state;
  const currentRoom = ROOM_MAP[active.roomId];
  if (!currentRoom.secretPassageTo) return state;

  const destRoomId = currentRoom.secretPassageTo;
  const destRoom = ROOM_MAP[destRoomId];
  const players = state.players.map((p, idx) => {
    if (idx !== state.activePlayerIndex) return p;
    const prevVisited = p.visitedRooms ?? [];
    const visitedRooms = prevVisited.includes(destRoomId)
      ? prevVisited
      : [...prevVisited, destRoomId];
    return {
      ...p,
      pos: getFreeRoomSlot(state, destRoomId, idx),
      roomId: destRoomId,
      wasPulledIntoRoom: false,
      visitedRooms,
    };
  });

  const logEntry: LogEntry = {
    id: makeId('pass'),
    turn: state.turnNumber,
    timestamp: Date.now(),
    actorName: active.name,
    actorSuspectId: active.suspectId,
    type: 'passage',
    message: `${active.name} usó el pasadizo secreto: ${currentRoom.shortName} → ${destRoom.shortName}.`,
    details: { roomId: destRoomId },
  };

  return {
    ...state,
    players,
    dice: null,
    auditBonusApplied: 0,
    reachableTargets: [],
    hasUsedPassageThisTurn: true,
    phase: 'awaiting_suggestion',
    log: [...state.log, logEntry],
    updatedAt: Date.now(),
  };
}

export function recordAuditChallengeResult(
  state: GameState,
  playerIndex: number,
  roomId: RoomId,
  correct: boolean
): GameState {
  const target = state.players[playerIndex];
  if (!target) return state;

  const players = state.players.map((p, idx) => {
    if (idx !== playerIndex) return p;
    const prevVisited = p.visitedRooms ?? [];
    const visitedRooms = prevVisited.includes(roomId) ? prevVisited : [...prevVisited, roomId];
    return {
      ...p,
      visitedRooms,
      auditAnsweredCount: (p.auditAnsweredCount ?? 0) + 1,
      auditCorrectCount: (p.auditCorrectCount ?? 0) + (correct ? 1 : 0),
      auditBonusMove: (p.auditBonusMove ?? 0) + (correct ? 1 : 0),
    };
  });

  const logEntry: LogEntry = {
    id: makeId('audit'),
    turn: state.turnNumber,
    timestamp: Date.now(),
    actorName: target.name,
    actorSuspectId: target.suspectId,
    type: 'system',
    message: correct
      ? `${target.name} superó la Pista de Auditoría en ${ROOM_MAP[roomId].shortName} (+1 movimiento en su próxima tirada).`
      : `${target.name} revisó la Pista de Auditoría en ${ROOM_MAP[roomId].shortName}.`,
  };

  return {
    ...state,
    players,
    log: [...state.log, logEntry],
    updatedAt: Date.now(),
  };
}

/**
 * Formulates a suggestion (hypothesis), pulls the named suspect token into that room,
 * and begins the clockwise refutation sequence.
 */
export function startSuggestion(state: GameState, hypothesis: Hypothesis): GameState {
  const active = state.players[state.activePlayerIndex];
  if (active.roomId !== hypothesis.roomId) return state;

  // Rule: Pull named suspect into the room (if played by someone in the game)
  let pulledLog: LogEntry | null = null;
  const nextPlayers = state.players.map((p, idx) => {
    if (p.suspectId === hypothesis.suspectId && p.roomId !== hypothesis.roomId) {
      pulledLog = {
        id: makeId('pull'),
        turn: state.turnNumber,
        timestamp: Date.now(),
        actorName: p.name,
        actorSuspectId: p.suspectId,
        type: 'system',
        message: `${SUSPECT_MAP[hypothesis.suspectId].name} fue convocado a ${ROOM_MAP[hypothesis.roomId].shortName}.`,
      };
      return {
        ...p,
        pos: getFreeRoomSlot(state, hypothesis.roomId, idx),
        roomId: hypothesis.roomId,
        wasPulledIntoRoom: true,
      };
    }
    return p;
  });

  const suggLog: LogEntry = {
    id: makeId('sugg'),
    turn: state.turnNumber,
    timestamp: Date.now(),
    actorName: active.name,
    actorSuspectId: active.suspectId,
    type: 'suggestion',
    message: `${active.name} sospecha: ${SUSPECT_MAP[hypothesis.suspectId].name} · ${VECTOR_MAP[hypothesis.vectorId].name} · ${ROOM_MAP[hypothesis.roomId].shortName}.`,
    details: { ...hypothesis },
  };

  const logs = pulledLog ? [...state.log, suggLog, pulledLog] : [...state.log, suggLog];

  const baseState: GameState = {
    ...state,
    players: nextPlayers,
    hasSuggestedThisTurn: true,
    log: logs,
    updatedAt: Date.now(),
  };

  return advanceRefutationStep(baseState, {
    hypothesis,
    originPlayerIndex: state.activePlayerIndex,
    currentCheckerIndex: state.activePlayerIndex,
    checkedPlayerIndices: [],
    matchingCardsForCurrent: [],
    needsPrivacyHandoff: false,
    refutedByPlayerIndex: null,
    revealedCardId: null,
    noOneRefuted: false,
  });
}

export function getMatchingCards(hand: CardId[], hypothesis: Hypothesis): CardId[] {
  const targets = new Set<CardId>([
    hypothesis.suspectId,
    hypothesis.vectorId,
    hypothesis.roomId,
  ]);
  return hand.filter((cardId) => targets.has(cardId));
}

export function advanceRefutationStep(
  state: GameState,
  refState: NonNullable<GameState['refutation']>
): GameState {
  const count = state.players.length;
  let nextIdx = (refState.currentCheckerIndex + 1) % count;

  while (nextIdx !== refState.originPlayerIndex) {
    const checker = state.players[nextIdx];
    const matches = getMatchingCards(checker.hand, refState.hypothesis);
    const checked = [...refState.checkedPlayerIndices, nextIdx];

    if (matches.length > 0) {
      const originIsHuman = state.players[refState.originPlayerIndex].isHuman;
      const multipleHumans = state.players.filter((p) => p.isHuman).length > 1;
      const needsPrivacyHandoff = checker.isHuman && (multipleHumans || !originIsHuman);

      return {
        ...state,
        phase: 'refuting',
        refutation: {
          ...refState,
          currentCheckerIndex: nextIdx,
          checkedPlayerIndices: checked,
          matchingCardsForCurrent: matches,
          needsPrivacyHandoff,
        },
        updatedAt: Date.now(),
      };
    }

    // No match: record silently (no card held by checker), continue clockwise
    refState = {
      ...refState,
      currentCheckerIndex: nextIdx,
      checkedPlayerIndices: checked,
      matchingCardsForCurrent: [],
    };
    nextIdx = (nextIdx + 1) % count;
  }

  // Nobody could refute!
  const active = state.players[refState.originPlayerIndex];
  const noRefLog: LogEntry = {
    id: makeId('noref'),
    turn: state.turnNumber,
    timestamp: Date.now(),
    actorName: active.name,
    actorSuspectId: active.suspectId,
    type: 'no_refute',
    message: `Nadie pudo refutar la sospecha de ${active.name}.`,
    details: { ...refState.hypothesis },
  };

  return {
    ...state,
    phase: 'showing_refutation',
    refutation: {
      ...refState,
      currentCheckerIndex: nextIdx,
      matchingCardsForCurrent: [],
      needsPrivacyHandoff: false,
      refutedByPlayerIndex: null,
      revealedCardId: null,
      noOneRefuted: true,
    },
    log: [...state.log, noRefLog],
    updatedAt: Date.now(),
  };
}

export function applyRefutationChoice(state: GameState, chosenCardId: CardId): GameState {
  if (!state.refutation) return state;
  const ref = state.refutation;
  const refuter = state.players[ref.currentCheckerIndex];
  const origin = state.players[ref.originPlayerIndex];

  if (!ref.matchingCardsForCurrent.includes(chosenCardId)) {
    return state;
  }

  // Auto-update AI notebook when an AI receives a refutation
  const players = state.players.map((p, idx) => {
    if (idx !== ref.originPlayerIndex) return p;
    if (!p.isHuman) {
      return {
        ...p,
        notebook: {
          ...p.notebook,
          [chosenCardId]: {
            mark: 'ruled_out',
            note: `Mostrada por ${refuter.name}`,
          },
        },
      };
    }
    return p;
  });

  const refuteLog: LogEntry = {
    id: makeId('ref'),
    turn: state.turnNumber,
    timestamp: Date.now(),
    actorName: refuter.name,
    actorSuspectId: refuter.suspectId,
    type: 'refute',
    message: `${refuter.name} refutó la sospecha y mostró una carta en secreto a ${origin.name}.`,
    details: {
      refuterName: refuter.name,
      refuterSuspectId: refuter.suspectId,
    },
  };

  const multipleHumans = state.players.filter((p) => p.isHuman).length > 1;
  const needsPrivacyHandoff = origin.isHuman && multipleHumans;

  return {
    ...state,
    players,
    phase: 'showing_refutation',
    refutation: {
      ...ref,
      refutedByPlayerIndex: ref.currentCheckerIndex,
      revealedCardId: chosenCardId,
      needsPrivacyHandoff,
    },
    log: [...state.log, refuteLog],
    updatedAt: Date.now(),
  };
}

export function dismissRefutationReveal(state: GameState): GameState {
  return {
    ...state,
    refutation: null,
    phase: 'awaiting_end_turn',
    updatedAt: Date.now(),
  };
}

export function applyAccusation(state: GameState, hypothesis: Hypothesis): GameState {
  const active = state.players[state.activePlayerIndex];
  const correct =
    hypothesis.suspectId === state.solution.suspectId &&
    hypothesis.vectorId === state.solution.vectorId &&
    hypothesis.roomId === state.solution.roomId;

  const accLog: LogEntry = {
    id: makeId('acc'),
    turn: state.turnNumber,
    timestamp: Date.now(),
    actorName: active.name,
    actorSuspectId: active.suspectId,
    type: 'accusation',
    message: `${active.name} lanzó una Acusación Final: ${SUSPECT_MAP[hypothesis.suspectId].name} · ${VECTOR_MAP[hypothesis.vectorId].name} · ${ROOM_MAP[hypothesis.roomId].shortName}.`,
    details: { ...hypothesis },
  };

  if (correct) {
    const winLog: LogEntry = {
      id: makeId('win'),
      turn: state.turnNumber,
      timestamp: Date.now(),
      actorName: active.name,
      actorSuspectId: active.suspectId,
      type: 'victory',
      message: `¡Caso resuelto! ${active.name} descubrió la brecha exacta.`,
    };
    return {
      ...state,
      phase: 'gameover',
      winnerPlayerIndex: state.activePlayerIndex,
      finalAccusation: {
        playerIndex: state.activePlayerIndex,
        hypothesis,
        correct: true,
      },
      reachableTargets: [],
      refutation: null,
      log: [...state.log, accLog, winLog],
      updatedAt: Date.now(),
    };
  }

  // Wrong accusation: player is eliminated from moving & winning, still refutes
  const players = state.players.map((p, idx) =>
    idx === state.activePlayerIndex ? { ...p, eliminated: true } : p
  );

  const elimLog: LogEntry = {
    id: makeId('elim'),
    turn: state.turnNumber,
    timestamp: Date.now(),
    actorName: active.name,
    actorSuspectId: active.suspectId,
    type: 'elimination',
    message: `Acusación incorrecta. ${active.name} queda eliminado de la investigación, pero seguirá mostrando cartas para refutar.`,
  };

  const remainingActive = players.filter((p) => !p.eliminated);
  if (remainingActive.length === 0) {
    return {
      ...state,
      players,
      phase: 'gameover',
      winnerPlayerIndex: null,
      finalAccusation: {
        playerIndex: state.activePlayerIndex,
        hypothesis,
        correct: false,
      },
      reachableTargets: [],
      refutation: null,
      log: [...state.log, accLog, elimLog, {
        id: makeId('sys'),
        turn: state.turnNumber,
        timestamp: Date.now(),
        actorName: 'Archivo Cifrado',
        actorSuspectId: active.suspectId,
        type: 'system',
        message: 'Todos los investigadores han sido eliminados. La brecha permanece sin resolver.',
      }],
      updatedAt: Date.now(),
    };
  }

  const nextState: GameState = {
    ...state,
    players,
    finalAccusation: {
      playerIndex: state.activePlayerIndex,
      hypothesis,
      correct: false,
    },
    reachableTargets: [],
    refutation: null,
    log: [...state.log, accLog, elimLog],
    updatedAt: Date.now(),
  };

  return endTurn(nextState);
}

export function endTurn(state: GameState): GameState {
  if (state.phase === 'gameover') return state;
  const count = state.players.length;
  let nextIdx = (state.activePlayerIndex + 1) % count;
  let guard = 0;

  while (state.players[nextIdx].eliminated && guard < count) {
    nextIdx = (nextIdx + 1) % count;
    guard++;
  }

  if (state.players[nextIdx].eliminated) {
    return { ...state, phase: 'gameover', updatedAt: Date.now() };
  }

  return {
    ...state,
    activePlayerIndex: nextIdx,
    turnNumber: state.turnNumber + 1,
    phase: 'awaiting_roll',
    dice: null,
    reachableTargets: [],
    hasUsedPassageThisTurn: false,
    hasSuggestedThisTurn: false,
    refutation: null,
    updatedAt: Date.now(),
  };
}

export function cycleNotebookMark(current: NotebookMark): NotebookMark {
  switch (current) {
    case 'none':
      return 'ruled_out';
    case 'ruled_out':
      return 'maybe';
    case 'maybe':
      return 'confirmed';
    case 'confirmed':
    default:
      return 'none';
  }
}

export function updatePlayerNotebook(
  state: GameState,
  playerIndex: number,
  cardId: CardId,
  patch: Partial<{ mark: NotebookMark; note: string }>
): GameState {
  const players = state.players.map((p, idx) => {
    if (idx !== playerIndex) return p;
    const prev = p.notebook[cardId];
    return {
      ...p,
      notebook: {
        ...p.notebook,
        [cardId]: {
          mark: patch.mark ?? prev.mark,
          note: patch.note ?? prev.note,
        },
      },
    };
  });
  return { ...state, players, updatedAt: Date.now() };
}

// =====================================
// AI / CPU Deduction & Strategy Helpers
// =====================================

export function getAIUnknowns(player: Player): {
  suspects: SuspectId[];
  vectors: VectorId[];
  rooms: RoomId[];
} {
  const suspects = SUSPECTS.map((s) => s.id).filter(
    (id) => player.notebook[id].mark !== 'ruled_out'
  );
  const vectors = VECTORS.map((v) => v.id).filter(
    (id) => player.notebook[id].mark !== 'ruled_out'
  );
  const rooms = ROOMS.map((r) => r.id).filter(
    (id) => player.notebook[id].mark !== 'ruled_out'
  );
  return { suspects, vectors, rooms };
}

export function getAIDeducedSolution(player: Player): Hypothesis | null {
  const { suspects, vectors, rooms } = getAIUnknowns(player);
  if (suspects.length === 1 && vectors.length === 1 && rooms.length === 1) {
    return {
      suspectId: suspects[0],
      vectorId: vectors[0],
      roomId: rooms[0],
    };
  }
  return null;
}

export function chooseAIHypothesis(player: Player, roomId: RoomId, rng: () => number = Math.random): Hypothesis {
  const { suspects, vectors } = getAIUnknowns(player);
  const suspectPool = suspects.length > 0 ? suspects : SUSPECTS.map((s) => s.id);
  const vectorPool = vectors.length > 0 ? vectors : VECTORS.map((v) => v.id);
  return {
    suspectId: suspectPool[Math.floor(rng() * suspectPool.length)],
    vectorId: vectorPool[Math.floor(rng() * vectorPool.length)],
    roomId,
  };
}

export function chooseAIRefutationCard(matchingCards: CardId[], rng: () => number = Math.random): CardId {
  return matchingCards[Math.floor(rng() * matchingCards.length)];
}

/**
 * Estimates Manhattan distance from a corridor tile to the nearest door of any target room.
 */
function distanceToClosestUnknownRoom(pos: GridPos, targetRooms: RoomId[]): number {
  const doors = DOORS.filter((d) => targetRooms.includes(d.roomId));
  const pool = doors.length > 0 ? doors : DOORS;
  let best = Infinity;
  for (const d of pool) {
    const dist = Math.abs(pos.x - d.corridorTile.x) + Math.abs(pos.y - d.corridorTile.y);
    if (dist < best) best = dist;
  }
  return best;
}

export function shouldAIUseSecretPassage(player: Player): boolean {
  if (!player.roomId) return false;
  const room = ROOM_MAP[player.roomId];
  if (!room.secretPassageTo) return false;
  const { rooms } = getAIUnknowns(player);
  // Prefer teleporting if destination room is still unknown
  return rooms.includes(room.secretPassageTo);
}

export function chooseAIMove(
  player: Player,
  targets: ReachableDestination[],
  rng: () => number = Math.random
): ReachableDestination {
  const { rooms } = getAIUnknowns(player);
  const unknownRooms = rooms.length > 0 ? rooms : ROOMS.map((r) => r.id);

  // 1. Enter an unknown room if reachable
  const unknownRoomTargets = targets.filter((t) => t.roomId !== null && unknownRooms.includes(t.roomId));
  if (unknownRoomTargets.length > 0) {
    return unknownRoomTargets[Math.floor(rng() * unknownRoomTargets.length)];
  }

  // 2. Otherwise move to any reachable room ONLY if closer? Actually prefer corridor tile closest to an unknown room!
  const corridorTargets = targets.filter((t) => t.roomId === null);
  if (corridorTargets.length > 0) {
    corridorTargets.sort((a, b) => {
      const da = distanceToClosestUnknownRoom(a, unknownRooms);
      const db = distanceToClosestUnknownRoom(b, unknownRooms);
      if (da !== db) return da - db;
      return b.distance - a.distance; // Advance further when tied
    });
    return corridorTargets[0];
  }

  // 3. Fallback: pick any reachable target
  return targets[Math.floor(rng() * targets.length)];
}

export function getCardName(cardId: CardId): string {
  return CARD_MAP[cardId]?.name ?? cardId;
}

// =====================================
// LocalStorage Persistence
// =====================================

export function saveGameToStorage(state: GameState): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota or restricted context
  }
}

export function loadGameFromStorage(): GameState | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || parsed.version !== SAVE_VERSION || !Array.isArray(parsed.players)) {
      return null;
    }
    if (parsed.players.length < 3 || parsed.players.length > 6) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSavedGame(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
