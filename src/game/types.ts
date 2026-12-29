export type CardCategory = 'suspect' | 'vector' | 'room';

export type SuspectId =
  | 'vera'
  | 'blas'
  | 'nora'
  | 'teo'
  | 'olga'
  | 'iris';

export type VectorId =
  | 'badusb'
  | 'phishing'
  | 'zeroday'
  | 'ransomware'
  | 'sqli'
  | 'sniffer';

export type RoomId =
  | 'cpd'
  | 'soc'
  | 'ceo'
  | 'redes'
  | 'backups'
  | 'juntas'
  | 'laboratorio'
  | 'cafeteria'
  | 'recepcion';

export type CardId = SuspectId | VectorId | RoomId;

export interface GameCard {
  id: CardId;
  category: CardCategory;
  name: string;
  shortName: string;
  subtitle: string;
  color?: string;
  accent?: string;
  code?: string;
}

export interface SuspectDefinition extends GameCard {
  id: SuspectId;
  category: 'suspect';
  role: string;
  color: string;
  ringColor: string;
  textColor: string;
  startPos: GridPos;
  initial: string;
}

export interface VectorDefinition extends GameCard {
  id: VectorId;
  category: 'vector';
}

export interface DoorDefinition {
  id: string;
  roomId: RoomId;
  roomTile: GridPos; // Tile inside room touching the wall
  corridorTile: GridPos; // Corridor tile directly outside the door
  direction: 'north' | 'south' | 'east' | 'west';
}

export interface RoomDefinition extends GameCard {
  id: RoomId;
  category: 'room';
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  labelPos: GridPos; // Fractional center for label
  secretPassageTo?: RoomId;
  secretPassagePos?: GridPos;
  floorAccent: string;
  tokenSlots: GridPos[]; // Up to 6 clean inside positions for tokens
}

export interface GridPos {
  x: number;
  y: number;
}

export type NotebookMark = 'none' | 'ruled_out' | 'maybe' | 'confirmed';

export interface NotebookEntry {
  mark: NotebookMark;
  note: string;
}

export type PlayerNotebook = Record<CardId, NotebookEntry>;

export interface PlayerConfig {
  name: string;
  suspectId: SuspectId;
  isHuman: boolean;
}

export type EducationLevel = 'basico' | 'intermedio' | 'experto';

export type AchievementId =
  | 'first_dossier'
  | 'first_audit'
  | 'blue_team_shield'
  | 'pure_deduction'
  | 'passage_master'
  | 'case_closed';

export interface AuditQuestion {
  id: string;
  roomId: RoomId;
  difficulty: EducationLevel;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
}

/** Pista de Auditoría abierta en pantalla */
export interface ActiveAudit {
  playerIndex: number;
  questionId: string;
  /** Orden en que se muestran las opciones */
  order: number[];
  selected: number | null;
}

export interface Player {
  id: string;
  index: number;
  name: string;
  suspectId: SuspectId;
  isHuman: boolean;
  hand: CardId[];
  pos: GridPos;
  roomId: RoomId | null;
  eliminated: boolean;
  notebook: PlayerNotebook;
  wasPulledIntoRoom: boolean; // Allows suggesting without moving on next turn
  visitedRooms: RoomId[];
  auditBonusMove: number;
  auditCorrectCount: number;
  auditAnsweredCount: number;
}

export interface Hypothesis {
  suspectId: SuspectId;
  vectorId: VectorId;
  roomId: RoomId;
}

export interface LogEntry {
  id: string;
  turn: number;
  timestamp: number;
  actorName: string;
  actorSuspectId: SuspectId;
  type: 'roll' | 'move' | 'passage' | 'suggestion' | 'pass' | 'refute' | 'no_refute' | 'accusation' | 'elimination' | 'victory' | 'system';
  message: string;
  details?: {
    suspectId?: SuspectId;
    vectorId?: VectorId;
    roomId?: RoomId;
    refuterName?: string;
    refuterSuspectId?: SuspectId;
    checkedIndices?: number[];
    originPlayerIndex?: number;
    dice?: [number, number];
  };
}

export type TurnPhase =
  | 'awaiting_roll'       // Player can roll dice, use secret passage, stay & suggest (if pulled), or accuse
  | 'moving'              // Dice rolled, waiting for player to pick a highlighted tile/door
  | 'animating_move'      // Token stepping animation in progress
  | 'awaiting_suggestion' // Player entered a room, can formulate hypothesis or end turn / accuse
  | 'refuting'            // Clockwise refutation loop active
  | 'showing_refutation'  // Private reveal of the refuted card to the active player
  | 'awaiting_end_turn'   // After suggestion/refutation resolved, active player can accuse or end turn
  | 'gameover';

export interface RefutationState {
  hypothesis: Hypothesis;
  originPlayerIndex: number;
  currentCheckerIndex: number;
  checkedPlayerIndices: number[];
  matchingCardsForCurrent: CardId[];
  refutedByPlayerIndex: number | null;
  revealedCardId: CardId | null;
  noOneRefuted: boolean;
}

export interface ReachableDestination {
  x: number;
  y: number;
  distance: number;
  roomId: RoomId | null; // non-null if this is a room entry (door corridor -> room)
  path: GridPos[]; // corridor path ending at corridorTile (plus inside slot if room)
}

export interface GameState {
  version: number;
  turnNumber: number;
  activePlayerIndex: number;
  players: Player[];
  solution: Hypothesis;
  phase: TurnPhase;
  dice: [number, number] | null;
  reachableTargets: ReachableDestination[];
  hasUsedPassageThisTurn: boolean;
  hasSuggestedThisTurn: boolean;
  refutation: RefutationState | null;
  /** Destino hacia el que camina la ficha mientras dura la animación */
  pendingMove: ReachableDestination | null;
  audit: ActiveAudit | null;
  usedAuditIds: string[];
  winnerPlayerIndex: number | null;
  finalAccusation: {
    playerIndex: number;
    hypothesis: Hypothesis;
    correct: boolean;
  } | null;
  log: LogEntry[];
  educationLevel: EducationLevel;
  auditChallengesEnabled: boolean;
  auditBonusApplied: number;
  createdAt: number;
  updatedAt: number;
}

export type AppScreen = 'title' | 'setup' | 'playing';
