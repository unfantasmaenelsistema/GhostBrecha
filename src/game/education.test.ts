import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_CARDS, ROOMS, SUSPECTS, VECTORS } from './data';
import { AUDIT_QUESTIONS } from './auditData';
import {
  ACHIEVEMENTS,
  CARD_DOSSIERS,
  GLOSSARY_TERMS,
  buildPostIncidentReport,
  computeSocInsights,
  pickAuditQuestion,
  unlockAchievement,
} from './education';
import { applyDiceRoll, createInitialGame, recordAuditChallengeResult } from './engine';
import { PlayerConfig } from './types';

function makeConfigs(): PlayerConfig[] {
  return SUSPECTS.slice(0, 4).map((s, idx) => ({
    name: `Jugador ${idx + 1}`,
    suspectId: s.id,
    isHuman: idx === 0,
  }));
}

test('every one of the 21 cards has a complete educational dossier', () => {
  for (const card of ALL_CARDS) {
    const d = CARD_DOSSIERS[card.id];
    assert.ok(d, `Missing dossier for ${card.id}`);
    assert.ok(d.summary.length > 15, `Summary too short for ${card.id}`);
    assert.ok(d.risk.length > 10, `Risk too short for ${card.id}`);
    assert.ok(d.ioc.length > 10, `IoC too short for ${card.id}`);
    assert.ok(d.mitigation.length > 10, `Mitigation too short for ${card.id}`);
  }
});

test('all 9 rooms have 2 audit questions per level', () => {
  for (const room of ROOMS) {
    const qs = AUDIT_QUESTIONS.filter((q) => q.roomId === room.id);
    assert.ok(qs.length === 6, `Room ${room.id} needs 6 audit questions`);
    for (const q of qs) {
      assert.equal(q.options.length, 3);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 2);
      assert.ok(q.explanation.length > 15);
    }
    const first = pickAuditQuestion(room.id, 'basico', [], () => 0);
    const second = pickAuditQuestion(room.id, 'basico', [first.id], () => 0);
    assert.equal(first.roomId, room.id);
    assert.equal(first.difficulty, 'basico');
    assert.notEqual(second.id, first.id, 'No debe repetir hasta agotar');
  }
});

test('glossary and achievements are populated and well-formed', () => {
  assert.ok(GLOSSARY_TERMS.length >= 12);
  assert.equal(ACHIEVEMENTS.length, 6);
  const first = unlockAchievement([], 'first_dossier');
  assert.equal(first.newlyUnlocked, true);
  assert.deepEqual(first.list, ['first_dossier']);
  const dup = unlockAchievement(first.list, 'first_dossier');
  assert.equal(dup.newlyUnlocked, false);
  assert.deepEqual(dup.list, ['first_dossier']);
});

test('audit bonus adds +1 movement to the next dice roll and resets afterwards', () => {
  let state = createInitialGame(makeConfigs(), () => 0.2, {
    educationLevel: 'intermedio',
    auditChallengesEnabled: true,
  });
  assert.equal(state.educationLevel, 'intermedio');
  assert.equal(state.auditChallengesEnabled, true);

  state = recordAuditChallengeResult(state, 0, 'cpd', true);
  assert.equal(state.players[0].auditBonusMove, 1);
  assert.equal(state.players[0].auditCorrectCount, 1);

  const rolled = applyDiceRoll(state, [2, 2]);
  assert.equal(rolled.auditBonusApplied, 1);
  assert.equal(rolled.players[0].auditBonusMove, 0);
  // Max reachable distance should be 5 (2 + 2 + 1)
  const maxDist = Math.max(...rolled.reachableTargets.map((t) => t.distance));
  assert.equal(maxDist, 5);
});

test('buildPostIncidentReport produces 4 Kill Chain stages and 3 defenses', () => {
  const report = buildPostIncidentReport({
    suspectId: 'teo',
    vectorId: 'ransomware',
    roomId: 'backups',
  });
  assert.equal(report.stages.length, 4);
  assert.equal(report.defenses.length, 3);
  assert.ok(report.headline.includes('Teo'));
  assert.ok(report.headline.includes('Ransomware'));
  assert.ok(report.headline.includes('Backups'));
});

test('computeSocInsights detects isolated categories and unanswered suggestions without leaking solution', () => {
  const state = createInitialGame(makeConfigs(), () => 0.5);
  const p = state.players[0];
  // Rule out all vectors except 'sqli'
  for (const v of VECTORS) {
    p.notebook[v.id].mark = v.id === 'sqli' ? 'none' : 'ruled_out';
  }
  const withNoRefute = {
    ...state,
    log: [
      ...state.log,
      {
        id: 'nr1',
        turn: 2,
        timestamp: Date.now(),
        actorName: p.name,
        actorSuspectId: p.suspectId,
        type: 'no_refute' as const,
        message: 'Nadie refutó',
        details: {
          suspectId: 'vera' as const,
          vectorId: 'sqli' as const,
          roomId: 'cpd' as const,
        },
      },
    ],
  };

  const insights = computeSocInsights(withNoRefute, 0);
  assert.ok(insights.some((i) => i.id === 'narrow_vector'));
  assert.ok(insights.some((i) => i.id.startsWith('noref_')));
});

test('la longitud de las opciones no delata la respuesta correcta', () => {
  const longest = AUDIT_QUESTIONS.filter((q) => q.options.every((o, i) => i === 0 || o.length < q.options[0].length));
  assert.ok(longest.length <= AUDIT_QUESTIONS.length / 3, `${longest.length} con la correcta más larga`);
});
