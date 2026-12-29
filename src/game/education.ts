import { AUDIT_QUESTIONS } from './auditData';
import { CARD_MAP, ROOMS, ROOM_MAP, SUSPECTS, SUSPECT_MAP, VECTORS, VECTOR_MAP } from './data';
import {
  AchievementId,
  AuditQuestion,
  CardId,
  EducationLevel,
  GameState,
  Hypothesis,
  RoomId,
  SuspectId,
  VectorId,
} from './types';

export interface CardDossier {
  cardId: CardId;
  summary: string;
  risk: string;
  ioc: string;
  mitigation: string;
}

export interface GlossaryTerm {
  term: string;
  category: 'Rol' | 'Amenaza' | 'Defensa' | 'Infraestructura' | 'Concepto';
  definition: string;
  example: string;
}

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
}

export interface SocInsight {
  id: string;
  severity: 'critical' | 'deduction' | 'tip';
  title: string;
  description: string;
  relatedCardIds?: CardId[];
}

export interface PostIncidentReport {
  headline: string;
  stages: {
    phase: string;
    detail: string;
  }[];
  defenses: string[];
}

export const ACHIEVEMENTS_STORAGE_KEY = 'ghostbrecha_achievements_v1';

export const CARD_DOSSIERS: Record<CardId, CardDossier> = {
  // Sospechosos
  vera: {
    cardId: 'vera',
    summary: 'Especialista en pruebas de intrusión autorizadas (Red Team). Conoce fallos de configuración y rutas de movimiento lateral.',
    risk: 'Si sus credenciales o informes de auditoría se filtran, exponen exactamente por dónde entrar.',
    ioc: 'Escaneos de puertos o pruebas desde equipos fuera de la ventana de mantenimiento aprobada.',
    mitigation: 'Autorización escrita estricta, cuentas temporales (JIT) y separación entre pruebas y producción.',
  },
  blas: {
    cardId: 'blas',
    summary: 'Responsable ejecutivo de seguridad (CISO). Supervisa políticas globales, presupuestos y comités de crisis.',
    risk: 'Objetivo principal de spear-phishing y fraude al CEO por su visibilidad y capacidad de aprobación.',
    ioc: 'Solicitudes urgentes de bypass de controles o accesos excepcionales fuera de proceso.',
    mitigation: 'Verificación por doble canal, MFA resistente a phishing (FIDO2) y principio de mínimo privilegio.',
  },
  nora: {
    cardId: 'nora',
    summary: 'Administradora de sistemas y servidores. Gestiona usuarios, parches, proxies y permisos de red.',
    risk: 'Una cuenta privilegiada comprometida permite desactivar alertas y crear puertas traseras persistentes.',
    ioc: 'Nuevos usuarios administradores creados de madrugada o cambios en reglas de firewall sin ticket.',
    mitigation: 'Gestión de accesos privilegiados (PAM), rotación de claves y auditoría inmutable de cambios.',
  },
  teo: {
    cardId: 'teo',
    summary: 'Ingeniero DevOps encargado de despliegues continuos (CI/CD), contenedores e infraestructura como código.',
    risk: 'Secretos olvidados en repositorios o pipelines sin revisión pueden propagar malware a toda la nube.',
    ioc: 'Tokens de API expuestos, imágenes de contenedor sin firmar o despliegues no trazados.',
    mitigation: 'Escaneo automático de secretos, firma de artefactos y revisión por pares (four-eyes) en código.',
  },
  olga: {
    cardId: 'olga',
    summary: 'Auditora de cumplimiento y seguridad. Accede a registros sensibles, contratos y mapas de arquitectura.',
    risk: 'Una brecha en su equipo expone evidencia de brechas previas, debilidades y datos regulatorios.',
    ioc: 'Descargas masivas de informes de auditoría o copias hacia unidades externas no cifradas.',
    mitigation: 'DLP (prevención de fuga de datos), cifrado en disco y compartición con enlaces caducables.',
  },
  iris: {
    cardId: 'iris',
    summary: 'Criptógrafa corporativa. Diseña la gestión de claves, certificados TLS y protocolos de cifrado.',
    risk: 'Si se roban claves maestras o certificados raíz, el atacante puede descifrar todo el tráfico interno.',
    ioc: 'Certificados emitidos inesperadamente o exportaciones de almacenes de claves (HSM/KMS).',
    mitigation: 'Custodia en HSM, rotación periódica de claves y control de doble custodia (split knowledge).',
  },

  // Vectores de Ataque
  badusb: {
    cardId: 'badusb',
    summary: 'Dispositivo USB manipulado que se hace pasar por teclado (HID) para teclear comandos maliciosos en segundos.',
    risk: 'Evade bloqueos de almacenamiento masivo porque el sistema operativo confía en los teclados físicos.',
    ioc: 'Enumeración repentina de un teclado USB nuevo seguida de PowerShell o terminal oculta.',
    mitigation: 'Bloqueo de puertos físicos innecesarios, listas blancas de dispositivos USB y formación presencial.',
  },
  phishing: {
    cardId: 'phishing',
    summary: 'Correo fraudulento diseñado para engañar al usuario y robar credenciales o ejecutar un archivo adjunto.',
    risk: 'Sigue siendo el vector inicial más frecuente porque ataca al factor humano y salta firewalls.',
    ioc: 'Dominios parecidos (typosquatting), cabeceras SPF/DKIM fallidas y enlaces acortados urgentes.',
    mitigation: 'Filtros DMARC/SPF/DKIM, simulacros periódicos y MFA FIDO2 resistente a suplantación.',
  },
  zeroday: {
    cardId: 'zeroday',
    summary: 'Explotación de un fallo de software aún desconocido por el fabricante y sin parche oficial disponible.',
    risk: 'Las firmas del antivirus no suelen detectarlo porque nadie lo ha visto antes.',
    ioc: 'Cierres inesperados de servicios expuestos, procesos hijo anómalos o tráfico saliente inédito.',
    mitigation: 'Segmentación de red, detección por comportamiento (EDR), WAF y parches virtuales.',
  },
  ransomware: {
    cardId: 'ransomware',
    summary: 'Malware que cifra archivos críticos y sistemas de producción para exigir un rescate económico.',
    risk: 'Puede paralizar la operación corporativa completa en cuestión de horas o minutos.',
    ioc: 'Extensiones desconocidas, borrado de copias shadow (vssadmin) y notas de rescate en escritorios.',
    mitigation: 'Copias inmutables offline (regla 3-2-1), EDR con reversión y mínimo privilegio de red.',
  },
  sqli: {
    cardId: 'sqli',
    summary: 'Inserción de fragmentos SQL maliciosos en formularios o APIs que no validan la entrada del usuario.',
    risk: 'Permite leer, modificar o eliminar bases de datos enteras saltándose la autenticación.',
    ioc: 'Comillas simples, UNION SELECT o errores de base de datos repetidos en logs web.',
    mitigation: 'Consultas parametrizadas (prepared statements), validación estricta y cuentas BD sin privilegios.',
  },
  sniffer: {
    cardId: 'sniffer',
    summary: 'Herramienta que intercepta y analiza paquetes que viajan por la red local o Wi-Fi.',
    risk: 'Captura contraseñas, cookies de sesión y datos que viajen sin cifrar.',
    ioc: 'Tarjetas de red en modo promiscuo, ARP spoofing o certificados HTTPS inesperados.',
    mitigation: 'Cifrado de extremo a extremo (TLS 1.3), VPN corporativa y seguridad de puertos 802.1X.',
  },

  // Estancias
  cpd: {
    cardId: 'cpd',
    summary: 'Centro de Procesamiento de Datos que aloja los servidores críticos, almacenamiento y climatización.',
    risk: 'Acceso físico directo equivale a control casi total si no hay cifrado de disco y bitácora.',
    ioc: 'Aperturas de puertas de rack fuera de horario o desconexión de cables de red de monitorización.',
    mitigation: 'Control biométrico, cámaras CCTV, jaulas de rack cerradas y sensores de intrusión.',
  },
  soc: {
    cardId: 'soc',
    summary: 'Centro de Operaciones de Seguridad donde se correlacionan alertas en el SIEM las 24 horas.',
    risk: 'Si un atacante silencia las alertas aquí, puede operar semanas sin ser detectado.',
    ioc: 'Reglas de correlación deshabilitadas o huecos repentinos en la ingesta de logs.',
    mitigation: 'Logs reenviados a bóveda externa de solo lectura y alertas de salud del propio SIEM.',
  },
  ceo: {
    cardId: 'ceo',
    summary: 'Despacho de la dirección ejecutiva donde se manejan fusiones, estrategias y firmas críticas.',
    risk: 'Alta concentración de dispositivos VIP, documentos impresos y presión por rapidez.',
    ioc: 'Impresiones olvidadas, sesiones abiertas sin bloqueo o correos externos reenviados.',
    mitigation: 'Política de escritorio limpio, bloqueo automático y autenticación sin contraseña.',
  },
  redes: {
    cardId: 'redes',
    summary: 'Cuarto de telecomunicaciones con switches, routers y parcheo de fibra óptica.',
    risk: 'Un punto de acceso no autorizado o un cable puenteado facilita escuchas e intrusión lateral.',
    ioc: 'Puertos desconocidos activos, cambios de VLAN o MAC flapping.',
    mitigation: 'Port Security / 802.1X, deshabilitar puertos sin uso y segmentación por VLAN.',
  },
  backups: {
    cardId: 'backups',
    summary: 'Sala y consola de copias de seguridad y almacenamiento en la nube.',
    risk: 'Es el primer objetivo del ransomware moderno para impedir la recuperación tras cifrado.',
    ioc: 'Eliminación masiva de snapshots, cambios de retención o accesos desde IPs nuevas.',
    mitigation: 'Copias inmutables (WORM / Object Lock), cuentas separadas y simulacros de restauración.',
  },
  juntas: {
    cardId: 'juntas',
    summary: 'Sala de reuniones donde se conectan portátiles externos, proyectores y videoconferencias.',
    risk: 'Tomas Ethernet abiertas y pantallas compartidas exponen credenciales e información estratégica.',
    ioc: 'Dispositivos desconocidos en la red de sala o adaptadores HDMI/USB olvidados.',
    mitigation: 'Red de invitados aislada de la LAN corporativa y revisión periódica de salas.',
  },
  laboratorio: {
    cardId: 'laboratorio',
    summary: 'Laboratorio forense donde se analizan muestras de malware y evidencias digitales.',
    risk: 'Un fallo en el aislamiento puede liberar una muestra viva hacia la red corporativa.',
    ioc: 'Salidas DNS desde máquinas de análisis o uso de discos de evidencia sin bloqueador de escritura.',
    mitigation: 'Red totalmente aislada (air-gap), sandboxes efímeras y cadena de custodia firmada.',
  },
  cafeteria: {
    cardId: 'cafeteria',
    summary: 'Zona común con red Wi-Fi pública y tránsito constante de visitas y empleados.',
    risk: 'Ideal para ataques Man-in-the-Middle, puntos falsos (Evil Twin) y shoulder surfing.',
    ioc: 'Redes Wi-Fi duplicadas con nombres casi idénticos o descargas sospechosas en invitados.',
    mitigation: 'Aislamiento de clientes Wi-Fi, filtros de privacidad de pantalla y uso obligatorio de VPN.',
  },
  recepcion: {
    cardId: 'recepcion',
    summary: 'Primer filtro físico con tornos, registro de visitantes y emisión de tarjetas RFID.',
    risk: 'Vulnerable a tailgating (entrar detrás de un empleado) y clonación rápida de credenciales.',
    ioc: 'Entradas seguidas sin validar tarjeta o pases de visitante no devueltos.',
    mitigation: 'Tornos anti-tailgating, tarjetas cifradas (DESFire) y escolta obligatoria de visitas.',
  },
};

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  { term: 'BadUSB', category: 'Amenaza', definition: 'USB reprogramado para actuar como teclado y teclear comandos ocultos.', example: 'Un pendrive dejado en una sala que abre una terminal automáticamente.' },
  { term: 'Blue Team', category: 'Defensa', definition: 'Equipo encargado de defender, monitorizar y responder a incidentes.', example: 'Analistas del SOC y administradores que cierran brechas.' },
  { term: 'CISO', category: 'Rol', definition: 'Chief Information Security Officer: máximo responsable de ciberseguridad.', example: 'Define políticas, presupuesto y gestión del riesgo corporativo.' },
  { term: 'CPD', category: 'Infraestructura', definition: 'Centro de Procesamiento de Datos que aloja servidores críticos.', example: 'Racks con redundancia eléctrica y acceso biométrico.' },
  { term: 'DLP', category: 'Defensa', definition: 'Prevención de pérdida de datos para detectar exfiltraciones.', example: 'Bloquear el envío de bases de clientes por USB o correo externo.' },
  { term: 'EDR', category: 'Defensa', definition: 'Detección y respuesta en endpoints basada en comportamiento.', example: 'Detectar un ransomware intentando cifrar miles de archivos.' },
  { term: 'Evil Twin', category: 'Amenaza', definition: 'Punto de acceso Wi-Fi falso que suplanta uno legítimo.', example: 'Una red duplicada en una cafetería para capturar credenciales.' },
  { term: 'IoC', category: 'Concepto', definition: 'Indicador de Compromiso: rastro técnico de un ataque o intrusión.', example: 'Una IP maliciosa, hash de malware o cambio anómalo de permisos.' },
  { term: 'Kill Chain', category: 'Concepto', definition: 'Secuencia de fases que sigue un ataque desde el acceso hasta el impacto.', example: 'Phishing → ejecución → movimiento lateral → exfiltración.' },
  { term: 'MFA / FIDO2', category: 'Defensa', definition: 'Autenticación multifactor; FIDO2 protege además contra phishing.', example: 'Llave física de seguridad vinculada al dominio oficial.' },
  { term: 'Pentester', category: 'Rol', definition: 'Especialista que simula ataques reales con permiso (Red Team).', example: 'Identifica fallos antes de que los explote un atacante real.' },
  { term: 'Ransomware', category: 'Amenaza', definition: 'Software malicioso que cifra sistemas para pedir rescate.', example: 'Parálisis de archivos acompañada de borrado de copias shadow.' },
  { term: 'SIEM', category: 'Infraestructura', definition: 'Plataforma que centraliza y correlaciona eventos de seguridad.', example: 'Cruzar logs de VPN y servidor para detectar accesos imposibles.' },
  { term: 'SQLi (Inyección SQL)', category: 'Amenaza', definition: 'Inyección de código SQL en entradas sin validar.', example: 'Usar parámetros preparados evita que el atacante manipule consultas.' },
  { term: 'Zero-Day', category: 'Amenaza', definition: 'Vulnerabilidad para la que todavía no existe parche del fabricante.', example: 'Exige mitigaciones compensatorias como WAF y segmentación.' },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_dossier',
    title: 'Primer Análisis',
    description: 'Consultaste una ficha didáctica o término del glosario.',
  },
  {
    id: 'first_audit',
    title: 'Auditor en Prácticas',
    description: 'Acertaste tu primera Pista de Auditoría al entrar en una estancia.',
  },
  {
    id: 'blue_team_shield',
    title: 'Escudo Blue Team',
    description: 'Acertaste 3 Pistas de Auditoría en una misma partida.',
  },
  {
    id: 'pure_deduction',
    title: 'Deducción Pura',
    description: 'Utilizaste la Pista del SOC para revisar deducciones lógicas.',
  },
  {
    id: 'passage_master',
    title: 'Maestro del Plano',
    description: 'Cruzaste un conducto técnico entre estancias.',
  },
  {
    id: 'case_closed',
    title: 'Caso Cerrado',
    description: 'Resolviste correctamente el Archivo Cifrado.',
  },
];

