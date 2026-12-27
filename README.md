# CIBERCLUEDO: Brecha en la Corporación

Juego web de deducción clásica inspirado en **Cluedo**, ambientado en ciberseguridad y diseñado como un plano arquitectónico *Cyber-Noir* interactivo. Funciona **100 % en el cliente** (sin backend, sin base de datos y sin API keys externas) y está preparado para desplegarse directamente en **GitHub Pages** gracias a la configuración de rutas relativas (`base: './'` en `vite.config.ts`).

---

## Características principales

- **Tablero arquitectónico 24×25**: plano interactivo en SVG con pasillos cuadriculados y coordenadas (`A–X`, `1–25`), 9 estancias diferenciadas con mobiliario técnico, puertas marcadas, el **Sobre Confidencial (Archivo Cifrado)** en el centro y **pasadizos secretos diagonales** funcionales.
- **Reglas oficiales completas de Cluedo**:
  - Configuración de **3 a 6 jugadores** (cualquier combinación de **Humanos** en el mismo dispositivo y bots **CPU**).
  - Reparto oculto de 1 Sospechoso, 1 Vector de Ataque y 1 Estancia en el Archivo Cifrado; las 18 pistas restantes se reparten equitativamente.
  - Movimiento real por cuadrícula mediante **BFS** (búsqueda en anchura) respetando paredes y casillas ocupadas en pasillos, deteniéndose al entrar en una estancia.
  - **Sospechas (Hipótesis)** con traslado automático de la ficha del sospechoso nombrado a la sala actual.
  - **Refutación en sentido horario** con pantallas intermedias de privacidad (*«Pasa el turno a [Jugador] - Pulsa para ver»*) cuando juegan varios humanos en el mismo equipo.
  - **Acusación Final** con revelación animada del Archivo Cifrado (o eliminación del turno manteniendo la obligación de refutar si se falla).
- **Inteligencia Artificial (CPU)**: los bots llevan su propia libreta interna, priorizan estancias no descartadas, utilizan pasadizos secretos cuando les conviene, refutan correctamente y lanzan la Acusación Final al deducir la solución.
- **Libreta Forense y Registro**: siempre visibles en el panel lateral con marcado cíclico (`sin marcar → ✕ descartado → ? sospechoso → ✓ confirmado`), notas por fila y registro cronológico de sospechas y refutaciones sin revelar qué carta se enseñó.
- **Audio sintetizado (Web Audio API)**: efectos para dados, pasos, puertas, pasadizos secretos, revelación de pistas, suspense y victoria, con botón de silencio (*Mute*).
- **Persistencia local (`localStorage`)**: guardado automático de la partida con botón **«Continuar partida»** al recargar, además de conservación de los logros educativos desbloqueados.

---

## Funcionalidades educativas

1. **Fichas didácticas (21 elementos)**: accesibles desde el icono de información (`i`) en la *Libreta*, pulsando cualquier carta en *Mis Cartas* o desde la pestaña *Guía → Fichas*. Cada ficha detalla cómo funciona, riesgo real, indicador de compromiso (**IoC**) y mitigación **Blue Team**.
2. **Pistas de Auditoría opcionales**: al entrar por primera vez en una estancia (o al cruzar un pasadizo secreto a una sala no visitada), puedes responder una pregunta rápida de ciberseguridad adaptada al nivel elegido. Si aciertas, obtienes **+1 casilla de movimiento** en tu siguiente tirada. Puedes omitir la pregunta en cualquier momento.
3. **Nivel de dificultad educativa**: selector **Básico**, **Intermedio** y **Experto** al configurar la partida, que ajusta tanto las preguntas de auditoría como la visibilidad inicial de la ayuda lógica.
4. **Pista del SOC (deducción lógica)**: panel desplegable en la *Libreta* que analiza únicamente tus propios descartes y el registro público (sin hacer trampas ni consultar la solución) para señalar categorías aisladas o sospechas que nadie pudo refutar.
5. **Informe Post-Incidente (Kill Chain)**: al finalizar la partida puedes alternar entre las cartas del *Archivo Cifrado* y un informe que explica la secuencia de ataque del culpable, vector y estancia, junto con 3 medidas defensivas reales.
6. **Glosario interactivo y Medallas de aprendizaje**: pestaña **Guía** con buscador de 15 términos clave de ciberseguridad y **6 logros** persistentes (*Primer Análisis*, *Auditor en Prácticas*, *Escudo Blue Team*, *Deducción Pura*, *Maestro del Plano* y *Caso Cerrado*).

---

## Los 21 elementos del misterio

### Sospechosos (6)

| Ficha | Color | Rol | Inicio |
| :--- | :--- | :--- | :--- |
| **Agente Scarlet** | Rojo | Pentester | `Q1` |
| **Coronel Root** | Amarillo | CISO | `A8` |
| **Sra. Proxy** | Blanco | SysAdmin | `H25` |
| **Sr. Kernel** | Verde | DevOps | `Q25` |
| **Sra. Firewall** | Azul | Auditora | `X8` |
| **Prof. Cipher** | Morado | Criptógrafo | `X18` |

### Vectores de Ataque (6)

| Código | Vector | Descripción |
| :--- | :--- | :--- |
| `VEC-01` | **USB BadUSB** | Inyección HID física |
| `VEC-02` | **Correo de Phishing** | Suplantación dirigida |
| `VEC-03` | **Exploit Zero-Day** | Vulnerabilidad sin parche |
| `VEC-04` | **Ransomware** | Cifrado extorsivo masivo |
| `VEC-05` | **Inyección SQL** | Exfiltración en base de datos |
| `VEC-06` | **Sniffer de Red** | Intercepción de paquetes |

