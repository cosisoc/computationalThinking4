import type { Peer, Presence, PresenceMessage } from '~/types/presence'

// Cursor and viewport change with every mouse move. They are collected and sent
// at most every SEND_INTERVAL, which still looks smooth to the others.
const SEND_INTERVAL = 50
let pending: Presence = {}
let timer: ReturnType<typeof setTimeout> | null = null

// Who else is on the board and what they are doing. Like the board state, it only changes
// through the functions below; the server's messages arrive through apply.
export function usePresence() {
  const live = useLive()
  const me = useState<Peer | null>('me', () => null)
  const peers = useState<Peer[]>('peers', () => [])
  // What this user has selected. It lives here because the server may take it back.
  const selectedId = useState<string | null>('selectedId', () => null)

  // One avatar per person, even with two tabs open.
  const users = computed(() => [...new Map(peers.value.map(peer => [peer.user.id, peer.user])).values()])

  function apply(message: PresenceMessage) {
    if (message.type === 'welcome') {
      me.value = message.you
      peers.value = message.peers
    }
    if (message.type === 'join') peers.value = [...peers.value, message.peer]
    if (message.type === 'leave') peers.value = peers.value.filter(peer => peer.id !== message.id)
    if (message.type !== 'presence') return
    // About this connection: someone else got the object first, so the server took the selection back.
    if (message.id === me.value?.id) selectedId.value = message.changes.selection ?? null
    else peers.value = peers.value.map(peer => (peer.id === message.id ? { ...peer, ...message.changes } : peer))
  }

  function share(changes: Presence) {
    pending = { ...pending, ...changes }
    timer ??= setTimeout(() => {
      live.send({ type: 'presence', changes: pending })
      pending = {}
      timer = null
    }, SEND_INTERVAL)
  }

  // Sent right away, before any change to the object, so the server knows who has it.
  function shareSelection(selection: string | null) {
    live.send({ type: 'presence', changes: { selection } })
  }

  // The peer that has this object selected, if it is not this user.
  function lockedBy(objectId: string) {
    return peers.value.find(peer => peer.selection === objectId)
  }

  function reset() {
    me.value = null
    peers.value = []
    selectedId.value = null
  }

  return { me: readonly(me), peers: readonly(peers), users, selectedId, apply, share, shareSelection, lockedBy, reset }
}
