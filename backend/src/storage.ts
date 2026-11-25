// The backend treats objects as plain JSON; it only relies on every object having an id.
export type BoardObject = { id: string } & Record<string, unknown>

// Boards and objects live in the Supabase tables "boards" and "objects", reached through its REST API.
// This module is the only place that knows about the database.
process.loadEnvFile(new URL('../.env', import.meta.url))
const REST_URL = `${process.env.SUPABASE_URL}/rest/v1`
const HEADERS = {
  'apikey': process.env.SUPABASE_SECRET_KEY!,
  'Content-Type': 'application/json',
  'Prefer': 'return=representation',
}

// The frontend says fontSize, the table says font_size.
function toRow({ fontSize, ...rest }: Record<string, unknown>) {
  return fontSize === undefined ? rest : { ...rest, font_size: fontSize }
}

// Turns a row back into the object the frontend sent: no empty columns, no created_at, no board_id.
function fromRow({ font_size, created_at, board_id, ...rest }: Record<string, unknown>): BoardObject {
  const object = Object.fromEntries(Object.entries(rest).filter(([, value]) => value !== null))
  return (font_size === null ? object : { ...object, fontSize: font_size }) as BoardObject
}

async function request(path: string, init: RequestInit = {}): Promise<Record<string, unknown>[]> {
  const response = await fetch(`${REST_URL}/${path}`, { ...init, headers: HEADERS })
  if (!response.ok) throw new Error(`Supabase ${response.status}: ${await response.text()}`)
  return response.json()
}

export async function listBoards() {
  return request('boards?order=created_at')
}

export async function insertBoard(name: string) {
  const [row] = await request('boards', { method: 'POST', body: JSON.stringify({ name }) })
  return row
}

export async function boardExists(id: string) {
  return (await request(`boards?id=eq.${encodeURIComponent(id)}&select=id`)).length > 0
}

export async function listObjects(boardId: string) {
  return (await request(`objects?board_id=eq.${encodeURIComponent(boardId)}&order=created_at`)).map(fromRow)
}

export async function objectExists(id: string) {
  return (await request(`objects?id=eq.${encodeURIComponent(id)}&select=id`)).length > 0
}

export async function insertObject(boardId: string, object: BoardObject) {
  const body = JSON.stringify({ ...toRow(object), board_id: boardId })
  const [row] = await request('objects', { method: 'POST', body })
  return fromRow(row)
}

// An object stays on its board: board_id in the changes is ignored.
export async function updateObject(id: string, changes: Record<string, unknown>) {
  const { id: _ignored, board_id: _stays, ...rest } = changes
  const [row] = await request(`objects?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(toRow(rest)) })
  return row && fromRow(row)
}

export async function deleteObject(id: string) {
  const rows = await request(`objects?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' })
  return rows.length > 0
}
