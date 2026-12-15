// Devuelve 'shared', 'cancelled' o null si el navegador no puede abrir el menú nativo.
async function openSheet(data) {
  if (!navigator.share) return null
  try {
    await navigator.share(data)
    return 'shared'
  } catch (error) {
    return error.name === 'AbortError' ? 'cancelled' : null
  }
}

// En escritorio el menú nativo aporta poco: allí se ofrece copiar el enlace.
export const hasShareSheet = () => Boolean(navigator.share) && window.matchMedia('(pointer: coarse)').matches

// Devuelve 'copied' o 'failed'.
export async function copyLink(url) {
  try {
    await navigator.clipboard.writeText(url)
    return 'copied'
  } catch {
    return 'failed'
  }
}

// Devuelve 'shared', 'copied', 'cancelled' o 'failed'.
export async function shareLink({ title, text, url }) {
  return (await openSheet({ title, text, url })) ?? copyLink(url)
}

// Igual que shareLink, pero con la imagen cuando el navegador admite archivos. En ese caso el
// enlace va dentro del texto, porque muchas apps descartan `url` si también reciben un archivo.
export async function shareCard({ title, text, url, file }) {
  if (!file || !navigator.canShare?.({ files: [file] })) return shareLink({ title, text, url })
  return (await openSheet({ files: [file], title, text: `${text} ${url}` })) ?? copyLink(url)
}
