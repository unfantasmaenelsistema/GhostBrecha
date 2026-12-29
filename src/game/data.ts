import {
  CardId,
  DoorDefinition,
  GameCard,
  GridPos,
  RoomDefinition,
  RoomId,
  SuspectDefinition,
  SuspectId,
  VectorDefinition,
  VectorId,
} from './types';

export const BOARD_COLS = 26;
export const BOARD_ROWS = 21;

/** Archivo Cifrado: bloque central con la solución */
export const ENVELOPE_RECT = { x: 9, y: 7, width: 7, height: 6 };

export const SUSPECTS: SuspectDefinition[] = [
  {
    id: 'vera',
    category: 'suspect',
    name: 'Vera Puertas',
    shortName: 'Vera',
    subtitle: 'Pentester',
    role: 'Pentester',
    color: '#f97316',
    ringColor: '#fdba74',
    textColor: '#431407',
    startPos: { x: 8, y: 8 },
    initial: 'V',
    code: 'ID-01',
  },
  {
    id: 'blas',
    category: 'suspect',
    name: 'Blas Riesgo',
    shortName: 'Blas',
    subtitle: 'CISO',
    role: 'CISO',
    color: '#d6b07a',
    ringColor: '#f0dcb8',
    textColor: '#3b2a12',
    startPos: { x: 16, y: 8 },
    initial: 'B',
    code: 'ID-02',
  },
  {
    id: 'nora',
    category: 'suspect',
    name: 'Nora Parches',
    shortName: 'Nora',
    subtitle: 'SysAdmin',
    role: 'SysAdmin',
    color: '#14b8a6',
    ringColor: '#5eead4',
    textColor: '#042f2e',
    startPos: { x: 8, y: 11 },
    initial: 'N',
    code: 'ID-03',
  },
  {
    id: 'teo',
    category: 'suspect',
    name: 'Teo Despliegue',
    shortName: 'Teo',
    subtitle: 'DevOps',
    role: 'DevOps',
    color: '#a3e635',
    ringColor: '#d9f99d',
    textColor: '#1a2e05',
    startPos: { x: 16, y: 11 },
    initial: 'T',
    code: 'ID-04',
  },
  {
    id: 'olga',
    category: 'suspect',
    name: 'Olga Registros',
    shortName: 'Olga',
    subtitle: 'Auditora',
    role: 'Auditora',
    color: '#6366f1',
    ringColor: '#a5b4fc',
    textColor: '#eef2ff',
    startPos: { x: 12, y: 6 },
    initial: 'O',
    code: 'ID-05',
  },
  {
    id: 'iris',
    category: 'suspect',
    name: 'Iris Claves',
    shortName: 'Iris',
    subtitle: 'Criptógrafa',
    role: 'Criptógrafa',
    color: '#ec4899',
    ringColor: '#f9a8d4',
    textColor: '#fdf2f8',
    startPos: { x: 12, y: 13 },
    initial: 'I',
    code: 'ID-06',
  },
];

export const VECTORS: VectorDefinition[] = [
  {
    id: 'badusb',
    category: 'vector',
    name: 'USB BadUSB',
    shortName: 'BadUSB',
    subtitle: 'Inyección HID física',
    code: 'VEC-01',
    accent: '#f59e0b',
  },
  {
    id: 'phishing',
    category: 'vector',
    name: 'Correo de Phishing',
    shortName: 'Phishing',
    subtitle: 'Suplantación dirigida',
    code: 'VEC-02',
    accent: '#fb7185',
  },
  {
    id: 'zeroday',
    category: 'vector',
    name: 'Exploit Zero-Day',
    shortName: 'Zero-Day',
    subtitle: 'Vulnerabilidad sin parche',
    code: 'VEC-03',
    accent: '#38bdf8',
  },
  {
    id: 'ransomware',
    category: 'vector',
    name: 'Ransomware',
    shortName: 'Ransomware',
    subtitle: 'Cifrado extorsivo masivo',
    code: 'VEC-04',
    accent: '#ef4444',
  },
  {
    id: 'sqli',
    category: 'vector',
    name: 'Inyección SQL',
    shortName: 'SQLi',
    subtitle: 'Exfiltración en base de datos',
    code: 'VEC-05',
    accent: '#10b981',
  },
  {
    id: 'sniffer',
    category: 'vector',
    name: 'Sniffer de Red',
    shortName: 'Sniffer',
    subtitle: 'Intercepción de paquetes',
    code: 'VEC-06',
    accent: '#a78bfa',
  },
];

