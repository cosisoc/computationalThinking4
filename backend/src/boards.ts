import { Hono } from 'hono'
import { boardExists, insertBoard, insertObject, listBoards, listObjects, objectExists } from './storage.js'

// REST routes for the boards and the objects on each board.
export const boards = new Hono()

boards.get('/', async c => c.json(await listBoards()))

boards.post('/', async (c) => {
  const { name } = await c.req.json()
  if (typeof name !== 'string' || name.trim() === '') return c.json({ error: 'Board needs a name' }, 400)
  return c.json(await insertBoard(name), 201)
})

boards.get('/:boardId/objects', async (c) => {
  const boardId = c.req.param('boardId')
  if (!(await boardExists(boardId))) return c.json({ error: 'Board not found' }, 404)
  return c.json(await listObjects(boardId))
})

boards.post('/:boardId/objects', async (c) => {
  const boardId = c.req.param('boardId')
  if (!(await boardExists(boardId))) return c.json({ error: 'Board not found' }, 404)
  const object = await c.req.json()
  if (typeof object.id !== 'string') return c.json({ error: 'Object needs an id' }, 400)
  if (await objectExists(object.id)) return c.json({ error: 'An object with this id already exists' }, 409)
  return c.json(await insertObject(boardId, object), 201)
})
