import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { User } from 'firebase/auth'
import Button from '../../ui/Button'
import BasasGrupalShell from './BasasGrupalShell'
import {
  createGroup, defaultMemberName, isComplete, watchMyGroups, type Group,
  MAX_GROUP_NAME, MAX_GROUP_SIZE, MAX_MEMBER_NAME, MIN_GROUP_SIZE,
} from '../../../lib/groups'

const inputClass = 'h-12 rounded-xl bg-surface2 text-text px-4 text-base outline-none border border-transparent focus:border-accent'

function CreateGroupForm({ user, onCancel }: { user: User; onCancel: () => void }) {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [memberName, setMemberName] = useState(() => defaultMemberName(user))
  const [size, setSize] = useState(4)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(false)
    try {
      navigate(`/bazas-grupal/${await createGroup(user.uid, name.trim(), size, memberName.trim())}`)
    } catch {
      setError(true)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <label className="flex flex-col gap-2 text-muted text-sm">
        Nombre del grupo
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} maxLength={MAX_GROUP_NAME} placeholder="Los jueves" />
      </label>
      <label className="flex flex-col gap-2 text-muted text-sm">
        Tu nombre en la tabla
        <input className={inputClass} value={memberName} onChange={(e) => setMemberName(e.target.value)} maxLength={MAX_MEMBER_NAME} />
      </label>
      <div className="flex flex-col gap-2">
        <p className="text-muted text-sm">¿Cuántos son, contándote?</p>
        <div className="flex items-center gap-4 bg-surface2 rounded-xl px-4 h-12">
          <button type="button" aria-label="Uno menos" disabled={size <= MIN_GROUP_SIZE} onClick={() => setSize(size - 1)}
            className="w-9 h-9 rounded-lg bg-surface text-text font-bold active:scale-95 disabled:opacity-40">−</button>
          <span className="flex-1 text-center text-text font-bold text-lg tabular-nums" aria-live="polite">{size}</span>
          <button type="button" aria-label="Uno más" disabled={size >= MAX_GROUP_SIZE} onClick={() => setSize(size + 1)}
            className="w-9 h-9 rounded-lg bg-surface text-text font-bold active:scale-95 disabled:opacity-40">+</button>
        </div>
        <p className="text-muted text-xs">Al llegar a {size}, el grupo se cierra y los integrantes ya no se pueden cambiar.</p>
      </div>
      {error && <p className="text-danger text-sm" role="alert">No pudimos crear el grupo. Revisá la conexión y probá de nuevo.</p>}
      <div className="flex gap-3">
        <Button type="button" variant="secondary" className="flex-1" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" className="flex-1" disabled={saving || !name.trim() || !memberName.trim()}>
          {saving ? 'Creando…' : 'Crear grupo'}
        </Button>
      </div>
    </form>
  )
}

function MyGroups({ user, logout }: { user: User; logout: () => void }) {
  const navigate = useNavigate()
  const [groups, setGroups] = useState<Group[] | null>(null)
  const [error, setError] = useState(false)
  const [creating, setCreating] = useState(false)

  useEffect(() => watchMyGroups(user.uid, setGroups, () => setError(true)), [user.uid])

  if (creating) return <CreateGroupForm user={user} onCancel={() => setCreating(false)} />

  return (
    <>
      {error ? (
        <p className="text-danger text-sm" role="alert">No pudimos cargar tus grupos. Volvé a entrar para reintentar.</p>
      ) : groups === null ? (
        <p className="text-muted text-sm" role="status">Cargando…</p>
      ) : groups.length === 0 ? (
        <p className="text-muted text-sm">Todavía no tenés grupos. Creá uno y pasales el link a los demás.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {groups.map((g) => (
            <li key={g.id}>
              <button onClick={() => navigate(`/bazas-grupal/${g.id}`)}
                className="w-full flex items-center justify-between gap-3 bg-surface rounded-2xl px-4 py-4 text-left active:scale-[0.98] transition-transform">
                <span className="text-text font-medium truncate">{g.name}</span>
                <span className="text-muted text-sm shrink-0">
                  {isComplete(g) ? `${g.size} integrantes` : `Faltan ${g.size - g.memberIds.length}`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button size="lg" className="w-full" onClick={() => setCreating(true)}>Crear grupo</Button>
      <div className="flex items-center justify-between gap-3 mt-auto">
        <p className="text-muted text-xs truncate">{user.email}</p>
        <Button variant="ghost" size="sm" className="shrink-0" onClick={logout}>Salir</Button>
      </div>
    </>
  )
}

export default function BasasGrupalHome() {
  return (
    <BasasGrupalShell title="Bazas Grupal">
      {(user, logout) => <MyGroups user={user} logout={logout} />}
    </BasasGrupalShell>
  )
}
