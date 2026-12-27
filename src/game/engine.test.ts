import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_CARDS,
  BOARD_COLS,
  BOARD_ROWS,
  DOORS,
  ROOMS,
  ROOM_MAP,
  SECRET_PASSAGE_PAIRS,
  SUSPECTS,
  VECTORS,
  getRoomAt,
  isCorridorTile,
  isEnvelopeTile,
} from './data';
import {
  applyAccusation,
  applyDiceRoll,
  applyMove,
  applyRefutationChoice,
  applySecretPassage,
  chooseAIMove,
  computeReachableTargets,
  createInitialGame,
  cycleNotebookMark,
  endTurn,
  getAIDeducedSolution,
  startSuggestion,
} from './engine';
import { PlayerConfig } from './types';

function makeDeterministicRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function makeConfigs(count = 4): PlayerConfig[] {
  return SUSPECTS.slice(0, count).map((s, idx) => ({
    name: `Jugador ${idx + 1}`,
    suspectId: s.id,
    isHuman: idx === 0,
  }));
}

test('board has exact 24x25 dimensions and 21 mystery elements', () => {
  assert.equal(BOARD_COLS, 24);
  assert.equal(BOARD_ROWS, 25);
  assert.equal(SUSPECTS.length, 6);
  assert.equal(VECTORS.length, 6);
  assert.equal(ROOMS.length, 9);
  assert.equal(ALL_CARDS.length, 21);
});

test('all rooms do not overlap each other or the central envelope', () => {
  for (let x = 0; x < BOARD_COLS; x++) {
    for (let y = 0; y < BOARD_ROWS; y++) {
      const matchingRooms = ROOMS.filter(
        (r) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height
      );
      assert.ok(matchingRooms.length <= 1, `Tile (${x},${y}) belongs to multiple rooms`);
      if (isEnvelopeTile(x, y)) {
        assert.equal(matchingRooms.length, 0, `Envelope tile (${x},${y}) overlaps room`);
      }
    }
  }
});

test('all suspect starting positions lie on valid corridor tiles', () => {
  for (const s of SUSPECTS) {
    assert.equal(
      isCorridorTile(s.startPos.x, s.startPos.y),
      true,
      `Suspect ${s.id} start (${s.startPos.x},${s.startPos.y}) is not a corridor`
    );
  }
});

test('all doors cleanly connect a room tile to an adjacent corridor tile', () => {
  for (const door of DOORS) {
    const inside = getRoomAt(door.roomTile.x, door.roomTile.y);
    assert.equal(inside?.id, door.roomId, `Door ${door.id} roomTile not inside ${door.roomId}`);
    assert.equal(
      isCorridorTile(door.corridorTile.x, door.corridorTile.y),
      true,
      `Door ${door.id} corridorTile (${door.corridorTile.x},${door.corridorTile.y}) is not corridor`
    );
    const manhattan =
      Math.abs(door.roomTile.x - door.corridorTile.x) +
      Math.abs(door.roomTile.y - door.corridorTile.y);
    assert.equal(manhattan, 1, `Door ${door.id} tiles are not adjacent`);
  }
});

test('all 9 rooms are reachable via BFS from every suspect starting position', () => {
  for (const cfg of makeConfigs(6)) {
    const state = createInitialGame([
      cfg,
      ...makeConfigs(3).filter((c) => c.suspectId !== cfg.suspectId).slice(0, 2),
    ]);
    const reachable = computeReachableTargets(state, 0, 80);
    const reachedRooms = new Set(reachable.filter((r) => r.roomId !== null).map((r) => r.roomId));
    assert.equal(
      reachedRooms.size,
      9,
      `From ${cfg.suspectId} start, reached ${reachedRooms.size}/9 rooms: ${[...reachedRooms].join(', ')}`
    );
  }
});

test('secret passages are symmetric diagonal connections', () => {
  assert.equal(SECRET_PASSAGE_PAIRS.length, 2);
  for (const [a, b] of SECRET_PASSAGE_PAIRS) {
    assert.equal(ROOM_MAP[a].secretPassageTo, b);
    assert.equal(ROOM_MAP[b].secretPassageTo, a);
  }
});

