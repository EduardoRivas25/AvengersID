# Créditos y licencias de recursos

Registro de **todos** los recursos que no son código escrito para este proyecto: imágenes, ilustraciones, iconos, fuentes, sonidos y librerías. Ningún recurso entra en el repositorio sin su entrada aquí.

## Reglas de admisión

Solo se admiten recursos que cumplan **una** de estas condiciones:

| Tipo | Ejemplos | ¿Se admite? | Obligaciones |
|---|---|---|---|
| Propio | Dibujado, diseñado o generado por EduardoRivas25 | ✅ Sí | Ninguna (queda bajo la licencia del proyecto) |
| Dominio público | CC0, Public Domain Mark | ✅ Sí | Ninguna, aunque se registra igual |
| Licencia permisiva con atribución | CC BY 4.0, OFL 1.1 (fuentes), MIT, ISC, Apache 2.0 | ✅ Sí | Citar autor, licencia y fuente; indicar cambios |
| Licencia no comercial | CC BY-NC 4.0 | ⚠️ Solo si se cumple la atribución y el proyecto sigue sin ánimo de lucro | Citar autor, licencia y fuente |
| Compartir igual | CC BY-SA, CC BY-NC-SA | ⚠️ Revisar antes: obliga a licenciar la obra derivada igual | Consultar antes de añadir |
| Sin obras derivadas | CC BY-ND, CC BY-NC-ND | ❌ No (no se puede recortar ni adaptar) | — |
| Oficial de Marvel/Disney | Pósters, fotogramas, fotos promocionales, logotipos, capturas, arte de cómics | ❌ **Nunca** | — |
| Sin licencia clara | Imágenes de Google, Pinterest, fondos de pantalla, fan art ajeno sin permiso | ❌ No | — |

Notas:

- "Lo encontré en internet" no es una licencia. Si no puedes enlazar la página donde se indica la licencia, el recurso no entra.
- El **fan art de otras personas** solo se admite con permiso escrito del artista (guarda el enlace o captura del permiso) y aun así no puede reproducir material oficial.
- Las **imágenes generadas con IA** se registran como propias indicando la herramienta y sus términos de uso. No se deben pedir copias de diseños oficiales (trajes, logotipos, caras de actores).
- No se usan **fotos ni parecidos de actores** reales: además de derechos de autor, existe el derecho a la propia imagen.
- Los recursos de `public/characters/` deben poder sustituirse cambiando un solo archivo, así que si un recurso deja de ser válido se reemplaza y se actualiza su entrada.

## Plantilla por recurso

Copia este bloque para cada recurso nuevo:

```markdown
### <nombre del archivo o recurso>
- **Archivo(s):** `public/characters/ejemplo.webp`
- **Tipo:** imagen | icono | fuente | sonido | librería
- **Autor:** <nombre o usuario del autor>
- **Fuente:** <nombre del sitio>
- **URL:** <enlace exacto a la página del recurso, no a la imagen>
- **Licencia:** <CC0 | CC BY 4.0 | OFL 1.1 | MIT | propia ...> (<enlace a la licencia>)
- **Cambios:** <ninguno | recortado, recoloreado, vectorizado...>
- **Fecha de alta:** AAAA-MM-DD
- **Atribución mostrada en la app:** sí (página "Créditos") | no necesaria
```

---

## Recursos registrados

### Imágenes de personajes (`public/characters/`)

#### Reliquias de personajes
- **Archivo(s):** `iron-man.webp`, `capitan-america.webp`, `thor.webp`, `doctor-strange.webp`, `hawkeye.webp`, `scarlet-witch.webp`, `hulk.webp`, `black-widow.webp`, `spider-man.webp`, `loki.webp`, `sam-wilson.webp`, `star-lord.webp`, `rocket.webp`, `vision.webp`, `black-panther.webp`, `ant-man.webp`
- **Tipo:** imagen
- **Autor:** EduardoRivas25 (render 3D generado por código con ayuda de Claude)
- **Fuente:** propia
- **Licencia:** la del proyecto (CC BY-NC 4.0)
- **Cambios:** ninguno
- **Fecha de alta:** 2026-12-15
- **Nota:** figuras de diseño propio que evocan a cada personaje. No reproducen los accesorios ni los logotipos oficiales. El puño de Hulk y las pistolas de Black Widow son modelos genéricos, sin copiar ningún arte ni arma concretos.

### Ilustraciones de la web (`public/images/`)

