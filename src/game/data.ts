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

export const BOARD_COLS = 24;
export const BOARD_ROWS = 25;

// Central Confidential Envelope (Archivo Cifrado)
export const ENVELOPE_RECT = {
  x: 9,
  y: 9,
  width: 6,
  height: 7,
};

export const SUSPECTS: SuspectDefinition[] = [
  {
    id: 'scarlet',
    category: 'suspect',
    name: 'Agente Scarlet',
    shortName: 'Scarlet',
    subtitle: 'Pentester',
    role: 'Pentester',
    color: '#e11d48',
    ringColor: '#fda4af',
    textColor: '#fff1f2',
    startPos: { x: 16, y: 0 },
    initial: 'S',
    code: 'ID-01',
  },
  {
    id: 'root',
    category: 'suspect',
    name: 'Coronel Root',
    shortName: 'Root',
    subtitle: 'CISO',
    role: 'CISO',
    color: '#eab308',
    ringColor: '#fef08a',
    textColor: '#1f2937',
    startPos: { x: 0, y: 7 },
    initial: 'R',
    code: 'ID-02',
  },
  {
    id: 'proxy',
    category: 'suspect',
    name: 'Sra. Proxy',
    shortName: 'Proxy',
    subtitle: 'SysAdmin',
    role: 'SysAdmin',
    color: '#f1f5f9',
    ringColor: '#cbd5e1',
    textColor: '#0f172a',
    startPos: { x: 7, y: 24 },
    initial: 'P',
    code: 'ID-03',
  },
  {
    id: 'kernel',
    category: 'suspect',
    name: 'Sr. Kernel',
    shortName: 'Kernel',
    subtitle: 'DevOps',
    role: 'DevOps',
    color: '#10b981',
    ringColor: '#6ee7b7',
    textColor: '#022c22',
    startPos: { x: 16, y: 24 },
    initial: 'K',
    code: 'ID-04',
  },
  {
    id: 'firewall',
    category: 'suspect',
    name: 'Sra. Firewall',
    shortName: 'Firewall',
    subtitle: 'Auditora',
    role: 'Auditora',
    color: '#3b82f6',
    ringColor: '#93c5fd',
    textColor: '#eff6ff',
    startPos: { x: 23, y: 7 },
    initial: 'F',
    code: 'ID-05',
  },
  {
    id: 'cipher',
    category: 'suspect',
    name: 'Prof. Cipher',
    shortName: 'Cipher',
    subtitle: 'Criptógrafo',
    role: 'Criptógrafo',
    color: '#a855f7',
    ringColor: '#d8b4fe',
    textColor: '#faf5ff',
    startPos: { x: 23, y: 17 },
    initial: 'C',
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
    subtitle: 'Racks críticos · Pasadizo a Recepción',
    code: 'EST-01',
    x: 0,
    y: 0,
    width: 7,
    height: 6,
    fill: '#102136',
    floorAccent: 'rgba(56, 189, 248, 0.14)',
    labelPos: { x: 3.5, y: 2.8 },
    secretPassageTo: 'recepcion',
    secretPassagePos: { x: 0.9, y: 0.9 },
    tokenSlots: [
      { x: 1, y: 4 },
      { x: 2, y: 4 },
      { x: 3, y: 4 },
      { x: 4, y: 4 },
      { x: 2, y: 1 },
      { x: 4, y: 1 },
    ],
  },
  {
    id: 'soc',
    category: 'room',
    name: 'SOC (Centro de Operaciones)',
    shortName: 'SOC',
    subtitle: 'Monitorización SIEM 24/7',
    code: 'EST-02',
    x: 9,
    y: 0,
    width: 6,
    height: 7,
    fill: '#112031',
    floorAccent: 'rgba(16, 185, 129, 0.12)',
    labelPos: { x: 12, y: 3.3 },
    tokenSlots: [
      { x: 10, y: 1 },
      { x: 11, y: 1 },
      { x: 12, y: 1 },
      { x: 13, y: 1 },
      { x: 10, y: 5 },
      { x: 13, y: 5 },
    ],
  },
  {
    id: 'ceo',
    category: 'room',
    name: 'Despacho del CEO',
    shortName: 'Despacho CEO',
    subtitle: 'Dirección ejecutiva · Pasadizo a Lab.',
    code: 'EST-03',
    x: 17,
    y: 0,
    width: 7,
    height: 6,
    fill: '#1a1c2e',
    floorAccent: 'rgba(245, 158, 11, 0.13)',
    labelPos: { x: 20.5, y: 2.8 },
    secretPassageTo: 'laboratorio',
    secretPassagePos: { x: 23.1, y: 0.9 },
    tokenSlots: [
      { x: 18, y: 1 },
      { x: 19, y: 1 },
      { x: 20, y: 1 },
      { x: 21, y: 1 },
      { x: 20, y: 4 },
      { x: 22, y: 4 },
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
    y: 8,
    width: 7,
    height: 5,
    fill: '#122234',
    floorAccent: 'rgba(14, 165, 233, 0.12)',
    labelPos: { x: 3.5, y: 10.3 },
    tokenSlots: [
      { x: 1, y: 9 },
      { x: 2, y: 9 },
      { x: 4, y: 9 },
      { x: 5, y: 9 },
      { x: 1, y: 11 },
      { x: 5, y: 11 },
    ],
  },
  {
    id: 'backups',
    category: 'room',
    name: 'Sala de Backups / Cloud',
    shortName: 'Backups / Cloud',
    subtitle: 'Copias inmutables y bóvedas',
    code: 'EST-05',
    x: 0,
    y: 14,
    width: 6,
    height: 4,
    fill: '#10242c',
    floorAccent: 'rgba(45, 212, 191, 0.12)',
    labelPos: { x: 3.0, y: 15.8 },
    tokenSlots: [
      { x: 1, y: 15 },
      { x: 2, y: 15 },
      { x: 3, y: 15 },
      { x: 4, y: 15 },
      { x: 2, y: 17 },
      { x: 4, y: 17 },
    ],
  },
  {
    id: 'juntas',
    category: 'room',
    name: 'Sala de Juntas',
    shortName: 'Sala de Juntas',
    subtitle: 'Consejo de crisis y auditoría',
    code: 'EST-06',
    x: 17,
    y: 9,
    width: 7,
    height: 7,
    fill: '#1c1d2e',
    floorAccent: 'rgba(167, 139, 250, 0.12)',
    labelPos: { x: 20.5, y: 12.2 },
    tokenSlots: [
      { x: 18, y: 10 },
      { x: 20, y: 10 },
      { x: 22, y: 10 },
      { x: 18, y: 14 },
      { x: 20, y: 14 },
      { x: 22, y: 14 },
    ],
  },
  {
    id: 'laboratorio',
    category: 'room',
    name: 'Laboratorio Forense',
    shortName: 'Lab. Forense',
    subtitle: 'Análisis malware · Pasadizo a CEO',
    code: 'EST-07',
    x: 0,
    y: 20,
    width: 6,
    height: 5,
    fill: '#171f31',
    floorAccent: 'rgba(192, 132, 252, 0.12)',
    labelPos: { x: 3.0, y: 22.3 },
    secretPassageTo: 'ceo',
    secretPassagePos: { x: 0.9, y: 24.1 },
    tokenSlots: [
      { x: 1, y: 21 },
      { x: 2, y: 21 },
      { x: 3, y: 21 },
      { x: 4, y: 21 },
      { x: 2, y: 23 },
      { x: 4, y: 23 },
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
    y: 18,
    width: 8,
    height: 7,
    fill: '#18212e',
    floorAccent: 'rgba(251, 146, 60, 0.11)',
    labelPos: { x: 12, y: 21.3 },
    tokenSlots: [
      { x: 9, y: 19 },
      { x: 11, y: 19 },
      { x: 13, y: 19 },
      { x: 9, y: 23 },
      { x: 11, y: 23 },
      { x: 14, y: 23 },
    ],
  },
  {
    id: 'recepcion',
    category: 'room',
    name: 'Recepción / Control de Acceso',
    shortName: 'Recepción',
    subtitle: 'Tornos y tarjetas · Pasadizo a CPD',
    code: 'EST-09',
    x: 18,
    y: 19,
    width: 6,
    height: 6,
    fill: '#112233',
    floorAccent: 'rgba(52, 211, 153, 0.12)',
    labelPos: { x: 21.0, y: 21.7 },
    secretPassageTo: 'cpd',
    secretPassagePos: { x: 23.1, y: 24.1 },
    tokenSlots: [
      { x: 19, y: 20 },
      { x: 20, y: 20 },
      { x: 21, y: 20 },
      { x: 22, y: 20 },
      { x: 19, y: 23 },
      { x: 21, y: 23 },
    ],
  },
];

export const DOORS: DoorDefinition[] = [
  // CPD
  { id: 'cpd_s', roomId: 'cpd', roomTile: { x: 5, y: 5 }, corridorTile: { x: 5, y: 6 }, direction: 'south' },
  // SOC
  { id: 'soc_w', roomId: 'soc', roomTile: { x: 9, y: 3 }, corridorTile: { x: 8, y: 3 }, direction: 'west' },
  { id: 'soc_s1', roomId: 'soc', roomTile: { x: 11, y: 6 }, corridorTile: { x: 11, y: 7 }, direction: 'south' },
  { id: 'soc_s2', roomId: 'soc', roomTile: { x: 12, y: 6 }, corridorTile: { x: 12, y: 7 }, direction: 'south' },
  { id: 'soc_e', roomId: 'soc', roomTile: { x: 14, y: 3 }, corridorTile: { x: 15, y: 3 }, direction: 'east' },
  // CEO
  { id: 'ceo_s', roomId: 'ceo', roomTile: { x: 18, y: 5 }, corridorTile: { x: 18, y: 6 }, direction: 'south' },
  // Redes
  { id: 'redes_e', roomId: 'redes', roomTile: { x: 6, y: 10 }, corridorTile: { x: 7, y: 10 }, direction: 'east' },
  { id: 'redes_s', roomId: 'redes', roomTile: { x: 3, y: 12 }, corridorTile: { x: 3, y: 13 }, direction: 'south' },
  // Backups
  { id: 'backups_n', roomId: 'backups', roomTile: { x: 1, y: 14 }, corridorTile: { x: 1, y: 13 }, direction: 'north' },
  { id: 'backups_e', roomId: 'backups', roomTile: { x: 5, y: 16 }, corridorTile: { x: 6, y: 16 }, direction: 'east' },
  // Juntas
  { id: 'juntas_w', roomId: 'juntas', roomTile: { x: 17, y: 11 }, corridorTile: { x: 16, y: 11 }, direction: 'west' },
  { id: 'juntas_s', roomId: 'juntas', roomTile: { x: 19, y: 15 }, corridorTile: { x: 19, y: 16 }, direction: 'south' },
  // Laboratorio Forense
  { id: 'lab_n', roomId: 'laboratorio', roomTile: { x: 5, y: 20 }, corridorTile: { x: 5, y: 19 }, direction: 'north' },
  // Cafeteria
  { id: 'caf_w', roomId: 'cafeteria', roomTile: { x: 8, y: 20 }, corridorTile: { x: 7, y: 20 }, direction: 'west' },
  { id: 'caf_n1', roomId: 'cafeteria', roomTile: { x: 10, y: 18 }, corridorTile: { x: 10, y: 17 }, direction: 'north' },
  { id: 'caf_n2', roomId: 'cafeteria', roomTile: { x: 13, y: 18 }, corridorTile: { x: 13, y: 17 }, direction: 'north' },
  { id: 'caf_e', roomId: 'cafeteria', roomTile: { x: 15, y: 20 }, corridorTile: { x: 16, y: 20 }, direction: 'east' },
  // Recepcion
  { id: 'rec_n', roomId: 'recepcion', roomTile: { x: 19, y: 19 }, corridorTile: { x: 19, y: 18 }, direction: 'north' },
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
  ['ceo', 'laboratorio'],
];
