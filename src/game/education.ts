import { CARD_MAP, ROOMS, ROOM_MAP, SUSPECTS, SUSPECT_MAP, VECTORS, VECTOR_MAP } from './data';
import {
  AchievementId,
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

export interface AuditQuestion {
  id: string;
  roomId: RoomId;
  difficulty: EducationLevel;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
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

export const ACHIEVEMENTS_STORAGE_KEY = 'cibercluedo_achievements_v1';

export const CARD_DOSSIERS: Record<CardId, CardDossier> = {
  // Sospechosos
  scarlet: {
    cardId: 'scarlet',
    summary: 'Especialista en pruebas de intrusión autorizadas (Red Team). Conoce fallos de configuración y rutas de movimiento lateral.',
    risk: 'Si sus credenciales o informes de auditoría se filtran, exponen exactamente por dónde entrar.',
    ioc: 'Escaneos de puertos o pruebas desde equipos fuera de la ventana de mantenimiento aprobada.',
    mitigation: 'Autorización escrita estricta, cuentas temporales (JIT) y separación entre pruebas y producción.',
  },
  root: {
    cardId: 'root',
    summary: 'Responsable ejecutivo de seguridad (CISO). Supervisa políticas globales, presupuestos y comités de crisis.',
    risk: 'Objetivo principal de spear-phishing y fraude al CEO por su visibilidad y capacidad de aprobación.',
    ioc: 'Solicitudes urgentes de bypass de controles o accesos excepcionales fuera de proceso.',
    mitigation: 'Verificación por doble canal, MFA resistente a phishing (FIDO2) y principio de mínimo privilegio.',
  },
  proxy: {
    cardId: 'proxy',
    summary: 'Administradora de sistemas y servidores. Gestiona usuarios, parches, proxies y permisos de red.',
    risk: 'Una cuenta privilegiada comprometida permite desactivar alertas y crear puertas traseras persistentes.',
    ioc: 'Nuevos usuarios administradores creados de madrugada o cambios en reglas de firewall sin ticket.',
    mitigation: 'Gestión de accesos privilegiados (PAM), rotación de claves y auditoría inmutable de cambios.',
  },
  kernel: {
    cardId: 'kernel',
    summary: 'Ingeniero DevOps encargado de despliegues continuos (CI/CD), contenedores e infraestructura como código.',
    risk: 'Secretos olvidados en repositorios o pipelines sin revisión pueden propagar malware a toda la nube.',
    ioc: 'Tokens de API expuestos, imágenes de contenedor sin firmar o despliegues no trazados.',
    mitigation: 'Escaneo automático de secretos, firma de artefactos y revisión por pares (four-eyes) en código.',
  },
  firewall: {
    cardId: 'firewall',
    summary: 'Auditora de cumplimiento y seguridad. Accede a registros sensibles, contratos y mapas de arquitectura.',
    risk: 'Una brecha en su equipo expone evidencia de brechas previas, debilidades y datos regulatorios.',
    ioc: 'Descargas masivas de informes de auditoría o copias hacia unidades externas no cifradas.',
    mitigation: 'DLP (prevención de fuga de datos), cifrado en disco y compartición con enlaces caducables.',
  },
  cipher: {
    cardId: 'cipher',
    summary: 'Criptógrafo corporativo. Diseña la gestión de claves, certificados TLS y protocolos de cifrado.',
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
    risk: 'Las firmas antivirus tradicionales no lo detectan hasta que se publica la vulnerabilidad.',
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
    risk: 'Captura contraseñas, cookies de sesión y datos sensibles si viajan sin cifrar.',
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
    risk: 'Un punto de acceso rogue o cable puenteado facilita escuchas e intrusión lateral.',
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

export const AUDIT_QUESTIONS: AuditQuestion[] = [
  // CPD
  {
    id: 'q_cpd_1',
    roomId: 'cpd',
    difficulty: 'basico',
    question: '¿Qué control físico reduce más el riesgo de accesos no autorizados al CPD?',
    options: [
      'Anotar el nombre en una hoja de papel al entrar',
      'Control de acceso biométrico + registro de entradas y CCTV',
      'Dejar la puerta entreabierta para mejorar la ventilación',
    ],
    correctIndex: 1,
    explanation: 'La combinación de autenticación física fuerte (tarjeta + biometría), registro auditable y cámaras disuade y permite investigar incidentes.',
  },
  {
    id: 'q_cpd_2',
    roomId: 'cpd',
    difficulty: 'intermedio',
    question: 'Un atacante consigue acceso físico breve a un servidor apagado. ¿Qué lo protege mejor?',
    options: [
      'Ocultar el icono del disco duro en el escritorio',
      'Cifrado completo de disco (FDE) y arranque seguro (Secure Boot)',
      'Cambiar el fondo de pantalla a uno oscuro',
    ],
    correctIndex: 1,
    explanation: 'Sin cifrado de disco, extraer la unidad física permite leer todos los datos sin pasar por el sistema operativo.',
  },
  // SOC
  {
    id: 'q_soc_1',
    roomId: 'soc',
    difficulty: 'basico',
    question: '¿Cuál es la función principal de un SIEM dentro del SOC?',
    options: [
      'Diseñar folletos corporativos de marketing',
      'Recopilar, correlacionar y alertar sobre eventos de seguridad',
      'Reemplazar por completo las copias de seguridad',
    ],
    correctIndex: 1,
    explanation: 'Un SIEM centraliza registros de red, servidores y endpoints para detectar patrones de ataque a tiempo.',
  },
  {
    id: 'q_soc_2',
    roomId: 'soc',
    difficulty: 'experto',
    question: 'Si un atacante borra los logs locales tras entrar en un servidor, ¿qué diseño evita perder la evidencia?',
    options: [
      'Reenviar logs en tiempo real a un almacenamiento externo inmutable',
      'Guardar los logs únicamente en C:\\Temp',
      'Aumentar el brillo de la pantalla del analista',
    ],
    correctIndex: 0,
    explanation: 'La centralización inmediata en modo solo-añadir (WORM) preserva la trazabilidad aunque el equipo origen sea comprometido.',
  },
  // CEO
  {
    id: 'q_ceo_1',
    roomId: 'ceo',
    difficulty: 'basico',
    question: 'Recibes un correo urgente «del CEO» pidiendo una transferencia confidencial inmediata. ¿Qué haces?',
    options: [
      'Ejecutarla de inmediato para no molestarle',
      'Verificar la petición por otro canal independiente (llamada o presencial)',
      'Responder al mismo correo pidiendo su contraseña',
    ],
    correctIndex: 1,
    explanation: 'El fraude al CEO (BEC) aprovecha la urgencia y la jerarquía; verificar fuera de banda frena el engaño.',
  },
  {
    id: 'q_ceo_2',
    roomId: 'ceo',
    difficulty: 'intermedio',
    question: '¿Qué tipo de MFA es más resistente frente a ataques de phishing en tiempo real?',
    options: [
      'Código SMS de 6 dígitos',
      'Llave física FIDO2 / Passkey vinculada al dominio',
      'Pregunta secreta sobre el nombre de tu mascota',
    ],
    correctIndex: 1,
    explanation: 'FIDO2/WebAuthn comprueba criptográficamente el dominio real, impidiendo que una web falsa reutilice la credencial.',
  },
  // Redes
  {
    id: 'q_redes_1',
    roomId: 'redes',
    difficulty: 'basico',
    question: '¿Por qué es clave segmentar la red corporativa en VLANs separadas?',
    options: [
      'Para limitar el movimiento lateral si un equipo se infecta',
      'Para que los cables duren más años',
      'Para evitar tener que actualizar navegadores',
    ],
    correctIndex: 0,
    explanation: 'La segmentación impide que una infección en invitados o puestos de oficina salte directamente a servidores críticos.',
  },
  {
    id: 'q_redes_2',
    roomId: 'redes',
    difficulty: 'experto',
    question: '¿Qué estándar impide que un portátil desconocido obtenga red solo por enchufarse a un switch?',
    options: [
      'HTTP sin cifrar',
      'IEEE 802.1X (control de acceso a red basado en puerto)',
      'FTP anónimo',
    ],
    correctIndex: 1,
    explanation: '802.1X exige autenticación por certificado o credencial antes de habilitar el tráfico en el puerto del switch.',
  },
  // Backups
  {
    id: 'q_backups_1',
    roomId: 'backups',
    difficulty: 'basico',
    question: '¿Qué significa la regla 3-2-1 para copias de seguridad?',
    options: [
      '3 copias, en 2 medios distintos, con 1 copia fuera de la sede (u offline)',
      'Cambiar la contraseña cada 3, 2 y 1 días',
      '3 usuarios compartiendo 2 servidores con 1 clave',
    ],
    correctIndex: 0,
    explanation: 'Mantiene redundancia real incluso ante ransomware, incendio o pérdida completa de un centro de datos.',
  },
  {
    id: 'q_backups_2',
    roomId: 'backups',
    difficulty: 'intermedio',
    question: '¿Qué caracteriza a una copia de seguridad inmutable (WORM)?',
    options: [
      'Se borra automáticamente cada viernes',
      'No puede modificarse ni eliminarse durante el periodo de retención fijado',
      'Solo almacena archivos de imagen JPG',
    ],
    correctIndex: 1,
    explanation: 'Aunque un atacante robe credenciales de administrador, no podrá destruir los backups inmutables.',
  },
  // Juntas
  {
    id: 'q_juntas_1',
    roomId: 'juntas',
    difficulty: 'basico',
    question: 'Encuentras un USB sin etiqueta olvidado en la mesa de la Sala de Juntas. ¿Qué es lo seguro?',
    options: [
      'Conectarlo en tu portátil para ver de quién es',
      'Entregarlo a Seguridad/IT sin conectarlo a ningún equipo',
      'Usarlo para pasar una presentación urgente',
    ],
    correctIndex: 1,
    explanation: 'Los ataques de USB-dropping y BadUSB confían en la curiosidad humana para ejecutar código al conectarse.',
  },
  {
    id: 'q_juntas_2',
    roomId: 'juntas',
    difficulty: 'intermedio',
    question: '¿A qué red deben conectarse los equipos de proveedores externos en una reunión?',
    options: [
      'A la red interna de servidores',
      'A una red Wi-Fi de invitados aislada de la LAN corporativa',
      'Compartir el punto de red del ordenador de Finanzas',
    ],
    correctIndex: 1,
    explanation: 'Aislar a los visitantes evita exponer recursos internos a equipos que la empresa no controla ni parchea.',
  },
  // Laboratorio
  {
    id: 'q_lab_1',
    roomId: 'laboratorio',
    difficulty: 'intermedio',
    question: '¿Qué es un «bloqueador de escritura» en análisis forense digital?',
    options: [
      'Un programa para bloquear notificaciones del móvil',
      'Un dispositivo hardware/software que evita alterar la evidencia original al leerla',
      'Un antivirus gratuito para navegadores',
    ],
    correctIndex: 1,
    explanation: 'Garantiza la integridad de la evidencia y preserva la cadena de custodia para que el análisis sea válido.',
  },
  {
    id: 'q_lab_2',
    roomId: 'laboratorio',
    difficulty: 'experto',
    question: 'Al detonar malware sospechoso en el laboratorio, ¿qué medida es imprescindible?',
    options: [
      'Usar una sandbox aislada sin conexión a la red corporativa (air-gap)',
      'Desactivar los permisos de lectura para imprimir el código',
      'Ejecutarlo desde el portátil del CISO para ir más rápido',
    ],
    correctIndex: 0,
    explanation: 'Un entorno efímero y aislado impide que el malware se propague lateralmente o contacte con servidores externos.',
  },
  // Cafetería
  {
    id: 'q_caf_1',
    roomId: 'cafeteria',
    difficulty: 'basico',
    question: '¿Qué práctica protege mejor tu sesión al trabajar desde una Wi-Fi pública?',
    options: [
      'Usar VPN corporativa y comprobar que las webs usen HTTPS',
      'Desactivar el firewall para que cargue más rápido',
      'Aceptar cualquier red con el nombre «Free_WiFi» sin preguntar',
    ],
    correctIndex: 0,
    explanation: 'La VPN cifra todo el tráfico y evita que un sniffer o punto falso (Evil Twin) lea tus sesiones.',
  },
  {
    id: 'q_caf_2',
    roomId: 'cafeteria',
    difficulty: 'intermedio',
    question: '¿Qué es el ataque «Evil Twin» en zonas de Wi-Fi abierta?',
    options: [
      'Un virus que duplica los iconos del escritorio',
      'Un punto de acceso falso que imita el nombre de una Wi-Fi legítima para interceptar tráfico',
      'Un cable Ethernet conectado al revés',
    ],
    correctIndex: 1,
    explanation: 'Al conectarse los usuarios engañados, el atacante puede observar credenciales o redirigirlos a portales falsos.',
  },
  // Recepción
  {
    id: 'q_rec_1',
    roomId: 'recepcion',
    difficulty: 'basico',
    question: '¿En qué consiste el «tailgating» en el control de acceso físico?',
    options: [
      'Colarse detrás de un empleado autorizado aprovechando que mantiene la puerta abierta',
      'Actualizar los servidores durante la noche',
      'Enviar un correo masivo de prueba',
    ],
    correctIndex: 0,
    explanation: 'La cortesía cotidiana facilita que un intruso supere tornos o puertas sin pasar su propia credencial.',
  },
  {
    id: 'q_rec_2',
    roomId: 'recepcion',
    difficulty: 'experto',
    question: '¿Qué evita mejor la clonación instantánea de tarjetas de acceso en recepción?',
    options: [
      'Escribir el nombre de la empresa en la tarjeta',
      'Usar tarjetas cifradas modernas (ej. DESFire EV3) en lugar de RFID básico sin cifrado',
      'Plastificar la tarjeta dos veces',
    ],
    correctIndex: 1,
    explanation: 'Las tarjetas de proximidad antiguas (125 kHz) se duplican en segundos con lectores portátiles de bolsillo.',
  },
];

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
  { term: 'Zero-Day', category: 'Amenaza', definition: 'Vulnerabilidad sin parche oficial conocido por el fabricante.', example: 'Exige mitigaciones compensatorias como WAF y segmentación.' },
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
    description: 'Cruzaste un pasadizo secreto entre salas en diagonal.',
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
  rng: () => number = Math.random
): AuditQuestion {
  const inRoom = AUDIT_QUESTIONS.filter((q) => q.roomId === roomId);
  const exact = inRoom.filter((q) => q.difficulty === level);
  const pool = exact.length > 0 ? exact : inRoom;
  return pool[Math.floor(rng() * pool.length)];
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

  // 2. Inspect public no_refute entries (strongest real Cluedo deduction!)
  const noRefutes = state.log.filter((e) => e.type === 'no_refute' && e.details?.suspectId && e.details?.vectorId && e.details?.roomId);
  for (const entry of noRefutes.slice(-3)) {
    const { suspectId, vectorId, roomId } = entry.details!;
    const triad: CardId[] = [suspectId!, vectorId!, roomId!];
    const notInMyHand = triad.filter((c) => !player.hand.includes(c));
    const isOwnTurn = entry.actorName === player.name;

    if (isOwnTurn && notInMyHand.length > 0) {
      insights.push({
        id: `noref_${entry.id}`,
        severity: 'critical',
        title: 'Nadie refutó tu propia sospecha',
        description: `Los elementos que no tienes en tu mano (${notInMyHand.map((c) => CARD_MAP[c].shortName).join(', ')}) son fuertes candidatos del Archivo Cifrado.`,
        relatedCardIds: notInMyHand,
      });
    } else if (!isOwnTurn) {
      insights.push({
        id: `noref_other_${entry.id}`,
        severity: 'deduction',
        title: `Sospecha sin refutar en turno ${entry.turn}`,
        description: `Nadie pudo desmentir a ${entry.actorName}. Si ${entry.actorName} no estaba haciendo un farol con sus propias cartas, esa tríada apunta a la solución.`,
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
