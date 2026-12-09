import type { BoardObject, Rect, StyleChanges } from '~/types/canvas-object'

export type ObjectChanges = Partial<Rect> & StyleChanges & { text?: string }

// A command describes one change on the board. The same commands go to the backend
// and come back from the other users, so both are applied the same way.
export type Command =
  | { type: 'add'; object: BoardObject }
  | { type: 'update'; id: string; changes: ObjectChanges }
  | { type: 'remove'; id: string }
