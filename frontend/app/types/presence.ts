import type { Member } from '~/types/board'
import type { Command } from '~/types/command'

export type Point = { x: number; y: number }
export type Viewport = Point & { scale: number }

// What everyone sees of one open connection to the board. One person with two tabs is two peers.
export interface Peer {
  id: string
  user: Member
  // In canvas coordinates, so it lands on the same spot for everyone, whatever their scroll and zoom.
  cursor?: Point
  // The canvas point in the middle of the screen, and the zoom. Whoever follows this peer copies it.
  viewport?: Viewport
  // The object this peer has selected. Nobody else may select or change it.
  selection?: string | null
}

export type Presence = Pick<Peer, 'cursor' | 'viewport' | 'selection'>

// Besides the commands, the server tells everyone who comes, goes and what they are doing.
export type PresenceMessage =
  | { type: 'welcome'; you: Peer; peers: Peer[] }
  | { type: 'join'; peer: Peer }
  | { type: 'leave'; id: string }
  | { type: 'presence'; id: string; changes: Presence }

export type ServerMessage = Command | PresenceMessage
export type ClientMessage = Command | { type: 'presence'; changes: Presence }
