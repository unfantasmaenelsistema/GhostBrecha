import React, { useMemo } from 'react';
import {
  BOARD_COLS,
  BOARD_ROWS,
  DOORS,
  ENVELOPE_RECT,
  ROOMS,
  ROOM_MAP,
  SUSPECT_MAP,
  getRoomAt,
  isCorridorTile,
} from '../game/data';
import { GameState, GridPos, ReachableDestination, RoomId, SuspectId } from '../game/types';

const TILE = 32;
const MARGIN = 24;
const SVG_W = BOARD_COLS * TILE + MARGIN * 2;
const SVG_H = BOARD_ROWS * TILE + MARGIN * 2;

const COL_LABELS = 'ABCDEFGHIJKLMNOPQRSTUVWX'.split('');

interface BlueprintBoardProps {
  gameState: GameState | null;
  animatedPos: { playerIndex: number; pos: GridPos } | null;
  onSelectTarget: (target: ReachableDestination) => void;
  onUseSecretPassage?: () => void;
  canClickPassage?: boolean;
  isTitleMode?: boolean;
}

function RoomBlueprintProps({ roomId, x, y, w, h }: { roomId: RoomId; x: number; y: number; w: number; h: number }) {
  const stroke = 'rgba(125, 211, 252, 0.22)';
  const fill = 'rgba(15, 23, 42, 0.45)';

  if (roomId === 'cpd') {
    // Server racks along top wall
    return (
      <g opacity={0.85} pointerEvents="none">
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={x + 62 + i * 44} y={y + 12} width={34} height={22} rx={2} fill={fill} stroke={stroke} strokeWidth={1.2} />
            <circle cx={x + 70 + i * 44} cy={y + 23} r={2} fill="#38bdf8" fillOpacity={0.7} />
            <line x1={x + 76 + i * 44} y1={y + 23} x2={x + 90 + i * 44} y2={y + 23} stroke={stroke} strokeWidth={1} />
          </g>
        ))}
        <rect x={x + 14} y={y + h - 38} width={64} height={22} rx={2} fill={fill} stroke={stroke} strokeWidth={1.2} />
      </g>
    );
  }
  if (roomId === 'soc') {
    // Curved SIEM monitoring console
    return (
      <g opacity={0.85} pointerEvents="none">
        <rect x={x + 28} y={y + 12} width={w - 56} height={18} rx={2} fill={fill} stroke="rgba(16, 185, 129, 0.35)" strokeWidth={1.2} />
        <path d={`M ${x + 36} ${y + 22} L ${x + 56} ${y + 17} L ${x + 76} ${y + 25} L ${x + 102} ${y + 15} L ${x + 130} ${y + 21}`} stroke="#10b981" strokeOpacity={0.5} strokeWidth={1.3} fill="none" />
        <ellipse cx={x + w / 2} cy={y + h / 2 + 26} rx={52} ry={22} fill={fill} stroke={stroke} strokeWidth={1.2} />
      </g>
    );
  }
  if (roomId === 'ceo') {
    return (
      <g opacity={0.85} pointerEvents="none">
        <rect x={x + 38} y={y + h / 2 + 8} width={w - 94} height={32} rx={3} fill={fill} stroke="rgba(245, 158, 11, 0.32)" strokeWidth={1.3} />
        <rect x={x + 56} y={y + h / 2 + 16} width={22} height={14} rx={1} fill="none" stroke="rgba(245, 158, 11, 0.25)" strokeWidth={1} />
        <circle cx={x + w / 2 - 8} cy={y + h / 2 - 6} r={10} fill={fill} stroke={stroke} strokeWidth={1.1} />
      </g>
    );
  }
  if (roomId === 'redes') {
    return (
      <g opacity={0.85} pointerEvents="none">
        {[0, 1, 2].map((i) => (
          <rect key={i} x={x + 18 + i * 56} y={y + 14} width={44} height={16} rx={2} fill={fill} stroke={stroke} strokeWidth={1.2} />
        ))}
        <path d={`M ${x + 40} ${y + 30} L ${x + 96} ${y + h - 24} L ${x + 152} ${y + 30}`} stroke="rgba(56, 189, 248, 0.16)" strokeWidth={1} strokeDasharray="3 3" fill="none" />
      </g>
    );
  }
  if (roomId === 'backups') {
    return (
      <g opacity={0.85} pointerEvents="none">
        {[0, 1].map((i) => (
          <rect key={i} x={x + 28 + i * 74} y={y + h - 28} width={54} height={16} rx={2} fill={fill} stroke="rgba(45, 212, 191, 0.3)" strokeWidth={1.2} />
        ))}
      </g>
    );
  }
  if (roomId === 'juntas') {
    return (
      <g opacity={0.85} pointerEvents="none">
        <rect x={x + 46} y={y + 52} width={w - 92} height={h - 104} rx={18} fill={fill} stroke="rgba(167, 139, 250, 0.3)" strokeWidth={1.3} />
        {[0, 1, 2].map((i) => (
          <React.Fragment key={i}>
            <circle cx={x + 34} cy={y + 74 + i * 38} r={6} fill={fill} stroke={stroke} strokeWidth={1} />
            <circle cx={x + w - 34} cy={y + 74 + i * 38} r={6} fill={fill} stroke={stroke} strokeWidth={1} />
          </React.Fragment>
        ))}
      </g>
    );
  }
  if (roomId === 'laboratorio') {
    return (
      <g opacity={0.85} pointerEvents="none">
        <rect x={x + 16} y={y + 14} width={96} height={20} rx={2} fill={fill} stroke="rgba(192, 132, 252, 0.3)" strokeWidth={1.2} />
        <circle cx={x + w - 34} cy={y + h - 38} r={14} fill={fill} stroke={stroke} strokeWidth={1.1} />
      </g>
    );
  }
  if (roomId === 'cafeteria') {
    return (
      <g opacity={0.85} pointerEvents="none">
        {[[52, 58], [w - 52, 58], [52, h - 52], [w - 52, h - 52]].map(([cx, cy], idx) => (
          <circle key={idx} cx={x + cx} cy={y + cy} r={18} fill={fill} stroke="rgba(251, 146, 60, 0.25)" strokeWidth={1.2} />
        ))}
      </g>
    );
  }
  // Recepcion
  return (
    <g opacity={0.85} pointerEvents="none">
      <path d={`M ${x + 26} ${y + 34} Q ${x + w / 2} ${y + 12} ${x + w - 26} ${y + 34}`} stroke="rgba(52, 211, 153, 0.35)" strokeWidth={5} strokeLinecap="round" fill="none" />
      <rect x={x + 26} y={y + h - 36} width={22} height={8} rx={2} fill={fill} stroke={stroke} strokeWidth={1} />
      <rect x={x + 60} y={y + h - 36} width={22} height={8} rx={2} fill={fill} stroke={stroke} strokeWidth={1} />
    </g>
  );
}

