import type { User } from './user'

// A board holds objects; every object belongs to exactly one board.
// Only the overview list carries the members.
export interface Board {
  id: string
  name: string
  createdAt: string
  members?: User[]
}
