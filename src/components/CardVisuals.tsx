import { CARD_MAP, ROOM_MAP, SUSPECT_MAP, VECTOR_MAP } from '../game/data';
import { CardId, RoomId, SuspectId, VectorId } from '../game/types';

export function SuspectIcon({ id, className = 'w-6 h-6' }: { id: SuspectId; className?: string }) {
  const s = SUSPECT_MAP[id];
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16" fill="#0f172a" stroke={s.color} strokeWidth="2.2" />
      <circle cx="18" cy="13.5" r="5.5" fill={s.color} fillOpacity="0.9" />
      <path
        d="M8.5 28.2C9.8 22.8 13.5 20.5 18 20.5C22.5 20.5 26.2 22.8 27.5 28.2"
        stroke={s.color}
        strokeWidth="2.4"
        strokeLinecap="round"
        fill={s.color}
        fillOpacity="0.28"
      />
      {/* Subtle cyber badge detail per suspect */}
      {id === 'vera' && <path d="M12 10L24 10" stroke="#fff1f2" strokeWidth="1.5" strokeLinecap="round" />}
      {id === 'blas' && <path d="M13 8.5L18 6L23 8.5" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />}
      {id === 'nora' && <rect x="14.5" y="11.5" width="7" height="3.2" rx="1" stroke="#0f172a" strokeWidth="1.2" fill="#94a3b8" />}
      {id === 'teo' && <path d="M14 25H22M18 22.5V27.5" stroke="#d1fae5" strokeWidth="1.4" strokeLinecap="round" />}
      {id === 'olga' && <path d="M18 21L21.5 22.5V25.5C21.5 27.2 19.9 28.4 18 29C16.1 28.4 14.5 27.2 14.5 25.5V22.5L18 21Z" stroke="#eff6ff" strokeWidth="1.2" />}
      {id === 'iris' && <circle cx="18" cy="13.5" r="2.2" stroke="#faf5ff" strokeWidth="1.2" />}
    </svg>
  );
}