export function BlueprintBoard({
  gameState,
  animatedPos,
  onSelectTarget,
  onUseSecretPassage,
  canClickPassage = false,
  isTitleMode = false,
}: BlueprintBoardProps) {
  const activePlayer = gameState ? gameState.players[gameState.activePlayerIndex] : null;
  const activeRoomId = activePlayer?.roomId ?? null;

  const corridorTargets = useMemo(() => {
    const map = new Map<string, ReachableDestination>();
    if (!gameState || gameState.phase !== 'moving') return map;
    for (const t of gameState.reachableTargets) {
      if (t.roomId === null) {
        map.set(`${t.x},${t.y}`, t);
      }
    }
    return map;
  }, [gameState]);

  const roomTargets = useMemo(() => {
    const map = new Map<RoomId, ReachableDestination>();
    if (!gameState || gameState.phase !== 'moving') return map;
    for (const t of gameState.reachableTargets) {
      if (t.roomId !== null) {
        map.set(t.roomId, t);
      }
    }
    return map;
  }, [gameState]);

  const corridorTiles = useMemo(() => {
    const tiles: GridPos[] = [];
    for (let y = 0; y < BOARD_ROWS; y++) {
      for (let x = 0; x < BOARD_COLS; x++) {
        if (isCorridorTile(x, y)) tiles.push({ x, y });
      }
    }
    return tiles;
  }, []);

  // Build crisp tokens list: real players during game, or all 6 demo suspects on title screen
  const tokens = useMemo(() => {
    if (!gameState) {
      return (['scarlet', 'root', 'proxy', 'kernel', 'firewall', 'cipher'] as SuspectId[]).map((id, idx) => ({
        key: id,
        playerIndex: idx,
        suspect: SUSPECT_MAP[id],
        pos: SUSPECT_MAP[id].startPos,
        name: SUSPECT_MAP[id].name,
        isActive: false,
        eliminated: false,
      }));
    }
    return gameState.players.map((p) => {
      const anim = animatedPos && animatedPos.playerIndex === p.index ? animatedPos.pos : p.pos;
      return {
        key: p.id,
        playerIndex: p.index,
        suspect: SUSPECT_MAP[p.suspectId],
        pos: anim,
        name: p.name,
        isActive: p.index === gameState.activePlayerIndex && gameState.phase !== 'gameover',
        eliminated: p.eliminated,
      };
    });
  }, [gameState, animatedPos]);

  const activeSecretPassageTo =
    activeRoomId && ROOM_MAP[activeRoomId].secretPassageTo ? ROOM_MAP[activeRoomId].secretPassageTo : null;

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden p-2 sm:p-3">
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="max-h-full max-w-full rounded-lg border border-sky-400/25 bg-[#0c1422] shadow-[0_24px_64px_rgba(0,0,0,0.65)]"
        role="img"
        aria-label="Tablero arquitectónico de CiberCluedo de 24 por 25 casillas"
        data-testid="cluedo-board"
      >
        <defs>
          <pattern id="bp-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#38bdf8" strokeOpacity="0.11" strokeWidth="1.5" />
          </pattern>
          <pattern id="corridor-tile" width={TILE} height={TILE} patternUnits="userSpaceOnUse">
            <rect width={TILE} height={TILE} fill="#101a2b" />
            <rect x="1" y="1" width={TILE - 2} height={TILE - 2} fill="none" stroke="rgba(125,211,252,0.08)" strokeWidth="0.7" />
          </pattern>
          <filter id="token-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#000" floodOpacity="0.7" />
          </filter>
        </defs>

        {/* Outer blueprint frame margin */}
        <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="#0a111e" />
        <rect x={MARGIN - 2} y={MARGIN - 2} width={BOARD_COLS * TILE + 4} height={BOARD_ROWS * TILE + 4} fill="none" stroke="rgba(56,189,248,0.38)" strokeWidth="1.5" />

        {/* Coordinate labels */}
        <g fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="rgba(148,163,184,0.62)" textAnchor="middle">
          {COL_LABELS.map((ch, i) => (
            <React.Fragment key={ch}>
              <text x={MARGIN + i * TILE + TILE / 2} y={14}>{ch}</text>
              <text x={MARGIN + i * TILE + TILE / 2} y={SVG_H - 7}>{ch}</text>
            </React.Fragment>
          ))}
          {Array.from({ length: BOARD_ROWS }, (_, r) => (
            <React.Fragment key={r}>
              <text x={12} y={MARGIN + r * TILE + TILE / 2 + 3}>{r + 1}</text>
              <text x={SVG_W - 12} y={MARGIN + r * TILE + TILE / 2 + 3}>{r + 1}</text>
            </React.Fragment>
          ))}
        </g>

        {/* Board main coordinate group */}
        <g transform={`translate(${MARGIN}, ${MARGIN})`}>
          {/* 1. Corridor floor tiles */}
          {corridorTiles.map((t) => {
            const isAlt = (t.x + t.y) % 2 === 0;
            const target = corridorTargets.get(`${t.x},${t.y}`);
            return (
              <g key={`${t.x}_${t.y}`}>
                <rect
                  x={t.x * TILE}
                  y={t.y * TILE}
                  width={TILE}
                  height={TILE}
                  fill={isAlt ? '#132033' : '#101b2c'}
                  stroke="rgba(125, 211, 252, 0.1)"
                  strokeWidth="0.7"
                />
                {target && (
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label={`Mover a casilla ${COL_LABELS[t.x]}${t.y + 1} (${target.distance} ${target.distance === 1 ? 'paso' : 'pasos'})`}
                    className="cursor-pointer focus:outline-none"
                    onClick={() => onSelectTarget(target)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectTarget(target);
                      }
                    }}
                  >
                    <rect
                      x={t.x * TILE + 2}
                      y={t.y * TILE + 2}
                      width={TILE - 4}
                      height={TILE - 4}
                      rx={3}
                      fill="rgba(16, 185, 129, 0.24)"
                      stroke="#34d399"
                      strokeWidth="1.6"
                      className="animate-tile-beacon"
                    />
                    <circle cx={t.x * TILE + TILE / 2} cy={t.y * TILE + TILE / 2} r={3.5} fill="#6ee7b7" />
                    <title>{`Casilla ${COL_LABELS[t.x]}${t.y + 1} · ${target.distance} ${target.distance === 1 ? 'paso' : 'pasos'}`}</title>
                  </g>
                )}
              </g>
            );
          })}

          {/* Subtle blueprint dashed diagonal secret passage lines across board */}
          <g pointerEvents="none" opacity={isTitleMode ? 0.5 : 0.35}>
            <line
              x1={0.9 * TILE}
              y1={0.9 * TILE}
              x2={23.1 * TILE}
              y2={24.1 * TILE}
              stroke="#fbbf24"
              strokeWidth="1.4"
              strokeDasharray="6 6"
            />
            <line
              x1={23.1 * TILE}
              y1={0.9 * TILE}
              x2={0.9 * TILE}
              y2={24.1 * TILE}
              stroke="#c084fc"
              strokeWidth="1.4"
              strokeDasharray="6 6"
            />
          </g>

          {/* 2. The 9 Architectural Rooms */}
          {ROOMS.map((room) => {
            const rx = room.x * TILE;
            const ry = room.y * TILE;
            const rw = room.width * TILE;
            const rh = room.height * TILE;
            const roomTarget = roomTargets.get(room.id);
            const isCurrentRoom = activeRoomId === room.id && !isTitleMode;
            const isPassageDest = activeSecretPassageTo === room.id && canClickPassage;

            return (
              <g key={room.id}>
                {/* Room floor */}
                <rect x={rx} y={ry} width={rw} height={rh} fill={room.fill} />
                <rect x={rx + 4} y={ry + 4} width={rw - 8} height={rh - 8} fill={room.floorAccent} opacity={0.35} />
                {/* Architectural inner drafting grid */}
                <rect
                  x={rx}
                  y={ry}
                  width={rw}
                  height={rh}
                  fill="none"
                  stroke={roomTarget ? '#34d399' : isCurrentRoom ? '#f59e0b' : '#7dd3fc'}
                  strokeWidth={roomTarget ? 3.2 : isCurrentRoom ? 2.6 : 2.2}
                />
                {/* Subtle double architectural inner wall line */}
                <rect
                  x={rx + 4}
                  y={ry + 4}
                  width={rw - 8}
                  height={rh - 8}
                  fill="none"
                  stroke="rgba(125,211,252,0.18)"
                  strokeWidth="0.9"
                />

                {/* Architectural furniture/tech props */}
                <RoomBlueprintProps roomId={room.id} x={rx} y={ry} w={rw} h={rh} />

                {/* Highlight overlay if room is reachable! */}
                {roomTarget && (
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label={`Entrar en ${room.name} (${roomTarget.distance} pasos)`}
                    className="cursor-pointer focus:outline-none"
                    onClick={() => onSelectTarget(roomTarget)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectTarget(roomTarget);
                      }
                    }}
                  >
                    <rect
                      x={rx + 2}
                      y={ry + 2}
                      width={rw - 4}
                      height={rh - 4}
                      fill="rgba(16, 185, 129, 0.16)"
                      stroke="#34d399"
                      strokeWidth="2.4"
                      strokeDasharray="6 4"
                      className="animate-tile-beacon"
                    />
                    <rect
                      x={room.labelPos.x * TILE - 48}
                      y={room.labelPos.y * TILE + 20}
                      width={96}
                      height={18}
                      rx={4}
                      fill="#065f46"
                      stroke="#34d399"
                      strokeWidth="1"
                    />
                    <text
                      x={room.labelPos.x * TILE}
                      y={room.labelPos.y * TILE + 32}
                      textAnchor="middle"
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#ecfdf5"
                    >
                      ENTRAR ({roomTarget.distance})
                    </text>
                  </g>
                )}

                {/* Room Title Label */}
                <g pointerEvents="none">
                  <text
                    x={room.labelPos.x * TILE}
                    y={room.labelPos.y * TILE - 10}
                    textAnchor="middle"
                    fontFamily="IBM Plex Mono, monospace"
                    fontSize="8.5"
                    fill="rgba(148, 163, 184, 0.78)"
                    letterSpacing="0.6"
                  >
                    {room.code}
                  </text>
                  <text
                    x={room.labelPos.x * TILE}
                    y={room.labelPos.y * TILE + 10}
                    textAnchor="middle"
                    fontFamily="Barlow Condensed, sans-serif"
                    fontSize={room.width >= 7 ? '16' : '14'}
                    fontWeight="700"
                    fill="#f1f5f9"
                    letterSpacing="0.5"
                  >
                    {room.shortName.toUpperCase()}
                  </text>
                </g>

                {/* Secret Passage corner portal */}
                {room.secretPassageTo && room.secretPassagePos && (
                  <g
                    className={isPassageDest ? 'cursor-pointer' : ''}
                    onClick={() => {
                      if (isPassageDest && onUseSecretPassage) onUseSecretPassage();
                    }}
                    role={isPassageDest ? 'button' : undefined}
                    aria-label={isPassageDest ? `Usar pasadizo secreto hacia ${room.name}` : undefined}
                  >
                    <circle
                      cx={room.secretPassagePos.x * TILE}
                      cy={room.secretPassagePos.y * TILE}
                      r={13}
                      fill={isPassageDest ? 'rgba(245, 158, 11, 0.3)' : '#09111d'}
                      stroke={room.id === 'cpd' || room.id === 'recepcion' ? '#fbbf24' : '#c084fc'}
                      strokeWidth={isPassageDest ? 2.4 : 1.5}
                      strokeDasharray={isPassageDest ? undefined : '3 2'}
                    />
                    <path
                      d={`M ${room.secretPassagePos.x * TILE - 5} ${room.secretPassagePos.y * TILE + 3} L ${room.secretPassagePos.x * TILE + 5} ${room.secretPassagePos.y * TILE - 3} M ${room.secretPassagePos.x * TILE + 1} ${room.secretPassagePos.y * TILE - 4} L ${room.secretPassagePos.x * TILE + 5} ${room.secretPassagePos.y * TILE - 3} L ${room.secretPassagePos.x * TILE + 4} ${room.secretPassagePos.y * TILE + 1}`}
                      stroke={room.id === 'cpd' || room.id === 'recepcion' ? '#fde68a' : '#e9d5ff'}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                    <title>{`Pasadizo secreto ↔ ${ROOM_MAP[room.secretPassageTo].shortName}`}</title>
                  </g>
                )}
              </g>
            );
          })}

          {/* 3. Architectural Doors (wall cut + crisp amber threshold + swing arc) */}
          {DOORS.map((door) => {
            const roomTarget = roomTargets.get(door.roomId);
            const activeDoor = Boolean(roomTarget);
            let x1 = 0, y1 = 0, x2 = 0, y2 = 0;
            let tx = 0, ty = 0;
            const rt = door.roomTile;

            if (door.direction === 'south') {
              x1 = rt.x * TILE + 3;
              x2 = (rt.x + 1) * TILE - 3;
              y1 = y2 = (rt.y + 1) * TILE;
              tx = rt.x * TILE + TILE / 2;
              ty = y1 + 3;
            } else if (door.direction === 'north') {
              x1 = rt.x * TILE + 3;
              x2 = (rt.x + 1) * TILE - 3;
              y1 = y2 = rt.y * TILE;
              tx = rt.x * TILE + TILE / 2;
              ty = y1 - 3;
            } else if (door.direction === 'east') {
              x1 = x2 = (rt.x + 1) * TILE;
              y1 = rt.y * TILE + 3;
              y2 = (rt.y + 1) * TILE - 3;
              tx = x1 + 3;
              ty = rt.y * TILE + TILE / 2;
            } else {
              x1 = x2 = rt.x * TILE;
              y1 = rt.y * TILE + 3;
              y2 = (rt.y + 1) * TILE - 3;
              tx = x1 - 3;
              ty = rt.y * TILE + TILE / 2;
            }

            return (
              <g key={door.id} pointerEvents="none">
                {/* Wall gap eraser */}
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#101b2c" strokeWidth="6" />
                {/* Door threshold highlight */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={activeDoor ? '#34d399' : '#f59e0b'}
                  strokeWidth={activeDoor ? '4' : '2.8'}
                  strokeLinecap="round"
                />
                <circle cx={tx} cy={ty} r={2.2} fill={activeDoor ? '#6ee7b7' : '#fcd34d'} />
              </g>
            );
          })}

          {/* 4. Central Confidential Envelope (Archivo Cifrado) */}
          {(() => {
            const ex = ENVELOPE_RECT.x * TILE;
            const ey = ENVELOPE_RECT.y * TILE;
            const ew = ENVELOPE_RECT.width * TILE;
            const eh = ENVELOPE_RECT.height * TILE;
            const cx = ex + ew / 2;
            const cy = ey + eh / 2;
            return (
              <g pointerEvents="none">
                <rect x={ex} y={ey} width={ew} height={eh} fill="#0b121e" />
                <rect x={ex} y={ey} width={ew} height={eh} fill="url(#bp-hatch)" />
                <rect x={ex} y={ey} width={ew} height={eh} fill="none" stroke="#e11d48" strokeOpacity="0.6" strokeWidth="2.2" />
                <rect x={ex + 6} y={ey + 6} width={ew - 12} height={eh - 12} fill="none" stroke="rgba(225,29,72,0.28)" strokeWidth="1" strokeDasharray="4 3" />

                {/* Classic sealed confidential envelope graphic */}
                <g transform={`translate(${cx - 56}, ${cy - 44})`}>
                  <rect x="0" y="0" width="112" height="74" rx="5" fill="#131c2c" stroke="#fda4af" strokeOpacity="0.55" strokeWidth="1.5" />
                  <path d="M2 2 L56 42 L110 2" fill="#1d283d" stroke="#fda4af" strokeOpacity="0.5" strokeWidth="1.3" />
                  {/* Wax / Security seal */}
                  <circle cx="56" cy="40" r="14" fill="#9f1239" stroke="#fda4af" strokeWidth="1.6" />
                  <rect x="50" y="39" width="12" height="9" rx="1.5" fill="#ffe4e6" />
                  <path d="M52 39 V36 A4 4 0 0 1 60 36 V39" fill="none" stroke="#ffe4e6" strokeWidth="1.8" />
                </g>

                <text x={cx} y={cy + 54} textAnchor="middle" fontFamily="Barlow Condensed, sans-serif" fontSize="14" fontWeight="700" fill="#ffe4e6" letterSpacing="0.8">
                  SOBRE CONFIDENCIAL
                </text>
                <text x={cx} y={cy + 69} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#fda4af" opacity="0.85">
                  ARCHIVO CIFRADO
                </text>
                <text x={cx} y={ey + 22} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="rgba(148,163,184,0.7)">
                  CIBERCLUEDO · SEDE CORP.
                </text>
              </g>
            );
          })()}

          {/* 5. Starting position markers */}
          {(['scarlet', 'root', 'proxy', 'kernel', 'firewall', 'cipher'] as SuspectId[]).map((sid) => {
            const s = SUSPECT_MAP[sid];
            return (
              <rect
                key={`start-${sid}`}
                x={s.startPos.x * TILE + 3}
                y={s.startPos.y * TILE + 3}
                width={TILE - 6}
                height={TILE - 6}
                rx={4}
                fill="none"
                stroke={s.color}
                strokeOpacity="0.48"
                strokeWidth="1.4"
                strokeDasharray="3 2"
                pointerEvents="none"
              />
            );
          })}

          {/* 6. Suspect tokens with smooth CSS transform transitions */}
          {tokens.map((tok) => {
            const tx = tok.pos.x * TILE + TILE / 2;
            const ty = tok.pos.y * TILE + TILE / 2;
            const inRoom = getRoomAt(tok.pos.x, tok.pos.y) !== null;

            return (
              <g
                key={tok.key}
                style={{
                  transform: `translate(${tx}px, ${ty}px)`,
                  transition: 'transform 170ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                opacity={tok.eliminated ? 0.52 : 1}
                pointerEvents="none"
                filter="url(#token-shadow)"
              >
                {tok.isActive && (
                  <circle
                    r={16}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.4"
                    strokeDasharray="5 3"
                  />
                )}
                {/* Classic pawn base ring */}
                <circle r={inRoom ? 12.2 : 11.8} fill="#0a0f18" stroke={tok.suspect.ringColor} strokeWidth="2.2" />
                <circle r={9.4} fill={tok.suspect.color} />
                <text
                  y="3.8"
                  textAnchor="middle"
                  fontFamily="Barlow Condensed, sans-serif"
                  fontSize="12.5"
                  fontWeight="700"
                  fill={tok.suspect.textColor}
                >
                  {tok.suspect.initial}
                </text>
                {tok.eliminated && (
                  <line x1="-8" y1="-8" x2="8" y2="8" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
