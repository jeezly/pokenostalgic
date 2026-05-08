# jpokedex

**jpokedex** es una aplicación móvil desarrollada en **React Native CLI** para Android. Funciona como una Pokédex visual con enfoque premium, mezclando nostalgia retro, estética tipo Game Boy, modo color, estilo HD-2D, animaciones, filtros avanzados, formas especiales y consumo de APIs externas.

El objetivo del proyecto es presentar una Pokédex moderna, fluida y visualmente atractiva, donde el usuario pueda explorar Pokémon, consultar detalles, ver evoluciones, formas, mega evoluciones, movimientos, habilidades, sprites y cartas TCG.

---

## Características principales

- Grid de Pokémon organizado por generaciones.
- Cards con sprite, número, nombre e iconos de tipo.
- Filtros múltiples por generación.
- Filtros múltiples por tipo elemental.
- Ordenamiento por ID y nombre.
- Buscador integrado.
- Pantalla especial para Mega Evoluciones.
- Vista detallada de cada Pokémon.
- Modo visual **Classic**, **Color** y **HD-2D**.
- Fondos animados según el tipo principal del Pokémon.
- Visualización de stats, movimientos, habilidades, evoluciones, sprites, formas y cartas TCG.
- Carga progresiva para mejorar rendimiento.
- Cache local con AsyncStorage.
- APK release funcional para Android.

---

## Pantallas principales

### Home

La pantalla principal muestra la Pokédex por generaciones, con filtros, búsqueda, cambio de modo visual y acceso a la sección de Mega Evoluciones.

Incluye:

- Lista por generaciones.
- Cards en grid de 3 columnas.
- Filtro por generaciones múltiples.
- Filtro por tipos múltiples.
- Buscador.
- Ordenamiento.
- Botón de Mega Mode.
- Time Machine visual: Classic, Color y HD-2D.

### Detail

La pantalla de detalle muestra información completa del Pokémon seleccionado.

Incluye tabs para:

- Info
- Stats
- Evo
- Moves
- Abilities
- Sprites
- TCG
- Forms
- Megas

También permite cambiar entre distintas vistas del sprite cuando la API proporciona imágenes frontales, traseras, shiny o variantes.

### Megas

Pantalla dedicada para consultar Mega Evoluciones.

Incluye:

- Grid de Mega Pokémon.
- Filtros por tipo.
- Buscador.
- Ordenamiento.
- Modo visual Color y HD-2D.

El modo Classic se desactiva para Megas porque muchas formas mega no tienen sprites retro animados consistentes en PokéAPI.

---

## Tecnologías usadas

```txt
React Native CLI
JavaScript
React Navigation
React Native Reanimated
Styled Components
React Native Linear Gradient
AsyncStorage
PokéAPI
Pokémon TCG API
Android Studio
Gradle
ADB