import type { User } from 'firebase/auth'
import {
  arrayRemove, arrayUnion, collection, deleteField, doc, onSnapshot, query,
  runTransaction, serverTimestamp, where, type Timestamp, type Transaction,
} from 'firebase/firestore'
import { db } from './firebase'

// Los mismos límites están en firestore.rules, que es donde se hacen cumplir.
export const MIN_GROUP_SIZE = 2
export const MAX_GROUP_SIZE = 12
export const MAX_GROUP_NAME = 30
export const MAX_MEMBER_NAME = 12

export interface Group {
  id: string
  name: string
  size: number
  ownerId: string
  memberIds: string[]
  members: Record<string, { name: string }>
  createdAt: Timestamp | null
}

const groups = collection(db, 'groups')

// Una escritura común sin conexión queda en cola y su promesa no termina nunca.
// La transacción, en cambio, falla y deja avisarle al usuario.
const write = (action: (tx: Transaction) => void) =>
  runTransaction(db, async (tx) => action(tx), { maxAttempts: 2 })

export const isComplete = (group: Group) => group.memberIds.length >= group.size

export function defaultMemberName(user: User): string {
  return (user.displayName ?? '').trim().split(/\s+/)[0].slice(0, MAX_MEMBER_NAME)
}

export async function createGroup(uid: string, name: string, size: number, memberName: string): Promise<string> {
  const ref = doc(groups)
  await write((tx) => { tx.set(ref, {
    name,
    size,
    ownerId: uid,
    memberIds: [uid],
    members: { [uid]: { name: memberName } },
    createdAt: serverTimestamp(),
  }) })
  return ref.id
}

export function joinGroup(groupId: string, uid: string, memberName: string) {
  return write((tx) => { tx.update(doc(groups, groupId), {
    memberIds: arrayUnion(uid),
    [`members.${uid}`]: { name: memberName },
  }) })
}

export function removeMember(groupId: string, uid: string) {
  return write((tx) => { tx.update(doc(groups, groupId), {
    memberIds: arrayRemove(uid),
    [`members.${uid}`]: deleteField(),
  }) })
}

export function closeGroup(group: Group) {
  return write((tx) => { tx.update(doc(groups, group.id), { size: group.memberIds.length }) })
}

export function watchMyGroups(uid: string, onData: (groups: Group[]) => void, onError: () => void) {
  return onSnapshot(query(groups, where('memberIds', 'array-contains', uid)), (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Group)
    // createdAt es null hasta que el servidor confirma: ese grupo es el más nuevo.
    list.sort((a, b) => (b.createdAt?.toMillis() ?? Infinity) - (a.createdAt?.toMillis() ?? Infinity))
    onData(list)
  }, onError)
}

export function watchGroup(groupId: string, onData: (group: Group | null) => void, onError: (code: string) => void) {
  return onSnapshot(
    doc(groups, groupId),
    (snap) => onData(snap.exists() ? ({ id: snap.id, ...snap.data() } as Group) : null),
    (e) => onError(e.code),
  )
}