export const ROOMS: RoomDefinition[] = [
  {
    id: 'cpd',
    category: 'room',
    name: 'CPD / Sala de Servidores',
    shortName: 'CPD / Servidores',
    subtitle: 'Racks y sistemas críticos',
    code: 'EST-01',
    x: 19,
    y: 8,
    width: 7,
    height: 6,
    fill: '#102136',
    floorAccent: 'rgba(56, 189, 248, 0.14)',
    labelPos: { x: 22.5, y: 11 },
    secretPassageTo: 'recepcion',
    secretPassagePos: { x: 25.2, y: 13.2 },
    tokenSlots: [
      { x: 20, y: 9 },
      { x: 22, y: 9 },
      { x: 24, y: 9 },
      { x: 20, y: 12 },
      { x: 22, y: 12 },
      { x: 24, y: 12 },
    ],
  },
  {
    id: 'soc',
    category: 'room',
    name: 'SOC (Centro de Operaciones)',
    shortName: 'SOC',
    subtitle: 'Monitorización SIEM 24/7',
    code: 'EST-02',
    x: 17,
    y: 0,
    width: 9,
    height: 6,
    fill: '#112031',
    floorAccent: 'rgba(16, 185, 129, 0.12)',
    labelPos: { x: 21.5, y: 3 },
    tokenSlots: [
      { x: 18, y: 1 },
      { x: 21, y: 1 },
      { x: 24, y: 1 },
      { x: 18, y: 4 },
      { x: 21, y: 4 },
      { x: 24, y: 4 },
    ],
  },
  {
    id: 'ceo',
    category: 'room',
    name: 'Despacho del CEO',
    shortName: 'Despacho CEO',
    subtitle: 'Dirección ejecutiva',
    code: 'EST-03',
    x: 0,
    y: 0,
    width: 7,
    height: 5,
    fill: '#1a1c2e',
    floorAccent: 'rgba(245, 158, 11, 0.13)',
    labelPos: { x: 3.5, y: 2.5 },
    tokenSlots: [
      { x: 1, y: 1 },
      { x: 3, y: 1 },
      { x: 5, y: 1 },
      { x: 1, y: 3 },
      { x: 3, y: 3 },
      { x: 5, y: 3 },
    ],
  },
  {
    id: 'redes',
    category: 'room',
    name: 'Sala de Redes',
    shortName: 'Sala de Redes',
    subtitle: 'Switches, routing y fibra',
    code: 'EST-04',
    x: 0,
    y: 7,
    width: 6,
    height: 6,
    fill: '#122234',
    floorAccent: 'rgba(14, 165, 233, 0.12)',
    labelPos: { x: 3, y: 10 },
    tokenSlots: [
      { x: 1, y: 8 },
      { x: 3, y: 8 },
      { x: 4, y: 8 },
      { x: 1, y: 11 },
      { x: 3, y: 11 },
      { x: 4, y: 11 },
    ],
  },
  {
    id: 'backups',
    category: 'room',
    name: 'Sala de Backups / Cloud',
    shortName: 'Backups / Cloud',
    subtitle: 'Copias inmutables y bóvedas',
    code: 'EST-05',
    x: 21,
    y: 15,
    width: 5,
    height: 6,
    fill: '#10242c',
    floorAccent: 'rgba(45, 212, 191, 0.12)',
    labelPos: { x: 23.5, y: 18 },
    tokenSlots: [
      { x: 22, y: 16 },
      { x: 23, y: 16 },
      { x: 24, y: 16 },
      { x: 22, y: 19 },
      { x: 23, y: 19 },
      { x: 24, y: 19 },
    ],
  },
  {
    id: 'juntas',
    category: 'room',
    name: 'Sala de Juntas',
    shortName: 'Sala de Juntas',
    subtitle: 'Consejo de crisis y auditoría',
    code: 'EST-06',
    x: 8,
    y: 0,
    width: 7,
    height: 5,
    fill: '#1c1d2e',
    floorAccent: 'rgba(167, 139, 250, 0.12)',
    labelPos: { x: 11.5, y: 2.5 },
    secretPassageTo: 'laboratorio',
    secretPassagePos: { x: 8.8, y: 0.8 },
    tokenSlots: [
      { x: 9, y: 1 },
      { x: 11, y: 1 },
      { x: 13, y: 1 },
      { x: 9, y: 3 },
      { x: 11, y: 3 },
      { x: 13, y: 3 },
    ],
  },
  {
    id: 'laboratorio',
    category: 'room',
    name: 'Laboratorio Forense',
    shortName: 'Lab. Forense',
    subtitle: 'Análisis de malware y evidencias',
    code: 'EST-07',
    x: 15,
    y: 16,
    width: 5,
    height: 5,
    fill: '#171f31',
    floorAccent: 'rgba(192, 132, 252, 0.12)',
    labelPos: { x: 17.5, y: 18.5 },
    secretPassageTo: 'juntas',
    secretPassagePos: { x: 19.2, y: 20.2 },
    tokenSlots: [
      { x: 16, y: 17 },
      { x: 17, y: 17 },
      { x: 18, y: 17 },
      { x: 16, y: 19 },
      { x: 17, y: 19 },
      { x: 18, y: 19 },
    ],
  },
  {
    id: 'cafeteria',
    category: 'room',
    name: 'Cafetería (Wi-Fi Pública)',
    shortName: 'Cafetería',
    subtitle: 'Zona abierta y red de invitados',
    code: 'EST-08',
    x: 8,
    y: 16,
    width: 6,
    height: 5,
    fill: '#18212e',
    floorAccent: 'rgba(251, 146, 60, 0.11)',
    labelPos: { x: 11, y: 18.5 },
    tokenSlots: [
      { x: 9, y: 17 },
      { x: 11, y: 17 },
      { x: 12, y: 17 },
      { x: 9, y: 19 },
      { x: 11, y: 19 },
      { x: 12, y: 19 },
    ],
  },
  {
    id: 'recepcion',
    category: 'room',
    name: 'Recepción / Control de Acceso',
    shortName: 'Recepción',
    subtitle: 'Tornos y tarjetas',
    code: 'EST-09',
    x: 0,
    y: 15,
    width: 7,
    height: 6,
    fill: '#112233',
    floorAccent: 'rgba(52, 211, 153, 0.12)',
    labelPos: { x: 3.5, y: 18 },
    secretPassageTo: 'cpd',
    secretPassagePos: { x: 0.8, y: 15.8 },
    tokenSlots: [
      { x: 1, y: 16 },
      { x: 3, y: 16 },
      { x: 5, y: 16 },
      { x: 1, y: 19 },
      { x: 3, y: 19 },
      { x: 5, y: 19 },
    ],
  },
];

