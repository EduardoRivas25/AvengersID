<div align="center">

<a href="https://doomid-eight.vercel.app"><img src="docs/readme/cabecera.svg" width="100%" alt="Avengers: Who Are You? Descubre tu identidad en el universo Marvel. Proyecto fan-made no oficial de EduardoRivas25."></a>

<br>

<a href="https://doomid-eight.vercel.app"><img src="https://img.shields.io/badge/%E2%96%B6%20Abrir-la%20app-23762F?style=for-the-badge&labelColor=0C110E" alt="Abrir la app"></a>
<a href="#fases"><img src="https://img.shields.io/badge/MVP-listo-23762F?style=for-the-badge&labelColor=0C110E" alt="MVP listo"></a>
<a href="#fases"><img src="https://img.shields.io/badge/Fases-4%20de%207-1C5E29?style=for-the-badge&labelColor=0C110E" alt="Fases completadas: 4 de 7"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/Licencia-CC%20BY--NC%204.0-1C5E29?style=for-the-badge&labelColor=0C110E" alt="Licencia CC BY-NC 4.0"></a>
<a href="NOTICE.md"><img src="https://img.shields.io/badge/Fan--made-no%20oficial-0D2413?style=for-the-badge&labelColor=0C110E" alt="Proyecto fan-made no oficial"></a>

<a href="https://react.dev"><img src="https://img.shields.io/badge/React-19-0D2413?style=for-the-badge&labelColor=0C110E&logo=react&logoColor=8DFFA8" alt="React 19"></a>
<a href="https://vite.dev"><img src="https://img.shields.io/badge/Vite-8-0D2413?style=for-the-badge&labelColor=0C110E&logo=vite&logoColor=8DFFA8" alt="Vite 8"></a>
<a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind%20CSS-4-0D2413?style=for-the-badge&labelColor=0C110E&logo=tailwindcss&logoColor=8DFFA8" alt="Tailwind CSS 4"></a>
<a href="https://motion.dev"><img src="https://img.shields.io/badge/Motion-15-0D2413?style=for-the-badge&labelColor=0C110E&logo=framer&logoColor=8DFFA8" alt="Framer Motion 15"></a>