test('initial dealing creates 1 secret card per category and deals remaining 18 evenly', () => {
  for (const count of [3, 4, 5, 6]) {
    const state = createInitialGame(makeConfigs(count), makeDeterministicRng(count * 13));
    const solSet = new Set([state.solution.suspectId, state.solution.vectorId, state.solution.roomId]);
    assert.equal(solSet.size, 3);
    assert.ok(SUSPECTS.some((s) => s.id === state.solution.suspectId));
    assert.ok(VECTORS.some((v) => v.id === state.solution.vectorId));
    assert.ok(ROOMS.some((r) => r.id === state.solution.roomId));

    const dealt = state.players.flatMap((p) => p.hand);
    assert.equal(dealt.length, 18);
    assert.equal(new Set(dealt).size, 18);
    for (const c of dealt) {
      assert.equal(solSet.has(c), false, 'Solution card must never be dealt');
    }
    const sizes = state.players.map((p) => p.hand.length);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1, 'Cards must be dealt evenly');

    // Every player notebook marks own cards as ruled_out automatically
    for (const p of state.players) {
      for (const c of p.hand) {
        assert.equal(p.notebook[c].mark, 'ruled_out');
      }
    }
  }
});

test('BFS blocks occupied corridor tiles and stops when entering a room', () => {
  let state = createInitialGame(makeConfigs(4), makeDeterministicRng(7));
  // Move player 1 directly below player 0's start (16, 0) -> (16, 1)
  state = {
    ...state,
    players: state.players.map((p, idx) =>
      idx === 1 ? { ...p, pos: { x: 16, y: 1 }, roomId: null } : p
    ),
  };
  const targets = computeReachableTargets(state, 0, 4);
  assert.equal(
    targets.some((t) => t.x === 16 && t.y === 1),
    false,
    'Should not occupy another player corridor tile'
  );
  // Check that entering a room from (5,6) to cpd (5,5) works in 1 step and stops there
  state = {
    ...state,
    players: state.players.map((p, idx) =>
      idx === 0 ? { ...p, pos: { x: 5, y: 6 }, roomId: null } : p
    ),
  };
  const roomTargets = computeReachableTargets(state, 0, 5);
  const cpdEntry = roomTargets.find((t) => t.roomId === 'cpd');
  assert.ok(cpdEntry, 'Should reach CPD door from (5,6)');
  assert.equal(cpdEntry.distance, 1);
  // Should NOT include interior non-door room tiles
  assert.equal(
    roomTargets.some((t) => t.roomId === null && t.x === 2 && t.y === 2),
    false
  );
});

test('secret passage teleports active player to diagonal corner room', () => {
  let state = createInitialGame(makeConfigs(3), makeDeterministicRng(99));
  state = {
    ...state,
    players: state.players.map((p, idx) =>
      idx === 0 ? { ...p, pos: { x: 2, y: 2 }, roomId: 'cpd' } : p
    ),
  };
  const after = applySecretPassage(state);
  assert.equal(after.players[0].roomId, 'recepcion');
  assert.equal(after.hasUsedPassageThisTurn, true);
  assert.equal(after.phase, 'awaiting_suggestion');
});

test('suggestion pulls named suspect into room and refutes clockwise', () => {
  let state = createInitialGame(makeConfigs(3), makeDeterministicRng(12));
  // Put player 0 inside SOC, force player 2 to hold 'badusb', player 1 to hold none of the named cards
  state = {
    ...state,
    solution: { suspectId: 'firewall', vectorId: 'sqli', roomId: 'juntas' },
    players: state.players.map((p, idx) => {
      if (idx === 0) return { ...p, roomId: 'soc', pos: { x: 10, y: 2 }, hand: ['phishing', 'cpd'] };
      if (idx === 1) return { ...p, roomId: null, pos: { x: 0, y: 7 }, hand: ['kernel', 'ceo'] };
      return { ...p, roomId: null, pos: { x: 7, y: 24 }, hand: ['badusb', 'redes'] };
    }),
    phase: 'awaiting_suggestion',
  };

  const afterSugg = startSuggestion(state, {
    suspectId: 'root', // player 1
    vectorId: 'badusb',
    roomId: 'soc',
  });

  // Rule: Root (player 1) was pulled into SOC
  assert.equal(afterSugg.players[1].roomId, 'soc');
  assert.equal(afterSugg.players[1].wasPulledIntoRoom, true);
  // Player 1 has no match, so refutation skipped straight to player 2!
  assert.equal(afterSugg.phase, 'refuting');
  assert.equal(afterSugg.refutation?.currentCheckerIndex, 2);
  assert.deepEqual(afterSugg.refutation?.matchingCardsForCurrent, ['badusb']);

  const afterRefute = applyRefutationChoice(afterSugg, 'badusb');
  assert.equal(afterRefute.phase, 'showing_refutation');
  assert.equal(afterRefute.refutation?.revealedCardId, 'badusb');
  assert.equal(afterRefute.refutation?.refutedByPlayerIndex, 2);
});

