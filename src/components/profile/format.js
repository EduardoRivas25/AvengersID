export const formatDate = (iso) => new Intl.DateTimeFormat('es', { dateStyle: 'long' }).format(new Date(iso))
export const formatShortDate = (iso) => new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(new Date(iso))
