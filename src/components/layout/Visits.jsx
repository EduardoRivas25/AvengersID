import { lazy, Suspense } from 'react'

// Los bloqueadores suelen filtrar la analítica. Se carga aparte para que la app no dependa de ella.
const Analytics = lazy(() =>
  import('@vercel/analytics/react').then(
    (module) => ({ default: module.Analytics }),
    () => ({ default: () => null }),
  ),
)

// Los enlaces de resultado llevan el alias dentro: a la analítica solo llega la ruta, sin el código.
const hideResult = (event) => ({ ...event, url: event.url.replace(/\/r\/[^/?#]+/, '/r/resultado') })

export default function Visits() {
  return (
    <Suspense>
      <Analytics beforeSend={hideResult} />
    </Suspense>
  )
}