export const DOORS: DoorDefinition[] = [
  { id: 'ceo_s', roomId: 'ceo', roomTile: { x: 5, y: 4 }, corridorTile: { x: 5, y: 5 }, direction: 'south' },
  { id: 'ceo_e', roomId: 'ceo', roomTile: { x: 6, y: 2 }, corridorTile: { x: 7, y: 2 }, direction: 'east' },
  { id: 'juntas_w', roomId: 'juntas', roomTile: { x: 8, y: 3 }, corridorTile: { x: 7, y: 3 }, direction: 'west' },
  { id: 'juntas_s', roomId: 'juntas', roomTile: { x: 11, y: 4 }, corridorTile: { x: 11, y: 5 }, direction: 'south' },
  { id: 'soc_w', roomId: 'soc', roomTile: { x: 17, y: 3 }, corridorTile: { x: 16, y: 3 }, direction: 'west' },
  { id: 'soc_s', roomId: 'soc', roomTile: { x: 21, y: 5 }, corridorTile: { x: 21, y: 6 }, direction: 'south' },
  { id: 'redes_n', roomId: 'redes', roomTile: { x: 3, y: 7 }, corridorTile: { x: 3, y: 6 }, direction: 'north' },
  { id: 'redes_e', roomId: 'redes', roomTile: { x: 5, y: 10 }, corridorTile: { x: 6, y: 10 }, direction: 'east' },
  { id: 'cpd_w', roomId: 'cpd', roomTile: { x: 19, y: 11 }, corridorTile: { x: 18, y: 11 }, direction: 'west' },
  { id: 'cpd_n', roomId: 'cpd', roomTile: { x: 23, y: 8 }, corridorTile: { x: 23, y: 7 }, direction: 'north' },
  { id: 'recepcion_n', roomId: 'recepcion', roomTile: { x: 3, y: 15 }, corridorTile: { x: 3, y: 14 }, direction: 'north' },
  { id: 'recepcion_e', roomId: 'recepcion', roomTile: { x: 6, y: 18 }, corridorTile: { x: 7, y: 18 }, direction: 'east' },
  { id: 'cafeteria_n', roomId: 'cafeteria', roomTile: { x: 10, y: 16 }, corridorTile: { x: 10, y: 15 }, direction: 'north' },
  { id: 'cafeteria_e', roomId: 'cafeteria', roomTile: { x: 13, y: 18 }, corridorTile: { x: 14, y: 18 }, direction: 'east' },
  { id: 'laboratorio_n', roomId: 'laboratorio', roomTile: { x: 17, y: 16 }, corridorTile: { x: 17, y: 15 }, direction: 'north' },
  { id: 'backups_n', roomId: 'backups', roomTile: { x: 23, y: 15 }, corridorTile: { x: 23, y: 14 }, direction: 'north' },
  { id: 'backups_w', roomId: 'backups', roomTile: { x: 21, y: 18 }, corridorTile: { x: 20, y: 18 }, direction: 'west' },
];