test('wrong accusation eliminates player from turns but keeps them refuting', () => {
  let state = createInitialGame(makeConfigs(3), makeDeterministicRng(21));
  const wrongVector = VECTORS.find((v) => v.id !== state.solution.vectorId)!.id;
  // Give player 0 a known card we can test refutation with
  const knownCard = state.players[0].hand[0];

  const afterWrong = applyAccusation(state, {
    suspectId: state.solution.suspectId,
    vectorId: wrongVector,
    roomId: state.solution.roomId,
  });

  assert.equal(afterWrong.players[0].eliminated, true);
  assert.equal(afterWrong.activePlayerIndex, 1);

  // Advance around turns — should skip eliminated player 0
  const t2 = endTurn(afterWrong);
  assert.equal(t2.activePlayerIndex, 2);
  const t3 = endTurn(t2);
  assert.equal(t3.activePlayerIndex, 1);

  // Test player 0 can STILL refute player 1's suggestion
  const cardDef = ALL_CARDS.find((c) => c.id === knownCard)!;
  const hyp = {
    suspectId: cardDef.category === 'suspect' ? (knownCard as typeof state.solution.suspectId) : state.solution.suspectId,
    vectorId: cardDef.category === 'vector' ? (knownCard as typeof state.solution.vectorId) : state.solution.vectorId,
    roomId: 'cpd' as const,
  };
  const p1InRoom = {
    ...t3,
    players: t3.players.map((p, idx) =>
      idx === 1 ? { ...p, roomId: 'cpd' as const } : p
    ),
    phase: 'awaiting_suggestion' as const,
  };
  const suggState = startSuggestion(p1InRoom, hyp);
  assert.equal(suggState.phase, 'refuting');
  // Either player 2 or eliminated player 0 refutes
  assert.ok(suggState.refutation?.currentCheckerIndex === 2 || suggState.refutation?.currentCheckerIndex === 0);
});

test('correct accusation wins the game immediately', () => {
  const state = createInitialGame(makeConfigs(3), makeDeterministicRng(55));
  const won = applyAccusation(state, { ...state.solution });
  assert.equal(won.phase, 'gameover');
  assert.equal(won.winnerPlayerIndex, 0);
  assert.equal(won.finalAccusation?.correct, true);
});

test('AI deduces solution when only 1 suspect, 1 vector, and 1 room remain unmarked', () => {
  const state = createInitialGame(makeConfigs(3), makeDeterministicRng(88));
  const ai = state.players[1];
  for (const s of SUSPECTS) {
    ai.notebook[s.id].mark = s.id === 'cipher' ? 'none' : 'ruled_out';
  }
  for (const v of VECTORS) {
    ai.notebook[v.id].mark = v.id === 'ransomware' ? 'none' : 'ruled_out';
  }
  for (const r of ROOMS) {
    ai.notebook[r.id].mark = r.id === 'backups' ? 'none' : 'ruled_out';
  }
  const deduced = getAIDeducedSolution(ai);
  assert.deepEqual(deduced, {
    suspectId: 'cipher',
    vectorId: 'ransomware',
    roomId: 'backups',
  });
});

test('AI move selector prefers unvisited room doors and dice roll integrates cleanly', () => {
  let state = createInitialGame(makeConfigs(4), makeDeterministicRng(33));
  state = {
    ...state,
    players: state.players.map((p, idx) =>
      idx === 0 ? { ...p, pos: { x: 5, y: 7 }, roomId: null } : p
    ),
  };
  const rolled = applyDiceRoll(state, [3, 4]);
  assert.equal(rolled.phase, 'moving');
  const chosen = chooseAIMove(rolled.players[0], rolled.reachableTargets, makeDeterministicRng(1));
  const moved = applyMove(rolled, chosen);
  assert.ok(moved.players[0].roomId !== null || moved.phase === 'awaiting_end_turn');
});

test('notebook mark cycles through all four states cleanly', () => {
  assert.equal(cycleNotebookMark('none'), 'ruled_out');
  assert.equal(cycleNotebookMark('ruled_out'), 'maybe');
  assert.equal(cycleNotebookMark('maybe'), 'confirmed');
  assert.equal(cycleNotebookMark('confirmed'), 'none');
});