export function pickAuditQuestion(
  roomId: RoomId,
  level: EducationLevel,
  usedIds: string[] = [],
  rng: () => number = Math.random
): AuditQuestion {
  const pool = AUDIT_QUESTIONS.filter((q) => q.roomId === roomId && q.difficulty === level);
  const fresh = pool.filter((q) => !usedIds.includes(q.id));
  const from = fresh.length > 0 ? fresh : pool;
  return from[Math.floor(rng() * from.length)];
}

export function buildPostIncidentReport(solution: Hypothesis): PostIncidentReport {
  const suspect = SUSPECT_MAP[solution.suspectId];
  const vector = VECTOR_MAP[solution.vectorId];
  const room = ROOM_MAP[solution.roomId];
  const suspectDossier = CARD_DOSSIERS[solution.suspectId];
  const vectorDossier = CARD_DOSSIERS[solution.vectorId];
  const roomDossier = CARD_DOSSIERS[solution.roomId];

  return {
    headline: `Incidente atribuido a ${suspect.name} (${suspect.role}) mediante ${vector.name} en ${room.name}.`,
    stages: [
      {
        phase: '1. Vector de entrada',
        detail: `${vector.name}: ${vectorDossier.summary}`,
      },
      {
        phase: '2. Escenario comprometido',
        detail: `La acción tuvo lugar en ${room.name}. ${roomDossier.risk}`,
      },
      {
        phase: '3. Perfil del autor',
        detail: `Aprovechando su rol como ${suspect.role} (${suspect.name}). ${suspectDossier.risk}`,
      },
      {
        phase: '4. Indicadores de compromiso (IoC)',
        detail: `${vectorDossier.ioc}`,
      },
    ],
    defenses: [
      vectorDossier.mitigation,
      roomDossier.mitigation,
      suspectDossier.mitigation,
    ],
  };
}

