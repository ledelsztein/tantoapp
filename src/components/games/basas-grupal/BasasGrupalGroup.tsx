import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { User } from 'firebase/auth'
import Button from '../../ui/Button'
import Modal from '../../ui/Modal'
import BasasGrupalShell from './BasasGrupalShell'
import {
  closeGroup, defaultMemberName, isComplete, joinGroup, removeMember, watchGroup, type Group,
  MAX_MEMBER_NAME, MIN_GROUP_SIZE,
} from '../../../lib/groups'

const SAVE_ERROR = 'No pudimos guardar el cambio. Revisá la conexión y probá de nuevo.'

function MemberList({ group, user, onRemove }: { group: Group; user: User; onRemove?: (uid: string) => void }) {
  return (
    <ul className="bg-surface rounded-2xl overflow-hidden">
      {group.memberIds.map((uid) => (
        <li key={uid} className="flex items-center justify-between gap-3 px-4 min-h-12 border-b border-border last:border-0">
          <span className="text-text font-medium truncate">
            {group.members[uid].name}
            {uid === user.uid && <span className="text-muted font-normal"> (vos)</span>}
          </span>
          {uid === group.ownerId ? (
            <span className="text-muted text-xs shrink-0">Creó el grupo</span>
          ) : onRemove && (
            <button onClick={() => onRemove(uid)} aria-label={`Sacar a ${group.members[uid].name}`}
              className="text-danger text-sm shrink-0 h-12 active:opacity-60">Sacar</button>
          )}
        </li>
      ))}
    </ul>
  )
}

function JoinForm({ group, user }: { group: Group; user: User }) {
  const [name, setName] = useState(() => defaultMemberName(user))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const missing = group.size - group.memberIds.length

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const clean = name.trim()
    if (Object.values(group.members).some((m) => m.name.toLowerCase() === clean.toLowerCase())) {
      setError('Ya hay alguien con ese nombre. Elegí otro para no confundirse en la tabla.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await joinGroup(group.id, user.uid, clean)
    } catch {
      setError(SAVE_ERROR)
      setSaving(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="text-text text-2xl font-bold">{group.name}</h2>
        <p className="text-muted text-sm">
          {missing === 1 ? 'Falta 1 integrante. Si te sumás, el grupo se cierra.' : `Faltan ${missing} integrantes.`}
        </p>
      </div>
      <MemberList group={group} user={user} />
      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-muted text-sm">
          Tu nombre en la tabla
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={MAX_MEMBER_NAME}
            className="h-12 rounded-xl bg-surface2 text-text px-4 text-base outline-none border border-transparent focus:border-accent" />
        </label>
        {error && <p className="text-danger text-sm" role="alert">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={saving || !name.trim()}>
          {saving ? 'Sumándote…' : 'Sumarme al grupo'}
        </Button>
      </form>
    </>
  )
}

function MemberView({ group, user }: { group: Group; user: User }) {
  const [removing, setRemoving] = useState<string | null>(null)
  const [closing, setClosing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isOwner = group.ownerId === user.uid
  const count = group.memberIds.length
  const url = `${window.location.origin}/bazas-grupal/${group.id}`

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: group.name, text: `Sumate a "${group.name}" en TantoApp`, url })
      } else {
        await navigator.clipboard.writeText(url)
        setCopied(true)
      }
    } catch (e) {
      // Cerrar el menú de compartir no es un error.
      if (!(e instanceof DOMException && e.name === 'AbortError')) setError('No pudimos compartir el link. Copialo de la barra del navegador.')
    }
  }

  const run = async (action: () => Promise<void>) => {
    setError(null)
    try {
      await action()
    } catch {
      setError(SAVE_ERROR)
    }
  }

  if (isComplete(group)) {
    return (
      <>
        <div className="flex flex-col gap-1">
          <h2 className="text-text text-2xl font-bold">{group.name}</h2>
          <p className="text-muted text-sm">Grupo completo. Los integrantes ya no cambian.</p>
        </div>
        <MemberList group={group} user={user} />
        <p className="text-muted text-sm">Pronto vas a poder armar partidas desde acá.</p>
      </>
    )
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="text-text text-2xl font-bold">{group.name}</h2>
        <p className="text-muted text-sm">Son {count} de {group.size}. Cuando estén todos, el grupo se cierra.</p>
      </div>
      <MemberList group={group} user={user} onRemove={isOwner ? setRemoving : undefined} />
      <div className="flex flex-col gap-3">
        <Button size="lg" className="w-full" onClick={share}>{copied ? 'Link copiado' : 'Invitar con un link'}</Button>
        {isOwner && count >= MIN_GROUP_SIZE && (
          <Button variant="secondary" className="w-full" onClick={() => setClosing(true)}>Cerrar con los {count} que están</Button>
        )}
      </div>
      {error && <p className="text-danger text-sm" role="alert">{error}</p>}

      <Modal
        open={removing !== null && removing in group.members}
        title={`¿Sacar a ${removing ? group.members[removing]?.name : ''}?`}
        message="Puede volver a sumarse con el link mientras haya lugar."
        confirmLabel="Sacar"
        danger
        onCancel={() => setRemoving(null)}
        onConfirm={() => { const uid = removing!; setRemoving(null); run(() => removeMember(group.id, uid)) }}
      />
      <Modal
        open={closing}
        title={`¿Cerrar con ${count} integrantes?`}
        message="Después no se puede sumar ni sacar a nadie."
        confirmLabel="Cerrar grupo"
        onCancel={() => setClosing(false)}
        onConfirm={() => { setClosing(false); run(() => closeGroup(group)) }}
      />
    </>
  )
}

function GroupLoader({ groupId, user }: { groupId: string; user: User }) {
  const [group, setGroup] = useState<Group | null | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => watchGroup(groupId, setGroup, setError), [groupId, user.uid])

  if (error && error !== 'permission-denied') {
    return <p className="text-danger text-sm" role="alert">No pudimos cargar el grupo. Volvé a entrar para reintentar.</p>
  }
  if (error || group === null) {
    return <p className="text-muted text-sm">Este grupo ya está completo o el link no es válido. Pedile a quien lo creó que lo revise.</p>
  }
  if (group === undefined) return <p className="text-muted text-sm" role="status">Cargando…</p>
  return group.memberIds.includes(user.uid) ? <MemberView group={group} user={user} /> : <JoinForm group={group} user={user} />
}

export default function BasasGrupalGroup() {
  const navigate = useNavigate()
  const { groupId = '' } = useParams()

  return (
    <BasasGrupalShell title="Bazas Grupal" onBack={() => navigate('/bazas-grupal')}>
      {(user) => <GroupLoader key={`${groupId}-${user.uid}`} groupId={groupId} user={user} />}
    </BasasGrupalShell>
  )
}
