import { useOnlineStatus } from '../hooks/useOnlineStatus.js'

export function OfflineBanner() {
  const online = useOnlineStatus()
  if (online) return null

  return (
    <p className="offline-banner" role="status">
      <span className="offline-banner__dot" aria-hidden="true" />
      Sin conexión · estás viendo el último catálogo guardado
    </p>
  )
}