/**
 * Pure logical deduction helper for "Pista del SOC" — never peeks at state.solution!
 * Uses only the player's notebook + public game log (unanswered suggestions & own hand).
 */
export function computeSocInsights(state: GameState, playerIndex: number): SocInsight[] {
  const player = state.players[playerIndex];
  if (!player) return [];

  const insights: SocInsight[] = [];

  const remainingSuspects = SUSPECTS.filter((s) => player.notebook[s.id].mark !== 'ruled_out');
  const remainingVectors = VECTORS.filter((v) => player.notebook[v.id].mark !== 'ruled_out');
  const remainingRooms = ROOMS.filter((r) => player.notebook[r.id].mark !== 'ruled_out');

  // 1. Check if any category is already narrowed to 1 candidate
  if (remainingSuspects.length === 1) {
    insights.push({
      id: 'narrow_suspect',
      severity: 'critical',
      title: `Sospechoso aislado: ${remainingSuspects[0].shortName}`,
      description: 'Has descartado a los otros 5 sospechosos. Si tus descartes son exactos, esta ficha está en el Archivo Cifrado.',
      relatedCardIds: [remainingSuspects[0].id],
    });
  }
  if (remainingVectors.length === 1) {
    insights.push({
      id: 'narrow_vector',
      severity: 'critical',
      title: `Vector aislado: ${remainingVectors[0].shortName}`,
      description: 'Solo queda un vector sin descartar en tu libreta. Verifica que coincida con las refutaciones observadas.',
      relatedCardIds: [remainingVectors[0].id],
    });
  }
  if (remainingRooms.length === 1) {
    insights.push({
      id: 'narrow_room',
      severity: 'critical',
      title: `Estancia aislada: ${remainingRooms[0].shortName}`,
      description: 'Solo queda una estancia sin descartar en tu libreta.',
      relatedCardIds: [remainingRooms[0].id],
    });
  }

  // 2. Inspect public no_refute entries (strongest deduction)
  const noRefutes = state.log.filter((e) => e.type === 'no_refute' && e.details?.suspectId && e.details?.vectorId && e.details?.roomId);
  for (const entry of noRefutes.slice(-3)) {
    const { suspectId, vectorId, roomId } = entry.details!;
    const triad: CardId[] = [suspectId!, vectorId!, roomId!];
    const notInMyHand = triad.filter((c) => !player.hand.includes(c));
    const isOwnTurn = entry.actorSuspectId === player.suspectId;

    if (isOwnTurn && notInMyHand.length > 0) {
      insights.push({
        id: `noref_${entry.id}`,
        severity: 'critical',
        title: 'Nadie refutó tu propia sospecha',
        description: `Los elementos que no tienes en tu mano (${notInMyHand.map((c) => CARD_MAP[c].shortName).join(', ')}) están con seguridad en el Archivo Cifrado: nadie más los tiene.`,
        relatedCardIds: notInMyHand,
      });
    } else if (!isOwnTurn) {
      insights.push({
        id: `noref_other_${entry.id}`,
        severity: 'deduction',
        title: `Sospecha sin refutar en turno ${entry.turn}`,
        description: `Nadie pudo desmentir a ${entry.actorName}. Si ${entry.actorName} no nombró cartas suyas, esa combinación es la solución.`,
        relatedCardIds: triad,
      });
    }
  }

  // 3. Check general progress hint if few deductions yet
  const ruledOutCount = Object.values(player.notebook).filter((n) => n.mark === 'ruled_out').length;
  if (insights.length === 0) {
    insights.push({
      id: 'progress_tip',
      severity: 'tip',
      title: `Progreso de análisis: ${ruledOutCount}/18 descartes`,
      description: `Aún quedan ${remainingSuspects.length} sospechosos, ${remainingVectors.length} vectores y ${remainingRooms.length} estancias posibles. Entra en salas aún no descartadas para forzar refutaciones.`,
    });
  }

  return insights;
}

export function loadUnlockedAchievements(): AchievementId[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AchievementId[]) : [];
  } catch {
    return [];
  }
}

export function saveUnlockedAchievements(ids: AchievementId[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // ignore storage errors
  }
}

export function unlockAchievement(current: AchievementId[], id: AchievementId): { list: AchievementId[]; newlyUnlocked: boolean } {
  if (current.includes(id)) {
    return { list: current, newlyUnlocked: false };
  }
  const list = [...current, id];
  saveUnlockedAchievements(list);
  return { list, newlyUnlocked: true };
}
