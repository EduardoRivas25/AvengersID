import { useEffect } from 'react'

const SITE = 'Avengers: Who Are You?'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : SITE
  }, [title])
}
