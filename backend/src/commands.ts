import { type BoardObject, deleteObject, insertObject, updateObject } from './storage.js'

// A command describes one change on a board. Clients send it, the server passes it on and saves it.
export type Command =
  | { type: 'add'; object: BoardObject }
  | { type: 'update'; id: string; changes: Record<string, unknown> }
  | { type: 'remove'; id: string }

// Only these fields may be changed. Everything else is dropped,
// otherwise an update with "board_id" would move the object onto another board.
const EDITABLE = ['x', 'y', 'width', 'height', 'text', 'fontSize', 'bold', 'color']

// Updates are saved once nothing changed for SAVE_DELAY, so dragging or typing
// does not write to the database once per pixel or letter.
const SAVE_DELAY = 300
const pendingUpdates = new Map<string, { changes: Record<string, unknown>; timer: ReturnType<typeof setTimeout> }>()

// Checks what a client sent; returns undefined for anything that is not a valid command.
export function toCommand(message: Record<string, unknown>): Command | undefined {
  if (message.type === 'add' && typeof (message.object as BoardObject)?.id === 'string') {
    return { type: 'add', object: message.object as BoardObject }
  }
  if (message.type === 'update' && typeof message.id === 'string') {
    const changes = Object.entries(message.changes as Record<string, unknown>).filter(([key]) => EDITABLE.includes(key))
    return { type: 'update', id: message.id, changes: Object.fromEntries(changes) }
  }
  if (message.type === 'remove' && typeof message.id === 'string') return { type: 'remove', id: message.id }
  return undefined
}

// Nobody waits for the database, so a failed save is only logged instead of crashing the server.
export function save(boardId: string, command: Command) {
  if (command.type === 'add') insertObject(boardId, command.object).catch(console.error)
  if (command.type === 'update') scheduleUpdate(boardId, command.id, command.changes)
  if (command.type === 'remove') {
    clearTimeout(pendingUpdates.get(command.id)?.timer)
    pendingUpdates.delete(command.id)
    deleteObject(boardId, command.id).catch(console.error)
  }
}

// Collects the changes per object and saves them together once nothing changed for SAVE_DELAY.
function scheduleUpdate(boardId: string, id: string, changes: Record<string, unknown>) {
  const pending = pendingUpdates.get(id)
  clearTimeout(pending?.timer)
  const merged = { ...pending?.changes, ...changes }
  const timer = setTimeout(() => {
    pendingUpdates.delete(id)
    updateObject(boardId, id, merged).catch(console.error)
  }, SAVE_DELAY)
  pendingUpdates.set(id, { changes: merged, timer })
}
