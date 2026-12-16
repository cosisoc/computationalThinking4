import type { WSContext, WSEvents } from 'hono/ws'
import { type Command, save, toCommand } from './commands.js'
import type { Member } from './storage.js'

type Point = { x: number; y: number }

// What the others see of one open connection. None of it is saved; it is gone when the connection closes.
type Peer = {
  id: string
  user: Member
  // In canvas coordinates, so it lands on the same spot for everyone, whatever their scroll and zoom.
  cursor?: Point
  // The canvas point in the middle of the screen, and the zoom. Whoever follows this peer copies it.
  viewport?: Point & { scale: number }
  // The object this connection has selected. Nobody else may select or change it.
  selection?: string | null
}
type Presence = Pick<Peer, 'cursor' | 'viewport' | 'selection'>
const PRESENCE = ['cursor', 'viewport', 'selection']

// Besides the commands, the server tells everyone who comes, goes and what they are doing.
type ServerMessage =
  | Command
  | { type: 'welcome'; you: Peer; peers: Peer[] }
  | { type: 'join'; peer: Peer }
  | { type: 'leave'; id: string }
  | { type: 'presence'; id: string; changes: Presence }

// One room per board: every open connection to that board, by connection id.
const rooms = new Map<string, Map<string, { ws: WSContext; peer: Peer }>>()

// Who is on the board right now. Someone with two tabs open counts once.
export function onlineUsers(boardId: string) {
  return [...new Set([...(rooms.get(boardId)?.values() ?? [])].map(({ peer }) => peer.user.id))]
}

// The handlers for one connection of user to the board boardId.
export function joinRoom(boardId: string, user: Member): WSEvents {
  // One user can be here twice (two tabs), so each connection gets its own id.
  const peer: Peer = { id: crypto.randomUUID(), user }
  return {
    // Newcomers learn who is already here, everyone else learns who came.
    onOpen(_event, ws) {
      if (!rooms.has(boardId)) rooms.set(boardId, new Map())
      const room = rooms.get(boardId)!
      send(ws, { type: 'welcome', you: peer, peers: [...room.values()].map(other => other.peer) })
      room.set(peer.id, { ws, peer })
      broadcast(boardId, { type: 'join', peer }, peer.id)
    },
    onMessage(event, ws) {
      const message = JSON.parse(String(event.data))
      if (message.type === 'presence') return updatePresence(boardId, peer, ws, message.changes)
      const command = toCommand(message)
      // A locked object only changes for whoever has it selected.
      if (!command || (command.type !== 'add' && lockedByOther(boardId, command.id, peer.id))) return
      broadcast(boardId, command, peer.id)
      save(boardId, command)
    },
    // Leaving also frees whatever this connection had selected.
    onClose() {
      const room = rooms.get(boardId)
      room?.delete(peer.id)
      if (room?.size === 0) rooms.delete(boardId)
      broadcast(boardId, { type: 'leave', id: peer.id }, peer.id)
    },
  }
}

function updatePresence(boardId: string, peer: Peer, ws: WSContext, changes: Record<string, unknown>) {
  const accepted: Presence = Object.fromEntries(Object.entries(changes).filter(([key]) => PRESENCE.includes(key)))
  // First come, first served: if someone else got the object first, the sender is told what it really has.
  if (accepted.selection && lockedByOther(boardId, accepted.selection, peer.id)) {
    delete accepted.selection
    send(ws, { type: 'presence', id: peer.id, changes: { selection: peer.selection ?? null } })
  }
  if (Object.keys(accepted).length === 0) return
  Object.assign(peer, accepted)
  broadcast(boardId, { type: 'presence', id: peer.id, changes: accepted }, peer.id)
}

function lockedByOther(boardId: string, objectId: string, peerId: string) {
  return [...(rooms.get(boardId)?.values() ?? [])].some(({ peer }) => peer.id !== peerId && peer.selection === objectId)
}

function send(ws: WSContext, message: ServerMessage) {
  ws.send(JSON.stringify(message))
}

// To everyone else on the board right away; the sender already shows the change.
function broadcast(boardId: string, message: ServerMessage, senderId: string) {
  for (const { ws, peer } of rooms.get(boardId)?.values() ?? []) {
    if (peer.id !== senderId) send(ws, message)
  }
}
