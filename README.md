# AVENGERS: WHO ARE YOU?

**Descubre tu identidad en el universo Marvel.**

Aplicación web interactiva donde descubres qué personaje del universo cinematográfico de Marvel se parece más a ti. Combina un test de personalidad, minijuegos y trivia, y al final genera una tarjeta de coleccionista con tu personaje, tu porcentaje de compatibilidad y tus atributos destacados. La tarjeta se puede descargar en PNG y compartir en redes sociales.

> **Aviso:** este es un proyecto **fan-made, independiente y no oficial**. No tiene afiliación con Marvel Studios, Marvel Entertainment ni The Walt Disney Company, ni cuenta con su respaldo. Todos los personajes, nombres y marcas pertenecen a sus respectivos propietarios. El proyecto no tiene fines comerciales.

---

## Estado del proyecto

🚧 **En planificación.** El repositorio contiene por ahora la plantilla base de React + Vite + Tailwind. El desarrollo avanza por fases:

| Fase | Contenido | Estado |
|---|---|---|
| 1 | Configuración, diseño visual, navegación, landing page y responsive | Pendiente |
| 2 | Test de personalidad, catálogo de personajes, algoritmo de compatibilidad y revelación | Pendiente |
| 3 | Tarjeta personalizada, exportación PNG, compartir y página pública de resultados | Pendiente |
| | **Primera versión publicable (MVP)** | |
| 4 | Cinco minijuegos e integración con el perfil | Pendiente |
| 5 | Trivia por personaje y por película | Pendiente |
| 6 | Expedientes de S.H.I.E.L.D., logros, estadísticas, historial y pruebas generales | Pendiente |
| 7 | Crecimiento: Supabase, enlaces cortos, ranking y nuevas categorías | Futuro |

---

## Funciones planeadas

### Descubre tu personaje
Un test que combina preguntas de personalidad, decisiones narrativas y retos de habilidad, todo ambientado en situaciones ficticias del universo Marvel. Mide ocho atributos: inteligencia, liderazgo, estrategia, valentía, empatía, creatividad, lealtad y adaptabilidad. El usuario no ve qué atributo mide cada respuesta.

Un algoritmo de compatibilidad compara tu perfil con el de cada personaje y muestra tu resultado principal y dos alternativas. El porcentaje es determinista y está normalizado de 0 a 100: con las mismas respuestas siempre sale el mismo resultado.

**Personajes:** Iron Man, Capitán América, Thor, Hulk, Black Widow, Hawkeye, Spider-Man, Doctor Strange, Scarlet Witch, Loki, Sam Wilson, Thanos, Star-Lord, Rocket, Bucky Barnes, Vision, Ant-Man y Black Panther.

### Minijuegos
1. **Desafío de inteligencia:** acertijos, secuencias, patrones y lógica.
2. **Memoria de S.H.I.E.L.D.:** reproduce secuencias cada vez más largas.
3. **Reacción bajo presión:** decisiones rápidas contra reloj.
4. **Estrategia Avengers:** escenarios tácticos con recursos limitados.
5. **Decisiones del multiverso:** historias interactivas con consecuencias.

Los resultados de los minijuegos se suman a tu perfil de personalidad.

### Trivia Marvel
- **Por personaje:** Iron Man, Capitán América, Thor, Hulk, Black Widow, Hawkeye, Spider-Man, Doctor Strange, Scarlet Witch y Loki.
- **Por película:** The Avengers (2012), Avengers: Era de Ultrón, Avengers: Infinity War y Avengers: Endgame, con aviso de spoilers.
- **Tres dificultades:** RECLUTA (5 preguntas), VENGADOR (10) y LEYENDA (15).
- Cada pregunta indica su fuente y pasa una revisión antes de publicarse.

### Tarjeta personalizada
Una tarjeta de coleccionista con tu personaje, tu alias, tu porcentaje de compatibilidad, un título personalizado, tus tres atributos destacados, una frase y un identificador del resultado. Se exporta en PNG en tres formatos:

