<div align="center">
  <a href="https://www.unfantasmaenelsistema.com/">
    <img src="./public/logo.png" alt="Logo de Un Fantasma en el Sistema" width="96" />
  </a>

# GhostBrecha

**[▶ Abrir GhostBrecha](https://unfantasmaenelsistema.github.io/GhostBrecha/)**
</div>

Juego de deducción para el aula. Alguien ha abierto una brecha en la sede: hay que averiguar **quién** fue, **qué ataque** usó y **desde qué estancia**. Juegan de tres a seis (personas o CPU) en la misma pantalla. Funciona en el navegador, **sin cuentas, sin servidor y sin instalar nada**.

Proyecto de [Un Fantasma en el Sistema](https://www.unfantasmaenelsistema.com/).

![Plano de la sede durante una partida](./docs/screenshots/tablero.png)

![Pista de Auditoría](./docs/screenshots/auditoria.png)

## Cómo se juega

1. Hay 21 cartas: 6 sospechosos, 6 vectores de ataque y 9 estancias. Una de cada tipo va al Archivo Cifrado y el resto se reparte.
2. En tu turno tiras los dados y te mueves por el plano. Dos parejas de estancias están unidas por un conducto técnico.
3. Dentro de una estancia puedes formular una sospecha. Por orden, quien tenga alguna de esas cartas te enseña una en secreto, y queda anotada en tu libreta.
4. Cuando lo tengas claro, haz la Acusación Final. Solo hay una oportunidad: si fallas, sigues refutando, pero ya no puedes ganar.

Si juegan varias personas, la pantalla se tapa y pide pasar el dispositivo antes de mostrar cartas o libretas.

## Qué se aprende jugando

- **54 preguntas** en tres niveles (básico, intermedio y experto), ligadas a cada estancia. Acertar da una casilla más en la siguiente tirada.
- **21 fichas** con el riesgo, los indicios y la defensa de cada carta.
- **Pista del SOC:** explica qué se puede deducir con lo que ya sabes, sin mirar la solución.
- **Glosario** con buscador e **informe final** con las medidas que habrían evitado el incidente.

## Límites

- Todos juegan en la misma pantalla; no hay partida en red.
- La partida se guarda sola en ese navegador. Si se borran sus datos, se pierde.
- La solución y las respuestas están en el navegador, así que no sirve para poner nota.
- Las tipografías se cargan de Google Fonts; sin conexión se usan las del sistema.

## Desarrollo

Con [Bun](https://bun.sh/):

```bash
bun install
bun run dev
```

| Comando | Qué hace |
| --- | --- |
| `bun run test` | Pruebas de reglas y de partidas completas |
| `bun run lint` | Comprobación de tipos |
| `bun run build` | Compila en `dist/` |

| Archivo | Contenido |
| --- | --- |
| `src/game/engine.ts` | Reglas y CPU, sin interfaz ni temporizadores |
| `src/game/data.ts` | Plano, puertas y cartas |
| `src/game/auditData.ts` | Banco de preguntas |
| `src/game/education.ts` | Fichas, glosario, logros e informe |
| `src/components/` | Interfaz |

Cada cambio en `main` pasa las pruebas y se publica en GitHub Pages.

## Licencia

Código bajo licencia [MIT](./LICENSE). GhostBrecha es un proyecto educativo independiente, sin relación con los fabricantes de otros juegos de mesa.