export const ALL_CARDS: GameCard[] = [...SUSPECTS, ...VECTORS, ...ROOMS];

export const SUSPECT_MAP: Record<SuspectId, SuspectDefinition> = Object.fromEntries(
  SUSPECTS.map((s) => [s.id, s])
) as Record<SuspectId, SuspectDefinition>;

export const VECTOR_MAP: Record<VectorId, VectorDefinition> = Object.fromEntries(
  VECTORS.map((v) => [v.id, v])
) as Record<VectorId, VectorDefinition>;

export const ROOM_MAP: Record<RoomId, RoomDefinition> = Object.fromEntries(
  ROOMS.map((r) => [r.id, r])
) as Record<RoomId, RoomDefinition>;

export const CARD_MAP: Record<CardId, GameCard> = Object.fromEntries(
  ALL_CARDS.map((c) => [c.id, c])
) as Record<CardId, GameCard>;

export function getRoomAt(x: number, y: number): RoomDefinition | null {
  for (const room of ROOMS) {
    if (x >= room.x && x < room.x + room.width && y >= room.y && y < room.y + room.height) {
      return room;
    }
  }
  return null;
}

export function isEnvelopeTile(x: number, y: number): boolean {
  return (
    x >= ENVELOPE_RECT.x &&
    x < ENVELOPE_RECT.x + ENVELOPE_RECT.width &&
    y >= ENVELOPE_RECT.y &&
    y < ENVELOPE_RECT.y + ENVELOPE_RECT.height
  );
}

export function isCorridorTile(x: number, y: number): boolean {
  if (x < 0 || x >= BOARD_COLS || y < 0 || y >= BOARD_ROWS) return false;
  if (isEnvelopeTile(x, y)) return false;
  return getRoomAt(x, y) === null;
}

export function getDoorsForRoom(roomId: RoomId): DoorDefinition[] {
  return DOORS.filter((d) => d.roomId === roomId);
}

export function getDoorsAtCorridor(x: number, y: number): DoorDefinition[] {
  return DOORS.filter((d) => d.corridorTile.x === x && d.corridorTile.y === y);
}

export function getTokenSlotForRoom(roomId: RoomId, slotIndex: number): GridPos {
  const room = ROOM_MAP[roomId];
  return room.tokenSlots[slotIndex % room.tokenSlots.length];
}

export const SECRET_PASSAGE_PAIRS: [RoomId, RoomId][] = [
  ['cpd', 'recepcion'],
  ['juntas', 'laboratorio'],
];