export function VectorIcon({ id, className = 'w-6 h-6' }: { id: VectorId; className?: string }) {
  const accent = VECTOR_MAP[id].accent ?? '#38bdf8';
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="6" fill="#0f172a" stroke={accent} strokeWidth="1.8" strokeOpacity="0.85" />
      {id === 'badusb' && (
        <>
          <rect x="13" y="15" width="10" height="13" rx="2" stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.2" />
          <rect x="14.5" y="8.5" width="7" height="6.5" rx="0.8" stroke={accent} strokeWidth="1.8" />
          <path d="M16.5 11.2V12.5M19.5 11.2V12.5M16 21H20" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {id === 'phishing' && (
        <>
          <rect x="7.5" y="11" width="21" height="14" rx="2" stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.16" />
          <path d="M8.5 12L18 19.5L27.5 12" stroke={accent} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23.5 9V16C23.5 17.7 22.1 19 20.4 19" stroke="#ffe4e6" strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      {id === 'zeroday' && (
        <>
          <circle cx="18" cy="18" r="8.5" stroke={accent} strokeWidth="1.8" strokeDasharray="3 2" fill={accent} fillOpacity="0.14" />
          <path d="M19.5 9L13.5 19H18L16.5 27L22.5 17H18L19.5 9Z" fill={accent} stroke="#e0f2fe" strokeWidth="1" strokeLinejoin="round" />
        </>
      )}
      {id === 'ransomware' && (
        <>
          <rect x="11" y="16" width="14" height="11" rx="2.2" stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.22" />
          <path d="M13.5 16V12.8C13.5 10.1 15.5 8 18 8C20.5 8 22.5 10.1 22.5 12.8V16" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="18" cy="21.2" r="1.6" fill="#fecaca" />
        </>
      )}
      {id === 'sqli' && (
        <>
          <ellipse cx="18" cy="11.5" rx="8" ry="3.2" stroke={accent} strokeWidth="1.9" fill={accent} fillOpacity="0.2" />
          <path d="M10 11.5V23.5C10 25.3 13.6 26.8 18 26.8C22.4 26.8 26 25.3 26 23.5V11.5" stroke={accent} strokeWidth="1.9" />
          <path d="M10 17.5C10 19.3 13.6 20.8 18 20.8C22.4 20.8 26 19.3 26 17.5" stroke={accent} strokeWidth="1.6" />
        </>
      )}
      {id === 'sniffer' && (
        <>
          <path d="M9.5 24.5C9.5 17 13.3 12 18 12C22.7 12 26.5 17 26.5 24.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M13.5 24.5C13.5 19.8 15.5 16.8 18 16.8C20.5 16.8 22.5 19.8 22.5 24.5" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="18" cy="24" r="2.2" fill={accent} />
        </>
      )}
    </svg>
  );
}

export function RoomIcon({ id, className = 'w-6 h-6' }: { id: RoomId; className?: string }) {
  const accent = '#7dd3fc';
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="6" fill="#0f172a" stroke={accent} strokeWidth="1.6" strokeOpacity="0.65" />
      {id === 'cpd' && (
        <>
          <rect x="10" y="8" width="16" height="6" rx="1" stroke="#38bdf8" strokeWidth="1.6" fill="#38bdf8" fillOpacity="0.18" />
          <rect x="10" y="15.5" width="16" height="6" rx="1" stroke="#38bdf8" strokeWidth="1.6" />
          <rect x="10" y="23" width="16" height="5" rx="1" stroke="#38bdf8" strokeWidth="1.6" />
          <circle cx="13.2" cy="11" r="1" fill="#38bdf8" />
          <circle cx="13.2" cy="18.5" r="1" fill="#10b981" />
        </>
      )}
      {id === 'soc' && (
        <>
          <rect x="7.5" y="9" width="21" height="14" rx="1.8" stroke="#10b981" strokeWidth="1.8" fill="#10b981" fillOpacity="0.14" />
          <path d="M10.5 17L14 14L17 18.5L21 12.5L25.5 16" stroke="#34d399" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 26.5H23M18 23V26.5" stroke="#10b981" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {id === 'ceo' && (
        <>
          <rect x="8.5" y="18" width="19" height="8" rx="1.5" stroke="#f59e0b" strokeWidth="1.8" fill="#f59e0b" fillOpacity="0.16" />
          <circle cx="18" cy="11.5" r="3.2" stroke="#fcd34d" strokeWidth="1.7" />
          <path d="M13 18C13.8 15.5 15.7 14.5 18 14.5C20.3 14.5 22.2 15.5 23 18" stroke="#f59e0b" strokeWidth="1.7" />
        </>
      )}
      {id === 'redes' && (
        <>
          <circle cx="18" cy="11" r="2.8" stroke="#38bdf8" strokeWidth="1.7" fill="#38bdf8" fillOpacity="0.2" />
          <circle cx="10.5" cy="24" r="2.8" stroke="#38bdf8" strokeWidth="1.7" />
          <circle cx="25.5" cy="24" r="2.8" stroke="#38bdf8" strokeWidth="1.7" />
          <path d="M16.2 13.4L12.1 21.4M19.8 13.4L23.9 21.4M13.3 24H22.7" stroke="#7dd3fc" strokeWidth="1.6" />
        </>
      )}
      {id === 'backups' && (
        <>
          <path d="M11.5 22.5H24.5C26.4 22.5 28 20.9 28 19C28 17.3 26.7 15.8 25 15.6C24.4 12.1 21.4 9.5 17.8 9.5C14.1 9.5 11.1 12.2 10.6 15.8C8.9 16.2 7.8 17.6 7.8 19.3C7.8 21.1 9.4 22.5 11.5 22.5Z" stroke="#2dd4bf" strokeWidth="1.8" fill="#2dd4bf" fillOpacity="0.16" />
          <path d="M18 15.5V26M14.8 23.2L18 26.5L21.2 23.2" stroke="#99f6e4" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {id === 'juntas' && (
        <>
          <rect x="9" y="13" width="18" height="10" rx="4" stroke="#a78bfa" strokeWidth="1.8" fill="#a78bfa" fillOpacity="0.18" />
          <circle cx="12" cy="9.5" r="1.6" fill="#c4b5fd" />
          <circle cx="18" cy="9.5" r="1.6" fill="#c4b5fd" />
          <circle cx="24" cy="9.5" r="1.6" fill="#c4b5fd" />
          <circle cx="12" cy="26.5" r="1.6" fill="#c4b5fd" />
          <circle cx="18" cy="26.5" r="1.6" fill="#c4b5fd" />
          <circle cx="24" cy="26.5" r="1.6" fill="#c4b5fd" />
        </>
      )}
      {id === 'laboratorio' && (
        <>
          <path d="M14 9H22M16 9V15L10.5 24.5C9.9 25.6 10.7 27 12 27H24C25.3 27 26.1 25.6 25.5 24.5L20 15V9" stroke="#c084fc" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="#c084fc" fillOpacity="0.15" />
          <circle cx="17.5" cy="22" r="1.4" fill="#e9d5ff" />
          <circle cx="21" cy="23.5" r="1" fill="#e9d5ff" />
        </>
      )}
      {id === 'cafeteria' && (
        <>
          <path d="M10 15H22V21.5C22 24 20 26 17.5 26H14.5C12 26 10 24 10 21.5V15Z" stroke="#fb923c" strokeWidth="1.8" fill="#fb923c" fillOpacity="0.18" />
          <path d="M22 17H24.2C25.5 17 26.5 18 26.5 19.3C26.5 20.6 25.5 21.6 24.2 21.6H22" stroke="#fb923c" strokeWidth="1.7" />
          <path d="M13 11C13 9.5 14 9.5 14 8M17.5 11C17.5 9.5 18.5 9.5 18.5 8" stroke="#fed7aa" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
      {id === 'recepcion' && (
        <>
          <rect x="11" y="9" width="14" height="18" rx="1.6" stroke="#34d399" strokeWidth="1.8" fill="#34d399" fillOpacity="0.16" />
          <circle cx="18" cy="15.5" r="2.6" stroke="#a7f3d0" strokeWidth="1.5" />
          <path d="M14.2 22.8H21.8" stroke="#a7f3d0" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function CardIcon({ cardId, className = 'w-6 h-6' }: { cardId: CardId; className?: string }) {
  const card = CARD_MAP[cardId];
  if (card.category === 'suspect') return <SuspectIcon id={cardId as SuspectId} className={className} />;
  if (card.category === 'vector') return <VectorIcon id={cardId as VectorId} className={className} />;
  return <RoomIcon id={cardId as RoomId} className={className} />;
}

const CATEGORY_META = {
  suspect: { label: 'Sospechoso', shortLabel: 'Sospechoso', border: 'border-rose-500/45', accentText: 'text-rose-300', bg: 'from-[#1a1524] to-[#0e1624]' },
  vector: { label: 'Vector de Ataque', shortLabel: 'Vector', border: 'border-amber-500/45', accentText: 'text-amber-300', bg: 'from-[#1a1c21] to-[#0d1522]' },
  room: { label: 'Estancia', shortLabel: 'Estancia', border: 'border-sky-500/45', accentText: 'text-sky-300', bg: 'from-[#0f1d30] to-[#0a1320]' },
};

export function ClueCard({
  cardId,
  size = 'md',
  selectable = false,
  selected = false,
  onClick,
  revealAnim = false,
}: {
  cardId: CardId;
  size?: 'sm' | 'md' | 'lg';
  selectable?: boolean;
  selected?: boolean;
  onClick?: () => void;
  revealAnim?: boolean;
}) {
  const card = CARD_MAP[cardId];
  const meta = CATEGORY_META[card.category];
  const isSuspect = card.category === 'suspect';
  const suspectColor = isSuspect ? SUSPECT_MAP[cardId as SuspectId].color : undefined;
  const room = card.category === 'room' ? ROOM_MAP[cardId as RoomId] : undefined;

  const dims =
    size === 'sm'
      ? 'w-full p-2.5 gap-2'
      : size === 'lg'
        ? 'w-48 h-64 p-4 flex-col justify-between text-center'
        : 'w-40 h-52 p-3 flex-col justify-between text-center';

  const iconSize = size === 'sm' ? 'w-8 h-8 shrink-0' : size === 'lg' ? 'w-16 h-16 mx-auto' : 'w-12 h-12 mx-auto';

  const baseClass = `relative flex rounded-lg border bg-gradient-to-b ${meta.bg} transition-all duration-150 ${dims} ${
    selected
      ? 'border-amber-400 ring-2 ring-amber-400/50 -translate-y-0.5'
      : selectable
        ? `${meta.border} hover:border-sky-300 hover:-translate-y-0.5 cursor-pointer`
        : meta.border
  } ${revealAnim ? 'animate-card-reveal' : ''}`;

  const content =
    size === 'sm' ? (
      <>
        <CardIcon cardId={cardId} className={iconSize} />
        <div className="min-w-0 flex-1 text-left">
          <div className={`hidden text-[11px] font-medium tracking-wide sm:block ${meta.accentText}`}>{meta.label}</div>
          <div className="text-sm leading-tight font-semibold text-slate-100">{card.name}</div>
          <div className="truncate text-xs text-slate-400">{card.subtitle}</div>
        </div>
      </>
    ) : (
      <>
        <div className="flex w-full items-center justify-between gap-1 text-[10px] font-mono text-slate-400">
          <span className={`${meta.accentText} whitespace-nowrap shrink-0`}>{meta.shortLabel}</span>
          <span className="whitespace-nowrap shrink-0">{card.code}</span>
        </div>
        <div className="my-auto flex flex-col items-center gap-2">
          <CardIcon cardId={cardId} className={iconSize} />
          {isSuspect && suspectColor && (
            <div className="h-1 w-10 rounded-full" style={{ backgroundColor: suspectColor }} />
          )}
        </div>
        <div className="border-t border-slate-700/60 pt-2">
          <div className="font-display text-lg font-bold leading-tight text-slate-100">
            {card.shortName}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400 line-clamp-1">
            {room?.secretPassageTo ? 'Conducto técnico' : card.subtitle}
          </div>
        </div>
      </>
    );

  if (selectable && onClick) {
    return (
      <button type="button" onClick={onClick} className={`${baseClass} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400`}>
        {content}
      </button>
    );
  }
  return <div className={baseClass}>{content}</div>;
}

export function DiceFace({ value, rolling = false }: { value: number; rolling?: boolean }) {
  const pips: Record<number, [number, number][]> = {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[28, 28], [50, 50], [72, 72]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
    6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
  };
  const coords = pips[value] ?? pips[1];

  return (
    <div
      className={`relative h-12 w-12 rounded-lg border border-sky-400/50 bg-[#0b1320] shadow-inner ${
        rolling ? 'animate-dice-tumble' : ''
      }`}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <rect x="4" y="4" width="92" height="92" rx="16" fill="#132035" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="3" />
        {coords.map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="9" fill="#f8fafc" />
        ))}
      </svg>
    </div>
  );
}
