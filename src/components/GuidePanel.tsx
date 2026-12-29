import { useMemo, useState } from 'react';
import { Award, BookMarked, FileText, Lock, Search } from 'lucide-react';
import { ALL_CARDS } from '../game/data';
import { ACHIEVEMENTS, GLOSSARY_TERMS } from '../game/education';
import { AchievementId, CardId } from '../game/types';
import { CardIcon } from './CardVisuals';

type GuideSection = 'glossary' | 'dossiers' | 'badges';

export function GuidePanel({
  unlockedAchievements,
  onOpenDossier,
  onGlossaryConsult,
}: {
  unlockedAchievements: AchievementId[];
  onOpenDossier: (cardId: CardId) => void;
  onGlossaryConsult: () => void;
}) {
  const [section, setSection] = useState<GuideSection>('glossary');
  const [query, setQuery] = useState('');

  const filteredTerms = useMemo(() => {
    const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const q = norm(query.trim());
    if (!q) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      (t) =>
        norm(t.term).includes(q) ||
        norm(t.definition).includes(q) ||
        norm(t.category).includes(q)
    );
  }, [query]);

  return (
    <div className="flex h-full flex-col">
      {/* Sub-navigation segmented buttons */}
      <div className="mb-2.5 grid grid-cols-3 gap-1 rounded-md border border-slate-800 bg-[#09111d] p-0.5">
        <button
          type="button"
          onClick={() => {
            setSection('glossary');
            onGlossaryConsult();
          }}
          className={`flex items-center justify-center gap-1 rounded py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
            section === 'glossary' ? 'bg-sky-600/30 text-sky-200' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookMarked className="h-3 w-3" />
          <span>Glosario</span>
        </button>
        <button
          type="button"
          onClick={() => setSection('dossiers')}
          className={`flex items-center justify-center gap-1 rounded py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
            section === 'dossiers' ? 'bg-sky-600/30 text-sky-200' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="h-3 w-3" />
          <span>Fichas (21)</span>
        </button>
        <button
          type="button"
          onClick={() => setSection('badges')}
          className={`flex items-center justify-center gap-1 rounded py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
            section === 'badges' ? 'bg-sky-600/30 text-sky-200' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Award className="h-3 w-3" />
          <span className="tabular-nums">
            Logros {unlockedAchievements.length}/{ACHIEVEMENTS.length}
          </span>
        </button>
      </div>

      {/* Content */}
      {section === 'glossary' && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.length === 1) onGlossaryConsult();
              }}
              placeholder="Buscar término (SIEM, Zero-Day...)"
              aria-label="Buscar en glosario de ciberseguridad"
              className="w-full rounded-md border border-slate-700/80 bg-[#09111d] py-1.5 pl-8 pr-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>
          <div className="cyber-scroll flex-1 space-y-2 overflow-y-auto pr-1">
            {filteredTerms.map((item) => (
              <div
                key={item.term}
                className="rounded-md border border-slate-800/80 bg-[#0d1624]/80 p-2.5 text-xs"
              >
                <div className="mb-0.5 flex items-center justify-between gap-2">
                  <span className="font-semibold text-sky-200">{item.term}</span>
                  <span className="font-mono text-[10px] text-slate-500">{item.category}</span>
                </div>
                <p className="leading-snug text-slate-300">{item.definition}</p>
                <p className="mt-1 text-[11px] text-slate-400">Ej.: {item.example}</p>
              </div>
            ))}
            {filteredTerms.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-500">
                No se encontraron términos para «{query}».
              </p>
            )}
          </div>
        </div>
      )}

      {section === 'dossiers' && (
        <div className="cyber-scroll flex-1 space-y-1.5 overflow-y-auto pr-1">
          <p className="mb-2 text-[11px] text-slate-400">
            Pulsa cualquier elemento para abrir su ficha técnica y mitigaciones Blue Team.
          </p>
          {ALL_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onOpenDossier(card.id)}
              className="flex w-full items-center gap-2.5 rounded-md border border-slate-800/80 bg-[#0d1624]/80 px-2.5 py-2 text-left transition-colors hover:border-sky-400/50 hover:bg-[#101c2f]"
            >
              <CardIcon cardId={card.id} className="h-6 w-6 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium text-slate-100">{card.name}</div>
                <div className="font-mono text-[10px] text-slate-400">
                  {card.category === 'suspect' ? 'Sospechoso' : card.category === 'vector' ? 'Vector' : 'Estancia'} · {card.code}
                </div>
              </div>
              <FileText className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            </button>
          ))}
        </div>
      )}

      {section === 'badges' && (
        <div className="cyber-scroll flex-1 space-y-2 overflow-y-auto pr-1">
          <p className="mb-1 text-[11px] text-slate-400">
            Medallas de aprendizaje guardadas en este navegador.
          </p>
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`flex items-start gap-2.5 rounded-md border p-2.5 ${
                  unlocked
                    ? 'border-amber-500/45 bg-amber-950/20'
                    : 'border-slate-800 bg-[#0d1624]/60 opacity-70'
                }`}
              >
                {unlocked ? (
                  <Award className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                ) : (
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                )}
                <div className="min-w-0 flex-1">
                  <div className={`text-xs font-semibold ${unlocked ? 'text-amber-200' : 'text-slate-400'}`}>
                    {ach.title}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-400">{ach.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
