import { getFontEmbedCSS, toBlob } from 'html-to-image'

let fontCss

// WebKit (Safari y todos los navegadores de iOS) puede pintar el SVG antes de tener listas las
// imágenes incrustadas. Repetir la exportación le da tiempo a decodificarlas.
const isWebKit = () => /AppleWebKit\//.test(navigator.userAgent) && !/Chrom(e|ium)\//.test(navigator.userAgent)

// decode() falla si la imagen no cargó: mejor un error que una tarjeta sin dibujo.
// Si ya había fallado antes, se pide otra vez para que reintentar sirva de algo.
function loadImage(image) {
  if (image.complete && image.naturalWidth === 0) image.setAttribute('src', image.getAttribute('src'))
  return image.decode()
}

// Convierte un elemento en un PNG con sus medidas exactas, sea cual sea la densidad de la pantalla.
export async function renderPng(node) {
  await Promise.all([...node.querySelectorAll('img')].map(loadImage))
  await document.fonts.ready
  fontCss ??= await getFontEmbedCSS(node)

  const options = {
    width: node.offsetWidth,
    height: node.offsetHeight,
    pixelRatio: 1,
    fontEmbedCSS: fontCss,
  }
  if (isWebKit()) {
    await toBlob(node, options)
    await toBlob(node, options)
  }
  const blob = await toBlob(node, options)
  if (!blob) throw new Error('El navegador no pudo crear la imagen')
  return blob
}
