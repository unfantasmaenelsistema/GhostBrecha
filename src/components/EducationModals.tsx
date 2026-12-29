import { AlertTriangle, CheckCircle2, Radar, ShieldCheck, X, XCircle } from 'lucide-react';
import { AUDIT_QUESTIONS } from '../game/auditData';
import { CARD_MAP, ROOM_MAP } from '../game/data';
import { CARD_DOSSIERS } from '../game/education';
import { ActiveAudit, CardId } from '../game/types';
import { CardIcon } from './CardVisuals';
import { focusDialog } from './focusDialog';

export function DossierModal({
  cardId,
  onClose,
}: {
  cardId: CardId;
  onClose: () => void;
}) {
  const card = CARD_MAP[cardId];
  const dossier = CARD_DOSSIERS[cardId];

  const categoryLabel =
    card.category === 'suspect'
      ? 'Sospechoso'
      : card.category === 'vector'
        ? 'Vector de Ataque'
        : 'Estancia';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      tabIndex={-1}
      ref={focusDialog}
      aria-modal="true"
      aria-labelledby="dossier-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-sky-400/40 bg-[#0d1524] p-6 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-700/70 pb-3">
          <div className="flex items-center gap-3">
            <CardIcon cardId={cardId} className="h-11 w-11 shrink-0" />
            <div>
              <div className="font-mono text-[11px] text-sky-300">
                Ficha didáctica · {categoryLabel} · {card.code}
              </div>
              <h2 id="dossier-modal-title" className="font-display text-2xl font-bold text-slate-100">
                {card.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            aria-label="Cerrar ficha didáctica"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 text-sm">
          <div className="rounded-lg border border-slate-800 bg-[#09111d] p-3">
            <div className="mb-1 text-xs font-semibold text-slate-300">Cómo funciona</div>
            <p className="leading-relaxed text-slate-200">{dossier.summary}</p>
          </div>

          <div className="rounded-lg border border-amber-500/30 bg-amber-950/15 p-3">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Riesgo real</span>
            </div>
            <p className="leading-relaxed text-amber-100/90">{dossier.risk}</p>
          </div>

          <div className="rounded-lg border border-rose-500/30 bg-rose-950/15 p-3">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-rose-300">
              <Radar className="h-3.5 w-3.5" />
              <span>Indicador de compromiso (IoC)</span>
            </div>
            <p className="leading-relaxed text-rose-100/90">{dossier.ioc}</p>
          </div>

          <div className="rounded-lg border border-emerald-500/35 bg-emerald-950/20 p-3">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Mitigación Blue Team</span>
            </div>
            <p className="leading-relaxed text-emerald-100/90">{dossier.mitigation}</p>
          </div>
        </div>

        <div className="mt-5 flex justify-end border-t border-slate-700/70 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-500"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}

export function AuditChallengeModal({
  audit,
  onAnswer,
  onClose,
}: {
  audit: ActiveAudit;
  onAnswer: (optionIndex: number) => void;
  onClose: () => void;
}) {
  const question = AUDIT_QUESTIONS.find((q) => q.id === audit.questionId)!;
  const selectedIndex = audit.selected;
  const room = ROOM_MAP[question.roomId];
  const answered = selectedIndex !== null;
  const isCorrect = selectedIndex === question.correctIndex;

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      tabIndex={-1}
      ref={focusDialog}
      aria-modal="true"
      aria-labelledby="audit-quiz-title"
    >
      <div className="w-full max-w-xl rounded-xl border border-amber-500/45 bg-[#0d1524] p-6 shadow-2xl">
        <div className="mb-3 flex items-start justify-between gap-3 border-b border-slate-700/70 pb-3">
          <div>
            <div className="font-mono text-[11px] text-amber-300">
              Pista de Auditoría · {room.shortName} · Nivel {question.difficulty === 'basico' ? 'básico' : question.difficulty}
            </div>
            <h2 id="audit-quiz-title" className="mt-0.5 font-display text-2xl font-bold text-slate-100">
              Control rápido de ciberseguridad
            </h2>
          </div>
          {!answered && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-200 whitespace-nowrap"
            >
              Omitir
            </button>
          )}
        </div>

        <p className="mb-4 text-sm leading-relaxed text-slate-200">{question.question}</p>

        <div className="space-y-2">
          {audit.order.map((idx, position) => {
            const opt = question.options[idx];
            const isPicked = selectedIndex === idx;
            const isRightOption = idx === question.correctIndex;
            let btnStyle =
              'border-slate-700 bg-[#09111d] text-slate-200 hover:border-sky-400/60 hover:bg-[#0f1b2e]';
            if (answered) {
              if (isRightOption) {
                btnStyle = 'border-emerald-500 bg-emerald-950/35 text-emerald-100';
              } else if (isPicked) {
                btnStyle = 'border-rose-500 bg-rose-950/35 text-rose-100';
              } else {
                btnStyle = 'border-slate-800 bg-[#09111d]/60 text-slate-500';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => onAnswer(idx)}
                className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${btnStyle}`}
              >
                <span className="font-mono text-xs text-slate-400 shrink-0">
                  {String.fromCharCode(65 + position)}.
                </span>
                <span className="flex-1">{opt}</span>
                {answered && isRightOption && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                )}
                {answered && isPicked && !isRightOption && (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            className={`mt-4 rounded-lg border p-3 text-xs leading-relaxed ${
              isCorrect
                ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-100'
                : 'border-amber-500/40 bg-amber-950/20 text-amber-100'
            }`}
          >
            <div className="mb-1 font-semibold">
              {isCorrect
                ? 'Respuesta correcta · Has ganado +1 al movimiento en tu próxima tirada'
                : 'No es esa · Así funciona en la práctica'}
            </div>
            <p>{question.explanation}</p>
          </div>
        )}

        <div className="mt-5 flex justify-end border-t border-slate-700/70 pt-3">
          {answered ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-500"
            >
              Continuar turno
            </button>
          ) : (
            <span className="text-xs text-slate-500">
              Acertar otorga +1 casilla en tu próxima tirada de dados.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