- 1080 × 1920 (historias de Instagram)
- 1080 × 1350 (publicación vertical)
- 1080 × 1080 (publicación cuadrada)

Puedes compartirla con el menú nativo del móvil o copiar un enlace público a tu resultado.

### Expedientes de S.H.I.E.L.D.
Tu perfil, con el personaje descubierto, el historial de resultados, los minijuegos completados, las puntuaciones de trivia, las insignias y tus estadísticas. Se guarda en el navegador y no necesitas registrarte para jugar.

---

## Tecnologías

- [React](https://react.dev) 19 + [Vite](https://vite.dev)
- JavaScript
- [Tailwind CSS](https://tailwindcss.com) v4
- [Framer Motion](https://motion.dev) para las animaciones *(se añadirá en la fase 1)*
- [Lucide React](https://lucide.dev) para los iconos *(fase 1)*
- [html-to-image](https://github.com/bubkoo/html-to-image) para exportar las tarjetas *(fase 3)*
- LocalStorage para guardar el progreso, con una arquitectura preparada para integrar [Supabase](https://supabase.com) más adelante

### Paleta

| Uso | Color |
|---|---|
| Fondo | `#080A0F` |
| Superficies | `#141923` |
| Rojo | `#E62429` |
| Dorado | `#D9B66F` |
| Texto | `#E9EDF5` |
| Texto secundario | `#73839A` |

---

## Requisitos

- [Node.js](https://nodejs.org) 20.19 o superior (o 22.12+)
- [pnpm](https://pnpm.io)

## Instalación y uso

```bash
# Instalar dependencias
pnpm install

# Servidor de desarrollo (http://localhost:5173)
pnpm dev

# Compilar para producción (en dist/)
pnpm build

# Previsualizar la compilación
pnpm preview

# Revisar el código con ESLint
pnpm lint
```

---

## Estructura del proyecto

Esta es la estructura prevista. Se irá creando a medida que avancen las fases.

```
src/
  components/
    layout/       # Barra de navegación, navegación móvil, pie con aviso legal
    home/         # Hero, partículas, secciones de la landing
    personality/  # Test: preguntas, decisiones, progreso, revelación
    minigames/    # Los cinco minijuegos y su estructura común
    trivia/       # Categorías, dificultades, preguntas, resumen
    cards/        # CharacterCard, exportación y acciones para compartir
    profile/      # Expedientes de S.H.I.E.L.D.
    ui/           # Botones, paneles, insignias, barras, avisos
  pages/          # Una página por sección y la página pública de resultados
  data/           # Personajes, preguntas, trivia y logros (archivos de datos)
  hooks/          # Estado de test, minijuegos, trivia, perfil, temporizador
  services/       # Almacenamiento, exportación de imágenes, compartir
  utils/          # Puntuación, compatibilidad, códigos de resultado
public/
  characters/     # Imágenes de personajes (sustituibles sin tocar código)
  fonts/          # Fuentes autoalojadas
```

Principios:

- La lógica de puntuación y de compatibilidad vive separada de los componentes visuales.
- Los datos (personajes, preguntas, trivia) están en archivos independientes. Añadir un personaje o una categoría de trivia no requiere cambiar componentes.
- Ningún componente accede directamente a LocalStorage: todo pasa por el servicio de almacenamiento, lo que permite cambiarlo por Supabase.

---

## Imágenes y derechos

Las imágenes promocionales, los fotogramas de las películas y los logotipos oficiales de Marvel **no son de libre uso** y no se incluyen en este repositorio. La aplicación usa recursos gráficos propios, autorizados o con licencia compatible, y cada imagen de personaje se puede sustituir cambiando un solo archivo en `public/characters/`.

Las frases de los personajes son textos originales inspirados en ellos, no citas de las películas.

## Contribuir con trivia

Cada pregunta de trivia debe tener cuatro opciones, una sola respuesta correcta, una explicación breve y una fuente verificable (película y escena). Las preguntas ambiguas o dudosas se descartan.

## Licencia

Por definir. El código es del autor del proyecto; los personajes y marcas de Marvel pertenecen a sus propietarios.