**[Qué hace](#resumen)** · **[Personajes](#personajes)** · **[Cómo decide](#algoritmo)** · **[Tu tarjeta](#tarjeta)** · **[Fases](#fases)** · **[Instalación](#instalacion)** · **[Arquitectura](#arquitectura)** · **[Licencia](#licencia)**

</div>

Responde 18 situaciones, decisiones y retos, y descubre qué personaje del universo cinematográfico de Marvel se parece más a ti. Al final te llevas una **tarjeta de coleccionista** con tu personaje, tu porcentaje de compatibilidad y tus rasgos más fuertes, lista para descargar en PNG y compartir.

> [!IMPORTANT]
> Este es un proyecto **fan-made, independiente, no oficial y sin ánimo de lucro**. No está afiliado, patrocinado ni respaldado por Marvel Studios, Marvel Entertainment ni The Walt Disney Company. Todos los personajes, nombres y marcas pertenecen a sus respectivos propietarios. Consulta el [aviso legal completo](NOTICE.md).

<h2><a id="resumen"></a><img src="docs/readme/titulo-resumen.svg" width="100%" alt="Qué hace"></h2>

<table>
  <tr>
    <td width="50%"><img src="docs/readme/pantalla-pregunta.webp" alt="Primera pregunta del test con cuatro respuestas"></td>
    <td width="50%"><img src="docs/readme/pantalla-resultado.webp" alt="Resultado de muestra: Iron Man con un 93 % de compatibilidad"></td>
  </tr>
  <tr>
    <td valign="top"><b>🧠 Respondes</b><br>12 situaciones, 3 decisiones narrativas y 3 retos de habilidad. No ves qué mide cada respuesta, y si cierras la página sigues donde lo dejaste.</td>
    <td valign="top"><b>🎭 Descubres quién eres</b><br>Tu personaje, tu porcentaje, tus tres rasgos más fuertes y los otros dos héroes a los que más te pareces.</td>
  </tr>
</table>

| También incluye | |
|---|---|
| 🎮 **Cinco minijuegos** | Guardan tu mejor marca y pueden cambiar tu perfil |
| 🗂️ **Historial** | Tus resultados se guardan en el navegador. No hace falta registrarse |
| 🔗 **Página pública** | Cada resultado tiene un enlace que se puede abrir desde cualquier dispositivo |
| 📱 **Responsive** | Diseño propio para móvil, con su propia ilustración de portada |
| ♿ **Accesible** | Respeta la opción «reducir movimiento» del sistema |

<div align="center">
  <img src="docs/readme/movil-inicio.webp" width="260" alt="Página de inicio en el móvil">
  &nbsp;&nbsp;&nbsp;
  <img src="docs/readme/movil-pregunta.webp" width="260" alt="Pregunta del test en el móvil">
</div>

<h2><a id="personajes"></a><img src="docs/readme/titulo-personajes.svg" width="100%" alt="Personajes"></h2>

Hay 16 personajes, y cada uno tiene su reliquia: un render 3D de diseño propio que lo evoca sin copiar accesorios ni logotipos oficiales. Más adelante se sumarán Thanos y Bucky Barnes.

<table>
  <tr>
    <td align="center" width="25%"><img src="public/characters/iron-man.webp" width="180" alt="Reliquia de Iron Man, render 3D propio"><br><b>Iron Man</b></td>
    <td align="center" width="25%"><img src="public/characters/capitan-america.webp" width="180" alt="Reliquia de Capitán América, render 3D propio"><br><b>Capitán América</b></td>
    <td align="center" width="25%"><img src="public/characters/thor.webp" width="180" alt="Reliquia de Thor, render 3D propio"><br><b>Thor</b></td>
    <td align="center" width="25%"><img src="public/characters/hulk.webp" width="180" alt="Reliquia de Hulk, render 3D propio"><br><b>Hulk</b></td>
  </tr>
  <tr>
    <td align="center" width="25%"><img src="public/characters/black-widow.webp" width="180" alt="Reliquia de Black Widow, render 3D propio"><br><b>Black Widow</b></td>
    <td align="center" width="25%"><img src="public/characters/hawkeye.webp" width="180" alt="Reliquia de Hawkeye, render 3D propio"><br><b>Hawkeye</b></td>
    <td align="center" width="25%"><img src="public/characters/spider-man.webp" width="180" alt="Reliquia de Spider-Man, render 3D propio"><br><b>Spider-Man</b></td>
    <td align="center" width="25%"><img src="public/characters/doctor-strange.webp" width="180" alt="Reliquia de Doctor Strange, render 3D propio"><br><b>Doctor Strange</b></td>
  </tr>
  <tr>
    <td align="center" width="25%"><img src="public/characters/scarlet-witch.webp" width="180" alt="Reliquia de Scarlet Witch, render 3D propio"><br><b>Scarlet Witch</b></td>
    <td align="center" width="25%"><img src="public/characters/loki.webp" width="180" alt="Reliquia de Loki, render 3D propio"><br><b>Loki</b></td>
    <td align="center" width="25%"><img src="public/characters/sam-wilson.webp" width="180" alt="Reliquia de Sam Wilson, render 3D propio"><br><b>Sam Wilson</b></td>
    <td align="center" width="25%"><img src="public/characters/star-lord.webp" width="180" alt="Reliquia de Star-Lord, render 3D propio"><br><b>Star-Lord</b></td>
  </tr>
  <tr>
    <td align="center" width="25%"><img src="public/characters/rocket.webp" width="180" alt="Reliquia de Rocket, render 3D propio"><br><b>Rocket</b></td>
    <td align="center" width="25%"><img src="public/characters/vision.webp" width="180" alt="Reliquia de Vision, render 3D propio"><br><b>Vision</b></td>
    <td align="center" width="25%"><img src="public/characters/black-panther.webp" width="180" alt="Reliquia de Black Panther, render 3D propio"><br><b>Black Panther</b></td>
    <td align="center" width="25%"><img src="public/characters/ant-man.webp" width="180" alt="Reliquia de Ant-Man, render 3D propio"><br><b>Ant-Man</b></td>
  </tr>
</table>

<h2><a id="algoritmo"></a><img src="docs/readme/titulo-algoritmo.svg" width="100%" alt="Cómo decide"></h2>

Tus respuestas construyen un perfil de **ocho atributos**, que se compara con el de cada personaje. No hay azar: con las mismas respuestas siempre sale el mismo resultado.

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#050706','primaryColor':'#0d2413','primaryTextColor':'#eaf1ec','primaryBorderColor':'#3ddc63','lineColor':'#3ddc63','secondaryColor':'#141c17','tertiaryColor':'#0c110e','clusterBkg':'#0c110e','clusterBorder':'#23762f','titleColor':'#8dffa8','edgeLabelBackground':'#0c110e'}}}%%
flowchart LR
  A["📝 18 respuestas"] --> B["⚖️ Puntuación<br/>situaciones 60 %<br/>decisiones 20 %<br/>retos 20 %"]
  B --> C["🧬 Perfil de<br/>8 atributos"]
  C --> D["📐 Distancia a los<br/>16 personajes"]
  D --> E["🎭 Tu personaje<br/>y 2 alternativas"]
  E --> F["🃏 Tarjeta<br/>y enlace"]
  classDef fin fill:#23762f,stroke:#8dffa8,color:#ffffff
  class E,F fin
```

Los tres rasgos que definen a cada personaje pesan 1,5 veces más en la comparación. El porcentaje va de 0 a 100: cuanto más cerca están los dos perfiles, más alto es.

<img src="docs/readme/perfil-radar.svg" width="100%" alt="Gráfico de radar con un perfil de muestra y el de Iron Man. Compatibilidad: Iron Man 93 %, Doctor Strange 89 % y Rocket 87 %">

<sub>Ejemplo calculado con el algoritmo real. Es un juego: no tiene valor científico ni psicológico.</sub>

<h2><a id="tarjeta"></a><img src="docs/readme/titulo-tarjeta.svg" width="100%" alt="Tu tarjeta"></h2>

La tarjeta lleva tu personaje, tu alias, tu porcentaje, un título, tus tres rasgos, una frase original y un identificador. Se exporta en tres formatos:

<table>
  <tr>
    <td align="center" valign="bottom"><img src="docs/readme/muestra-historia.webp" width="200" alt="Tarjeta en formato historia"></td>
    <td align="center" valign="bottom"><img src="docs/readme/muestra-vertical.webp" width="240" alt="Tarjeta en formato vertical"></td>
    <td align="center" valign="bottom"><img src="docs/readme/muestra-cuadrada.webp" width="280" alt="Tarjeta en formato cuadrado"></td>
  </tr>
  <tr>
    <td align="center"><b>Historia</b><br>1080 × 1920</td>
    <td align="center"><b>Vertical</b><br>1080 × 1350</td>
    <td align="center"><b>Cuadrada</b><br>1080 × 1080</td>
  </tr>
</table>

Puedes compartirla con el menú nativo del móvil o copiar el enlace a tu resultado.

> [!NOTE]
> El enlace (`/r/<código>`) lleva dentro el personaje, el porcentaje, los tres rasgos, la fecha y el alias, así que funciona sin servidor ni base de datos. Cualquiera que tenga el enlace puede ver esos datos.

La tarjeta se dibuja a tamaño real fuera de la pantalla y de ahí sale el PNG. La vista previa es ese mismo archivo. Para cambiar el diseño, edita [`CharacterCard.jsx`](src/components/cards/CharacterCard.jsx).

<h2><a id="fases"></a><img src="docs/readme/titulo-fases.svg" width="100%" alt="Fases"></h2>

El desarrollo avanza por fases. La trivia ya está jugable con sus primeras categorías.

| Fase | Contenido | Estado |
|:---:|---|:---:|
| **1** | Configuración, diseño visual, navegación, landing page y responsive | 🟢 Lista |
| **2** | Test de personalidad, catálogo de personajes, algoritmo de compatibilidad y revelación | 🟢 Lista |
| **3** | Tarjeta personalizada, exportación PNG, compartir y página pública de resultados | 🟢 Lista |
| | 🏁 **Primera versión publicable (MVP)** | |
| **4** | Cinco minijuegos e integración con el perfil | 🟢 Lista |
| **5** | Trivia por personaje y por película | 🟡 En curso: 4 películas y 3 personajes |
| **6** | Expedientes de S.H.I.E.L.D., logros, estadísticas, historial y pruebas generales | 🟢 Lista |
| **7** | Crecimiento: Supabase, enlaces cortos, ranking y nuevas categorías | 🔭 Futuro |

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#050706','primaryColor':'#0d2413','primaryTextColor':'#eaf1ec','primaryBorderColor':'#3ddc63','lineColor':'#3ddc63','secondaryColor':'#141c17','tertiaryColor':'#0c110e','clusterBkg':'#0c110e','clusterBorder':'#23762f','titleColor':'#8dffa8','edgeLabelBackground':'#0c110e'}}}%%
flowchart LR
  F1["✔ 1<br/>Diseño y landing"] --> F2["✔ 2<br/>Test y personajes"] --> F3["✔ 3<br/>Tarjeta y enlace"] --> M(("MVP"))
  M --> F4["✔ 4<br/>Minijuegos"] -.-> F5["5<br/>Trivia"] -.-> F6["✔ 6<br/>Expedientes"] -.-> F7["7<br/>Crecimiento"]
  classDef lista fill:#23762f,stroke:#8dffa8,color:#ffffff
  classDef meta fill:#3ddc63,stroke:#8dffa8,color:#050706
  classDef pendiente fill:#0c110e,stroke:#4d6354,color:#9aaba0,stroke-dasharray:5 4
  class F1,F2,F3,F4,F6 lista
  class M meta
  class F5,F7 pendiente
```

<details>
<summary><b>🎮 Los cinco minijuegos</b></summary>
<br>

| Minijuego | En qué consiste | Rasgos que mide |
|---|---|---|
| **Rescate en las azoteas** | Plataformas 2D: salta, pisa robots, reúne poderes y fragmentos, rescata civiles y derrota al jefe | Empatía y valentía |
| **Salto dimensional** | Plataformas y puzles 2D: seis salas en las que cambias de dimensión en pleno salto | Inteligencia, adaptabilidad y creatividad |
| **Último bastión** | Defensa por carriles: cinco aliados, dos poderes y seis oleadas | Estrategia, liderazgo y lealtad |
| **Vuelo de combate** | Vuelo 3D entre rascacielos: aros, drones, turbo y una nave nodriza | Valentía y adaptabilidad |
| **Arena de poderes** | Combate 3D con rayo, disco, onda e impulso: alternarlos sube el combo | Creatividad, valentía y estrategia |

Cada partida da una marca de 0 a 100 en los rasgos que mide. En la página de minijuegos ves cómo cambiaría tu último resultado, rasgo a rasgo, y decides si guardarlo. El resultado anterior se conserva.

- Con todos los juegos que miden un rasgo jugados, los minijuegos pesan un **25 %** y el test, un **75 %**. El peso se cambia en [`scoring.js`](src/utils/scoring.js).
- Cuenta tu mejor partida de cada juego.
- Los protagoniza un equipo original (Faro, Brisa, Cantil, Urdimbre y Savia) contra Nadir. Sus fichas están en [`team.js`](src/data/minigames/team.js).
- Se juegan con teclado (WASD o flechas), ratón, mando de consola o controles táctiles, y se pausan si sales de la ventana.
- Las teclas de cada acción se cambian en la portada del juego o en la pausa, y se recuerdan.
- Hay tres dificultades. En fácil la puntuación y las marcas se quedan en el 85 % y en difícil suman un 15 %. Se ajustan en [`difficulty.js`](src/games/difficulty.js).
- Los gráficos y los sonidos se generan por código. Los juegos 3D usan Three.js, que solo se descarga al abrirlos.
- La ficha de cada juego está en [`src/data/minigames/`](src/data/minigames). Sus reglas (`logic.js`) y su dibujo (`view.js`), en [`src/games/`](src/games).

</details>

<details>
<summary><b>❓ La trivia de la fase 5</b></summary>
<br>

- **Por película:** The Avengers (2012), Avengers: Era de Ultrón, Avengers: Infinity War y Avengers: Endgame, con aviso de spoilers.
- **Por personaje:** Iron Man, Capitán América y Thor. Faltan Hulk, Black Widow, Hawkeye, Spider-Man, Doctor Strange, Scarlet Witch y Loki.
- **Tres dificultades:** RECLUTA (3 preguntas), VENGADOR (5) y LEYENDA (7). Cada una saca sus preguntas de un grupo propio (5, 10 y 15 por categoría), así que repetir no da siempre las mismas.
- Tras cada respuesta se ve la explicación y su fuente (película y escena). Al final, un repaso, el tiempo y un rango.
- Se guarda la mejor marca de cada categoría y dificultad: más aciertos y, si empatan, menos tiempo.
- Cada categoría es un archivo en [`src/data/trivia/`](src/data/trivia) y se carga sola. `npm run trivia:validar` comprueba el banco (también lo hace `npm test`).
- Solo se publican las preguntas con `reviewed: true`.

</details>

<details>
<summary><b>🗄️ Los expedientes de S.H.I.E.L.D. de la fase 6</b></summary>
<br>

En **Mis resultados** está tu perfil completo, guardado en el navegador y sin registro:

- **Personaje descubierto:** el último resultado, con acceso directo a su tarjeta.
- **Estadísticas:** tests, personajes distintos, minijuegos completados, partidas, aciertos y plenos de trivia e insignias.
- **Historial, minijuegos y trivia:** cada resultado, la mejor y la última marca de cada juego, y la mejor marca de cada categoría y dificultad (partidas cortas de 3, 5 o 7 preguntas).
- **Insignias:** 13 logros definidos en [`achievements.js`](src/data/achievements.js). Cada uno dice con qué suceso se comprueba (test, minijuego o trivia); se desbloquean una sola vez, se anuncian con un aviso y no se pierden. Al abrir el expediente se repasan en silencio, así que cuenta también lo jugado antes.
- **Tus datos:** exportar una copia en JSON, importarla en otro navegador o borrar el progreso (los ajustes de los juegos se conservan). Importar y borrar piden confirmación.
- **Datos dañados:** si LocalStorage tiene un JSON roto o de una versión futura, se guarda una copia aparte y se empieza de cero. Los datos de versiones anteriores se migran, y un dato roto se descarta sección a sección sin perder el resto.
- Cada estado vacío tiene su explicación y un paso siguiente.

</details>

<h2><a id="instalacion"></a><img src="docs/readme/titulo-instalacion.svg" width="100%" alt="Instalación"></h2>

Necesitas [Node.js](https://nodejs.org) 20.19 o superior (o 22.12+) y [pnpm](https://pnpm.io).

```bash
git clone https://github.com/EduardoRivas25/DoomID.git
cd DoomID
pnpm install
pnpm dev
```

La app queda en `http://localhost:5173`.

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Arranca el servidor de desarrollo |
| `pnpm build` | Compila para producción en `dist/` |
| `pnpm preview` | Previsualiza la compilación |
| `pnpm lint` | Revisa el código con ESLint |
| `pnpm test` | Prueba la puntuación, la compatibilidad, los minijuegos, el almacenamiento y los códigos de resultado |

**Despliegue.** Las rutas como `/r/<código>` se resuelven en el navegador, así que el servidor debe devolver `index.html` para cualquier dirección que no sea un archivo. En Vercel ya lo hace [`vercel.json`](vercel.json). En otro alojamiento hay que configurar la regla equivalente.

<h2><a id="arquitectura"></a><img src="docs/readme/titulo-arquitectura.svg" width="100%" alt="Arquitectura"></h2>

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#050706','primaryColor':'#0d2413','primaryTextColor':'#eaf1ec','primaryBorderColor':'#3ddc63','lineColor':'#3ddc63','secondaryColor':'#141c17','tertiaryColor':'#0c110e','clusterBkg':'#0c110e','clusterBorder':'#23762f','titleColor':'#8dffa8','edgeLabelBackground':'#0c110e'}}}%%
flowchart TB
  subgraph UI["🖥️ Interfaz"]
    P["pages/"] --> C["components/"]
  end
  H["hooks/<br/>estado del test, los juegos y la tarjeta"]
  subgraph L["🧠 Lógica"]
    U["utils/<br/>puntuación, compatibilidad, marcas de los juegos"]
    D["data/<br/>personajes, preguntas, minijuegos"]
    G["games/<br/>motor, reglas y dibujo de los juegos"]
  end
  subgraph S["🔌 Servicios"]
    ST["storage/"]
    EX["export/"]
    SH["share/"]
  end
  C --> H
  H --> U --> D
  H --> G
  H --> S
  ST --> LS[("LocalStorage")]
  ST -.->|"fase 7"| SB[("Supabase")]
  EX --> PNG["🃏 PNG"]
  SH --> URL["🔗 /r/código"]
  classDef salida fill:#23762f,stroke:#8dffa8,color:#ffffff
  classDef futuro fill:#0c110e,stroke:#4d6354,color:#9aaba0,stroke-dasharray:5 4
  class LS,PNG,URL salida
  class SB futuro
```

- **La lógica no depende de lo visual.** La puntuación y la compatibilidad viven separadas de los componentes.
- **Los datos van aparte.** Añadir un personaje o una categoría de trivia no requiere cambiar componentes.
- **Un solo acceso al almacenamiento.** Ningún componente usa LocalStorage directamente, lo que permitirá cambiarlo por Supabase.

<details>
<summary><b>📁 Estructura de carpetas</b></summary>

```text
src/
  components/
    layout/       # Barra de navegación, navegación móvil, pie con aviso legal
    home/         # Hero, partículas, secciones de la landing
    personality/  # Test: preguntas, retos y revelación
    minigames/    # Marco común de los juegos, controles táctiles y su efecto en el perfil
    cards/        # La tarjeta y su panel de exportación
    profile/      # Expediente: ficha, estadísticas, historial, insignias y tus datos
    ui/           # Botones, paneles, insignias, barras, avisos
  pages/          # Una página por sección y la página pública de resultados
  data/           # Personajes, preguntas, minijuegos, formatos y textos legales
  games/          # Los cinco juegos (reglas y dibujo) y su motor: controles, sonido, físicas y efectos
  hooks/          # Estado del test y de los juegos, pausa, avisos
  services/       # Almacenamiento, exportación de imágenes, compartir
  styles/         # Colores, fuentes y animaciones
  utils/          # Puntuación, compatibilidad, marcas de los juegos, códigos
public/
  characters/     # Imágenes de personajes (sustituibles sin tocar código)
  images/         # Fondos e ilustraciones de las secciones
  fonts/          # Fuentes autoalojadas
docs/
  readme/         # Cabecera, títulos, gráfico y capturas de este README
```


</details>

<h2><a id="tecnologias"></a><img src="docs/readme/titulo-tecnologias.svg" width="100%" alt="Tecnologías"></h2>

| Herramienta | Para qué |
|---|---|
| [React](https://react.dev) 19 + [Vite](https://vite.dev) | Interfaz y compilación, en JavaScript |
| [React Router](https://reactrouter.com) | Navegación entre secciones |
| [Three.js](https://threejs.org) | Los dos minijuegos en 3D |
| [Tailwind CSS](https://tailwindcss.com) v4 | Estilos |
| [Framer Motion](https://motion.dev) | Animaciones |
| [Lucide React](https://lucide.dev) | Iconos |
| [html-to-image](https://github.com/bubkoo/html-to-image) | Exportar las tarjetas |
| LocalStorage | Guardar el progreso, con una arquitectura preparada para [Supabase](https://supabase.com) |
| [Vercel Analytics](https://vercel.com/docs/analytics) | Medir las visitas. Se activa en el panel de Vercel, en la sección **Analytics** del proyecto |

### 🎨 Paleta

| Fondo | Superficies | Acción | Acento | Brillo | Texto | Secundario |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| <img src="https://img.shields.io/badge/-%20-050706?style=for-the-badge" width="60" height="28" alt=""> | <img src="https://img.shields.io/badge/-%20-0C110E?style=for-the-badge" width="60" height="28" alt=""> | <img src="https://img.shields.io/badge/-%20-23762F?style=for-the-badge" width="60" height="28" alt=""> | <img src="https://img.shields.io/badge/-%20-3DDC63?style=for-the-badge" width="60" height="28" alt=""> | <img src="https://img.shields.io/badge/-%20-8DFFA8?style=for-the-badge" width="60" height="28" alt=""> | <img src="https://img.shields.io/badge/-%20-EAF1EC?style=for-the-badge" width="60" height="28" alt=""> | <img src="https://img.shields.io/badge/-%20-9AABA0?style=for-the-badge" width="60" height="28" alt=""> |
| `#050706` | `#0C110E` | `#23762F` | `#3DDC63` | `#8DFFA8` | `#EAF1EC` | `#9AABA0` |

Los colores, las fuentes y las animaciones se definen en [`src/styles/index.css`](src/styles/index.css) con `@theme`.

<h2><a id="derechos"></a><img src="docs/readme/titulo-derechos.svg" width="100%" alt="Imágenes y derechos"></h2>

<table>
  <tr>
    <td width="33%"><img src="public/images/ciudad.webp" alt="Ciudad en penumbra verde, render propio"></td>
    <td width="33%"><img src="public/images/cubo.webp" alt="Cubo de energía verde, render propio"></td>
    <td width="33%"><img src="public/images/archivo.webp" alt="Archivo de expedientes, render propio"></td>
  </tr>
</table>

Las imágenes promocionales, los fotogramas de las películas y los logotipos oficiales de Marvel **no son de libre uso** y no se incluyen en este repositorio.

- 🖼️ **Ilustraciones propias.** Las imágenes de la app y de este README son renders 3D, gráficos y capturas del propio proyecto, obra de EduardoRivas25. Los renders se generaron por código con ayuda de Claude. Cada imagen de personaje se puede sustituir cambiando un solo archivo en `public/characters/`.
- 🎬 **Tráiler incrustado.** El tráiler oficial de la página de inicio se reproduce desde YouTube, en el canal Marvel Latinoamérica Oficial. No se descarga, no se aloja aquí y pertenece a sus titulares.
- 💬 **Frases originales.** Las frases de los personajes son textos inspirados en ellos, no citas de las películas.

Cada imagen, icono, fuente o recurso de terceros debe registrarse en [CREDITS.md](CREDITS.md) con su autor, fuente, URL y licencia antes de añadirse. Solo se admiten recursos propios, de dominio público (CC0) o con licencia compatible (CC BY, OFL, MIT...). Nunca imágenes oficiales.

### ✍️ Contribuir con trivia

Cada pregunta de trivia debe tener cuatro opciones, una sola respuesta correcta, una explicación breve y una fuente verificable (película y escena). Las preguntas ambiguas o dudosas se descartan.

Añade la pregunta al archivo de su categoría en [`src/data/trivia/`](src/data/trivia) y pasa `npm run trivia:validar` antes de enviarla.

<h2><a id="licencia"></a><img src="docs/readme/titulo-licencia.svg" width="100%" alt="Licencia"></h2>

Copyright © 2026 **[EduardoRivas25](https://github.com/EduardoRivas25)**. El código fuente y el contenido original se publican bajo la licencia [Creative Commons Atribución-NoComercial 4.0 Internacional (CC BY-NC 4.0)](LICENSE).

| ✅ Puedes | 📝 Debes | 🚫 No puedes |
|---|---|---|
| Usar, estudiar, copiar, modificar y compartir el código con fines **educativos, de aprendizaje, de investigación o personales** | Citar a **EduardoRivas25** como autor, enlazar este proyecto y la licencia, e indicar si hiciste cambios | Usarlo con **fines comerciales o de lucro** sin permiso previo y por escrito del autor |

Esta licencia **no es «open source»** en el sentido de la OSI, porque prohíbe el uso comercial. Se eligió porque es estándar, conocida, tiene traducción oficial al español y exige justo lo que busca el proyecto: reconocimiento y uso no comercial.

La licencia **no cubre** los personajes, nombres y marcas de Marvel/Disney (ver [NOTICE.md](NOTICE.md)), ni las dependencias y recursos de terceros, que mantienen sus propias licencias (ver [CREDITS.md](CREDITS.md)).

| Documento | Contenido |
|---|---|
| ⚖️ [LICENSE](LICENSE) | Licencia del código y del contenido original (CC BY-NC 4.0) |
| 📢 [NOTICE.md](NOTICE.md) | Aviso legal fan-made y textos listos para el pie de página y la tarjeta |
| 🏷️ [CREDITS.md](CREDITS.md) | Registro de créditos y licencias de imágenes, fuentes, iconos y librerías |

> Esta información no constituye asesoría legal.

<div align="center">
<br>
<img src="public/favicon.svg" width="44" alt="">
<br>
<sub>Proyecto fan-made no oficial y sin ánimo de lucro. No afiliado con Marvel Studios ni Disney.<br>Personajes y marcas © sus respectivos propietarios. Código © 2026 EduardoRivas25 · CC BY-NC 4.0.</sub>
</div>
