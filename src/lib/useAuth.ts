import { useEffect, useState } from 'react'
import { FirebaseError } from 'firebase/app'
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { auth } from './firebase'

const CANCELLED = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled']

function errorMessage(error: unknown): string | null {
  const code = error instanceof FirebaseError ? error.code : ''
  if (CANCELLED.includes(code)) return null
  if (code === 'auth/popup-blocked') return 'El navegador bloqueó la ventana de Google. Permití las ventanas emergentes y probá de nuevo.'
  if (code === 'auth/network-request-failed') return 'No hay conexión. Revisá internet y probá de nuevo.'
  return 'No pudimos iniciar sesión. Probá de nuevo.'
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(auth !== null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (next) => {
      setUser(next)
      setLoading(false)
    })
  }, [])

  const login = async () => {
    if (!auth) return
    setError(null)
    try {
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      await signInWithPopup(auth, provider)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  const logout = async () => {
    if (!auth) return
    setError(null)
    try {
      await signOut(auth)
    } catch {
      setError('No pudimos cerrar la sesión. Probá de nuevo.')
    }
  }

  return { available: auth !== null, user, loading, error, login, logout }
}