#### Fondos e ilustraciones
- **Archivo(s):** `hero.webp`, `hero-mobile.webp`, `visor.webp` (y sus halos `*-brillo.webp`), `cubo.webp`, `archivo.webp`, `ciudad.webp`
- **Tipo:** imagen
- **Autor:** EduardoRivas25 (render 3D generado por código con ayuda de Claude)
- **Fuente:** propia
- **Licencia:** la del proyecto (CC BY-NC 4.0)
- **Cambios:** ninguno
- **Fecha de alta:** 2026-12-15
- **Nota:** el encapuchado es un diseño propio inspirado en el tono de la saga. No usa fotogramas ni arte oficial.

### Imágenes del README (`docs/readme/`)

#### Cabecera, títulos y gráfico
- **Archivo(s):** `cabecera.svg`, `titulo-*.svg` (10 títulos de sección), `perfil-radar.svg`
- **Tipo:** imagen
- **Autor:** EduardoRivas25 (dibujados por código con ayuda de Claude)
- **Fuente:** propia
- **Licencia:** la del proyecto (CC BY-NC 4.0)
- **Cambios:** la cabecera incluye un recorte de `public/images/hero.webp`
- **Fecha de alta:** 2026-12-15
- **Nota:** los textos son trazados hechos con las fuentes Orbitron y Saira (OFL 1.1, ver «Fuentes tipográficas»). El radar usa datos calculados con el algoritmo de la app.

#### Capturas y tarjetas de muestra
- **Archivo(s):** `pantalla-pregunta.webp`, `pantalla-resultado.webp`, `movil-inicio.webp`, `movil-pregunta.webp`, `muestra-historia.webp`, `muestra-vertical.webp`, `muestra-cuadrada.webp`
- **Tipo:** imagen
- **Autor:** EduardoRivas25 (capturas de la app y tarjetas exportadas con ella, hechas con ayuda de Claude)
- **Fuente:** propia
- **Licencia:** la del proyecto (CC BY-NC 4.0)
- **Cambios:** reducidas de tamaño y convertidas a WebP
- **Fecha de alta:** 2026-12-15
- **Nota:** solo muestran recursos propios. Ninguna incluye imágenes del tráiler.

### Contenido incrustado

#### Tráiler oficial de Avengers: Doomsday
- **Archivo(s):** ninguno, se reproduce desde YouTube (`src/data/trailer.js`)
- **Tipo:** video incrustado
- **Autor:** Marvel Studios, canal Marvel Latinoamérica Oficial
- **URL:** https://www.youtube.com/watch?v=ygcH16d4v2w
- **Licencia:** todos los derechos reservados por sus titulares. No se descarga ni se redistribuye.
- **Fecha de alta:** 2026-12-15

### Iconos y gráficos

#### favicon.svg
- **Archivo(s):** `public/favicon.svg`
- **Tipo:** icono
- **Autor:** EduardoRivas25 (dibujado por código con ayuda de Claude)
- **Licencia:** la del proyecto (CC BY-NC 4.0)

#### Lucide (iconos de la interfaz)
- **Tipo:** librería de iconos (`lucide-react`)
- **Autor:** Lucide Contributors
- **URL:** https://lucide.dev
- **Licencia:** ISC (https://lucide.dev/license)
- **Nota:** el icono de GitHub del pie de página (`src/components/layout/Footer.jsx`) es el trazado de versiones anteriores de Lucide, que ya no lo incluye. El logotipo es una marca de GitHub, Inc. y solo señala el enlace al perfil del autor.

### Fuentes tipográficas

#### Orbitron
- **Tipo:** fuente (`public/fonts/orbitron.woff2`, licencia en `OFL-Orbitron.txt`)
- **Autor:** Matt McInerney y colaboradores
- **URL:** https://fonts.google.com/specimen/Orbitron
- **Licencia:** SIL Open Font License 1.1 (https://openfontlicense.org)

#### Saira
- **Tipo:** fuente (`public/fonts/saira.woff2`, licencia en `OFL-Saira.txt`)
- **Autor:** Omnibus-Type
- **URL:** https://fonts.google.com/specimen/Saira
- **Licencia:** SIL Open Font License 1.1 (https://openfontlicense.org)

### Librerías de código

Las dependencias se rigen por sus propias licencias, incluidas en cada paquete. Principales:

| Librería | Licencia |
|---|---|
| React, React DOM | MIT |
| React Router | MIT |
| Vite y @vitejs/plugin-react | MIT |
| Tailwind CSS | MIT |
| Framer Motion | MIT |
| Lucide React | ISC |
| html-to-image | MIT |

Para ver la lista completa: `pnpm licenses list`.

---

## Marcas y personajes de terceros

Los nombres de personajes y películas de Marvel se usan solo como referencia descriptiva. No son recursos con licencia y no pertenecen a este proyecto. Ver [NOTICE.md](NOTICE.md).

> Este registro no constituye asesoría legal.
