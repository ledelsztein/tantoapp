import type { ReactNode } from 'react'
import type { User } from 'firebase/auth'
import Button from '../../ui/Button'
import PageHeader from '../../ui/PageHeader'
import { useAuth } from '../../../lib/useAuth'

interface ShellProps {
  title: string
  onBack?: () => void
  children: (user: User, logout: () => void) => ReactNode
}

// Pide el login en la misma URL, así un link de invitación sigue su curso al entrar.
export default function BasasGrupalShell({ title, onBack, children }: ShellProps) {
  const { user, loading, error, login, logout } = useAuth()

  return (
    <div className="flex flex-col min-h-dvh bg-bg">
      <PageHeader title={title} onBack={onBack} />
      <main className="flex flex-col flex-1 px-5 pb-6 gap-6">
        {loading ? (
          <p className="text-muted text-sm" role="status">Cargando…</p>
        ) : user ? (
          children(user, logout)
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
