// Tráiler oficial, incrustado desde YouTube. Para cambiarlo basta con poner otro id.
const id = 'ygcH16d4v2w'

const PLAYER = new URLSearchParams({
  autoplay: 1,
  mute: 1,
  controls: 0,
  disablekb: 1,
  fs: 0,
  iv_load_policy: 3,
  loop: 1,
  playlist: id, // YouTube solo repite un video suelto si también va en la lista
  playsinline: 1,
  rel: 0,
  enablejsapi: 1,
})

export const TRAILER = {
  url: `https://www.youtube.com/watch?v=${id}`,
  embedOrigin: 'https://www.youtube-nocookie.com',
  embedUrl: `https://www.youtube-nocookie.com/embed/${id}?${PLAYER}`,
  // Fotograma del propio video que sirve YouTube: se ve al instante mientras el reproductor carga.
  posterUrl: `https://i.ytimg.com/vi/${id}/maxres3.jpg`,
  channel: 'Marvel Latinoamérica Oficial',
}
