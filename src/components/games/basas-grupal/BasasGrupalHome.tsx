import Button from '../../ui/Button'
import PageHeader from '../../ui/PageHeader'
import { useAuth } from '../../../lib/useAuth'

export default function BasasGrupalHome() {
  const { available, user, loading, error, login, logout } = useAuth()

  return (
    <div className="flex flex-col min-h-dvh bg-bg">
      <PageHeader title="Bazas Grupal" />
      <main className="flex flex-col flex-1 px-5 pb-6 gap-6">
        {!available ? (
          <p className="text-muted text-sm">El inicio de sesión todavía no está configurado.</p>
        ) : loading ? (
          <p className="text-muted text-sm" role="status">Cargando…</p>
        ) : user ? (
          <>
            <div className="flex items-center justify-between gap-3 bg-surface rounded-2xl px-4 py-3">
              <div className="min-w-0">
                <p className="text-text font-medium truncate">{user.displayName ?? 'Sin nombre'}</p>
                <p className="text-muted text-xs truncate">{user.email}</p>
              </div>
              <Button variant="secondary" size="sm" className="shrink-0" onClick={logout}>Salir</Button>
            </div>
            <p className="text-muted text-sm">Ya estás adentro. Los grupos llegan en el próximo paso.</p>
          </>
        ) : (
          <div className="flex flex-col flex-1 justify-center gap-6">
            <div className="flex flex-col gap-2 text-center">
              <h2 className="text-text text-2xl font-bold">Jugá con tu grupo de siempre</h2>
              <p className="text-muted text-sm">Entrá con tu cuenta para que tus grupos y puntajes te sigan en cualquier celular.</p>
            </div>
            <Button size="lg" className="w-full" onClick={login}>Continuar con Google</Button>
          </div>
        )}
        {error && <p className="text-danger text-sm text-center" role="alert">{error}</p>}
      </main>
    </div>
  )
}