### Estancias (9)

| Código | Estancia | Pasadizo secreto |
| :--- | :--- | :--- |
| `EST-01` | **CPD / Sala de Servidores** | ↔ Recepción / Control de Acceso |
| `EST-02` | **SOC (Centro de Operaciones)** | — |
| `EST-03` | **Despacho del CEO** | ↔ Laboratorio Forense |
| `EST-04` | **Sala de Redes** | — |
| `EST-05` | **Sala de Backups / Cloud** | — |
| `EST-06` | **Sala de Juntas** | — |
| `EST-07` | **Laboratorio Forense** | ↔ Despacho del CEO |
| `EST-08` | **Cafetería (Wi-Fi Pública)** | — |
| `EST-09` | **Recepción / Control de Acceso** | ↔ CPD / Sala de Servidores |

---

## Cómo jugar paso a paso

1. Pulsa **Nueva partida** (o **Continuar partida** si tienes una sesión guardada en el navegador).
2. Elige de **3 a 6 jugadores**, personaliza nombres y fichas, decide quién es **Humano** o **CPU**, selecciona el **Nivel educativo** y activa o desactiva las **Pistas de Auditoría**.
3. En tu turno puedes:
   - **Tirar dados**: se resaltarán en verde todas las casillas de pasillo y puertas alcanzables (a distancia exacta o menor). Haz clic en el destino para mover tu ficha.
   - **Usar pasadizo secreto**: si empiezas en *CPD*, *Recepción*, *Despacho del CEO* o *Laboratorio Forense*, puedes cruzar en diagonal sin tirar los dados.
   - **Formular Sospecha**: al entrar en una estancia (o si otro jugador te trasladó a ella en su turno), elige 1 sospechoso y 1 vector junto con la estancia actual.
   - **Acusación Final**: cuando estés seguro de las 3 cartas del *Archivo Cifrado*, pulsa *Acusación Final*. Si aciertas ganas la partida; si fallas quedas eliminado de moverte y ganar, pero sigues mostrando cartas para refutar.
4. Marca pistas en la **Libreta Forense**, consulta **Pista del SOC** y revisa el **Glosario** o las **Fichas** desde la pestaña **Guía**.

---

## Desarrollo local

### Requisitos

- Node.js 20 o superior
- npm

### Comandos principales

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo en http://localhost:3000
npm run dev

# Comprobación de tipos (TypeScript)
npm run lint

# Ejecutar pruebas unitarias del motor y lógica educativa
npx --yes tsx --test src/game/engine.test.ts src/game/education.test.ts

# Generar build de producción en /dist
npm run build

# Previsualizar el build de producción
npm run preview
```

> **Acceso rápido (modo demostración):** puedes añadir `?autostart=1` a la URL para iniciar directamente una partida de 4 jugadores (1 Humano contra 3 CPU).

---

## Despliegue en GitHub Pages

El proyecto ya incluye `base: './'` en `vite.config.ts`, por lo que todos los activos del build en `dist/` utilizan rutas relativas.

### Opción 1: GitHub Actions (recomendada)

Crea `.github/workflows/deploy.yml` en tu repositorio:

```yaml
name: Desplegar en GitHub Pages

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm install
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

En tu repositorio de GitHub ve a **Settings → Pages → Source** y selecciona **GitHub Actions**.

### Opción 2: Publicación manual de `dist/`

Ejecuta `npm run build` y publica el contenido de la carpeta `dist/` en tu rama `gh-pages` o en cualquier hosting estático (Netlify, Cloudflare Pages, Vercel, etc.).

---

## Estructura del proyecto

```text
├── index.html                        # Punto de entrada HTML, fuentes y metadatos
├── vite.config.ts                    # Vite con base: './' para GitHub Pages
└── src/
    ├── App.tsx                       # Shell del juego, flujo de turnos, IA y persistencia
    ├── index.css                     # Estilos Tailwind v4, paleta Cyber-Noir y animaciones
    ├── game/
    │   ├── types.ts                  # Tipos TypeScript del juego y módulos educativos
    │   ├── data.ts                   # Geometría 24×25, 21 cartas, puertas y pasadizos
    │   ├── engine.ts                 # Reglas oficiales, BFS, refutación, IA y localStorage
    │   ├── education.ts              # 21 fichas, 18 preguntas, glosario, Kill Chain y SOC
    │   ├── audio.ts                  # Sintetizador Web Audio API con mute persistente
    │   ├── engine.test.ts            # Tests unitarios del tablero y reglas de Cluedo
    │   └── education.test.ts         # Tests unitarios de lógica educativa y deducción
    └── components/
        ├── BlueprintBoard.tsx        # Tablero arquitectónico SVG interactivo 24×25
        ├── CardVisuals.tsx           # Iconos SVG, diseño de cartas y dados
        ├── DetectiveNotebook.tsx     # Libreta forense, notas y Pista del SOC
        ├── GuidePanel.tsx            # Glosario buscable, listado de fichas y logros
        ├── SetupModal.tsx            # Configuración de jugadores, nivel y auditorías
        ├── GameModals.tsx            # Mis Cartas, Sospecha, Acusación, Refutación y Final
        └── EducationModals.tsx       # Ficha didáctica y desafío rápido de auditoría
```
