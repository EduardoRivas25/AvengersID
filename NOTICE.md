# Aviso legal

**AVENGERS: WHO ARE YOU?** es un proyecto **fan-made, independiente, no oficial y sin ánimo de lucro**, creado con fines educativos y de entretenimiento.

- **Sin afiliación.** Este proyecto no está afiliado, patrocinado, respaldado ni aprobado por Marvel Studios, Marvel Entertainment, The Walt Disney Company ni ninguna de sus filiales.
- **Marcas y personajes.** Marvel, Avengers y todos los nombres, personajes, logotipos y elementos relacionados son marcas comerciales y/o propiedad intelectual de sus respectivos titulares. Se mencionan solo como referencia, sin intención de infringir sus derechos.
- **Sin archivos oficiales.** Salvo el tráiler incrustado que se indica abajo, el proyecto no usa imágenes promocionales, fotogramas, pósters, logotipos oficiales ni citas textuales de las películas. Las ilustraciones son propias o con licencia compatible (ver [CREDITS.md](CREDITS.md)), y las frases de los personajes son textos originales inspirados en ellos.
- **Tráiler incrustado.** La página de inicio muestra el tráiler oficial con el reproductor de YouTube, desde el canal Marvel Latinoamérica Oficial, y enlaza a él. El video no se descarga, no se aloja en este proyecto y pertenece a sus titulares.
- **Sin ánimo de lucro.** El proyecto no vende nada, no muestra publicidad, no acepta pagos ni donaciones asociadas al uso de personajes o marcas de terceros.
- **Resultados de entretenimiento.** Los tests, porcentajes de compatibilidad y tarjetas son un juego. No tienen valor científico ni psicológico.
- **Retirada de contenido.** Si eres titular de derechos y consideras que algún contenido de este proyecto te afecta, contacta con el autor a través del repositorio y será revisado y retirado si corresponde.

El código y el contenido original del proyecto son de **[EduardoRivas25](https://github.com/EduardoRivas25)**, bajo licencia [CC BY-NC 4.0](LICENSE): se pueden usar con fines educativos y de aprendizaje, siempre con reconocimiento al autor y nunca con fines comerciales.

> Este aviso es informativo y **no constituye asesoría legal**. Si el proyecto llega a tener mucha difusión o se plantea cualquier uso comercial, conviene consultar con un profesional.

---

## Textos reutilizables para la app

Copia estos textos tal cual en el pie de página, en la tarjeta exportada y en la página "Acerca de". Si cambias uno, cámbialo también aquí para que este archivo siga siendo la referencia.

### Pie de página (versión corta)

```text
Proyecto fan-made no oficial y sin ánimo de lucro. No afiliado con Marvel Studios ni Disney. Personajes y marcas © sus respectivos propietarios. Código © 2026 EduardoRivas25 · CC BY-NC 4.0.
```

### Pie de página (versión larga / página "Acerca de")

```text
AVENGERS: WHO ARE YOU? es un proyecto fan-made, independiente y sin ánimo de lucro, creado con fines educativos y de entretenimiento. No está afiliado, patrocinado ni respaldado por Marvel Studios, Marvel Entertainment ni The Walt Disney Company. Marvel, Avengers y todos los personajes, nombres y marcas relacionados pertenecen a sus respectivos propietarios. El tráiler se muestra incrustado desde YouTube y no se aloja en este proyecto; el resto de imágenes son propias. Código y contenido original © 2026 EduardoRivas25, bajo licencia CC BY-NC 4.0: puedes usarlo para aprender, citando al autor y sin fines comerciales.
```

### Tarjeta exportada (una línea)

```text
Fan-made no oficial · Sin afiliación con Marvel/Disney · © EduardoRivas25
```

### Datos para usar en código

Si prefieres tenerlo como constante en la app (por ejemplo en `src/data/legal.js`), estos son los valores:

```js
export const LEGAL = {
  author: 'EduardoRivas25',
  authorUrl: 'https://github.com/EduardoRivas25',
  year: 2026,
  license: 'CC BY-NC 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-nc/4.0/deed.es',
  footerShort:
    'Proyecto fan-made no oficial y sin ánimo de lucro. No afiliado con Marvel Studios ni Disney. Personajes y marcas © sus respectivos propietarios. Código © 2026 EduardoRivas25 · CC BY-NC 4.0.',
  cardLine: 'Fan-made no oficial · Sin afiliación con Marvel/Disney · © EduardoRivas25',
}
```
