import type { Command } from '~/types/command'

// One live connection at a time: the board that is open right now.
let socket: WebSocket | null = null

// The only place that knows about the WebSocket. Everyone else just sends and receives commands.
// The browser sends the login cookies along with the handshake, so the backend knows who connects.
export function useLive() {
  // Resolves once the connection is open (or failed), so nothing sent right after gets lost.
  function connect(boardId: string, onCommand: (command: Command) => void) {
    disconnect()
    const url = `${useRuntimeConfig().public.apiBase.replace(/^http/, 'ws')}/boards/${boardId}/live`
    const opened = new WebSocket(url)
    opened.onmessage = event => onCommand(JSON.parse(event.data))
    socket = opened
    return new Promise<void>((resolve) => {
      opened.onopen = () => resolve()
      opened.onerror = () => resolve()
    })
  }

  // No reconnect yet: if the connection drops, commands are lost until the page is reloaded.
  function send(command: Command) {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(command))
  }

  function disconnect() {
    socket?.close()
    socket = null
  }

  return { connect, send, disconnect }
}
