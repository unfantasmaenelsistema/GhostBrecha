import type { AuditQuestion, EducationLevel, RoomId } from './types';

/**
 * Preguntas de las Pistas de Auditoría: dos por estancia y nivel.
 * La primera opción es siempre la correcta; el motor las baraja al mostrarlas.
 */
type Row = [question: string, options: [string, string, string], explanation: string];

const BANK: Record<RoomId, Record<EducationLevel, [Row, Row]>> = {
  cpd: {
    basico: [
      ['¿Qué control reduce más los accesos no autorizados al CPD?', ['Tarjeta y biometría con registro de entradas', 'Un cartel de «solo personal autorizado» en la puerta', 'Una llave común guardada en recepción'], 'Combinar dos factores y dejar registro permite saber quién entró y cuándo.'],
      ['¿Para qué sirve un SAI en la sala de servidores?', ['Mantener la corriente si hay un corte', 'Enfriar los equipos cuando sube la temperatura', 'Guardar una copia de los datos cada noche'], 'Da tiempo a apagar con orden o a que arranque el grupo electrógeno.'],
    ],
    intermedio: [
      ['Roban un disco de un servidor apagado. ¿Qué protege los datos?', ['El cifrado completo del disco', 'La contraseña de inicio de sesión del sistema', 'Los permisos de las carpetas'], 'Los permisos y la contraseña los aplica el sistema operativo; al leer el disco desde otro equipo no actúan.'],
      ['¿Qué aporta un RAID 1 en un servidor?', ['Seguir funcionando si falla un disco', 'Recuperar los archivos borrados por error', 'Protegerse frente a un ransomware'], 'RAID da disponibilidad, pero replica también los borrados y el cifrado: no sustituye a la copia.'],
    ],
    experto: [
      ['¿Qué riesgo tiene dejar expuesta la interfaz de gestión (BMC/IPMI) de un servidor?', ['Permite controlarlo aunque esté apagado', 'Impide actualizar el sistema operativo', 'Reduce la velocidad de la red de datos'], 'Funciona al margen del sistema operativo. Debe ir en una red de gestión aislada.'],
      ['¿Qué comprueba el arranque seguro (Secure Boot)?', ['La firma del software que arranca el equipo', 'La contraseña del disco antes de arrancar', 'Que no haya memorias USB conectadas al equipo'], 'Impide cargar gestores de arranque sin una firma de confianza, como los de un bootkit.'],
    ],
  },
  soc: {
    basico: [
      ['¿Qué hace un SIEM en un centro de operaciones?', ['Reunir y relacionar registros para alertar', 'Reparar los equipos infectados a distancia', 'Hacer copias de seguridad de los servidores'], 'Al cruzar eventos de muchas fuentes aparecen patrones que por separado pasan inadvertidos.'],
      ['¿Qué es un falso positivo?', ['Una alerta por algo que era legítimo', 'Un ataque que no generó ninguna alerta', 'Un usuario que miente sobre su identidad'], 'El caso contrario, un ataque que pasa sin alerta, es un falso negativo.'],
    ],
    intermedio: [
      ['Un usuario inicia sesión en Alicante y, diez minutos después, en Singapur. ¿Qué indica?', ['Posible robo de credenciales', 'Un error de la zona horaria del equipo', 'Un cambio normal de proveedor de Internet'], 'Se llama «viaje imposible». Conviene comprobar si usaba una VPN y revocar la sesión.'],
      ['¿Por qué deben tener la misma hora todos los equipos?', ['Para ordenar bien los sucesos de un incidente', 'Para que las copias de seguridad ocupen menos', 'Para que no caduquen las contraseñas'], 'Sin sincronización por NTP es muy difícil reconstruir la secuencia del ataque.'],
    ],
    experto: [
      ['¿Qué evita perder evidencias si el atacante borra los registros locales?', ['Reenviarlos al momento a un almacén inmutable', 'Guardarlos comprimidos en otra carpeta del servidor', 'Aumentar el tamaño máximo del registro'], 'Una copia externa que solo permite añadir conserva la traza aunque caiga el equipo.'],
      ['¿Para qué se usa una regla YARA?', ['Reconocer malware por patrones en archivos', 'Bloquear direcciones IP en el cortafuegos', 'Puntuar la gravedad de una vulnerabilidad'], 'Describe cadenas y condiciones que identifican familias de malware.'],
    ],
  },
  ceo: {
    basico: [
      ['Llega un correo urgente «del CEO» pidiendo una transferencia secreta. ¿Qué haces?', ['Confirmarlo por teléfono en su número habitual', 'Responder al correo para pedir que lo confirme', 'Hacerla y avisar después a contabilidad'], 'Si respondes al correo, contesta el estafador. Hay que verificar por otro canal.'],
      ['¿Qué propone una política de mesas limpias?', ['No dejar documentos ni sesiones a la vista', 'Desinfectar los teclados cada semana', 'Usar un único monitor en cada puesto'], 'Un papel o una pantalla sin bloquear bastan para filtrar información.'],
    ],
    intermedio: [
      ['¿Qué segundo factor resiste mejor el phishing?', ['Una llave FIDO2 o passkey', 'Un código de seis cifras por SMS', 'Una notificación para aprobar en el móvil'], 'FIDO2 va ligado al dominio real. Los códigos y avisos se pueden pedir desde una web falsa.'],
      ['¿Qué es el «whaling»?', ['Phishing dirigido a directivos', 'Phishing enviado a miles de personas', 'Phishing realizado por llamada de voz'], 'Por voz se llama vishing. El whaling se prepara a medida de un cargo importante.'],
    ],
    experto: [
      ['Una videollamada del CEO pide un pago y la imagen parece real. ¿Qué control sirve?', ['Doble aprobación con un canal acordado antes', 'Pedirle que encienda bien la cámara y repita la orden', 'Comprobar que su nombre aparece en la llamada'], 'Un deepfake puede imitar cara y voz. El proceso no debe depender de reconocer a la persona.'],
      ['¿Qué indica el RTO de un servicio?', ['El tiempo máximo para recuperarlo', 'Los datos que se pueden llegar a perder', 'El coste anual de tenerlo parado'], 'Los datos que se pueden perder los marca el RPO.'],
    ],
  },
  redes: {
    basico: [
      ['¿Para qué se separa una red en VLAN?', ['Para que una infección no llegue a todo', 'Para que los cables de red duren más tiempo', 'Para no tener que usar contraseñas'], 'Con filtrado entre segmentos se frena el movimiento lateral.'],
      ['¿Qué se hace primero con la clave de fábrica de un switch?', ['Cambiarla antes de ponerlo en servicio', 'Apuntarla en una etiqueta en el propio equipo', 'Mantenerla para que soporte pueda entrar'], 'Las claves de fábrica están publicadas en los manuales.'],
    ],
    intermedio: [
      ['¿Qué consigue un ataque de ARP spoofing?', ['Interceptar tráfico de la red local', 'Cambiar la dirección IP pública de la empresa', 'Borrar la configuración del router'], 'El atacante se hace pasar por la puerta de enlace. DHCP snooping y DAI ayudan a evitarlo.'],
      ['¿Qué protocolo conviene para administrar un switch a distancia?', ['SSH', 'Telnet', 'HTTP'], 'Telnet y HTTP envían las credenciales sin cifrar.'],
    ],
    experto: [
      ['¿Qué estándar exige autenticarse antes de dar red en un puerto del switch?', ['IEEE 802.1X', 'IEEE 802.1Q', 'IEEE 802.3af'], '802.1Q etiqueta las VLAN y 802.3af alimenta equipos por el cable.'],
      ['¿Cómo se evita el salto de VLAN por doble etiquetado?', ['No usando la VLAN nativa para usuarios', 'Activando la negociación automática de troncales', 'Usando la VLAN 1 en todos los puertos'], 'Conviene una VLAN nativa sin uso y desactivar la negociación automática de troncales.'],
    ],
  },
  backups: {
    basico: [
      ['¿Qué dice la regla 3-2-1?', ['Tres copias, dos soportes y una fuera', 'Tres copias al día, dos a la semana y una al mes', 'Tres servidores, dos discos y una nube'], 'Combina soportes y lugares para que un solo desastre no acabe con todo.'],
      ['¿Cómo sabes que una copia sirve?', ['Restaurándola de prueba cada cierto tiempo', 'Mirando que el programa indique «completada»', 'Comprobando que ocupa mucho espacio'], 'Muchas empresas descubren que su copia no funciona el día que la necesitan.'],
    ],
    intermedio: [
      ['¿Qué caracteriza a una copia inmutable?', ['No se puede borrar durante su retención', 'Se guarda siempre en el mismo servidor', 'Solo la puede leer quien la creó'], 'Ni siquiera un administrador comprometido puede destruirla antes de plazo.'],
      ['¿Qué guarda una copia diferencial?', ['Lo cambiado desde la última completa', 'Lo cambiado desde la última copia de cualquier tipo', 'Todos los datos en cada ejecución'], 'La que parte de la última copia de cualquier tipo es la incremental.'],
    ],
    experto: [
      ['¿Por qué no conviene unir al dominio el servidor de copias?', ['Si cae el dominio, caerían también las copias', 'El dominio limita el tamaño de los archivos', 'Las copias dejarían de poder cifrarse'], 'Los atacantes buscan primero las copias: hay que darles credenciales separadas.'],
      ['Con un RPO de 4 horas, ¿qué frecuencia de copia hace falta?', ['Al menos una cada 4 horas', 'Una diaria que tarde menos de 4 horas', 'Una semanal guardada 4 semanas'], 'El RPO marca los datos que se pueden perder y, con ello, el intervalo máximo entre copias.'],
    ],
  },
  juntas: {
    basico: [
      ['Encuentras un USB sin etiqueta en la sala. ¿Qué haces?', ['Llevarlo a seguridad sin conectarlo', 'Conectarlo para averiguar de quién es', 'Analizarlo con el antivirus de tu portátil'], 'Un BadUSB actúa como un teclado en cuanto se conecta: el antivirus llega tarde.'],
      ['Vas a compartir pantalla en una reunión. ¿Qué es lo prudente?', ['Compartir solo la ventana necesaria', 'Compartir el escritorio y cerrar el correo', 'Compartir todo y avisar de que es confidencial'], 'Así no aparecen notificaciones, pestañas ni documentos ajenos a la reunión.'],
    ],
    intermedio: [
      ['¿A qué red se conecta el portátil de un proveedor?', ['A una de invitados aislada', 'A la interna, con un usuario temporal', 'A la de cualquier puesto que esté libre'], 'La empresa no controla ese equipo, así que no debe ver los recursos internos.'],
      ['¿Qué evita que entren desconocidos en una videollamada?', ['Una sala de espera y un código por reunión', 'Usar siempre el mismo enlace para el equipo', 'Desactivar la cámara de los asistentes'], 'Un enlace fijo acaba circulando y sirve para cualquier reunión futura.'],
    ],
    experto: [
      ['¿Qué se busca en un ejercicio de mesa (tabletop)?', ['Ensayar decisiones ante una crisis simulada', 'Medir la velocidad de la red en hora punta', 'Explotar fallos reales en producción'], 'Descubre huecos en el plan y en los contactos sin tocar los sistemas.'],
      ['Tras una brecha con datos personales de riesgo, ¿qué plazo da el RGPD para notificar?', ['72 horas desde que se conoce', '24 horas desde que se produce', '7 días laborables desde que se cierra'], 'Se notifica a la autoridad de control; si el riesgo es alto, también a los afectados.'],
    ],
  },
  laboratorio: {
    basico: [
      ['¿Por qué se trabaja sobre una copia de la evidencia?', ['Para no alterar la original', 'Para que el análisis vaya más rápido', 'Para poder borrar los archivos inútiles'], 'Si se modifica la original, puede perder su validez como prueba.'],
      ['¿Dónde se abre un archivo sospechoso para estudiarlo?', ['En una máquina virtual aislada', 'En un portátil de la oficina con antivirus', 'En el servidor, que es más potente'], 'El aislamiento evita que el malware llegue a los sistemas reales.'],
    ],
    intermedio: [
      ['¿Qué hace un bloqueador de escritura?', ['Permite leer un disco sin modificarlo', 'Impide que el malware se ejecute en el equipo', 'Cifra la evidencia al copiarla'], 'Solo con conectar un disco, el sistema puede cambiar fechas y archivos.'],
      ['¿Para qué se calcula el hash de una imagen forense?', ['Para demostrar que no ha cambiado', 'Para reducir el espacio que ocupa', 'Para ocultar su contenido a terceros'], 'Si el hash coincide después, la copia es idéntica a la que se adquirió.'],
    ],
    experto: [
      ['¿Qué se adquiere primero en un equipo encendido?', ['La memoria RAM', 'La imagen del disco', 'La copia de seguridad'], 'Según el orden de volatilidad, primero va lo que desaparece al apagar.'],
      ['Un malware no hace nada en la sandbox. ¿Qué puede ocurrir?', ['Que detecte el entorno virtual y se oculte', 'Que esté firmado y por eso no se ejecute', 'Que solo funcione conectado a un dominio'], 'Muchas muestras buscan rastros de virtualización o esperan actividad humana.'],
    ],
  },
  cafeteria: {
    basico: [
      ['¿Qué te protege mejor en una Wi-Fi pública?', ['Usar la VPN de la empresa', 'Comprobar que la red tiene contraseña', 'Navegar en modo incógnito'], 'Una contraseña que conoce todo el local no te aísla del resto, y el modo incógnito no cifra nada.'],
      ['¿Qué es el «shoulder surfing»?', ['Mirar la pantalla o el teclado de otra persona', 'Usar la conexión Wi-Fi del vecino sin permiso', 'Seguir a alguien para entrar en un edificio'], 'Un filtro de privacidad y sentarse de espaldas a la pared ayudan.'],
    ],
    intermedio: [
      ['¿En qué consiste un «Evil Twin»?', ['Un punto de acceso que imita a otro legítimo', 'Un virus que duplica los archivos del equipo', 'Un usuario con dos cuentas en la empresa'], 'El móvil puede conectarse solo si ya conoce el nombre de la red.'],
      ['El navegador avisa de un certificado no válido en la Wi-Fi del bar. ¿Qué haces?', ['Desconectarme de esa red', 'Aceptar el aviso si la web me suena', 'Recargar la página hasta que no salga'], 'Puede haber alguien interceptando la conexión.'],
    ],
    experto: [
      ['¿Qué aporta WPA3 frente a WPA2 con clave compartida?', ['Resiste el ataque de diccionario sin conexión', 'Permite usar claves más cortas sin riesgo', 'Oculta el nombre de la red a los demás'], 'Usa el intercambio SAE: capturar el saludo inicial ya no permite probar claves aparte.'],
      ['¿Qué impide el aislamiento de clientes en una Wi-Fi?', ['Que los equipos conectados se vean entre sí', 'Que se conecten equipos sin antivirus', 'Que alguien copie el nombre de la red'], 'Cada dispositivo solo puede hablar con la salida a Internet.'],
    ],
  },
  recepcion: {
    basico: [
      ['¿Qué es el «tailgating»?', ['Entrar pegado a alguien que sí tiene acceso', 'Prestar la tarjeta a otro compañero', 'Aparcar en una plaza reservada'], 'Sujetar la puerta por cortesía basta para saltarse el control.'],
      ['Un técnico sin cita dice venir a revisar la fibra. ¿Qué haces?', ['Llamar a quien lo haya contratado', 'Dejarle pasar si lleva uniforme', 'Pedirle el nombre y darle una tarjeta'], 'El uniforme se compra. Hay que confirmar la visita y acompañarla.'],
    ],
    intermedio: [
      ['¿Qué se hace con la tarjeta de quien deja la empresa?', ['Anularla el mismo día en el sistema', 'Guardarla para la siguiente persona', 'Esperar a que caduque a fin de año'], 'La baja debe desactivar a la vez los accesos físicos y los digitales.'],
      ['¿Qué riesgo tiene un libro de visitas abierto en el mostrador?', ['Muestra a cualquiera datos de otras personas', 'Permite clonar las tarjetas de los visitantes', 'Impide saber quién está en el edificio'], 'Es un tratamiento de datos personales: deben quedar fuera de la vista.'],
    ],
    experto: [
      ['¿Qué evita mejor la clonación de tarjetas de acceso?', ['Tarjetas con autenticación criptográfica', 'Tarjetas de 125 kHz con número largo', 'Tarjetas con la foto del titular impresa'], 'Las de 125 kHz emiten un número fijo que se copia en segundos.'],
      ['¿Qué hace un sistema «antipassback»?', ['Impide reutilizar una tarjeta sin haber salido', 'Bloquea la tarjeta tras tres intentos fallidos', 'Avisa cuando la puerta queda abierta'], 'Evita que alguien pase su tarjeta hacia atrás para colar a otra persona.'],
    ],
  },
};

export const AUDIT_QUESTIONS: AuditQuestion[] = (Object.keys(BANK) as RoomId[]).flatMap((roomId) =>
  (Object.keys(BANK[roomId]) as EducationLevel[]).flatMap((difficulty) =>
    BANK[roomId][difficulty].map(([question, options, explanation], i) => ({
      id: `${roomId}-${difficulty}-${i + 1}`,
      roomId,
      difficulty,
      question,
      options,
      correctIndex: 0 as const,
      explanation,
    }))
  )
);
